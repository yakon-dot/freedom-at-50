# Phase 05.2 — Goals liquid glass (approved)

**Goals liquid glass and iPad wallpapers are visually approved and locked** on **iPhone** and **iPad** (portrait inline + landscape grid/drawer), Dorota simulator review **20 Dec 2025**. Match Journey Phase 05.1 materials and interaction patterns; do not change approved Goals glass, wallpapers or adaptive wiring without a new design review.

## Locked scope

| Surface | Status |
|---------|--------|
| iPhone Goals outer cards | Liquid glass (Journey master palette, Goals-scoped CSS) |
| iPad portrait | In-flow hero + **goals-portrait.webp** (2400×3200 WebP, dark gradient export) |
| iPad landscape | Grid + drawer + **goals-landscape.webp** (3200×2400 WebP, dark export) |
| iPad adaptive interactions | Journey parity (`wireGoalsCardRoot`, scoped Save, drafts) — see [`ADAPTIVE-INTERACTION-PARITY.md`](ADAPTIVE-INTERACTION-PARITY.md) |

Prior portrait/landscape WebP backups: `assets/wallpapers/goals-landscape.webp.backup` (pre–05.2 landscape only).

## Shared presentation (Journey + Goals)

iPad **Add journey / Add goal** forms open in a viewport-centred **floating glass frame** (`freedom-add-card-glass-frame` inside `freedom-add-card-overlay`): ~10% background dim only (wallpaper stays sharp), Journey master liquid glass ring (~24–48px visible padding) around the unchanged charcoal form. Expanded **portrait** inline cards use a neutral charcoal scrim layered on approved outer glass; collapsed cards and landscape drawers are unchanged. See [`VISUAL-QA-CHECKLIST.md`](VISUAL-QA-CHECKLIST.md).

## Regression commands (Goals)

- `npm run test:goals-adaptive-interactions`
- `npm run test:adaptive-layout-phase04` (Goals glass + wiring contracts)
- `npm run test:wallpapers-phase03` (when wallpapers or service-worker cache change)

Journey remains the **master visual reference** for Pension and Notes glass rollouts.