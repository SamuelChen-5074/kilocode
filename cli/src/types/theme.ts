/**
 * Theme Types
 *
 * Re-exports types from @meowcode/core-schemas for runtime validation
 * and backward compatibility with existing code.
 */

// Re-export all theme types from core-schemas
export {
	// Schemas
	themeTypeSchema,
	themeSchema,
	themeIdSchema,
	// Types
	type ThemeType,
	type Theme,
	type ThemeId,
} from "@meowcode/core-schemas"
