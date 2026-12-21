/**
 * Re-apply Freedom Dev / production iOS identities after `npx cap sync ios`.
 *
 * Capacitor's editProjectSettingsIOS replaces EVERY PRODUCT_BUNDLE_IDENTIFIER in
 * project.pbxproj and rewrites CFBundleDisplayName in Info.plist from
 * capacitor.config.json (production). This script restores the Debug/Dev split
 * without ever changing the committed production Capacitor appId / appName.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { stripMacOsMetadata } from "./strip-macos-metadata.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pbxPath = path.join(root, "ios/App/App.xcodeproj/project.pbxproj");
const plistPath = path.join(root, "ios/App/App/Info.plist");
const debugXcconfigPath = path.join(root, "ios/debug.xcconfig");
const releaseXcconfigPath = path.join(root, "ios/release.xcconfig");
const capConfigPath = path.join(root, "capacitor.config.json");
const devIconPath = path.join(
  root,
  "ios/App/App/Assets.xcassets/AppIconDev.appiconset/AppIconDev-512@2x.png"
);
const prodIconPath = path.join(
  root,
  "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png"
);

const PROD_BUNDLE_ID = "com.yakondot.freedom";
const DEV_BUNDLE_ID = "com.yakondot.freedom.dev";
const PROD_DISPLAY_NAME = "Freedom";
const DEV_DISPLAY_NAME = "Freedom Dev";

function replaceTargetBundleAndIcon(pbx, configName, bundleId, iconName) {
  const pattern = new RegExp(
    `(504EC31[78]1FED79650016851F \\/\\* ${configName} \\*\\/ = \\{[\\s\\S]*?buildSettings = \\{[\\s\\S]*?)ASSETCATALOG_COMPILER_APPICON_NAME = [^;]+;([\\s\\S]*?)PRODUCT_BUNDLE_IDENTIFIER = [^;]+;`,
    "m"
  );
  assert.match(pbx, pattern, `Missing target ${configName} build settings block`);
  return pbx.replace(
    pattern,
    `$1ASSETCATALOG_COMPILER_APPICON_NAME = ${iconName};$2PRODUCT_BUNDLE_IDENTIFIER = ${bundleId};`
  );
}

function ensureReleaseXcconfigReference(pbx) {
  if (!pbx.includes("release.xcconfig")) {
    throw new Error(
      "project.pbxproj is missing release.xcconfig — restore the Freedom Dev identity project wiring."
    );
  }
  return pbx;
}

function replaceTargetDeviceFamily(pbx, configName, family) {
  const pattern = new RegExp(
    `(504EC31[78]1FED79650016851F \\/\\* ${configName} \\*\\/ = \\{[\\s\\S]*?TARGETED_DEVICE_FAMILY = )[^;]+;`,
    "m"
  );
  assert.match(pbx, pattern, `Missing TARGETED_DEVICE_FAMILY in ${configName}`);
  return pbx.replace(pattern, `$1${family};`);
}

function applyPbxIdentities(pbx) {
  let next = ensureReleaseXcconfigReference(pbx);
  next = replaceTargetBundleAndIcon(next, "Debug", DEV_BUNDLE_ID, "AppIconDev");
  next = replaceTargetBundleAndIcon(next, "Release", PROD_BUNDLE_ID, "AppIcon");
  /* Freedom Dev (Debug) enables native iPad; production Release stays iPhone-only until V2 ships. */
  next = replaceTargetDeviceFamily(next, "Debug", '"1,2"');
  next = replaceTargetDeviceFamily(next, "Release", "1");
  return next;
}

function applyPlistDisplayName(plist) {
  const restored = plist.replace(
    /<key>CFBundleDisplayName<\/key>\s*<string>[^<]*<\/string>/,
    `<key>CFBundleDisplayName</key>\n        <string>$(FREEDOM_DISPLAY_NAME)</string>`
  );
  assert.match(
    restored,
    /CFBundleDisplayName<\/key>\s*<string>\$\(FREEDOM_DISPLAY_NAME\)<\/string>/,
    "Info.plist must keep CFBundleDisplayName as $(FREEDOM_DISPLAY_NAME)"
  );
  return restored;
}

function assertXcconfig(filePath, expectedName, expectedFlavor) {
  const text = fs.readFileSync(filePath, "utf8");
  assert.match(
    text,
    new RegExp(`FREEDOM_DISPLAY_NAME\\s*=\\s*${expectedName.replace(/ /g, "\\s+")}`)
  );
  assert.match(text, new RegExp(`FREEDOM_NATIVE_FLAVOR\\s*=\\s*${expectedFlavor}`));
}

function assertProductionCapacitorConfig() {
  const config = JSON.parse(fs.readFileSync(capConfigPath, "utf8"));
  assert.equal(config.appId, PROD_BUNDLE_ID);
  assert.equal(config.appName, PROD_DISPLAY_NAME);
}

function main() {
  assertProductionCapacitorConfig();
  assert.ok(fs.existsSync(devIconPath), "Missing AppIconDev asset");
  assert.ok(fs.existsSync(prodIconPath), "Missing production AppIcon asset");
  assertXcconfig(debugXcconfigPath, DEV_DISPLAY_NAME, "dev");
  assertXcconfig(releaseXcconfigPath, PROD_DISPLAY_NAME, "production");

  const pbxBefore = fs.readFileSync(pbxPath, "utf8");
  const pbxAfter = applyPbxIdentities(pbxBefore);
  fs.writeFileSync(pbxPath, pbxAfter, "utf8");

  const plistBefore = fs.readFileSync(plistPath, "utf8");
  const plistAfter = applyPlistDisplayName(plistBefore);
  fs.writeFileSync(plistPath, plistAfter, "utf8");

  /* Verify resolved identities after write. */
  const pbx = fs.readFileSync(pbxPath, "utf8");
  const debugBlock = pbx.match(
    /504EC3171FED79650016851F \/\* Debug \*\/ = \{[\s\S]*?name = Debug;/
  );
  const releaseBlock = pbx.match(
    /504EC3181FED79650016851F \/\* Release \*\/ = \{[\s\S]*?name = Release;/
  );
  assert.ok(debugBlock, "Debug target configuration missing");
  assert.ok(releaseBlock, "Release target configuration missing");
  assert.match(debugBlock[0], new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${DEV_BUNDLE_ID};`));
  assert.match(debugBlock[0], /ASSETCATALOG_COMPILER_APPICON_NAME = AppIconDev;/);
  assert.match(debugBlock[0], /TARGETED_DEVICE_FAMILY = "1,2";/);
  assert.match(releaseBlock[0], new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${PROD_BUNDLE_ID};`));
  assert.match(releaseBlock[0], /ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;/);
  assert.match(releaseBlock[0], /TARGETED_DEVICE_FAMILY = 1;/);
  assert.equal(
    (pbx.match(new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${DEV_BUNDLE_ID};`, "g")) || []).length,
    1
  );
  assert.equal(
    (pbx.match(new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${PROD_BUNDLE_ID};`, "g")) || []).length,
    1
  );

  console.log(
    "Applied iOS identities: Debug=" +
      DEV_BUNDLE_ID +
      " / " +
      DEV_DISPLAY_NAME +
      " / AppIconDev / iPhone+iPad; Release=" +
      PROD_BUNDLE_ID +
      " / " +
      PROD_DISPLAY_NAME +
      " / AppIcon / iPhone-only"
  );
  const iosPublic = path.join(root, "ios", "App", "App", "public");
  stripMacOsMetadata(iosPublic);
  const envWrite = spawnSync(process.execPath, ["scripts/write-freedom-dev-native-env.mjs"], {
    cwd: root,
    encoding: "utf8"
  });
  if (envWrite.status !== 0) {
    console.error(envWrite.stderr || envWrite.stdout);
    process.exit(envWrite.status || 1);
  }
}

main();
