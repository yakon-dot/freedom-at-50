/**
 * Guided first Demo: contextual Patricia notes (Life Happens / Runaway Money)
 * must not interrupt onboarding stickies. Pre-existing V1 Demo messaging;
 * this gate restores onboarding priority without changing approved copy.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

{
  assert.match(index, /function demoContextualNotesHeldForOnboarding/);
  assert.match(index, /function isContextualDemoPatriciaNote/);
  assert.match(index, /_checkLifeHappensNoteForTests:checkDemoLifeHappensNote/);
  assert.match(
    index,
    /function checkDemoLifeHappensNote\(\)\{[\s\S]*?if\(demoContextualNotesHeldForOnboarding\(\)\)return;/
  );
  assert.match(
    index,
    /function checkDemoRunawayMoneyNote\([\s\S]*?if\(demoContextualNotesHeldForOnboarding\(\)\)return;/
  );
  assert.match(
    index,
    /lifeHappens:\{id:"lifeHappens",text:"Life happens\. Sometimes the plan needs a little detour\.\\nWe're flexible\. My knees, less so\."\}/
  );
  assert.match(index, /isFirstTimeDone:firstTimeDone/);
  console.log("PASS: source contracts for Demo contextual onboarding priority");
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

await withServer(async (base) => {
  const browser = await puppeteer.launch({
    executablePath: resolveChromePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

    /* Guided Demo: first-time incomplete */
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem("freedom50-welcome-complete-v1", "1");
      localStorage.setItem("freedom50-look-around-complete-v1", "1");
      localStorage.removeItem("freedom50-first-time-complete-v1");
      localStorage.removeItem("freedom50-companion-id-v1");
    });
    await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => window.freedomDemo?._checkLifeHappensNoteForTests, { timeout: 20000 });

    const during = await page.evaluate(async () => {
      window.enterDemo();
      window.page("goals");
      await new Promise((r) => setTimeout(r, 800));
      const held = window.freedomDemo._contextualNotesHeldForTests();
      window.freedomDemo._checkLifeHappensNoteForTests();
      window.freedomDemo._checkRunawayMoneyNoteForTests("custom:2", 100);
      await new Promise((r) => setTimeout(r, 500));
      const layer = document.getElementById("patriciaNoteLayer");
      return {
        held,
        firstTimeDone: window.freedomMakeItYours.isFirstTimeDone(),
        lifeNote: !!layer?.querySelector('[data-note-id="lifeHappens"]'),
        runawayNote: !!layer?.querySelector('[data-note-id="runawayMoney"]'),
        goalsFirst: !!layer?.querySelector('[data-note-id="goalsFirst"]'),
        triggered: window.freedomDemo._demoSessionTriggeredForTests()
      };
    });

    assert.equal(during.firstTimeDone, false);
    assert.equal(during.held, true);
    assert.equal(during.lifeNote, false, "Life Happens must not interrupt guided Demo");
    assert.equal(during.runawayNote, false, "Runaway Money must not interrupt guided Demo");
    assert.equal(during.triggered.lifeHappens, false, "do not consume lifeHappens trigger while held");
    assert.equal(during.triggered.runawayMoney, false, "do not consume runawayMoney trigger while held");
    assert.equal(during.goalsFirst, true, "Goals first-visit onboarding sticky must still appear");
    console.log("PASS: contextual Demo notes held; Goals onboarding sticky preserved");

    /* After first-time complete, contextual notes resume.
       Re-seed via evaluateOnNewDocument so reload does not clear FIRST_TIME_KEY. */
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem("freedom50-welcome-complete-v1", "1");
      localStorage.setItem("freedom50-look-around-complete-v1", "1");
      localStorage.setItem("freedom50-first-time-complete-v1", "1");
      localStorage.setItem("freedom50-companion-id-v1", "patricia");
    });
    await page.evaluate(() => {
      localStorage.setItem("freedom50-first-time-complete-v1", "1");
      localStorage.setItem("freedom50-companion-id-v1", "patricia");
      window.freedomDemo.exit();
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.freedomDemo?._checkLifeHappensNoteForTests, { timeout: 20000 });

    const after = await page.evaluate(async () => {
      window.enterDemo();
      window.page("goals");
      await new Promise((r) => setTimeout(r, 400));
      const held = window.freedomDemo._contextualNotesHeldForTests();
      window.freedomDemo._checkLifeHappensNoteForTests();
      await new Promise((r) => setTimeout(r, 500));
      const layer = document.getElementById("patriciaNoteLayer");
      const life = layer?.querySelector('[data-note-id="lifeHappens"]');
      return {
        held,
        firstTimeDone: window.freedomMakeItYours.isFirstTimeDone(),
        lifeNote: !!life,
        lifeCopy: life?.textContent || "",
        triggered: window.freedomDemo._demoSessionTriggeredForTests()
      };
    });

    assert.equal(after.firstTimeDone, true);
    assert.equal(after.held, false);
    assert.equal(after.lifeNote, true, "Life Happens resumes after onboarding");
    assert.match(after.lifeCopy, /Life happens\. Sometimes the plan needs a little detour/);
    assert.match(after.lifeCopy, /My knees, less so/);
    assert.equal(after.triggered.lifeHappens, true);
    console.log("PASS: contextual Life Happens resumes after onboarding with approved copy");

    await page.close();
  } finally {
    await browser.close();
  }
});

console.log("PASS: Demo contextual onboarding priority");
