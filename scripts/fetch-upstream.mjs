// Install the pinned upstream @deepseek-ai/dsh-client-ui-workspace (see
// upstream-pin.mjs) into upstream-tmp/ and print its browser bundle path on
// stdout. All progress goes to stderr. Used by scripts/build-pinned.mjs and
// the CI workflows:
//
//   DSH_WORKSPACE_BUNDLE="$(node scripts/fetch-upstream.mjs)" node lib/build.mjs
//
// A minimal package.json is written into the temp dir so npm does not walk up
// and install into the project root.
import { spawnSync } from "node:child_process"
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { UPSTREAM_PACKAGE, UPSTREAM_VERSION } from "./upstream-pin.mjs"

const pkg = `${UPSTREAM_PACKAGE}@${UPSTREAM_VERSION}`
const dir = resolve("upstream-tmp")

mkdirSync(dir, { recursive: true })
writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "wtp-upstream-fetch", version: "0.0.0", private: true }) + "\n")
const result = spawnSync("npm", ["install", "--no-save", "--no-audit", "--no-fund", "--loglevel=warn", pkg], {
	cwd: dir,
	// Capture npm's stdout (the "up to date" summary) and route it to stderr
	// so this script's stdout carries only the bundle path.
	encoding: "utf8",
	env: { ...process.env, npm_config_cache: join(dir, ".npm-cache") },
})
if (result.stdout) process.stderr.write(result.stdout)
if (result.stderr) process.stderr.write(result.stderr)
if (result.status !== 0) process.exit(result.status ?? 1)

const installedDir = join(dir, "node_modules", UPSTREAM_PACKAGE)
const bundle = join(installedDir, "lib", "client.js")
if (!existsSync(bundle)) {
	console.error(`fetch-upstream: ${pkg} installed but no bundle at ${bundle}`)
	process.exit(1)
}
const installed = JSON.parse(readFileSync(join(installedDir, "package.json"), "utf8")).version
console.error(`fetch-upstream: installed ${pkg} (resolved ${installed})`)
process.stdout.write(bundle)
