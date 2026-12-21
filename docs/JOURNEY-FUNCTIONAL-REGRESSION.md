# Journey functional regression checklist

Permanent functional matrix for Freedom Journey.

**Visual (locked):** Dorota approved Journey on **iPhone** (prior) and **iPad portrait + landscape** — **21 Dec 2026**. **Do not change** approved glass, wallpapers, or iPad Journey layout without a new review. Journey is the **adaptive layout master** for wide tabs; Goals is the **internal card styling master** (see [`PHASE-05.1-JOURNEY-GOALS-APPROVED-21-DEC-2026.md`](PHASE-05.1-JOURNEY-GOALS-APPROVED-21-DEC-2026.md)).

This document is **behaviour and data**; automation codes below describe what is covered, not visual sign-off.

## How to run

| Layer | Command |
|--------|---------|
| iPad adaptive + many Journey flows | `npm run test:adaptive-layout-phase04` |
| Journey gap suite (create, reorder, archive, delete, forecast, persistence) | `npm run test:journey-functional-regression` |
| iPhone repayment / Save / validation | `node scripts/test-journey-repayment-save.mjs` (needs static server on :8765) |
| iPhone repayment limits | `node scripts/test-journey-repayment-max.mjs` |
| Draft-until-save | `node scripts/test-unsaved-edit-draft.mjs` |

Before manual visual review: run applicable commands above + `npm run cap:ipad-sim` when the native bundle changed.

## Legend

| Code | Meaning |
|------|--------|
| **P04** | Covered by `test:adaptive-layout-phase04` |
| **JFR** | Covered by `test:journey-functional-regression` |
| **JRS** | Covered by `test-journey-repayment-save.mjs` |
| **JRM** | Covered by `test-journey-repayment-max.mjs` |
| **UED** | Covered by `test-unsaved-edit-draft.mjs` |
| **—** | Not automated; manual or limitation |

## Feature matrix (iPhone / iPad portrait / iPad landscape)

### Shell & adaptive

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Non-adaptive vs adaptive modes | P04 | P04 | P04 | P04 |
| Portrait 65% column | — | P04 | — | P04 |
| Landscape grid + drawer | — | — | P04 | P04 |
| Selection ring only with drawer | — | — | P04 | P04 |
| Rotation draft + ring clear | — | P04 | P04 | P04 |

### Card list

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Expand / collapse | JRS/UED | P04 | P04 | mixed |
| **Add journey** | JFR | JFR | — | JFR |
| **Reorder (long-press drag)** | JFR | — | — | JFR (iPhone only) |
| Demo grid + drawer | — | P04 | P04 | P04 |

### Fields & plan

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Name / payment / date Save | UED | P04 | P04 | mixed |
| Draft until Save | UED | P04 | P04 | mixed |
| **Forecast after Save** | JFR | JFR | JFR | JFR |
| Payoff mode toggle (preview) | UED | — | — | UED |
| Native Freedom date picker | — | — | — | limitation |

### Correct balance

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Toggle + Save correction | JFR | P04 | JFR | mixed |
| Three-surface balance sync | P04 | P04 | P04 | P04 |

### Money movements

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Add repayment | JRS | — | P04 | mixed |
| Save + repayment | JRS | P04 | P04 | mixed |
| Over-balance / invalid | JRS/JRM | JFR | JFR | mixed |
| Double-apply guard | JRS | — | — | JRS |

### Footer

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| Save + portrait collapse | P04 | P04 | — | P04 |
| Save + drawer stays open | — | — | P04 | P04 |
| **Archive** | JFR | P04¹ | P04¹ | JFR / shell¹ |
| **Delete** | JFR | P04¹ | P04¹ | JFR / shell¹ |

¹ P04 confirms footer controls exist in landscape drawer; **end-to-end archive/delete on iPad** is not automated yet (see outstanding).

### Persistence

| Feature | iPhone | iPad P | iPad L | Automation |
|---------|--------|--------|--------|------------|
| **Reload localStorage** | JFR/JRS | JFR | — | JFR |
| Clear draft on save (per index) | P04 | P04 | P04 | P04 |

## Outstanding (functional — not merged into “pass”)

Track until covered by automation or explicit manual QA:

| Item | Status | Notes |
|------|--------|--------|
| **iPad card reordering** | Open | `setupLoanReorder` does not wire on wide/iPad widths; only **iPhone** long-press reorder is in **JFR**. Manual iPad QA or future test when reorder is enabled on tablet. |
| **Archive / Delete on iPad** | Open | **JFR** exercises archive/delete on **iPhone** only. **P04** asserts landscape drawer footer buttons; portrait adaptive and full data moves on iPad still need manual or scripted verification. |
| **Native Freedom date picker** | Open | No automated coverage of iOS `showPicker()` / month wheel; value + Save persistence covered elsewhere. Verify on simulator and device. |
| **Physical iPhone testing** | Open | Puppeteer + iPad sim do not replace real iPhone (Dynamic Island scroll overlap, haptics, keyboards, WKWebView). See [OPEN-ISSUES](V2-PHASE-05.1-OPEN-ISSUES.md). |

## Testing limitations (not marked as pass)

These remain **manual** or **out of scope** for headless automation:

- **Companion / celebration overlays** — only subset exercised via repayment-save milestone/completion on iPhone.
- **Card exit animations** — archive/delete use reduced-motion friendly paths in tests; full motion timing not asserted.
- **WKWebView-only quirks on physical device** — `cap:ipad-sim` confirms bundle install, not per-control native UI on iPhone hardware.
- **Monthly summary card** aggregation — not in automated matrix.
- **Completed / dormant / victory close-chapter** flows — not fully automated.

Update this doc when new scenarios are added to `scripts/test-journey-functional-regression.mjs` or phase04.