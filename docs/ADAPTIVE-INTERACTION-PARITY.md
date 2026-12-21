# Adaptive interaction parity (Journey Phase 05.1 master)

Journey iPad functional fixes at commit `f38a8de` define the **required interaction model** for Goals, Pension, and Notes adaptive layouts. Glass and wallpaper rollouts must **not** ship without these patterns; tab-specific financial logic stays in each tab’s own save/calculation code.

Reference implementation: `wireJourneyLoanRoot`, `journeyCardRootFor`, `clearJourneyCardDraft` in `index.html`.

## Journey Phase 05.1 functional fixes (inventory)

Each item below was fixed on Journey iPad/iPhone adaptive surfaces. Apply the **same mechanism** on Goals, Pension, and Notes where the UI pattern exists; do not change tab-specific money math or product rules.

| Fix | Mechanism | Apply on |
|-----|-----------|----------|
| Active surface resolution | `*CardRootFor(id)` prefers landscape drawer body when selected | All adaptive tabs |
| Per-surface event wiring | `wire*CardRoot(root)` on list, drawer body, and drawer footer | Goals ✅; Pension ⚠️ rename/extend `wirePensionAdaptiveInteractions`; Notes ✅ pattern via `wireNotesListInteractions` on both roots |
| Save reads edited surface | `fieldRoot = *CardRootFor(id)` for inputs, modes, nested fields — not global `byId` | Goals ✅; Pension ⚠️ audit `savePension`; Notes ✅ |
| Scoped helper queries | `journeyCorrectBalanceInputEl` / repayment helpers query within `fieldRoot` | Goals ✅ (`goalCorrectBalanceInputEl`, life happens); Pension/Notes as needed |
| Card head vs controls | Rich `skipToggle` (correct balance, plan/money sections, inputs, buttons) | Goals ✅; Pension ⚠️; Notes ✅ verify |
| Propagation | `mousedown`/`click` `stopPropagation` on plan inputs; section toggles; Save/footer stop propagation | All ⚠️ until verified per tab |
| Month fields | Click → `showPicker()` when available + propagation guard | Goals ✅; Pension/Notes if month inputs |
| Draft lifecycle | Capture on selection/rotation; `clear*CardDraft` only for saved card on successful Save | Journey/Goals/Pension/Notes each own draft maps |
| Selection chrome | `freedom-adaptive-selected` only when body has `freedom-*-drawer-open` | Goals ✅; Pension/Notes ⚠️ when glass lands |
| Rotation | Clear landscape selection ring; unsaved drafts survive | All adaptive |
| Glass layers | `::before` / `::after` decorative only — `pointer-events: none` | All glass rollouts |
| iPad portrait plan Save | Collapse expanded card after successful plan Save (V1-style); landscape drawer stays open | Journey/Goals plan cards; adapt semantics per tab |
| Simulator review data | In-place `simctl install`; never uninstall review sims (see `AGENTS.md`) | All phases |

## Mandatory patterns (all adaptive tabs)

| Pattern | Journey | Goals | Pension | Notes |
|---------|---------|-------|---------|-------|
| `*CardRootFor(id)` — active surface (grid vs drawer) | ✅ | ✅ `goalsCardRootFor` | ✅ `pensionCardRootFor` | ✅ `noteCardRootFor` |
| `wire*CardRoot(root)` — wire controls on **each** root (list + drawer body + footer) | ✅ | ✅ `wireGoalsCardRoot` | ⚠️ extend before glass | ✅ `wireNotesListInteractions` on list + drawer |
| Scoped field reads on **Save** (no global `byId` / `#goalsList` only) | ✅ | ✅ `saveGoal` + `fieldRoot` | ⚠️ audit `savePension` | ✅ note fields scoped |
| Scoped helper inputs (correct balance, repayments, life happens, etc.) | ✅ | ✅ `goalCorrectBalanceInputEl` | — | — |
| `skipToggle` on card head includes all interactive descendants (correct balance, sections, plan, inputs) | ✅ | ✅ | ⚠️ expand | ✅ |
| `mousedown` / `click` `stopPropagation` on head inputs, plan fields, month `showPicker` | ✅ | ✅ | ⚠️ | ⚠️ |
| `e.stopPropagation()` on section toggles, Save, footer actions | ✅ | ✅ | partial | ✅ |
| `clear*CardDraft` on successful Save for that card only | ✅ | ✅ `clearGoalCardDraft` | ⚠️ | draft on done-edit |
| Capture draft before selection change / rotation | ✅ | ✅ | ✅ | ✅ |
| `freedom-adaptive-selected` only with drawer-open body class | ✅ | ✅ | ⚠️ verify | ⚠️ verify |
| Landscape→portrait clears selection ring; drafts survive if unsaved | ✅ | ✅ | ✅ | ✅ |
| Glass `::before` / `::after` — `pointer-events: none` only (visual) | ✅ | ✅ | when added | when added |

⚠️ = must be verified or extended **before** declaring that tab ready for visual review.

## Known failure modes (check proactively)

1. **Handlers wired on `#goalsList` only** — landscape drawer controls dead or list/grid steals `byId`.
2. **Card head toggle swallows taps** — missing `skipToggle` entries or missing `stopPropagation` on inputs.
3. **Correct balance toggles card collapse** — head handler runs because `.goal-correct-btn` not in `skipToggle`.
4. **Month date picker needs multiple taps** — missing `showPicker()` on click + propagation guard.
5. **Duplicate DOM ids** between grid summary and drawer detail — always query within `*CardRootFor`.
6. **Save reads stale grid fields** while user edited drawer (or vice versa).

## Regression depth

- **Journey:** [`docs/JOURNEY-FUNCTIONAL-REGRESSION.md`](JOURNEY-FUNCTIONAL-REGRESSION.md) + `npm run test:journey-functional-regression`.
- **All adaptive tabs:** `npm run test:adaptive-layout-phase04` (extend for per-tab interaction scenarios).
- **Goals iPad:** `npm run test:goals-adaptive-interactions` when present.

Do not request Dorota’s visual review until applicable rows in the matrix above are **automated or explicitly documented as manual** with failures fixed.