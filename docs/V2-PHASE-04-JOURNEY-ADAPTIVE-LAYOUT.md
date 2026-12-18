# V2 Phase 04 — Journey, Goals, Pension, Overview & Notes iPad adaptive layout (approved)

**Status:** Visually approved — Journey, Goals, Pension, Overview, and **Notes** (portrait + landscape) on iPad wide (`layout-wide`), Freedom Dev Debug. **Notes supporting text** (`.notes-hero-desc`) positioning is **approved and locked** (18 Dec 2026 simulator). Home adaptive remains out of scope.

**Master references**

- **Layout & interaction:** Journey (`FreedomJourneyAdaptive`, inline portrait expand, landscape grid + drawer).
- **Drawer styling (Phase 05 target):** Pension drawer — readability, surfaces, footer treatment.
- **Overview:** No drawer; centred landscape grid only; existing card links and financial summaries unchanged.

**Visual references:** `V2 Design Assets/Adaptive Layout References/` — Journey refs `01–03`; Goals/Pension/Overview follow the portrait column and (where applicable) landscape grid patterns unless a tab-specific offset is noted below.

**Regression (run before ship / merge):**

```bash
npm run test:adaptive-layout-phase04
npm run test:adaptive-shell-phase1
npm run test:phase1-ipad-regressions
npm run test:viewport-layout-phase0
npm run test:wallpapers-phase03
npm run test:capacitor-web
npm run test:ios-dev-identity
# with local static server on 127.0.0.1:8765:
node scripts/test-unsaved-edit-draft.mjs
node scripts/test-notes-save-scroll.mjs
node scripts/test-notes-add-button-above-cards.mjs
node scripts/test-notes-landscape-grid.mjs
```

Phase 04 browser tests include **iOS screen mismatch**, **single-column geometry**, **portrait expand/collapse** (Journey/Goals/Pension/**Notes**), **landscape drawer** (Journey/Goals/Pension/**Notes**), **Overview centred grid + equal margins**, **card navigation** (`data-page-link`), **Notes rotation drafts** (portrait↔landscape), **Notes closed 3-col / open 2-col grid**, **landscape create placeholder + portrait absence**, **portrait in-flow Add note scroll**, and iPhone no-adaptive checks. Notes save/scroll behaviour is covered by dedicated browser tests on phone viewport.

---

## Orientation detection (required)

WKWebView on iPad often reports `screen.width > screen.height` while the UI is portrait. Patricia phone-landscape logic must stay screen-based.

- **`FreedomViewportLayout.isAdaptiveLayoutLandscape()`** — on wide devices, **layout viewport wins** (`innerWidth` vs `innerHeight`) so portrait UI is never treated as landscape when WKWebView keeps `screen.width > screen.height`; falls back to `(orientation: landscape)` only on ties. Phones still use `isLandscapeOrientation()` (screen edges).
- **`journeyAdaptiveMode` / `goalsAdaptiveMode` / `pensionAdaptiveMode` / `overviewAdaptiveMode`** call `isAdaptiveLayoutLandscape()` only.

Portrait must never get landscape grid, hidden card bodies, or drawer-only taps (financial tabs).

---

## Shared portrait rules (financial tabs — approved)

| Decision | Value |
|----------|--------|
| Cards per row | **One** — centred single column |
| Content column | **65vw** (~17.5% side margins) |
| Eyebrow | **Hidden** on adaptive portrait |
| Hero | Journey-matched adaptive type scale; see **header positioning** per tab below |
| Cards | Inline expand/collapse (iPhone model); drawer **none** in portrait |
| Landscape summary card titles | `clamp(17px, 1.5vw, 19px)`, weight **780** |

---

## Journey (approved — layout & interaction master)

### Portrait

| Decision | Value |
|----------|--------|
| Card stack offset | **~11.5vh** below hero |
| Control row | Monthly commitment + **+ Add journey** **right-aligned** |

### Landscape

| Decision | Value |
|----------|--------|
| Closed grid | **63.2%** pane width, **2 columns**; chevron → drawer |
| Open layout | **65vw** main + **35vw** drawer |

---

## Goals (approved)

### Portrait

| Decision | Value |
|----------|--------|
| Card stack offset | **clamp(12.5vh, 13.5vh, 14.5vh)** |
| Controls | Monthly summary + Add goal, right-aligned; glass charcoal **50%** |

### Landscape

| Decision | Value |
|----------|--------|
| Stack offset | **~8vh**; controls on one row (summary left of Add goal) |
| Grid | 2 columns, chevrons → drawer |

---

## Pension (approved)

### Portrait

| Decision | Value |
|----------|--------|
| Card stack offset | **~10.5vh** |
| Column & expand | Shared portrait rules |

### Landscape

| Decision | Value |
|----------|--------|
| Grid & drawer | Journey pattern; **Phase 05 drawer styling master** |

---

## Notes (approved — locked)

**Wallpaper:** Approved assets only — `assets/wallpapers/notes-portrait.webp` and `notes-landscape.webp` (`body.freedom-wide-device.notes-active-v318::before`, `background-size: cover`, `center center`). No CSS or bundle changes to those files in Phase 04 Notes work.

**Lettering:** The painted “notes” title and underline remain part of the approved WebP. **Genuine SVG vectorisation of the Notes lettering is deferred to Phase 06** (do not wire `notes-lettering-*.svg` overlays in Phase 04).

### Supporting text (approved offsets — do not retune without visual sign-off)

Implemented on **iPad wide only** (`body.freedom-wide-device.notes-active-v318`). `.notes-hero` is an inert shell; **`.notes-hero-desc`** is `position: fixed` and self-positions.

| Orientation | Horizontal box | `top` (locked) |
|-------------|----------------|----------------|
| Portrait | `left: 29.95vw`, `width: 38.09vw` | `calc(env(safe-area-inset-top, 0px) + 15.14dvh - 3.83dvh)` |
| Landscape | `left: 10.74vw`, `width: 26.37vw` | `calc(env(safe-area-inset-top, 0px) + 20.83dvh - 4.9dvh)` |

| Decision | Value |
|----------|--------|
| Font / lines | `clamp(22.8px, 6.06vw, 25.8px)`, `line-height: 1.25`, two `.notes-desc-line` blocks centred |
| Clipping | **None** — `overflow: visible`, no `max-height` on `.notes-hero-desc` |
| Stack metrics | `--notes-paper-bottom` from art box on wide body (Add note / list only; wallpaper locked above) |

### Portrait / landscape layout (approved — 18 Dec 2026)

| Decision | Value |
|----------|--------|
| Portrait column | **65vw** centred; inline expand/collapse (iPhone model); drawer hidden |
| Portrait **+ Add note** | Yellow pill **in document flow** above `#notesList` (not fixed/sticky); scrolls with cards; right-aligned with card stack |
| Landscape, drawer **closed** | **3 equal columns**, grid **75vw** centred (**12.5%** side margins); collapsed grid cards with **3-line** preview + checklist preview |
| Landscape, drawer **open** | **2 columns** (unchanged proportions); **65vw** main + **35vw** drawer; yellow **+ Add note** fixed above grid |
| Drawer | `#notesAdaptiveDrawer` **35vw**, shell `#FFF0D0`; ivory inner `#FFFBF2`; edit-on-open; Save / Cancel / Pin / Delete; grid selection ring (`.is-notes-grid-selected`) |
| Drawer shadow | **No clip** — `.notes-drawer-shadow-host` + inner scroll on `.notes-drawer-scroll-area`; single warm downward shadow `0 7px 10px -5px rgba(145, 105, 50, 0.20)` |
| Landscape compose | **50vw** centred overlay (`.freedom-notes-compose-open`); grid stays put behind |
| Portrait collapse while editing | `toggleNoteCollapsedInline` preserves in-memory drafts until save |
| iPhone | Unchanged — no `freedom-notes-adaptive-*` classes; phone uses portrait Notes stack + existing scroll/save tests |

### Landscape create placeholder (approved — closed grid only)

Rendered only when: **iPad wide**, **landscape**, **drawer closed**, **fewer than three** saved notes. **Never** in portrait or on iPhone.

| Decision | Value |
|----------|--------|
| Copy | **0 notes:** “Create your first note”; **1–2 notes:** “Create a note” |
| Visual | Background `#FBF0DA`, ink/icon `#91765C`, Caveat label, dashed taupe border, circled **+**, subtle warm shadow |
| Yellow **+ Add note** | **Hidden** while placeholder is shown (creation via placeholder or compose overlay) |
| Height | **Dynamic** — `FreedomNotesAdaptive.syncCreatePlaceholderHeight()` matches **rendered height of the immediately preceding note** in DOM order (same row, cell to the left); compact internal gap/icon when short. **No notes:** standard landscape card **min-height** only. Does **not** stretch neighbour cards. |
| Tap | Opens same compose flow as **+ Add note** (landscape overlay) |

### Rotation & re-render

`FreedomNotesAdaptive.sync()` calls `renderNotes()` when adaptive **mode changes**, so portrait rotation removes placeholder DOM and restores yellow **+ Add note**. Unsaved in-memory drafts survive portrait↔landscape (see tests).

---

## Overview (approved — locked)

**No detail drawer.** Card `data-page-link` navigation and all financial calculations unchanged. Blue Overview wallpaper (`overview-active-v300`) unchanged.

### Portrait (locked)

| Decision | Value |
|----------|--------|
| Column | **65vw** centred; single column of summary cards |
| Header | Headline + supporting text **~10vh** lower via `padding-top: clamp(calc(10vh + 28px), …)`; headline/subcopy spacing unchanged |
| Hero → first card | **`clamp(50px, 55px, 60px)`** between supporting text and first card |
| Cards | Existing widths, order, spacing and v300 card styling preserved |

### Landscape (locked)

| Decision | Value |
|----------|--------|
| Grid | **2 equal columns**, **63.2%** pane width, **centred** in viewport (`margin-inline: auto`); **no drawer reservation** |
| Incomplete rows | **Left-aligned** within the centred grid (`justify-content: start`) |
| Vertical composition | Hero + grid moved down together **`clamp(7vh, 8vh, 9vh)`** on main; hero-to-cards gap unchanged (`margin-top` on `.overview-cards` as Journey landscape) |
| Wrapper | `.overview-mobile` flex column `align-items: center` so hero and grid share one centred block |

---

## Phase 04 typography review (decisions only — not implemented)

Final typography pass is **documentation for review**; do not ship these until scheduled:

1. **Header positioning is page-specific and orientation-specific** — each wallpaper composition needs its own vertical offsets (not one shared `vh` across tabs).
2. **Journey, Goals and Pension** each require an individual header positioning review (portrait and landscape).
3. **Overview header positioning is approved and locked** (see tables above).
4. **Typography consistency** across financial tabs (scale, weight hierarchy) remains the goal, but **vertical position** must respect each wallpaper.
5. **Phase 05 colour polish (deferred):** softer headline colour and improved supporting-text contrast — document only; no implementation in Phase 04.

---

## Architecture (preserved)

- `FreedomJourneyAdaptive` / `FreedomGoalsAdaptive` / `FreedomPensionAdaptive` / **`FreedomNotesAdaptive`** — mode, selection, in-memory `drafts`.
- `FreedomOverviewAdaptive` — mode + body classes only; **no selection, no drawer**.
- Drawers: `#journeyAdaptiveDrawer*`, `#goalsAdaptiveDrawer*`, `#pensionAdaptiveDrawer*`, **`#notesAdaptiveDrawer*`**.

---

## Rotation & unsaved edits

- Financial tabs: landscape ↔ portrait draft rules unchanged (`test-unsaved-edit-draft.mjs`).
- Overview: layout-only sync on resize/orientation; no drafts.

---

## Phase 05 — agreed design direction (document only; not implemented)

1. Pension landscape drawer — styling master.
2. Neutral charcoal surfaces; less wallpaper bleed through cards.
3. Section fills → coloured headings + thin underlines.
4. Final glass / depth system.
5. Journey remains layout & interaction master for financial tabs.
6. Typography colour/contrast polish (see Phase 04 typography review above).

**Phase 05.2 — Card management** (confirmed requirements; **not implemented** in Phase 04): see [V2-PHASE-05.2-CARD-MANAGEMENT.md](./V2-PHASE-05.2-CARD-MANAGEMENT.md).

---

## Phase 06 — deferred (document only)

1. **Genuine SVG vectorisation** of the Notes wallpaper lettering (“notes” title + underline) — replace raster-only header art with accessible, scalable vectors while preserving approved visual composition.

---

## Explicitly out of scope (Phase 04)

- Home adaptive layouts
- Production iPad ship (Release stays iPhone-only until approved)
- Wallpaper asset file changes (approved WebPs locked)
- Navigation redesign
- Phase 05 / Phase 06 implementation
- Overview / financial tab typography colour changes (Phase 05)

---

## Key source locations

- CSS: `index.html` — Phase 04 Journey / Goals / Pension / Overview / **Notes** adaptive blocks (Notes supporting text ~2821–2860 on wide)
- Orientation: `FreedomViewportLayout.isAdaptiveLayoutLandscape`
- Logic: `FreedomJourneyAdaptive`, `FreedomGoalsAdaptive`, `FreedomPensionAdaptive`, `FreedomOverviewAdaptive`, **`FreedomNotesAdaptive`**
- Tests: `scripts/test-adaptive-layout-phase04.mjs`, `scripts/test-adaptive-shell-phase1.mjs`, `scripts/test-notes-landscape-grid.mjs`, `scripts/test-notes-save-scroll.mjs`, `scripts/test-notes-add-button-above-cards.mjs`