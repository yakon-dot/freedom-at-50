# Goals functional regression checklist

Permanent functional matrix for Freedom **Goals** (savings goals, House Pocket, built-ins, custom goals).

**Visual (locked):** Dorota approved Goals on **iPhone**, **iPad portrait**, and **iPad landscape** — **21 Dec 2026**. **Do not change** approved Goals expanded layouts, hero bands, Your Plan styling, Money Movements wiring, liquid glass on collapsed cards, or iPad Goals chrome without a new design review. Locked visual reference: [`PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md`](PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md). Financial card master tokens (future Journey alignment): [`GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md`](GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md).

This document is **behaviour and data**; automation codes describe coverage, not visual sign-off.

## How to run

| Layer | Command |
|--------|---------|
| Goals functional gaps (reorder, archive, summary, cold start, …) | `npm run test:goals-functional-regression` |
| Goals adaptive interactions (iPhone + iPad P/L) | `npm run test:goals-adaptive-interactions` |
| Goals mandatory transaction sequence (disposable custom goal) | `npm run test:goals-transaction-sequence` |
| Adaptive layout + Journey parity shell (Goals sections) | `npm run test:adaptive-layout-phase04` |
| Journey gap suite (shared-component guard) | `npm run test:journey-functional-regression` |
| Archive built-in Goals filter + restore | `node scripts/test-archive-builtin-goals.mjs` (needs `FREEDOM_BASE` or static server) |
| Presentation / modal QA (Journey + Goals) | `node scripts/test-visual-qa-journey-goals.mjs` |

Before native visual sign-off: `npm run cap:ipad-incremental` + `npm run verify:freedom-dev-env` (Freedom Dev only; do not erase review simulators).

Use **disposable** custom goals in automation (`GFR *`, `QA Tx Goal`, `QA Tx Phone`). Do not use review-simulator data for destructive tests.

## Legend

| Code | Meaning |
|------|--------|
| **GFR** | `test:goals-functional-regression` |
| **GAI** | `test:goals-adaptive-interactions` |
| **GTS** | `test:goals-transaction-sequence` |
| **P04** | `test:adaptive-layout-phase04` |
| **JFR** | `test:journey-functional-regression` |
| **ARC** | `test-archive-builtin-goals.mjs` |
| **SIM** | Native Freedom Dev on iPhone 17 / iPad Pro 13-inch simulators |
| **lim** | Genuine testing limitation (documented) |

## Feature matrix (iPhone / iPad portrait / iPad landscape)

### Shell & adaptive

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Non-adaptive vs portrait vs landscape | GAI | GAI/P04 | GAI/P04 | GAI, P04 |
| Portrait ~65% column | — | P04 | — | P04 |
| Landscape 2-col grid + drawer detail | — | — | P04 | P04 |
| Rotation: unsaved plan draft survives | — | GAI | — | GAI |

### Card list & CRUD

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Expand / collapse | GAI | GAI | P04 | mixed |
| Add custom goal | GTS | GTS | GTS | GTS |
| Rename + Save | GAI | GAI | — | GAI |
| **Reorder** (long-press) | GFR | GFR | — **lim** | GFR (not on landscape grid) |
| Custom **archive / restore / delete** | GFR | GFR | — **lim** | GFR (portrait inline); landscape drawer archive not separately scripted |
| Built-in archive filter | ARC | ARC | ARC | ARC |

### Target, plan, money

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Target toggle on/off/on | GAI | GAI | GAI | GAI |
| **No target** (no progress; toggle on) | GFR | — | — | GFR |
| Correct balance (both Save paths) | GTS | GTS | GTS | GTS, GAI |
| Add to goal / Take from goal | GTS/GAI | GAI | GTS | mixed |
| Duplicate tx guard | GTS | GTS | GTS | GTS |
| Both plan modes + forecasts + % | GAI | GTS | GTS | mixed |
| **Month input + Save** (goal date mode) | — | GFR | — | GFR |
| **Native `showPicker()` UI** | lim | lim | lim | lim (Chromium / headless cannot exercise iOS picker chrome) |
| **Monthly summary** `#goalsMonthlyAmount` | GFR | GFR | GFR | GFR |
| **Completed goal + target raise** | — | GFR | — | GFR |

### Persistence

| Feature | Automation |
|---------|------------|
| Demo session + **reload** (transactions) | GTS |
| **Cold browser start** (`localStorage`) | GFR |
| **Native app terminate / relaunch** | **lim** (use SIM manual or future WKWebView harness) |

### Journey guard

| Feature | Automation |
|---------|------------|
| No Journey regression | JFR, P04 |

## Audit result — 21 Dec 2026

Automated **interaction** suites re-run on branch `phase-05-1-journey-glass`. All listed commands **PASS** unless marked **lim**.

### PASS / FAIL / NOT TESTED

| Area | Browser automation | Native simulator |
|------|-------------------|------------------|
| Create / edit / save | **PASS** | **lim** |
| Reorder iPhone + iPad portrait | **PASS** (GFR) | **lim** |
| Reorder iPad landscape grid | **NOT TESTED** (not product-supported) | **lim** |
| No-target goals | **PASS** (GFR) | **lim** |
| Custom archive / restore / delete | **PASS** (GFR) | **lim** |
| Month plan commit | **PASS** (GFR) | **lim** |
| Native month picker UI | **lim** | **lim** |
| Monthly summary | **PASS** (GFR) | **lim** |
| Completed + target change | **PASS** (GFR) | **lim** |
| Full transaction sequence iPhone | **PASS** (GTS) | **lim** |
| Reload persistence | **PASS** (GTS) | **lim** |
| App cold start | **PASS** (GFR localStorage) | **lim** |
| Rotation unsaved drafts | **PASS** (GAI) | **lim** |
| Journey regressions | **PASS** (JFR, P04) | **lim** |
| Approved Goals visual | **PASS** (contracts + VQA) | PO sign-off 21 Dec 2026 |

## Outstanding product issues (not fixed in this phase)

| Item | Notes |
|------|--------|
| iPhone status bar / Dynamic Island overlap when scrolling | Native safe area |
| Floating Demo Mode badge overlapping content | Demo chrome |
| Unnecessary simulator launches | Dual-device incremental install |
| iPad landscape grid reorder | Intentionally disabled (`goalsAdaptiveMode() === "landscape"`) |
| Physical device / WKWebView-only | Sim + Chromium ≠ hardware |

Update this doc when new scenarios land in `test-goals-*.mjs`.