// Builds the Capacitor web bundle at dist/mobile: the exact production client
// build plus a self-hosted SPA shell, so the native apps run fully offline
// from local assets. The web/Vercel build path is untouched.
//
// Why this shape: the app is local-first — every page renders identically for
// every visitor, so the server-rendered HTML of "/" is a valid boot shell.
// (TanStack Start's own spa/prerender modes are broken under the current
// Lovable nitro-vite beta: the prerender preview server looks for
// dist/server/server.js, which this toolchain never emits.) We build with the
// node-server preset, boot the built server once, capture "/" as index.html,
// and stage it with the static assets. After hydration the client router owns
// all navigation, so one shell covers every route.
import { execSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4179;
const OUT = join(root, "dist", "mobile");

const version = process.env.APP_VERSION ?? "mobile-dev";
console.log("[mobile] building web bundle (node-server preset)…");
execSync("npm run build", {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NITRO_PRESET: "node-server", APP_VERSION: version },
});

console.log("[mobile] capturing SPA shell from the built server…");
const server = spawn("node", [join(root, ".output", "server", "index.mjs")], {
  env: { ...process.env, PORT: String(PORT), NITRO_PORT: String(PORT) },
  stdio: "ignore",
});

try {
  let html = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/`);
      if (res.ok) {
        html = await res.text();
        break;
      }
    } catch {
      // server still starting
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!html || !html.includes("<!DOCTYPE html>") || !html.includes("assets/")) {
    throw new Error("Could not capture a valid shell from the built server");
  }

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  cpSync(join(root, ".output", "public"), OUT, { recursive: true });
  writeFileSync(join(OUT, "index.html"), html);
  console.log(`[mobile] dist/mobile ready (shell ${html.length} bytes, version ${version})`);
} finally {
  server.kill();
}
