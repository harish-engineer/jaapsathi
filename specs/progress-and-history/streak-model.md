# Streak Model

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define the exact rules and persistence model for daily streak continuity so future changes do not quietly break habit tracking.

## Scope

In scope:

- Current streak, best streak, and last-session-date logic.
- When streak state is updated.
- Same-day, next-day, and missed-day behavior.
- Where streak state lives today.

Out of scope:

- Heatmap and aggregate stats rendering.
- Reminder behavior intended to support streaks.
- Future gamification systems such as shields or XP.

## Current Product Decisions

- Streak state is updated only on session completion.
- Streak state is persisted in preferences, not recomputed live from session history.
- Multiple sessions on the same day do not increment the streak more than once.

## Source Of Truth Today

- `currentStreak`
- `bestStreak`
- `lastSessionDate`

These fields are stored in the persisted preferences store.

## Update Trigger

1. A session completes successfully.
2. Completion flow derives `todayString` from the current completion timestamp.
3. App calls `preferences.updateStreak(todayString)`.
4. The preference store applies streak rules and updates persisted values.

## Rules

- If `lastSessionDate === todayString`, return without increasing the streak.
- If `lastSessionDate` equals yesterday, increment `currentStreak` by one.
- Otherwise set `currentStreak = 1`.
- Always update `lastSessionDate = todayString` after a non-duplicate completion.
- Update `bestStreak` when the new current streak exceeds the previous best.

## Behavioral Examples

- First-ever completed session: streak becomes `1`.
- Two sessions on the same day: streak remains unchanged after the first update.
- Session completed the day after the previous session: streak increments.
- Session completed after missing one or more full days: streak resets to `1`.

## Why It Works For V1

- It is cheap to compute and easy to surface across screens.
- It avoids requerying historical data on every app launch.
- It matches the current local-first architecture with minimal complexity.

## Risks And Constraints

- If SQLite session history and persisted preferences are cleared separately, streak state can drift from recorded history.
- Timezone handling is tied to ISO date-string derivation, so any future timezone policy change must update this model carefully.
- Recomputing best streak from history later may expose differences from the persisted values users already have.

## Open Questions

- Should streaks eventually be recomputed from session history for stronger consistency?
- If cloud backup arrives later, should streak fields sync as stored values or be recalculated on restore?
