/**
 * Phase 0 viewport layout foundations — static contracts.
 * No visual adaptive CSS yet; layout classes and Patricia short-side gate only.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const pbx = fs.readFileSync(path.join(root, "ios/App/App.xcodeproj/project.pbxproj"), "utf8");
const capConfig = JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));
const nativeEnv = fs.readFileSync(path.join(root, "freedom-native-env.js"), "utf8");

/* Layout mode wiring — independent of isMobile(). */
{
  assert.match(index, /class="home183 overview-active-v300 layout-narrow"/);
  assert.match(index, /window\.FreedomViewportLayout\s*=/);
  assert.match(index, /WIDE_MIN_WIDTH_PX\s*=\s*900/);
  assert.match(index, /PHONE_SHORT_SIDE_MAX_PX\s*=\s*599/);
  assert.match(index, /classList\.toggle\("layout-wide"/);
  assert.match(index, /classList\.toggle\("layout-narrow"/);
  assert.match(index, /classList\.toggle\("freedom-phone-landscape"/);
  assert.match(index, /Independent of isMobile\(\)/);
  assert.match(
    index,
    /const isMobile=\(\)=>isTouchCoarse\(\)\|\|window\.matchMedia\("\(max-width:820px\)"\)\.matches/
  );
  console.log("PASS: layout-narrow / layout-wide viewport mode wired; isMobile unchanged");
}

/* Patricia gate: CSS covers phone landscape synchronously; JS remains short-side authority. */
{
  assert.match(
    index,
    /@media\s*\(\s*orientation\s*:\s*landscape\s*\)\s*and\s*\(\s*hover\s*:\s*none\s*\)\s*and\s*\(\s*pointer\s*:\s*coarse\s*\)\s*and\s*\(\s*max-height\s*:\s*599px\s*\)/
  );
  assert.equal(
    /@media\s*\(\s*orientation\s*:\s*landscape\s*\)\s*and\s*\(\s*hover\s*:\s*none\s*\)\s*and\s*\(\s*pointer\s*:\s*coarse\s*\)\s*\{/.test(
      index
    ),
    false,
    "CSS must not show Patricia for all coarse landscape viewports (iPad must stay free)"
  );
  assert.match(index, /body\.freedom-phone-landscape \.freedom-landscape\{display:flex\}/);
  assert.match(index, /shouldRestrictPhoneLandscape/);
  assert.match(index, /screen\.orientation/);
  assert.match(index, /Intentionally no visualViewport listener/);
  assert.match(index, /max-height:599px term matches/);
  assert.match(index, /Freedom supports many things\./);
  assert.match(index, /Neck strain isn't one of them\./);
  assert.match(index, /xo Patricia/);
  assert.match(index, /freedomLandscapeSignWrite/);
  console.log("PASS: Patricia phone short-side CSS+JS gate; copy and animation preserved");
}

/* Layout state must not enter personal financial persistence. */
{
  assert.match(index, /Never written into personal financial state/);
  assert.equal(/persist\(\)[\s\S]{0,400}layout-wide/.test(index), false);
  assert.equal(/KEY\s*=\s*"freedom50-mobile-v1"[\s\S]{0,200}layout-wide/.test(index), false);
  assert.equal(/personalStateDefaults[\s\S]{0,500}layout-wide/.test(index), false);
  console.log("PASS: layout mode stays out of personal financial state");
}

/* No Phase 0 visual adaptive CSS / sidebar / iPad family change. */
{
  assert.equal(/body\.layout-wide\s*\{/.test(index), false);
  assert.equal(/layout-wide[^{]*\{[^}]*grid-template-columns:\s*repeat\(2/.test(index), false);
  assert.equal(/detail-sidebar|layout-sidebar/.test(index), false);
  assert.match(pbx, /TARGETED_DEVICE_FAMILY = 1;/);
  assert.equal(/TARGETED_DEVICE_FAMILY = 1,2;/.test(pbx), false);
  console.log("PASS: no wide visual CSS, no sidebar, iPhone-only device family retained");
}

/* Dev / production isolation unchanged. */
{
  assert.equal(capConfig.appId, "com.yakondot.freedom");
  assert.match(nativeEnv, /bundleId:\s*"com\.yakondot\.freedom"/);
  assert.match(nativeEnv, /unlockPremiumWithoutPurchases:\s*false/);
  assert.equal(/unlockPremiumWithoutPurchases:\s*true/.test(nativeEnv), false);
  assert.match(pbx, /PRODUCT_BUNDLE_IDENTIFIER = com\.yakondot\.freedom\.dev;/);
  assert.match(pbx, /PRODUCT_BUNDLE_IDENTIFIER = com\.yakondot\.freedom;/);
  console.log("PASS: production Capacitor identity and Premium isolation retained");
}

/* Detection matrix (mirrors FreedomViewportLayout rules; no device-name checks). */
{
  const WIDE_MIN_WIDTH_PX = 900;
  const PHONE_SHORT_SIDE_MAX_PX = 599;
  const shouldRestrict = ({ shortSide, landscape, coarse }) =>
    shortSide > 0 && shortSide <= PHONE_SHORT_SIDE_MAX_PX && landscape && coarse;
  const isWide = ({ viewportWidth, phoneLandscape }) =>
    viewportWidth >= WIDE_MIN_WIDTH_PX && !phoneLandscape;

  assert.equal(shouldRestrict({ shortSide: 390, landscape: false, coarse: true }), false);
  assert.equal(shouldRestrict({ shortSide: 390, landscape: true, coarse: true }), true);
  assert.equal(shouldRestrict({ shortSide: 430, landscape: true, coarse: true }), true);
  assert.equal(shouldRestrict({ shortSide: 744, landscape: true, coarse: true }), false);
  assert.equal(shouldRestrict({ shortSide: 1024, landscape: true, coarse: true }), false);
  assert.equal(shouldRestrict({ shortSide: 390, landscape: true, coarse: false }), false);
  assert.equal(isWide({ viewportWidth: 390, phoneLandscape: false }), false);
  assert.equal(isWide({ viewportWidth: 899, phoneLandscape: false }), false);
  assert.equal(isWide({ viewportWidth: 900, phoneLandscape: false }), true);
  assert.equal(isWide({ viewportWidth: 1024, phoneLandscape: false }), true);
  assert.equal(isWide({ viewportWidth: 932, phoneLandscape: true }), false);
  console.log("PASS: phone / wide / keyboard-safe detection matrix");
}

console.log("PASS: Phase 0 viewport layout foundations");
