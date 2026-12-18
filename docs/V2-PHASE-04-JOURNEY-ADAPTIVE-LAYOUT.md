# V2 Phase 04 — Journey, Goals, Pension & Overview iPad adaptive layout (approved)

**Status:** Visually approved — Journey, Goals, Pension, and Overview (portrait + landscape). **Notes** adaptive layout implemented on `v2-development` — **pending visual approval** (yellow-paper header, scalable lettering overlay, portrait 65% inline expand, landscape 2-col + drawer). **Scope:** iPad wide (`layout-wide`) on Freedom Dev Debug. Home adaptive remains out of scope.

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
```

Phase 04 browser tests include **iOS screen mismatch**, **single-column geometry**, **portrait expand/collapse** (Journey/Goals/Pension), **landscape drawer** (financial tabs), **Overview centred grid + equal margins**, **card navigation** (`data-page-link`), rotation drafts, and iPhone no-adaptive checks.

---

## Orientation detection (required)

WKWebView on iPad often reports `screen.width > screen.height` while the UI is portrait. Patricia phone-landscape logic must stay screen-based.

- **`FreedomViewportLayout.isAdaptiveLayoutLandscape()`** — on wide devices, uses layout viewport (`innerWidth` vs `innerHeight`) and `(orientation: landscape)`; phones still use `isLandscapeOrientation()` (screen edges).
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

- `FreedomJourneyAdaptive` / `FreedomGoalsAdaptive` / `FreedomPensionAdaptive` — mode, selection, in-memory `drafts`.
- `FreedomOverviewAdaptive` — mode + body classes only; **no selection, no drawer**.
- Drawers: `#journeyAdaptiveDrawer*`, `#goalsAdaptiveDrawer*`, `#pensionAdaptiveDrawer*`.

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

---

## Explicitly out of scope (Phase 04)

- Notes, Home adaptive layouts
- Production iPad ship (Release stays iPhone-only until approved)
- Wallpaper assets, navigation redesign
- Phase 05 implementation
- Overview / financial tab typography colour changes (Phase 05)

---

## Key source locations

- CSS: `index.html` — Phase 04 Journey / Goals / Pension / **Overview** adaptive blocks
- Orientation: `FreedomViewportLayout.isAdaptiveLayoutLandscape`
- Logic: `FreedomJourneyAdaptive`, `FreedomGoalsAdaptive`, `FreedomPensionAdaptive`, **`FreedomOverviewAdaptive`**
- Tests: `scripts/test-adaptive-layout-phase04.mjs`, `scripts/test-adaptive-shell-phase1.mjs`