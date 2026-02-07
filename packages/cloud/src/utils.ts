import type { ExtensionContext } from "vscode"

export function getUserAgent(context?: ExtensionContext): string {
	return `meow-code ${context?.extension?.packageJSON?.version || "unknown"}`
}
