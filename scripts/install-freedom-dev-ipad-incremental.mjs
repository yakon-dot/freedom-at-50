/**
 * Fast Freedom Dev iPad install: cap:sync (writes Dev native env) + patch .app public in place.
 * Never uninstall or erase review simulators (AGENTS.md).
 */
import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripMacOsMetadata } from "./strip-macos-metadata.mjs";
import { assertFreedomDevNativeEnv } from "./write-freedom-dev-native-env.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const simId = process.env.FREEDOM_IPAD_SIM_ID || "AC49CC8D-847F-43F1-BBDF-357D643EEFC4";
const derivedData = path.join(root, "ios", "DerivedDataPhase035");
const appPath = path.join(derivedData, "Build/Products/Debug-iphonesimulator/App.app");
const bundleId = "com.yakondot.freedom.dev";
const iosPublic = path.join(root, "ios", "App", "App", "public");

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: "inherit", cwd: root });
}

run("npm", ["run", "cap:sync"]);

if (!fs.existsSync(appPath)) {
  console.error("No App.app at", appPath, "— run cap:ipad-sim or xcodebuild once, then retry.");
  process.exit(1);
}

const envSrc = path.join(iosPublic, "freedom-native-env.js");
const envText = fs.readFileSync(envSrc, "utf8");
if (!/unlockPremiumWithoutPurchases:\s*true/.test(envText)) {
  console.error("BLOCKER: ios/App/App/public/freedom-native-env.js missing Dev unlock — cap:sync repair failed.");
  process.exit(1);
}

execFileSync("rsync", ["-a", "--delete", `${iosPublic}/`, `${appPath}/public/`], { stdio: "inherit" });
stripMacOsMetadata(appPath);

const appEnv = fs.readFileSync(path.join(appPath, "public", "freedom-native-env.js"), "utf8");
assertFreedomDevNativeEnv(appEnv, "App.app/public");

try {
  run("xcrun", ["simctl", "boot", simId]);
} catch {
  /* already booted */
}
run("open", ["-a", "Simulator", "--args", "-CurrentDeviceUDID", simId]);
run("xcrun", ["simctl", "install", simId, appPath]);
try {
  run("xcrun", ["simctl", "terminate", simId, bundleId]);
} catch {
  /* not running */
}
run("xcrun", ["simctl", "launch", simId, bundleId]);

const container = execFileSync("xcrun", ["simctl", "get_app_container", simId, bundleId, "app"], {
  encoding: "utf8"
}).trim();
const installedEnv = fs.readFileSync(path.join(container, "public", "freedom-native-env.js"), "utf8");
assertFreedomDevNativeEnv(installedEnv, "installed .app container");
console.log("PASS: Freedom Dev incremental install on", simId, "with Dev Premium override");

function resolveIphone17Id() {
  const env = process.env.FREEDOM_IPHONE_SIM_ID;
  if (env) return env;
  const data = JSON.parse(execSync("xcrun simctl list devices available -j", { encoding: "utf8" }));
  for (const runtime of Object.values(data.devices || {})) {
    for (const dev of runtime) {
      if (dev.isAvailable !== false && /^iPhone 17$/.test(dev.name)) return dev.udid;
    }
  }
  return null;
}

const iphoneId=process.env.FREEDOM_INCREMENTAL_IPAD_ONLY==="1"?null:resolveIphone17Id();
if (iphoneId) {
  try {
    run("xcrun", ["simctl", "boot", iphoneId]);
  } catch {
    /* already booted */
  }
  run("xcrun", ["simctl", "install", iphoneId, appPath]);
  try {
    run("xcrun", ["simctl", "terminate", iphoneId, bundleId]);
  } catch {
    /* not running */
  }
  run("xcrun", ["simctl", "launch", iphoneId, bundleId]);
  const iphoneContainer = execFileSync("xcrun", ["simctl", "get_app_container", iphoneId, bundleId, "app"], {
    encoding: "utf8"
  }).trim();
  assertFreedomDevNativeEnv(
    fs.readFileSync(path.join(iphoneContainer, "public", "freedom-native-env.js"), "utf8"),
    "iPhone installed .app"
  );
  console.log("PASS: Freedom Dev incremental install on iPhone 17", iphoneId);
} else {
  console.warn("SKIP: iPhone 17 simulator not found for incremental install");
}