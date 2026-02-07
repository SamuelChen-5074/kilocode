import { JETBRAIN_PRODUCTS } from "../../../../src/shared/meowcode/wrapper"
import { getAppUrl } from "@roo-code/types"

type WrapperPropsForWebview =
	| import("@roo-code/types").meowcodeWrapperProperties
	| import("../../../../src/shared/meowcode/wrapper").meowcodeWrapperProperties // meowcode_change

const getJetbrainsUrlScheme = (code: string) => {
	return JETBRAIN_PRODUCTS[code as keyof typeof JETBRAIN_PRODUCTS]?.urlScheme || "jetbrains"
}

const getmeowcodeSource = (uriScheme: string = "vscode", meowcodeWrapperProperties?: WrapperPropsForWebview) => {
	if (
		!meowcodeWrapperProperties?.meowcodeWrapped ||
		!(meowcodeWrapperProperties as any).meowcodeWrapper ||
		!(meowcodeWrapperProperties as any).meowcodeWrapperCode
	) {
		return uriScheme
	}

	return `${getJetbrainsUrlScheme((meowcodeWrapperProperties as any).meowcodeWrapperCode)}` // meowcode_change
}

export function getmeowcodeBackendSignInUrl(
	uriScheme: string = "vscode",
	uiKind: string = "Desktop",
	meowcodeWrapperProperties?: WrapperPropsForWebview, // meowcode_change
) {
	const source = uiKind === "Web" ? "web" : getmeowcodeSource(uriScheme, meowcodeWrapperProperties)
	return getAppUrl(`/sign-in-to-editor?source=${source}`)
}

export function getmeowcodeBackendSignUpUrl(
	uriScheme: string = "vscode",
	uiKind: string = "Desktop",
	meowcodeWrapperProperties?: WrapperPropsForWebview, // meowcode_change
) {
	const source = uiKind === "Web" ? "web" : getmeowcodeSource(uriScheme, meowcodeWrapperProperties)
	return getAppUrl(`/users/sign_up?source=${source}`)
}
