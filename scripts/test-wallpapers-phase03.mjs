/**
 * Phase 03 adaptive wallpapers — asset presence, CSS contracts, preload/SW/Capacitor staging.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "service-worker.js"), "utf8");

const WEBP_NAMES = [
  "overview-portrait.webp",
  "overview-landscape.webp",
  "journey-portrait.webp",
  "journey-landscape.webp",
  "goals-portrait.webp",
  "goals-landscape.webp",
  "pension-portrait.webp",
  "pension-landscape.webp",
  "pension-wallpaper.webp",
  "home-portrait.webp",
  "home-landscape.webp",
  "notes-portrait.webp",
  "notes-landscape.webp"
];

for (const name of WEBP_NAMES) {
  const p = path.join(root, "assets", "wallpapers", name);
  assert.ok(fs.existsSync(p), `Missing WebP: ${name}`);
  assert.ok(fs.statSync(p).size < 800 * 1024, `${name} exceeds 800KB`);
}
console.log("PASS: 13 WebP assets present and under 800KB");

assert.match(index, /FREEDOM_WALLPAPER_IPAD/);
assert.match(index, /freedomWallpapers\.boot/);
assert.match(index, /preloadUrl\(url\)/);
assert.match(index, /trimDecodeCache/);
assert.match(index, /activePageId\(\)/);
console.log("PASS: freedomWallpapers preload API");

const tabs = ["overview", "journey", "goals", "pension", "notes", "home"];
for (const tab of tabs) {
  if (tab !== "home") {
    assert.match(
      index,
      new RegExp(
        `body\\.freedom-wide-device\\.[a-z0-9-]+::before[\\s\\S]*?/assets/wallpapers/${tab}-portrait\\.webp`
      ),
      `Missing iPad portrait CSS for ${tab}`
    );
  }
  if (tab === "home") {
    assert.match(
      index,
      /body\.freedom-wide-device\.home183 \.mobile183[\s\S]*?home-portrait\.webp/
    );
    assert.match(
      index,
      /@media \(orientation:landscape\)[\s\S]*?home-landscape\.webp/
    );
  } else {
    assert.match(
      index,
      new RegExp(
        `@media \\(orientation:landscape\\)[\\s\\S]*?/assets/wallpapers/${tab}-landscape\\.webp`
      ),
      `Missing iPad landscape CSS for ${tab}`
    );
  }
}
console.log("PASS: six sections iPad portrait + landscape CSS");

assert.match(
  index,
  /body\.pension-active-v315::before[\s\S]*?pension-wallpaper\.webp[\s\S]*?center -150px\/cover/
);
assert.match(index, /body\.journey-active-v313::before[\s\S]*?journey-wallpaper\.png\?v=3[\s\S]*?-140px/);
assert.match(index, /body\.goals-active-v314::before[\s\S]*?goals-wallpaper\.png/);
assert.match(index, /body\.notes-active-v318::before[\s\S]*?notes-wallpaper\.jpg/);
{
  const ipadOverview = index.match(
    /body\.freedom-wide-device\.overview-active-v300::before\{[^}]+\}/
  );
  assert.ok(ipadOverview, "iPad overview wallpaper rule missing");
  assert.doesNotMatch(ipadOverview[0], /linear-gradient/);
}
console.log("PASS: iPhone wallpapers preserved except Pension; iPad without scrims");

for (const name of WEBP_NAMES) {
  assert.match(sw, new RegExp(`\\./assets/wallpapers/${name.replace(".", "\\.")}`));
}
assert.match(sw, /freedom-wallpapers-v6/);
console.log("PASS: service worker wallpaper cache v6");

const prepare = spawnSync(process.execPath, ["scripts/prepare-capacitor-web.mjs"], {
  cwd: root,
  encoding: "utf8"
});
assert.equal(prepare.status, 0, prepare.stderr || prepare.stdout);
for (const name of WEBP_NAMES) {
  assert.ok(
    fs.existsSync(path.join(root, "www", "assets", "wallpapers", name)),
    `www missing ${name}`
  );
}
console.log("PASS: Capacitor www staging includes WebP wallpapers");

function resolveChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    "/usr/local/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error("Google Chrome not found (set CHROME_PATH)");
  return found;
}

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
          : ext === ".png"
            ? "image/png"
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
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    server.close();
  }
}

await withServer(async (base) => {
  const browser = await puppeteer.launch({
    executablePath: resolveChromePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 820, height: 1100, isMobile: true, hasTouch: true });
    await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => window.FreedomViewportLayout && window.freedomWallpapers?.resolveUrl, {
      timeout: 20000
    });

    const ipadPortrait = await page.evaluate(() => {
      window.FreedomViewportLayout.sync();
      window.page("pension");
      return {
        wide: window.FreedomViewportLayout.isWideDevice(),
        url: window.freedomWallpapers.resolveUrl("pension"),
        fixed: getComputedStyle(document.body, "::before").position === "fixed"
      };
    });
    assert.equal(ipadPortrait.wide, true);
    assert.match(ipadPortrait.url, /pension-portrait\.webp$/);
    assert.equal(ipadPortrait.fixed, true);

    await page.setViewport({ width: 1100, height: 820, isMobile: true, hasTouch: true });
    const ipadLandscape = await page.evaluate(() => {
      window.FreedomViewportLayout.sync();
      window.page("pension");
      return getComputedStyle(document.body, "::before").backgroundImage;
    });
    assert.match(ipadLandscape, /pension-landscape\.webp/);

    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    const iphone = await page.evaluate(() => {
      window.FreedomViewportLayout.sync();
      return {
        pension: window.freedomWallpapers.resolveUrl("pension"),
        journey: window.freedomWallpapers.resolveUrl("journey")
      };
    });
    assert.match(iphone.pension, /pension-wallpaper\.webp$/);
    assert.match(iphone.journey, /journey-wallpaper\.png/);
    console.log("PASS: resolver iPad orientation + iPhone Pension/Journey");
    await page.close();
  } finally {
    await browser.close();
  }
});

console.log("PASS: Phase 03 adaptive wallpapers");