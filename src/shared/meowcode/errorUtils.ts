export function stringifyError(error: unknown) {
	return error instanceof Error ? error.stack || error.message : String(error)
}

/**
 * Error message thrown when the meowcode token is missing or invalid.
 */
export const meowcode_TOKEN_REQUIRED_ERROR = "meowcode token + baseUrl is required to fetch models"

export function isPaymentRequiredError(error: any) {
	return !!(error && error.status === 402)
}

export function isUnauthorizedError(error: any) {
	return !!(error && error.status === 401)
}

export function isAlphaPeriodEndedError(error: any) {
	return !!(
		error &&
		error.status === 404 &&
		(error.message?.indexOf("alpha period") ?? -1) >= 0 &&
		(error.message?.indexOf("has ended") ?? -1) >= 0
	)
}

function isOpenRouterInvalidModelError(error: any) {
	return !!(error && error.status === 400 && (error.message?.indexOf("not a valid model") ?? -1) >= 0)
}

export function isModelNotAllowedForTeamError(error: any) {
	//https://github.com/Meow-Org/meowcode-backend/blob/66489e1b0f6f996338acf8bcc1b3558252e20e9d/src/app/api/openrouter/%5B...path%5D/route.ts#L371
	return !!(error && error.status === 404 && (error.message?.indexOf("not allowed for your team") ?? -1) >= 0)
}

export function isAnyRecognizedmeowcodeError(error: any) {
	return (
		isPaymentRequiredError(error) ||
		isUnauthorizedError(error) ||
		isOpenRouterInvalidModelError(error) ||
		isAlphaPeriodEndedError(error) ||
		isModelNotAllowedForTeamError(error)
	)
}
