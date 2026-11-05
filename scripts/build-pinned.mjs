// Build lib/client.js from the pinned npm upstream (scripts/upstream.json).
// This is the canonical build: CI runs the same thing, so a committed
// lib/client.js must be byte-identical to `npm run build:pinned`.
import { spawnSync } from "node:child_process"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))

const fetchResult = spawnSync("node", [join(here, "fetch-upstream.mjs")], { encoding: "utf8" })
process.stderr.write(fetchResult.stderr ?? "")
if (fetchResult.status !== 0) process.exit(fetchResult.status ?? 1)
const bundle = fetchResult.stdout.trim()

const build = spawnSync("node", [join(here, "..", "lib", "build.mjs")], {
	stdio: "inherit",
	env: { ...process.env, DSH_WORKSPACE_BUNDLE: bundle },
})
process.exit(build.status ?? 1)
