# Mantra Library And Traditions

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Capture how mantra content is stored, discovered, customized, and positioned for future tradition expansion without losing the current Hindu-first product shape.

## Scope

In scope:

- Built-in mantra seed data and custom mantra creation.
- Mantra list loading, grouping, search, selection, and deletion.
- `tradition_id` as a content attribute and its relationship to user-facing tradition choice.
- How mantra content hands off into session creation and sankalpa ownership.

Out of scope:

- The active counting experience once a session begins.
- Streak or stats behavior after a session completes.
- Rich future detail pages, audio, or social sharing beyond noting them as likely follow-on work.

## Current Product Decisions

- JaapSaathi is Hindu-first in v1.
- Only the Hindu tradition is selectable today, while other traditions are shown as coming soon.
- Built-in and custom mantras currently live in the same SQLite table.
- A mantra record is the source of truth for both display metadata and default session target size.

## Actors And Components

- User: browses, searches, selects, creates, and deletes mantra entries.
- Onboarding screen: captures the user's selected tradition, though only Hindu is active today.
- `mantras` screen: the main browsing and selection surface.
- SQLite `mantras` table: source of truth for built-in and custom mantra records.
- `useSessionStore`: receives the selected mantra when the user begins a session.
- `useSankalpaStore`: must be refreshed when a mantra deletion removes linked sankalpas.

## Content Model

- `id`: unique key for both seeded and custom mantra records.
- `tradition_id`: content-level tradition marker such as `hindu` or `custom`.
- `deity`: grouping label used for list sections.
- `sanskrit`: primary spiritual text shown prominently in the list.
- `transliteration`: readable label and primary name in many parts of the UI.
- `meaning`: short explanatory text.
- `recommended_count`: default per-session target used when starting jaap from the mantra list.

## Main Flows

### Load And Browse

1. App queries all mantra rows ordered by `deity`.
2. UI groups returned rows into section headers based on `deity`.
3. Search filters the in-memory list by Sanskrit, transliteration, or deity.
4. User taps a mantra card to select it.
5. A sticky CTA appears for the selected mantra and starts a session when pressed.

### Add Custom Mantra

1. User opens the add-mantra modal from the `+` action.
2. User enters at least a transliterated name.
3. App creates a `custom_<timestamp>` id.
4. App inserts the mantra into SQLite with `tradition_id = 'custom'`.
5. App defaults the Sanskrit field to the transliteration when Sanskrit is not provided.
6. App defaults `recommended_count` to `108`.
7. App reloads the list and closes the modal.

### Delete Mantra

1. User taps the delete action on a mantra card.
2. App asks for destructive confirmation.
3. App deletes linked sankalpas for that mantra first.
4. App deletes the mantra row.
5. App reloads mantra data and sankalpa data.
6. If the deleted mantra was currently selected in the list, selection is cleared.

## Rules

- Search is case-insensitive for transliteration and deity, but direct `includes()` for Sanskrit.
- Starting jaap from the mantra list uses `recommended_count` first, falling back to `defaultBeadCount`.
- Custom mantras are treated as first-class records once created.
- Deleting a mantra is permanent in the current design.
- Tradition choice is not yet used to filter the mantra library at runtime.

## Current Implementation Notes

- Seeded content is intentionally small and lives in database initialization.
- The same list can mix seeded Hindu content and user-authored custom content.
- The screen has no explicit distinction yet between curated content and custom entries beyond the underlying data fields.

## Edge Cases

- If the search returns no results, the UI offers an empty-state message and suggests adding a custom mantra.
- If a selected mantra is deleted, the local list selection is cleared.
- If the database is unavailable on web, the current shim returns no real mantra data.
- A custom mantra without a meaning falls back to `Personal custom mantra`.

## Current Gaps And Risks

- Seed content is still minimal, and the project todo list explicitly calls out adding more meaningful mantras.
- There is no separation yet between curated built-in content and user-authored content in UI or deletion policy.
- Deleting a mantra cascades into sankalpa loss, so a content action can remove long-term commitment data.
- Tradition architecture exists mostly as a future-facing promise rather than a fully implemented content-switching system.

## Planned Direction From The Blueprint

- Preserve a clean path to Buddhist, Sikh, and other traditions later.
- Support richer mantra detail over time, including meanings, deity context, and possibly audio.
- Move toward tradition-aware terminology without hard-coding one spiritual vocabulary everywhere.

## Open Questions

- Should future multi-tradition support stay in this subsystem, or eventually split into separate `traditions` and `content` specs?
- Should custom mantras be archived or hidden instead of permanently deleted?
