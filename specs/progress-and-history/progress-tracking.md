# Progress Tracking

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define how completed practice becomes persisted history, daily aggregates, streak state, and motivational reporting.

## Scope

In scope:

- Saving completed sessions and updating daily aggregates.
- Maintaining current streak and best streak state.
- Rendering stats cards, recent-session summaries, and the four-week heatmap.
- The relationship between raw session records and user-facing progress summaries.

Out of scope:

- Active session counting before completion.
- Mantra library curation and selection behavior.
- Sankalpa-specific logic except where completed sessions also affect long-term progress.

## Current Product Decisions

- Progress only becomes permanent at session completion.
- Streaks remain stored in persisted preferences for v1 instead of being recomputed live from session history.
- Daily aggregates are precomputed in `daily_stats` rather than derived fresh every time the stats screen opens.
- Stats currently present practice as count totals, recent history, malas, and a four-week heatmap.

## Actors And Components

- Completion screen: writes session and daily aggregate records.
- SQLite `sessions` table: raw historical session log.
- SQLite `daily_stats` table: pre-aggregated totals by date.
- `usePreferencesStore`: owns current streak, best streak, and last-session date.
- Stats screen: reads aggregate data for visualization.
- Profile screen: also surfaces best streak from persisted preferences.

## Data Model And Ownership

- `sessions` stores one record per completed session with mantra id, count, duration, and completion timestamp.
- `daily_stats` stores daily total count and daily session count keyed by date.
- Persisted preferences store owns `currentStreak`, `bestStreak`, and `lastSessionDate`.

## Save Flow

1. Completion screen inserts the finished session into `sessions`.
2. App finds or creates that day's row in `daily_stats`.
3. App increments `total_count` and `session_count` for the day.
4. App updates streak state using today's date string.
5. Stats surfaces reflect the new data on the next load or focus refresh.

## Streak Rules

- If `lastSessionDate` equals today, the streak does not increase again.
- If `lastSessionDate` equals yesterday, the current streak increments by one.
- If `lastSessionDate` is older than yesterday or missing, the current streak becomes `1`.
- `bestStreak` is updated whenever the new current streak exceeds it.

## Stats Screen Rules

- Aggregate totals are queried directly from `sessions`.
- Recent sessions are shown by joining saved session rows with mantra metadata.
- Heatmap color intensity is based on `daily_stats.total_count`.
- The current implementation renders a Monday-to-Sunday four-week grid.
- Future days in the current grid are shown with reduced opacity.

## User-Facing Metrics

- `Total Jaap`: sum of all session counts.
- `Sessions`: number of completed session records.
- `Malas`: derived from `SUM(count) / 108` in the current implementation.
- `Avg/Day`: total jaap divided by number of loaded daily-stat rows.
- `Current Streak` and `Best Streak`: sourced from persisted preferences.

## Why This Is A Subsystem

- This area owns the user's sense of momentum and history, which is central to habit retention.
- It has its own vocabulary and rules: streaks, best streak, daily totals, sessions, averages, and heatmap.
- Stats and persistence evolve together even though they surface across multiple screens.

## Edge Cases

- Multiple sessions on the same day should increase totals and session count without increasing streak more than once.
- An empty history should render empty recent-session state without crashing.
- Refreshing stats should requery the latest stored data.
- Date handling depends on ISO string splitting, so timezone-sensitive behavior should stay explicit if the app later changes how dates are stored.

## Current Gaps And Risks

- The database initializer intentionally seeds mock sessions and daily stats when history is sparse, which distorts real stats for production usage.
- Stats currently compute total malas as `SUM(count) / 108`, which assumes a fixed mala size even when the user can choose `27` or `54`.
- Streak state in persisted preferences and session history in SQLite can drift if data is cleared unevenly.
- `Avg/Day` currently divides by loaded `daily_stats` row count, which reflects active days in the fetched window rather than all calendar days.

## Open Questions

- Should streaks eventually be recomputed from session history instead of remaining separate persisted preference fields?
- Do we want completed sankalpas and other long-term milestones to appear in reporting views later?
