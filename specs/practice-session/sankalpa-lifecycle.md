# Sankalpa Lifecycle

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Describe the long-horizon vow flow that wraps around repeated one-mala sessions for a specific mantra.

## Scope

In scope:

- Sankalpa creation, validation, pause, resume, and fulfilment.
- Progress calculations and countdown framing on the sankalpa screen.
- The relationship between sankalpas and completed jaap sessions.
- How matching sankalpa progress is surfaced during the counter experience.

Out of scope:

- General mantra library curation outside of mantra selection for a sankalpa.
- Streak and stats aggregation beyond sankalpa-specific progress.
- Historical or social sharing features that do not currently exist.

## Current Product Decisions

- A sankalpa is a multi-session vow for one specific mantra.
- One active or paused sankalpa is allowed per mantra at a time.
- One session still equals one mala, so sankalpa progress accumulates over many sessions rather than stretching one session target.
- Sankalpa progress is only credited when a completed session matches the sankalpa's mantra.

## Actors And Components

- User: creates a vow, starts matching jaap sessions, pauses or resumes it, and may manually mark it fulfilled.
- Sankalpa screen: main management UI for vows.
- `useSankalpaStore`: source of truth for loaded active and paused sankalpas.
- SQLite `sankalpas` table: persisted record of vow state.
- `useSessionStore`: starts a fresh one-mala session from a sankalpa card.
- Completion flow: adds progress into the matching active sankalpa.

## Sankalpa Data Model

- `mantra_id`: ties the vow to one mantra.
- `mantra_name`: denormalized display name for card rendering.
- `target_count`: total jaap count required for fulfilment.
- `current_count`: accumulated progress from completed sessions.
- `duration_days`: intended vow duration.
- `start_date` and `end_date`: date framing for daily-needed guidance.
- `status`: `active`, `paused`, or `completed`.

## Main Flows

### Create Sankalpa

1. User opens the create modal from the sankalpa screen.
2. User chooses a mantra that does not already have an active or paused vow.
3. User chooses a preset or custom total target.
4. User chooses a preset or custom duration.
5. UI shows a simple preview of approximate required jaaps per day.
6. App inserts the new sankalpa as `active` with `current_count = 0`.
7. New sankalpa appears in the active list immediately.

### Start Jaap From Sankalpa

1. User taps `Start Jaap` on an active sankalpa card.
2. App starts a new session for the same mantra using `preferences.defaultBeadCount`.
3. User completes a normal one-mala session in the counter flow.
4. Completion later contributes that session count to the sankalpa.

### Pause Or Resume

1. User confirms pause or taps resume.
2. App updates the sankalpa row and local store status.
3. Paused sankalpas remain visible in the list but should not receive automatic progress.

### Fulfilment

1. A sankalpa can be marked fulfilled manually from the card.
2. It can also become `completed` automatically when added session progress reaches or exceeds `target_count`.
3. Completed sankalpas are removed from the active list in the current design.

## Status Rules

- `active`: shown as progress-in-motion, can start jaap, pause, and accept automatic progress.
- `paused`: shown but not treated as currently advancing.
- `completed`: removed from the visible active list and not available for further progress.

## Calculation Rules

- `pct = current_count / target_count`, capped at `100%`.
- `daysLeft` is derived from `end_date - today`.
- `dailyNeeded` is derived from remaining jaaps divided by remaining days.
- The counter banner only shows when the matched sankalpa exists and is `active`.

## Why This Is Part Of Practice Session

- Sankalpa extends the core jaap flow rather than replacing it.
- Its progress model depends on completed sessions for the same mantra.
- It has distinct rules, but those rules stay closely tied to session creation, counting context, and completion behavior.

## Edge Cases

- Selecting a blocked mantra in the create flow should not create a second active or paused sankalpa for that mantra.
- Invalid custom target or duration input blocks creation.
- If days left reaches zero or below, `dailyNeeded` falls back to remaining total count.
- If a mantra is deleted from the library, linked sankalpas are deleted too.
- If a sankalpa is paused, the current counter banner should not show it even though `getSankalpaForMantra` can still return paused items.

## Current Gaps And Risks

- The store helper named `getSankalpaForMantra` returns active or paused items, but automatic progress increments only apply to active items.
- Starting jaap from a sankalpa uses the user's default mala size, not a sankalpa-specific session size, which is correct for the current one-mala-per-session model but worth keeping explicit.
- End dates are computed as `now + durationDays`, so product wording should stay consistent about whether the start day is counted inclusively.
- There is no archival or history view for completed sankalpas yet.

## Open Questions

- Should paused sankalpas surface differently across the rest of the app, especially on the counter screen?
- Should completed sankalpas eventually have their own archive or celebration view?
