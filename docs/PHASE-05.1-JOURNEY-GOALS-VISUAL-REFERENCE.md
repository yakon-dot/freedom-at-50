# Phase 05.1 — Journey & Goals visual reference (final approved layout)

**Handover (21 Dec 2026):** Full approved iPad portrait/landscape rules, collapsed content, drawer behaviour, and master-reference split — [`PHASE-05.1-JOURNEY-GOALS-APPROVED-21-DEC-2026.md`](PHASE-05.1-JOURNEY-GOALS-APPROVED-21-DEC-2026.md). **Adaptive layout master:** Journey. **Internal card styling master:** Goals.

## Journey iPad approval (21 Dec 2026)

**Approved and locked:** Journey on **iPad portrait** and **iPad landscape** (collapsed grid + drawer). Collapsed portrait/landscape grid: **name, balance, % + 6px bar, chevron** only (no returned-amount summary). Expanded portrait inline + landscape drawer: Goals-master interior tokens; hero finance pair aligned to progress width. iPhone Journey unchanged.

## Goals visual lock (21 Dec 2026)

**Approved and locked:** Goals on **iPhone**, **iPad portrait** (inline expanded card), and **iPad landscape** (collapsed grid + drawer detail).

**Do not change** without a new design review:

- Collapsed liquid glass (peach reflection, blur, `--goals-surface-alpha`).
- Expanded anthracite interior (`--freedom-interior-anthracite`); section headings (sage Your Plan, peach Money Movements); input borders `#343840` only on edit fields.
- **iPad portrait hero:** title full width; balance + Correct balance left; Set a target + Target right; progress below hero; compact segmented Your Plan; two-column Money Movements.
- **iPad landscape:** grid summary only; full editor in drawer (matches portrait tokens).
- **iPhone hero:** two-column head (balance + Correct balance | Set a target + Target); progress between hero and Your Plan; stacked Money Movements; Your Plan uses iPad-style connected segment + centre-aligned forecast groups; correct-balance row matches money action row.
- Add Goal modal: iPhone centred charcoal; iPad glass frame (unchanged).

Functional behaviour matrix: [`GOALS-FUNCTIONAL-REGRESSION.md`](GOALS-FUNCTIONAL-REGRESSION.md). **Master financial card tokens** (Journey alignment reference): [`GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md`](GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md).

**Progress bar fill (approved exception 21 Dec 2026):** Goals layout/materials stay locked; **only** progress **fill/glow** uses the shared `.freedom-financial-progress` component and `--freedom-progress-*` tokens (all tabs and surfaces).

## Journey collapsed iPad lock (21 Dec 2026)

**Approved and locked:** Journey **collapsed** on **iPad portrait** and **landscape grid** — title + outstanding balance; **% only** above **6px** progress bar (no “returned of” line); chevron; liquid glass unchanged.

**Progress bar fill:** Shared `.freedom-financial-progress` peach gradient on all surfaces; collapsed keeps **6px** height on iPad grid/portrait collapsed, **9px** on iPad portrait **expanded** inline.

**Do not change** collapsed layout/typography without a new design review.

## Journey expanded iPad portrait lock (21 Dec 2026)

**Approved and locked:** Journey **expanded inline** card on **iPad portrait** — Goals-master hero (balance + Correct balance | Money returned + Original loan), progress block, Your Plan / Money Movements / Correct balance / footer, anthracite interior, collapsed-journey-cards unchanged.

**Do not change** expanded portrait layout, section chrome, or typography without a new design review. **iPad landscape drawer** approved with Goals-master plan grid + Journey copy (“Estimated repayment needed”).

**Optional future (not implemented):** slightly softer primary title/balance text — see handover doc.

---

Approved mock references (layout/styling only — not wallpaper, typography samples, or placeholder values):

- `freedom-v2-expanded-goal-master.jpg` — **Goals expanded card master** (iPad portrait hierarchy: hero band, compact plan segment, money columns, footer actions)
- `freedom-v2-goals-expanded-card.png`
- `freedom-v2-journey-expanded-card.png`

## Collapsed liquid glass (unchanged)

- Journey master stack at `#loanList` / `#goalsList` — cool upper rim, **peach bottom-right reflection**, `backdrop-filter: blur(4.8px) saturate(.82)`.
- Charcoal base: `--journey-surface-alpha` / `--goals-surface-alpha` **0.30** on `rgb(18 20 24)`.

## Expanded card shell (inline + landscape drawer)

- **One design system** for iPhone expanded inline, iPad portrait expanded inline, and landscape drawer detail — same anthracite, typography, section accents, control borders, and spacing tokens. **Only layout** (grid columns, hero band, side-by-side rows) changes with width.
- **One opaque interior:** `#0c0d0f` (`--freedom-interior-anthracite`) — same rgb as `.bottom-nav` `rgba(12,13,15,.96)` — on expanded inline cards, drawer shell, and all inner controls — no wallpaper bleed or competing charcoal washes (`!important` overrides on `#goalsList` / `#loanList` expanded + drawer surfaces).
- Keep approved **outer glass perimeter** and peach reflection on **collapsed** cards only; expanded inline keeps **glass-depth** rim.
- **No decorative section frames**, accent bars, or extra divider lines inside expanded interiors — use **spacing and typography** only (section bodies ~8px top margin; footers ~12px).

## Your plan / Money movements (shared)

| Element | Your plan | Money movements |
|---------|-----------|-----------------|
| Section shell | No border/frame; transparent on `#0c0d0f` | Same |
| Heading | Solid **sage** `#84BD91` (no vertical bar) | Solid **peach** `#EFCBAA` |
| Collapse control | Filled **sage** circle, **dark** chevron | Filled **peach** circle, dark chevron |
| Summary (collapsed) | Muted off-white lines | Muted off-white lines |
| Editable fields | Subtle neutral outline `#343840` on inputs only | Same |
| Save | Solid peach `#EFCBAA`, text `#17150B` | — |
| Primary actions | Yellow Add repayment / existing gold CTAs unchanged | |

## iPad portrait expanded layout (wide cards)

**Goals:** title + collapse; **left** balance + Correct balance; **right** Set a target + Target; full-width progress; compact Your plan / Money movements; Archive · Delete · Save.

**Journey:** **left** balance + Correct balance; **right** Money returned + Original loan amount (+ returned pill top-right); progress; Your plan with side-by-side payment + estimate where space allows; Money movements with amount + Add repayment side by side; footer actions.

iPhone and narrow landscape drawers keep established stacked layouts (no forced two-column hero).

## Add Journey / Add Goal modals (unchanged behaviour)

- **iPhone:** centred charcoal panel ~82vw, no glass frame, `#0c0d0f` interior.
- **iPad:** approved glass frame + dimensions; inner panel `#0c0d0f`.

**Goals Money movements (expanded):** Collapsed summary unchanged (`Add funds · Life happens`). Expanded: matching labels + paired `goal-money-amount` inputs (container query: two columns ≥400px inline width, else stack). Supporting note under withdrawal (12px, Freedom peach `#efcbaa`); compact right-aligned pill `− Take from goal` (peach label, peach-tint border, anthracite fill) — **same on iPad portrait inline and landscape drawer**. **Set a target (iPad portrait):** toggle right-aligned in head aside; target field directly below when enabled, no ghost space when off. **No** decorative underlines on goal title or Correct balance panels (Goals only).

## Landscape drawer + Demo Mode

- Demo chrome **non-interactive** while landscape drawer is open (`freedom-adaptive-landscape-drawer-open`) and for ~520ms after drawer close (`freedom-demo-interaction-suppressed`) so close taps do not hit Demo Mode underneath.

## Regression

- `node scripts/capture-progress-bar-review.mjs` (Demo Mode — peach gradient bars on Journey / Goals / Overview)
- `node scripts/test-visual-qa-journey-goals.mjs`
- `npm run test:adaptive-layout-phase04`
- `npm run test:goals-adaptive-interactions`
- `npm run test:goals-transaction-sequence`
- `npm run test:goals-functional-regression`
- `npm run test:journey-functional-regression` (Journey + shared-component guard)
- See [`GOALS-FUNCTIONAL-REGRESSION.md`](GOALS-FUNCTIONAL-REGRESSION.md) for full Goals audit matrix
- `npm run cap:ipad-incremental` + `npm run verify:freedom-dev-env` before simulator handoff