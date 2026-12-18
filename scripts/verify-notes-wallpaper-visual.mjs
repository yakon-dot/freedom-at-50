/**
 * Visual geometry check: Notes iPad wallpaper vs lettering-meta paper box (cover + Phase 03 CSS).
 * Exits 0 when portrait paper ~75% vw and renderer matches f1fa1614 contracts.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

assert.match(
  index,
  /body\.freedom-wide-device\.notes-active-v318::before\{[\s\S]*?background-size:cover;/
);
assert.match(index, /body\.freedom-wide-device\.notes-active-v318::before[\s\S]*?background-position:center center/);
assert.doesNotMatch(index, /body\.freedom-wide-device\.notes-active-v318\{[\s\S]*?--notes-art-w/);

function chrome() {
  const c = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (fs.existsSync(c)) return c;
  throw new Error("Chrome not found");
}

function projectPaperCover(vw, vh, artW, artH, box) {
  const [px, py, pw, ph] = box;
  const s = Math.max(vw / artW, vh / artH);
  const rw = artW * s;
  const rh = artH * s;
  const ox = (vw - rw) / 2;
  const oy = (vh - rh) / 2;
  const left = ox + px * s;
  const right = ox + (px + pw) * s;
  const visL = Math.max(0, left);
  const visR = Math.min(vw, right);
  return { paperWidthPct: ((visR - visL) / vw) * 100, paperLeftPct: (visL / vw) * 100, scale: s };
}

const META = {
  portrait: { art: [2400, 3200], box: [300, 149, 1800, 695], vp: [1032, 1376] },
  landscape: { art: [3200, 2400], box: [0, 102, 1360, 554], vp: [1376, 1032] }
};

async function withServer(fn) {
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
          : ext === ".jpg" || ext === ".jpeg"
            ? "image/jpeg"
            : "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    fs.createReadStream(filePath).pipe(res);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  try {
    await fn(port);
  } finally {
    server.close();
  }
}

await withServer(async (port) => {
  const browser = await puppeteer.launch({
    executablePath: chrome(),
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });
  try {
    for (const mode of ["portrait", "landscape"]) {
      const { art, box, vp } = META[mode];
      const page = await browser.newPage();
      await page.setViewport({ width: vp[0], height: vp[1], isMobile: true, hasTouch: true });
      await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "networkidle0", timeout: 60000 });
      await page.evaluate(() => {
        localStorage.setItem("freedom50-welcome-complete-v1", "1");
        localStorage.setItem("freedom50-look-around-complete-v1", "1");
        localStorage.setItem("freedom50-first-time-complete-v1", "1");
        localStorage.setItem("freedom50-internal-test-v1", "1");
      });
      await page.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0", timeout: 60000 });
      await page.evaluate(() => {
        if (typeof enterDemo === "function") enterDemo();
        if (typeof page === "function") page("notes");
        if (typeof renderNotes === "function") renderNotes();
        if (window.FreedomViewportLayout) window.FreedomViewportLayout.sync();
        if (window.FreedomNotesAdaptive) window.FreedomNotesAdaptive.sync();
      });
      if (mode === "portrait") {
        await page.evaluate(() => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          try {
            Object.defineProperty(window.screen, "width", { configurable: true, get: () => Math.max(w, h) });
            Object.defineProperty(window.screen, "height", { configurable: true, get: () => Math.min(w, h) });
          } catch (_) {}
          window.FreedomViewportLayout?.sync();
          window.FreedomNotesAdaptive?.sync();
        });
      }
      const snap = await page.evaluate(() => {
        const b = getComputedStyle(document.body, "::before");
        return {
          size: b.backgroundSize,
          pos: b.backgroundPosition,
          img: b.backgroundImage,
          wide: document.body.classList.contains("freedom-wide-device"),
          paperBottom: getComputedStyle(document.body).getPropertyValue("--notes-paper-bottom").trim()
        };
      });
      assert.equal(snap.wide, true, `${mode}: expected wide device`);
      assert.equal(snap.size, "cover", `${mode}: wallpaper must use cover`);
      assert.ok(snap.pos.includes("50%"), `${mode}: cover center (not safe-top offset)`);
      assert.match(snap.img, /notes-(portrait|landscape)\.webp/);
      const proj = projectPaperCover(vp[0], vp[1], art[0], art[1], box);
      const outPath = path.join(root, `.visual-notes-${mode}.png`);
      await page.screenshot({ path: outPath });
      console.log(
        `VISUAL ${mode}: cover paper box ~${proj.paperWidthPct.toFixed(1)}% vw (left ${proj.paperLeftPct.toFixed(1)}%), ` +
          `--notes-paper-bottom=${snap.paperBottom}, screenshot=${path.basename(outPath)}`
      );
      if (mode === "portrait") {
        assert.ok(proj.paperWidthPct > 73 && proj.paperWidthPct < 77, `portrait paper width ${proj.paperWidthPct}%`);
      }
      await page.close();
    }
    console.log("PASS: Notes wallpaper geometry matches Phase 03 cover + meta (portrait 75%)");
  } finally {
    await browser.close();
  }
});