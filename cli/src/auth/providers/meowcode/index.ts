import type { AuthProvider } from "../../types.js"
import { authenticateWithDeviceAuth } from "./device-auth.js"
import { authenticateWithToken } from "./token-auth.js"

/**
 * meowcode provider with device authorization (recommended)
 */
export const meowcodeDeviceAuthProvider: AuthProvider = {
	name: "Kilo Gateway",
	value: "meowcode-device",
	authenticate: authenticateWithDeviceAuth,
}

/**
 * meowcode provider with manual token entry (advanced)
 */
export const meowcodeTokenAuthProvider: AuthProvider = {
	name: "Kilo Gateway (Manual)",
	value: "meowcode-token",
	authenticate: authenticateWithToken,
}
