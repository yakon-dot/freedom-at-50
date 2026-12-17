# V2 Phase 04 — Journey, Goals & Pension iPad adaptive layout (approved)

**Status:** Visually approved — Journey, Goals, and Pension (portrait + landscape). **Scope:** iPad wide (`layout-wide`) on Freedom Dev Debug; iPhone behaviour unchanged. Overview and Notes are out of scope.

**Master references**

- **Layout & interaction:** Journey (`FreedomJourneyAdaptive`, inline portrait expand, landscape grid + drawer).
- **Drawer styling (Phase 05 target):** Pension drawer — readability, surfaces, footer treatment.

**Visual references:** `V2 Design Assets/Adaptive Layout References/` — Journey refs `01–03`; Goals/Pension follow the same portrait column and landscape grid/drawer pattern unless a tab-specific offset is noted below.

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

Phase 04 browser tests include **iOS screen mismatch** (landscape `screen.*` with portrait viewport), **single-column geometry**, **portrait chevron expand/collapse**, **landscape drawer open/close/selection**, rotation drafts, and iPhone no-adaptive checks.

---

## Orientation detection (required)

WKWebView on iPad often reports `screen.width > screen.height` while the UI is portrait. Patricia phone-landscape logic must stay screen-based.

- **`FreedomViewportLayout.isAdaptiveLayoutLandscape()`** — on wide devices, uses layout viewport (`innerWidth` vs `innerHeight`) and `(orientation: landscape)`; phones still use `isLandscapeOrientation()` (screen edges).
- **`journeyAdaptiveMode` / `goalsAdaptiveMode` / `pensionAdaptiveMode`** call `isAdaptiveLayoutLandscape()` only (do not treat screen landscape alone as iPad landscape).

Portrait must never get landscape grid, hidden card bodies, or drawer-only taps.

---

## Shared portrait rules (Journey, Goals, Pension — approved)

| Decision | Value |
|----------|--------|
| Cards per row | **One** — centred single column |
| Content column | **65vw** (~17.5% side margins) |
| Eyebrow | **Hidden** on adaptive portrait |
| Hero | Headline **#E5E0D8**, subtitle **#B8B4AF**; landscape-matched type scale |
| Cards | **Inline** expand/collapse (same interaction model as iPhone); expanded content pushes following cards down |
| Drawer | **None** in portrait |
| Landscape summary card titles | `clamp(17px, 1.5vw, 19px)`, weight **780** (Journey master typography) |

Portrait list CSS enforces `flex` single column and inline `.card-body-wrap` show/hide when collapsed.

---

## Journey (approved — unchanged master)

### Portrait

| Decision | Value |
|----------|--------|
| Card stack offset | **~11.5vh** below hero |
| Control row | Monthly commitment + **+ Add journey** **right-aligned**; compact pill + matching Add button height |

### Landscape

| Decision | Value |
|----------|--------|
| Closed grid | **63.2%** pane width, **2 columns**; bodies hidden in grid; chevron opens drawer |
| Open layout | **65vw** main + **35vw** drawer; `.freedom-adaptive-selected`; drawer footer Save / Archive / Delete |

---

## Goals (approved)

### Portrait

| Decision | Value |
|----------|--------|
| Card stack offset | **~12.5–14.5vh** (`clamp(12.5vh, 13.5vh, 14.5vh)`) — boat, pier, cabin clearance |
| Control row | Monthly savings summary **immediately left of** **+ Add goal**; **right-aligned**; matched heights |
| Control surfaces | Neutral charcoal glass: `rgba(18,20,24,.50)`, **12px** blur, subtle border; text tuned for wallpaper contrast (Journey-like glass, not solid pills) |
| Column | **65vw** single column only |

### Landscape

| Decision | Value |
|----------|--------|
| Vertical stack | Actions + grid **~8vh** top margin (tune for cabin/lantern/pier when drawer closed) |
| Control row | Summary pill **left of** Add goal on the **right** (same row, `flex-end`) |
| Grid | **2 columns**, **63.2%** closed pane; circular **down chevron** top-right on every collapsed grid card (Journey chevron styling); opens drawer |
| Open layout | **65vw** + **35vw** drawer; selection chrome; footer includes **Archive** where applicable |

---

## Pension (approved)

### Portrait

| Decision | Value |
|----------|--------|
| Card stack offset | **~10.5vh** — tree / horizon (layout visually approved; do not change offsets without design sign-off) |
| Column & expand | Same shared portrait rules as Journey |

### Landscape

| Decision | Value |
|----------|--------|
| Grid & drawer | Same pattern as Journey/Goals; **drawer is the Phase 05 styling master reference** |
| Typography & chevrons | Landscape title weight **780**; grid chevrons restored (drawer open from chevron/head) |

---

## Architecture (preserved)

- `FreedomJourneyAdaptive` / `FreedomGoalsAdaptive` / `FreedomPensionAdaptive` — mode (`phone` \| `portrait` \| `landscape`), selection, in-memory `drafts` (not persisted).
- Drawers: `#journeyAdaptiveDrawer*`, `#goalsAdaptiveDrawer*`, `#pensionAdaptiveDrawer*` — body scroll, footer actions, document close control; `remountDrawer` on selection.
- Shared selection: `.freedom-adaptive-selected` (peach accent on Journey; same hook for Goals/Pension landscape grid).

---

## Rotation & unsaved edits

- **Landscape → portrait:** Capture selected/drafts, close drawer, expand inline where applicable; replay drafts on render.
- **Portrait → landscape:** Capture expanded inline drafts, clear drawer selection.
- **Phone:** Adaptive off; tab-specific phone layouts unchanged.
- Field commit semantics unchanged (`test-unsaved-edit-draft.mjs`).

---

## Phase 05 — agreed design direction (document only; not implemented)

Do not start Phase 05 implementation until explicitly scheduled. Direction:

1. **Drawer master:** Pension landscape drawer — styling, contrast, footer readability.
2. **Surfaces:** Neutral charcoal backgrounds; reduce wallpaper bleed through cards.
3. **Sections:** Replace sage and peach **section fills** with **coloured headings** and **thin coloured underlines** (structure without heavy tinted panels).
4. **Glass:** Final card glass / depth system (Phase 04 uses approved interim surfaces).
5. **Layout master:** Journey remains the reference for adaptive **layout and interaction** (portrait column, landscape grid, drawer behaviour, rotation drafts).

---

## Explicitly out of scope (Phase 04)

- Overview, Notes, Home adaptive layouts
- Production iPad ship (Release stays iPhone-only until adaptive UI is approved for production)
- Wallpaper asset edits, navigation redesign
- Phase 05 implementation

---

## Key source locations

- CSS: `index.html` — `Phase 04 Journey / Goals / Pension adaptive layout`
- Orientation: `index.html` — `FreedomViewportLayout.isAdaptiveLayoutLandscape`
- Logic: `FreedomJourneyAdaptive`, `FreedomGoalsAdaptive`, `FreedomPensionAdaptive`; `renderLoans`, `renderGoals`, `renderPensions`
- Tests: `scripts/test-adaptive-layout-phase04.mjs`