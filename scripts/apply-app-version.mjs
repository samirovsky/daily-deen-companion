// Single source of truth for app versions: package.json "version".
// Stamps iOS (MARKETING_VERSION / CURRENT_PROJECT_VERSION) and Android
// (versionName / versionCode). Run by CI and by `npx cap sync` consumers
// before any native build. versionCode = major*10000 + minor*100 + patch,
// which stays monotonic as long as versions only ever go up.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const [maj, min, pat] = version.split(".").map((n) => parseInt(n, 10) || 0);
const code = maj * 10000 + min * 100 + pat;

const pbx = join(root, "ios", "App", "App.xcodeproj", "project.pbxproj");
let ios = readFileSync(pbx, "utf8");
ios = ios
  .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`)
  .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${code};`);
writeFileSync(pbx, ios);

const gradle = join(root, "android", "app", "build.gradle");
let droid = readFileSync(gradle, "utf8");
droid = droid
  .replace(/versionName "[^"]*"/, `versionName "${version}"`)
  .replace(/versionCode \d+/, `versionCode ${code}`);
writeFileSync(gradle, droid);

console.log(`[version] ${version} (code ${code}) applied to iOS and Android`);
