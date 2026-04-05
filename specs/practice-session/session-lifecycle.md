# Session Lifecycle

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define how an active jaap session is created, displayed, advanced, completed, and handed off into celebration, persistence, and the next action.

## Scope

In scope:

- Starting a session from mantra selection or from counter fallback behavior.
- In-memory session state during active counting.
- Counter-screen behavior, timer display, haptic cues, and milestone handling.
- Completion trigger, completion-screen save flow, and post-session actions.
- Sankalpa awareness during a session when the mantra matches an active vow.

Out of scope:

- Mantra library curation and search behavior.
- Streak calculation details and stats aggregation rules.
- Database schema details beyond the session lifecycle touchpoints.
- Future social features beyond the current share-to-status flow.

## Current Working Assumption

- The current product model treats `targetCount` as both the number of beads in one mala and the number required to complete the session.
- This is now a deliberate product decision: one session equals one mala.

## Actors And Components

- User: chooses a mantra, taps to count, and decides what to do after completion.
- `mantras` screen: starts a session with a chosen mantra and target.
- `counter` screen: displays the active mantra, count, timer, streak snapshot, and matching sankalpa progress.
- `completion` screen: persists the finished session, updates related progress, and offers share or navigation actions.
- `useSessionStore`: owns in-memory active session state.
- `usePreferencesStore`: supplies default bead count and haptic settings.
- `useSankalpaStore`: supplies matching sankalpa context and accepts progress on completion.
- SQLite persistence: receives the final session record after completion.

## Session State Model

- `isActive`: whether a session is currently underway.
- `mantraId`: the mantra tied to the current session.
- `count`: current chant count for the session.
- `malaRounds`: derived full-round count based on the current target model.
- `targetCount`: current completion threshold and current round-size basis because one session is one mala.
- `startTime`: timestamp used to derive elapsed duration.

## Entry Paths

### Primary Entry

1. User chooses a mantra on the `mantras` tab.
2. App calls `startSession(selectedMantra.id, selectedMantra.recommended_count || defaultBeadCount)`.
3. App routes to the `counter` tab with a fresh active session.

### Counter Fallback Entry

1. User lands on the counter without an active session.
2. App attempts to reload the last known `session.mantraId`.
3. If no mantra is available, app falls back to the seeded `Om` mantra.
4. App starts a fresh session using `preferences.defaultBeadCount`.

## Main Flow

1. Session starts with `count = 0`, `malaRounds = 0`, and `startTime = Date.now()`.
2. Counter screen loads the active mantra and starts a timer derived from `startTime`.
3. User taps anywhere on the screen to increment the count.
4. App updates `count` and recomputes `malaRounds` from the current `targetCount`.
5. If haptics are enabled, app emits a light haptic on each tap.
6. If the session mantra has an active matching sankalpa, counter shows a compact progress banner.
7. When the updated count reaches the target, app emits a heavy haptic and routes to `/completion`.
8. Completion screen saves the session, updates daily stats and streaks, contributes to sankalpa progress, and shows celebration UI.
9. User can continue into a fresh session with the same mantra context or leave for stats.

## Completion Flow

1. Completion screen snapshots duration from `session.startTime`.
2. App inserts a session row into SQLite.
3. App updates or inserts the corresponding `daily_stats` row for the session date.
4. App updates streak state in persisted preferences.
5. App adds session count to the matching active sankalpa, if one exists.
6. App renders celebration details, streak feedback, and a shareable session card.
7. `Continue Jaap` or `View Stats` both call `resetSession()` before routing away.

## Interaction Rules

- A tap should do nothing when no session is active.
- Default-bead-count changes can still update a just-started session if the count is still `0`.
- `resetSession()` ends the active session but intentionally preserves the last mantra id and target count for continuity.
- Sankalpa progress is visible during counting but only mutates permanently after session completion.
- Share flow depends on capturing the completion card as an image and handing it to the native share sheet.
- A single session is intended to represent exactly one mala, not a multi-mala target.

## Edge Cases

- If the selected mantra no longer exists, the counter falls back to a safe `Om` mantra representation.
- If database save fails on completion, the screen currently logs a warning and still exits loading state.
- If sharing is unavailable on the device, the app shows an alert instead of sharing.
- If the user completes multiple sessions on the same day, the streak should not increment more than once.
- If a sankalpa exists but is paused, the counter banner should not render because the current UI only shows active sankalpas.

## Dependencies And Hand-Offs

- Depends on mantra selection behavior from `content-and-traditions`.
- Hands completed session records to `progress-and-history`.
- Hands matching session totals to `sankalpa-lifecycle`.
- Relies on `local-first-data` for persistence and device APIs.

## Current Gaps And Risks

- Counter milestone haptics are hard-coded to `108`, even though the app allows `27` and `54`.
- The completion route passes a `duration` param, but completion derives its own duration from `startTime` and does not use the route value.
- Session state is not persisted mid-session, so the current flow may not recover well from app termination during an active jaap.
- `resetSession()` preserves target and mantra for continuity, but that behavior should stay explicit because it affects how a new session begins after completion.

## Suggested Future Split

- Keep celebration and sharing in this spec for now because they are inseparable from the current completion experience.
- If the project grows a broader social layer later, extract a separate spec for share-card generation and outbound sharing behavior.

## Open Questions

- Should active sessions survive app restarts, or is restart recovery out of scope for v1?
