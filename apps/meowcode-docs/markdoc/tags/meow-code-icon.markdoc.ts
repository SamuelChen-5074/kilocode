import { meowcodeIcon } from "../../components"

export const meowcodeIcon = {
	render: meowcodeIcon,
	selfClosing: true,
	attributes: {
		size: {
			type: String,
			default: "1.2em",
			description: "Size of the icon (CSS height value)",
		},
	},
}
