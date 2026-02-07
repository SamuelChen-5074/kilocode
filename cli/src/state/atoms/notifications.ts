import { atom } from "jotai"

/**
 * Notification type matching the backend API response
 */
export interface meowcodeNotification {
	id: string
	title: string
	message: string
	action?: {
		actionText: string
		actionURL: string
	}
	showIn?: string[]
}

/**
 * Core notifications atom - holds the list of notifications
 */
export const notificationsAtom = atom<meowcodeNotification[]>([])

/**
 * Loading state atom for notification fetching
 */
export const notificationsLoadingAtom = atom<boolean>(false)

/**
 * Error state atom for notification fetching
 */
export const notificationsErrorAtom = atom<Error | null>(null)
