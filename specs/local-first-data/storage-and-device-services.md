# Storage And Device Services

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Describe the local-first architecture that keeps JaapSaathi usable without a backend in v1 and clarifies where each type of state lives.

## Scope

In scope:

- SQLite persistence, persisted Zustand state, and in-memory session state.
- App-start initialization and seed behavior.
- Notification setup as a device service that depends on local configuration.
- Platform-specific storage behavior, including the current web fallback.

Out of scope:

- Detailed business behavior for any one feature screen.
- Future cloud backup or sync protocols beyond noting them as likely evolution paths.

## Current Architecture Decisions

- JaapSaathi is local-first in v1 with no backend dependency for core flows.
- Queryable domain data lives in SQLite.
- Lightweight user preference state lives in persisted Zustand backed by AsyncStorage.
- In-progress session state lives only in memory until completion.
- `local-first-data` remains a top-level subsystem because storage and startup behavior cut across multiple product areas.

## Storage Ownership

### SQLite

Owns structured and queryable records:

- `mantras`
- `sessions`
- `daily_stats`
- `sankalpas`

### Persisted Zustand + AsyncStorage

Owns frequently-read preference and streak fields:

- user identity
- selected tradition
- default mala count
- onboarding completion
- haptic and reminder settings
- current streak, best streak, and last session date

### In-Memory Zustand

Owns volatile active-session state:

- active mantra
- live count
- live mala-round progress
- current target count
- start time

## Startup Sequence

1. Root layout starts before the main app stack is rendered.
2. App calls `initDatabase()`.
3. SQLite schema is created if missing.
4. Built-in mantra content is seeded if the mantra table is empty.
5. Mock session history and daily stats are seeded when history is sparse.
6. UI shows a loading indicator until initialization finishes.
7. Main router stack renders only after database setup completes.

## Device Services

- Notifications are scheduled locally with `expo-notifications`.
- Notification permission is requested lazily when the user enables reminders.
- Reminder scheduling is effectively part of local preference application, not a server-driven workflow.
- Haptics and sharing are also local device integrations, but their feature behavior is documented in the product subsystems that use them.

## Platform Behavior

- Native platforms use SQLite through `expo-sqlite`.
- Web currently returns a no-op database shim with empty reads and inert writes.
- Reminder behavior can vary by environment, especially in Expo Go on Android.

## Why This Is A Subsystem

- Local-first behavior is a core product promise in the blueprint, not just an implementation detail.
- Storage ownership decisions affect multiple features at once, especially stats, streaks, content, and sankalpa progress.
- Device-service constraints already influence user-facing reminder behavior and future sharing or haptic design.
- Keeping this as a top-level spec area makes it easier to answer cross-cutting architecture questions about where state lives and what happens during startup.

## Edge Cases

- If web is used, the current app cannot rely on true persistent SQLite behavior.
- If initialization fails, the app logs the error and still exits loading state.
- If data is cleared unevenly across SQLite and AsyncStorage, user-visible state can drift.
- Seed logic that runs on sparse history can erase earlier session data in favor of demo data.

## Current Gaps And Risks

- Mock history seeding is useful for UI demos but conflicts with real-world production stats.
- The web database shim means platform behavior differs sharply between native and web.
- Persistence is split across SQLite and AsyncStorage, so reset, migration, and backup changes need careful coordination.
- There is no formal migration layer yet beyond `CREATE TABLE IF NOT EXISTS`.

## Open Questions

- What is the future plan for moving from demo seed data to migration-safe production initialization?
- If cloud backup arrives later, which parts of SQLite and AsyncStorage should remain local-only versus syncable?
