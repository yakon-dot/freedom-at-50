# Freedom project instructions

## Roles and working rules (mandatory)

These rules apply to **all current and future Freedom development**, including when Dorota describes the outcome in a single ordinary sentence (visual or functional). They complement the delivery, regression, and handover requirements below.

### Roles

- **Dorota** is the product owner and designer, not the software engineer. She describes outcomes in ordinary language.
- **Agents** own technical implementation, branch management, code safety, and regression testing.

### How to work

- **Preserve** all previously approved designs and working functionality (see [Scope guards](#scope-guards) and locked Journey reference).
- **Establish a recoverable checkpoint** before making changes (dedicated branch; note starting commit or tag so work can be reverted cleanly).
- **Make the smallest possible change** that achieves the requested outcome. Do not broaden the diff.
- **Investigate the cause** before implementing functional corrections; report findings when asked for investigation-only work.
- **Ask for approval** before expanding scope or modifying shared components (cross-tab logic, shared adaptive shells, global styles, regression matrices used by multiple tabs).
- **Never** introduce unsolicited improvements, refactors, or “while I’m here” edits.
- **Review the diff** for unintended changes before handback; drop anything outside the approved outcome.
- **Test affected functionality** on **iPhone**, **iPad portrait**, and **iPad landscape** (as applicable) before handing back a build—using automated checks where they exist, plus Freedom Dev on simulators when the native shell or bundled assets change (see [Freedom Dev on iPad simulator](#freedom-dev-on-ipad-simulator)).
- If a change **introduces a regression**, **revert the affected change** (or restore from the checkpoint) rather than stacking additional fixes in the same pass.
- **Do not modify tests** merely to make them pass; fix product behaviour or narrow test scope only when the task explicitly includes test work.
- **Do not merge into `main` or deploy to production** without Dorota’s explicit approval (use PR review/merge controls; see delivery workflow below).
- Keep **investigations, implementation, and reporting concise** to conserve usage credits.

## Delivery workflow

After implementing a visual or functional change:

1. Work on a separate branch.
2. Run the relevant checks.
3. Show me the result, including a visual preview for design work.
4. Commit the completed changes, push the branch and open a pull request.
5. Present the standard clickable review or merge link so I can approve it by tapping.
6. Never merge the pull request, deploy or make the change live until I use the approval or merge control.
7. Do not ask me to type "approved" when a clickable review or merge control is available.

Apply this workflow to future Cursor and Codex work in the Freedom repository.

## Functional regression testing (mandatory)

These rules apply to **all Freedom tabs** (Home, Overview, Journey, Goals, Pension, Notes, More/Archive/Victories, onboarding, Demo Mode, subscriptions) and to **every future V2 phase**, not only Journey. The permanent Journey behaviour matrix lives in [`docs/JOURNEY-FUNCTIONAL-REGRESSION.md`](docs/JOURNEY-FUNCTIONAL-REGRESSION.md). **Goals** (locked visual 21 Dec 2026) behaviour matrix: [`docs/GOALS-FUNCTIONAL-REGRESSION.md`](docs/GOALS-FUNCTIONAL-REGRESSION.md). Use these and phase tests as the depth standard; adapt the same pattern—persisted state vs UI drafts, Save semantics, adaptive portrait/landscape, three presentation surfaces where applicable—for Pension and Notes.

Complete automated functional verification **before** asking Dorota for manual visual review on simulator or device. Run the permanent visual matrix in [`docs/VISUAL-QA-CHECKLIST.md`](docs/VISUAL-QA-CHECKLIST.md) for the tabs you touch (proactively for Pension/Notes before their glass phases). Do not rely on CSS/source-contract tests alone when adaptive layout or financial behaviour changes on any tab.

**Glass / wallpaper phases are primarily visual.** They must not re-open the adaptive interaction repair cycle from Journey Phase 05.1. Agents own functional verification; Dorota’s review is for **visual approval only**, not for finding tap/propagation/drawer regressions already solved on Journey.

### Adaptive interaction parity (mandatory — Goals, Pension, Notes)

Before wiring liquid glass or handing back any adaptive tab for visual review:

1. Read [`docs/ADAPTIVE-INTERACTION-PARITY.md`](docs/ADAPTIVE-INTERACTION-PARITY.md) and treat Journey at `f38a8de` as the **master interaction reference** (`wireJourneyLoanRoot`, `journeyCardRootFor`, `clearJourneyCardDraft`).
2. **Reuse** those patterns (scoped roots, per-root wiring, expanded `skipToggle`, propagation guards, `showPicker` on months, Save via `fieldRoot`, draft capture/clear, selection class with drawer-open only, glass pseudo-elements with `pointer-events: none`). **Do not** reinvent handlers or run a broad architectural rewrite.
3. **Preserve** each tab’s existing financial logic and save/calculation behaviour; change only interaction wiring and scoping needed for iPad portrait / landscape / drawer parity.
4. **Do not modify** approved Journey glass, layout, or behaviour unless the task explicitly includes a new Journey design review.
5. Proactively check every **known failure mode** in the parity doc (list-only wiring, head toggle swallowing taps, correct-balance collapsing the card, duplicate ids between grid and drawer, Save reading the wrong surface).
6. Clear every **⚠️** row in the parity matrix for that tab (implement or extend `wire*CardRoot`, audit Save scoping, expand `skipToggle`, add tests) **before** requesting simulator visual review.
7. Run tab-specific interaction tests when they exist (`test:goals-adaptive-interactions` for Goals); extend `test-adaptive-layout-phase04.mjs` for Pension/Notes before their glass phases ship.

### Journey iPad (parity with V1 iPhone behaviour unless documented)

- **Three presentations must match persisted state** after Save: collapsed grid summary, expanded portrait card, landscape drawer detail. Verify name, balance, monthly repayment, Freedom date, payoff mode, and calculated forecast lines—not only button feedback.
- **Correct balance:** collapsed by default; toggle expand/collapse; Save correction updates balance everywhere; inputs scoped to the active card root (no duplicate-id collisions between grid and drawer).
- **Repayments:** Add repayment and Save-embedded repayment apply once from the active root; landscape drawer and portrait inline must both commit real balance changes.
- **Save behaviour:**
  - **iPad portrait:** after successful plan Save, collapse the expanded card (V1-style close-after-save for plans only).
  - **iPad landscape:** keep the drawer open after Save; repayments unchanged.
  - **iPhone (`journeyAdaptiveMode() === "phone"`):** preserve existing V1 Save and collapse behaviour.
- **Adaptive drafts:** `clearJourneyCardDraft(i)` runs only for the loan index that was saved. Unsaved drafts on **other** loans must remain for rotation and mode changes. Never re-apply stale drafts after a successful save on the same loan.
- **Rotation:** landscape→portrait clears landscape selection ring/glow (peach glass **material** on cards is not selection). Unsaved in-memory drafts survive rotation when the user has not saved.

### Regression commands

Run all that apply to the change; at minimum for Journey adaptive / financial edits:

- `npm run test:adaptive-layout-phase04`
- `npm run test:journey-functional-regression` (add/reorder/archive/delete/forecast/persistence gaps; see checklist doc)
- `npm run test:goals-adaptive-interactions` (Goals iPad/iPhone tap wiring after glass or adaptive edits)
- `npm run test:goals-transaction-sequence` (Goals disposable custom goal; portrait, landscape drawer, iPhone)
- `npm run test:goals-functional-regression` (Goals reorder, archive, summary, completed+target, cold start)
- `npm run test:viewport-layout-phase0`
- `npm run test:adaptive-shell-phase1`
- `npm run test:phase1-ipad-regressions`
- `npm run test:wallpapers-phase03` (if wallpapers or service-worker cache touched)
- `npm run test:capacitor-web` (if `cap:prepare` / `www` staging changed)

Add or extend Puppeteer coverage in `scripts/test-adaptive-layout-phase04.mjs` for new failure modes (save/reopen, rotate, drawer, draft isolation).

### Freedom Dev on iPad simulator

After functional changes that affect the native shell or bundled web assets:

1. Run `npm run cap:ipad-sim` (full rebuild) or `npm run cap:ipad-incremental` (web-only sync into an existing Debug `.app`) to install and launch **Freedom Dev** on the iPad Pro 13-inch (M5) simulator.
2. Do not ask Dorota to run terminal build steps.
3. If CodeSign reports *resource fork, Finder information, or similar detritus*, the repo strips metadata via `scripts/strip-macos-metadata.mjs` on `assets/`, `www/`, and `ios/App/App/public` during `cap:prepare` / `cap:sync`, and on the built `.app` before install.

### Freedom Dev simulator handover (mandatory before visual review)

Capacitor sync copies **production** `freedom-native-env.js` into `ios/App/App/public`. Freedom Dev needs **Dev Premium override** (`unlockPremiumWithoutPurchases: true`) for write access on the review simulator. Incremental `rsync` of `public/` into an installed `.app` without re-applying Dev env causes the **view-only banner** and subscription paywall on **Add Journey** / **Add Goal**.

Before handing the iPad simulator back to Dorota:

1. Run `npm run cap:ipad-incremental` or `cap:ipad-sim` (both re-apply Dev env via `scripts/apply-ios-dev-identity.mjs` → `scripts/write-freedom-dev-native-env.mjs`).
2. Run `npm run verify:freedom-dev-env` — must PASS (`unlockPremiumWithoutPurchases: true`, `com.yakondot.freedom.dev`).
3. On the review simulator: confirm existing cards and onboarding still load; **no** view-only banner for normal editing.
4. Tap **Add Journey** and **Add Goal** — centred add modal opens; paywall must **not** appear.
5. Run `npm run test:simulator-dev-handover` when scripts or `AGENTS.md` handover steps change.

Do **not** change production subscription logic, RevenueCat configuration, or Release entitlement enforcement. Committed repo-root `freedom-native-env.js` stays production.

### Simulator data preservation (mandatory)

Applies to **iPhone 17** and **iPad Pro 13-inch (M5)** review simulators and all future phases:

- Preserve existing simulator data across routine Freedom Dev builds and installs (onboarding complete, Demo Mode, journeys, goals, pensions, notes, preferences).
- **Update in place:** `simctl install` over an existing app; **never** `simctl uninstall` or erase review simulators without Dorota’s explicit permission.
- Do **not** `simctl erase` or reset review devices as part of agent workflows.
- Destructive or blank-slate regression tests must use isolated environments (ephemeral simulators, Puppeteer `evaluateOnNewDocument`, or dedicated test UDIDs) — not review hardware.
- After each review build, confirm existing cards/data still load before requesting visual approval.
- Investigate and fix any script or process that wipes simulator state between installs (historically: uninstall-before-install in `cap:ipad-sim` / `cap:goals-dual-sim`).

### Scope guards

- Journey visual design is **approved and locked** (iPhone + iPad). Treat Journey as the **master visual reference** for other tabs; do not change approved iPhone Journey outer liquid glass, wallpapers, materials, or iPad Journey layout unless the task explicitly includes a new design review.
- Goals visual design is **approved and locked** (21 Dec 2026 — iPhone + iPad portrait + iPad landscape). See [`docs/PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md`](docs/PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md), [`docs/GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md`](docs/GOALS-FINANCIAL-CARD-MASTER-REFERENCE.md), and [`docs/GOALS-FUNCTIONAL-REGRESSION.md`](docs/GOALS-FUNCTIONAL-REGRESSION.md). Do not change approved Goals layout, materials, or expanded-card styling unless the task explicitly includes a new design review.
- Separate financial persisted state from in-memory adaptive UI drafts; drafts are not a second source of truth after Save.

When in doubt, prefer **investigation → minimal fix → scoped test → handback** over a wide corrective pass (see [Roles and working rules](#roles-and-working-rules-mandatory)).