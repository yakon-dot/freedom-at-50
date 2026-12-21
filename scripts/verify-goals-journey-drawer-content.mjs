/**
 * Functional smoke: Goals + Journey landscape drawers render non-empty content.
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
    window.FreedomGoalsAdaptive?.sync?.();
  });
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});
const page = await browser.newPage();
await page.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  localStorage.setItem("freedom50-welcome-complete-v1", "1");
  localStorage.setItem("freedom50-look-around-complete-v1", "1");
  localStorage.setItem("freedom50-first-time-complete-v1", "1");
  if (typeof enterDemo === "function") enterDemo();
});
await alignLandscape(page);

async function openGoalsDrawer() {
  await page.evaluate(() => {
    window.page?.("goals");
    window.renderGoals?.();
  });
  await alignLandscape(page);
  await page.evaluate(() => {
    const card = document.querySelector("#goalsList > .goal-card");
    card?.querySelector(".journey-chevron")?.click();
  });
  await page.waitForFunction(
    () => {
      const el = document.querySelector("#goalsAdaptiveDrawerBody > .goal-card");
      return el && el.textContent.trim().length > 40;
    },
    { timeout: 12000 }
  );
  return page.evaluate(() => {
    const body = document.querySelector("#goalsAdaptiveDrawerBody");
    const card = body?.querySelector(".goal-card");
    const footer = document.querySelector("#goalsAdaptiveDrawerFooter .save-btn[data-save-goal]");
    const saveH = footer ? Math.round(footer.getBoundingClientRect().height) : 0;
    return {
      len: card?.textContent.trim().length || 0,
      hasTitle: !!card?.querySelector(".goal-title-input,.goal-title"),
      hasPlan: !!card?.querySelector(".goal-section-plan"),
      pct: card?.querySelector(".goal-progress-pct")?.textContent,
      saveH
    };
  });
}

async function openJourneyDrawer() {
  await page.evaluate(() => {
    window.page?.("journey");
    window.renderLoans?.();
  });
  await alignLandscape(page);
  await page.evaluate(() => {
    document.querySelector('#loanList .loan-card[data-loan-index="1"] .journey-chevron')?.click();
  });
  await page.waitForSelector("#journeyAdaptiveDrawerBody .freedom-journey-drawer-expanded", {
    timeout: 12000
  });
  await page.evaluate(() => {
    const root = document.querySelector("#journeyAdaptiveDrawerBody .loan-card");
    const pay = root?.querySelector('[data-field="payment"]');
    if (pay) {
      pay.value = "350";
      pay.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await new Promise((r) => setTimeout(r, 300));
  return page.evaluate(() => {
    const card = document.querySelector("#journeyAdaptiveDrawerBody .loan-card");
    const moneyReturned = card?.querySelector(".journey-drawer-finance-stats [data-returned-for]")?.textContent;
    const progressPct = card?.querySelector("[data-journey-progress-pct]");
    const pctRect = progressPct?.getBoundingClientRect();
    const barRect = card?.querySelector(".journey-progress-block .progress")?.getBoundingClientRect();
    const saveH = Math.round(
      document.querySelector("#journeyAdaptiveDrawerFooter .save-btn[data-save-loan]")?.getBoundingClientRect()
        .height || 0
    );
    const pctRight = pctRect && barRect ? Math.round(pctRect.right) <= Math.round(barRect.right) + 2 : false;
    return {
      len: card?.textContent.trim().length || 0,
      moneyReturned,
      progressPct: progressPct?.textContent,
      moneyHasPct: /\d+\.?\d*%/.test(moneyReturned || ""),
      pctAlignedRight: pctRight,
      saveH
    };
  });
}


const goals = await openGoalsDrawer();
if (goals.len < 40 || !goals.hasTitle || !goals.hasPlan || goals.saveH < 42) {
  console.error("FAIL Goals drawer", goals);
  process.exit(1);
}
console.log("PASS Goals drawer content", goals);

const journey = await openJourneyDrawer();
if (
  journey.len < 40 ||
  !journey.progressPct ||
  journey.moneyHasPct ||
  !journey.pctAlignedRight ||
  journey.saveH < 42
) {
  console.error("FAIL Journey drawer", journey);
  process.exit(1);
}
console.log("PASS Journey drawer content", journey);

await browser.close();
server.close();