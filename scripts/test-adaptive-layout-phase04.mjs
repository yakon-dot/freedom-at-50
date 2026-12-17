/**
 * Phase 04 Journey adaptive layout — contracts (Journey master only).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

assert.match(index, /FreedomJourneyAdaptive/);
assert.match(index, /freedom-journey-adaptive-portrait/);
assert.match(index, /freedom-journey-adaptive-landscape/);
assert.match(index, /freedom-adaptive-drawer/);
assert.match(index, /journeyAdaptiveDrawer/);
assert.match(index, /journeyAdaptiveDrawerFooter/);
assert.match(index, /freedom-adaptive-selected/);
assert.match(index, /rgba\(12,13,15/);
assert.match(index, /freedom-journey-adaptive-landscape\.freedom-journey-drawer-open \.demo183-wrap/);
assert.match(index, /freedomJourneyAdaptive\.drafts/);
assert.match(index, /drafts:\(\)=>JSON\.parse\(JSON\.stringify\(freedomJourneyAdaptive\.drafts\)\)/);
assert.match(index, /captureJourneyCardDraft/);
assert.match(index, /wireJourneyLoanRoot/);
console.log("PASS: Phase 04 Journey adaptive source contracts");

assert.match(
  index,
  /body\.freedom-journey-adaptive-portrait #journey \.freedom-adaptive-main[\s\S]*?width:65vw/
);
assert.match(
  index,
  /body\.freedom-journey-adaptive-landscape #journey #loanList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/
);
assert.match(index, /\.freedom-adaptive-drawer[\s\S]*?width:35vw/);
console.log("PASS: portrait 65% column, landscape 2-col grid, ~35% drawer");

assert.match(
  index,
  /body\.freedom-journey-adaptive-portrait #journey \.freedom-adaptive-main > \.eyebrow[\s\S]*?display:\s*none/
);
assert.match(
  index,
  /body\.journey-active-v313\.freedom-journey-adaptive-portrait #journey \.journey-actions[\s\S]*?justify-content:\s*flex-end/
);
assert.match(
  index,
  /body\.journey-active-v313\.freedom-journey-adaptive-portrait #journey \.journey-actions[\s\S]*?margin-top:\s*clamp\(11vh,11\.5vh,12\.5vh\)/
);
console.log("PASS: portrait eyebrow hidden, control row right-aligned, stack offset ~11.5vh");

assert.doesNotMatch(index, /freedom-glass-card|glass redesign/i);
console.log("PASS: no glass card redesign in index");

function resolveChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];
  return candidates.find((p) => fs.existsSync(p));
}

const chromePath = resolveChromePath();
assert.ok(chromePath, "Chrome required for Phase 04 layout checks");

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
const { port } = server.address();

const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  args: ["--no-sandbox"]
});

try {
  const iphone = await browser.newPage();
  await iphone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphone.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
  const iphoneAdaptive = await iphone.evaluate(() => ({
    adaptive: document.body.classList.contains("freedom-journey-adaptive"),
    drawer: !!document.getElementById("journeyAdaptiveDrawer")?.hidden
  }));
  assert.equal(iphoneAdaptive.adaptive, false);
  console.log("PASS: iPhone Journey — no adaptive layout classes");

  const ipadP = await browser.newPage();
  await ipadP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadP.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
  await ipadP.evaluate(() => {
    if (window.FreedomJourneyAdaptive) window.FreedomJourneyAdaptive.sync();
    if (typeof page === "function") page("journey");
  });
  const portrait = await ipadP.evaluate(() => ({
    wide: document.body.classList.contains("freedom-journey-adaptive-portrait"),
    main: document.querySelector("#journey .freedom-adaptive-main")?.getBoundingClientRect().width,
    vw: window.innerWidth
  }));
  assert.equal(portrait.wide, true);
  assert.ok(portrait.main > portrait.vw * 0.62 && portrait.main < portrait.vw * 0.68);
  console.log("PASS: iPad portrait — adaptive column ~65%");

  const ipadL = await browser.newPage();
  await ipadL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  const seedOnboarding = `() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
  }`;
  await ipadL.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
  await ipadL.evaluate(seedOnboarding);
  const alignScreenToViewport = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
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
    if (window.FreedomViewportLayout) window.FreedomViewportLayout.sync();
    if (window.FreedomJourneyAdaptive) window.FreedomJourneyAdaptive.sync();
  };
  await ipadL.evaluate(alignScreenToViewport);
  await ipadL.evaluate(() => {
    if (typeof page === "function") page("journey");
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("journey");
    if (typeof renderLoans === "function") renderLoans();
  });
  await ipadL.evaluate(alignScreenToViewport);
  await ipadL.evaluate(() => {
    if (typeof renderLoans === "function") renderLoans();
  });
  const landscapeBefore = await ipadL.evaluate(() => ({
    landscape: document.body.classList.contains("freedom-journey-adaptive-landscape"),
    gridCols: getComputedStyle(document.getElementById("loanList")).gridTemplateColumns,
    cards: document.querySelectorAll("#loanList .loan-card").length
  }));
  assert.equal(landscapeBefore.landscape, true);
  assert.ok(landscapeBefore.cards >= 1);
  assert.match(landscapeBefore.gridCols, / /);
  console.log("PASS: iPad landscape — demo Journey grid");

  const landscapeClosed = await ipadL.evaluate(() => ({
    sel: window.FreedomJourneyAdaptive?.selection?.() ?? null,
    drawerHidden: document.getElementById("journeyAdaptiveDrawer")?.hidden !== false
  }));
  assert.equal(landscapeClosed.sel, null);
  assert.equal(landscapeClosed.drawerHidden, true);
  console.log("PASS: landscape drawer starts closed (ref 02)");

  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(0);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
  });
  const drawerShell = await ipadL.evaluate(() => ({
    mode: window.FreedomJourneyAdaptive?.mode?.(),
    sel: window.FreedomJourneyAdaptive?.selection?.(),
    drawerClass: document.body.classList.contains("freedom-journey-drawer-open"),
    hasDrawer: !!document.getElementById("journeyAdaptiveDrawerBody")
  }));
  assert.equal(drawerShell.mode, "landscape");
  assert.equal(drawerShell.sel, 0);
  assert.equal(drawerShell.drawerClass, true);
  assert.equal(drawerShell.hasDrawer, true);
  const drawerActions = await ipadL.evaluate(() => ({
    save: !!document.querySelector("#journeyAdaptiveDrawerFooter [data-save-loan]"),
    archive: !!document.querySelector("#journeyAdaptiveDrawerFooter [data-archive-loan]"),
    del: !!document.querySelector("#journeyAdaptiveDrawerFooter [data-delete-loan]")
  }));
  assert.equal(drawerActions.save, true);
  assert.equal(drawerActions.archive, true);
  assert.equal(drawerActions.del, true);
  const drawerPlanMoney = await ipadL.evaluate(() => ({
    plan: !!document.querySelector("#journeyAdaptiveDrawerBody .goal-section-plan"),
    money: !!document.querySelector("#journeyAdaptiveDrawerBody .goal-section-money"),
    save: !!document.querySelector("#journeyAdaptiveDrawerFooter [data-save-loan]")
  }));
  assert.equal(drawerPlanMoney.plan, true);
  assert.equal(drawerPlanMoney.money, true);
  assert.equal(drawerPlanMoney.save, true);
  console.log("PASS: landscape drawer — Save, Archive, Delete, planning and money shell");

  await ipadL.evaluate(() => {
    document.getElementById("journeyAdaptiveDrawerClose")?.click();
  });
  const afterClose = await ipadL.evaluate(() => ({
    sel: window.FreedomJourneyAdaptive?.selection?.() ?? null,
    drawerHidden: document.getElementById("journeyAdaptiveDrawer")?.hidden !== false,
    drawerOpenClass: document.body.classList.contains("freedom-journey-drawer-open")
  }));
  assert.equal(afterClose.sel, null);
  assert.equal(afterClose.drawerHidden, true);
  assert.equal(afterClose.drawerOpenClass, false);
  console.log("PASS: landscape drawer closes (ref 02 restored)");

  await ipadP.evaluate(seedOnboarding);
  await ipadP.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof hideDemoWelcomeOverlay === "function") hideDemoWelcomeOverlay();
    const o = document.getElementById("demoWelcomeOverlay");
    if (o) o.hidden = true;
    if (typeof hideHome === "function") hideHome();
    if (typeof page === "function") page("journey");
    if (typeof renderLoans === "function") renderLoans();
  });
  const portraitInlineHidden = await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    if (!card) return { ok: false };
    const bodyWrap = card.querySelector(".card-body-wrap");
    const bodyStyle = bodyWrap ? getComputedStyle(bodyWrap).display : "missing";
    return { ok: bodyStyle !== "none", bodyStyle };
  });
  assert.equal(portraitInlineHidden.ok, true);
  await ipadP.evaluate(() => {
    const head = document.querySelector("#loanList .loan-card .journey-card-head");
    head?.click();
  });
  await ipadP.evaluate(() => {
    if (typeof renderLoans === "function") renderLoans();
  });
  const portraitExpanded = await ipadP.evaluate(() => ({
    collapsed: document.querySelector("#loanList .loan-card")?.classList.contains("is-collapsed"),
    save: !!document.querySelector('#loanList .loan-card [data-save-loan]'),
    plan: !!document.querySelector('#loanList .loan-card .goal-section-plan')
  }));
  assert.equal(portraitExpanded.collapsed, false);
  assert.equal(portraitExpanded.save, true);
  assert.equal(portraitExpanded.plan, true);
  console.log("PASS: iPad portrait — inline card expansion + Save/planning");

  await ipadP.evaluate(() => {
    const root = document.querySelector('#loanList .loan-card[data-loan-index="0"]');
    const name = root?.querySelector('input[data-loan="0"][data-field="name"]');
    if (name) {
      name.value = "Rotation draft probe";
      window.FreedomJourneyAdaptive?.captureDraft?.(0, root);
    }
  });
  await ipadP.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadP.evaluate(alignScreenToViewport);
  const afterRotate = await ipadP.evaluate(() => ({
    mode: window.FreedomJourneyAdaptive?.mode?.(),
    draftName: window.FreedomJourneyAdaptive?.drafts?.()?.[0]?.name ?? null,
    portraitClass: document.body.classList.contains("freedom-journey-adaptive-portrait"),
    landscapeClass: document.body.classList.contains("freedom-journey-adaptive-landscape")
  }));
  assert.equal(afterRotate.mode, "landscape");
  assert.equal(afterRotate.landscapeClass, true);
  assert.equal(afterRotate.draftName, "Rotation draft probe");
  console.log("PASS: portrait→landscape rotation preserves in-memory journey drafts");
} finally {
  await browser.close();
  server.close();
}

console.log("PASS: Phase 04 Journey adaptive layout");