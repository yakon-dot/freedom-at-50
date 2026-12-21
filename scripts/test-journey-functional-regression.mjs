/**
 * Journey functional gaps — add, reorder, archive, delete, forecast, persistence.
 * See docs/JOURNEY-FUNCTIONAL-REGRESSION.md for the full matrix.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function resolveChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/local/bin/google-chrome"
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function loan(overrides = {}) {
  return {
    name: "Loan",
    starting: 1000,
    current: 1000,
    payment: 100,
    collapsed: true,
    payoffMode: "monthly",
    freedomDate: null,
    lastRepaymentAmount: null,
    lastRepaymentDate: null,
    firstRepaymentCompanionConsumed: true,
    milestoneExperienced: false,
    completionExperienced: false,
    ...overrides
  };
}

function baseState(extra = {}) {
  return {
    loans: [],
    customGoals: [],
    pensions: [],
    notes: [],
    archivedJourneys: [],
    victories: [],
    hiddenBuiltInGoals: { houseFund: true, holidayFund: true, personalSavings: true },
    ...extra
  };
}

async function seedEstablished(page, state) {
  const raw = JSON.stringify(state);
  await page.evaluateOnNewDocument((payload) => {
    if (sessionStorage.getItem("freedom50-jfr-seeded") === "1") return;
    sessionStorage.setItem("freedom50-jfr-seeded", "1");
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    localStorage.setItem("freedom50-companion-id-v1", "kevin");
    localStorage.removeItem("freedom50-companion-pending-v1");
    localStorage.setItem("freedom50-mobile-v1", payload);
  }, raw);
}

async function waitHome(page) {
  await page.waitForFunction(() => typeof window.page === "function", { timeout: 20000 });
  await page.waitForFunction(() => document.body.classList.contains("home183"), { timeout: 30000 });
  await page.evaluate(() => document.getElementById("freedomSplash")?.remove());
}

async function openJourney(page) {
  await page.evaluate(() => {
    document.body.classList.remove("home183");
    window.hideHome?.();
    window.page("journey");
    window.renderLoans?.();
  });
  await page.waitForSelector("#journey.page.active", { timeout: 15000 });
}

async function expandLoan(page, i = 0) {
  await page.evaluate((idx) => {
    const card = document.querySelector(`#loanList .loan-card[data-loan-index="${idx}"]`);
    if (card?.classList.contains("is-collapsed")) {
      card.querySelector("[data-toggle-loan]")?.click();
    }
  }, i);
  await page.waitForFunction(
    (idx) => {
      const card = document.querySelector(`#loanList .loan-card[data-loan-index="${idx}"]`);
      return card && !card.classList.contains("is-collapsed");
    },
    { timeout: 8000 },
    i
  );
}

function readState(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("freedom50-mobile-v1") || "{}"));
}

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

const alignScreenLandscape = `() => {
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
  window.FreedomJourneyAdaptive?.sync?.();
}`;

async function pointerReorder(page, fromIdx, toIdx) {
  await page.evaluate(
    async ({ from, to }) => {
      const card = document.querySelector(`#loanList .loan-card[data-loan-index="${from}"]`);
      const target = document.querySelector(`#loanList .loan-card[data-loan-index="${to}"]`);
      if (!card || !target) throw new Error("reorder cards missing");
      const r = card.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y1 = r.top + 12;
      const y2 = tr.top + tr.height / 2;
      const pid = 77;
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
      await new Promise((r) => setTimeout(r, 520));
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
    { from: fromIdx, to: toIdx }
  );
  await page.waitForFunction(
    () => {
      const names = JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans.map((l) => l.name);
      return names[0] === "Beta" && names[1] === "Alpha";
    },
    { timeout: 8000 }
  );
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
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/index.html`;

const chromePath = resolveChromePath();
assert.ok(chromePath, "Chrome required for Journey functional regression");

const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: true,
  args: ["--no-sandbox"]
});

try {
  /* —— iPhone —— */
  const iphone = await browser.newPage();
  await iphone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphone.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);

  /* Add journey */
  await seedEstablished(
    iphone,
    baseState({ loans: [loan({ name: "Only", starting: 2000, current: 2000, payment: 80 })] })
  );
  await iphone.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  await waitHome(iphone);
  await openJourney(iphone);
  await iphone.click("#toggleAddJourney");
  await iphone.waitForSelector("#addJourneyCard:not([hidden])", { timeout: 5000 });
  await iphone.type("#newJourneyName", "Audit Add");
  await iphone.type("#newJourneyStarting", "3000");
  await iphone.type("#newJourneyPayment", "150");
  await iphone.click("#addJourney");
  await iphone.waitForFunction(
    () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans.length === 2,
    { timeout: 8000 }
  );
  const afterAdd = await readState(iphone);
  assert.equal(afterAdd.loans[1].name, "Audit Add");
  assert.equal(afterAdd.loans[1].current, 3000);
  console.log("PASS: iPhone — add journey persists to state");

  /* Reorder */
  await iphone.close();
  const iphoneReorder = await browser.newPage();
  await iphoneReorder.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphoneReorder.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await seedEstablished(
    iphoneReorder,
    baseState({
      loans: [
        loan({ name: "Alpha", starting: 100, current: 100, payment: 10 }),
        loan({ name: "Beta", starting: 200, current: 200, payment: 20 })
      ]
    })
  );
  await iphoneReorder.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await waitHome(iphoneReorder);
  await openJourney(iphoneReorder);
  await pointerReorder(iphoneReorder, 0, 1);
  console.log("PASS: iPhone — long-press reorder updates loan order");

  /* Forecast + persistence */
  await iphoneReorder.close();
  const iphoneForecast = await browser.newPage();
  await iphoneForecast.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphoneForecast.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await seedEstablished(
    iphoneForecast,
    baseState({
      loans: [loan({ name: "Forecast", starting: 1000, current: 1000, payment: 100, collapsed: false })]
    })
  );
  await iphoneForecast.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await waitHome(iphoneForecast);
  await openJourney(iphoneForecast);
  await expandLoan(iphoneForecast, 0);
  let forecastLine = await iphoneForecast.evaluate(
    () => document.querySelector('[data-freedom-for="0"]')?.textContent?.trim() || ""
  );
  assert.match(forecastLine, /About 10 months/);
  await iphoneForecast.evaluate(() => {
    const input = document.querySelector('#loanList input[data-field="payment"]');
    if (input) {
      input.value = "200";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    document.querySelector('#loanList [data-save-loan="0"]')?.click();
  });
  await iphoneForecast.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].payment) === 200,
    { timeout: 8000 }
  );
  forecastLine = await iphoneForecast.evaluate(
    () => document.querySelector('[data-freedom-for="0"]')?.textContent?.trim() || ""
  );
  assert.match(forecastLine, /About 5 months/);
  const storedPayment = (await readState(iphoneForecast)).loans[0].payment;
  assert.equal(storedPayment, 200);
  await iphoneForecast.reload({ waitUntil: "domcontentloaded" });
  await iphoneForecast.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].payment) === 200,
    { timeout: 15000 }
  );
  const afterReload = await readState(iphoneForecast);
  assert.equal(afterReload.loans[0].payment, 200);
  console.log("PASS: iPhone — forecast follows payment; reload keeps persistence");

  /* Balance correction */
  await iphoneForecast.evaluate(() => {
    const card = document.querySelector('#loanList .loan-card[data-loan-index="0"]');
    if (card?.classList.contains("is-collapsed")) card.querySelector("[data-toggle-loan]")?.click();
  });
  await iphoneForecast.evaluate(() => {
    document.querySelector("#loanList .goal-correct-btn")?.click();
    const input = document.querySelector('[id^="loanCorrect_"]');
    if (input) input.value = "850";
    document.querySelector("[data-loan-correct-balance-save]")?.click();
  });
  await iphoneForecast.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].current) === 850,
    { timeout: 8000 }
  );
  console.log("PASS: iPhone — balance correction saves");

  /* Repayment over balance */
  await iphoneForecast.evaluate(() => {
    const section = document.querySelector('[data-loan-section-money="0"]');
    if (section?.classList.contains("is-collapsed")) {
      document.querySelector("[data-loan-money-section='0']")?.click();
    }
  });
  await iphoneForecast.waitForSelector("#loanRepayment_0", { timeout: 5000 });
  await iphoneForecast.evaluate(() => {
    const input = document.getElementById("loanRepayment_0");
    input.value = "9999";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("[data-add-repayment='0']")?.click();
  });
  const invalidMsg = await iphoneForecast.evaluate(() => {
    const msg = document.querySelector('[data-loan-repayment-msg="0"]');
    return { hidden: msg?.hidden !== false, text: msg?.textContent || "" };
  });
  assert.equal(invalidMsg.hidden, false);
  assert.match(invalidMsg.text, /remaining balance/i);
  assert.equal((await readState(iphoneForecast)).loans[0].current, 850);
  console.log("PASS: iPhone — repayment over balance rejected");

  /* Archive */
  await iphoneForecast.close();
  const iphoneArchive = await browser.newPage();
  await iphoneArchive.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphoneArchive.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await seedEstablished(
    iphoneArchive,
    baseState({
      loans: [
        loan({ name: "Keep", starting: 500, current: 400, payment: 40 }),
        loan({ name: "ArchiveMe", starting: 300, current: 300, payment: 30, collapsed: false })
      ]
    })
  );
  iphoneArchive.on("dialog", async (d) => {
    assert.match(d.message(), /Archive ArchiveMe/i);
    await d.accept();
  });
  await iphoneArchive.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await waitHome(iphoneArchive);
  await openJourney(iphoneArchive);
  await expandLoan(iphoneArchive, 1);
  await iphoneArchive.click('[data-archive-loan="1"]');
  await iphoneArchive.waitForFunction(
    () => {
      const s = JSON.parse(localStorage.getItem("freedom50-mobile-v1"));
      return s.loans.length === 1 && s.archivedJourneys?.[0]?.name === "ArchiveMe";
    },
    { timeout: 8000 }
  );
  console.log("PASS: iPhone — archive moves loan to archivedJourneys");

  /* Delete */
  await iphoneArchive.close();
  const iphoneDelete = await browser.newPage();
  await iphoneDelete.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await iphoneDelete.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await seedEstablished(
    iphoneDelete,
    baseState({ loans: [loan({ name: "DeleteMe", starting: 100, current: 100, payment: 10, collapsed: false })] })
  );
  await iphoneDelete.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await waitHome(iphoneDelete);
  await openJourney(iphoneDelete);
  await expandLoan(iphoneDelete, 0);
  await iphoneDelete.waitForSelector('[data-delete-loan="0"]', { timeout: 8000 });
  await iphoneDelete.evaluate(() => document.querySelector('[data-delete-loan="0"]')?.click());
  await iphoneDelete.waitForFunction(
    () => document.getElementById("freedomConfirmRemovalOverlay")?.hidden === false,
    { timeout: 10000 }
  );
  await iphoneDelete.waitForFunction(
    () => document.getElementById("freedomConfirmRemovalDelete")?.hidden === false,
    { timeout: 5000 }
  );
  await iphoneDelete.evaluate(() => document.getElementById("freedomConfirmRemovalDelete")?.click());
  await iphoneDelete.waitForFunction(
    () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans.length === 0,
    { timeout: 8000 }
  );
  console.log("PASS: iPhone — delete via FreedomConfirmRemoval");

  /* —— iPad portrait —— */
  const ipadP = await browser.newPage();
  await ipadP.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
  await ipadP.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await seedEstablished(
    ipadP,
    baseState({ loans: [loan({ name: "iPadP", starting: 1200, current: 1200, payment: 120 })] })
  );
  await ipadP.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await waitHome(ipadP);
  await ipadP.evaluate(simulateIosPortraitScreenMismatch);
  await ipadP.evaluate(() => window.FreedomJourneyAdaptive?.sync?.());
  await openJourney(ipadP);
  await ipadP.waitForSelector("#journey.page.active #toggleAddJourney", { timeout: 15000 });
  await ipadP.evaluate(() => document.getElementById("toggleAddJourney")?.click());
  await ipadP.waitForFunction(
    () => document.getElementById("addJourneyCard")?.hidden === false,
    { timeout: 10000 }
  );
  await ipadP.evaluate(() => {
    const n = document.getElementById("newJourneyName");
    const s = document.getElementById("newJourneyStarting");
    const p = document.getElementById("newJourneyPayment");
    n.value = "iPad Portrait Add";
    s.value = "900";
    p.value = "90";
    document.getElementById("addJourney")?.click();
  });
  await ipadP.waitForFunction(
    () => JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans.length === 2,
    { timeout: 8000 }
  );
  console.log("PASS: iPad portrait — add journey");

  await expandLoan(ipadP, 0);
  await ipadP.evaluate(() => {
    const input = document.querySelector('#loanList input[data-field="payment"]');
    input.value = "300";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector('#loanList [data-save-loan="0"]')?.click();
  });
  await ipadP.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].payment) === 300,
    { timeout: 8000 }
  );
  const ipadPForecast = await ipadP.evaluate(
    () => document.querySelector('[data-freedom-for="0"]')?.textContent?.trim() || ""
  );
  assert.match(ipadPForecast, /About 4 months/);
  await ipadP.reload({ waitUntil: "domcontentloaded" });
  await ipadP.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].payment) === 300,
    { timeout: 15000 }
  );
  assert.equal((await readState(ipadP)).loans[0].payment, 300);
  console.log("PASS: iPad portrait — forecast + persistence after Save");

  await expandLoan(ipadP, 0);
  await ipadP.evaluate(() => {
    document.querySelector("#loanList .goal-correct-btn")?.click();
    const input = document.querySelector('[id^="loanCorrect_"]');
    if (input) input.value = "1000";
    document.querySelector("[data-loan-correct-balance-save]")?.click();
  });
  await ipadP.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].current) === 1000,
    { timeout: 8000 }
  );
  const ipadPRepay = await ipadP.evaluate(() => {
    const section = document.querySelector('[data-loan-section-money="0"]');
    if (section?.classList.contains("is-collapsed")) {
      document.querySelector("[data-loan-money-section='0']")?.click();
    }
    const input = document.getElementById("loanRepayment_0");
    input.value = "5000";
    document.querySelector("[data-add-repayment='0']")?.click();
    const msg = document.querySelector('[data-loan-repayment-msg="0"]');
    return msg?.hidden === false;
  });
  assert.equal(ipadPRepay, true);
  console.log("PASS: iPad portrait — repayment validation");

  /* —— iPad landscape —— */
  const ipadL = await browser.newPage();
  await ipadL.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await ipadL.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await seedEstablished(
    ipadL,
    baseState({
      loans: [
        loan({ name: "Grid A", starting: 800, current: 800, payment: 80 }),
        loan({ name: "Grid B", starting: 600, current: 600, payment: 60 })
      ]
    })
  );
  await ipadL.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await waitHome(ipadL);
  await ipadL.evaluate(alignScreenLandscape);
  await openJourney(ipadL);
  await ipadL.evaluate(() => {
    window.FreedomJourneyAdaptive?.setSelection?.(0);
    window.FreedomJourneyAdaptive?.remountDrawer?.();
  });
  const drawerForecastBefore = await ipadL.evaluate(
    () => document.querySelector('#journeyAdaptiveDrawerBody [data-freedom-for="0"]')?.textContent?.trim() || ""
  );
  assert.match(drawerForecastBefore, /About 10 months/);
  await ipadL.evaluate(() => {
    const input = document.querySelector('#journeyAdaptiveDrawerBody input[data-field="payment"]');
    input.value = "200";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector('#journeyAdaptiveDrawerFooter [data-save-loan="0"]')?.click();
  });
  await ipadL.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].payment) === 200,
    { timeout: 8000 }
  );
  const drawerForecastAfter = await ipadL.evaluate(
    () => document.querySelector('#journeyAdaptiveDrawerBody [data-freedom-for="0"]')?.textContent?.trim() || ""
  );
  assert.match(drawerForecastAfter, /About 4 months/);
  console.log("PASS: iPad landscape drawer — forecast updates after Save");

  await ipadL.evaluate(() => {
    document.querySelector("#journeyAdaptiveDrawerBody .goal-correct-btn")?.click();
    const input = document.querySelector('#journeyAdaptiveDrawerBody [id^="loanCorrect_"]');
    if (input) input.value = "700";
    document.querySelector("#journeyAdaptiveDrawerBody [data-loan-correct-balance-save]")?.click();
  });
  await ipadL.waitForFunction(
    () => Number(JSON.parse(localStorage.getItem("freedom50-mobile-v1")).loans[0].current) === 700,
    { timeout: 8000 }
  );
  const gridBalance = await ipadL.evaluate(() =>
    document.querySelector('#loanList .loan-card[data-loan-index="0"] [data-loan-amount-for="0"]')?.textContent?.trim()
  );
  assert.ok(gridBalance && gridBalance.includes("700"));
  console.log("PASS: iPad landscape — balance correction syncs grid");

  const ipadLRepay = await ipadL.evaluate(() => {
    const drawer = document.getElementById("journeyAdaptiveDrawerBody");
    const section = drawer?.querySelector('[data-loan-section-money="0"]');
    if (section?.classList.contains("is-collapsed")) {
      drawer.querySelector("[data-loan-money-section='0']")?.click();
    }
    const input = drawer?.querySelector('[data-loan-repayment="0"]');
    input.value = "999";
    drawer.querySelector('[data-add-repayment="0"]')?.click();
    const msg = drawer.querySelector('[data-loan-repayment-msg="0"]');
    return msg?.hidden === false;
  });
  assert.equal(ipadLRepay, true);
  assert.equal((await readState(ipadL)).loans[0].current, 700);
  console.log("PASS: iPad landscape — repayment over balance rejected");

  console.log("PASS: Journey functional regression suite complete");
} finally {
  await browser.close();
  server.close();
}