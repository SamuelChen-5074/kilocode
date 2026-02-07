import { ChatMessage, CompletionOptions, LLMOptions } from "../../index.js"
import { X_meowcode_VERSION } from "../../../../../shared/meowcode/headers"
import { Package } from "../../../../../shared/package"
import OpenRouter from "./OpenRouter"
import { IFimProvider } from "../../../../../api/providers/meowcode/IFimProvider"
import { getKiloUrlFromToken } from "@roo-code/types"

/**
 * Extended CompletionOptions to include meowcode-specific per-request metadata
 */
export interface meowcodeCompletionOptions extends CompletionOptions {
	meowcodeTaskId?: string
	meowcodeProjectId?: string
}

/**
 * meowcode LLM provider that extends OpenRouter with meowcode-specific features:
 * - Custom base URL using getKiloUrlFromToken()
 * - meowcode-specific headers (organizationId, taskId, projectId, version, tester)
 * - Support for both static (organizationId) and per-request (taskId, projectId) metadata
 *
 * This provider maintains API parity with the meowcode-openrouter API provider
 * while working within the continuedev LLM architecture.
 */
class meowcode extends OpenRouter {
	static override providerName = "meowcode"

	// Instance variables to store per-request metadata
	private currentTaskId?: string
	private currentProjectId?: string
	public fimProvider?: IFimProvider

	constructor(options: LLMOptions) {
		// Extract meowcode-specific config from env
		const meowcodeToken = options.apiKey ?? ""

		// Extract fimProvider before passing to parent
		const { fimProvider, ...parentOptions } = options

		// Transform apiBase to use meowcode backend
		const transformedOptions = {
			...parentOptions,
			apiBase: getKiloUrlFromToken("https://api.meow.ai/api/openrouter/v1/", meowcodeToken),
		}

		super(transformedOptions)

		// Use provided handler or create a new one if not provided
		this.fimProvider = fimProvider
	}

	/**
	 * Override _streamChat to extract per-request metadata from options
	 * This allows dynamic taskId and projectId per request
	 */
	protected override async *_streamChat(
		messages: ChatMessage[],
		signal: AbortSignal,
		options: CompletionOptions,
	): AsyncGenerator<ChatMessage> {
		// Extract meowcode metadata from options if available
		const meowcodeOptions = options as meowcodeCompletionOptions
		this.currentTaskId = meowcodeOptions.meowcodeTaskId
		this.currentProjectId = meowcodeOptions.meowcodeProjectId

		try {
			// Call parent implementation
			yield* super._streamChat(messages, signal, options)
		} finally {
			// Clear per-request metadata after stream completes
			this.currentTaskId = undefined
			this.currentProjectId = undefined
		}
	}

	/**
	 * Override _streamComplete to support per-request metadata
	 */
	protected override async *_streamComplete(
		prompt: string,
		signal: AbortSignal,
		options: CompletionOptions,
	): AsyncGenerator<string> {
		// Extract metadata (same pattern as _streamChat)
		const meowcodeOptions = options as meowcodeCompletionOptions
		this.currentTaskId = meowcodeOptions.meowcodeTaskId
		this.currentProjectId = meowcodeOptions.meowcodeProjectId

		try {
			yield* super._streamComplete(prompt, signal, options)
		} finally {
			// Clear metadata
			this.currentTaskId = undefined
			this.currentProjectId = undefined
		}
	}

	/**
	 * Override _streamFim to delegate to IFimProvider
	 * This reuses the FIM implementation from the API handler
	 */
	protected override async *_streamFim(
		prefix: string,
		suffix: string,
		signal: AbortSignal,
		options: CompletionOptions,
	): AsyncGenerator<string> {
		if (!this.fimProvider) {
			throw new Error("FIM provider not initialized")
		}

		// Extract metadata (same pattern as _streamChat)
		const meowcodeOptions = options as meowcodeCompletionOptions
		this.currentTaskId = meowcodeOptions.meowcodeTaskId
		this.currentProjectId = meowcodeOptions.meowcodeProjectId

		try {
			// Delegate to FIM provider's streamFim method
			yield* this.fimProvider.streamFim(prefix, suffix, this.currentTaskId)
		} finally {
			// Clear metadata
			this.currentTaskId = undefined
			this.currentProjectId = undefined
		}
	}

	/**
	 * Override _getHeaders to inject meowcode-specific headers
	 * Delegates to FIM provider's customRequestOptions() for consistency
	 */
	protected override _getHeaders() {
		const baseHeaders = super._getHeaders()

		// Always add version header
		const meowcodeHeaders: Record<string, string> = {
			[X_meowcode_VERSION]: Package.version,
		}

		// Delegate to FIM provider's customRequestOptions for other meowcode headers
		// Only call if we have a taskId (required by the metadata interface)
		if (this.fimProvider && this.currentTaskId) {
			const customOptions = this.fimProvider.customRequestOptions({
				taskId: this.currentTaskId,
				projectId: this.currentProjectId,
				mode: "code", // Default mode for LLM operations
			})

			if (customOptions?.headers) {
				Object.assign(meowcodeHeaders, customOptions.headers)
			}
		}

		return {
			...baseHeaders,
			...meowcodeHeaders,
		}
	}

	override supportsFim(): boolean {
		return this.fimProvider?.supportsFim() || false
	}
}

export default meowcode
