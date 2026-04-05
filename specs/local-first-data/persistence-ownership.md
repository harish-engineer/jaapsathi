# Persistence Ownership

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define where different categories of state belong so future features do not end up split across storage layers arbitrarily.

## Scope

In scope:

- Ownership boundaries between SQLite, persisted preferences, and in-memory session state.
- The reasoning behind the current split.
- Rules of thumb for placing new state in the correct layer.

Out of scope:

- Detailed feature behavior within each product subsystem.
- Future cloud sync implementation details.

## Current Storage Layers

### SQLite

Use for:

- structured relational records
- query-heavy data
- historical data
- aggregate records that support reporting

Current examples:

- `mantras`
- `sessions`
- `daily_stats`
- `sankalpas`

### Persisted Preferences

Use for:

- lightweight per-user defaults
- settings toggles
- preference values needed across app launches
- simple continuity state that is read frequently

Current examples:

- `userName`
- `selectedTradition`
- `defaultBeadCount`
- `onboardingComplete`
- `hapticsEnabled`
- `reminderEnabled`
- `reminderTime`
- streak fields

### In-Memory Session State

Use for:

- volatile state that changes rapidly during one active flow
- state that should not be committed until completion

Current examples:

- live count
- active mantra id
- active target count
- start time
- live mala-round count

## Decision Rules

- If data must support filtering, joins, or reporting later, prefer SQLite.
- If data is simple user configuration needed across app launches, prefer persisted preferences.
- If data is temporary and tied to a live active flow, prefer in-memory state until commit time.
- If a value is derived entirely from more durable data, avoid persisting it separately unless there is a strong product reason.

## Current Tensions

- Streak fields live in persisted preferences even though they are conceptually derived from completed sessions.
- Session continuity is intentionally not persisted mid-flow, which keeps the model simple but limits recovery.
- Mock bootstrap behavior can blur the line between durable real data and demo-only data.

## Risks And Constraints

- Splitting related state across storage layers can create drift during reset or migration operations.
- Overusing persisted preferences for derived state increases reconciliation complexity later.
- Overusing SQLite for fast UI-only toggles adds unnecessary structure and query overhead.

## Open Questions

- Should streaks remain a persisted preference concern or move closer to session-derived state later?
- If active-session recovery becomes a product requirement, which pieces of in-memory session state should become durable?
