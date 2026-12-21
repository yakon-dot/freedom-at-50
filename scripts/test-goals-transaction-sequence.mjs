/**
 * Mandatory Goals transaction sequence — isolated custom goal, portrait + landscape + iPhone.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

function alignScreen(page, land) {
  return page.evaluate((isLand) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    try {
      Object.defineProperty(window.screen, "width", { configurable: true, get: () => (isLand ? w : h) });
      Object.defineProperty(window.screen, "height", { configurable: true, get: () => (isLand ? h : w) });
      if (window.screen.orientation) {
        Object.defineProperty(window.screen.orientation, "type", {
          configurable: true,
          get: () => (isLand ? "landscape-primary" : "portrait-primary")
        });
      }
    } catch (_) {}
    window.FreedomViewportLayout?.sync?.();
    window.FreedomGoalsAdaptive?.sync?.();
  }, land);
}

function parseEuro(text) {
  return Math.round((Number(String(text).replace(/[^\d.-]/g, "")) || 0) * 100) / 100;
}

async function readBal(page, key) {
  return page.evaluate((k) => {
    const root =
      document.querySelector(`#goalsAdaptiveDrawerBody .goal-card[data-goal-key="${k}"]`) ||
      document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    return Math.round(
      (Number(String(root?.querySelector(".goal-amount")?.textContent ?? "").replace(/[^\d.-]/g, "")) || 0) * 100
    ) / 100;
  }, key);
}

async function readPct(page, key) {
  return page.evaluate((k) => {
    const root =
      document.querySelector(`#goalsAdaptiveDrawerBody .goal-card[data-goal-key="${k}"]`) ||
      document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    return Number(String(root?.querySelector(".goal-progress-pct")?.textContent ?? "0").replace(/[^\d.-]/g, "")) || 0;
  }, key);
}

async function ensureOpen(page, key, landscape) {
  if (landscape) {
    const open = await page.evaluate((k) => {
      if (document.querySelector("#goalsAdaptiveDrawerBody .goal-card")) return true;
      document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"] [data-goal-chevron]`)?.click();
      return false;
    }, key);
    if (!open) await page.waitForSelector("#goalsAdaptiveDrawerBody .goal-card", { timeout: 10000 });
  } else {
    await page.evaluate((k) => {
      const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
      if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    }, key);
    await page.waitForFunction(
      (k) => !document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`)?.classList.contains("is-collapsed"),
      { timeout: 8000 },
      key
    );
  }
}

async function waitBal(page, key, exp) {
  await page.waitForFunction(
    (k, target) => {
      const root =
        document.querySelector(`#goalsAdaptiveDrawerBody .goal-card[data-goal-key="${k}"]`) ||
        document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
      const n =
        Math.round(
          (Number(String(root?.querySelector(".goal-amount")?.textContent ?? "").replace(/[^\d.-]/g, "")) || 0) * 100
        ) / 100;
      return n === target;
    },
    { timeout: 15000 },
    key,
    exp
  );
}

function rootSel(inDrawer) {
  return inDrawer ? "#goalsAdaptiveDrawerBody" : "#goalsList";
}

async function clickMainSave(page, key, landscape) {
  const clicked = await page.evaluate((k, inDrawer) => {
    const btn = inDrawer
      ? document.querySelector(`#goalsAdaptiveDrawerFooter [data-save-goal="${k}"]`) ||
        document.querySelector(`#goalsAdaptiveDrawerBody [data-save-goal="${k}"]`)
      : document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"] [data-save-goal="${k}"]`);
    if (!btn) return { ok: false, reason: "missing" };
    if (btn.disabled) return { ok: false, reason: "disabled" };
    btn.scrollIntoView({ block: "center", inline: "nearest" });
    btn.click();
    return { ok: true };
  }, key, landscape);
  assert.ok(clicked.ok, `main Save click failed: ${clicked.reason || "unknown"}`);
  await page.waitForFunction(
    (k) => {
      const fb = window.freedomSaveFeedback;
      if (!fb?.busy || !fb?.key) return true;
      return !fb.busy(fb.key("goal", k));
    },
    { timeout: 12000 },
    key
  );
}

async function setCorrectAmount(page, key, landscape, amount) {
  await page.evaluate(
    (k, inDrawer, val, sel) => {
      const card = document.querySelector(`${sel} .goal-card[data-goal-key="${k}"]`);
      const panel = card?.querySelector(".goal-correct-expand");
      if (panel?.classList.contains("is-collapsed")) card?.querySelector(".goal-correct-btn")?.click();
      const inp = card?.querySelector('[id^="goalCorrect_"]');
      if (inp) inp.value = String(val);
    },
    key,
    landscape,
    amount,
    rootSel(landscape)
  );
}

async function runSequence(page, key, landscape, goalName = "QA Tx Goal") {
  const label = landscape ? "landscape" : "portrait";
  await ensureOpen(page, key, landscape);

  /* A — Save correction €7,500 */
  await setCorrectAmount(page, key, landscape, 7500);
  await page.evaluate(
    (k, sel) => {
      const card = document.querySelector(`${sel} .goal-card[data-goal-key="${k}"]`);
      card?.querySelector(`[data-correct-balance-save="${k}"]`)?.click();
    },
    key,
    rootSel(landscape)
  );
  await waitBal(page, key, 7500);
  assert.equal(await readBal(page, key), 7500, `${label} A Save correction`);

  /* B — main Save commits €8,200 correction */
  await setCorrectAmount(page, key, landscape, 8200);
  await clickMainSave(page, key, landscape);
  await waitBal(page, key, 8200);
  assert.equal(await readBal(page, key), 8200, `${label} B main Save correction`);
  assert.equal(await readPct(page, key), Math.round((8200 / 15000) * 100), `${label} pct after B`);

  await page.waitForFunction(
    (k) => {
      const fb = window.freedomSaveFeedback;
      if (!fb?.busy || !fb?.key) return true;
      return !fb.busy(fb.key("goal", k));
    },
    { timeout: 8000 },
    key
  );
  await ensureOpen(page, key, landscape);

  /* C — Add funds €300 (immediate Add to goal) */
  await page.evaluate((k, sel) => {
    const card = document.querySelector(`${sel} .goal-card[data-goal-key="${k}"]`);
    if (card?.querySelector(`[data-goal-section-money="${k}"]`)?.classList.contains("is-collapsed")) {
      card.querySelector(`[data-goal-money-section="${k}"]`)?.click();
    }
    const add = card?.querySelector('[id^="goalAdd_"]');
    if (add) add.value = "300";
    card?.querySelector(`[data-goal-add-funds="${k}"]`)?.click();
  }, key, rootSel(landscape));
  await waitBal(page, key, 8500);
  assert.equal(await readBal(page, key), 8500, `${label} C Add funds`);

  /* D — Life happens €200 */
  await page.evaluate((k, sel) => {
    const card = document.querySelector(`${sel} .goal-card[data-goal-key="${k}"]`);
    const life = card?.querySelector('[id^="goalLife_"]');
    if (life) life.value = "200";
    card?.querySelector(`[data-life-happens-take="${k}"]`)?.click();
  }, key, rootSel(landscape));
  await waitBal(page, key, 8300);
  assert.equal(await readBal(page, key), 8300, `${label} D Life happens`);

  /* E — empty Save must not duplicate */
  await clickMainSave(page, key, landscape);
  await waitBal(page, key, 8300);
  assert.equal(await readBal(page, key), 8300, `${label} E no duplicate tx`);

  /* F — persistence after reload (demo session) */
  const sessBal = await page.evaluate((goalName) => {
    try {
      const raw = sessionStorage.getItem("freedom50-demo-session-v1");
      if (!raw) return null;
      const goals = JSON.parse(raw)?.state?.customGoals || [];
      const g = goals.find((x) => String(x.name || "").includes(goalName));
      return g ? Number(g.current) : null;
    } catch {
      return null;
    }
  }, goalName);
  assert.equal(sessBal, 8300, `${label} F demo session stored`);

  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    /* Demo session restores from sessionStorage on boot — do not call enterDemo(). */
    window.page?.("goals");
    window.renderGoals?.();
  });
  await page.waitForFunction(
    (name) =>
      [...document.querySelectorAll("#goalsList .goal-card")].some((c) => {
        const t = c.querySelector(".goal-title")?.textContent || c.querySelector(".goal-title-input")?.value || "";
        return t.includes(name);
      }),
    { timeout: 10000 },
    goalName
  );
  const keyAfter = await page.evaluate(
    (name) =>
      [...document.querySelectorAll("#goalsList .goal-card")].find((c) => {
        const t = c.querySelector(".goal-title")?.textContent || c.querySelector(".goal-title-input")?.value || "";
        return t.includes(name);
      })?.dataset.goalKey || "",
    goalName
  );
  assert.ok(keyAfter, `${label} F goal still present after reload`);
  await ensureOpen(page, keyAfter, landscape);
  assert.equal(await readBal(page, keyAfter), 8300, `${label} F after reload`);

  if (landscape) {
    assert.ok(await page.evaluate(() => !!document.querySelector("#goalsAdaptiveDrawerBody .goal-card")));
  }
}

const browser = await puppeteer.launch({
  executablePath: chrome(),
  headless: true,
  args: ["--no-sandbox"]
});

try {
  const ipad = await browser.newPage();
  await ipad.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipad.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await ipad.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    window.enterDemo?.();
    window.page?.("goals");
    window.renderGoals?.();
    document.getElementById("toggleAddGoal")?.click();
    document.getElementById("newGoalName").value = "QA Tx Goal";
    document.getElementById("newGoalCurrent").value = "8000";
    const hasT = document.getElementById("newGoalHasTarget");
    hasT.checked = true;
    hasT.dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("newGoalTarget").value = "15000";
    document.getElementById("addGoal")?.click();
  });
  await ipad.waitForSelector('#goalsList .goal-card[data-goal-key^="custom:"]', { timeout: 15000 });
  const key = await ipad.evaluate(
    () =>
      [...document.querySelectorAll("#goalsList .goal-card")].find((c) =>
        (c.querySelector(".goal-title")?.textContent || "").includes("QA Tx Goal")
      )?.dataset.goalKey || ""
  );
  assert.ok(key.startsWith("custom:"));

  await alignScreen(ipad, false);

  await ipad.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
  }, key);
  await ipad.waitForFunction(
    (k) => document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`)?.classList.contains("freedom-goal-expanded"),
    { timeout: 8000 },
    key
  );

  const heroColor = await ipad.evaluate((k) => {
    const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
    const title = card?.querySelector(".goal-title-input") || card?.querySelector(".goal-title");
    const amt = card?.querySelector(".goal-amount");
    const c1 = title ? getComputedStyle(title).color : "";
    const c2 = amt ? getComputedStyle(amt).color : "";
    return { title: c1, amount: c2 };
  }, key);
  assert.ok(heroColor.title.includes("191") || heroColor.title.includes("192"), `title #BFC0C0 expected, got ${heroColor.title}`);
  assert.ok(heroColor.amount.includes("191") || heroColor.amount.includes("192"), `amount #BFC0C0 expected, got ${heroColor.amount}`);

  const otherBefore = await ipad.evaluate(() => {
    const t =
      document.querySelector('#goalsList .goal-card[data-goal-key="holidayFund"] .goal-amount')?.textContent ?? "0";
    return Math.round((Number(String(t).replace(/[^\d.-]/g, "")) || 0) * 100) / 100;
  });

  await runSequence(ipad, key, false);
  console.log("PASS: transaction sequence — iPad portrait");

  await ipad.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await alignScreen(ipad, true);
  await ipad.evaluate((k) => {
    window.FreedomViewportLayout?.sync();
    window.syncFreedomGoalsAdaptiveLayout?.();
    window.renderGoals?.();
    document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"] [data-goal-chevron]`)?.click();
  }, key);
  await ipad.waitForSelector("#goalsAdaptiveDrawerBody .goal-card", { timeout: 10000 });
  await new Promise((r) => setTimeout(r, 600));
  await runSequence(ipad, key, true);
  console.log("PASS: transaction sequence — iPad landscape drawer");

  assert.ok(
    await ipad.evaluate(() => !!document.querySelector("#goalsAdaptiveDrawerBody .goal-title-input"))
  );

  const otherAfter = await ipad.evaluate(() => {
    const t =
      document.querySelector('#goalsList .goal-card[data-goal-key="holidayFund"] .goal-amount')?.textContent ?? "0";
    return Math.round((Number(String(t).replace(/[^\d.-]/g, "")) || 0) * 100) / 100;
  });
  assert.equal(otherBefore, otherAfter, "other goals unchanged");

  const phone = await browser.newPage();
  await phone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await phone.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
  await phone.evaluate(() => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    window.enterDemo?.();
    window.page?.("goals");
    window.renderGoals?.();
    document.getElementById("toggleAddGoal")?.click();
    document.getElementById("newGoalName").value = "QA Tx Phone";
    document.getElementById("newGoalCurrent").value = "8000";
    const hasT = document.getElementById("newGoalHasTarget");
    hasT.checked = true;
    hasT.dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("newGoalTarget").value = "15000";
    document.getElementById("addGoal")?.click();
  });
  const phoneKey = await phone.waitForFunction(
    () =>
      [...document.querySelectorAll("#goalsList .goal-card")].find((c) =>
        (c.querySelector(".goal-title")?.textContent || "").includes("QA Tx Phone")
      )?.dataset.goalKey,
    { timeout: 10000 }
  );
  const phoneKeyVal = await phoneKey.jsonValue();

  await runSequence(phone, phoneKeyVal, false, "QA Tx Phone");
  console.log("PASS: transaction sequence — iPhone expanded");

  console.log("PASS: Goals mandatory transaction sequence");
} finally {
  await browser.close();
  server.close();
}