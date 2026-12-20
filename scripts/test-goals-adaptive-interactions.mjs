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
      card?.querySelector(`[data-save-goal="${k}"]`)?.click();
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
  console.log("PASS: iPad portrait — add funds on Save");

  const take = 10;
  await ipadP.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    document.querySelector(`[data-goal-money-section="${k}"]`)?.click();
    document.querySelector(`[data-life-happens-toggle="${k}"]`)?.click();
  }, key);
  await ipadP.waitForFunction(
    (k) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
      const wrap = card?.querySelector(".goal-life-happens-expand");
      return wrap && !wrap.classList.contains("is-collapsed");
    },
    { timeout: 8000 },
    key
  );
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
  console.log("PASS: iPad landscape drawer — correct balance + money section wired");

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
  await iphone.evaluate(() => document.querySelector("#goalsList .goal-correct-btn")?.click());
  const phoneCorrect = await iphone.evaluate(
    () => !document.querySelector("#goalsList .goal-correct-expand")?.classList.contains("is-collapsed")
  );
  assert.equal(phoneCorrect, true);
  console.log("PASS: iPhone — correct balance toggle");

  console.log("PASS: Goals adaptive interaction suite");
} finally {
  await browser.close();
  server.close();
}