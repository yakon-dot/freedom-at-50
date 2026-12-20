# Phase 05.1 — Journey liquid glass

**iPhone Journey glass is visually approved and locked.** Use the iPhone outer card as the master glass reference for the remaining screens.

**iPad Journey glass is functionally verified in portrait and landscape.** Its transparency, blur and reflections still need to match the final iPhone treatment. The recorded iPad values describe the current implementation and remain pending visual alignment.

**Outstanding work** includes Overview, Goals, Pension and internal section styling. Grok will continue from this checkpoint.

Follow the [Phase 04 layout reference](V2-PHASE-04-JOURNEY-ADAPTIVE-LAYOUT.md) for geometry and interaction. See [open issues and follow-up](V2-PHASE-05.1-OPEN-ISSUES.md) before extending it.

## Where the material applies

| View | Outer Journey card | Interaction |
|---|---|---|
| iPhone portrait | Collapsed and expanded | Inline. Keep the existing drag treatment during drag. |
| iPad portrait | Collapsed and expanded | Inline in the approved 65vw column. |
| iPad landscape | Collapsed grid while the drawer is closed | Opening a drawer restores the Phase 04 grid treatment. The drawer, selection and footer keep their own styles. |

The targets are direct children of `#journey #loanList`. Summary pills, Add, nested sections, inputs and drawers do not receive the material. The phone landscape guard remains intact. No raster glass assets, scripts or financial logic are required.

## Material specification

| Property | iPad current, alignment pending | iPhone locked |
|---|---|---|
| Charcoal base | rgba(24,25,32,.50) | rgba(18,20,24,.08) |
| Backdrop filter | blur(24px) saturate(.82) | blur(4.8px), natural saturation |
| Cool reflection RGB | 203 226 250 | 144 158 178 |
| Top-left spot size and alpha | 24% 18%, .09 | 24% 12.6%, .04 |
| Upper wash size and alpha | 75% 26%, .20 | 75% 18.2%, .09 |
| Cool inset geometry and alpha | 2px 3px 8px -2px, .23 | 1.4px 2.1px 7.5px -1.4px, .10 |
| Rim size and alpha | 55% 60%, .84 | 55% 42%, .40 |
| Top edge alpha | .46 | .22 |

The iPhone base matches the monthly commitment pill's tint. The pill retains 14px blur. The larger card uses 4.8px so the campervan and its warm lights remain visible while scrolling. Keep overall opacity at 1 for ordinary cards. Existing dormant and drag states are separate.

- Preserve the 22px radius and 1px border footprint. A transparent border lets the masked rim trace the original outline. Keep overflow visible.
- The upper reflections and low peach wash sit over the charcoal base. The drop shadow is `0 10px 16px -6px rgb(0 0 0 / .52)`.
- The lower corner uses #FFD0AC at the peak and #FF9666 around it. The warm wash and inset use RGB 255 165 123. A masked inset on `::before` carries a thin reflection across 66% of the bottom and 43% of the right side. The `::after` mask removes the rim's centre. Both layers follow the live bounds with `inset:-1px`, inherit the radius and ignore pointer events.
- For the next screens, reuse these layers and scope palette overrides to the relevant list and device. Resolve composite values on the card so inherited colours take effect. Check each wallpaper behind actual data before proposing palette adjustments. Preserve the existing links on Overview and the Pension drawer as the drawer styling reference.

## Restored iPhone layout

Compared with local `main` at `619d66d` using the iPhone 17 simulator and a common Debug shell. Phase 04 wrappers moved legacy eyebrow labels out of range of the original direct-child selectors. They added 47 CSS pixels above Journey, Goals and Pension. Phone-specific selectors now hide them. Journey also inherited brighter hero colours and larger monthly controls. The original card sizing and system font stack were already correct.

| iPhone 17 sample, 402 × 874 CSS px | Before correction | Approved |
|---|---:|---:|
| Journey headline top | 236 | 189 |
| Supporting text top | 302 | 255 |
| Action row height | 52 | 37 |
| First card top | 571 | 510 |
| Collapsed card width × height | 330 × 153 | 330 × 153 |

The expanded sample measures 330 × 421. These are sample measurements, not fixed card dimensions. The summary is 36px tall, with 3px 12px padding and a 220px maximum width. Amount text is 13px at weight 720. The label is 7.5px at weight 500 with 2px top margin. Add retains its own sizing.

Journey uses the original 25px headline (line-height 1.1, tracking -.035em) and 14px supporting type (line-height 1.55). Keep the original `clamp(62px,calc(20vh - 58px),117px)` top anchor. The grid's first row has a 66px minimum and grows for larger type. At standard iPhone 17 text size the approved breaks are

```text
Pieces of your future,
being returned.

Your financial commitments, one step
closer to being cleared.
```

The second phrase of each block is a `.journey-line` span. It starts a new line on phones at 24em and above, wraps normally when needed and remains inline on smaller phones and iPad. Home, Overview and Archive had no measured layout regressions. Keep V2's in-flow Notes Add control and the Pension WebP at its existing phone offset and scale.

## Exact CSS snapshot

The following two excerpts from `index.html` record the current implementation. Only the iPhone glass values are visually approved and locked. Edit the source and refresh these excerpts together.

### Phone layout

```css
/* V1 phone typography and sizing. Adaptive wrappers moved the legacy labels. */
body:not(.freedom-wide-device) :is(#journey,#goals,#pension) .freedom-adaptive-main > .eyebrow{
  display:none;
}
/* Keep the V1 text anchors, allowing extra lines to push subsequent content down. */
body.journey-active-v313:not(.freedom-wide-device) #journey .journey-hero{
  display:grid;
  grid-template-rows:minmax(66px,auto) auto;
  align-content:start;
  padding-block:var(--hero-text-top) 0;
}
body.journey-active-v313:not(.freedom-wide-device) #journey .journey-hero :is(h1,p){
  position:static;
  min-width:0;
}
@media (min-width:24em){
  body.journey-active-v313:not(.freedom-wide-device) #journey .journey-line{display:block}
}
body.journey-active-v313:not(.freedom-wide-device) #journey .journey-hero h1{
  color:rgba(236,232,224,.78);
}
body.journey-active-v313:not(.freedom-wide-device) #journey .journey-hero p{
  color:rgba(200,198,192,.55);
}
body.journey-active-v313:not(.freedom-wide-device) #journey .monthly-summary-card{
  max-width:220px;height:36px;padding:3px 12px;
}
body.journey-active-v313:not(.freedom-wide-device) #journey .monthly-summary-amount{
  font-size:13px;font-weight:720;
}
body.journey-active-v313:not(.freedom-wide-device) #journey .monthly-summary-label{
  margin-top:2px;font-size:7.5px;line-height:1;
}
```

### Shared material and device overrides

```css
/* Phase 05.1 — Liquid glass. Override the RGB channels per tab. */
:root{
  --glass-charcoal:24 25 32;
  --glass-silver:203 226 250;
  --glass-peach:255 165 123;
  --glass-frost:blur(24px) saturate(.82);
  --glass-peak:#ffd0ac;
  --glass-coral:255 150 102;
}
/* Phone Journey only. The warm reflection and tablet defaults stay shared. */
body.journey-active-v313:not(.freedom-wide-device) #journey #loanList{
  /* Use the monthly tint with less blur to retain wallpaper shapes on the larger card. */
  --glass-charcoal:18 20 24;
  --journey-surface-alpha:.08;
  --glass-frost:blur(4.8px);
  --glass-silver:144 158 178;
  --cool-spot:24% 12.6%;
  --cool-wash:75% 18.2%;
  --cool-rim-size:55% 42%;
  --cool-bevel:1.4px 2.1px 7.5px -1.4px;
  --cool-spot-alpha:.04;
  --cool-wash-alpha:.09;
  --cool-bevel-alpha:.10;
  --cool-rim-alpha:.40;
  --cool-edge-alpha:.22;
}
/* Resolve the master material on the card so each layout can inherit its own palette. */
body.freedom-journey-adaptive-landscape:not(.freedom-journey-drawer-open) #journey #loanList > .loan-card.is-collapsed,
body.journey-active-v313:not(.freedom-journey-adaptive-landscape):is(.freedom-journey-adaptive-portrait,:not(.freedom-wide-device)) #journey #loanList > .loan-card:not(.is-dragging){
  --glass-surface:
    radial-gradient(ellipse var(--cool-spot,24% 18%) at 4% 0%,rgb(var(--glass-silver) / var(--cool-spot-alpha,.09)),transparent),
    radial-gradient(ellipse var(--cool-wash,75% 26%) at 12% 0%,rgb(var(--glass-silver) / var(--cool-wash-alpha,.20)),transparent 82%),
    radial-gradient(ellipse 65% 30% at 98% 104%,rgb(var(--glass-peach) / .13),transparent 85%),
    rgb(var(--glass-charcoal) / var(--journey-surface-alpha,.50));
  --glass-depth:
    inset var(--cool-bevel,2px 3px 8px -2px) rgb(var(--glass-silver) / var(--cool-bevel-alpha,.23)),
    inset -2px -3px 7px -3px rgb(var(--glass-peach) / .36),
    0 10px 16px -6px rgb(0 0 0 / .52);
  --glass-rim:
    radial-gradient(ellipse 78px 38px at right 7px bottom 6px,var(--glass-peak) 10%,rgb(var(--glass-coral)) 28%,rgb(var(--glass-coral) / .4) 57%,transparent),
    radial-gradient(ellipse var(--cool-rim-size,55% 60%) at 4% 0%,rgb(var(--glass-silver) / var(--cool-rim-alpha,.84)),transparent),
    linear-gradient(rgb(var(--glass-silver) / var(--cool-edge-alpha,.46)),rgb(255 255 255 / .10) 43%,rgb(var(--glass-peach) / .19));
  border-color:transparent;
  background:var(--glass-surface);
  -webkit-backdrop-filter:var(--glass-frost);
  backdrop-filter:var(--glass-frost);
  box-shadow:var(--glass-depth);
}
/* Reflect light above the surface and its inset shadows, inside the existing curve. */
body.freedom-journey-adaptive-landscape:not(.freedom-journey-drawer-open) #journey #loanList > .loan-card.is-collapsed::before,
body.journey-active-v313:not(.freedom-journey-adaptive-landscape):is(.freedom-journey-adaptive-portrait,:not(.freedom-wide-device)) #journey #loanList > .loan-card:not(.is-dragging)::before{
  content:"";
  display:block;
  position:absolute;
  inset:-1px;
  border-radius:inherit;
  pointer-events:none;
  background:none;
  box-shadow:inset -1px -1px 1.5px var(--glass-peak),inset -1px -2px 3px rgb(var(--glass-coral));
  /* The inset follows the radius. Fade its intensity independently along each edge. */
  mask:
    linear-gradient(315deg,black 12px,transparent 36px) right bottom / 54px 54px no-repeat,
    linear-gradient(to left,#0009,transparent) right bottom / 66% 6px no-repeat,
    linear-gradient(to top,#0007,transparent) right bottom / 6px 43% no-repeat;
}
/* Trace the existing 1px border without clipping controls or changing geometry. */
body.freedom-journey-adaptive-landscape:not(.freedom-journey-drawer-open) #journey #loanList > .loan-card.is-collapsed::after,
body.journey-active-v313:not(.freedom-journey-adaptive-landscape):is(.freedom-journey-adaptive-portrait,:not(.freedom-wide-device)) #journey #loanList > .loan-card:not(.is-dragging)::after{
  content:"";
  position:absolute;
  inset:-1px;
  border-radius:inherit;
  padding:1px;
  pointer-events:none;
  background:var(--glass-rim);
  mask:linear-gradient(white 0 0) content-box,linear-gradient(white 0 0);
  mask-composite:exclude;
}
```

## Verification and reproduction

Use Freedom Dev Debug with sample records. Keep the current `index.html` in sync with the native public bundle. Do not copy simulator test instrumentation into the project.

1. On iPhone 17 (402 × 874), view Journey at the top and scroll the first card over the campervan (240px scroll in the sample). Check the headline breaks, balance, returned percentage and warm lights. Expand, check the bottom reflection and collapse. Both states must retain the 8% tint, 4.8px blur and unchanged edge masks.
2. On iPad Pro 13-inch (M5) portrait, expand a collapsed card, inspect the lower corner and controls, then collapse. The next card should move with the stack. No drawer should open.
3. In landscape, open a chevron from the closed grid. Verify the 65/35 split, selected card, readable detail, suppressed Demo control and accessible Save, Archive, Delete and Close controls. Close and check that the original grid and Demo control return. Use sample data and avoid destructive actions.

### Recorded simulator results

The isolated Debug test copies used the checkpoint page source with sample-data and measurement scripts added outside the repository. The uninstrumented Freedom Dev build was also installed and launched on both simulators. All dimensions below are CSS pixels for these sample records.

| Simulator | Result |
|---|---|
| iPhone 17 | Both states verified at scroll offset 240 over the campervan. Heights 153 and 421, with identical tint, reflections and shadow. |
| M5 portrait (1032 × 1376) | Inline expansion 134 → 957 → 134. Reflection height tracked the outer card. Drawer stayed hidden. |
| M5 landscape (1376 × 1032) | Drawer opened with footer controls and the existing 18px grid blur. On close the selection cleared, the Demo control returned and the 153px card recovered its 24px blur and .82 saturation. |

The initial landscape restore check was inconclusive after orientation changed. A repeat with landscape confirmed at both endpoints passed. No design change was needed.

### Regression suite

All 13 scripts passed on the checkpoint source. Run from the repository root with dependencies installed and Chrome available. The final group uses a local static server rooted here. Set `FREEDOM_BASE` if its address differs from `http://127.0.0.1:8765`.

```sh
npm run test:adaptive-layout-phase04
npm run test:adaptive-shell-phase1
npm run test:phase1-ipad-regressions
npm run test:viewport-layout-phase0
npm run test:wallpapers-phase03
npm run test:capacitor-web
npm run test:ios-dev-identity
node scripts/test-notes-landscape-grid.mjs

# With the local server running
node scripts/test-unsaved-edit-draft.mjs
node scripts/test-notes-save-scroll.mjs
node scripts/test-notes-add-button-above-cards.mjs
node scripts/test-journey-repayment-max.mjs
node scripts/test-journey-repayment-save.mjs
```
