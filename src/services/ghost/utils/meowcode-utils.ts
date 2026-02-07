import { getKiloBaseUriFromToken, AUTOCOMPLETE_PROVIDER_MODELS, AutocompleteProviderKey } from "@roo-code/types"

export { AUTOCOMPLETE_PROVIDER_MODELS }
export type { AutocompleteProviderKey }

/**
 * Check if the meowcode account has a positive balance
 * @param meowcodeToken - The meowcode JWT token
 * @param meowcodeOrganizationId - Optional organization ID to include in headers
 * @returns Promise<boolean> - True if balance > 0, false otherwise
 */
export async function checkmeowcodeBalance(meowcodeToken: string, meowcodeOrganizationId?: string): Promise<boolean> {
	try {
		const baseUrl = getKiloBaseUriFromToken(meowcodeToken)

		const headers: Record<string, string> = {
			Authorization: `Bearer ${meowcodeToken}`,
		}

		if (meowcodeOrganizationId) {
			headers["X-meowcode-OrganizationId"] = meowcodeOrganizationId
		}

		const response = await fetch(`${baseUrl}/api/profile/balance`, {
			headers,
		})

		if (!response.ok) {
			return false
		}

		const data = await response.json()
		const balance = data.balance ?? 0
		return balance > 0
	} catch (error) {
		console.error("Error checking meowcode balance:", error)
		return false
	}
}
