# Custom Mantra Management

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define how user-authored mantra entries are created, validated, stored, and removed without confusing them with built-in content.

## Scope

In scope:

- Add-mantra modal behavior.
- Required and optional fields for custom mantra creation.
- Default values applied to custom mantra records.
- Deletion behavior and downstream effects on sankalpas and selection state.

Out of scope:

- Built-in mantra curation.
- Future rich mantra detail pages.
- Session counting behavior after a mantra has been selected.

## Current Product Decisions

- Custom mantras are stored in the same SQLite table as seeded mantras.
- A custom mantra becomes immediately selectable for jaap once saved.
- Transliteration is the only required input.
- Deletion is currently permanent.

## Data Rules

- `id` is generated as `custom_<timestamp>`.
- `tradition_id` is always saved as `custom`.
- `deity` falls back to `Custom` if the field is blank.
- `sanskrit` falls back to the transliterated title if blank.
- `meaning` falls back to `Personal custom mantra` if blank.
- `recommended_count` defaults to `108`.

## Create Flow

1. User opens the add-mantra modal from the mantra screen.
2. User enters a transliterated title and may optionally add deity/category, Sanskrit text, and meaning.
3. App validates that transliteration is not empty.
4. App inserts the new record into SQLite.
5. App reloads the mantra list.
6. App clears modal state and closes the modal.

## Delete Flow

1. User taps delete on a mantra card.
2. App asks for confirmation.
3. App deletes any linked sankalpas for that mantra first.
4. App deletes the mantra row itself.
5. App reloads mantra and sankalpa state.
6. App clears local selection if the deleted mantra had been selected.

## UX Rules

- A user should never need to provide full Sanskrit text to create a usable custom mantra.
- Newly created custom mantras should appear in the same grouped list as other mantra records.
- Delete remains destructive, so the UI should keep confirmation explicit.

## Risks And Constraints

- Custom and curated mantras are not visually separated in the current UI.
- A delete action can remove long-term vow data because linked sankalpas are deleted first.
- There is no edit flow yet, so correcting mistakes currently requires delete-and-recreate behavior.

## Open Questions

- Should custom mantras eventually support editing rather than only create and delete?
- Should deletion become archive/hide behavior once users build up significant sankalpa or history data?
