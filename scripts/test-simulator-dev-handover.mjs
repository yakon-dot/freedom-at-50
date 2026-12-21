/**
 * Permanent Freedom Dev simulator handover contracts (no erase/uninstall).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { assertFreedomDevNativeEnv, DEV_NATIVE_ENV_BODY } from "./write-freedom-dev-native-env.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const agents = fs.readFileSync(path.join(root, "AGENTS.md"), "utf8");
const visual = fs.readFileSync(path.join(root, "docs/VISUAL-QA-CHECKLIST.md"), "utf8");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

assert.match(agents, /unlockPremiumWithoutPurchases/);
assert.match(agents, /Add Journey/);
assert.match(agents, /write-freedom-dev-native-env/);
assert.match(visual, /Freedom Dev simulator handover/);
assert.match(visual, /Add Journey/);
assert.equal(pkg.scripts["cap:ipad-incremental"], "node scripts/install-freedom-dev-ipad-incremental.mjs");
assert.equal(pkg.scripts["test:simulator-dev-handover"], "node scripts/test-simulator-dev-handover.mjs");
assert.equal(pkg.scripts["verify:freedom-dev-env"], "node scripts/verify-installed-freedom-dev-env.mjs");

const apply = spawnSync(process.execPath, ["scripts/write-freedom-dev-native-env.mjs"], { cwd: root });
assert.equal(apply.status, 0);
const iosEnv = fs.readFileSync(
  path.join(root, "ios", "App", "App", "public", "freedom-native-env.js"),
  "utf8"
);
assertFreedomDevNativeEnv(iosEnv, "ios/App/App/public after write");
assert.equal(iosEnv.trim(), DEV_NATIVE_ENV_BODY.trim());

assert.match(
  fs.readFileSync(path.join(root, "scripts/apply-ios-dev-identity.mjs"), "utf8"),
  /write-freedom-dev-native-env/
);
assert.match(
  fs.readFileSync(path.join(root, "freedom-native-env.js"), "utf8"),
  /unlockPremiumWithoutPurchases:\s*false/
);

console.log("PASS: simulator Dev handover contracts");