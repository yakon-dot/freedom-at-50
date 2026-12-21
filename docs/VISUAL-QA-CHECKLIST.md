# Freedom visual QA checklist (permanent)

Agents run this matrix **before** handing any tab back for Dorota’s visual review. Use **isolated test data** (Puppeteer `evaluateOnNewDocument`, ephemeral simulators, dedicated seeds) — never erase review simulators (iPhone 17, iPad Pro 13-inch M5).

## Card list density

| Scenario | What to verify |
|----------|----------------|
| Empty state | Hero, actions, add control, no layout jump |
| One card | Glass, expand/collapse, add form |
| Four cards | Grid/portrait column rhythm, scroll |
| Five cards / incomplete grid row | Landscape grid row alignment (Journey, Goals) |
| Six cards | Drawer selection ring, no clipped glass |
| Twenty cards | Long scroll, add form at scroll offset, performance acceptable |
| Add at top / middle / bottom scroll | iPad modal centred; phone in-flow scroll |

## Cards over wallpaper

| Scenario | What to verify |
|----------|----------------|
| Collapsed cards | **Locked** approved liquid glass (no regressions) |
| Expanded portrait over bright wallpaper | Readability scrim; outer rim/reflections intact |
| Expanded portrait over dark wallpaper | No muddy double-dark; contrast still OK |
| Landscape drawer | Existing charcoal drawer treatment unchanged |

## Interaction

| Scenario | What to verify |
|----------|----------------|
| Keyboard open (add form, inputs) | Form remains visible; overlay scrolls |
| Keyboard dismiss | Modal position stable |
| Rotation with expanded card | Drafts / selection per tab parity docs |
| Rotation with add form open | Modal recentres or closes safely |

## Readability

Throughout scrolling: headlines, amounts, section labels, controls, progress text — sufficient contrast on all wallpaper regions.

## Tab rollout

- **Journey + Goals:** full matrix each glass/readability change. Goals visual lock: [`PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md`](PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md); Goals behaviour: [`GOALS-FUNCTIONAL-REGRESSION.md`](GOALS-FUNCTIONAL-REGRESSION.md).
- **Pension, Notes, Overview, Home:** same matrix when adaptive glass ships (see [`ADAPTIVE-INTERACTION-PARITY.md`](ADAPTIVE-INTERACTION-PARITY.md)).

Automated depth: `test:adaptive-layout-phase04`, tab interaction tests where present, extend Puppeteer for new presentation failure modes. Master visual rules: [`PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md`](PHASE-05.1-JOURNEY-GOALS-VISUAL-REFERENCE.md).

## Freedom Dev simulator handover (native, before Dorota review)

| Step | What to verify |
|------|----------------|
| Install | `npm run cap:ipad-incremental` (web sync) or `cap:ipad-sim` (full rebuild); never uninstall or erase review simulators |
| Dev Premium override | `npm run verify:freedom-dev-env` — installed bundle has `unlockPremiumWithoutPurchases: true` (not production env from repo root) |
| Data preserved | Onboarding, Demo Mode, existing Journey/Goals cards still present |
| Add Journey | Centred floating glass frame (~10% dim, sharp wallpaper); **not** paywall or view-only block |
| Add Goal | Same glass frame treatment as Add Journey |
| Contracts | `npm run test:simulator-dev-handover` after handover script or `AGENTS.md` changes |

**Cause of regression:** copying `ios/App/App/public/` into `.app/public/` after `cap:sync` without `write-freedom-dev-native-env.mjs` ships production env and disables Dev write access.