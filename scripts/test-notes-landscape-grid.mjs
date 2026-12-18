/**
 * Notes iPad landscape: 3-col closed grid, create placeholder (<3 notes), 2-col + Add when drawer open.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { once } from "events";
import puppeteer from "puppeteer-core";

const index = fs.readFileSync("index.html", "utf8");
assert.match(index, /repeat\(3,minmax\(0,1fr\)\)/);
assert.match(index, /width:75vw/);
assert.match(index, /note-create-placeholder/);
assert.match(index, /freedom-notes-landscape-placeholder/);
assert.match(index, /notesCreatePlaceholderHtml/);
assert.match(index, /Create your first note/);
assert.match(index, /Create a note/);
assert.match(index, /#FBF0DA/);
assert.match(index, /#91765C/);
assert.match(index, /syncNotesLandscapeCreatePlaceholderHeight/);
console.log("PASS: Notes landscape 3-col + placeholder source contracts");

function resolveChromePath() {
  const candidates = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return candidates.find(p => fs.existsSync(p));
}

function noteFixture(id, title, createdAt) {
  return {
    id,
    title,
    body: `${title} — preview line one.\nSecond line of preview text.`,
    color: "yellow",
    pinned: false,
    collapsed: true,
    editing: false,
    createdAt,
    checklist: []
  };
}

function stateWithNoteCount(n) {
  const notes = [];
  for (let i = 0; i < n; i++) {
    notes.push(
      noteFixture(
        `note-${i}`,
        `Note ${i + 1}`,
        new Date(2026, 5, 20 - i).toISOString()
      )
    );
  }
  return {
    loans: [],
    customGoals: [],
    pensions: [],
    notes,
    hiddenBuiltInGoals: { houseFund: true, holidayFund: true, personalSavings: true }
  };
}

const root = process.cwd();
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

const chrome = resolveChromePath();
assert.ok(chrome, "Chrome required");
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox"]
});

const seedOnboarding = `() => {
  localStorage.setItem("freedom50-welcome-complete-v1", "1");
  localStorage.setItem("freedom50-look-around-complete-v1", "1");
  localStorage.setItem("freedom50-first-time-complete-v1", "1");
}`;

const alignLandscape = `() => {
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
  window.FreedomViewportLayout?.sync();
  window.FreedomNotesAdaptive?.sync();
}`;

async function landscapeNotesPage(page, noteCount) {
  await page.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(st => {
    localStorage.setItem("freedom50-welcome-complete-v1", "1");
    localStorage.setItem("freedom50-look-around-complete-v1", "1");
    localStorage.setItem("freedom50-first-time-complete-v1", "1");
    localStorage.setItem("freedom50-mobile-v1", st);
  }, JSON.stringify(stateWithNoteCount(noteCount)));
  await page.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0" });
  await page.evaluate(seedOnboarding);
  await page.evaluate(() => window.page?.("notes"));
  await page.evaluate(alignLandscape);
  await page.evaluate(() => window.renderNotes?.());
}

function gridColCount(template) {
  return (template || "").split(/\s+/).filter(Boolean).length;
}

for (const count of [0, 1, 2, 3, 4, 6, 10]) {
  const page = await browser.newPage();
  await landscapeNotesPage(page, count);
  const snap = await page.evaluate(c => {
    const grid = document.getElementById("notesList");
    const style = grid ? getComputedStyle(grid) : null;
    const rect = grid?.getBoundingClientRect();
    const vw = window.innerWidth;
    const notes = document.querySelectorAll("#notesList .note-card[data-note-id]").length;
    const placeholder = !!document.querySelector("[data-notes-create-placeholder]");
    const addBtn = document.getElementById("toggleAddNote");
    const addVisible =
      addBtn && getComputedStyle(document.querySelector(".notes-actions")).display !== "none";
    return {
      cols: style?.gridTemplateColumns || "",
      widthRatio: rect && vw ? rect.width / vw : 0,
      leftMargin: rect?.left ?? 0,
      notes,
      placeholder,
      addVisible,
      phClass: document.body.classList.contains("freedom-notes-landscape-placeholder"),
      drawerOpen: document.body.classList.contains("freedom-notes-drawer-open")
    };
  }, count);
  assert.equal(snap.drawerOpen, false, `count ${count}`);
  assert.equal(gridColCount(snap.cols), 3, `count ${count} expected 3 columns`);
  assert.ok(Math.abs(snap.widthRatio - 0.75) < 0.03, `count ${count} width ${snap.widthRatio}`);
  assert.ok(snap.leftMargin >= 1376 * 0.1 && snap.leftMargin <= 1376 * 0.16);
  assert.equal(snap.notes, count);
  if (count < 3) {
    assert.equal(snap.placeholder, true, `count ${count} needs placeholder`);
    assert.equal(snap.phClass, true);
    assert.equal(snap.addVisible, false);
    const label = await page.evaluate(() =>
      document.querySelector(".note-create-placeholder-text")?.textContent?.trim()
    );
    assert.equal(label, count === 0 ? "Create your first note" : "Create a note");
    if (count >= 1) {
      const heights = await page.evaluate(() => {
        window.FreedomNotesAdaptive?.syncCreatePlaceholderHeight?.();
        const ph = document.querySelector("[data-notes-create-placeholder]");
        const prev = ph?.previousElementSibling;
        if (!ph || !prev?.classList.contains("note-card")) return null;
        return {
          ph: Math.round(ph.getBoundingClientRect().height),
          prev: Math.round(prev.getBoundingClientRect().height)
        };
      });
      assert.ok(heights, `count ${count} expected preceding card`);
      assert.ok(
        Math.abs(heights.ph - heights.prev) <= 2,
        `count ${count} placeholder height ${heights.ph} vs card ${heights.prev}`
      );
    }
  } else {
    assert.equal(snap.placeholder, false, `count ${count} no placeholder`);
    assert.equal(snap.phClass, false);
    assert.equal(snap.addVisible, true);
  }
  await page.close();
  console.log(`PASS: landscape closed grid — ${count} note(s)`);
}

const drawerPage = await browser.newPage();
await landscapeNotesPage(drawerPage, 4);
await drawerPage.evaluate(() => {
  document.querySelector("#notesList [data-note-chevron]")?.click();
});
await drawerPage.waitForFunction(() =>
  document.body.classList.contains("freedom-notes-drawer-open")
);
const drawerSnap = await drawerPage.evaluate(() => ({
  cols: getComputedStyle(document.getElementById("notesList")).gridTemplateColumns,
  placeholder: !!document.querySelector("[data-notes-create-placeholder]"),
  addVisible: getComputedStyle(document.querySelector(".notes-actions")).display !== "none",
  hostShadow: getComputedStyle(
    document.querySelector("#notesAdaptiveDrawerBody .notes-drawer-shadow-host")
  ).boxShadow,
  bodyOverflow: getComputedStyle(document.getElementById("notesAdaptiveDrawerBody")).overflow
}));
assert.equal(gridColCount(drawerSnap.cols), 2);
assert.equal(drawerSnap.placeholder, false);
assert.equal(drawerSnap.addVisible, true);
assert.match(drawerSnap.hostShadow, /145,\s*105,\s*50/i);
assert.equal(drawerSnap.bodyOverflow, "visible");
console.log("PASS: landscape drawer open — 2-col, Add note, warm downward shadow");

const phPage = await browser.newPage();
await landscapeNotesPage(phPage, 0);
await phPage.evaluate(() => document.querySelector("[data-notes-create-placeholder]")?.click());
await phPage.waitForFunction(() =>
  document.body.classList.contains("freedom-notes-compose-open")
);
console.log("PASS: placeholder opens compose form");

const rotPage = await browser.newPage();
await rotPage.setViewport({ width: 1376, height: 1032, isMobile: true, hasTouch: true });
await rotPage.evaluateOnNewDocument(st => {
  localStorage.setItem("freedom50-welcome-complete-v1", "1");
  localStorage.setItem("freedom50-look-around-complete-v1", "1");
  localStorage.setItem("freedom50-first-time-complete-v1", "1");
  localStorage.setItem("freedom50-mobile-v1", st);
}, JSON.stringify(stateWithNoteCount(2)));
await rotPage.goto(`http://127.0.0.1:${port}/index.html#notes`, { waitUntil: "networkidle0" });
await rotPage.evaluate(seedOnboarding);
await rotPage.evaluate(() => window.page?.("notes"));
await rotPage.evaluate(alignLandscape);
await rotPage.evaluate(() => window.renderNotes?.());
await rotPage.setViewport({ width: 1032, height: 1376, isMobile: true, hasTouch: true });
await rotPage.evaluate(() => {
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
  window.FreedomViewportLayout?.sync();
  window.FreedomNotesAdaptive?.sync();
  window.renderNotes?.();
});
const rotSnap = await rotPage.evaluate(() => ({
  mode: window.FreedomNotesAdaptive?.mode?.(),
  placeholder: !!document.querySelector("[data-notes-create-placeholder]"),
  addVisible:
    getComputedStyle(document.querySelector(".notes-actions")).display !== "none"
}));
assert.equal(rotSnap.mode, "portrait");
assert.equal(rotSnap.placeholder, false);
assert.equal(rotSnap.addVisible, true);
await rotPage.close();
console.log("PASS: portrait with 2 notes — no placeholder, yellow Add note");

await browser.close();
server.close();
console.log("PASS: Notes landscape grid + placeholder");