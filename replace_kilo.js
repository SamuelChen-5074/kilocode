const fs = require("fs")
const path = require("path")

const rootDir = process.cwd()
const ignoreDirs = [".git", "node_modules", "dist", "build", ".next", "out", "coverage", ".docusaurus", "generated"]
const binaryExtensions = [
	".png",
	".jpg",
	".jpeg",
	".gif",
	".ico",
	".pdf",
	".exe",
	".dll",
	".so",
	".dylib",
	".bin",
	".node",
]

function getAllFiles(dir, fileList = []) {
	const files = fs.readdirSync(dir)

	files.forEach((file) => {
		const filePath = path.join(dir, file)
		const stat = fs.statSync(filePath)

		if (stat.isDirectory()) {
			if (!ignoreDirs.includes(file)) {
				getAllFiles(filePath, fileList)
			}
		} else {
			if (!binaryExtensions.includes(path.extname(file).toLowerCase())) {
				fileList.push(filePath)
			}
		}
	})

	return fileList
}

const files = getAllFiles(rootDir)
let changedFiles = 0

files.forEach((file) => {
	try {
		let content = fs.readFileSync(file, "utf8")
		let originalContent = content

		// Replacements
		// 1. Meow Code -> Meow Code
		content = content.replace(/Meow Code/g, "Meow Code")

		// 2. meowcode -> meowcode
		content = content.replace(/meowcode/g, "meowcode")

		// 3. MeowCode -> MeowCode
		content = content.replace(/MeowCode/g, "MeowCode")

		// 4. Meow-Code -> Meow-Code (Covered by Meow Code? No. Covered by meowcode? No.)
		content = content.replace(/Meow-Code/g, "Meow-Code")

		// 5. meow-code -> meow-code
		content = content.replace(/meow-code/g, "meow-code")

		if (content !== originalContent) {
			fs.writeFileSync(file, content, "utf8")
			console.log(`Updated: ${file}`)
			changedFiles++
		}
	} catch (err) {
		console.error(`Error processing ${file}: ${err.message}`)
	}
})

console.log(`Total files updated: ${changedFiles}`)
