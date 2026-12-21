/**
 * Visual layout check: Journey iPad finance stats must not overlap (portrait + landscape).
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chrome =
  process.env.CHROME_PATH ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p));
if (!chrome) throw new Error("Chrome required");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let file = url.pathname === "/" ? "/index.html" : url.pathname;
  const q = file.indexOf("?");
  if (q >= 0) file = file.slice(0, q);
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
await new Promise((r) => server.once("listening", r));
const port = server.address().port;

function overlap(a, b) {
  return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
}

function alignLandscape(page) {
  return page.evaluate(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    try {
      Object.defineProperty(window.screen, "width", { configurable: true, get: () => w });
      Object.defineProperty(window.screen, "height", { configurable: true, get: () => h });
      if (window.screen.orientation) {
        Object.defineProperty(window.screen.orientation, "type", {
          configurable: true,
          get: () => "landscape-primary"
        });
      }
    } catch (_) {}
    window.FreedomViewportLayout?.sync?.();
    window.FreedomJourneyAdaptive?.sync?.();
  });
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});

async function checkFinance(page, label, selector) {
  const report = await page.evaluate((sel) => {
    const pair = document.querySelector(sel);
    if (!pair) return { error: "pair not found", sel };
    const stats = [...pair.querySelectorAll(":scope > .loan-stat")];
    const labs = stats.map((s) => s.querySelector("small")).filter(Boolean);
    const vals = stats.map((s) => s.querySelector("strong")).filter(Boolean);
  const rects = {
      stats: stats.map((s) => {
        const r = s.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      }),
      labels: labs.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, left: r.left, w: r.width, h: r.height, text: el.textContent.trim() };
      }),
      values: vals.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          top: r.top,
          left: r.left,
          w: r.width,
          h: r.height,
          text: el.textContent.trim(),
          hasPct: /%/.test(el.textContent)
        };
      })
    };
    return { stats: stats.length, rects };
  }, selector);

  if (report.error) {
    console.error(`FAIL ${label}:`, report.error);
    return false;
  }
  const { labels, values, stats } = report.rects;
  let ok = true;
  if (stats.length !== 2) {
    console.error(`FAIL ${label}: expected 2 stat columns, got ${stats.length}`);
    ok = false;
  }
  for (let i = 0; i < stats.length; i++) {
    for (let j = i + 1; j < stats.length; j++) {
      const a = stats[i];
      const b = stats[j];
      const boxA = { left: a.x, top: a.y, right: a.x + a.w, bottom: a.y + a.h };
      const boxB = { left: b.x, top: b.y, right: b.x + b.w, bottom: b.y + b.h };
      if (overlap(boxA, boxB)) {
        console.error(`FAIL ${label}: stat columns ${i} and ${j} overlap`, a, b);
        ok = false;
      }
    }
  }
  if (labels.length === 2 && Math.abs(labels[0].top - labels[1].top) > 2) {
    console.warn(`WARN ${label}: label baselines differ by ${Math.abs(labels[0].top - labels[1].top).toFixed(1)}px`);
  }
  if (values.length === 2 && Math.abs(values[0].top - values[1].top) > 2) {
    console.warn(`WARN ${label}: value baselines differ by ${Math.abs(values[0].top - values[1].top).toFixed(1)}px`);
  }
  if (values.some((v) => v.hasPct)) {
    console.error(`FAIL ${label}: Money returned must not include %`, values);
    ok = false;
  }
  console.log(`PASS ${label}`, JSON.stringify({ labels, values: values.map((v) => v.text) }));
  return ok;
}

async function checkLandscapePlan(page) {
  const r = await page.evaluate(() => {
    const row = document.querySelector(
      '#journeyAdaptiveDrawerBody .goal-plan-panel[data-goal-plan-panel="monthly"] .goal-plan-panel-row'
    );
    if (!row) return { error: "plan row missing" };
    const inLab = row.querySelector(".goal-plan-stat-input small");
    const outLab = row.querySelector(".goal-plan-stat-forecast > small");
    const status = row.querySelector(".goal-plan-estimate.goal-plan-status");
    if (!inLab || !outLab) return { error: "labels missing" };
    const ir = inLab.getBoundingClientRect();
    const or = outLab.getBoundingClientRect();
    const sr = status?.getBoundingClientRect();
    return {
      labelTopDelta: Math.abs(ir.top - or.top),
      labelBottomDelta: Math.abs(ir.bottom - or.bottom),
      statusLeft: sr?.left,
      outLabLeft: or.left,
      statusText: status?.textContent?.trim()
    };
  });
  if (r.error) {
    console.error("FAIL landscape-plan:", r.error);
    return false;
  }
  let ok = true;
  if (r.labelTopDelta > 2) {
    console.error("FAIL landscape-plan: column label top mismatch", r);
    ok = false;
  } else {
    console.log(
      "PASS landscape-plan label baselines",
      `top Δ${r.labelTopDelta.toFixed(2)}px`,
      `bottom Δ${r.labelBottomDelta.toFixed(2)}px`
    );
  }
  if (r.statusLeft != null && Math.abs(r.statusLeft - r.outLabLeft) > 4) {
    console.error("FAIL landscape-plan: status not left-aligned with Estimated freedom", r);
    ok = false;
  } else if (r.statusText) {
    console.log("PASS landscape-plan status align", r.statusText);
  }
  return ok;
}

const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  localStorage.setItem("freedom50-welcome-complete-v1", "1");
  localStorage.setItem("freedom50-look-around-complete-v1", "1");
  localStorage.setItem("freedom50-first-time-complete-v1", "1");
  if (typeof enterDemo === "function") enterDemo();
});

let allOk = true;

// Portrait
await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
await page.evaluate(() => {
  window.page?.("journey");
  window.renderLoans?.();
});
await alignLandscape(page);
await page.evaluate(() => {
  const card = document.querySelector('#loanList .loan-card[data-loan-index="0"]');
  if (card?.classList.contains("is-collapsed")) card.querySelector("[data-toggle-loan]")?.click();
});
await new Promise((r) => setTimeout(r, 350));
await page.evaluate(() => window.renderLoans?.());
allOk = (await checkFinance(
  page,
  "ipad-portrait-head-aside",
  "#loanList .freedom-journey-expanded .journey-head-aside .loan-summary-returned-pair"
)) && allOk;
const portraitBounds = await page.evaluate(() => {
  const card = document.querySelector("#loanList .freedom-journey-expanded");
  const progress = card?.querySelector(".journey-progress-block .progress");
  const labels = card?.querySelectorAll(".journey-head-aside .loan-stat small");
  if (!progress || !labels?.length) return { error: "missing nodes" };
  const pr = progress.getBoundingClientRect();
  const rights = [...labels].map((el) => el.getBoundingClientRect().right);
  const maxLabelRight = Math.max(...rights);
  return { progressRight: pr.right, maxLabelRight, delta: maxLabelRight - pr.right };
});
if (portraitBounds.error) {
  console.error("FAIL portrait bounds:", portraitBounds.error);
  allOk = false;
} else if (portraitBounds.delta > 1) {
  console.error("FAIL portrait: label extends past progress bar", portraitBounds);
  allOk = false;
} else {
  console.log("PASS portrait labels within progress bar width", portraitBounds);
}

// Landscape drawer
await page.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
await alignLandscape(page);
await page.evaluate(() => window.renderLoans?.());
await page.evaluate(() => document.querySelector('#loanList .loan-card[data-loan-index="1"] .journey-chevron')?.click());
await page.waitForSelector("#journeyAdaptiveDrawerBody .freedom-journey-drawer-expanded");
await page.evaluate(() => {
  document.querySelector('#journeyAdaptiveDrawerBody [data-loan-plan-section="1"]')?.click();
  document.querySelector('#journeyAdaptiveDrawerBody .goal-plan-btn[data-mode="monthly"]')?.click();
  const pay = document.querySelector('#journeyAdaptiveDrawerBody input[data-field="payment"]');
  if (pay) {
    pay.value = "";
    pay.dispatchEvent(new Event("input", { bubbles: true }));
  }
});
await new Promise((r) => setTimeout(r, 300));
allOk =
  (await checkFinance(
    page,
    "ipad-landscape-drawer-finance",
    "#journeyAdaptiveDrawerBody .journey-drawer-finance-stats .loan-summary-returned-pair"
  )) && allOk;
allOk = (await checkLandscapePlan(page)) && allOk;

const pctOk = await page.evaluate(() => {
  const pct = document.querySelector("#journeyAdaptiveDrawerBody [data-journey-progress-pct]");
  return pct && /%/.test(pct.textContent);
});
if (!pctOk) {
  console.error("FAIL: progress % above bar missing");
  allOk = false;
} else {
  console.log("PASS progress % above bar");
}

await page.evaluate(() => {
  document.querySelector('#journeyAdaptiveDrawerBody .goal-plan-btn[data-mode="date"]')?.click();
});
await new Promise((r) => setTimeout(r, 200));
const jLab = await page.evaluate(() => {
  const s = document.querySelector(
    '#journeyAdaptiveDrawerBody [data-goal-plan-panel="date"] .goal-plan-stat-forecast > small'
  );
  const note = document.querySelector("#journeyAdaptiveDrawerBody .goal-plan-estimate-note");
  const suffix = document.querySelector("#journeyAdaptiveDrawerBody .goal-plan-amt-suffix");
  return { label: s?.textContent?.trim(), note: note?.textContent?.trim(), hasSuffix: !!suffix };
});
if (jLab.label !== "Estimated repayment needed") {
  console.error("FAIL Journey landscape label", jLab);
  allOk = false;
} else console.log("PASS Journey landscape label");
if (jLab.note) {
  console.error("FAIL Journey estimate note present", jLab.note);
  allOk = false;
} else console.log("PASS Journey no estimate note in drawer");

await page.evaluate(() => window.page?.("goals"));
await page.evaluate(() => window.renderGoals?.());
await page.evaluate(() => document.querySelector("#goalsList > .goal-card .journey-chevron")?.click());
await new Promise((r) => setTimeout(r, 300));
await page.evaluate(() => document.querySelector('#goalsAdaptiveDrawerBody .goal-plan-btn[data-mode="date"]')?.click());
await new Promise((r) => setTimeout(r, 200));
const goalsWording = await page.evaluate(() => {
  const lab = document.querySelector(
    '#goalsAdaptiveDrawerBody [data-goal-plan-panel="date"] .goal-plan-stat-forecast > small'
  );
  const notes = document.querySelectorAll("#goalsAdaptiveDrawerBody .goal-plan-estimate-note").length;
  return { lab: lab?.textContent?.trim(), notes };
});
if (goalsWording.lab !== "Estimated saving needed") {
  console.error("FAIL Goals label:", goalsWording.lab);
  allOk = false;
} else console.log("PASS Goals label", goalsWording.lab);
if (goalsWording.notes > 0) {
  console.error("FAIL Goals still has Estimate only notes", goalsWording.notes);
  allOk = false;
} else console.log("PASS Goals no estimate note");

await browser.close();
server.close();

if (!allOk) process.exit(1);
console.log("Journey iPad finance layout inspection complete");