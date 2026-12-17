# V2 Phase 04 — Journey iPad adaptive layout (approved)

**Status:** Visually approved (portrait + landscape). **Scope:** Journey tab on iPad wide (`layout-wide`) only. iPhone behaviour unchanged. No portrait drawer; no other tabs in this phase.

**Visual references:** `V2 Design Assets/Adaptive Layout References/` — `01-journey-ipad-portrait-inline.png`, `02-journey-ipad-landscape-closed.png`, `03-journey-ipad-landscape-drawer-open.png`. Rules in the references README override mock detail when they conflict.

**Regression:** `npm run test:adaptive-layout-phase04` (Puppeteer + source contracts). Also run `test:adaptive-shell-phase1`, `test:phase1-ipad-regressions`, `test:wallpapers-phase03`, and `test:unsaved-edit-draft` before extending to other tabs.

---

## Architecture (preserved)

- `FreedomJourneyAdaptive` / `freedomJourneyAdaptive` — mode (`phone` | `portrait` | `landscape`), selection index, in-memory `drafts` (not persisted).
- Journey wrapped in `.freedom-adaptive-page` → `.freedom-adaptive-main`; landscape detail in `#journeyAdaptiveDrawer` (`#journeyAdaptiveDrawerBody` scroll, `#journeyAdaptiveDrawerFooter` actions inside `.loan-card` for `wireJourneyLoanRoot`).
- `remountDrawer`, document-level close on `#journeyAdaptiveDrawerClose`, `syncJourneyDrawerVerticalLayout()` when plan/money/correct-balance collapsed.
- Shared selection chrome: `.freedom-adaptive-selected` (peach border `#EFCBAA`, restrained glow). Clears when drawer closes.

---

## iPad portrait (approved)

| Decision | Value |
|----------|--------|
| Content column | **65vw**, centred equal margins |
| Eyebrow | **Hidden** (no yellow “Freedom Journey” label) |
| Hero | Landscape-matched type scale/weight; headline **#E5E0D8**, subtitle **#B8B4AF**; natural two-line wrap |
| Card stack offset | **~11.5vh** below hero (approved position — do not change without design sign-off) |
| Control row | Monthly commitment + **+ Add journey** **right-aligned**; gap `clamp(10px, 1.4vw, 14px)` |
| Monthly pill | Compact: height matches Add journey; **~42% / 198px** max width; **12px / 9px** type; **999px** radius; secondary to Add journey |
| Cards | Inline expansion (same as iPhone); card title matches landscape summary typography |
| Drawer | **None** |

---

## iPad landscape (approved)

| Decision | Value |
|----------|--------|
| Closed grid column | **63.2%** of main pane (single 20% reduction from prior closed width; not cumulative) |
| Open grid column | **65vw** main + **35vw** drawer |
| Drawer | Full height **flush right**, square outer corners; **bottom: 0** seam to nav (no wallpaper gap); frosted charcoal ~85% + ~28px blur, subtle left border; inner components opaque |
| Drawer content | Vertically centred when plan/money/correct-balance collapsed; footer **Archive / Delete / Save** with internal padding above nav only (drawer shell not shortened) |
| Summary cards | Two equal columns; collapsed bodies in grid; expand in drawer only |
| Demo control | **Exit Demo Mode** upper-right of left pane when drawer open |
| Typography / surfaces | Approved hierarchy and Phase 04 drawer surfaces (final glass card system deferred to Phase 05) |

---

## Rotation & unsaved edits

- **Landscape → portrait:** Captures draft for selected card, closes drawer, expands that journey inline; draft replayed on render.
- **Portrait → landscape:** Captures drafts for expanded inline cards, closes selection/drawer.
- **Phone:** Adaptive classes off; standard Journey v313.
- Persistent save semantics unchanged (`test:unsaved-edit-draft`).

---

## Explicitly out of scope (Phase 04)

- Goals, Overview, Pension, Notes, Home adaptive layouts
- Production iPad ship (Release still iPhone-only; Freedom Dev Debug is iPad + iPhone)
- Wallpaper edits, navigation redesign, final glass card design system (Phase 05)

---

## Key source locations

- CSS: `index.html` — block `Phase 04 Journey adaptive layout (iPad wide only)`
- Logic: `index.html` — `FreedomJourneyAdaptive`, `renderLoans` drawer mount, `onFreedomJourneyAdaptiveViewportChange`
- Tests: `scripts/test-adaptive-layout-phase04.mjs`