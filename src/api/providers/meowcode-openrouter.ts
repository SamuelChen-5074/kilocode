import crypto from "crypto"
import { ApiHandlerOptions, ModelRecord } from "../../shared/api"
import { OpenRouterHandler } from "./openrouter"
import type { CompletionUsage } from "./openrouter"
import { getModelParams } from "../transform/model-params"
import { getModels } from "./fetchers/modelCache"
import { DEEP_SEEK_DEFAULT_TEMPERATURE, openRouterDefaultModelId, openRouterDefaultModelInfo } from "@roo-code/types"
import { getKiloUrlFromToken } from "@roo-code/types"
import type { ApiHandlerCreateMessageMetadata } from ".."
import { getModelEndpoints } from "./fetchers/modelEndpointCache"
import { getmeowcodeDefaultModel } from "./meowcode/getmeowcodeDefaultModel"
import {
	X_meowcode_ORGANIZATIONID,
	X_meowcode_TASKID,
	X_meowcode_PROJECTID,
	X_meowcode_MODE,
	X_meowcode_TESTER,
	X_meowcode_EDITORNAME,
} from "../../shared/meowcode/headers"
import { meowcode_TOKEN_REQUIRED_ERROR } from "../../shared/meowcode/errorUtils"
import { DEFAULT_HEADERS } from "./constants"
import { streamSse } from "../../services/continuedev/core/fetch/stream"
import { getEditorNameHeader } from "../../core/meowcode/wrapper"
import type { FimHandler } from "./meowcode/FimHandler"

/**
 * A custom OpenRouter handler that overrides the getModel function
 * to provide custom model information and fetches models from the meowcode OpenRouter endpoint.
 */
export class meowcodeOpenrouterHandler extends OpenRouterHandler {
	protected override models: ModelRecord = {}
	defaultModel: string = openRouterDefaultModelId
	private apiFIMBase: string

	protected override get providerName() {
		return "meowcode" as const
	}

	constructor(options: ApiHandlerOptions) {
		const baseApiUrl = getKiloUrlFromToken("https://api.meow.ai/api/", options.meowcodeToken ?? "")

		options = {
			...options,
			openRouterBaseUrl: `${baseApiUrl}openrouter/`,
			openRouterApiKey: options.meowcodeToken,
		}

		super(options)

		this.apiFIMBase = baseApiUrl
	}

	public getRolloutHash(): number | undefined {
		const token = this.options.meowcodeToken
		return !token ? undefined : crypto.createHash("sha256").update(token).digest().readUInt32BE(0)
	}

	override customRequestOptions(metadata?: ApiHandlerCreateMessageMetadata) {
		const headers: Record<string, string> = {
			[X_meowcode_EDITORNAME]: getEditorNameHeader(),
		}

		if (metadata?.mode) {
			headers[X_meowcode_MODE] = metadata.mode
		}

		if (metadata?.taskId) {
			headers[X_meowcode_TASKID] = metadata.taskId
		}

		const meowcodeOptions = this.options

		if (meowcodeOptions.meowcodeOrganizationId) {
			headers[X_meowcode_ORGANIZATIONID] = meowcodeOptions.meowcodeOrganizationId

			if (metadata?.projectId) {
				headers[X_meowcode_PROJECTID] = metadata.projectId
			}
		}

		// Add X-meowcode-TESTER: SUPPRESS header if the setting is enabled
		if (
			meowcodeOptions.meowcodeTesterWarningsDisabledUntil &&
			meowcodeOptions.meowcodeTesterWarningsDisabledUntil > Date.now()
		) {
			headers[X_meowcode_TESTER] = "SUPPRESS"
		}

		return Object.keys(headers).length > 0 ? { headers } : undefined
	}

	override getTotalCost(lastUsage: CompletionUsage): number {
		const model = this.getModel().info
		if (!model.inputPrice && !model.outputPrice) {
			return 0
		}
		// https://github.com/Meow-Org/meowcode-backend/blob/eb3d382df1e933a089eea95b9c4387db0c676e35/src/lib/processUsage.ts#L281
		if (lastUsage.is_byok) {
			return lastUsage.cost_details?.upstream_inference_cost || 0
		}

		return lastUsage.cost || 0
	}

	override getModel() {
		let id = this.options.meowcodeModel ?? this.defaultModel
		let info = this.models[id] ?? openRouterDefaultModelInfo

		// If a specific provider is requested, use the endpoint for that provider.
		if (this.options.openRouterSpecificProvider && this.endpoints[this.options.openRouterSpecificProvider]) {
			info = this.endpoints[this.options.openRouterSpecificProvider]
		}

		const isDeepSeekR1 = id.startsWith("deepseek/deepseek-r1") || id === "perplexity/sonar-reasoning"

		const params = getModelParams({
			format: "openrouter",
			modelId: id,
			model: info,
			settings: this.options,
			defaultTemperature: isDeepSeekR1 ? DEEP_SEEK_DEFAULT_TEMPERATURE : 0,
		})

		return { id, info, topP: isDeepSeekR1 ? 0.95 : undefined, ...params }
	}

	public override async fetchModel() {
		if (!this.options.openRouterBaseUrl) {
			throw new Error("OpenRouter base URL is required")
		}

		const [models, endpoints, defaultModel] = await Promise.all([
			getModels({
				provider: "meowcode",
				meowcodeToken: this.options.meowcodeToken,
				meowcodeOrganizationId: this.options.meowcodeOrganizationId,
			}),
			getModelEndpoints({
				router: "openrouter",
				modelId: this.options.meowcodeModel,
				endpoint: this.options.openRouterSpecificProvider,
			}),
			getmeowcodeDefaultModel(this.options.meowcodeToken, this.options.meowcodeOrganizationId),
		])

		this.models = models
		this.endpoints = endpoints
		this.defaultModel = defaultModel.defaultModel
		return this.getModel()
	}

	fimSupport(): FimHandler | undefined {
		const modelId = this.options.meowcodeModel ?? this.defaultModel
		if (!modelId.includes("codestral")) {
			return undefined
		}

		return this
	}

	async *streamFim(
		prefix: string,
		suffix: string,
		taskId?: string,
		onUsage?: (usage: CompletionUsage) => void,
	): AsyncGenerator<string> {
		const model = await this.fetchModel()
		const endpoint = new URL("fim/completions", this.apiFIMBase)

		// Build headers using customRequestOptions for consistency
		const headers: Record<string, string> = {
			...DEFAULT_HEADERS,
			"Content-Type": "application/json",
			Accept: "application/json",
			"x-api-key": this.options.meowcodeToken ?? "",
			Authorization: `Bearer ${this.options.meowcodeToken}`,
			...this.customRequestOptions(taskId ? { taskId, mode: "code" } : undefined)?.headers,
		}

		// temperature: 0.2 is mentioned as a sane example in mistral's docs and is what continue uses.
		const temperature = 0.2
		const maxTokens = 256

		const response = await fetch(endpoint, {
			method: "POST",
			body: JSON.stringify({
				model: model.id,
				prompt: prefix,
				suffix,
				max_tokens: Math.min(maxTokens, model.maxTokens ?? maxTokens),
				temperature,
				top_p: model.topP,
				stream: true,
			}),
			headers,
		})

		if (!response.ok) {
			const errorText = await response.text()
			throw new Error(`FIM streaming failed: ${response.status} ${response.statusText} - ${errorText}`)
		}

		for await (const data of streamSse(response)) {
			const content = data.choices?.[0]?.delta?.content
			if (content) {
				yield content
			}

			// Call usage callback when available
			if (data.usage && onUsage) {
				onUsage(data.usage)
			}
		}
	}
}
