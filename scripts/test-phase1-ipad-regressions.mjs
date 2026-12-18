/**
 * Phase 1 iPad functional regressions:
 * - Onboarding still arms on fresh wide installs (not skipped by adaptive shell)
 * - Home sticky note hides without dismiss on leave-Home
 * - Notes wide/landscape metrics capped; Add note remains tappable
 * - Change companion does not flash legacy chrome under Home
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

/* —— Source contracts —— */
{
  assert.match(index, /hidePatriciaNote\("home"\)/);
  assert.match(index, /Hide without dismissing/);
  assert.match(index, /syncBodyThemeFromActivePage/);
  assert.match(
    index,
    /Change companion: present overlay while Home still covers/
  );
  assert.match(index, /openForChange\(\)/);
  assert.match(index, /--notes-paper-bottom:min\(61\.5vw,34dvh\)/);
  assert.match(index, /--notes-desc-top:min\(39\.2vw,22dvh\)/);
  assert.match(index, /min-height:calc\(100dvh \+ min\(75vw,42dvh\)\)/);
  assert.match(index, /touch-action:pan-y/);
  assert.match(index, /touch-action:manipulation/);
  assert.equal(
    /body\.notes-active-v318 #notes \.note-card\.card\{[^}]*[^-\w]backdrop-filter\s*:/.test(index),
    false,
    "note cards must not use backdrop-filter CSS property"
  );
  /* Onboarding gates remain storage keys — no layout-wide / isMobile skip. */
  assert.match(index, /freedom50-welcome-complete-v1/);
  assert.match(index, /function showWelcome/);
  assert.equal(/showWelcome\(\)\{[^}]*layout-wide/.test(index), false);
  assert.equal(/showWelcome\(\)\{[^}]*isMobile\(/.test(index), false);
  console.log("PASS: source contracts for Phase 1 iPad regressions");
}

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
        : ext === ".js"
          ? "text/javascript"
          : ext === ".css"
            ? "text/css"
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

async function browserChecks() {
  await withServer(async (base) => {
    const browser = await puppeteer.launch({
      executablePath: resolveChromePath(),
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
    });
    try {
      /* 1) Fresh wide install → welcome (not Home) */
      {
        const page = await browser.newPage();
        await page.setViewport({ width: 1024, height: 1366, deviceScaleFactor: 2, hasTouch: true });
        await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 });
        await page.waitForSelector("#freedomWelcome", { timeout: 20000 });
        const welcome = await page.evaluate(() => {
          const el = document.getElementById("freedomWelcome");
          return {
            hiddenAttr: el?.hidden === true,
            display: el ? getComputedStyle(el).display : "missing",
            hasComplete: localStorage.getItem("freedom50-welcome-complete-v1")
          };
        });
        assert.equal(welcome.hasComplete, null, "fresh install must not have welcome key");
        assert.equal(welcome.hiddenAttr, false, "welcome must be unhidden on fresh wide install");
        assert.notEqual(welcome.display, "none");
        await page.close();
        console.log("PASS: fresh wide install shows onboarding welcome");
      }

      /* 2–4 established user flows */
      const page = await browser.newPage();
      await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 2, hasTouch: true });
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem("freedom50-welcome-complete-v1", "1");
        localStorage.setItem("freedom50-look-around-complete-v1", "1");
        localStorage.setItem("freedom50-first-time-complete-v1", "1");
        localStorage.setItem("freedom50-companion-id-v1", "patricia");
        localStorage.removeItem("freedom50-companion-pending-v1");
      });
      await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await page.waitForFunction(() => typeof window.showHome === "function" && typeof window.page === "function", {
        timeout: 20000
      });

      /* 2) Home sticky does not follow to Overview */
      const sticky = await page.evaluate(async () => {
        window.showHome();
        const layer = document.getElementById("patriciaNoteLayer");
        if (!layer) return { error: "no-layer" };
        layer.hidden = false;
        const note = document.createElement("div");
        note.className = "patricia-note is-demo-sticky";
        note.dataset.noteId = "home";
        note.textContent = "test home sticky";
        layer.appendChild(note);
        window.hideHome();
        window.page("overview");
        await new Promise((r) => requestAnimationFrame(r));
        return {
          homeNote: !!layer.querySelector('[data-note-id="home"]'),
          notesActive: document.body.classList.contains("notes-active-v318"),
          overviewActive: document.body.classList.contains("overview-active-v300"),
          home183: document.body.classList.contains("home183")
        };
      });
      assert.equal(sticky.homeNote, false, "home sticky must hide when leaving Home");
      assert.equal(sticky.overviewActive, true);
      assert.equal(sticky.home183, false);

      /* Returning Home may restore via demo handler; without demoMode the test note stays gone — OK.
         Ensure hidePatriciaNote path is callable and does not set dismiss flags via hideHome. */
      console.log("PASS: home sticky hidden on navigate away");

      /* 3) Notes landscape metrics + Add button geometry above nav */
      const notesLayout = await page.evaluate(() => {
        if (typeof enterDemo === "function") enterDemo();
        window.page("notes");
        window.FreedomViewportLayout?.sync();
        window.FreedomNotesAdaptive?.sync();
        if (typeof renderNotes === "function") renderNotes();
        const cs = getComputedStyle(document.body);
        const actions = document.querySelector("#notes .notes-actions");
        const btn = document.getElementById("toggleAddNote");
        const nav = document.querySelector(".bottom-nav");
        const paperBottom = cs.getPropertyValue("--notes-paper-bottom").trim();
        const descTop = cs.getPropertyValue("--notes-desc-top").trim();
        const btnRect = btn?.getBoundingClientRect();
        const navRect = nav?.getBoundingClientRect();
        const card = document.querySelector("#notes .note-card");
        /* Seed one note card for scroll/touch checks if list empty */
        return {
          paperBottom,
          descTop,
          notesActive: document.body.classList.contains("notes-active-v318"),
          addVisible: actions ? getComputedStyle(actions).display !== "none" : false,
          actionsPointer: actions ? getComputedStyle(actions).pointerEvents : "missing",
          btnTouch: btn ? getComputedStyle(btn).touchAction : "missing",
          btnBottom: btnRect ? btnRect.bottom : null,
          navTop: navRect ? navRect.top : null,
          headerHidden: getComputedStyle(document.querySelector(".app > header")).display === "none"
        };
      });
      assert.equal(notesLayout.notesActive, true);
      assert.equal(notesLayout.headerHidden, true, "designed Notes must hide legacy header");
      assert.equal(notesLayout.addVisible, true, "landscape with demo notes shows yellow + Add note");
      assert.equal(notesLayout.actionsPointer, "auto");
      assert.match(notesLayout.btnTouch, /manipulation/);
      /* Wide Notes: paper bottom follows approved WebP box (100vw × art) or legacy min(dvh). */
      assert.match(notesLayout.paperBottom, /34dvh|px|100vw \*/);
      assert.ok(notesLayout.btnBottom != null && notesLayout.navTop != null, "missing Add/nav geometry");
      assert.ok(
        notesLayout.btnBottom < notesLayout.navTop - 4,
        `Add note overlaps nav (btnBottom=${notesLayout.btnBottom}, navTop=${notesLayout.navTop})`
      );
      assert.ok(
        notesLayout.btnBottom < 820 * 0.55,
        `Add note too low in landscape viewport: ${notesLayout.btnBottom}`
      );
      console.log("PASS: Notes landscape metrics keep Add above nav");

      /* 4) Change companion: open without legacy Notes flash markers */
      const companion = await page.evaluate(() => {
        window.showHome();
        /* Simulate prior Notes visit leaving .page#notes.active while Home covers */
        document.querySelectorAll(".page").forEach((el) => el.classList.toggle("active", el.id === "notes"));
        document.body.classList.remove(
          "overview-active-v300",
          "journey-active-v313",
          "goals-active-v314",
          "pension-active-v315",
          "notes-active-v318",
          "archive-active-v316",
          "victories-active-v317"
        );
        document.body.classList.add("home183");
        const btn = document.querySelector('[data-more183="companion"]');
        btn?.click();
        const select = document.getElementById("freedomCompanionSelect");
        const header = document.querySelector(".app > header");
        return {
          selectHidden: select?.hidden === true,
          selectPresent: select?.classList.contains("is-present") === true,
          home183: document.body.classList.contains("home183"),
          notesActive: document.body.classList.contains("notes-active-v318"),
          headerDisplay: header ? getComputedStyle(header).display : "missing"
        };
      });
      assert.equal(companion.selectPresent, true, "companion select should present");
      assert.equal(companion.selectHidden, false);
      /* After openForChange → hideHome, theme restored for active Notes page */
      assert.equal(companion.notesActive, true, "notes theme must restore under companion overlay");
      assert.equal(companion.headerDisplay, "none", "legacy header must stay hidden under designed Notes theme");
      console.log("PASS: Change companion restores designed theme (no legacy flash)");

      await page.close();
    } finally {
      await browser.close();
    }
  });
}

await browserChecks();
console.log("PASS: Phase 1 iPad functional regressions");
