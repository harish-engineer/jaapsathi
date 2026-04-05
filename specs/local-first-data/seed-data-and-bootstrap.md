# Seed Data And Bootstrap

Owner: TBD
Status: draft
Last Updated: 2026-04-05
Related: [../index.md](../index.md)

## Purpose

Define what happens during startup database initialization, including schema creation, built-in content seeding, and how test data is now kept out of the production bootstrap path.

## Scope

In scope:

- `initDatabase()` startup behavior.
- Schema creation for current SQLite tables.
- Built-in mantra seeding.
- Development-only test-data helpers.

Out of scope:

- Detailed behavior of each feature that later reads the seeded data.
- Future cloud sync or migration engines beyond noting likely evolution.

## Current Product Decisions

- Database initialization happens before the main app UI renders.
- Built-in mantra content is seeded only when the mantra table is empty.
- Startup must never inject mock sessions or mock stats automatically.
- Test history seeding is explicit and development-only.

## Startup Sequence

1. Root layout calls `initDatabase()` on app startup.
2. App opens or reuses the SQLite database.
3. App runs `CREATE TABLE IF NOT EXISTS` for all current tables.
4. App checks whether mantra rows exist.
5. If not, app inserts the built-in mantra seed set.
6. App renders normally without creating mock session or stats data.

## Seeded Built-In Content

The current built-in mantra seed set includes:

- `Om`
- `Om Namah Shivaya`
- `Om Gam Ganapataye Namaha`
- `Gayatri`

Each is inserted with `tradition_id = 'hindu'` and a default `recommended_count = 108`.

## Development Testing Helpers

- `seedMockHistoryForTesting()` explicitly replaces local sessions, daily stats, and sankalpas with realistic mock history for internal testing.
- `clearPracticeDataForTesting()` removes local sessions, daily stats, and sankalpas while keeping built-in mantra content.
- `resetDatabaseForFreshStart()` additionally removes custom mantras so the app can return to a clean onboarding-ready state.
- These actions should only be reachable in development builds, not in published production builds.

## Why This Helps Today

- Production bootstrap remains safe for real users.
- Developers can still populate realistic-looking stats and history without manual chanting.
- Empty-state, onboarding, reminder, and review-prompt testing are easier because reset behavior is explicit.

## Risks And Constraints

- Existing local installs that already contain old mock history still need an explicit reset if you want to clear them.
- There is no explicit migration versioning yet.
- The web database shim bypasses all real bootstrap persistence behavior.

## Desired Future Direction

- Keep schema creation and content seeding.
- Keep all mock-history creation manual and development-only.
- Add migration-safe initialization that never destroys legitimate user data.

## Open Questions

- When production initialization is introduced, how should existing seeded demo installs be migrated safely?
