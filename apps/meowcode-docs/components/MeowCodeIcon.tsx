import React from "react"
import { Icon } from "./Icon"

interface meowcodeIconProps {
	size?: string
}

export function meowcodeIcon({ size = "1.2em" }: meowcodeIconProps) {
	return <Icon src="/docs/img/meow-v1.svg" srcDark="/docs/img/meow-v1-white.svg" alt="Meow Code Icon" size={size} />
}
