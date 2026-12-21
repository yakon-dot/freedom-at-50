/**
 * Visual QA — Journey + Goals presentation (isolated Puppeteer; review sims untouched).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chrome =
  process.env.CHROME_PATH ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p));
assert.ok(chrome);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let file = url.pathname === "/" ? "/index.html" : url.pathname;
  const fp = path.join(root, decodeURIComponent(file));
  if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200);
  fs.createReadStream(fp).pipe(res);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const port = server.address().port;

const alignPortrait = `() => {
  const w = window.innerWidth, h = window.innerHeight;
  try {
    Object.defineProperty(window.screen, "width", { configurable: true, get: () => Math.max(w, h) });
    Object.defineProperty(window.screen, "height", { configurable: true, get: () => Math.min(w, h) });
    if (window.screen.orientation) {
      Object.defineProperty(window.screen.orientation, "type", {
        configurable: true, get: () => "portrait-primary"
      });
    }
  } catch (_) {}
  window.FreedomViewportLayout?.sync?.();
  window.FreedomJourneyAdaptive?.sync?.();
  window.FreedomGoalsAdaptive?.sync?.();
}`;
const alignLandscape = `() => {
  const w = window.innerWidth, h = window.innerHeight;
  const land = w > h;
  try {
    Object.defineProperty(window.screen, "width", { configurable: true, get: () => (land ? w : h) });
    Object.defineProperty(window.screen, "height", { configurable: true, get: () => (land ? h : w) });
    if (window.screen.orientation) {
      Object.defineProperty(window.screen.orientation, "type", {
        configurable: true,
        get: () => (land ? "landscape-primary" : "portrait-primary")
      });
    }
  } catch (_) {}
  window.FreedomViewportLayout?.sync?.();
  window.FreedomJourneyAdaptive?.sync?.();
  window.FreedomGoalsAdaptive?.sync?.();
}`;

function makeLoans(n) {
  return Array.from({ length: n }, (_, i) => ({
    name: `Loan ${i + 1}`,
    starting: 10000,
    current: 8000 - i * 100,
    payment: 200,
    collapsed: true,
    payoffMode: "monthly",
    freedomDate: null,
    lastRepaymentAmount: null,
    lastRepaymentDate: null,
    firstRepaymentCompanionConsumed: false,
    milestoneExperienced: false,
    completionExperienced: false
  }));
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox"]
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });

  async function seedJourney(loanCount) {
    await page.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
    await page.evaluate(
      (n) => {
        localStorage.setItem("freedom50-welcome-complete-v1", "1");
        localStorage.setItem("freedom50-look-around-complete-v1", "1");
        localStorage.setItem("freedom50-first-time-complete-v1", "1");
        const key = "freedom50-mobile-v1";
        const base = JSON.parse(localStorage.getItem(key) || "{}");
        base.loans = Array.from({ length: n }, (_, i) => ({
          name: `Loan ${i + 1}`,
          starting: 10000,
          current: 8000 - i * 100,
          payment: 200,
          collapsed: true,
          payoffMode: "monthly",
          freedomDate: null,
          lastRepaymentAmount: null,
          lastRepaymentDate: null,
          firstRepaymentCompanionConsumed: false,
          milestoneExperienced: false,
          completionExperienced: false
        }));
        base.customGoals = base.customGoals || [];
        localStorage.setItem(key, JSON.stringify(base));
      },
      loanCount
    );
    await page.reload({ waitUntil: "networkidle0" });
    await page.evaluate(alignPortrait);
    await page.evaluate(() => {
      window.renderLoans?.();
      window.page?.("journey");
    });
  }

  for (const n of [0, 1, 4, 5, 6, 20]) {
    await seedJourney(n);
    const count = await page.evaluate(() => document.querySelectorAll("#loanList .loan-card").length);
    assert.equal(count, n, `journey card count ${n}`);
  }
  console.log(`PASS: card counts empty→20 (${[0, 1, 4, 5, 6, 20].join(", ")})`);

  await seedJourney(12);
  await page.evaluate(() => window.scrollTo(0, 2200));
  await page.evaluate(() => document.querySelector("#toggleAddJourney")?.click());
  const modalScrolled = await page.evaluate(() => {
    const ov = document.getElementById("addJourneyOverlay");
    const frame = ov?.querySelector(".freedom-add-card-glass-frame");
    const card = document.getElementById("addJourneyCard");
    if (!ov || ov.hidden || !frame || !card) return null;
    const fb = frame.getBoundingClientRect();
    const ovStyle = getComputedStyle(ov);
    const frameStyle = getComputedStyle(frame);
    const pad = parseFloat(frameStyle.paddingTop || "0");
    return {
      centreX: Math.abs(fb.left + fb.width / 2 - window.innerWidth / 2) < 40,
      centreY: Math.abs(fb.top + fb.height / 2 - window.innerHeight / 2) < 120,
      lightDim: ovStyle.backgroundColor.includes("0.1") || ovStyle.backgroundColor.includes(", 0.1"),
      overlayNoBlur: !ovStyle.backdropFilter || ovStyle.backdropFilter === "none",
      frameBlur: (frameStyle.backdropFilter || "").includes("blur"),
      glassPad: pad >= 20 && pad <= 52,
      inFrame: frame.contains(card)
    };
  });
  assert.ok(modalScrolled?.centreX && modalScrolled?.centreY);
  assert.equal(modalScrolled?.inFrame, true);
  assert.equal(modalScrolled?.lightDim, true);
  assert.equal(modalScrolled?.overlayNoBlur, true);
  assert.equal(modalScrolled?.frameBlur, true);
  assert.equal(modalScrolled?.glassPad, true);
  await page.evaluate(() => document.querySelector("#closeAddJourney")?.click());
  console.log("PASS: add journey glass frame centred when scrolled + light dim");

  await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#loanList .loan-card")];
    if (cards[3]) {
      window.scrollTo(0, cards[3].offsetTop - 80);
      cards[3].querySelector(".journey-chevron")?.click();
    }
  });
  await page.waitForFunction(
    () => document.querySelector("#loanList .loan-card:nth-child(4):not(.is-collapsed)"),
    { timeout: 5000 }
  ).catch(() => {});
  const expandedScrim = await page.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card:not(.is-collapsed)");
    const s = card ? getComputedStyle(card) : null;
    const collapsed = document.querySelector("#loanList .loan-card.is-collapsed");
    const colBg = collapsed ? getComputedStyle(collapsed).backgroundImage : "";
    const bgSolid = s && s.backgroundColor.includes("12, 13, 15");
    const noGlassBlur = s && (!s.backdropFilter || s.backdropFilter === "none");
    return { expanded: bgSolid && noGlassBlur, collapsedGlass: colBg.includes("gradient") };
  });
  assert.ok(expandedScrim.expanded);
  console.log("PASS: expanded journey card opaque charcoal interior");

  await page.evaluate(() => document.querySelector("#toggleAddJourney")?.click());
  await page.evaluate(() => document.querySelector("#newJourneyName")?.focus());
  const kbLock = await page.evaluate(() => ({
    lock: document.documentElement.classList.contains("freedom-add-modal-scroll-lock"),
    modalOpen: !document.getElementById("addJourneyOverlay")?.hidden
  }));
  assert.equal(kbLock.modalOpen, true);
  assert.equal(kbLock.lock, true);
  await page.evaluate(() => document.querySelector("#closeAddJourney")?.click());
  console.log("PASS: modal scroll-lock with focus / keyboard path");

  await page.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await page.evaluate(alignLandscape);
  await page.evaluate(() => {
    window.renderLoans?.();
    window.scrollTo(0, 400);
    document.querySelector("#toggleAddJourney")?.click();
  });
  const landscapeModal = await page.evaluate(() => {
    const frame = document.querySelector("#addJourneyOverlay .freedom-add-card-glass-frame");
    if (!frame || document.getElementById("addJourneyOverlay")?.hidden) return null;
    const b = frame.getBoundingClientRect();
    return {
      centreX: Math.abs(b.left + b.width / 2 - window.innerWidth / 2) < 48,
      centreY: Math.abs(b.top + b.height / 2 - window.innerHeight / 2) < 80
    };
  });
  assert.ok(landscapeModal?.centreX && landscapeModal?.centreY);
  await page.evaluate(() => document.querySelector("#closeAddJourney")?.click());
  await page.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    card?.querySelector(".journey-chevron")?.click();
  });
  await page.waitForSelector("#journeyAdaptiveDrawerBody .loan-card", { timeout: 8000 });
  const drawer = await page.evaluate(() => ({
    drawer: !!document.querySelector("#journeyAdaptiveDrawerBody .loan-card"),
    modalClosed: document.getElementById("addJourneyOverlay")?.hidden !== false
  }));
  assert.equal(drawer.drawer, true);
  console.log("PASS: landscape add journey glass frame centred + drawer path");

  await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await page.evaluate(alignPortrait);
  await page.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await page.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    window.enterDemo?.();
    window.page?.("goals");
    window.renderGoals?.();
    window.FreedomGoalsAdaptive?.sync?.();
    window.scrollTo(0, 900);
    document.querySelector("#toggleAddGoal")?.click();
  });
  const goalModal = await page.evaluate(() => {
    const ov = document.getElementById("addGoalOverlay");
    const frame = ov?.querySelector(".freedom-add-card-glass-frame");
    const card = document.getElementById("addGoalCard");
    return {
      inFrame: frame?.contains(card),
      frameBlur: frame ? getComputedStyle(frame).backdropFilter.includes("blur") : false
    };
  });
  assert.equal(goalModal.inFrame, true);
  assert.equal(goalModal.frameBlur, true);
  await page.evaluate(() => document.querySelector("#closeAddGoal")?.click());
  console.log("PASS: goals add modal at scroll offset");

  console.log("PASS: Visual QA Journey/Goals presentation suite");
} finally {
  await browser.close();
  server.close();
}