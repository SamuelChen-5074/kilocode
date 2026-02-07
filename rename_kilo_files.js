const fs = require("fs")
const path = require("path")

const rootDir = process.cwd()
const ignoreDirs = [".git", "node_modules", "dist", "build", ".next", "out", "coverage", ".docusaurus", "generated"]

function getAllPaths(dir, pathList = []) {
	const entries = fs.readdirSync(dir)

	entries.forEach((entry) => {
		if (ignoreDirs.includes(entry)) return

		const fullPath = path.join(dir, entry)
		const stat = fs.statSync(fullPath)

		if (stat.isDirectory()) {
			getAllPaths(fullPath, pathList)
		}

		// Check if name contains "meowcode" (case insensitive)
		if (entry.toLowerCase().includes("meowcode") || entry.toLowerCase().includes("kilo-code")) {
			pathList.push(fullPath)
		}
	})

	return pathList
}

const pathsToRename = getAllPaths(rootDir)

// Sort by length descending to rename deepest first
pathsToRename.sort((a, b) => b.length - a.length)

let renamedCount = 0

pathsToRename.forEach((oldPath) => {
	const dir = path.dirname(oldPath)
	const oldName = path.basename(oldPath)

	let newName = oldName

	// Apply replacements on the name
	newName = newName.replace(/meowcode/g, "meowcode")
	newName = newName.replace(/KiloCode/g, "MeowCode")
	newName = newName.replace(/Kilo-Code/g, "Meow-Code")
	newName = newName.replace(/kilo-code/g, "meow-code")

	// Handle capitalization of 'meowcode' if it wasn't caught by exact match above
	// e.g. 'Meowcode' -> 'Meowcode'
	newName = newName.replace(/Meowcode/g, "Meowcode")

	if (newName !== oldName) {
		const newPath = path.join(dir, newName)
		try {
			fs.renameSync(oldPath, newPath)
			console.log(`Renamed: ${oldPath} -> ${newPath}`)
			renamedCount++
		} catch (err) {
			console.error(`Error renaming ${oldPath} to ${newPath}: ${err.message}`)
		}
	}
})

console.log(`Total items renamed: ${renamedCount}`)
