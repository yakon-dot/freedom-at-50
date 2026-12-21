/**
 * Phase 04 adaptive layout — Journey (master), Goals, and Pension iPad wide.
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
assert.match(index, /function syncFreedomAdaptiveLandscapeDrawerHost/);
assert.match(index, /freedom-adaptive-landscape-drawer-open \.demo183-wrap/);
assert.match(index, /syncFreedomAdaptiveLandscapeDrawerHost\(\)/);
assert.doesNotMatch(
  index,
  /freedom-journey-adaptive-landscape\.freedom-journey-drawer-open \.demo183-wrap[\s\S]*?right:calc\(35vw/
);
assert.match(index, /freedomJourneyAdaptive\.drafts/);
assert.match(index, /drafts:\(\)=>JSON\.parse\(JSON\.stringify\(freedomJourneyAdaptive\.drafts\)\)/);
assert.match(index, /captureJourneyCardDraft/);
assert.match(index, /function journeyCorrectBalanceInputEl/);
assert.match(index, /function journeyRepaymentInputEl/);
assert.match(index, /function captureJourneyCardUiState/);
assert.match(index, /function journeyPersistAndRefreshUi/);
assert.match(index, /function clearJourneyCardDraft/);
assert.match(
  index,
  /function clearJourneyCardDraft\(i\)\{[\s\S]*?delete freedomJourneyAdaptive\.drafts\[i\]/
);
assert.match(
  index,
  /clearJourneyCardDraft\(i\);[\s\S]{0,120}?persist\(\);[\s\S]{0,80}?render\(\);/
);
assert.match(index, /wireJourneyLoanRoot/);
assert.match(
  index,
  /freedom-journey-adaptive-landscape\.freedom-journey-drawer-open #journey #loanList > \.loan-card\.is-collapsed\.freedom-adaptive-selected/
);
assert.match(
  index,
  /root\.querySelectorAll\("\[data-save-loan\]"\)[\s\S]*?journeyAdaptiveMode\(\)!=="portrait"[\s\S]*?toggleLoanCollapsed/
);
assert.match(index, /FreedomGoalsAdaptive/);
assert.match(index, /FreedomPensionAdaptive/);
assert.match(index, /FreedomOverviewAdaptive/);
assert.match(index, /FreedomNotesAdaptive/);
assert.match(index, /freedom-notes-adaptive-portrait/);
assert.match(index, /freedom-notes-adaptive-landscape/);
assert.match(index, /notesAdaptiveDrawer/);
assert.match(index, /freedomNotesAdaptive\.drafts/);
assert.match(index, /captureNoteCardDraft/);
assert.match(index, /function toggleNoteCollapsedInline/);
assert.match(index, /notes-compose-inset-bottom/);
assert.match(index, /notes-drawer-shadow-host/);
assert.match(index, /0 7px 10px -5px rgba\(145,\s*105,\s*50/);
assert.match(index, /syncNotesLandscapeCreatePlaceholderHeight/);
assert.match(index, /#FFF0D0/);
assert.match(index, /#FFFBF2/);
assert.match(
  index,
  /body\.notes-active-v318\.freedom-notes-adaptive-landscape\.freedom-notes-compose-open #notes #addNoteCard[\s\S]*?width:50vw/
);
assert.match(index, /is-notes-grid-selected/);
assert.match(index, /data-note-cancel-edit/);
assert.match(index, /is-notes-drawer-card/);
assert.doesNotMatch(index, /notes-lettering-portrait\.svg/);
assert.match(index, /notes-portrait\.webp/);
assert.match(index, /freedom-overview-adaptive-portrait/);
assert.match(index, /freedom-overview-adaptive-landscape/);
assert.match(index, /freedom-goals-adaptive-portrait/);
assert.match(index, /freedom-pension-adaptive-portrait/);
assert.match(index, /freedom-goals-adaptive-landscape/);
assert.match(index, /freedom-pension-adaptive-landscape/);
assert.match(index, /goalsAdaptiveDrawer/);
assert.match(index, /pensionAdaptiveDrawer/);
assert.match(index, /freedomGoalsAdaptive\.drafts/);
assert.match(index, /freedomPensionAdaptive\.drafts/);
assert.match(index, /drafts:\(\)=>JSON\.parse\(JSON\.stringify\(freedomGoalsAdaptive\.drafts\)\)/);
assert.match(index, /drafts:\(\)=>JSON\.parse\(JSON\.stringify\(freedomPensionAdaptive\.drafts\)\)/);
assert.match(index, /captureGoalCardDraft/);
assert.match(index, /capturePensionCardDraft/);
assert.match(index, /isAdaptiveLayoutLandscape/);
console.log("PASS: Phase 04 Journey/Goals/Pension adaptive source contracts");

assert.match(
  index,
  /body\.freedom-journey-adaptive-portrait #journey \.freedom-adaptive-main[\s\S]*?width:65vw/
);
assert.match(
  index,
  /body\.freedom-journey-adaptive-landscape #journey #loanList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/
);
assert.match(index, /\.freedom-adaptive-drawer[\s\S]*?width:35vw/);
assert.match(
  index,
  /body\.freedom-goals-adaptive-portrait #goals \.freedom-adaptive-main[\s\S]*?width:65vw/
);
assert.match(
  index,
  /body\.freedom-pension-adaptive-portrait #pension \.freedom-adaptive-main[\s\S]*?width:65vw/
);
assert.match(
  index,
  /body\.freedom-overview-adaptive-portrait #overview \.freedom-adaptive-main[\s\S]*?width:65vw/
);
assert.match(
  index,
  /body\.freedom-overview-adaptive-landscape #overview \.overview-cards[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/
);
assert.equal(/overviewAdaptiveDrawer/.test(index), false);
assert.match(
  index,
  /body\.freedom-goals-adaptive-landscape #goals #goalsList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/
);
assert.match(
  index,
  /body\.freedom-pension-adaptive-landscape #pension #pensionList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/
);
assert.match(
  index,
  /body\.freedom-notes-adaptive-portrait #notes \.freedom-adaptive-main[\s\S]*?width:65vw/
);
assert.match(
  index,
  /body\.freedom-notes-adaptive-landscape\.freedom-notes-drawer-open #notes #notesList[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/
);
assert.match(index, /repeat\(3,minmax\(0,1fr\)\)/);
assert.match(index, /width:75vw/);
assert.match(index, /note-create-placeholder/);
console.log("PASS: portrait 65% column, landscape 3-col closed / 2-col drawer, ~35% drawer");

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
assert.match(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-portrait #goals \.goals-actions[\s\S]*?margin-top:max\(0px,calc\(var\(--goals-portrait-controls-top\) - var\(--goals-portrait-sub-top\)/
);
assert.match(
  index,
  /body\.freedom-goals-adaptive-portrait #goals \.monthly-summary-card[\s\S]*?background:rgba\(18,20,24,\.50\)/
);
assert.match(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-landscape #goals \.goals-actions[\s\S]*?margin-top:\s*clamp\(7vh,8vh,9vh\)/
);
assert.match(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-portrait #goals \.goals-hero p\{[^}]*color:#B8B4AF[^}]*opacity:1/
);
assert.match(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-landscape #goals \.goals-hero p\{[^}]*color:#B8B4AF[^}]*opacity:1/
);
assert.doesNotMatch(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-landscape #goals \.goals-hero p\{[^}]*font-weight:\s*500/
);
assert.doesNotMatch(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-landscape #goals \.goals-hero p\{[^}]*text-shadow:/
);
assert.match(
  index,
  /body\.freedom-goals-adaptive-landscape #goals #goalsList > \.goal-card \.journey-chevron[\s\S]*?display:grid/
);
assert.doesNotMatch(
  index,
  /body\.freedom-goals-adaptive-landscape #goals #goalsList > \.goal-card \.journey-chevron\{display:none\}/
);
assert.match(
  index,
  /body\.freedom-goals-adaptive-landscape #goals #goalsList > \.goal-card \.goal-title[\s\S]*?font-weight:780/
);
assert.match(
  index,
  /body\.freedom-pension-adaptive-landscape #pension #pensionList > \.pension-card \.journey-chevron[\s\S]*?display:grid/
);
assert.doesNotMatch(
  index,
  /body\.freedom-pension-adaptive-landscape #pension #pensionList > \.pension-card \.journey-chevron\{display:none\}/
);
assert.match(
  index,
  /body\.freedom-pension-adaptive-landscape #pension #pensionList > \.pension-card \.pension-title[\s\S]*?font-weight:780/
);
assert.match(index, /data-pension-chevron/);
assert.match(
  index,
  /body\.pension-active-v315\.freedom-pension-adaptive-portrait #pension \.pension-actions[\s\S]*?margin-top:\s*clamp\(10vh,10\.5vh,11vh\)/
);
assert.match(
  index,
  /body\.pension-active-v315\.freedom-pension-adaptive-portrait #pension \.pension-hero\{[^}]*padding-top:calc\(clamp\(28px,5\.5vh,44px\) \+ 10dvh\)/
);
assert.match(
  index,
  /body\.pension-active-v315\.freedom-pension-adaptive-portrait #pension \.pension-hero h1\{[^}]*opacity:\.75/
);
assert.match(
  index,
  /body\.pension-active-v315\.freedom-pension-adaptive-landscape #pension \.pension-hero h1\{[^}]*opacity:\.75/
);
assert.match(
  index,
  /body\.pension-active-v315\.freedom-pension-adaptive-portrait #pension \.pension-demo-total[\s\S]*?align-items:center/
);
assert.match(
  index,
  /body\.pension-active-v315\.freedom-pension-adaptive-landscape #pension \.pension-demo-intro \.pension-demo-total::after[\s\S]*?margin-left:12px/
);
console.log("PASS: portrait offsets, Goals charcoal controls, landscape chevrons + title weight");

assert.doesNotMatch(index, /freedom-glass-card|glass redesign/i);
console.log("PASS: no glass card redesign in index");

assert.match(
  index,
  /body\.freedom-journey-adaptive-portrait #journey #loanList > \.loan-card > \.card-body-wrap\{display:block\}/
);
assert.doesNotMatch(
  index,
  /body\.freedom-journey-adaptive-portrait #journey #loanList > \.loan-card \.card-body-wrap\{display:block\}/
);
assert.match(
  index,
  /body\.freedom-journey-adaptive-landscape #journey #loanList > \.loan-card\.is-collapsed[\s\S]*?backdrop-filter:var\(--glass-frost\)/
);
assert.doesNotMatch(
  index,
  /freedom-journey-adaptive-landscape:not\(\.freedom-journey-drawer-open\) #journey #loanList > \.loan-card\.is-collapsed[\s\S]*?--glass-surface/
);
console.log("PASS: Journey landscape grid glass applies with drawer open or closed");

assert.match(
  index,
  /body\.goals-active-v314:not\(\.freedom-wide-device\) #goals #goalsList[\s\S]*?--goals-surface-alpha:\.30/
);
assert.match(
  index,
  /body\.freedom-goals-adaptive-landscape #goals #goalsList > \.goal-card\.is-collapsed[\s\S]*?backdrop-filter:var\(--glass-frost\)/
);
assert.match(
  index,
  /body\.goals-active-v314\.freedom-goals-adaptive-landscape\.freedom-goals-drawer-open #goals #goalsList > \.goal-card\.is-collapsed\.freedom-adaptive-selected[\s\S]*?rgb\(var\(--glass-peach\)/
);
assert.match(index, /contains\("freedom-goals-drawer-open"\)\?" freedom-adaptive-selected"/);
assert.match(index, /function wireGoalsCardRoot\(root\)/);
assert.match(index, /function goalCorrectBalanceInputEl\(key,root\)/);
assert.match(index, /function clearGoalCardDraft\(key\)/);
assert.match(index, /const fieldRoot=goalsCardRootFor\(key\)/);
assert.match(index, /\.freedom-add-card-overlay/);
assert.match(index, /\.freedom-add-card-glass-frame/);
assert.match(index, /background:rgba\(7,8,9,\.10\)/);
assert.match(index, /--journey-surface-alpha:\.30/);
assert.match(index, /--add-modal-col:65vw/);
assert.match(index, /--add-modal-col:min\(65vw,58vw\)/);
assert.match(index, /background:var\(--freedom-interior-anthracite\)!important/);
assert.match(index, /--freedom-interior-anthracite:#0c0d0f/);
assert.match(index, /goal-money-movements-grid[\s\S]*container-type:inline-size/);
assert.match(index, /freedomSuppressDemoChrome/);
assert.match(index, /freedom-demo-interaction-suppressed/);
assert.match(index, /--freedom-iphone-add-band:min\(82vw/);
assert.match(index, /freedomAddCardSavedScrollY/);
assert.match(index, /goal-section-title::before/);
assert.match(index, /background:#efcbaa;color:#17150b/);
assert.match(index, /function freedomAddCardMount\(/);
assert.match(index, /function freedomOpenAddCard\(/);
assert.match(index, /addJourneyOverlay/);
assert.match(index, /addGoalOverlay/);
assert.match(
  index,
  /#loanList > \.loan-card:not\(\.is-collapsed\)[\s\S]*?background:var\(--freedom-interior-anthracite\)/
);
console.log("PASS: Goals liquid glass + Journey interaction parity wiring");
console.log("PASS: Journey/Goals add-card modal + expanded readability scrim contracts");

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

const seedOnboarding = `() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
  }`;

try {
  const iphone = await browser.newPage();
  await iphone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphone.goto(`http://127.0.0.1:${port}/index.html#overview`, { waitUntil: "networkidle0" });
  const iphoneOverview = await iphone.evaluate(() => ({
    adaptive: document.body.classList.contains("freedom-overview-adaptive"),
    portrait: document.body.classList.contains("freedom-overview-adaptive-portrait")
  }));
  assert.equal(iphoneOverview.adaptive, false);
  assert.equal(iphoneOverview.portrait, false);
  console.log("PASS: iPhone Overview — no adaptive layout classes");

  await iphone.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
  const iphoneAdaptive = await iphone.evaluate(() => ({
    adaptive: document.body.classList.contains("freedom-journey-adaptive"),
    drawer: !!document.getElementById("journeyAdaptiveDrawer")?.hidden
  }));
  assert.equal(iphoneAdaptive.adaptive, false);
  console.log("PASS: iPhone Journey — no adaptive layout classes");

  await iphone.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  const iphoneGoals = await iphone.evaluate(() => ({
    adaptive: document.body.classList.contains("freedom-goals-adaptive"),
    portrait: document.body.classList.contains("freedom-goals-adaptive-portrait"),
    drawer: !!document.getElementById("goalsAdaptiveDrawer") && !document.getElementById("goalsAdaptiveDrawer").hidden
  }));
  assert.equal(iphoneGoals.adaptive, false);
  assert.equal(iphoneGoals.portrait, false);
  console.log("PASS: iPhone Goals — no adaptive layout classes");

  await iphone.evaluate(() => {
    Object.defineProperty(window.screen, "width", { configurable: true, get: () => 390 });
    Object.defineProperty(window.screen, "height", { configurable: true, get: () => 844 });
    window.FreedomViewportLayout?.sync?.();
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    window.enterDemo?.();
    window.page?.("goals");
    window.renderGoals?.();
    window.scrollTo(0, 1200);
    document.querySelector("#toggleAddGoal")?.click();
  });
  const iphoneAddGoal = await iphone.evaluate(() => {
    const ov = document.getElementById("addGoalOverlay");
    const card = document.getElementById("addGoalCard");
    const listCard = document.querySelector("#goalsList > .goal-card");
    const cardStyle = card ? getComputedStyle(card) : null;
    const inputStyle = document.getElementById("newGoalCurrent")
      ? getComputedStyle(document.getElementById("newGoalCurrent"))
      : null;
    const vw = window.innerWidth;
    const cardW = card?.getBoundingClientRect().width ?? 0;
    const listW = listCard?.getBoundingClientRect().width ?? 0;
    return {
      overlayOpen: ov && !ov.hidden,
      inOverlay: ov?.contains(card),
      lock: document.documentElement.classList.contains("freedom-add-modal-scroll-lock"),
      noGlassFrame: !ov?.querySelector(".freedom-add-card-glass-frame")?.offsetParent,
      bandRatio: vw ? cardW / vw : 0,
      nearListWidth: listW ? Math.abs(cardW - listW) <= 6 : true,
      phoneDevice: !document.body.classList.contains("freedom-wide-device"),
      opaqueInterior: cardStyle?.backgroundColor === "rgb(12, 13, 15)",
      inputMatchesInterior: inputStyle?.backgroundColor === "rgb(12, 13, 15)" || inputStyle?.backgroundColor === "rgb(16, 17, 20)",
      noBackdrop: !cardStyle?.backdropFilter || cardStyle.backdropFilter === "none"
    };
  });
  assert.equal(iphoneAddGoal.overlayOpen, true);
  assert.equal(iphoneAddGoal.inOverlay, true);
  assert.equal(iphoneAddGoal.lock, true);
  assert.equal(iphoneAddGoal.opaqueInterior, true);
  assert.equal(iphoneAddGoal.inputMatchesInterior, true);
  assert.equal(iphoneAddGoal.noBackdrop, true);
  assert.equal(iphoneAddGoal.phoneDevice, true);
  assert.ok(iphoneAddGoal.bandRatio >= 0.78 && iphoneAddGoal.bandRatio <= 0.86, `add modal width ratio ${iphoneAddGoal.bandRatio}`);
  assert.equal(iphoneAddGoal.nearListWidth, true);
  await iphone.evaluate(() => document.querySelector("#closeAddGoal")?.click());
  console.log("PASS: iPhone Goals — centred add form in overlay (no glass frame)");

  await iphone.goto(`http://127.0.0.1:${port}/index.html#pension`, { waitUntil: "networkidle0" });
  const iphonePension = await iphone.evaluate(() => ({
    adaptive: document.body.classList.contains("freedom-pension-adaptive"),
    landscape: document.body.classList.contains("freedom-pension-adaptive-landscape")
  }));
  assert.equal(iphonePension.adaptive, false);
  assert.equal(iphonePension.landscape, false);
  console.log("PASS: iPhone Pension — no adaptive layout classes");

  const simulateIosPortraitScreenMismatch = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    try {
      Object.defineProperty(window.screen, "width", { configurable: true, get: () => Math.max(w, h) });
      Object.defineProperty(window.screen, "height", { configurable: true, get: () => Math.min(w, h) });
      if (window.screen.orientation) {
        Object.defineProperty(window.screen.orientation, "type", {
          configurable: true,
          get: () => "portrait-primary"
        });
      }
    } catch (_) {}
    if (window.FreedomViewportLayout) window.FreedomViewportLayout.sync();
  };
  const ipadP = await browser.newPage();
  await ipadP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadP.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
  await ipadP.evaluate(seedOnboarding);
  await ipadP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadP.evaluate(() => {
    if (window.FreedomJourneyAdaptive) window.FreedomJourneyAdaptive.sync();
    if (typeof page === "function") page("journey");
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("journey");
    if (typeof renderLoans === "function") renderLoans();
  });
  const portrait = await ipadP.evaluate(() => ({
    wide: document.body.classList.contains("freedom-journey-adaptive-portrait"),
    landscapeClass: document.body.classList.contains("freedom-journey-adaptive-landscape"),
    journeyMode: window.FreedomJourneyAdaptive?.mode?.(),
    main: document.querySelector("#journey .freedom-adaptive-main")?.getBoundingClientRect().width,
    vw: window.innerWidth,
    screenLand: (screen.width || 0) > (screen.height || 0)
  }));
  assert.equal(portrait.wide, true);
  assert.equal(portrait.landscapeClass, false);
  assert.equal(portrait.journeyMode, "portrait");
  assert.equal(portrait.screenLand, true);
  assert.ok(portrait.main > portrait.vw * 0.62 && portrait.main < portrait.vw * 0.68);
  const journeyCols = await ipadP.evaluate(() => {
    const cards = [...document.querySelectorAll("#loanList > .loan-card")];
    if (cards.length < 2) return { ok: cards.length >= 1, twoCol: false };
    const [a, b] = cards.slice(0, 2).map((c) => c.getBoundingClientRect());
    const sameRow = Math.abs(a.top - b.top) < 28;
    const twoCol = sameRow && b.left > a.left + a.width * 0.35;
    return { ok: !twoCol, twoCol };
  });
  assert.equal(journeyCols.ok, true);
  console.log("PASS: iPad portrait — iOS screen mismatch still single-column Journey ~65%");

  const journeyTap = await ipadP.evaluate(() => {
    const chev = document.querySelector("#loanList .loan-card .journey-chevron");
    if (!chev) return { tapped: false };
    chev.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return { tapped: true };
  });
  assert.equal(journeyTap.tapped, true);
  const journeyExpand = await ipadP.evaluate(() => {
    const cards = [...document.querySelectorAll("#loanList > .loan-card")];
    const card = cards[0];
    const wrap = card?.querySelector(":scope > .card-body-wrap");
    const secondTop = cards[1]?.getBoundingClientRect().top ?? 0;
    const firstBottom = card?.getBoundingClientRect().bottom ?? 0;
    const wrapOpen = wrap && !wrap.classList.contains("is-collapsed");
    return {
      collapsed: card?.classList.contains("is-collapsed"),
      bodyOpen: wrapOpen,
      save: !!card?.querySelector("[data-save-loan]"),
      pushesDown: cards.length < 2 || secondTop >= firstBottom - 4,
      drawerOpen: document.body.classList.contains("freedom-journey-drawer-open")
    };
  });
  assert.equal(journeyExpand.drawerOpen, false);
  assert.equal(journeyExpand.collapsed, false);
  assert.equal(journeyExpand.bodyOpen, true);
  assert.equal(journeyExpand.save, true);
  assert.equal(journeyExpand.pushesDown, true);
  await ipadP.evaluate(() => {
    document.querySelector("#loanList .loan-card .journey-chevron")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );
  });
  await new Promise((r) => setTimeout(r, 700));
  const journeyCollapse = await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    const wrap = card?.querySelector(":scope > .card-body-wrap");
    return {
      collapsed: !!card?.classList.contains("is-collapsed"),
      wrapCollapsed: !!wrap?.classList.contains("is-collapsed"),
      loanCollapsed: window.state?.loans?.[0]?.collapsed
    };
  });
  assert.ok(journeyCollapse.collapsed || journeyCollapse.wrapCollapsed || journeyCollapse.loanCollapsed === true);
  console.log("PASS: iPad portrait Journey — chevron expand/collapse inline (no drawer)");

  await ipadP.evaluate(() => {
    window.scrollTo(0, 480);
    document.querySelector("#toggleAddJourney")?.click();
  });
  const addJourneyModal = await ipadP.evaluate(() => {
    const ov = document.getElementById("addJourneyOverlay");
    const frame = ov?.querySelector(".freedom-add-card-glass-frame");
    const card = document.getElementById("addJourneyCard");
    return {
      overlay: ov?.hidden === false,
      inFrame: !!frame?.contains(card),
      scrollLock: document.documentElement.classList.contains("freedom-add-modal-scroll-lock"),
      overlayNoBlur: !getComputedStyle(ov).backdropFilter || getComputedStyle(ov).backdropFilter === "none",
      frameBlur: (getComputedStyle(frame).backdropFilter || "").includes("blur")
    };
  });
  assert.equal(addJourneyModal.overlay, true);
  assert.equal(addJourneyModal.inFrame, true);
  assert.equal(addJourneyModal.scrollLock, true);
  assert.equal(addJourneyModal.overlayNoBlur, true);
  assert.equal(addJourneyModal.frameBlur, true);
  await ipadP.evaluate(() => document.querySelector("#closeAddJourney")?.click());

  await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    if (card?.classList.contains("is-collapsed")) card.querySelector(".journey-chevron")?.click();
  });
  const journeyExpandedScrim = await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card:not(.is-collapsed)");
    if (!card) return false;
    const s = getComputedStyle(card);
    return (
      s.backgroundColor.includes("12, 13, 15") &&
      (!s.backdropFilter || s.backdropFilter === "none")
    );
  });
  assert.equal(journeyExpandedScrim, true);
  await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    if (card && !card.classList.contains("is-collapsed")) {
      card.querySelector(".journey-chevron")?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true })
      );
    }
    if (window.state?.loans?.[0]) window.state.loans[0].collapsed = true;
  });
  await new Promise((r) => setTimeout(r, 400));
  console.log("PASS: iPad portrait Journey — centred add modal + expanded readability scrim");

  await ipadP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadP.evaluate(() => {
    if (window.FreedomGoalsAdaptive) window.FreedomGoalsAdaptive.sync();
    if (typeof page === "function") page("goals");
    if (typeof renderGoals === "function") renderGoals();
  });
  const goalsPortraitMode = await ipadP.evaluate(() => ({
    mode: window.FreedomGoalsAdaptive?.mode?.(),
    landscape: document.body.classList.contains("freedom-goals-adaptive-landscape")
  }));
  assert.equal(goalsPortraitMode.mode, "portrait");
  assert.equal(goalsPortraitMode.landscape, false);
  const goalsCols = await ipadP.evaluate(() => {
    const cards = [...document.querySelectorAll("#goalsList > .goal-card")];
    if (cards.length < 2) return { ok: cards.length >= 1, twoCol: false };
    const [a, b] = cards.slice(0, 2).map((c) => c.getBoundingClientRect());
    const sameRow = Math.abs(a.top - b.top) < 28;
    const twoCol = sameRow && b.left > a.left + a.width * 0.35;
    return { ok: !twoCol, twoCol };
  });
  assert.equal(goalsCols.ok, true);
  await ipadP.evaluate(() => {
    document.querySelector("#goalsList .goal-card [data-goal-chevron]")?.click();
  });
  const goalsExpand = await ipadP.evaluate(() => {
    const cards = [...document.querySelectorAll("#goalsList > .goal-card")];
    const card = cards[0];
    const wrap = card?.querySelector(":scope > .card-body-wrap");
    return {
      bodyOpen: wrap && !wrap.classList.contains("is-collapsed"),
      drawerOpen: document.body.classList.contains("freedom-goals-drawer-open"),
      collapsed: card?.classList.contains("is-collapsed")
    };
  });
  assert.equal(goalsExpand.drawerOpen, false);
  assert.equal(goalsExpand.bodyOpen, true);
  console.log("PASS: iPad portrait Goals — single column + inline expand");

  await ipadP.evaluate(() => {
    window.scrollTo(0, 520);
    document.querySelector("#toggleAddGoal")?.click();
  });
  const addGoalModal = await ipadP.evaluate(() => {
    const ov = document.getElementById("addGoalOverlay");
    const frame = ov?.querySelector(".freedom-add-card-glass-frame");
    return {
      overlay: ov?.hidden === false,
      inFrame: !!frame?.contains(document.getElementById("addGoalCard"))
    };
  });
  assert.equal(addGoalModal.overlay, true);
  assert.equal(addGoalModal.inFrame, true);
  await ipadP.evaluate(() => document.querySelector("#closeAddGoal")?.click());
  console.log("PASS: iPad portrait Goals — centred add modal");

  await ipadP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadP.evaluate(() => {
    if (window.FreedomPensionAdaptive) window.FreedomPensionAdaptive.sync();
    if (typeof page === "function") page("pension");
    if (typeof renderPensions === "function") renderPensions();
  });
  const pensionPortraitMode = await ipadP.evaluate(() => ({
    mode: window.FreedomPensionAdaptive?.mode?.(),
    landscape: document.body.classList.contains("freedom-pension-adaptive-landscape")
  }));
  assert.equal(pensionPortraitMode.mode, "portrait");
  assert.equal(pensionPortraitMode.landscape, false);
  const pensionPortraitHero = await ipadP.evaluate(() => {
    const h1 = document.querySelector("#pension .pension-hero h1");
    const p = document.querySelector("#pension .pension-hero p");
    const h1cs = getComputedStyle(h1);
    const pcs = getComputedStyle(p);
    return {
      h1Position: h1cs.position,
      pPosition: pcs.position,
      h1Opacity: h1cs.opacity,
      pColor: pcs.color
    };
  });
  assert.equal(pensionPortraitHero.h1Position, "static");
  assert.equal(pensionPortraitHero.pPosition, "static");
  assert.equal(pensionPortraitHero.h1Opacity, "0.75");
  assert.equal(pensionPortraitHero.pColor, "rgb(184, 180, 175)");
  console.log("PASS: iPad Pension portrait — in-flow hero + headline/supporting styles");

  const pensionTotalRowPortrait = await ipadP.evaluate(() => {
    const row = document.querySelector("#pension .pension-demo-total");
    const span = row?.querySelector("span");
    const strong = row?.querySelector("strong");
    if (!row || !span || !strong) return null;
    const rr = row.getBoundingClientRect();
    const sr = span.getBoundingClientRect();
    const str = strong.getBoundingClientRect();
    const afterMargin = getComputedStyle(row, "::after").marginLeft;
    return {
      align: getComputedStyle(row).alignItems,
      spanAtLeft: sr.left - rr.left < 2,
      strongBeforeChevron: Math.abs(rr.right - str.right - 8 - 12) < 3,
      afterMargin
    };
  });
  assert.ok(pensionTotalRowPortrait?.spanAtLeft);
  assert.equal(pensionTotalRowPortrait?.align, "center");
  assert.ok(pensionTotalRowPortrait?.strongBeforeChevron);
  assert.equal(pensionTotalRowPortrait?.afterMargin, "12px");
  console.log("PASS: iPad Pension portrait — combined total row alignment");

  await ipadP.evaluate(() => {
    document.querySelector("#pensionList .pension-card .journey-chevron")?.click();
  });
  const pensionExpand = await ipadP.evaluate(() => {
    const card = document.querySelector("#pensionList .pension-card");
    const wrap = card?.querySelector(":scope > .card-body-wrap");
    return {
      bodyOpen: wrap && !wrap.classList.contains("is-collapsed"),
      drawerOpen: document.body.classList.contains("freedom-pension-drawer-open")
    };
  });
  assert.equal(pensionExpand.drawerOpen, false);
  assert.equal(pensionExpand.bodyOpen, true);
  console.log("PASS: iPad portrait Pension — inline expand");

  const ipadL = await browser.newPage();
  await ipadL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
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
  const journeyDemoSuppressed = await ipadL.evaluate(() => ({
    host: document.body.classList.contains("freedom-adaptive-landscape-drawer-open"),
    demoDisplay: getComputedStyle(document.getElementById("demo183Wrap")).display,
    closeVisible:
      getComputedStyle(document.querySelector("#journeyAdaptiveDrawer .freedom-adaptive-drawer-close"))
        .pointerEvents !== "none"
  }));
  assert.equal(journeyDemoSuppressed.host, true);
  assert.equal(journeyDemoSuppressed.demoDisplay, "none");
  assert.equal(journeyDemoSuppressed.closeVisible, true);
  console.log("PASS: Journey landscape drawer — demo chrome suppressed, close tappable");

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

  const drawerCorrect = await ipadL.evaluate(() => {
    const expand = document.querySelector("#journeyAdaptiveDrawerBody .goal-correct-expand");
    return {
      startsCollapsed: expand?.classList.contains("is-collapsed"),
      display: expand ? getComputedStyle(expand).display : null
    };
  });
  assert.equal(drawerCorrect.startsCollapsed, true);
  assert.equal(drawerCorrect.display, "grid");
  console.log("PASS: landscape drawer — Correct balance collapsed by default");

  const drawerPayment = await ipadL.evaluate(() => {
    const input = document.querySelector('#journeyAdaptiveDrawerBody input[data-field="payment"]');
    if (!input) return false;
    input.value = "210";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return input.value === "210";
  });
  assert.equal(drawerPayment, true);
  console.log("PASS: landscape drawer — monthly repayment input editable");

  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(1);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
  });
  await new Promise((r) => setTimeout(r, 200));
  const landscapeRepayBefore = await ipadL.evaluate(() => {
    const el = document.querySelector(
      '#journeyAdaptiveDrawerBody .loan-card[data-loan-index="1"] [data-loan-amount-for="1"]'
    );
    const parseEuro = (text) =>
      Number(String(text || "").replace(/[^\d,.-]/g, "").replace(/,/g, ""));
    return parseEuro(el?.textContent);
  });
  const landscapeRepayClick = await ipadL.evaluate(() => {
    const drawer = document.querySelector("#journeyAdaptiveDrawerBody .loan-card[data-loan-index='1']");
    if (!drawer) return { ok: false, reason: "no drawer card" };
    const moneyBtn = drawer.querySelector("[data-loan-money-section]");
    const moneySection = drawer.querySelector(".goal-section-money");
    if (moneySection?.classList.contains("is-collapsed") && moneyBtn) moneyBtn.click();
    const input = drawer.querySelector('[data-loan-repayment="1"]');
    if (!input) return { ok: false, reason: "no repayment input" };
    input.value = "500";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    drawer.querySelector('[data-add-repayment="1"]')?.click();
    return {
      ok: true,
      fieldCleared: input.value === "",
      drawerOpen: document.body.classList.contains("freedom-journey-drawer-open"),
      sel: window.FreedomJourneyAdaptive?.selection?.()
    };
  });
  await new Promise((r) => setTimeout(r, 400));
  const landscapeRepay = await ipadL.evaluate(() => {
    const parseEuro = (text) =>
      Number(String(text || "").replace(/[^\d,.-]/g, "").replace(/,/g, ""));
    const drawer = document.querySelector("#journeyAdaptiveDrawerBody .loan-card[data-loan-index='1']");
    const afterEl = drawer?.querySelector('[data-loan-amount-for="1"]');
    const lastText = drawer?.querySelector(".journey-last-repayment strong")?.textContent || "";
    return {
      after: parseEuro(afterEl?.textContent),
      lastText
    };
  });
  assert.ok(Number.isFinite(landscapeRepayBefore));
  assert.equal(landscapeRepayClick.ok, true);
  assert.equal(landscapeRepayClick.fieldCleared, true);
  assert.ok(Math.abs(landscapeRepay.after - (landscapeRepayBefore - 500)) < 0.02);
  assert.match(landscapeRepay.lastText, /500/);
  assert.equal(landscapeRepayClick.drawerOpen, true);
  assert.equal(landscapeRepayClick.sel, 1);
  console.log("PASS: landscape drawer — €500 repayment commits once and updates balance");

  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(2);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
  });
  await new Promise((r) => setTimeout(r, 200));
  const landscapeSaveOpen = await ipadL.evaluate(async () => {
    const pay = document.querySelector('#journeyAdaptiveDrawerBody input[data-field="payment"]');
    if (pay) pay.value = "600";
    document.querySelector('#journeyAdaptiveDrawerFooter [data-save-loan="2"]')?.click();
    await new Promise((r) => setTimeout(r, 1200));
    const payAfter = document.querySelector('#journeyAdaptiveDrawerBody input[data-field="payment"]');
    return {
      payment: Number(payAfter?.value),
      drawer: document.body.classList.contains("freedom-journey-drawer-open"),
      sel: window.FreedomJourneyAdaptive?.selection?.()
    };
  });
  assert.equal(landscapeSaveOpen.payment, 600);
  assert.equal(landscapeSaveOpen.drawer, true);
  assert.equal(landscapeSaveOpen.sel, 2);
  console.log("PASS: landscape Save — plan persists and drawer stays open");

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
  const journeyDemoRestored = await ipadL.evaluate(() => ({
    host: document.body.classList.contains("freedom-adaptive-landscape-drawer-open"),
    demoDisplay: getComputedStyle(document.getElementById("demo183Wrap")).display
  }));
  assert.equal(journeyDemoRestored.host, false);
  assert.notEqual(journeyDemoRestored.demoDisplay, "none");
  console.log("PASS: landscape drawer closes (ref 02 restored)");

  await ipadP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadP.evaluate(() => {
    if (window.FreedomJourneyAdaptive) window.FreedomJourneyAdaptive.sync();
    if (typeof page === "function") page("journey");
    if (typeof renderLoans === "function") renderLoans();
  });
  const portraitStartsCollapsed = await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    const wrap = card?.querySelector(":scope > .card-body-wrap");
    return {
      ok: !!card?.classList.contains("is-collapsed") && !!wrap?.classList.contains("is-collapsed")
    };
  });
  assert.equal(portraitStartsCollapsed.ok, true);
  await ipadP.evaluate(() => {
    document.querySelector("#loanList .loan-card .journey-chevron")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );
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

  const portraitCorrectBalance = await ipadP.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card");
    const expand = card?.querySelector(".goal-correct-expand");
    const mainWrap = card?.querySelector(":scope > .card-body-wrap");
    return {
      correctCollapsed: expand?.classList.contains("is-collapsed"),
      expandDisplay: expand ? getComputedStyle(expand).display : null,
      mainDisplay: mainWrap ? getComputedStyle(mainWrap).display : null
    };
  });
  assert.equal(portraitCorrectBalance.correctCollapsed, true);
  assert.equal(portraitCorrectBalance.expandDisplay, "grid");
  assert.equal(portraitCorrectBalance.mainDisplay, "block");
  console.log("PASS: iPad portrait — Correct balance collapsed by default (nested wraps use grid)");

  await ipadP.evaluate(() => {
    document.querySelector("#loanList .goal-correct-btn")?.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  const afterCorrectOpen = await ipadP.evaluate(() => ({
    open: !document.querySelector("#loanList .goal-correct-expand")?.classList.contains("is-collapsed"),
    cardOpen: !document.querySelector("#loanList .loan-card")?.classList.contains("is-collapsed")
  }));
  assert.equal(afterCorrectOpen.open, true);
  assert.equal(afterCorrectOpen.cardOpen, true);
  await ipadP.evaluate(() => {
    document.querySelector("#loanList .goal-correct-btn")?.click();
  });
  const afterCorrectClose = await ipadP.evaluate(() => ({
    closed: document.querySelector("#loanList .goal-correct-expand")?.classList.contains("is-collapsed")
  }));
  assert.equal(afterCorrectClose.closed, true);
  console.log("PASS: iPad portrait — Correct balance toggles without collapsing card");

  const paymentEdit = await ipadP.evaluate(() => {
    const input = document.querySelector('#loanList input[data-field="payment"]');
    if (!input) return { ok: false, reason: "no payment input" };
    input.focus();
    const prev = input.value;
    input.value = "123.45";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: input.value === "123.45" && !document.querySelector("#loanList .loan-card")?.classList.contains("is-collapsed") };
  });
  assert.equal(paymentEdit.ok, true);
  console.log("PASS: iPad portrait — monthly repayment input accepts edits");

  await ipadP.evaluate(() => {
    document.querySelector("#loanList .goal-correct-btn")?.click();
  });
  const portraitCorrectSave = await ipadP.evaluate(() => {
    const parseEuro = (text) =>
      Number(String(text || "").replace(/[^\d,.-]/g, "").replace(/,/g, ""));
    const card = document.querySelector('#loanList .loan-card[data-loan-index="0"]');
    const input = card?.querySelector('[id^="loanCorrect_"]');
    const before = parseEuro(card?.querySelector('[data-loan-amount-for="0"]')?.textContent);
    const target = Math.round(Math.max(0, before - 88.88) * 100) / 100;
    if (input) input.value = String(target);
    card?.querySelector("[data-loan-correct-balance-save]")?.click();
    return { target, cardOpen: !card?.classList.contains("is-collapsed") };
  });
  await new Promise((r) => setTimeout(r, 350));
  const portraitCorrectAfter = await ipadP.evaluate(() => {
    const parseEuro = (text) =>
      Number(String(text || "").replace(/[^\d,.-]/g, "").replace(/,/g, ""));
    const card = document.querySelector('#loanList .loan-card[data-loan-index="0"]');
    return {
      after: parseEuro(card?.querySelector('[data-loan-amount-for="0"]')?.textContent),
      cardOpen: !card?.classList.contains("is-collapsed")
    };
  });
  portraitCorrectSave.after = portraitCorrectAfter.after;
  portraitCorrectSave.cardOpen = portraitCorrectAfter.cardOpen;
  assert.ok(Math.abs(portraitCorrectSave.after - portraitCorrectSave.target) < 0.02);
  assert.equal(portraitCorrectSave.cardOpen, true);
  console.log("PASS: iPad portrait — Save correction updates balance and keeps card open");

  const portraitSaveCollapses = await ipadP.evaluate(async () => {
    const payment = document.querySelector('#loanList input[data-field="payment"]');
    if (payment) payment.value = "650";
    document.querySelector('#loanList [data-save-loan="0"]')?.click();
    await new Promise((r) => setTimeout(r, 1800));
    const payAfter = document.querySelector('#loanList input[data-field="payment"]');
    return {
      payment: Number(payAfter?.value),
      collapsed: document.querySelector("#loanList .loan-card")?.classList.contains("is-collapsed"),
      loanCollapsed: window.state?.loans?.[0]?.collapsed
    };
  });
  assert.equal(portraitSaveCollapses.payment, 650);
  assert.ok(portraitSaveCollapses.collapsed || portraitSaveCollapses.loanCollapsed === true);
  console.log("PASS: iPad portrait — Save plan persists and collapses expanded card");

  await ipadP.evaluate(() => {
    document.querySelector("#loanList .loan-card .journey-chevron")?.click();
  });
  await new Promise((r) => setTimeout(r, 300));

  const portraitRenameSync = await ipadP.evaluate(async () => {
    const name = document.querySelector('#loanList input[data-field="name"]');
    const pay = document.querySelector('#loanList input[data-field="payment"]');
    if (name) name.value = "Kitchen";
    if (pay) pay.value = "555";
    document.querySelector('#loanList [data-save-loan="0"]')?.click();
    await new Promise((r) => setTimeout(r, 1900));
    const card = document.querySelector("#loanList .loan-card[data-loan-index='0']");
    return {
      collapsedTitle: card?.querySelector(".loan-title")?.textContent?.trim(),
      draftKeys: Object.keys(window.FreedomJourneyAdaptive?.drafts?.() || {})
    };
  });
  assert.equal(portraitRenameSync.collapsedTitle, "Kitchen");
  assert.equal(portraitRenameSync.draftKeys.length, 0);
  await ipadP.evaluate(() => document.querySelector("#loanList .loan-card .journey-chevron")?.click());
  await new Promise((r) => setTimeout(r, 350));
  const portraitReopened = await ipadP.evaluate(() => ({
    name: document.querySelector('#loanList input[data-field="name"]')?.value,
    payment: Number(document.querySelector('#loanList input[data-field="payment"]')?.value),
    balance: document.querySelector('[data-loan-amount-for="0"]')?.textContent?.trim()
  }));
  assert.equal(portraitReopened.name, "Kitchen");
  assert.equal(portraitReopened.payment, 555);
  assert.ok(portraitReopened.balance);
  console.log("PASS: iPad portrait — save clears draft; collapsed/expanded show Kitchen + plan");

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

  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(0);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
    const root = document.querySelector("#journeyAdaptiveDrawerBody .loan-card");
    const name = root?.querySelector('input[data-loan="0"][data-field="name"]');
    if (name) {
      name.value = "Landscape pick draft";
      window.FreedomJourneyAdaptive?.captureDraft?.(0, root);
    }
  });
  const landscapeSelRing = await ipadL.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card[data-loan-index='0']");
    const cs = card ? getComputedStyle(card) : null;
    return {
      hasClass: card?.classList.contains("freedom-adaptive-selected"),
      shadow: cs?.boxShadow || ""
    };
  });
  assert.equal(landscapeSelRing.hasClass, true);
  assert.match(landscapeSelRing.shadow, /239,\s*203,\s*170/);
  await ipadL.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadL.evaluate(alignScreenToViewport);
  await new Promise((r) => setTimeout(r, 300));
  const afterLandscapeToPortrait = await ipadL.evaluate(() => {
    const card = document.querySelector("#loanList .loan-card[data-loan-index='0']");
    const cs = card ? getComputedStyle(card) : null;
    return {
      mode: window.FreedomJourneyAdaptive?.mode?.(),
      sel: window.FreedomJourneyAdaptive?.selection?.() ?? null,
      drawer: document.body.classList.contains("freedom-journey-drawer-open"),
      hasSelectedClass: card?.classList.contains("freedom-adaptive-selected"),
      shadow: cs?.boxShadow || "",
      draftName: window.FreedomJourneyAdaptive?.drafts?.()?.[0]?.name ?? null
    };
  });
  assert.equal(afterLandscapeToPortrait.mode, "portrait");
  assert.equal(afterLandscapeToPortrait.sel, null);
  assert.equal(afterLandscapeToPortrait.drawer, false);
  assert.equal(afterLandscapeToPortrait.hasSelectedClass, false);
  assert.doesNotMatch(afterLandscapeToPortrait.shadow, /0px 0px 20px/);
  assert.equal(afterLandscapeToPortrait.draftName, "Landscape pick draft");
  console.log("PASS: landscape→portrait rotation clears selection ring and keeps drafts");

  await ipadL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadL.evaluate(alignScreenToViewport);
  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(1);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
    const root = document.querySelector("#journeyAdaptiveDrawerBody .loan-card");
    const pay = root?.querySelector('input[data-loan="1"][data-field="payment"]');
    if (pay) pay.value = "333";
    window.FreedomJourneyAdaptive?.captureDraft?.(1, root);
  });
  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(0);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
  });
  await new Promise((r) => setTimeout(r, 200));
  const draftIsolation = await ipadL.evaluate(async () => {
    const root = document.querySelector("#journeyAdaptiveDrawerBody .loan-card");
    const name = root?.querySelector('input[data-loan="0"][data-field="name"]');
    if (name) name.value = "Pantry Loan";
    const pay = root?.querySelector('input[data-loan="0"][data-field="payment"]');
    if (pay) pay.value = "444";
    document.querySelector('#journeyAdaptiveDrawerFooter [data-save-loan="0"]')?.click();
    await new Promise((r) => setTimeout(r, 1200));
    const drafts = window.FreedomJourneyAdaptive?.drafts?.() || {};
    return {
      draft0: drafts[0] ?? null,
      draft1Payment: drafts[1]?.payment ?? null
    };
  });
  assert.equal(draftIsolation.draft0, null);
  assert.equal(draftIsolation.draft1Payment, "333");
  console.log("PASS: iPad landscape — saving one journey clears only that draft");

  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(0);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
  });
  await new Promise((r) => setTimeout(r, 200));
  const landscapeRenameSync = await ipadL.evaluate(async () => {
    const gridAfter = document.querySelector('#loanList .loan-card[data-loan-index="0"] .loan-title')?.textContent?.trim();
    const drawerAfter = document.querySelector("#journeyAdaptiveDrawerBody input[data-loan='0'][data-field='name']")?.value;
    const payAfter = Number(document.querySelector("#journeyAdaptiveDrawerBody input[data-loan='0'][data-field='payment']")?.value);
    return {
      gridAfter,
      drawerAfter,
      payAfter,
      drawerOpen: document.body.classList.contains("freedom-journey-drawer-open"),
      draft0: window.FreedomJourneyAdaptive?.drafts?.()?.[0] ?? null
    };
  });
  assert.equal(landscapeRenameSync.gridAfter, "Pantry Loan");
  assert.equal(landscapeRenameSync.drawerAfter, "Pantry Loan");
  assert.equal(landscapeRenameSync.payAfter, 444);
  assert.equal(landscapeRenameSync.drawerOpen, true);
  assert.equal(landscapeRenameSync.draft0, null);
  console.log("PASS: iPad landscape — save syncs grid summary + drawer detail fields");

  const ipadGoalsP = await browser.newPage();
  await ipadGoalsP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadGoalsP.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await ipadGoalsP.evaluate(() => {
    if (window.FreedomGoalsAdaptive) window.FreedomGoalsAdaptive.sync();
    if (typeof page === "function") page("goals");
  });
  await ipadGoalsP.evaluate(alignScreenToViewport);
  const goalsPortraitSub = await ipadGoalsP.evaluate(() => {
    const cs = getComputedStyle(document.querySelector("#goals .goals-hero p"));
    return { color: cs.color, opacity: cs.opacity, fontWeight: cs.fontWeight };
  });
  assert.deepEqual(goalsPortraitSub, {
    color: "rgb(184, 180, 175)",
    opacity: "1",
    fontWeight: "400"
  });
  console.log("PASS: iPad Goals portrait — hero supporting text computed styles");

  const goalsPortrait = await ipadGoalsP.evaluate(() => ({
    wide: document.body.classList.contains("freedom-goals-adaptive-portrait"),
    main: document.querySelector("#goals .freedom-adaptive-main")?.getBoundingClientRect().width,
    vw: window.innerWidth
  }));
  assert.equal(goalsPortrait.wide, true);
  assert.ok(goalsPortrait.main > goalsPortrait.vw * 0.62 && goalsPortrait.main < goalsPortrait.vw * 0.68);
  console.log("PASS: iPad portrait — Goals adaptive column ~65%");

  const ipadGoalsL = await browser.newPage();
  await ipadGoalsL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadGoalsL.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await ipadGoalsL.evaluate(seedOnboarding);
  await ipadGoalsL.evaluate(alignScreenToViewport);
  await ipadGoalsL.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("goals");
    if (typeof renderGoals === "function") renderGoals();
  });
  await ipadGoalsL.evaluate(alignScreenToViewport);
  const goalsLandscapeSub = await ipadGoalsL.evaluate(() => {
    const cs = getComputedStyle(document.querySelector("#goals .goals-hero p"));
    return { color: cs.color, opacity: cs.opacity, fontWeight: cs.fontWeight };
  });
  assert.deepEqual(goalsLandscapeSub, goalsPortraitSub);
  console.log("PASS: iPad Goals landscape — hero supporting text matches portrait computed styles");

  const goalsLandscape = await ipadGoalsL.evaluate(() => ({
    landscape: document.body.classList.contains("freedom-goals-adaptive-landscape"),
    gridCols: getComputedStyle(document.getElementById("goalsList")).gridTemplateColumns,
    cards: document.querySelectorAll("#goalsList .goal-card").length
  }));
  assert.equal(goalsLandscape.landscape, true);
  assert.ok(goalsLandscape.cards >= 1);
  assert.match(goalsLandscape.gridCols, / /);
  console.log("PASS: iPad landscape — demo Goals grid");

  const goalsChevrons = await ipadGoalsL.evaluate(() => {
    const cards = [...document.querySelectorAll("#goalsList > .goal-card")];
    if (!cards.length) return { ok: false, reason: "no cards" };
    const chevronStates = cards.map((card) => {
      const chev = card.querySelector(".journey-chevron");
      const style = chev ? getComputedStyle(chev).display : "missing";
      return style !== "none" && style !== "";
    });
    return { ok: chevronStates.every(Boolean), count: cards.length };
  });
  assert.equal(goalsChevrons.ok, true);
  console.log("PASS: Goals landscape grid — chevron on every card");

  await ipadGoalsL.evaluate(() => {
    document.querySelector("#goalsList [data-goal-chevron]")?.click();
  });
  await ipadGoalsL.evaluate(() => {
    if (typeof renderGoals === "function") renderGoals();
  });
  const goalsDrawerOpen = await ipadGoalsL.evaluate(() => ({
    sel: window.FreedomGoalsAdaptive?.selection?.() ?? null,
    drawerClass: document.body.classList.contains("freedom-goals-drawer-open"),
    archive: !!document.querySelector("#goalsAdaptiveDrawerFooter [data-archive-goal]")
  }));
  assert.notEqual(goalsDrawerOpen.sel, null);
  assert.equal(goalsDrawerOpen.drawerClass, true);
  assert.equal(goalsDrawerOpen.archive, true);
  const goalsDemoSuppressed = await ipadGoalsL.evaluate(() => ({
    host: document.body.classList.contains("freedom-adaptive-landscape-drawer-open"),
    demoDisplay: getComputedStyle(document.getElementById("demo183Wrap")).display
  }));
  assert.equal(goalsDemoSuppressed.host, true);
  assert.equal(goalsDemoSuppressed.demoDisplay, "none");
  console.log("PASS: Goals landscape chevron opens drawer with Archive in footer");

  await ipadGoalsL.evaluate(() => {
    document.getElementById("goalsAdaptiveDrawerClose")?.click();
  });
  const goalsAfterClose = await ipadGoalsL.evaluate(() => ({
    sel: window.FreedomGoalsAdaptive?.selection?.() ?? null,
    drawerHidden: document.getElementById("goalsAdaptiveDrawer")?.hidden !== false,
    drawerOpenClass: document.body.classList.contains("freedom-goals-drawer-open")
  }));
  assert.equal(goalsAfterClose.sel, null);
  assert.equal(goalsAfterClose.drawerHidden, true);
  assert.equal(goalsAfterClose.drawerOpenClass, false);
  console.log("PASS: Goals landscape drawer closes via header control");

  const ipadPensionL = await browser.newPage();
  await ipadPensionL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadPensionL.goto(`http://127.0.0.1:${port}/index.html#pension`, { waitUntil: "networkidle0" });
  await ipadPensionL.evaluate(seedOnboarding);
  await ipadPensionL.evaluate(alignScreenToViewport);
  await ipadPensionL.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("pension");
    if (typeof renderPensions === "function") renderPensions();
  });
  await ipadPensionL.evaluate(alignScreenToViewport);
  const pensionLandscapeHero = await ipadPensionL.evaluate(() => {
    const cs = getComputedStyle(document.querySelector("#pension .pension-hero h1"));
    return { opacity: cs.opacity, position: cs.position };
  });
  assert.equal(pensionLandscapeHero.opacity, "0.75");
  assert.equal(pensionLandscapeHero.position, "static");
  console.log("PASS: iPad Pension landscape — headline opacity (position unchanged)");

  const pensionTotalRowLandscape = await ipadPensionL.evaluate(() => {
    const row = document.querySelector("#pension .pension-demo-total");
    const span = row?.querySelector("span");
    const strong = row?.querySelector("strong");
    if (!row || !span || !strong) return null;
    const rr = row.getBoundingClientRect();
    const sr = span.getBoundingClientRect();
    const str = strong.getBoundingClientRect();
    return {
      align: getComputedStyle(row).alignItems,
      spanAtLeft: sr.left - rr.left < 2,
      strongBeforeChevron: Math.abs(rr.right - str.right - 8 - 12) < 3,
      afterMargin: getComputedStyle(row, "::after").marginLeft
    };
  });
  assert.ok(pensionTotalRowLandscape?.spanAtLeft);
  assert.equal(pensionTotalRowLandscape?.align, "center");
  assert.ok(pensionTotalRowLandscape?.strongBeforeChevron);
  assert.equal(pensionTotalRowLandscape?.afterMargin, "12px");
  console.log("PASS: iPad Pension landscape — combined total row alignment");

  const pensionLandscape = await ipadPensionL.evaluate(() => ({
    landscape: document.body.classList.contains("freedom-pension-adaptive-landscape"),
    gridCols: getComputedStyle(document.getElementById("pensionList")).gridTemplateColumns,
    drawerHidden: document.getElementById("pensionAdaptiveDrawer")?.hidden !== false
  }));
  assert.equal(pensionLandscape.landscape, true);
  assert.match(pensionLandscape.gridCols, / /);
  assert.equal(pensionLandscape.drawerHidden, true);
  await ipadPensionL.evaluate(() => {
    window.FreedomPensionAdaptive?.setSelection?.(0);
    window.FreedomPensionAdaptive?.remountDrawer?.();
  });
  const pensionDrawer = await ipadPensionL.evaluate(() => ({
    sel: window.FreedomPensionAdaptive?.selection?.(),
    save: !!document.querySelector("#pensionAdaptiveDrawerFooter [data-save-pension]")
  }));
  assert.equal(pensionDrawer.sel, 0);
  assert.equal(pensionDrawer.save, true);
  const pensionDemoSuppressed = await ipadPensionL.evaluate(() => ({
    host: document.body.classList.contains("freedom-adaptive-landscape-drawer-open"),
    demoDisplay: getComputedStyle(document.getElementById("demo183Wrap")).display
  }));
  assert.equal(pensionDemoSuppressed.host, true);
  assert.equal(pensionDemoSuppressed.demoDisplay, "none");
  console.log("PASS: iPad landscape — Pension grid + drawer Save");

  const ipadOverviewP = await browser.newPage();
  await ipadOverviewP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadOverviewP.goto(`http://127.0.0.1:${port}/index.html#overview`, { waitUntil: "networkidle0" });
  await ipadOverviewP.evaluate(seedOnboarding);
  await ipadOverviewP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadOverviewP.evaluate(() => {
    if (window.FreedomOverviewAdaptive) window.FreedomOverviewAdaptive.sync();
    if (typeof page === "function") page("overview");
  });
  const overviewPortrait = await ipadOverviewP.evaluate(() => ({
    mode: window.FreedomOverviewAdaptive?.mode?.(),
    main: document.querySelector("#overview .freedom-adaptive-main")?.getBoundingClientRect().width,
    vw: window.innerWidth,
    gridCols: getComputedStyle(document.querySelector("#overview .overview-cards")).gridTemplateColumns
  }));
  assert.equal(overviewPortrait.mode, "portrait");
  assert.ok(overviewPortrait.main > overviewPortrait.vw * 0.62 && overviewPortrait.main < overviewPortrait.vw * 0.68);
  const overviewColsP = await ipadOverviewP.evaluate(() => {
    const cards = [...document.querySelectorAll("#overview .overview-cards > .overview-card:not([hidden])")];
    if (cards.length < 2) return { ok: cards.length >= 1, twoCol: false };
    const [a, b] = cards.slice(0, 2).map((c) => c.getBoundingClientRect());
    const sameRow = Math.abs(a.top - b.top) < 28;
    const twoCol = sameRow && b.left > a.left + a.width * 0.35;
    return { ok: !twoCol, twoCol };
  });
  assert.equal(overviewColsP.ok, true);
  console.log("PASS: iPad portrait Overview — iOS mismatch single column ~65%");

  const ipadOverviewL = await browser.newPage();
  await ipadOverviewL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadOverviewL.goto(`http://127.0.0.1:${port}/index.html#overview`, { waitUntil: "networkidle0" });
  await ipadOverviewL.evaluate(seedOnboarding);
  await ipadOverviewL.evaluate(alignScreenToViewport);
  await ipadOverviewL.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("overview");
    if (window.FreedomOverviewAdaptive) window.FreedomOverviewAdaptive.sync();
  });
  const overviewLandscape = await ipadOverviewL.evaluate(() => ({
    mode: window.FreedomOverviewAdaptive?.mode?.(),
    gridCols: getComputedStyle(document.querySelector("#overview .overview-cards")).gridTemplateColumns,
    cards: document.querySelectorAll("#overview .overview-cards > .overview-card:not([hidden])").length,
    drawer: !!document.querySelector("#overview .freedom-adaptive-drawer")
  }));
  assert.equal(overviewLandscape.mode, "landscape");
  assert.match(overviewLandscape.gridCols, / /);
  assert.ok(overviewLandscape.cards >= 2);
  assert.equal(overviewLandscape.drawer, false);
  const overviewColsL = await ipadOverviewL.evaluate(() => {
    const cards = [...document.querySelectorAll("#overview .overview-cards > .overview-card:not([hidden])")];
    if (cards.length < 2) return { twoCol: false };
    const [a, b] = cards.slice(0, 2).map((c) => c.getBoundingClientRect());
    const sameRow = Math.abs(a.top - b.top) < 28;
    return { twoCol: sameRow && b.left > a.left + a.width * 0.35 };
  });
  assert.equal(overviewColsL.twoCol, true);
  const overviewGridCenter = await ipadOverviewL.evaluate(() => {
    const grid = document.querySelector("#overview .overview-cards");
    const section = document.querySelector("#overview");
    const rect = grid?.getBoundingClientRect();
    const inner = section?.getBoundingClientRect();
    const vw = window.innerWidth;
    if (!rect || !inner || !vw) return { ok: false };
    const leftOuter = rect.left;
    const rightOuter = vw - rect.right;
    const balancedViewport = Math.abs(leftOuter - rightOuter) <= 14;
    const widthInSection = rect.width / inner.width;
    const nearJourneyPane = Math.abs(widthInSection - 0.632) < 0.055;
    return { ok: balancedViewport && nearJourneyPane, left: leftOuter, right: rightOuter, widthInSection };
  });
  assert.equal(overviewGridCenter.ok, true, `grid margins L=${overviewGridCenter.left} R=${overviewGridCenter.right}`);
  await ipadOverviewL.evaluate(() => {
    document.querySelector("#victoryCard[data-page-link]")?.click();
  });
  const afterVictoryTap = await ipadOverviewL.evaluate(() => ({
    goalsActive: document.body.classList.contains("goals-active-v314"),
    hash: location.hash
  }));
  assert.equal(afterVictoryTap.goalsActive, true);
  console.log("PASS: iPad landscape Overview — 2-col grid, no drawer, card links preserved");

  const ipadNotesP = await browser.newPage();
  await ipadNotesP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadNotesP.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0" });
  await ipadNotesP.evaluate(seedOnboarding);
  await ipadNotesP.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("notes");
  });
  await ipadNotesP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadNotesP.evaluate(() => {
    if (window.FreedomNotesAdaptive) window.FreedomNotesAdaptive.sync();
    if (typeof renderNotes === "function") renderNotes();
  });
  const notesPortrait = await ipadNotesP.evaluate(() => ({
    mode: window.FreedomNotesAdaptive?.mode?.(),
    main: document.querySelector("#notes .freedom-adaptive-main")?.getBoundingClientRect().width,
    vw: window.innerWidth,
    drawerHidden: document.getElementById("notesAdaptiveDrawer")?.hidden !== false,
    wideWallpaper: /notes-portrait\.webp/.test(
      getComputedStyle(document.body, "::before").backgroundImage
    )
  }));
  assert.equal(notesPortrait.mode, "portrait");
  assert.ok(notesPortrait.main > notesPortrait.vw * 0.62 && notesPortrait.main < notesPortrait.vw * 0.68);
  assert.equal(notesPortrait.drawerHidden, true);
  assert.equal(notesPortrait.wideWallpaper, true);
  await ipadNotesP.evaluate(() => {
    document.querySelector("#notesList .note-card [data-toggle-note]")?.click();
  });
  const notesInline = await ipadNotesP.evaluate(() => ({
    collapsed: document.querySelector("#notesList .note-card")?.classList.contains("is-collapsed"),
    bodyHidden: getComputedStyle(document.querySelector("#notesList .note-card .card-body-wrap")).display === "none"
  }));
  assert.equal(notesInline.collapsed, false);
  assert.equal(notesInline.bodyHidden, false);
  await ipadNotesP.evaluate(() => {
    document.querySelector("#notesList [data-note-edit]")?.click();
    const input = document.querySelector("#notesList [data-note-title]");
    if (input) {
      input.value = "Portrait draft hold";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await ipadNotesP.waitForSelector("#notesList .note-card.is-editing");
  await ipadNotesP.evaluate(() => {
    document.querySelector("#notesList [data-note-chevron]")?.click();
  });
  const notesCollapsedEdit = await ipadNotesP.evaluate(() => {
    const card = document.querySelector("#notesList .note-card");
    const id = card?.getAttribute("data-note-id");
    const drafts = window.FreedomNotesAdaptive?.drafts?.() || {};
    return {
      collapsed: card?.classList.contains("is-collapsed"),
      editingVisible: card?.classList.contains("is-editing"),
      draftTitle: id ? drafts[id]?.title : undefined
    };
  });
  assert.equal(notesCollapsedEdit.collapsed, true);
  assert.equal(notesCollapsedEdit.editingVisible, false);
  assert.equal(notesCollapsedEdit.draftTitle, "Portrait draft hold");
  await ipadNotesP.evaluate(() => {
    document.querySelector("#notesList [data-toggle-note]")?.click();
  });
  const notesReopenDraft = await ipadNotesP.evaluate(() => ({
    editing: document.querySelector("#notesList .note-card")?.classList.contains("is-editing"),
    titleVal: document.querySelector("#notesList [data-note-title]")?.value
  }));
  assert.equal(notesReopenDraft.editing, true);
  assert.equal(notesReopenDraft.titleVal, "Portrait draft hold");
  console.log("PASS: iPad portrait Notes — mismatch, ~65% column, inline expand, no drawer");

  const ipadNotesL = await browser.newPage();
  await ipadNotesL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadNotesL.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0" });
  await ipadNotesL.evaluate(seedOnboarding);
  await ipadNotesL.evaluate(alignScreenToViewport);
  await ipadNotesL.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("notes");
    if (typeof renderNotes === "function") renderNotes();
  });
  await ipadNotesL.evaluate(alignScreenToViewport);
  const notesLandscape = await ipadNotesL.evaluate(() => ({
    landscape: document.body.classList.contains("freedom-notes-adaptive-landscape"),
    gridCols: getComputedStyle(document.getElementById("notesList")).gridTemplateColumns,
    cards: document.querySelectorAll("#notesList .note-card[data-note-id]").length,
    placeholder: !!document.querySelector("[data-notes-create-placeholder]"),
    addHidden:
      getComputedStyle(document.querySelector(".notes-actions")).display === "none"
  }));
  assert.equal(notesLandscape.landscape, true);
  assert.ok(notesLandscape.cards >= 3);
  assert.equal(notesLandscape.placeholder, false);
  assert.equal(notesLandscape.addHidden, false);
  const colCount = notesLandscape.gridCols.split(/\s+/).filter(Boolean).length;
  assert.equal(colCount, 3);
  const notesGridCenterClosed = await ipadNotesL.evaluate(() => {
    const grid = document.getElementById("notesList");
    const rect = grid?.getBoundingClientRect();
    const vw = window.innerWidth;
    if (!rect || !vw) return { ok: false };
    const balanced = Math.abs(rect.left - (vw - rect.right)) <= 16;
    const widthRatio = rect.width / vw;
    return { ok: balanced && Math.abs(widthRatio - 0.75) < 0.04, left: rect.left, right: vw - rect.right };
  });
  assert.equal(notesGridCenterClosed.ok, true);
  await ipadNotesL.evaluate(() => {
    document.querySelector("#notesList [data-note-chevron]")?.click();
  });
  const notesDrawer = await ipadNotesL.evaluate(() => {
    const drawer = document.getElementById("notesAdaptiveDrawer");
    const card = document.querySelector("#notesAdaptiveDrawerBody .is-notes-drawer-card");
    const gridSel = document.querySelector("#notesList .note-card.is-notes-grid-selected");
    return {
      sel: window.FreedomNotesAdaptive?.selection?.() ?? null,
      drawerClass: document.body.classList.contains("freedom-notes-drawer-open"),
      bodyWrap: getComputedStyle(document.querySelector("#notesList .note-card .card-body-wrap")).display,
      drawerBg: drawer ? getComputedStyle(drawer).backgroundColor : "",
      innerBg: card ? getComputedStyle(card.querySelector(".notes-drawer-inner")).backgroundColor : "",
      editing: !!card?.classList.contains("is-editing"),
      save: !!document.querySelector("#notesAdaptiveDrawerBody [data-note-done-edit]"),
      cancel: !!document.querySelector("#notesAdaptiveDrawerBody [data-note-cancel-edit]"),
      gridSelected: !!gridSel
    };
  });
  assert.notEqual(notesDrawer.sel, null);
  assert.equal(notesDrawer.drawerClass, true);
  assert.equal(notesDrawer.bodyWrap, "none");
  assert.equal(notesDrawer.editing, true);
  assert.equal(notesDrawer.save, true);
  assert.equal(notesDrawer.cancel, true);
  assert.equal(notesDrawer.gridSelected, true);
  const notesDrawerHost = await ipadNotesL.evaluate(() =>
    document.body.classList.contains("freedom-adaptive-landscape-drawer-open")
  );
  assert.equal(notesDrawerHost, true);
  assert.match(notesDrawer.drawerBg, /rgb\(255,\s*240,\s*208\)/i);
  assert.match(notesDrawer.innerBg, /rgb\(255,\s*251,\s*242\)/i);
  const drawerShadow = await ipadNotesL.evaluate(() => ({
    hostShadow: getComputedStyle(
      document.querySelector("#notesAdaptiveDrawerBody .notes-drawer-shadow-host")
    ).boxShadow,
    bodyOverflow: getComputedStyle(document.getElementById("notesAdaptiveDrawerBody")).overflow,
    cols: getComputedStyle(document.getElementById("notesList")).gridTemplateColumns
  }));
  assert.match(drawerShadow.hostShadow, /145,\s*105,\s*50/i);
  assert.equal(drawerShadow.bodyOverflow, "visible");
  assert.equal(drawerShadow.cols.split(/\s+/).filter(Boolean).length, 2);
  await ipadNotesL.evaluate(() => {
    if (typeof closeAddNoteForm === "function") closeAddNoteForm();
  });
  const gridTopBefore = await ipadNotesL.evaluate(
    () => document.getElementById("notesList")?.getBoundingClientRect().top ?? 0
  );
  await ipadNotesL.evaluate(() => document.getElementById("toggleAddNote")?.click());
  await ipadNotesL.waitForFunction(() =>
    document.body.classList.contains("freedom-notes-compose-open")
  );
  const notesLandscapeCompose = await ipadNotesL.evaluate(gridTop => {
    const form = document.getElementById("addNoteCard");
    const formRect = form?.getBoundingClientRect();
    const style = form ? getComputedStyle(form) : null;
    const gridTopAfter = document.getElementById("notesList")?.getBoundingClientRect().top ?? 0;
    return {
      position: style?.position,
      transform: style?.transform || "",
      top: style?.top || "",
      maxHeight: style?.maxHeight || "",
      widthPx: formRect?.width ?? 0,
      formBottom: formRect?.bottom ?? 0,
      vh: window.innerHeight,
      vw: window.innerWidth,
      gridStable: Math.abs(gridTopAfter - gridTop) < 2,
      debug: {
        compose: document.body.classList.contains("freedom-notes-compose-open"),
        land: document.body.classList.contains("freedom-notes-adaptive-landscape"),
        active: document.body.classList.contains("notes-active-v318"),
        hidden: !!form?.hidden
      }
    };
  }, gridTopBefore);
  assert.equal(notesLandscapeCompose.position, "fixed");
  assert.equal(notesLandscapeCompose.debug.compose, true);
  const navTop = notesLandscapeCompose.vw > 0
    ? notesLandscapeCompose.vh - 58 - 24
    : 0;
  assert.ok(
    notesLandscapeCompose.formBottom < navTop + 8,
    `compose should clear nav (bottom ${notesLandscapeCompose.formBottom} vs nav band ${navTop})`
  );
  assert.match(notesLandscapeCompose.maxHeight, /calc|dvh|px/i);
  await ipadNotesL.evaluate(() => document.getElementById("closeAddNote")?.click());
  assert.ok(
    Math.abs(notesLandscapeCompose.widthPx / notesLandscapeCompose.vw - 0.5) < 0.04,
    `compose width ratio ${notesLandscapeCompose.widthPx / notesLandscapeCompose.vw}`
  );
  assert.equal(notesLandscapeCompose.gridStable, true);
  await ipadNotesL.evaluate(() => {
    document.getElementById("notesAdaptiveDrawerClose")?.click();
  });
  const notesAfterDrawerClose = await ipadNotesL.evaluate(() => ({
    gridSel: !!document.querySelector("#notesList .note-card.is-notes-grid-selected")
  }));
  assert.equal(notesAfterDrawerClose.gridSel, false);
  console.log("PASS: iPad landscape Notes — 2-col grid + light drawer + editable detail");

  const ipadNotesRotate = await browser.newPage();
  await ipadNotesRotate.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadNotesRotate.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0" });
  await ipadNotesRotate.evaluate(seedOnboarding);
  await ipadNotesRotate.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("notes");
  });
  await ipadNotesRotate.evaluate(simulateIosPortraitScreenMismatch);
  await ipadNotesRotate.evaluate(() => {
    if (window.FreedomNotesAdaptive) window.FreedomNotesAdaptive.sync();
    if (typeof renderNotes === "function") renderNotes();
  });
  await ipadNotesRotate.evaluate(() => {
    document.querySelector("#notesList .note-card [data-toggle-note]")?.click();
  });
  await ipadNotesRotate.evaluate(() => {
    document.querySelector("#notesList .note-card [data-note-edit]")?.click();
  });
  await ipadNotesRotate.waitForSelector("#notesList .note-card [data-note-title]");
  await ipadNotesRotate.evaluate(() => {
    const root = document.querySelector("#notesList .note-card");
    const title = root?.querySelector("[data-note-title]");
    const id = title?.getAttribute("data-note-title");
    if (title && id) {
      title.value = "Rotation draft probe";
      window.FreedomNotesAdaptive?.captureDraft?.(id, root);
    }
  });
  await ipadNotesRotate.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadNotesRotate.evaluate(alignScreenToViewport);
  await ipadNotesRotate.evaluate(() => {
    if (window.FreedomNotesAdaptive) window.FreedomNotesAdaptive.sync();
    if (typeof renderNotes === "function") renderNotes();
  });
  const notesAfterRotate = await ipadNotesRotate.evaluate(() => {
    const drafts = window.FreedomNotesAdaptive?.drafts?.() ?? {};
    const hit = Object.values(drafts).find((d) => d?.title === "Rotation draft probe");
    return { mode: window.FreedomNotesAdaptive?.mode?.(), hasDraft: !!hit };
  });
  assert.equal(notesAfterRotate.mode, "landscape");
  assert.equal(notesAfterRotate.hasDraft, true);
  console.log("PASS: iPad Notes portrait→landscape rotation preserves in-memory drafts");

  const ipadNotesLP = await browser.newPage();
  await ipadNotesLP.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadNotesLP.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0" });
  await ipadNotesLP.evaluate(seedOnboarding);
  await ipadNotesLP.evaluate(alignScreenToViewport);
  await ipadNotesLP.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("notes");
    if (window.FreedomNotesAdaptive) window.FreedomNotesAdaptive.sync();
    if (typeof renderNotes === "function") renderNotes();
  });
  await ipadNotesLP.evaluate(() => {
    document.querySelector("#notesList [data-note-chevron]")?.click();
  });
  await ipadNotesLP.waitForSelector("#notesAdaptiveDrawerBody .notes-drawer-title-input");
  const notesDraftBeforePortrait = await ipadNotesLP.evaluate(() => {
    const root = document.querySelector("#notesAdaptiveDrawerBody .note-card");
    const title = root?.querySelector("[data-note-title]");
    const id = title?.getAttribute("data-note-title");
    if (title && id) {
      title.value = "Landscape portrait probe";
      window.FreedomNotesAdaptive?.captureDraft?.(id, root);
    }
    const drafts = window.FreedomNotesAdaptive?.drafts?.() ?? {};
    return Object.values(drafts).some((d) => d?.title === "Landscape portrait probe");
  });
  assert.equal(notesDraftBeforePortrait, true);
  await ipadNotesLP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadNotesLP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadNotesLP.evaluate(() => {
    if (window.FreedomNotesAdaptive) window.FreedomNotesAdaptive.sync();
    if (typeof renderNotes === "function") renderNotes();
  });
  const notesLandscapeToPortrait = await ipadNotesLP.evaluate(() => {
    const drafts = window.FreedomNotesAdaptive?.drafts?.() ?? {};
    const entry = Object.entries(drafts).find(([, d]) => d?.title === "Landscape portrait probe");
    const draftId = entry?.[0] ?? null;
    const card = draftId
      ? document.querySelector(`#notesList .note-card[data-note-id="${draftId}"]`)
      : null;
    const titleVal = card?.querySelector("[data-note-title]")?.value ?? null;
    return {
      mode: window.FreedomNotesAdaptive?.mode?.(),
      hasDraft: !!entry,
      expanded: card ? !card.classList.contains("is-collapsed") : false,
      editing: card ? card.classList.contains("is-editing") : false,
      titleVal
    };
  });
  assert.equal(notesLandscapeToPortrait.mode, "portrait");
  assert.equal(notesLandscapeToPortrait.hasDraft, true);
  const notesPortraitPlaceholder = await ipadNotesLP.evaluate(() => ({
    placeholder: !!document.querySelector("[data-notes-create-placeholder]"),
    addVisible:
      getComputedStyle(document.querySelector(".notes-actions")).display !== "none"
  }));
  assert.equal(notesPortraitPlaceholder.placeholder, false);
  assert.equal(notesPortraitPlaceholder.addVisible, true);
  console.log("PASS: iPad Notes landscape→portrait rotation preserves in-memory drafts");
} finally {
  await browser.close();
  server.close();
}

console.log("PASS: Phase 04 Journey/Goals/Pension/Notes adaptive layout");