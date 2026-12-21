/**
 * Build, install, and launch Freedom Dev on the iPad Pro 13-inch (M5) simulator.
 * Applies macOS metadata stripping before and after xcodebuild (CodeSign workaround).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripMacOsMetadata } from "./strip-macos-metadata.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const simId = process.env.FREEDOM_IPAD_SIM_ID || "AC49CC8D-847F-43F1-BBDF-357D643EEFC4";
const derivedData = path.join(root, "ios", "DerivedDataPhase035");
const appPath = path.join(derivedData, "Build/Products/Debug-iphonesimulator/App.app");
const bundleId = "com.yakondot.freedom.dev";

function run(cmd, args, opts = {}) {
  execFileSync(cmd, args, { stdio: "inherit", cwd: opts.cwd || root, ...opts });
}

run("npm", ["run", "cap:sync"]);
stripMacOsMetadata(path.join(root, "ios", "App", "App", "public"));

if (fs.existsSync(derivedData)) {
  fs.rmSync(derivedData, { recursive: true, force: true });
}

run(
  "xcodebuild",
  [
    "-project",
    "App.xcodeproj",
    "-scheme",
    "App",
    "-configuration",
    "Debug",
    "-destination",
    `platform=iOS Simulator,id=${simId}`,
    "-derivedDataPath",
    derivedData,
    "build"
  ],
  { cwd: path.join(root, "ios", "App") }
);

if (!fs.existsSync(appPath)) {
  console.error("Build succeeded but App.app not found at", appPath);
  process.exit(1);
}

stripMacOsMetadata(appPath);

try {
  run("xcrun", ["simctl", "boot", simId]);
} catch {
  /* already booted */
}
/* In-place upgrade — preserves WKWebView localStorage (AGENTS.md simulator data rules). */
run("xcrun", ["simctl", "install", simId, appPath]);
run("xcrun", ["simctl", "launch", simId, bundleId]);
run(process.execPath, ["scripts/verify-installed-freedom-dev-env.mjs"]);

console.log(`PASS: Freedom Dev installed and launched on simulator ${simId}`);