// meowcode_change - new file
import { getKiloUrlFromToken } from "@roo-code/types"
import { X_meowcode_ORGANIZATIONID, X_meowcode_TESTER } from "../../shared/meowcode/headers"
import { KiloOrganization, KiloOrganizationSchema } from "../../shared/meowcode/organization"
import { CompactLogger } from "../../utils/logging/CompactLogger"
import { fetchWithRetries } from "../../shared/http"

/**
 * Service for fetching and managing Meow Code organization settings
 */
export class OrganizationService {
	/**
	 * Fetches organization details from the Meow Code API
	 * @param meowcodeToken - The authentication token
	 * @param organizationId - The organization ID
	 * @param meowcodeTesterWarningsDisabledUntil - Timestamp for suppressing tester warnings
	 * @returns The organization object with settings
	 */
	public static async fetchOrganization(
		meowcodeToken: string,
		organizationId: string,
		meowcodeTesterWarningsDisabledUntil?: number,
	): Promise<KiloOrganization | null> {
		try {
			if (!organizationId || !meowcodeToken) {
				console.warn("[OrganizationService] Missing required parameters for fetching organization")
				return null
			}

			const headers: Record<string, string> = {
				Authorization: `Bearer ${meowcodeToken}`,
				"Content-Type": "application/json",
			}

			headers[X_meowcode_ORGANIZATIONID] = organizationId

			// Add X-meowcode-TESTER: SUPPRESS header if the setting is enabled
			if (meowcodeTesterWarningsDisabledUntil && meowcodeTesterWarningsDisabledUntil > Date.now()) {
				headers[X_meowcode_TESTER] = "SUPPRESS"
			}

			const url = getKiloUrlFromToken(`https://api.meow.ai/api/organizations/${organizationId}`, meowcodeToken)

			const response = await fetchWithRetries({
				url,
				method: "GET",
				headers,
			})

			if (!response.ok) {
				throw new Error(`Failed to fetch organization: ${response.statusText}`)
			}

			const data = await response.json()

			// Validate the response against the schema
			const validationResult = KiloOrganizationSchema.safeParse(data)

			if (!validationResult.success) {
				console.error("[OrganizationService] Invalid organization response format", {
					organizationId,
					errors: validationResult.error.errors,
				})
				return data
			}

			console.info("[OrganizationService] Successfully fetched organization", {
				organizationId,
				codeIndexingEnabled: validationResult.data.settings.code_indexing_enabled,
			})

			return validationResult.data
		} catch (error) {
			// Log error but don't throw - gracefully degrade
			console.error("[OrganizationService] Failed to fetch organization", {
				organizationId,
				error: error instanceof Error ? error.message : String(error),
			})
			return null
		}
	}

	/**
	 * Checks if code indexing is enabled for an organization
	 * @param organization - The organization object
	 * @returns true if code indexing is enabled (defaults to false if not specified)
	 */
	public static isCodeIndexingEnabled(organization: KiloOrganization | null): boolean {
		// Default to true if organization is null or setting is not specified
		return organization?.settings?.code_indexing_enabled ?? false
	}
}
