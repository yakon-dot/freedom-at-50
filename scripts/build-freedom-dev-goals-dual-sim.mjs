/**
 * Build Freedom Dev once, install on iPhone 17 + iPad Pro 13-inch (M5), launch both for Goals review.
 * Enter Demo Mode on each device, then open Goals (matching demo data).
 */
import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripMacOsMetadata } from "./strip-macos-metadata.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ipadId = process.env.FREEDOM_IPAD_SIM_ID || "AC49CC8D-847F-43F1-BBDF-357D643EEFC4";
const derivedData = path.join(root, "ios", "DerivedDataPhase035");
const appPath = path.join(derivedData, "Build/Products/Debug-iphonesimulator/App.app");
const bundleId = "com.yakondot.freedom.dev";

function run(cmd, args, opts = {}) {
  execFileSync(cmd, args, { stdio: "inherit", cwd: opts.cwd || root, ...opts });
}

function resolveIphone17Id() {
  const env = process.env.FREEDOM_IPHONE_SIM_ID;
  if (env) return env;
  const raw = execSync("xcrun simctl list devices available -j", { encoding: "utf8" });
  const data = JSON.parse(raw);
  for (const runtime of Object.values(data.devices || {})) {
    for (const dev of runtime) {
      if (dev.isAvailable !== false && /^iPhone 17$/.test(dev.name)) return dev.udid;
    }
  }
  throw new Error("iPhone 17 simulator not found (set FREEDOM_IPHONE_SIM_ID)");
}

function boot(id) {
  try {
    run("xcrun", ["simctl", "boot", id]);
  } catch {
    /* already booted */
  }
  run("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", id]);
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
    "-sdk",
    "iphonesimulator",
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

const iphoneId = resolveIphone17Id();
for (const id of [iphoneId, ipadId]) {
  boot(id);
  run("xcrun", ["simctl", "install", id, appPath]);
  run("xcrun", ["simctl", "launch", id, bundleId]);
}

console.log("PASS: Freedom Dev on iPhone 17 (" + iphoneId + ") and iPad (" + ipadId + ")");
console.log("On each simulator: complete splash → Demo → Goals tab (demo data). Review collapsed, expanded, iPad drawer.");