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
	try {
		const files = fs.readdirSync(dir)

		files.forEach((file) => {
			if (ignoreDirs.includes(file)) return

			const filePath = path.join(dir, file)
			let stat
			try {
				stat = fs.statSync(filePath)
			} catch (e) {
				return
			}

			if (stat.isDirectory()) {
				getAllFiles(filePath, fileList)
			} else {
				if (!binaryExtensions.includes(path.extname(file).toLowerCase())) {
					fileList.push(filePath)
				}
			}
		})
	} catch (e) {
		console.error(`Error accessing ${dir}: ${e.message}`)
	}

	return fileList
}

const files = getAllFiles(rootDir)
let changedFiles = 0

files.forEach((file) => {
	try {
		let content = fs.readFileSync(file, "utf8")
		let originalContent = content

		// Replacements
		// 1. Meowcode -> Meowcode (Case sensitive)
		content = content.replace(/Meowcode/g, "Meowcode")

		// 2. MEOWCODE -> MEOWCODE (Case sensitive)
		content = content.replace(/MEOWCODE/g, "MEOWCODE")

		// 3. Just in case missed ones
		content = content.replace(/meowcode/g, "meowcode") // lowercase fallback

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
