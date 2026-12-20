# Phase 05.1 — Open issues and remaining work

[Locked iPhone Journey glass reference](V2-PHASE-05.1-JOURNEY-LIQUID-GLASS.md)

## Existing iPhone Dynamic Island overlap

**Open, reproduced on V1 and V2.** On an iPhone 17, open Journey with enough content to scroll, expand a card and scroll down 170 CSS px. In the matched comparison the headline moved from y=189 to y=19 on both `main` at `619d66d` and the restored V2 build. The headline can pass behind the Dynamic Island and status icons. The approved scrolling interaction remains unchanged.

Treat any safe-area treatment as a separate review. Check text visibility during scrolling, initial hero anchors, larger text, wallpaper alignment and fixed navigation on devices with and without a Dynamic Island. Avoid moving the entire layout to address a transient overlap.

## Remaining scope

- iPhone Journey outer glass is visually approved and locked. Keep it as the reference.
- iPad Journey passed functional verification. Match its portrait and landscape glass to the final iPhone transparency, blur and reflection treatment before visual sign-off.
- Overview, Goals and Pension glass remain outstanding. Preserve Overview links and use Pension as the drawer styling reference.
- Internal section styling remains outstanding, including the contents of expanded Journey cards. The outer glass approval does not cover these sections.
- [Phase 05.2 card management](V2-PHASE-05.2-CARD-MANAGEMENT.md) and Phase 06 Notes lettering remain separate. The three untracked Notes paper artwork files are unrelated to this PR.
- Simulator review does not cover physical-device performance, system Dynamic Type settings or all accessibility contrast conditions. Include these in device QA before release. No release, production iPad enablement or deployment is included.
