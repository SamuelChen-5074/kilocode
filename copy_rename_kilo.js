const fs = require("fs")
const path = require("path")

const rootDir = process.cwd()
const ignoreDirs = [".git", "node_modules", "dist", "build", ".next", "out", "coverage", ".docusaurus", "generated"]

function getAllPaths(dir, pathList = []) {
	try {
		const entries = fs.readdirSync(dir)

		entries.forEach((entry) => {
			if (ignoreDirs.includes(entry)) return

			const fullPath = path.join(dir, entry)
			let stat
			try {
				stat = fs.statSync(fullPath)
			} catch (e) {
				// File might have been moved/deleted during traversal if script logic is flawed?
				// Or race condition. Just skip.
				return
			}

			if (stat.isDirectory()) {
				getAllPaths(fullPath, pathList)
			}

			// Check match
			if (entry.toLowerCase().includes("meowcode") || entry.toLowerCase().includes("kilo-code")) {
				pathList.push(fullPath)
			}
		})
	} catch (e) {
		console.error(`Error reading directory ${dir}: ${e.message}`)
	}

	return pathList
}

const pathsToRename = getAllPaths(rootDir)

// Sort by length descending to rename deepest first
pathsToRename.sort((a, b) => b.length - a.length)

let renamedCount = 0

pathsToRename.forEach((oldPath) => {
	// Check if path still exists (might be inside a renamed directory)
	if (!fs.existsSync(oldPath)) return

	const dir = path.dirname(oldPath)
	const oldName = path.basename(oldPath)

	let newName = oldName

	// Apply replacements on the name
	newName = newName.replace(/meowcode/g, "meowcode")
	newName = newName.replace(/KiloCode/g, "MeowCode")
	newName = newName.replace(/Kilo-Code/g, "Meow-Code")
	newName = newName.replace(/kilo-code/g, "meow-code")
	newName = newName.replace(/Meowcode/g, "Meowcode")

	if (newName !== oldName) {
		const newPath = path.join(dir, newName)
		const stat = fs.statSync(oldPath)

		try {
			if (stat.isDirectory()) {
				// Try renaming first
				try {
					fs.renameSync(oldPath, newPath)
					console.log(`Renamed directory: ${oldPath} -> ${newPath}`)
					renamedCount++
				} catch (renameErr) {
					console.warn(`Rename failed for ${oldPath} (${renameErr.code}), trying copy/delete...`)
					try {
						fs.cpSync(oldPath, newPath, { recursive: true })
						// Wait a bit? No, synchronous.
						fs.rmSync(oldPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 })
						console.log(`Copied and deleted directory: ${oldPath} -> ${newPath}`)
						renamedCount++
					} catch (copyErr) {
						console.error(`Copy/Delete failed for ${oldPath}: ${copyErr.message}`)
					}
				}
			} else {
				fs.renameSync(oldPath, newPath)
				console.log(`Renamed file: ${oldPath} -> ${newPath}`)
				renamedCount++
			}
		} catch (err) {
			console.error(`Error processing ${oldPath} to ${newPath}: ${err.message}`)
		}
	}
})

console.log(`Total items processed: ${renamedCount}`)
