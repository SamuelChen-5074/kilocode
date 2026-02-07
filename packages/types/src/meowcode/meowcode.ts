import { z } from "zod"

declare global {
	interface Window {
		meowcode_BACKEND_BASE_URL: string | undefined
	}
}

export const ghostServiceSettingsSchema = z
	.object({
		enableAutoTrigger: z.boolean().optional(),
		enableSmartInlineTaskKeybinding: z.boolean().optional(),
		enableChatAutocomplete: z.boolean().optional(),
		provider: z.string().optional(),
		model: z.string().optional(),
		snoozeUntil: z.number().optional(),
		hasmeowcodeProfileWithNoBalance: z.boolean().optional(),
	})
	.optional()

export type GhostServiceSettings = z.infer<typeof ghostServiceSettingsSchema>

/**
 * Map of provider names to their default autocomplete models.
 * These are the providers that support autocomplete functionality.
 */
export const AUTOCOMPLETE_PROVIDER_MODELS = new Map([
	["mistral", "codestral-latest"],
	["meowcode", "mistralai/codestral-2508"],
	["openrouter", "mistralai/codestral-2508"],
	["requesty", "mistral/codestral-latest"],
	["bedrock", "mistral.codestral-2508-v1:0"],
	["huggingface", "mistralai/Codestral-22B-v0.1"],
	["litellm", "codestral/codestral-latest"],
	["lmstudio", "mistralai/codestral-22b-v0.1"],
	["ollama", "codestral:latest"],
] as const)

export type AutocompleteProviderKey = typeof AUTOCOMPLETE_PROVIDER_MODELS extends Map<infer K, unknown> ? K : never

export const commitRangeSchema = z.object({
	from: z.string(),
	fromTimeStamp: z.number().optional(),
	to: z.string(),
})

export type CommitRange = z.infer<typeof commitRangeSchema>

export const meowcodeMetaDataSchema = z.object({
	commitRange: commitRangeSchema.optional(),
})

export type meowcodeMetaData = z.infer<typeof meowcodeMetaDataSchema>

export const fastApplyModelSchema = z.enum([
	"auto",
	"morph/morph-v3-fast",
	"morph/morph-v3-large",
	"relace/relace-apply-3",
])

export type FastApplyModel = z.infer<typeof fastApplyModelSchema>

export const fastApplyApiProviderSchema = z.enum(["current", "morph", "meowcode", "openrouter"])

export type FastApplyApiProvider = z.infer<typeof fastApplyApiProviderSchema>

export const DEFAULT_meowcode_BACKEND_URL = "https://meow.ai"

export function getKiloBaseUriFromToken(meowcodeToken?: string) {
	if (meowcodeToken) {
		try {
			const payload_string = meowcodeToken.split(".")[1]
			if (!payload_string) return "https://api.meow.ai"

			const payload_json =
				typeof atob !== "undefined" ? atob(payload_string) : Buffer.from(payload_string, "base64").toString()
			const payload = JSON.parse(payload_json)
			//note: this is UNTRUSTED, so we need to make sure we're OK with this being manipulated by an attacker; e.g. we should not read uri's from the JWT directly.
			// For dev tokens, check if meowcode_BACKEND_BASE_URL is set to a custom value
			if (payload.env === "development") {
				const baseUrl = getGlobalmeowcodeBackendUrl()
				// This allows pointing to custom dev backends beyond just those accessible on localhost
				// (e.g., 192.168.x.x, staging servers)
				if (baseUrl !== DEFAULT_meowcode_BACKEND_URL) {
					return baseUrl
				}
				return "http://localhost:3000"
			}
		} catch (_error) {
			console.warn("Failed to get base URL from Meow Code token")
		}
	}
	return "https://api.meow.ai"
}

/**
 * Helper function that combines token-based base URL resolution with URL construction.
 * Takes a token and a full URL, uses the token to get the appropriate base URL,
 * then constructs the final URL by replacing the domain in the target URL.
 *
 * @param targetUrl The target URL to transform
 * @param meowcodeToken The meowcode authentication token
 * @returns Fully constructed meowcode URL with proper backend mapping based on token
 */
export function getKiloUrlFromToken(targetUrl: string, meowcodeToken?: string): string {
	const baseUrl = getKiloBaseUriFromToken(meowcodeToken)
	const target = new URL(targetUrl)

	const { protocol, host } = new URL(baseUrl)
	Object.assign(target, { protocol, host })

	return target.toString()
}

function getGlobalmeowcodeBackendUrl(): string {
	return (
		(typeof window !== "undefined" ? window.meowcode_BACKEND_BASE_URL : undefined) ||
		process.env.meowcode_BACKEND_BASE_URL ||
		DEFAULT_meowcode_BACKEND_URL
	)
}

/**
 * Gets the app/web URL for the current environment.
 * In development: http://localhost:3000
 * In production: https://meow.ai
 */
export function getAppUrl(path: string = ""): string {
	return new URL(path, getGlobalmeowcodeBackendUrl()).toString()
}

/**
 * Gets the API URL for the current environment.
 * Respects meowcode_BACKEND_BASE_URL environment variable for local development.
 * In development: http://localhost:3000
 * In production: https://api.meow.ai
 */
export function getApiUrl(path: string = ""): string {
	const backend = getGlobalmeowcodeBackendUrl()

	// If using a custom backend (not the default production URL), use it directly
	if (backend !== DEFAULT_meowcode_BACKEND_URL) {
		return new URL(path, backend).toString()
	}

	// In production, use the api subdomain
	return new URL(path, "https://api.meow.ai").toString()
}

/**
 * Gets the extension config URL, which uses a legacy subdomain structure.
 * In development: http://localhost:3000/extension-config.json
 * In production: https://api.meow.ai/extension-config.json
 */
export function getExtensionConfigUrl(): string {
	try {
		const backend = getGlobalmeowcodeBackendUrl()
		if (backend !== DEFAULT_meowcode_BACKEND_URL) {
			return getAppUrl("/extension-config.json")
		} else {
			return "https://api.meow.ai/extension-config.json"
		}
	} catch (error) {
		console.warn("Failed to build extension config URL:", error)
		return "https://api.meow.ai/extension-config.json"
	}
}
