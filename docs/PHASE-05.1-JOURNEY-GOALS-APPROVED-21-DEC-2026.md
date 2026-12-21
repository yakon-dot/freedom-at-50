# Journey & Goals — approved iPad design handover (21 Dec 2026)

**Status:** Dorota approved **Journey** and **Goals** on **iPad portrait** and **iPad landscape** (21 Dec 2026). **iPhone** styling for both tabs remains locked from prior sign-off. **Do not change** wallpapers, glass materials, drawer shell dimensions, or formulas without a new design review.

## Master references (agents)

| Concern | Master tab | Doc |
|---------|------------|-----|
| **Adaptive shell** — portrait ~65% column, landscape 2-col grid, drawer open/close, selection ring, rotation drafts, hero/actions row, monthly pill + Add CTA | **Journey** | This doc § Adaptive layout; behaviour in [`JOURNEY-FUNCTIONAL-REGRESSION.md`](JOURNEY-FUNCTIONAL-REGRESSION.md) |
| **Internal financial card** — anthracite expanded interior, section sage/peach, inputs `#343840`, hero/progress/plan/money/footer tokens | **Goals** | [`GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md`](GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md) |
| Combined visual lock summary | Both | [`PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md`](PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md) |

---

## Adaptive layout (Journey master → Goals parity)

### iPad portrait

- Main column **~65%** centred; eyebrow + hero + **monthly summary pill** + **Add journey / Add goal** on one row (pill + gold CTA, right-aligned under hero).
- Card list **single column**, full width of column; **expand/collapse** inline (no drawer).
- **Collapsed:** glass card; **expanded:** opaque anthracite interior, glass-depth rim only on outer shell.

### iPad landscape

- Hero centred; **monthly pill + Add CTA** match Journey/Goals sizing (flex row, pill `max-width` ~198px, `margin-top` ~7–9vh).
- **2-column grid** of **collapsed-only** summary cards (`--*-landscape-pane-width` ~63% closed / ~79% with drawer open).
- **Drawer ~35vw** right: full expanded editor clone; **Save / Archive / Delete** in **drawer footer** on Goals/Journey.
- **Selection ring / peach glow** on grid card **only while drawer open**; cleared on close and on portrait rotation.
- **Demo Mode** chrome suppressed while drawer open + ~520ms after close (`freedom-demo-interaction-suppressed`).

### Save / draft behaviour (functional, not visual)

- **Portrait:** successful plan Save **collapses** expanded inline card (Journey plans; Goals equivalent).
- **Landscape:** drawer **stays open** after Save; grid remains collapsed summary.
- **Drafts:** in-memory per card key/index until Save; rotation preserves unsaved drafts; Save clears only the saved card’s draft.

---

## Collapsed card content (iPad portrait & landscape grid)

### Journey (collapsed)

| Element | Shown |
|---------|--------|
| Journey name | Yes |
| Outstanding balance (`loan-amount`) | Yes |
| Returned amount line (“X of Y”) | **No** (expanded/drawer only) |
| Progress **%** + **bar** | Yes |
| Expand chevron | Yes |

- **Bar height:** **6px** on iPad portrait collapsed and landscape grid (peach `.freedom-financial-progress` fill).
- **Glass:** locked Journey liquid glass stack (`--journey-surface-alpha` 0.30, cool rim + peach reflection).

### Goals (collapsed) — matches Journey summary pattern on iPad

| Element | Shown |
|---------|--------|
| Goal name | Yes |
| Current balance (`.goal-amount`) | Yes |
| Target line (`.goal-target`) | **No** on iPad P/L grid |
| “Current of target” (`.goal-progress-of`) | **No** on iPad P/L grid |
| Progress **%** + **bar** | Only if **target set** and target **> 0** |
| Expand chevron | Yes |

- **No target:** no % and no progress bar (iPad collapsed).
- **Typography / padding / bar position:** aligned to Journey collapsed tokens (title ~17–19px, balance ~26–30px landscape / 28px portrait, 6px bar, % right above bar).

**iPhone collapsed Goals** may still show legacy target + “of” summary — unchanged.

---

## Expanded card styling (Goals master semantics)

- **Interior:** `#0c0d0f` (`--freedom-interior-anthracite`); no wallpaper bleed.
- **Hero band (iPad portrait):** two-column head — **left:** balance + Correct balance; **right:** target controls (Goals) or Money returned + Original loan (Journey).
- **Progress (expanded):** full “returned/saved of …” + % + bar where applicable; **9px** bar height on iPad portrait expanded Journey/Goals inline.
- **Sections:** Your Plan (sage `#84BD91`), Money Movements (peach `#EFCBAA`); collapsible summaries; inputs bordered `#343840` only.
- **Footer:** Archive · Delete · Save (peach Save `#EFCBAA` / `#17150B` text).
- **Journey iPad portrait expanded:** finance pair inset from right (`loan-summary-returned-pair`) so labels stay inside progress width and clear chevron.

**Landscape drawer detail** uses the same tokens as iPad portrait expanded (`--gex-*` padding/grid on plan rows). Journey drawer: “Estimated repayment needed” / Freedom date labels top-aligned in date plan panel.

---

## Drawer behaviour (iPad landscape only)

| Action | Grid | Drawer |
|--------|------|--------|
| Tap card / chevron | Opens drawer for that record; selected card gets `freedom-adaptive-selected` | Mounts `drawerExpand` card; wires `wire*CardRoot` |
| Tap same card / close control | Selection cleared; grid re-render collapsed | Body/footer cleared; `freedom-*-drawer-open` removed |
| Save | Grid summary updates from persisted state | Stays open (landscape); footer Save feedback |
| Rotate to portrait | Drawer closed; drafts captured; portrait inline may expand with draft | — |

Goals: after drawer close, grid cards forced `is-collapsed` without `freedom-goal-expanded` (no drawer typography leak).

---

## Optional future refinement (not approved — do not implement)

- **Softer primary text:** slightly reduce contrast on primary title/balance off-whites (e.g. `#BFC0C0` band / `rgba(236,232,224,.82)`) for a gentler read on glass — **typography-only**, no layout change. Track in a future design review.

---

## Regression commands (this handover)

```bash
npm run test:adaptive-layout-phase04
npm run test:journey-functional-regression
npm run test:goals-adaptive-interactions
npm run test:goals-transaction-sequence
npm run test:goals-functional-regression
npm run test:viewport-layout-phase0
npm run test:adaptive-shell-phase1
npm run test:phase1-ipad-regressions
node scripts/test-visual-qa-journey-goals.mjs
node scripts/inspect-journey-ipad-finance-layout.mjs
node scripts/verify-goals-journey-drawer-content.mjs
npm run verify:freedom-dev-env   # after cap:ipad-incremental only
```

## Regression snapshot (21 Dec 2026 checkpoint)

| Command | Result |
|---------|--------|
| `npm run test:viewport-layout-phase0` | **PASS** |
| `npm run test:adaptive-shell-phase1` | **PASS** |
| `npm run test:phase1-ipad-regressions` | **PASS** |
| `npm run test:adaptive-layout-phase04` | **PASS** |
| `npm run test:journey-functional-regression` | **PASS** |
| `npm run test:goals-adaptive-interactions` | **PASS** |
| `npm run test:goals-transaction-sequence` | **PASS** |
| `npm run test:goals-functional-regression` | **PASS** |
| `node scripts/test-visual-qa-journey-goals.mjs` | **PASS** |
| `node scripts/inspect-journey-ipad-finance-layout.mjs` | **PASS** |
| `node scripts/verify-goals-journey-drawer-content.mjs` | **PASS** |
| `node scripts/test-unsaved-edit-draft.mjs` | **PASS** |
| `node scripts/test-journey-repayment-save.mjs` | **PASS** |
| `npm run verify:freedom-dev-env` | **PASS** (iPad review sim, post-incremental) |
| `npm run test:wallpapers-phase03` | **NOT TESTED** (no wallpaper change this pass) |
| `npm run test:capacitor-web` | **NOT TESTED** (no `www` staging change this pass) |
| `node scripts/test-archive-builtin-goals.mjs` | **NOT TESTED** (requires `FREEDOM_BASE` server) |
| Native iOS `showPicker()` chrome | **NOT TESTED** (automation limitation; documented in GFR) |
| Manual simulator visual sign-off | Dorota approved; agents use `cap:ipad-incremental` + `verify:freedom-dev-env` |

Checkpoint branch: `phase-05-1-journey-glass` (commit hash in PR/handback).