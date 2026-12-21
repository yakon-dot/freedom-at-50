/**
 * Local preview captures for iPad Journey glass (not committed). Freedom Dev simulator path separate.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, ".journey-glass-ipad-preview");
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
  const ext = path.extname(filePath).toLowerCase();
  const type =
    ext === ".html"
      ? "text/html"
      : ext === ".webp"
        ? "image/webp"
        : ext === ".png"
          ? "image/png"
          : ext === ".jpg" || ext === ".jpeg"
            ? "image/jpeg"
            : "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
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
  } catch (_) {}
};

const seed = () => {
  localStorage.setItem("freedom50-welcome-complete-v1", "1");
  localStorage.setItem("freedom50-look-complete-v1", "1");
  localStorage.setItem("freedom50-make-yours-complete-v1", "1");
};

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--disable-dev-shm-usage"]
});

async function shot(page, name, land) {
  await page.setViewport({
    width: land ? 1376 : 1032,
    height: land ? 1032 : 1376,
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2
  });
  await page.goto(`http://127.0.0.1:${port}/index.html#journey`, { waitUntil: "networkidle0" });
  await page.evaluate(seed);
  await page.evaluate(alignScreen, land);
  await page.evaluate(() => {
    if (typeof enterDemo === "function") enterDemo();
    if (typeof page === "function") page("journey");
    if (window.FreedomJourneyAdaptive) window.FreedomJourneyAdaptive.sync();
    if (typeof renderLoans === "function") renderLoans();
  });
  await page.evaluate(alignScreen, land);
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, fullPage: false });
  return file;
}

const portrait = await browser.newPage();
await shot(portrait, "01-portrait-collapsed-top.png", false);
await portrait.evaluate(() => {
  document.querySelector("#loanList .loan-card .journey-chevron")?.click();
  if (typeof renderLoans === "function") renderLoans();
});
await portrait.screenshot({
  path: path.join(outDir, "02-portrait-expanded.png"),
  fullPage: false
});
await portrait.evaluate(() => window.scrollTo(0, 240));
await new Promise((r) => setTimeout(r, 400));
await portrait.screenshot({
  path: path.join(outDir, "03-portrait-scrolled-campervan.png"),
  fullPage: false
});
const glassP = await portrait.evaluate(() => {
  const card = document.querySelector("#journey #loanList > .loan-card");
  const cs = card ? getComputedStyle(card) : null;
  return {
    backdrop: cs?.backdropFilter || cs?.webkitBackdropFilter,
    bg: cs?.backgroundImage?.slice(0, 80),
    alpha: getComputedStyle(document.querySelector("#journey #loanList")).getPropertyValue("--journey-surface-alpha")
  };
});
console.log("portrait glass:", glassP);

const land = await browser.newPage();
await shot(land, "04-landscape-grid-collapsed.png", true);
await land.evaluate(() => {
  document.querySelector("#loanList [data-loan-chevron]")?.click();
  if (typeof renderLoans === "function") renderLoans();
});
await new Promise((r) => setTimeout(r, 350));
await land.screenshot({
  path: path.join(outDir, "05-landscape-drawer-open.png"),
  fullPage: false
});

await browser.close();
server.close();
console.log("Wrote previews to", outDir);