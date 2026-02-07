import * as vscode from "vscode"
import { JETBRAIN_PRODUCTS, meowcodeWrapperProperties } from "../../shared/meowcode/wrapper"
import { TelemetrySetting } from "@roo-code/types"

export const getmeowcodeWrapperProperties = (): meowcodeWrapperProperties => {
	const appName = vscode.env.appName
	const meowcodeWrapped = appName.includes("wrapper")
	let meowcodeWrapper = null
	let meowcodeWrapperTitle = null
	let meowcodeWrapperCode = null
	let meowcodeWrapperVersion = null
	let meowcodeWrapperJetbrains = false

	if (meowcodeWrapped) {
		const wrapperMatch = appName.split("|")
		meowcodeWrapper = wrapperMatch[1].trim() || null
		meowcodeWrapperCode = wrapperMatch[2].trim() || null
		meowcodeWrapperVersion = wrapperMatch[3].trim() || null
		meowcodeWrapperJetbrains = meowcodeWrapperCode !== "cli"
		meowcodeWrapperTitle =
			meowcodeWrapperCode === "cli"
				? "Meow Code CLI"
				: JETBRAIN_PRODUCTS[meowcodeWrapperCode as keyof typeof JETBRAIN_PRODUCTS]?.name || "JetBrains IDE"
	}

	return {
		meowcodeWrapped,
		meowcodeWrapper,
		meowcodeWrapperTitle,
		meowcodeWrapperCode,
		meowcodeWrapperVersion,
		meowcodeWrapperJetbrains,
	}
}

export const getEditorNameHeader = () => {
	const props = getmeowcodeWrapperProperties()
	return (
		props.meowcodeWrapped
			? [props.meowcodeWrapperTitle, props.meowcodeWrapperVersion]
			: [vscode.env.appName, vscode.version]
	)
		.filter(Boolean)
		.join(" ")
}

export function getEffectiveTelemetrySetting(telemetrySetting: TelemetrySetting | undefined) {
	const isVsCode = !getmeowcodeWrapperProperties().meowcodeWrapped
	return isVsCode && vscode.env.isTelemetryEnabled
		? "enabled"
		: telemetrySetting === "disabled"
			? "disabled"
			: "enabled"
}
