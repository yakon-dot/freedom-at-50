/**
 * Phase 1 adaptive shell + native iPad (Debug) contracts.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import http from "node:http";
import { once } from "node:events";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const pbx = fs.readFileSync(path.join(root, "ios/App/App.xcodeproj/project.pbxproj"), "utf8");
const plist = fs.readFileSync(path.join(root, "ios/App/App/Info.plist"), "utf8");
const applyScript = fs.readFileSync(path.join(root, "scripts/apply-ios-dev-identity.mjs"), "utf8");
const capConfig = JSON.parse(fs.readFileSync(path.join(root, "capacitor.config.json"), "utf8"));

function readIdentities(source) {
  const debugBlock = source.match(
    /504EC3171FED79650016851F \/\* Debug \*\/ = \{[\s\S]*?name = Debug;/
  );
  const releaseBlock = source.match(
    /504EC3181FED79650016851F \/\* Release \*\/ = \{[\s\S]*?name = Release;/
  );
  assert.ok(debugBlock, "Debug config missing");
  assert.ok(releaseBlock, "Release config missing");
  return { debug: debugBlock[0], release: releaseBlock[0] };
}

/* Designed UI no longer trapped behind max-width:820px. */
{
  assert.equal(/@media\(max-width:820px\)\{/.test(index), false);
  assert.match(index, /@media screen\{\/\* adaptive shell: designed UI at all widths \*\//);
  assert.equal(
    /@media\(min-width:821px\)\{\.mobile183\{display:none/.test(index),
    false
  );
  assert.equal(
    /@media\(min-width:821px\)\{\.demo183-wrap\{display:none/.test(index),
    false
  );
  assert.match(index, /Phase 1: Home \+ Demo remain available on wide viewports/);
  console.log("PASS: 820/821px designed-UI hides removed");
}

/* Adaptive shell CSS + Home gate. */
{
  assert.match(index, /body\.layout-wide \.app\{/);
  assert.match(index, /max-width:min\(980px,100%\)/);
  assert.match(index, /safe-area-inset-left/);
  assert.match(index, /safe-area-inset-right/);
  assert.match(index, /Phase 1 adaptive shell: Home is available on all viewport widths/);
  assert.equal(
    /function showHome\(\)\{\s*if\(!isMobile\(\)\)return;/.test(index),
    false
  );
  assert.equal(
    /resize",\(\)=>\{if\(!isMobile\(\)\)hideHome\(\)\}/.test(index),
    false
  );
  assert.equal(/detail-sidebar|layout-sidebar/.test(index), false);
  const phase04JourneyGrid=/body\.freedom-journey-adaptive-landscape #journey #loanList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(index);
  assert.equal(phase04JourneyGrid, true);
  const phase04GoalsGrid=/body\.freedom-goals-adaptive-landscape #goals #goalsList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(index);
  const phase04PensionGrid=/body\.freedom-pension-adaptive-landscape #pension #pensionList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(index);
  const phase04OverviewGrid=/body\.freedom-overview-adaptive-landscape #overview \.overview-cards[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(index);
  assert.equal(phase04GoalsGrid, true);
  assert.equal(phase04PensionGrid, true);
  assert.equal(phase04OverviewGrid, true);
  assert.equal(/goals-active-v314 #goals #goalsList[\s\S]{0,400}grid-template-columns:repeat\(2/.test(index), false);
  assert.equal(/overview-active-v300 #overview \.overview-cards[\s\S]{0,400}grid-template-columns:repeat\(2/.test(index), false);
  console.log("PASS: adaptive shell present; Home ungated; Journey/Goals/Pension/Overview Phase 04 grids scoped");
}

/* Patricia multitasking guard. */
{
  assert.match(index, /body:not\(\.freedom-wide-device\) \.freedom-landscape\{display:flex\}/);
  assert.match(index, /classList\.toggle\("freedom-wide-device"/);
  assert.match(index, /stable across Split View/);
  assert.match(index, /PHONE_SHORT_SIDE_MAX_PX\s*=\s*599/);
  console.log("PASS: Patricia wide-device multitasking guard");
}

/* Native iPad Debug-only. */
{
  const ids = readIdentities(pbx);
  assert.match(ids.debug, /TARGETED_DEVICE_FAMILY = "1,2";/);
  assert.match(ids.release, /TARGETED_DEVICE_FAMILY = 1;/);
  assert.match(applyScript, /replaceTargetDeviceFamily/);
  assert.match(applyScript, /Debug", '"1,2"'/);
  assert.match(applyScript, /Release", "1"/);
  assert.match(plist, /UISupportedInterfaceOrientations~ipad/);
  assert.equal(/UIRequiresFullScreen<\/key>\s*<true\/>/.test(plist), false);
  assert.equal(capConfig.appId, "com.yakondot.freedom");
  console.log("PASS: Debug iPhone+iPad; Release iPhone-only; production appId locked");
}

function resolveChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    "/usr/local/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error("Google Chrome not found (set CHROME_PATH)");
  return found;
}

async function withServer(fn) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const rel = urlPath === "/" ? "/index.html" : urlPath;
    const filePath = path.join(root, rel.replace(/^\//, ""));
    if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end("missing");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type =
      ext === ".html"
        ? "text/html"
        : ext === ".js"
          ? "text/javascript"
          : ext === ".css"
            ? "text/css"
            : ext === ".png"
              ? "image/png"
              : ext === ".jpg" || ext === ".jpeg"
                ? "image/jpeg"
                : "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    fs.createReadStream(filePath).pipe(res);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
  }
}

async function browserChecks() {
  await withServer(async (base) => {
    const browser = await puppeteer.launch({
      executablePath: resolveChromePath(),
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
    });
    try {
      const page = await browser.newPage();
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem("freedom50-welcome-complete-v1", "1");
        localStorage.setItem("freedom50-look-around-complete-v1", "1");
        localStorage.setItem("freedom50-first-time-complete-v1", "1");
        localStorage.setItem("freedom50-companion-id-v1", "patricia");
      });

      /* Wide iPad-like viewport */
      await page.setViewport({ width: 1024, height: 1366, deviceScaleFactor: 2, hasTouch: true, isMobile: false });
      await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.waitForFunction(() => window.FreedomViewportLayout && typeof window.showHome === "function", {
        timeout: 20000
      });

      const wide = await page.evaluate(async () => {
        document.body.classList.add("freedom-wide-device");
        window.FreedomViewportLayout.sync();
        window.showHome();
        await new Promise((r) => requestAnimationFrame(r));
        const home = document.getElementById("mobile183");
        const homeVisible =
          !!home &&
          getComputedStyle(home).display !== "none" &&
          document.body.classList.contains("home183");
        const layoutWide = document.body.classList.contains("layout-wide");
        const phoneLandscape = document.body.classList.contains("freedom-phone-landscape");
        const overlay = document.getElementById("freedomLandscape");
        const overlayDisplay = overlay ? getComputedStyle(overlay).display : "missing";
        return { homeVisible, layoutWide, phoneLandscape, overlayDisplay };
      });
      assert.equal(wide.homeVisible, true, "Home must be visible at 1024px wide");
      assert.equal(wide.layoutWide, true, "layout-wide expected at 1024px");
      assert.equal(wide.phoneLandscape, false);
      assert.equal(wide.overlayDisplay, "none", "Patricia must stay hidden on wide portrait");

      /* Visit each main screen */
      for (const id of ["overview", "journey", "goals", "pension", "notes"]) {
        const ok = await page.evaluate((pageId) => {
          window.page(pageId);
          const section = document.getElementById(pageId);
          return !!(section && section.classList.contains("active"));
        }, id);
        assert.equal(ok, true, `${id} should activate on wide viewport`);
      }

      /* Narrow phone portrait regression */
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => window.FreedomViewportLayout, { timeout: 20000 });
      const narrow = await page.evaluate(() => {
        window.FreedomViewportLayout.sync();
        window.showHome();
        const home = document.getElementById("mobile183");
        return {
          narrow: document.body.classList.contains("layout-narrow"),
          wide: document.body.classList.contains("layout-wide"),
          homeDisplay: home ? getComputedStyle(home).display : "missing",
          home183: document.body.classList.contains("home183")
        };
      });
      assert.equal(narrow.narrow, true);
      assert.equal(narrow.wide, false);
      assert.equal(narrow.home183, true);
      assert.notEqual(narrow.homeDisplay, "none");

      console.log("PASS: browser wide Home/screens + narrow Home regression");
    } finally {
      await browser.close();
    }
  });
}

await browserChecks();
console.log("PASS: Phase 1 adaptive shell + iPad Debug contracts");
