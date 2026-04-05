# Seed Data And Bootstrap

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define what happens during startup database initialization, including schema creation, built-in content seeding, and the current demo-data bootstrap behavior.

## Scope

In scope:

- `initDatabase()` startup behavior.
- Schema creation for current SQLite tables.
- Built-in mantra seeding.
- Mock history seeding for sparse data.

Out of scope:

- Detailed behavior of each feature that later reads the seeded data.
- Future cloud sync or migration engines beyond noting likely evolution.

## Current Product Decisions

- Database initialization happens before the main app UI renders.
- Built-in mantra content is seeded only when the mantra table is empty.
- Demo session history is currently seeded when session history is sparse.
- Startup favors a ready-to-demo UI over production-safe bootstrap purity.

## Startup Sequence

1. Root layout calls `initDatabase()` on app startup.
2. App opens or reuses the SQLite database.
3. App runs `CREATE TABLE IF NOT EXISTS` for all current tables.
4. App checks whether mantra rows exist.
5. If not, app inserts the built-in mantra seed set.
6. App checks whether session history count is below `10`.
7. If it is, app deletes `sessions` and `daily_stats`.
8. App inserts roughly three months of randomized mock history for UI realism.

## Seeded Built-In Content

The current built-in mantra seed set includes:

- `Om`
- `Om Namah Shivaya`
- `Om Gam Ganapataye Namaha`
- `Gayatri`

Each is inserted with `tradition_id = 'hindu'` and a default `recommended_count = 108`.

## Demo Data Rules

- Sparse history is currently treated as a signal that the app should seed mock data.
- Mock sessions span recent dates with randomized gaps, counts, durations, and mantra ids.
- Daily aggregate rows are generated alongside the mock sessions.

## Why This Helps Today

- The stats and history UI look populated during development and demos.
- Developers can quickly inspect realistic-looking screens without manual data entry.

## Risks And Constraints

- Sparse real user history can be overwritten by demo bootstrap logic.
- Startup behavior is not yet separated into development-only versus production-safe paths.
- There is no explicit migration versioning yet.
- The web database shim bypasses all real bootstrap persistence behavior.

## Desired Future Direction

- Keep schema creation and content seeding.
- Remove or gate mock-history seeding behind a development-only path.
- Add migration-safe initialization that never destroys legitimate user data.

## Open Questions

- Should demo seed history move to a development flag, script, or hidden debug action?
- When production initialization is introduced, how should existing seeded demo installs be migrated safely?
