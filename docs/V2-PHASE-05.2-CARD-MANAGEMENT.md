# V2 Phase 05.2 — Card management (confirmed requirements)

**Status:** Requirements confirmed for planning and design. **Not implemented** in Phase 04 or current `v2-development` Notes adaptive work.

**Scope:** Journey, Goals, Pension, and Notes card lists (adaptive iPad and existing iPhone patterns unless noted otherwise in a later spec).

---

## Confirmed capabilities

### Pinning and unpinning

- Pin and unpin cards across **Journey**, **Goals**, **Pension**, and **Notes**.
- Pinned cards remain visually and logically grouped above unpinned cards (existing Notes pin behaviour is the baseline reference for sort order; extend consistently to other tabs where pin is supported).

### Manual reordering

- Users can **manually reorder** cards within:
  - the **pinned** group, and
  - the **unpinned** group.
- Reorder does not move cards across pin boundaries without an explicit pin/unpin action (detail to be specified in implementation).

### Card duplication

- **Duplicate** an existing card (Journey / Goal / Pension / Note) as a new card with copied fields, new identity, and sensible defaults for dates/ids (exact field matrix TBD in implementation).

### Notes bulk actions

- **Multiple note selection** in the Notes list (portrait and adaptive landscape contexts).
- **Bulk deletion** of selected notes with confirmation (single-note delete patterns remain; bulk is additive).

---

## Explicitly out of scope for Phase 05.2 doc

- Implementation, API design, and persistence schema changes (separate PRs).
- Home Overview cards.
- Production ship / Release iPad enablement.

---

## Dependencies / references

- Phase 04 adaptive layout and drawer patterns: [V2-PHASE-04-JOURNEY-ADAPTIVE-LAYOUT.md](./V2-PHASE-04-JOURNEY-ADAPTIVE-LAYOUT.md)
- Journey remains layout and interaction master for financial tabs until a tab-specific override is approved.