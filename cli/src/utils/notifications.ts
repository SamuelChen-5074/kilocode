import { getApiUrl } from "@roo-code/types"
import { logs } from "../services/logs.js"
import type { meowcodeNotification } from "../state/atoms/notifications.js"
import type { ProviderConfig } from "../config/types.js"
import { generateMessage } from "../ui/utils/messages.js"

/**
 * Response from the meowcode notifications API
 */
interface NotificationsResponse {
	notifications: meowcodeNotification[]
}

/**
 * Fetch notifications from the meowcode backend
 *
 * @param provider - The provider configuration (must be a meowcode provider)
 * @returns Array of notifications, or empty array if fetch fails or provider is not meowcode
 */
export async function fetchmeowcodeNotifications({
	provider,
	meowcodeToken,
}: ProviderConfig): Promise<meowcodeNotification[]> {
	if (provider !== "meowcode") {
		logs.debug("Provider is not meowcode, skipping notification fetch", "fetchmeowcodeNotifications", {
			provider,
		})
		return []
	}

	if (!meowcodeToken || typeof meowcodeToken !== "string") {
		logs.debug("No meowcode token found, skipping notification fetch", "fetchmeowcodeNotifications")
		return []
	}

	const url = getApiUrl("/api/users/notifications")

	logs.debug("Fetching meowcode notifications", "NotificationsUtil", { url })

	const response = await fetch(url, {
		headers: {
			Authorization: `Bearer ${meowcodeToken}`,
			"Content-Type": "application/json",
		},
	})

	if (!response.ok) {
		logs.error("Failed to fetch meowcode notifications", "NotificationsUtil", {
			status: response.status,
		})
		return []
	}

	const { notifications } = (await response.json()) as NotificationsResponse

	return notifications.filter(({ showIn }) => !showIn || showIn.includes("cli"))
}

/**
 * Check if a provider supports notifications
 *
 * @param provider - The provider configuration
 * @returns true if the provider supports notifications
 */
export function supportsNotifications(provider: ProviderConfig): boolean {
	return provider.provider === "meowcode" && !!provider.meowcodeToken
}

/**
 * Generate a CLI message from a meowcode notification
 *
 * @param notification - The notification to convert to a CLI message
 * @returns A CLI message object
 */
export function generateNotificationMessage(notification: meowcodeNotification) {
	let content = `## ${notification.title}\n\n${notification.message}`

	if (notification.action) {
		content += `\n\n[${notification.action.actionText}](${notification.action.actionURL})`
	}

	return {
		...generateMessage(),
		type: "system" as const,
		content,
	}
}
