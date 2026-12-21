/**
 * Goals expanded card — measured visual verification (local).
 * Seeds a populated goal, captures computed dimensions, writes handover PNG.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, ".goals-phase051-handover");
fs.mkdirSync(outDir, { recursive: true });

const chrome =
  process.env.CHROME_PATH ||
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => fs.existsSync(p));
if (!chrome) throw new Error("Chrome required");

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const filePath = path.join(root, rel.replace(/^\//, ""));
  if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("missing");
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const alignScreen = (land) => {
  const w = window.innerWidth;
  const h = window.innerHeight;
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
};

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--disable-dev-shm-usage"]
});

const page = await browser.newPage();
await page.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${port}/index.html#goals`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  localStorage.setItem("freedom50-welcome-complete-v1", "1");
  localStorage.setItem("freedom50-look-around-complete-v1", "1");
  localStorage.setItem("freedom50-first-time-complete-v1", "1");
  window.enterDemo?.();
});
await page.evaluate(alignScreen, false);
await page.evaluate(() => {
  [
    "freedomSplash",
    "freedomWelcome",
    "freedomLookAround",
    "freedomMakeItYours",
    "freedomCompanionSelect",
    "freedomPaywall",
    "demoEntryOverlay",
    "demoWelcomeOverlay",
    "welcome"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  window.page?.("goals");
  window.renderGoals?.();
  window.FreedomGoalsAdaptive?.sync?.();
});

const key = await page.evaluate(() => {
  const cards = [...document.querySelectorAll("#goalsList .goal-card[data-goal-key]")];
  const pref =
    cards.find((c) => c.dataset.goalKey === "holidayFund") ||
    cards.find((c) => c.dataset.goalKey?.startsWith("custom:")) ||
    cards[0];
  return pref?.dataset.goalKey;
});
assert.ok(key, "need a goal key");

await page.evaluate((k) => {
  const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
  if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
  const tgt = card?.querySelector(`[data-goal-has-target="${k}"]`);
  if (tgt && !tgt.checked) {
    tgt.checked = true;
    tgt.dispatchEvent(new Event("change", { bubbles: true }));
  }
  window.renderGoals?.();
}, key);

await page.evaluate((k) => {
  const card = document.querySelector(`#goalsList .goal-card[data-goal-key="${k}"]`);
  if (card?.classList.contains("is-collapsed")) card.querySelector("[data-goal-chevron]")?.click();
  card?.querySelector(`[data-goal-plan-section="${k}"]`)?.click();
  card?.querySelector(`[data-goal-money-section="${k}"]`)?.click();
  const planned = card?.querySelector("[data-goal-planned]");
  if (planned) {
    planned.value = "350";
    planned.dispatchEvent(new Event("input", { bubbles: true }));
  }
}, key);

await page.waitForSelector("#goalsList .goal-card.freedom-goal-expanded", { timeout: 10000 });

const measures = await page.evaluate(() => {
  const card = document.querySelector("#goalsList .goal-card.freedom-goal-expanded");
  const cs = (el) => (el ? getComputedStyle(el) : null);
  const px = (v) => Math.round(Number.parseFloat(v) || 0);
  const pick = (el, props) => {
    const s = cs(el);
    if (!s) return {};
    const o = {};
    for (const p of props) o[p] = s[p];
    return o;
  };
  const pad = pick(card, ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderRadius"]);
  const title = card?.querySelector(".goal-title-input,.goal-title");
  const bal = card?.querySelector(".goal-amount");
  const sect = card?.querySelector(".goal-section-plan .goal-section-title");
  const seg = card?.querySelector(".goal-plan-switch");
  const planIn = card?.querySelector("[data-goal-planned]");
  const forecast = card?.querySelector(".goal-plan-estimate");
  const tgtIn = card?.querySelector("[data-goal-target-input],.goal-field-target input");
  const prog = card?.querySelector(".progress");
  const moneyIn = card?.querySelector(".goal-money-amount");
  const archive = card?.querySelector("[data-archive-built-in],[data-archive-goal]");
  const save = card?.querySelector("[data-save-goal]");
  const row = card?.querySelector(".goal-plan-panel-row");
  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    cardWidth: px(card?.getBoundingClientRect().width),
    padding: {
      top: px(pad.paddingTop),
      right: px(pad.paddingRight),
      bottom: px(pad.paddingBottom),
      left: px(pad.paddingLeft),
      radius: px(pad.borderRadius)
    },
    title: pick(title, ["fontSize", "fontWeight"]),
    balance: pick(bal, ["fontSize", "fontWeight"]),
    sectionTitle: pick(sect, ["fontSize", "fontWeight"]),
    segment: {
      width: px(seg?.getBoundingClientRect().width),
      height: px(seg?.getBoundingClientRect().height),
      radius: px(cs(seg)?.borderRadius)
    },
    planInput: {
      width: px(planIn?.getBoundingClientRect().width),
      height: px(planIn?.getBoundingClientRect().height),
      fontSize: cs(planIn)?.fontSize
    },
    forecast: pick(forecast, ["fontSize", "fontWeight", "color"]),
    targetInput: {
      width: px(tgtIn?.getBoundingClientRect().width),
      height: px(tgtIn?.getBoundingClientRect().height)
    },
    progressBar: { height: px(prog?.getBoundingClientRect().height) },
    moneyInput: {
      height: px(moneyIn?.getBoundingClientRect().height),
      width: px(moneyIn?.getBoundingClientRect().width)
    },
    footer: {
      archive: px(archive?.getBoundingClientRect().width),
      save: px(save?.getBoundingClientRect().width),
      saveHeight: px(save?.getBoundingClientRect().height)
    },
    planColGap: px(cs(row)?.columnGap)
  };
});

const spec = [
  ["Card pad top", "32px", `${measures.padding.top}px`],
  ["Card pad horizontal", "42px", `${measures.padding.left}px`],
  ["Card pad bottom", "30px", `${measures.padding.bottom}px`],
  ["Card radius", "24px", `${measures.padding.radius}px`],
  ["Title size", "34–36px", measures.title.fontSize],
  ["Balance size", "50–54px", measures.balance.fontSize],
  ["Section heading", "20–21px", measures.sectionTitle.fontSize],
  ["Segment width", "~405px", `${measures.segment.width}px`],
  ["Segment height", "42–44px", `${measures.segment.height}px`],
  ["Segment radius", "11–12px", measures.segment.radius],
  ["Plan input w", "~275px", `${measures.planInput.width}px`],
  ["Input height", "44px", `${measures.planInput.height}px`],
  ["Forecast size", "26–28px", measures.forecast.fontSize],
  ["Target input w", "~240px", `${measures.targetInput.width}px`],
  ["Progress bar h", "12–13px", `${measures.progressBar.height}px`],
  ["Column gap", "36–38px", `${measures.planColGap}px`],
  ["Archive btn w", "~96px", `${measures.footer.archive}px`],
  ["Save btn w", "~84px", `${measures.footer.save}px`],
  ["Save btn h", "40–44px", `${measures.footer.saveHeight}px`]
];

console.log("Goals expanded visual measures (iPad portrait @1032 logical px)");
console.table(spec);

const reportPath = path.join(outDir, "visual-measures.json");
fs.writeFileSync(reportPath, JSON.stringify({ measures, spec }, null, 2));

await page.screenshot({ path: path.join(outDir, "07-ipad-portrait-master-compare.png"), fullPage: false });

await browser.close();
server.close();

console.log(`Wrote ${reportPath} and 07-ipad-portrait-master-compare.png`);