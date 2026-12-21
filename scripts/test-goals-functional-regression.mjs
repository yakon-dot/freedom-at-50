/**
 * Goals functional gaps — reorder, no-target, archive/restore/delete, month plan,
 * monthly summary, completed+target, cold-start persistence.
 * See docs/GOALS-FUNCTIONAL-REGRESSION.md.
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
    ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/local/bin/google-chrome"].find((p) =>
      fs.existsSync(p)
    );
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
const baseUrl = `http://127.0.0.1:${port}/index.html`;

function baseState(extra = {}) {
  return {
    loans: [],
    customGoals: [],
    pensions: [],
    notes: [],
    victories: [],
    archivedGoals: [],
    archivedJourneys: [],
    archivedPensions: [],
    hiddenBuiltInGoals: { houseFund: true, holidayFund: true, personalSavings: true },
    deletedBuiltInGoals: { houseFund: false, holidayFund: false, personalSavings: false },
    houseFund: 0,
    holidayFund: 0,
    personalSavings: 0,
    ...extra
  };
}

function customGoal(overrides = {}) {
  return {
    name: "Goal",
    current: 1000,
    startingBalance: 1000,
    hasTarget: true,
    target: 5000,
    plannedMonthly: 100,
    planMode: "monthly",
    goalDate: null,
    lifetimeAdded: 0,
    lifeHappensTotal: 0,
    completionExperienced: false,
    milestoneExperienced: false,
    ...overrides
  };
}

async function seed(page, state, key = "freedom50-gfr-seeded") {
  const raw = JSON.stringify(state);
  await page.evaluateOnNewDocument(
    (payload, sk) => {
      if (sessionStorage.getItem(sk) === "1") return;
      sessionStorage.setItem(sk, "1");
      localStorage.setItem("freedom50-welcome-complete-v1", "1");
      localStorage.setItem("freedom50-look-around-complete-v1", "1");
      localStorage.setItem("freedom50-first-time-complete-v1", "1");
      localStorage.setItem("freedom50-companion-id-v1", "kevin");
      localStorage.removeItem("freedom50-companion-pending-v1");
      localStorage.setItem("freedom50-mobile-v1", payload);
    },
    raw,
    key
  );
}

async function waitHome(page) {
  await page.waitForFunction(() => typeof window.page === "function", { timeout: 20000 });
  await page.waitForFunction(() => document.body.classList.contains("home183"), { timeout: 30000 });
  await page.evaluate(() => document.getElementById("freedomSplash")?.remove());
}

async function openGoals(page) {
  await page.evaluate(() => {
    document.body.classList.remove("home183");
    window.hideHome?.();
    window.page("goals");
    window.renderGoals?.();
  });
  await page.waitForSelector("#goals.page.active", { timeout: 15000 });
}

async function openArchive(page) {
  await page.evaluate(() => {
    document.body.classList.remove("home183");
    window.hideHome?.();
    window.page("archive");
  });
  await page.waitForSelector("#archive.page.active #archiveSections", { timeout: 15000 });
}

async function alignIpadPortrait(page) {
  await page.evaluate(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    try {
      Object.defineProperty(window.screen, "width", { configurable: true, get: () => h });
      Object.defineProperty(window.screen, "height", { configurable: true, get: () => w });
      if (window.screen.orientation) {
        Object.defineProperty(window.screen.orientation, "type", {
          configurable: true,
          get: () => "portrait-primary"
        });
      }
    } catch (_) {}
    window.FreedomViewportLayout?.sync?.();
    window.FreedomGoalsAdaptive?.sync?.();
    window.renderGoals?.();
  });
}

async function goalReorderPointer(page, fromIdx, toIdx, listSel = "#goalsList") {
  await page.evaluate(
    async ({ from, to, sel }) => {
      const card = document.querySelector(`${sel} .goal-card[data-goal-index="${from}"]`);
      const target = document.querySelector(`${sel} .goal-card[data-goal-index="${to}"]`);
      if (!card || !target) throw new Error(`reorder cards missing ${from}->${to}`);
      const r = card.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y1 = r.top + 12;
      const y2 = tr.top + tr.height / 2;
      const pid = 88;
      card.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y1,
          pointerId: pid,
          isPrimary: true
        })
      );
      await new Promise((res) => setTimeout(res, 520));
      document.dispatchEvent(
        new PointerEvent("pointermove", {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y2,
          pointerId: pid,
          isPrimary: true
        })
      );
      document.dispatchEvent(
        new PointerEvent("pointerup", {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y2,
          pointerId: pid,
          isPrimary: true
        })
      );
    },
    { from: fromIdx, to: toIdx, sel: listSel }
  );
}

async function readCustomNames(page) {
  return page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem("freedom50-mobile-v1"));
    return (st.customGoals || []).map((g) => g.name);
  });
}

async function clickConfirmDelete(page) {
  await page.waitForSelector("#freedomConfirmRemovalDelete:not([hidden])", { timeout: 5000 });
  await page.click("#freedomConfirmRemovalDelete");
  await page.waitForFunction(
    () => document.getElementById("freedomConfirmRemovalOverlay")?.hidden !== false,
    { timeout: 8000 }
  );
}

const browser = await puppeteer.launch({
  executablePath: chrome(),
  headless: true,
  args: ["--no-sandbox"]
});

try {
  /* —— Reorder iPhone —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(() => {
      window.confirm = () => true;
    });
    await seed(
      page,
      baseState({
        customGoals: [
          customGoal({ name: "GFR Alpha" }),
          customGoal({ name: "GFR Beta", current: 500, plannedMonthly: 50 })
        ],
        goalOrder: ["custom:0", "custom:1"]
      }),
      "gfr-reorder-phone"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    await goalReorderPointer(page, 0, 1);
    await page.waitForFunction(
      () => {
        const names = JSON.parse(localStorage.getItem("freedom50-mobile-v1")).customGoals.map((g) => g.name);
        return names[0] === "GFR Beta" && names[1] === "GFR Alpha";
      },
      { timeout: 8000 }
    );
    console.log("PASS: iPhone — long-press reorder updates custom goal order");
    await page.close();
  }

  /* —— Reorder iPad portrait —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await seed(
      page,
      baseState({
        customGoals: [customGoal({ name: "GFR Pad A" }), customGoal({ name: "GFR Pad B" })],
        goalOrder: ["custom:0", "custom:1"]
      }),
      "gfr-reorder-ipad"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    await alignIpadPortrait(page);
    await goalReorderPointer(page, 0, 1);
    const names = await readCustomNames(page);
    assert.deepEqual(names, ["GFR Pad B", "GFR Pad A"]);
    console.log("PASS: iPad portrait — long-press reorder updates custom goal order");
    await page.close();
  }

  /* —— No target —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await seed(
      page,
      baseState({
        customGoals: [
          customGoal({
            name: "GFR No Target",
            hasTarget: false,
            target: 0,
            plannedMonthly: 0
          })
        ]
      }),
      "gfr-notarget"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    });
    const ui = await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      const progress = card?.querySelector(".goal-progress-block");
      const planSection = card?.querySelector('[data-goal-plan-section="custom:0"]')?.closest(".goal-section");
      const toggle = card?.querySelector('[data-goal-has-target="custom:0"]');
      return {
        progressHidden: progress ? progress.hidden : true,
        hasToggle: !!toggle,
        toggleOff: toggle ? !toggle.checked : false
      };
    });
    assert.equal(ui.toggleOff, true);
    assert.equal(ui.progressHidden, true);
    await page.evaluate(() => {
      const t = document.querySelector('[data-goal-has-target="custom:0"]');
      if (t) {
        t.checked = true;
        t.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await page.waitForFunction(
      () => !document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"] .goal-progress-block')?.hidden,
      { timeout: 5000 }
    );
    console.log("PASS: no-target goal hides progress; toggle on shows progress");
    await page.close();
  }

  /* —— Custom archive, restore, delete —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.evaluateOnNewDocument(() => {
      window.confirm = () => true;
    });
    await seed(
      page,
      baseState({
        customGoals: [customGoal({ name: "GFR Archive Me" })]
      }),
      "gfr-archive"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    await alignIpadPortrait(page);
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    });
    await page.click('[data-archive-goal="0"]');
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).customGoals.length === 0,
      { timeout: 8000 }
    );
    const archived = await page.evaluate(() => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).archivedGoals);
    assert.equal(archived.length, 1);
    assert.equal(archived[0].name, "GFR Archive Me");
    await openArchive(page);
    const archivedNames = await page.evaluate(() => {
      const section = [...document.querySelectorAll("#archiveSections .archive-section")].find(
        (el) => (el.querySelector(".archive-section-label")?.textContent || "").trim() === "Archived"
      );
      return [...(section?.querySelectorAll(".archive-row-name") || [])].map((el) => el.textContent.trim());
    });
    assert.ok(archivedNames.includes("GFR Archive Me"));
    await page.click('[data-restore-goal="0"]');
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).customGoals.length === 1,
      { timeout: 8000 }
    );
    await openGoals(page);
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    });
    await page.click('[data-delete-goal="0"]');
    await clickConfirmDelete(page);
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).customGoals.length === 0,
      { timeout: 8000 }
    );
    console.log("PASS: custom goal archive → restore → delete");
    await page.close();
  }

  /* —— Goal date (month input) + Save —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await seed(
      page,
      baseState({
        customGoals: [
          customGoal({
            name: "GFR Date Plan",
            current: 1000,
            target: 10000,
            plannedMonthly: 0,
            planMode: "date",
            goalDate: null
          })
        ]
      }),
      "gfr-month"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    await alignIpadPortrait(page);
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    });
    await page.waitForSelector(
      '#goalsList .goal-card[data-goal-key="custom:0"].freedom-goal-expanded',
      { timeout: 8000 }
    );
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      const section = card?.querySelector('[data-goal-plan-section="custom:0"]')?.closest(".goal-section");
      if (section?.classList.contains("is-collapsed")) {
        card.querySelector('[data-goal-plan-section="custom:0"]')?.click();
      }
      card?.querySelector('[data-goal-plan-mode="custom:0"][data-mode="date"]')?.click();
      const inp = card?.querySelector('[data-goal-date="custom:0"]');
      if (!inp) throw new Error("month input missing");
      inp.value = "2028-06";
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      const save = card?.querySelector('[data-save-goal="custom:0"]');
      save?.scrollIntoView({ block: "center" });
      save?.click();
    });
    await page.waitForFunction(
      () => {
        const g = JSON.parse(localStorage.getItem("freedom50-mobile-v1")).customGoals[0];
        return g && g.goalDate === "2028-06" && g.planMode === "date";
      },
      { timeout: 10000 }
    );
    const estimate = await page.evaluate(() => {
      return document
        .querySelector('#goalsList .goal-card[data-goal-key="custom:0"] [data-goal-needed="custom:0"]')
        ?.textContent?.trim();
    });
    assert.ok(estimate && !/not set/i.test(estimate), `expected monthly estimate, got ${estimate}`);
    console.log("PASS: goal-date month value commits on Save (native showPicker not exercised in Chromium)");
    await page.close();
  }

  /* —— Monthly summary —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await seed(
      page,
      baseState({
        customGoals: [
          customGoal({ name: "Sum A", plannedMonthly: 120, planMode: "monthly" }),
          customGoal({ name: "Sum B", plannedMonthly: 80, planMode: "monthly", current: 2000, target: 8000 })
        ]
      }),
      "gfr-summary"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    const summary = await page.evaluate(() => document.getElementById("goalsMonthlyAmount")?.textContent?.trim());
    assert.equal(summary, "€200/month");
    console.log("PASS: goals monthly summary totals planned contributions");
    await page.close();
  }

  /* —— Completed goal + target increase —— */
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
    await seed(
      page,
      baseState({
        customGoals: [
          customGoal({
            name: "GFR Complete",
            current: 5000,
            target: 5000,
            completionExperienced: true,
            plannedMonthly: 0
          })
        ]
      }),
      "gfr-complete"
    );
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    await openGoals(page);
    await alignIpadPortrait(page);
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
    });
    let pct = await page.evaluate(
      () =>
        Number(
          document
            .querySelector('#goalsList .goal-card[data-goal-key="custom:0"] .goal-progress-pct')
            ?.textContent?.replace(/[^\d]/g, "") || 0
        )
    );
    assert.equal(pct, 100);
    await page.waitForSelector(
      '#goalsList .goal-card[data-goal-key="custom:0"].freedom-goal-expanded',
      { timeout: 8000 }
    );
    await page.evaluate(() => {
      const card = document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"]');
      const inp = card?.querySelector("#goalTarget_custom_0");
      if (!inp) throw new Error("target input missing");
      inp.value = "8000";
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      const save = card?.querySelector('[data-save-goal="custom:0"]');
      save?.scrollIntoView({ block: "center" });
      save?.click();
    });
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).customGoals[0].target === 8000,
      { timeout: 10000 }
    );
    pct = await page.evaluate(
      () =>
        Number(
          document
            .querySelector('#goalsList .goal-card[data-goal-key="custom:0"] .goal-progress-pct')
            ?.textContent?.replace(/[^\d]/g, "") || 0
        )
    );
    assert.ok(pct < 100 && pct >= 60, `expected ~62% after target raise, got ${pct}`);
    console.log("PASS: completed goal — raising target updates progress after Save");
    await page.close();
  }

  /* —— Cold start (new browser context, same localStorage) —— */
  {
    const payload = baseState({
      customGoals: [customGoal({ name: "GFR Persist", current: 4242, plannedMonthly: 42 })]
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await seed(page, payload, "gfr-cold-a");
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page);
    const stored = await page.evaluate(() => localStorage.getItem("freedom50-mobile-v1"));
    await page.close();

    const page2 = await browser.newPage();
    await page2.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page2.evaluateOnNewDocument((raw) => {
      localStorage.setItem("freedom50-welcome-complete-v1", "1");
      localStorage.setItem("freedom50-look-around-complete-v1", "1");
      localStorage.setItem("freedom50-first-time-complete-v1", "1");
      localStorage.setItem("freedom50-companion-id-v1", "kevin");
      localStorage.setItem("freedom50-mobile-v1", raw);
    }, stored);
    await page2.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await waitHome(page2);
    await openGoals(page2);
    const bal = await page2.evaluate(() => {
      const t =
        document.querySelector('#goalsList .goal-card[data-goal-key="custom:0"] .goal-amount')?.textContent ?? "";
      return Math.round((Number(String(t).replace(/[^\d.-]/g, "")) || 0) * 100) / 100;
    });
    assert.equal(bal, 4242);
    console.log("PASS: goals persist after cold browser start (localStorage bootstrap)");
    await page2.close();
  }

  console.log("PASS: Goals functional regression suite");
} finally {
  await browser.close();
  server.close();
}