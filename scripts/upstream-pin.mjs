// Canonical upstream bundle source for this plugin, read by scripts/*.mjs.
// The pinned npm version is the single source of truth for builds (local and
// CI), so the committed lib/client.js is byte-reproducible. Note: the desktop
// app's app.asar copy of the same version can differ in CSS-module hash seeds;
// builds here intentionally use the npm artifact, not the app copy.
//
// Bump via: npm run upstream:pin -- <version>
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const pin = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "upstream.json"), "utf8"))
export const UPSTREAM_PACKAGE = String(pin.package ?? "@deepseek-ai/dsh-client-ui-workspace")
export const UPSTREAM_VERSION = process.env.UPSTREAM_VERSION?.trim() || String(pin.version)
