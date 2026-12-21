# Goals financial card — master reference (locked 21 Dec 2026)

**Approved and locked** on iPhone, iPad portrait, and iPad landscape. Future **Journey**, **Pension**, and **Notes** expanded financial cards should align to these tokens and semantics across all three layouts, changing **layout only** (columns, drawer vs inline) — not colours, type scale, or control chrome.

Visual lock summary: [`PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md`](PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md). Behaviour: [`GOALS-FUNCTIONAL-REGRESSION.md`](GOALS-FUNCTIONAL-REGRESSION.md).

## Surfaces

| Surface | Background | Notes |
|---------|------------|--------|
| Collapsed list card | Liquid glass `rgb(18 20 24)` @ `--goals-surface-alpha` 0.30, peach reflection, `blur(4.8px)` | Outer glass only |
| Expanded inline / drawer detail | `#0c0d0f` (`--freedom-interior-anthracite`) | Opaque; no wallpaper bleed |
| Section bodies | Transparent on anthracite | No inner frames; spacing + type only |

## Typography & colour

| Role | Size / weight | Colour |
|------|----------------|--------|
| Goal title (collapsed) | inherit card | `rgba(236,232,224,.78)` |
| Goal title input (expanded) | inherit, borderless | `rgba(236,232,224,.78)` → focus `rgba(245,244,240,.92)` |
| Hero balance `.goal-amount` | **28px**, weight **720**, tracking **-.03em** | `rgba(236,232,224,.82)` (wide hero/iPad: **#BFC0C0** band) |
| Collapsed target summary `.goal-target` | **12px** | `rgba(190,188,182,.58)` |
| Progress “of” line `.goal-progress-of` | **12px** | `rgba(190,188,182,.58)` |
| Progress **%** `.goal-progress-pct` | **12px**, weight **650**, right-aligned | `rgba(190,188,182,.58)` |
| Section title `.goal-section-title` | **11px**, weight **750**, uppercase, **.08em** letter-spacing | Your Plan **#84BD91** · Money Movements **#EFCBAA** |
| Section summary lines | **12px**, weight **500** | `rgba(236,232,224,.72)` |
| Field labels `.goal-field label` | **12px**, weight **500** | `rgba(215,215,209,.76)` |
| Money “Add” amount input | **16px**, weight **650** | `rgba(236,232,224,.86)` |
| Plan stat labels `small` | **11px** | `rgba(190,188,182,.58)` |
| Plan values / inputs | **16px**, weight **650** | `rgba(236,232,224,.82)` |
| Forecast / estimate strong | **16px**; sage **#84BD91** (`.goal-plan-estimate`) | Estimate note **10px** muted |
| Life happens note | **11px** | **#EFCBAA** |
| Monthly summary `#goalsMonthlyAmount` | card `value` scale | Muted label beneath |

## Spacing & structure

| Area | Spacing |
|------|---------|
| Hero head | flex gap **10px**; balance `margin-top` **8px** |
| Progress block | `margin-top` **12px**; bar height **5px**; fill via `.freedom-financial-progress` (see below) |
| Progress row | **12px** gap between bar and % |
| Section collapsed → body | **8px** `margin-top` on `.goal-section-body` when open |
| Section heading → summary | **6px** |
| Generic `.goal-fields` grid | gap **10px**, `margin-top` **16px** |
| Your Plan segment (iPhone expanded) | Connected control; forecast groups **centre-aligned**; row gap **10px** input→forecast |
| Footer `.goal-action-row` | Archive · Delete · **Save**; **12px** top separation from body |

## Progress bar (shared component — approved 21 Dec 2026)

All **financial** progress bars (Journey, Goals, Overview pocket / freedom progress, every collapsed / expanded / drawer surface, iPhone + iPad) use one shared markup class and CSS tokens — **not** per-tab fill colours.

| Token / class | Role |
|---------------|------|
| `.freedom-financial-progress` | Track wrapper on `.progress` and `.overview-progress` |
| `--freedom-progress-track` | Unfilled track `rgba(255,255,255,.08)` |
| `--freedom-progress-track-overview` | Overview cards `rgba(255,255,255,.09)` |
| `--freedom-progress-fill-deep` / `-mid` / `-lead` | Peach gradient `#9a7048` → `#c9a07a` → `#efcbaa` |
| `--freedom-progress-glow` / `-soft` | Warm leading-edge glow (subtle; no pulse) |
| `.freedom-progress-has-fill` on `span` | Applied when progress &gt; 0 (no glow/dot at 0%) |

**Layout (heights):** **5px** default phone cards · **6px** iPad collapsed Journey/Goals grid + portrait collapsed · **9px** iPad portrait expanded inline · **7px** Overview.

**iPad collapsed Goals (portrait + landscape grid):** Journey-parity summary — name, balance, **% + bar only** (no `.goal-target`, no `.goal-progress-of`). **No target** ⇒ no bar/%.

**Expanded / drawer / iPhone collapsed:** full progress row may include “of” line and (iPhone) target summary where previously approved.

**Optional future (not implemented):** slightly softer primary hero text — handover [`PHASE-05.1-JOURNEY-GOALS-APPROVED-21-DEC-2026.md`](PHASE-05.1-JOURNEY-GOALS-APPROVED-21-DEC-2026.md).

Future Journey / Pension / Notes cards inherit this component for any financial progress bar.

## Your Plan

| Control | Style |
|---------|--------|
| Segment `.goal-plan-switch` | Two pills; inactive muted border; **active**: green border tint (iPhone/iPad expanded: connected bar; active segment **#84BD91** border) |
| Stat tiles (default V1) | Border `rgba(220,190,150,.12)` — **expanded Goals use transparent** tiles + **#343840** on inputs only |
| Month input `type="month"` | Full width; centred WebKit datetime edit on iPhone; tap opens native `showPicker()` where supported |
| Modes | **Monthly saving** ↔ **Goal date**; Save commits `plannedMonthly` / `goalDate` + `planMode` |

## Money Movements

| Control | Style |
|---------|--------|
| Section heading | Peach **#EFCBAA** + peach chevron circle |
| Inputs | Border **#343840** (expanded); Add row emphasised weight |
| **+ Add to goal** | Immediate commit (peach/yellow family per row) |
| **− Take from goal** | Peach pill: border `rgba(239,203,170,.28)`, label **#efcbaa**, anthracite fill **12px** weight **650** |
| iPad portrait | Two equal columns; iPhone stacked |

## Correct balance

| Control | Style |
|---------|--------|
| Trigger | `.goal-correct-btn` in hero (paired with balance) |
| Panel | Collapsed by default; toggle does not collapse card |
| Actual balance + **Save correction** | Side-by-side (iPhone matches money row pattern) |
| Inputs | Same bordered field tokens as money rows |

## Footer actions (terminology & styling)

| Button | Label | Style |
|--------|--------|--------|
| Archive | **Archive** | Secondary / muted row |
| Delete | **Delete** | Destructive; `FreedomConfirmRemoval` “Delete Goal” |
| Save | **Save** | `.save-btn` peach **#EFCBAA** / text **#17150B** on expanded; success green variant `.is-save-success` |

Landscape drawer: same labels in **drawer footer**; grid cards show summary only.

## Set a target

| Layout | Placement |
|--------|-----------|
| iPad portrait / iPhone expanded hero | Right column: toggle + target field |
| Without target | No progress; Your Plan hidden or empty per rules |
| Toggle | `.goal-toggle` in hero aside; no duplicate toggle in body on phone hero layout |

## Drawer vs inline

- **Landscape:** `#goalsList` collapsed summaries; full reference interior in `#goalsAdaptiveDrawerBody` + footer Save/Archive/Delete.
- **Portrait / iPhone:** Same tokens on `#goalsList > .goal-card.freedom-goal-expanded`.

## Journey alignment (future — not started)

When Journey is realigned to this reference, preserve all Journey **financial** behaviour (Save, drafts, repayments, forecasts). Map Journey section titles to the same sage/peach uppercase **11px** system, anthracite interior, `#343840` input borders, and footer **Archive · Delete · Save** wording.