# Stats Heatmap

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define the stats dashboard view, especially the four-week heatmap and its supporting aggregate assumptions.

## Scope

In scope:

- Top-level stats summary cards.
- Four-week heatmap generation and coloring rules.
- Recent-session list behavior.
- Refresh and reload behavior on the stats screen.

Out of scope:

- The lower-level streak calculation model.
- Session save logic before stats reads the data.
- Future long-range analytics beyond the current dashboard.

## Current Product Decisions

- The stats screen is a compact motivation dashboard, not a deep analytics tool.
- The heatmap focuses on the last four weeks in a Monday-to-Sunday grid.
- Summary metrics are intentionally lightweight and easy to scan.

## Data Sources

- Aggregate counts come from the `sessions` table.
- Heatmap squares come from `daily_stats`.
- Recent-session rows join `sessions` with `mantras`.
- Current streak display comes from persisted preferences.

## Main View Sections

- `Total Jaap`
- `Streak`
- `Sessions`
- `Malas`
- `Avg/Day`
- last four weeks heatmap
- recent sessions list

## Heatmap Rules

- Render 28 days aligned to Monday through Sunday columns.
- Future days in the current window display as faded/empty.
- Color intensity is based on `daily_stats.total_count`.
- Current thresholds are:
  - `0` -> neutral background
  - `<108` -> low intensity
  - `<324` -> medium intensity
  - `>=324` -> high intensity

## Recent Sessions Rules

- Show up to five recent sessions.
- Display mantra text, date, count, and duration summary.
- Empty state should render cleanly when there are no saved sessions.

## Refresh Behavior

- Screen reloads data on focus.
- Pull-to-refresh triggers the same `loadData()` path.
- Stats should reflect saved completion data after a user returns from the completion flow.

## Risks And Constraints

- `Malas` currently assumes `108` beads regardless of user-selected mala size.
- `Avg/Day` is based on loaded daily-stat rows, not all calendar days in the window.
- Heatmap fidelity depends on `daily_stats` remaining synchronized with session saves.

## Open Questions

- Should the heatmap eventually cover a longer range than four weeks?
- Should stats become aware of selected default mala size when calculating derived metrics like `Malas`?
