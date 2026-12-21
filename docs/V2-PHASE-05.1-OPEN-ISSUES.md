# Phase 05.1 — Open issues and remaining work

[Locked iPhone Journey glass reference](V2-PHASE-05.1-JOURNEY-LIQUID-GLASS.md)

## Existing iPhone Dynamic Island overlap

**Open, reproduced on V1 and V2.** On an iPhone 17, open Journey with enough content to scroll, expand a card and scroll down 170 CSS px. In the matched comparison the headline moved from y=189 to y=19 on both `main` at `619d66d` and the restored V2 build. The headline can pass behind the Dynamic Island and status icons. The approved scrolling interaction remains unchanged.

Treat any safe-area treatment as a separate review. Check text visibility during scrolling, initial hero anchors, larger text, wallpaper alignment and fixed navigation on devices with and without a Dynamic Island. Avoid moving the entire layout to address a transient overlap.

## Remaining scope

- iPhone Journey outer glass is visually approved and locked. **Journey is the master visual reference** for remaining tabs (Overview, Goals, Pension, Notes adaptive glass and charcoal interiors).
- iPad Journey (portrait wallpaper, landscape grid glass, drawer, charcoal interiors) — **visually approved and locked** (simulator review, 20 Dec 2025). No further design changes on this PR without a new review.
- **Functional QA still open** (see [`JOURNEY-FUNCTIONAL-REGRESSION.md`](JOURNEY-FUNCTIONAL-REGRESSION.md) outstanding table): iPad card reordering, Archive/Delete on iPad, native Freedom date picker, physical iPhone device pass.
- **Goals** liquid glass + iPad portrait/landscape wallpapers — **visually approved and locked** (20 Dec 2025). See [Phase 05.2 Goals reference](V2-PHASE-05.2-GOALS-LIQUID-GLASS.md).
- Overview and Pension glass remain outstanding. Preserve Overview links and use Pension as the drawer styling reference.
- Expanded Journey card interiors (iPad portrait + landscape drawer) use a shared charcoal treatment in code; confirm readability and accent hierarchy on review.
- [Phase 05.2 card management](V2-PHASE-05.2-CARD-MANAGEMENT.md) and Phase 06 Notes lettering remain separate. The three untracked Notes paper artwork files are unrelated to this PR.
- Simulator review does not cover physical-device performance, system Dynamic Type settings or all accessibility contrast conditions. Include these in device QA before release. No release, production iPad enablement or deployment is included.
