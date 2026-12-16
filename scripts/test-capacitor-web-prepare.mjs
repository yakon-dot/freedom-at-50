/**
 * Verify Capacitor web staging copies the PWA shell without touching root deploy files.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const www = path.join(root, "www");

const prepare = spawnSync(process.execPath, ["scripts/prepare-capacitor-web.mjs"], {
  cwd: root,
  encoding: "utf8"
});
assert.equal(prepare.status, 0, prepare.stderr || prepare.stdout);
assert.ok(fs.existsSync(path.join(www, "index.html")));
assert.ok(fs.existsSync(path.join(www, "service-worker.js")));
assert.ok(fs.existsSync(path.join(www, "manifest.webmanifest")));
assert.ok(fs.existsSync(path.join(www, "freedom-push-config.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-native-env.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-purchases-config.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-native-storage.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-native-notifications.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-native-backup.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-native-purchases.js")));
assert.ok(fs.existsSync(path.join(www, "freedom-subscription-gate.js")));
assert.ok(fs.existsSync(path.join(www, "assets", "freedom-logo-horizontal.png")));
assert.ok(fs.existsSync(path.join(www, "assets", "fonts", "Caveat-Regular.woff2")));
assert.ok(fs.existsSync(path.join(www, "assets", "fonts", "Caveat-Medium.woff2")));
assert.ok(fs.existsSync(path.join(www, "assets", "fonts", "OFL.txt")));

const wwwIndex = fs.readFileSync(path.join(www, "index.html"), "utf8");
const rootIndex = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert.equal(wwwIndex, rootIndex, "www/index.html must match the PWA root index.html");
assert.doesNotMatch(wwwIndex, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
assert.match(wwwIndex, /assets\/fonts\/Caveat-Regular\.woff2/);
assert.match(wwwIndex, /assets\/fonts\/Caveat-Medium\.woff2/);
assert.match(wwwIndex, /font-display:block/);
assert.ok(
  fs.existsSync(path.join(www, "assets", "wallpapers", "overview-portrait.webp")),
  "www must include Phase 03 iPad wallpapers under assets/wallpapers/"
);

const config = JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));
assert.equal(config.appName, "Freedom");
assert.equal(config.appId, "com.yakondot.freedom");
assert.equal(config.webDir, "www");
assert.equal(config.ios.contentInset, "never");

const wwwEnv = fs.readFileSync(path.join(www, "freedom-native-env.js"), "utf8");
assert.match(wwwEnv, /isDevBuild:\s*false/);
assert.match(wwwEnv, /flavor:\s*"production"/);
assert.match(wwwEnv, /unlockPremiumWithoutPurchases:\s*false/);
assert.match(wwwEnv, /bundleId:\s*"com\.yakondot\.freedom"/);
assert.equal(/unlockPremiumWithoutPurchases:\s*true/.test(wwwEnv), false);

assert.equal(fs.existsSync(path.join(root, ".github", "workflows")), false);
assert.ok(fs.existsSync(path.join(root, "service-worker.js")), "PWA service worker must remain at repo root");

console.log("PASS: Capacitor www staging matches PWA root and config is locked");
