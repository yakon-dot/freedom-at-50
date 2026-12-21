/**
 * Protect production iOS identity and Freedom Dev Debug split.
 * Simulates Capacitor sync overwriting bundle IDs / display name, then re-applies.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pbxPath = path.join(root, "ios/App/App.xcodeproj/project.pbxproj");
const plistPath = path.join(root, "ios/App/App/Info.plist");
const capConfigPath = path.join(root, "capacitor.config.json");
const debugXcconfig = fs.readFileSync(path.join(root, "ios/debug.xcconfig"), "utf8");
const releaseXcconfig = fs.readFileSync(path.join(root, "ios/release.xcconfig"), "utf8");
const purchasesCfg = fs.readFileSync(path.join(root, "freedom-purchases-config.js"), "utf8");
const nativePurchases = fs.readFileSync(path.join(root, "freedom-native-purchases.js"), "utf8");
const nativeEnv = fs.readFileSync(path.join(root, "freedom-native-env.js"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const docs = fs.readFileSync(path.join(root, "native/CAPACITOR-IOS.md"), "utf8");

const PROD_BUNDLE_ID = "com.yakondot.freedom";
const DEV_BUNDLE_ID = "com.yakondot.freedom.dev";

function readIdentities(pbx) {
  const debugBlock = pbx.match(
    /504EC3171FED79650016851F \/\* Debug \*\/ = \{[\s\S]*?name = Debug;/
  );
  const releaseBlock = pbx.match(
    /504EC3181FED79650016851F \/\* Release \*\/ = \{[\s\S]*?name = Release;/
  );
  assert.ok(debugBlock, "Debug target configuration missing");
  assert.ok(releaseBlock, "Release target configuration missing");
  return { debug: debugBlock[0], release: releaseBlock[0] };
}

/* Production Capacitor config stays locked. */
{
  const config = JSON.parse(fs.readFileSync(capConfigPath, "utf8"));
  assert.equal(config.appId, PROD_BUNDLE_ID);
  assert.equal(config.appName, "Freedom");
  console.log("PASS: capacitor.config.json keeps production appId and appName");
}

/* xcconfig display names / flavors. */
{
  assert.match(debugXcconfig, /FREEDOM_DISPLAY_NAME\s*=\s*Freedom Dev/);
  assert.match(debugXcconfig, /FREEDOM_NATIVE_FLAVOR\s*=\s*dev/);
  assert.match(releaseXcconfig, /FREEDOM_DISPLAY_NAME\s*=\s*Freedom\b/);
  assert.match(releaseXcconfig, /FREEDOM_NATIVE_FLAVOR\s*=\s*production/);
  assert.equal(/Freedom Dev/.test(releaseXcconfig), false);
  console.log("PASS: Debug/Release xcconfig display names and flavors");
}

/* Info.plist uses build-setting display name. */
{
  const plist = fs.readFileSync(plistPath, "utf8");
  assert.match(plist, /CFBundleDisplayName<\/key>\s*<string>\$\(FREEDOM_DISPLAY_NAME\)<\/string>/);
  assert.equal(/<string>Freedom<\/string>/.test(plist.split("CFBundleDisplayName")[1]?.slice(0, 120) || ""), false);
  console.log("PASS: Info.plist CFBundleDisplayName uses $(FREEDOM_DISPLAY_NAME)");
}

/* Current project identities. */
{
  const pbx = fs.readFileSync(pbxPath, "utf8");
  const ids = readIdentities(pbx);
  assert.match(ids.debug, new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${DEV_BUNDLE_ID};`));
  assert.match(ids.debug, /ASSETCATALOG_COMPILER_APPICON_NAME = AppIconDev;/);
  assert.match(ids.debug, /TARGETED_DEVICE_FAMILY = "1,2";/);
  assert.match(ids.release, new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${PROD_BUNDLE_ID};`));
  assert.match(ids.release, /ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;/);
  assert.match(ids.release, /TARGETED_DEVICE_FAMILY = 1;/);
  assert.match(pbx, /release\.xcconfig/);
  assert.match(pbx, /Write Freedom native env/);
  assert.match(pbx, /isDevBuild: true/);
  assert.match(pbx, /isDevBuild: false/);
  assert.match(pbx, /bundleId: \\"com\.yakondot\.freedom\.dev\\"/);
  assert.match(pbx, /bundleId: \\"com\.yakondot\.freedom\\"/);
  assert.match(pbx, /unlockPremiumWithoutPurchases: true/);
  assert.match(pbx, /unlockPremiumWithoutPurchases: false/);
  assert.ok(
    fs.existsSync(
      path.join(root, "ios/App/App/Assets.xcassets/AppIconDev.appiconset/AppIconDev-512@2x.png")
    )
  );
  assert.ok(
    fs.existsSync(
      path.join(root, "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png")
    )
  );
  console.log("PASS: Debug/Release bundle IDs, icons, and native-env build phase");
}

/* npm cap:sync must re-apply identities after Capacitor sync. */
{
  assert.match(pkg.scripts["cap:sync"], /apply-ios-dev-identity\.mjs/);
  assert.equal(pkg.scripts["test:ios-dev-identity"], "node scripts/test-ios-dev-identity.mjs");
  console.log("PASS: cap:sync wires apply-ios-dev-identity; test script present");
}

/* Simulate Capacitor sync overwrite, then repair. */
{
  const pbxOriginal = fs.readFileSync(pbxPath, "utf8");
  const plistOriginal = fs.readFileSync(plistPath, "utf8");
  try {
    const stampedPbx = pbxOriginal.replace(
      /PRODUCT_BUNDLE_IDENTIFIER = ([^;]+)/g,
      `PRODUCT_BUNDLE_IDENTIFIER = ${PROD_BUNDLE_ID}`
    );
    fs.writeFileSync(pbxPath, stampedPbx, "utf8");
    fs.writeFileSync(
      plistPath,
      plistOriginal.replace(
        /<key>CFBundleDisplayName<\/key>\s*<string>[^<]*<\/string>/,
        `<key>CFBundleDisplayName</key>\n        <string>Freedom</string>`
      ),
      "utf8"
    );

    const apply = spawnSync(process.execPath, ["scripts/apply-ios-dev-identity.mjs"], {
      cwd: root,
      encoding: "utf8"
    });
    assert.equal(apply.status, 0, apply.stderr || apply.stdout);

    const repaired = readIdentities(fs.readFileSync(pbxPath, "utf8"));
    assert.match(repaired.debug, new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${DEV_BUNDLE_ID};`));
    assert.match(repaired.debug, /ASSETCATALOG_COMPILER_APPICON_NAME = AppIconDev;/);
    assert.match(repaired.release, new RegExp(`PRODUCT_BUNDLE_IDENTIFIER = ${PROD_BUNDLE_ID};`));
    assert.match(repaired.release, /ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;/);
    assert.match(
      fs.readFileSync(plistPath, "utf8"),
      /CFBundleDisplayName<\/key>\s*<string>\$\(FREEDOM_DISPLAY_NAME\)<\/string>/
    );
    const iosPublicEnv = path.join(root, "ios/App/App/public/freedom-native-env.js");
    assert.ok(fs.existsSync(iosPublicEnv), "ios public freedom-native-env.js missing after apply");
    assert.match(
      fs.readFileSync(iosPublicEnv, "utf8"),
      /unlockPremiumWithoutPurchases:\s*true/
    );
    assert.match(fs.readFileSync(iosPublicEnv, "utf8"), /isDevBuild:\s*true/);
    console.log("PASS: apply-ios-dev-identity repairs Cap sync overwrite + Dev native env");
  } finally {
    fs.writeFileSync(pbxPath, pbxOriginal, "utf8");
    fs.writeFileSync(plistPath, plistOriginal, "utf8");
    const reapply = spawnSync(process.execPath, ["scripts/apply-ios-dev-identity.mjs"], {
      cwd: root,
      encoding: "utf8"
    });
    assert.equal(reapply.status, 0, reapply.stderr || reapply.stdout);
  }
}

/* RevenueCat: Dev must not use production key; Dev key stays empty until configured. */
{
  assert.match(purchasesCfg, /applePublicSdkKey:\s*"appl_aJQTfBycvAHKnyfWuiGlIfPtDqW"/);
  assert.match(purchasesCfg, /applePublicSdkKeyDev:\s*""/);
  assert.match(nativePurchases, /isDevNativeBuild/);
  assert.match(nativePurchases, /missing-dev-api-key/);
  assert.match(nativePurchases, /dev-key-is-production/);
  assert.match(nativePurchases, /applePublicSdkKeyDev/);
  assert.match(nativeEnv, /isDevBuild:\s*false/);
  assert.match(nativeEnv, /unlockPremiumWithoutPurchases:\s*false/);
  assert.match(nativeEnv, /bundleId:\s*"com\.yakondot\.freedom"/);
  assert.equal(/unlockPremiumWithoutPurchases:\s*true/.test(nativeEnv), false);
  assert.match(index, /freedom-native-env\.js/);
  assert.match(docs, /com\.yakondot\.freedom\.dev/);
  assert.match(docs, /applePublicSdkKeyDev/);
  assert.match(docs, /Freedom Dev/);
  assert.match(docs, /unlockPremiumWithoutPurchases/);
  assert.match(docs, /Premium override/);
  console.log("PASS: Dev RevenueCat isolation contracts and docs");
}

console.log("PASS: iOS Dev identity protections");
