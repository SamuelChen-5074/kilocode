import { X_meowcode_VERSION } from "../../shared/meowcode/headers"
import { Package } from "../../shared/package"

export const DEFAULT_HEADERS = {
	// DO NOT ADJUST HTTP-Referer, OpenRouter uses this as an identifier
	// This needs coordination with them if adjustment is needed
	"HTTP-Referer": "https://meowcode.ai",
	"X-Title": "Meow Code",
	[X_meowcode_VERSION]: Package.version,
	"User-Agent": `meow-code/${Package.version}`,
}
