// Bump the pinned upstream version: npm run upstream:pin -- <version>
// Rewrites scripts/upstream.json, then rebuilds lib/client.js from the new
// pin and runs the test suite. Review the diff, verify the panel, commit.
import { spawnSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const newVersion = process.argv[2]?.trim()
if (!newVersion || !/^\d+\.\d+\.\d+(-rc\.\d+)?$/.test(newVersion)) {
	console.error("usage: npm run upstream:pin -- <version>   e.g. npm run upstream:pin -- 0.2.2-rc.1")
	process.exit(1)
}

const pinPath = join(here, "upstream.json")
const pin = JSON.parse(readFileSync(pinPath, "utf8"))
const previous = pin.version
pin.version = newVersion
writeFileSync(pinPath, JSON.stringify(pin, null, "\t") + "\n")
console.log(`upstream pin: ${previous} -> ${newVersion}`)

const build = spawnSync("npm", ["run", "--silent", "build:pinned"], { stdio: "inherit" })
if (build.status !== 0) process.exit(build.status ?? 1)
const test = spawnSync("npm", ["test"], { stdio: "inherit" })
process.exit(test.status ?? 1)
