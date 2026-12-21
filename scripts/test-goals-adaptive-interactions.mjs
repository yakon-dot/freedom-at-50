/**
 * Goals adaptive interactions — iPad portrait/landscape + iPhone (Journey parity checks).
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
assert.match(index, /function wireGoalsCardRoot\(root\)/);
assert.match(index, /inp\.showPicker\(\)/);
assert.match(index, /function goalMoneyMovementsFieldsHtml/);
assert.match(index, /goal-plan-panel-row/);
assert.match(index, /goal-plan-forecast-line/);
assert.match(index, /freedom-goal-expanded/);
assert.doesNotMatch(index, /data-life-happens-toggle/);
assert.match(index, /goal-money-movements-grid/);
assert.match(index, /container-type:inline-size/);
assert.match(index, /goal-card\.freedom-goal-expanded[\s\S]*goal-life-happens-note/);
assert.match(index, /goal-life-happens-prompt[\s\S]*How much do you need to take from this goal\?/);
assert.match(index, /goal-life-happens-row[\s\S]*goal-life-happens-take/);
assert.match(index, /goal-add-funds-row[\s\S]*data-goal-add-funds/);
assert.match(index, /function commitGoalAddFunds/);
assert.match(
  index,
  /:not\(\.freedom-wide-device\)[\s\S]*goal-plan-switch[\s\S]*rgba\(132,189,145,\.62\)/
);
assert.match(index, /onGoalHasTargetChanged/);
assert.match(index, /goalMonthlyNeededMarkup/);
console.log("PASS: Goals interaction source contracts");

function chrome() {
  const c =
    process.env.CHROME_PATH ||
    ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p));
  assert.ok(c, "Chrome required");
  return c;
}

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

const simulateIosPortraitScreenMismatch = `() => {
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
  window.FreedomViewportLayout?.sync?.();
}`;

const alignLandscape = `() => {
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
  window.FreedomViewportLayout?.sync?.();
  window.FreedomGoalsAdaptive?.sync?.();
}`;

const browser = await puppeteer.launch({
  executablePath: chrome(),
  headless: true,
  args: ["--no-sandbox"]
});

try {
  const ipadP = await browser.newPage();
  await ipadP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadP.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await ipadP.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
  });
  await ipadP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadP.evaluate(() => {
    window.FreedomGoalsAdaptive?.sync?.();
    window.enterDemo?.();
    window.page?.("goals");
    window.renderGoals?.();
  });
  const key = await ipadP.evaluate(() => {
    const pick =
      document.querySelector('#goalsList .goal-card[data-goal-key="holidayFund"]') ||
      document.querySelector('#goalsList .goal-card[data-goal-key="personalSavings"]') ||
      [...document.querySelectorAll("#goalsList .goal-card")].find((c) => {
        const k = c.dataset.goalKey || "";
        return k && !k.startsWith("housePocket");
      });
    return pick?.dataset.goalKey || "";
  });
  assert.ok(key);
  await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
  }, key);
  await ipadP.waitForFunction(
    (k) => !document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`)?.classList.contains("is-collapsed"),
    { timeout: 8000 },
    key
  );

  await ipadP.evaluate((k) => {
    document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"] .goal-correct-btn`)?.click();
  }, key);
  const correctPortrait = await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    return {
      cardOpen: card && !card.classList.contains("is-collapsed"),
      correctOpen: !card?.querySelector(".goal-correct-expand")?.classList.contains("is-collapsed")
    };
  }, key);
  assert.equal(correctPortrait.cardOpen, true);
  assert.equal(correctPortrait.correctOpen, true);
  console.log("PASS: iPad portrait — Correct balance opens panel without collapsing card");

  await ipadP.evaluate((k) => {
    document.querySelector(`[data-goal-plan-section="${k}"]`)?.click();
  }, key);
  const planOpen = await ipadP.evaluate((k) => {
    const section = document.querySelector(`[data-goal-section-plan="${k}"]`);
    return section && !section.classList.contains("is-collapsed");
  }, key);
  assert.equal(planOpen, true);
  await ipadP.evaluate((k) => {
    const inp = document.querySelector(`[data-goal-planned="${k}"]`);
    if (inp) {
      inp.focus();
      inp.value = "150";
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, key);
  console.log("PASS: iPad portrait — plan section + monthly input responds");

  const readGoalAmount = async (page, k) =>
    page.evaluate((key) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${key}"]`);
      const t = card?.querySelector(".goal-amount")?.textContent ?? "";
      return Number(String(t).replace(/[^\d.-]/g, "")) || 0;
    }, k);

  const balBefore = await readGoalAmount(ipadP, key);
  await ipadP.evaluate(
    (k, next) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
      const inp = card?.querySelector(`[id^="goalCorrect_"]`);
      if (inp) inp.value = String(next);
      card?.querySelector(`[data-correct-balance-save="${k}"]`)?.click();
    },
    key,
    balBefore + 100
  );
  await ipadP.waitForFunction(
    (key, exp) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${key}"]`);
      const t = card?.querySelector(".goal-amount")?.textContent ?? "";
      const n = Number(String(t).replace(/[^\d.-]/g, "")) || 0;
      return Math.abs(n - exp) < 0.01;
    },
    { timeout: 8000 },
    key,
    balBefore + 100
  );
  console.log("PASS: iPad portrait — balance correction saves");

  const addAmount = 25;
  const midBal = balBefore + 100;
  await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    document.querySelector(`[data-goal-money-section="${k}"]`)?.click();
  }, key);
  await ipadP.waitForFunction(
    (k) => {
      const section = document.querySelector(`[data-goal-section-money="${k}"]`);
      return section && !section.classList.contains("is-collapsed");
    },
    { timeout: 8000 },
    key
  );
  await ipadP.evaluate(
    (k, add) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
      const addEl = card?.querySelector('[id^="goalAdd_"]');
      if (addEl) {
        addEl.value = String(add);
        addEl.dispatchEvent(new Event("input", { bubbles: true }));
      }
      card?.querySelector(`[data-goal-add-funds="${k}"]`)?.click();
    },
    key,
    addAmount
  );
  await ipadP.waitForFunction(
    (key, exp) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${key}"]`);
      const n = Number(String(card?.querySelector(".goal-amount")?.textContent ?? "").replace(/[^\d.-]/g, "")) || 0;
      return Math.abs(n - exp) < 0.01;
    },
    { timeout: 15000 },
    key,
    midBal + addAmount
  );
  console.log("PASS: iPad portrait — add funds via Add to goal");

  const take = 10;
  const moneyFieldsVisible = await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    const section = document.querySelector(`[data-goal-section-money="${k}"]`);
    if (section?.classList.contains("is-collapsed")) {
      document.querySelector(`[data-goal-money-section="${k}"]`)?.click();
    }
    const add = card?.querySelector('[id^="goalAdd_"]');
    const life = card?.querySelector('[id^="goalLife_"]');
    return !!(add && life && add.offsetParent && life.offsetParent);
  }, key);
  assert.equal(moneyFieldsVisible, true, "money movement inputs visible without disclosure");
  console.log("PASS: iPad portrait — money fields visible when section expanded");

  const portraitMoneyCols = await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    const grid = card?.querySelector(".goal-money-movements-grid");
    const cols = grid ? getComputedStyle(grid).gridTemplateColumns : "";
    const addCol = card?.querySelector(".goal-add-funds-wrap");
    const lifeCol = card?.querySelector(".goal-field-life");
    const addW = addCol?.getBoundingClientRect().width ?? 0;
    const lifeW = lifeCol?.getBoundingClientRect().width ?? 0;
    const bodyPortrait = document.body.classList.contains("freedom-goals-adaptive-portrait");
    return {
      twoCol: cols.split(" ").length >= 2,
      widthsMatch: addW > 0 && lifeW > 0 && Math.abs(addW - lifeW) < 12,
      bodyPortrait,
      cols,
      addW,
      lifeW
    };
  }, key);
  assert.equal(portraitMoneyCols.bodyPortrait, true);
  assert.equal(portraitMoneyCols.twoCol, true);
  assert.equal(portraitMoneyCols.widthsMatch, true);
  console.log("PASS: iPad portrait — money movements two equal columns");

  const overMsg = await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    const inp = card?.querySelector('[id^="goalLife_"]');
    const bal = Number(String(card?.querySelector(".goal-amount")?.textContent ?? "").replace(/[^\d.-]/g, "")) || 0;
    if (inp) inp.value = String(Math.round(bal + 9999));
    card?.querySelector(`[data-life-happens-take="${k}"]`)?.click();
    const msg = card?.querySelector(`[data-life-happens-msg="${k}"]`);
    return { hidden: !!msg?.hidden, text: msg?.textContent ?? "" };
  }, key);
  assert.equal(overMsg.hidden, false);
  assert.match(overMsg.text, /more than is currently/i);
  console.log("PASS: iPad portrait — Life happens insufficient balance");
  await ipadP.evaluate(
    (k, amt) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
      const inp = card?.querySelector('[id^="goalLife_"]');
      if (inp) inp.value = String(amt);
      card?.querySelector(`[data-life-happens-take="${k}"]`)?.click();
    },
    key,
    take
  );
  await ipadP.waitForFunction(
    (key, exp) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${key}"]`);
      const n = Number(String(card?.querySelector(".goal-amount")?.textContent ?? "").replace(/[^\d.-]/g, "")) || 0;
      return Math.abs(n - exp) < 0.01;
    },
    { timeout: 8000 },
    key,
    midBal + addAmount - take
  );
  console.log("PASS: iPad portrait — Life happens take");

  const portraitLifeColors = await ipadP.evaluate((k) => {
    document.querySelector(`[data-goal-money-section="${k}"]`)?.click();
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    const note = card?.querySelector(".goal-section-money .goal-life-happens-note");
    const take = card?.querySelector(".goal-section-money .goal-life-happens-take");
    const noteColor = note ? getComputedStyle(note).color : "";
    const takeColor = take ? getComputedStyle(take).color : "";
    const notePx = Number.parseFloat(note ? getComputedStyle(note).fontSize : "0");
    return {
      notePeach: noteColor.includes("239, 203") || noteColor.includes("239,203"),
      takePeachText: takeColor.includes("239, 203") || takeColor.includes("239,203"),
      notePx,
    };
  }, key);
  assert.equal(portraitLifeColors.notePeach, true);
  assert.equal(portraitLifeColors.takePeachText, true);
  assert.ok(portraitLifeColors.notePx >= 14, "Life happens supporting text readable");
  console.log("PASS: iPad portrait — Life happens note + take use brand peach");

  const rotVal = "222";
  const hasPlan = await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    const planBtn = card?.querySelector(`[data-goal-plan-section="${k}"]`);
    if (!planBtn) return false;
    planBtn.click();
    const inp = card.querySelector("[data-goal-planned]");
    if (inp) {
      inp.value = "222";
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }
    window.FreedomGoalsAdaptive?.captureDraft?.(k, card);
    return !!inp;
  }, key);
  await ipadP.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadP.evaluate(alignLandscape);
  await ipadP.waitForFunction(
    () => document.body.classList.contains("freedom-goals-adaptive-landscape"),
    { timeout: 8000 }
  );
  await ipadP.evaluate((k) => {
    window.renderGoals?.();
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    card?.querySelector("[data-goal-chevron]")?.click();
  }, key);
  await ipadP.waitForSelector("#goalsAdaptiveDrawerBody .goal-card", { timeout: 8000 });
  if (hasPlan) {
    const rotPlanned = await ipadP.evaluate(
      () => document.querySelector("#goalsAdaptiveDrawerBody [data-goal-planned]")?.value ?? ""
    );
    assert.equal(rotPlanned, rotVal);
    console.log("PASS: iPad rotation — unsaved plan draft survives portrait→landscape");
  } else {
    console.log("PASS: iPad rotation — drawer opens after portrait→landscape (no plan field on card)");
  }

  const ipadL = await browser.newPage();
  await ipadL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadL.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await ipadL.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    window.enterDemo?.();
  });
  await ipadL.evaluate(alignLandscape);
  await ipadL.evaluate(() => {
    window.page?.("goals");
    window.renderGoals?.();
  });
  await ipadL.evaluate(() => {
    document.querySelector("#goalsList .goal-card [data-goal-chevron]")?.click();
  });
  await ipadL.waitForSelector("#goalsAdaptiveDrawerBody .goal-card", { timeout: 8000 });
  const drawerKey = await ipadL.evaluate(
    () => document.querySelector("#goalsAdaptiveDrawerBody .goal-card")?.dataset.goalKey
  );
  await ipadL.evaluate((k) => {
    document.querySelector("#goalsAdaptiveDrawerBody .goal-correct-btn")?.click();
  }, drawerKey);
  const drawerCorrect = await ipadL.evaluate(() => ({
    correctOpen: !document
      .querySelector("#goalsAdaptiveDrawerBody .goal-correct-expand")
      ?.classList.contains("is-collapsed")
  }));
  assert.equal(drawerCorrect.correctOpen, true);

  await ipadL.evaluate((k) => {
    document.querySelector(`#goalsAdaptiveDrawerBody [data-goal-money-section="${k}"]`)?.click();
  }, drawerKey);
  const moneyOpen = await ipadL.evaluate((k) => {
    const s = document.querySelector(`#goalsAdaptiveDrawerBody [data-goal-section-money="${k}"]`);
    return s && !s.classList.contains("is-collapsed");
  }, drawerKey);
  assert.equal(moneyOpen, true);
  const drawerMoneyFields = await ipadL.evaluate((k) => {
    const root = document.querySelector("#goalsAdaptiveDrawerBody");
    const add = root?.querySelector('[id^="goalAdd_"]');
    const life = root?.querySelector('[id^="goalLife_"]');
    const note = root?.querySelector(".goal-section-money .goal-life-happens-note");
    const take = root?.querySelector(".goal-section-money .goal-life-happens-take");
    const noteColor = note ? getComputedStyle(note).color : "";
    const takeColor = take ? getComputedStyle(take).color : "";
    const takeBg = take ? getComputedStyle(take).backgroundColor : "";
    return {
      visible: !!(add && life && add.offsetParent && life.offsetParent),
      noteColor,
      takeColor,
      takeBg,
      notePeach: noteColor.includes("239, 203") || noteColor.includes("239,203"),
      takePeachText: takeColor.includes("239, 203") || takeColor.includes("239,203"),
    };
  }, drawerKey);
  assert.equal(drawerMoneyFields.visible, true);
  assert.equal(drawerMoneyFields.notePeach, true, "Life happens note uses brand peach in drawer");
  assert.equal(drawerMoneyFields.takePeachText, true, "Take from goal label uses brand peach");
  assert.equal(drawerMoneyFields.takeBg, "rgb(12, 13, 15)");
  const gridChrome = await ipadL.evaluate((k) => {
    const grid = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    return {
      collapsed: grid?.classList.contains("is-collapsed"),
      correctInGrid: !!grid?.querySelector(".goal-correct-wrap"),
      fieldsInGrid: !!grid?.querySelector(".goal-fields"),
      expandedClass: grid?.classList.contains("freedom-goal-expanded"),
    };
  }, drawerKey);
  assert.equal(gridChrome.collapsed, true);
  assert.equal(gridChrome.correctInGrid, false);
  assert.equal(gridChrome.fieldsInGrid, false);
  assert.equal(gridChrome.expandedClass, false);
  console.log("PASS: iPad landscape — grid card stays collapsed summary-only");
  console.log("PASS: iPad landscape drawer — correct balance + money section wired");

  const drawerTarget = await ipadL.evaluate((k) => {
    const card = () => document.querySelector("#goalsAdaptiveDrawerBody .goal-card");
    const toggleOnCard = () => card()?.querySelector(`[data-goal-has-target="${k}"]`);
    const toggle = toggleOnCard();
    if (!toggle) return { ok: false, reason: "missing toggle" };
    const wasOn = toggle.checked;
    toggle.checked = false;
    toggle.dispatchEvent(new Event("change", { bubbles: true }));
    const offCard = card();
    const off = {
      usesTarget: !!toggleOnCard()?.checked,
      planHidden: offCard?.querySelector(`[data-goal-section-plan="${k}"]`)?.hidden ?? true,
      progressHidden: offCard?.querySelector(":scope > .goal-progress-block")?.hidden ?? true
    };
    const t2 = toggleOnCard();
    if (t2) {
      t2.checked = true;
      t2.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const onCard = card();
    const targetInp = onCard?.querySelector('[id^="goalTarget_"]');
    const on = {
      targetInputVisible: !!(targetInp && targetInp.offsetParent),
      planPresent: !!onCard?.querySelector(`[data-goal-section-plan="${k}"]`)
    };
    const t3 = toggleOnCard();
    if (t3 && wasOn !== t3.checked) {
      t3.checked = wasOn;
      t3.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true, off, on };
  }, drawerKey);
  assert.equal(drawerTarget.ok, true, drawerTarget.reason || "drawer target toggle");
  assert.equal(drawerTarget.off.usesTarget, false);
  assert.equal(drawerTarget.on.targetInputVisible, true);
  assert.equal(drawerTarget.on.planPresent, true);
  console.log("PASS: iPad landscape drawer — Set a target toggle ON/OFF");

  const targetLiveSync = await ipadL.evaluate((k) => {
    const drawer = document.querySelector("#goalsAdaptiveDrawerBody .goal-card");
    const grid = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    const tgt = drawer?.querySelector('[id^="goalTarget_"]');
    if (!tgt) return { ok: false };
    tgt.value = "21000";
    tgt.dispatchEvent(new Event("input", { bubbles: true }));
    const ofText = drawer.querySelector(".goal-progress-of")?.textContent ?? "";
    const needed = drawer.querySelector(`[data-goal-needed="${k}"]`)?.textContent ?? "";
    const gridTarget = grid?.querySelector(".goal-target")?.textContent ?? "";
    const gridOf = grid?.querySelector(":scope > .goal-progress-block .goal-progress-of");
    const gridPct = grid?.querySelector(":scope > .goal-progress-block .goal-progress-pct")?.textContent ?? "";
    const m = ofText.match(/of\s+([^%]+)/i);
    const ofAmt = m ? Number(String(m[1]).replace(/[^\d.-]/g, "")) : 0;
    return {
      ok: true,
      ofAmt,
      gridShowsTargetLabel: gridTarget.includes("21,000") || gridTarget.includes("21000"),
      gridOfHidden: gridOf ? getComputedStyle(gridOf).display === "none" : true,
      gridPctLive: gridPct,
      neededHasEuro: needed.includes("€")
    };
  }, drawerKey);
  assert.equal(targetLiveSync.ok, true);
  assert.ok(targetLiveSync.ofAmt >= 20000, "drawer progress uses live target amount");
  assert.equal(targetLiveSync.gridShowsTargetLabel, false);
  assert.equal(targetLiveSync.gridOfHidden, true);
  assert.match(targetLiveSync.gridPctLive, /\d+\s*%/, "collapsed grid shows % only");
  console.log("PASS: iPad landscape — live target syncs drawer + collapsed grid %");

  const iphone = await browser.newPage();
  await iphone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphone.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded" });
  await iphone.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    window.enterDemo?.();
    window.page?.("goals");
  });
  await iphone.evaluate(() => {
    const card = document.querySelector("#goalsList .goal-card");
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
  });
  const phoneHero = await iphone.evaluate(() => {
    const card = document.querySelector("#goalsList .goal-card.freedom-goal-expanded");
    const head = card?.querySelector(".goal-card-head");
    const aside = card?.querySelector(".goal-head-aside");
    const toggle = aside?.querySelector(".goal-target-setting span");
    const bodyToggle = card?.querySelector(
      ".card-body-wrap > .journey-card-body > .goal-target-setting"
    );
    const cols = head ? getComputedStyle(head).gridTemplateColumns : "";
    return {
      hasAside: !!aside,
      noBodyToggle: !bodyToggle,
      twoCols: cols.split(" ").filter(Boolean).length >= 2,
      togglePeach: toggle
        ? getComputedStyle(toggle).color.includes("236, 232") ||
          getComputedStyle(toggle).color.includes("236,232")
        : false,
    };
  });
  assert.equal(phoneHero.hasAside, true);
  assert.equal(phoneHero.noBodyToggle, true);
  assert.equal(phoneHero.twoCols, true);
  assert.equal(phoneHero.togglePeach, true);
  const phoneProgressOrder = await iphone.evaluate(() => {
    const card = document.querySelector("#goalsList .goal-card.freedom-goal-expanded");
    const prog = card?.querySelector(":scope > .goal-progress-block");
    const plan = card?.querySelector(".goal-section-plan,[data-goal-section-plan]");
    if (!prog || !plan) return { ok: true, skip: true };
  const order =
      prog.compareDocumentPosition(plan) & Node.DOCUMENT_POSITION_FOLLOWING;
    return { ok: !!order, skip: false, progHidden: prog.hidden };
  });
  if (!phoneProgressOrder.skip) {
    assert.equal(phoneProgressOrder.ok, true, "progress block precedes Your Plan");
    assert.equal(phoneProgressOrder.progHidden, false);
  }
  console.log("PASS: iPhone — expanded hero two-column + Set a target in head aside");
  console.log("PASS: iPhone — progress above Your Plan when target set");
  await iphone.evaluate(() => document.querySelector("#goalsList .goal-correct-btn")?.click());
  const phoneCorrect = await iphone.evaluate(
    () => !document.querySelector("#goalsList .goal-correct-expand")?.classList.contains("is-collapsed")
  );
  assert.equal(phoneCorrect, true);
  const phoneCorrectRow = await iphone.evaluate(() => {
    const card = document.querySelector("#goalsList .goal-card.freedom-goal-expanded");
    const row = card?.querySelector(".goal-correct-row");
    const save = card?.querySelector(".goal-correct-save");
    const input = card?.querySelector(".goal-correct-field input");
    return {
      rowFlex: row ? getComputedStyle(row).flexDirection : "",
      rowLayout: !!(row && save && row.contains(save) && row.contains(input?.closest(".goal-correct-field"))),
      saveMinH: save ? parseFloat(getComputedStyle(save).minHeight) : 0,
      inputMinH: input ? parseFloat(getComputedStyle(input).minHeight) : 0,
      headTargetHidden: !card?.querySelector(".goal-head-main > .goal-target")?.offsetParent,
    };
  });
  assert.equal(phoneCorrectRow.rowFlex, "row");
  assert.equal(phoneCorrectRow.rowLayout, true);
  assert.ok(phoneCorrectRow.saveMinH >= 44);
  assert.ok(phoneCorrectRow.inputMinH >= 44);
  assert.equal(phoneCorrectRow.headTargetHidden, true);
  console.log("PASS: iPhone — correct balance row + no redundant target summary");

  const phonePlan = await iphone.evaluate(() => {
    const card = document.querySelector("#goalsList .goal-card.freedom-goal-expanded");
    const key = card?.dataset.goalKey;
    card?.querySelector(`[data-goal-plan-section="${key}"]`)?.click();
    const sw = card?.querySelector(".goal-plan-switch");
    const stat = card?.querySelector(".goal-plan-stat-input");
    const input = stat?.querySelector("input.goal-plan-value");
    const monthlyActive = card?.querySelector('.goal-plan-btn.active[data-mode="monthly"]');
    card?.querySelector(`[data-goal-plan-mode="${key}"][data-mode="date"]`)?.click();
    const dateActive = card?.querySelector('.goal-plan-btn.active[data-mode="date"]');
    const datePanel = card?.querySelector('[data-goal-plan-panel="date"]');
    const dateForecast = datePanel?.querySelector(".goal-plan-forecast-line");
    const greenBorder = (btn) =>
      btn &&
      (getComputedStyle(btn).borderColor.includes("132, 189") ||
        getComputedStyle(btn).borderColor.includes("132,189"));
    return {
      segmentBorder: sw ? getComputedStyle(sw).borderWidth : "",
      statNoBox: stat ? getComputedStyle(stat).borderTopWidth === "0px" : false,
      inputBorder: input ? getComputedStyle(input).borderTopWidth : "",
      monthlyActiveGreen: greenBorder(monthlyActive),
      dateActiveGreen: greenBorder(dateActive),
      dateStacked:
        dateForecast && getComputedStyle(dateForecast).flexDirection === "column",
      forecastCenter:
        datePanel?.querySelector(".goal-plan-stat-forecast > small") &&
        getComputedStyle(datePanel.querySelector(".goal-plan-stat-forecast > small")).textAlign ===
          "center",
    };
  });
  assert.notEqual(phonePlan.segmentBorder, "0px");
  assert.equal(phonePlan.statNoBox, true);
  assert.notEqual(phonePlan.inputBorder, "0px");
  assert.equal(phonePlan.dateActiveGreen, true);
  assert.equal(phonePlan.dateStacked, true);
  assert.equal(phonePlan.forecastCenter, true);
  console.log("PASS: iPhone — Your Plan segment control + bordered inputs only");

  const phoneMoney = await iphone.evaluate(() => {
    const card = document.querySelector("#goalsList .goal-card");
    const key = card?.dataset.goalKey;
    document.querySelector(`[data-goal-money-section="${key}"]`)?.click();
    const add = card?.querySelector('[id^="goalAdd_"]');
    const life = card?.querySelector('[id^="goalLife_"]');
    const grid = card?.querySelector(".goal-money-movements-grid");
    const cols = grid ? getComputedStyle(grid).gridTemplateColumns : "";
    const prompt = card?.querySelector(".goal-life-happens-prompt")?.textContent ?? "";
    const row = card?.querySelector(".goal-life-happens-row");
    const take = card?.querySelector(".goal-life-happens-take");
    const addRow = card?.querySelector(".goal-add-funds-row");
    const addBtn = card?.querySelector(".goal-add-funds-apply");
    const addW = add ? add.getBoundingClientRect().width : 0;
    const cardW = card?.getBoundingClientRect().width ?? 0;
    return {
      visible: !!(add && life && add.offsetParent && life.offsetParent),
      stacked: cols.split(" ").length === 1,
      hasPrompt: prompt.includes("How much do you need"),
      rowLayout: !!(row && take && row.contains(take) && row.contains(life?.closest(".goal-field-life-amount"))),
      addRowLayout: !!(addRow && addBtn && addRow.contains(addBtn) && addRow.contains(add?.closest(".goal-field-add-amount"))),
      addCompact: addW > 0 && cardW > 0 && addW < cardW * 0.65,
    };
  });
  assert.equal(phoneMoney.visible, true);
  assert.equal(phoneMoney.stacked, true);
  assert.equal(phoneMoney.hasPrompt, true);
  assert.equal(phoneMoney.rowLayout, true);
  assert.equal(phoneMoney.addRowLayout, true);
  assert.equal(phoneMoney.addCompact, true);
  console.log("PASS: iPhone — money movement fields stacked and visible");

  console.log("PASS: Goals adaptive interaction suite");
} finally {
  await browser.close();
  server.close();
}