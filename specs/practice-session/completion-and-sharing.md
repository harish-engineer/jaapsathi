# Completion And Sharing

Owner: TBD
Status: draft
Last Updated: 2026-04-05
Related: [../index.md](../index.md)

## Purpose

Define the post-session experience from the instant a session reaches completion through celebration, persistence handoff, and optional sharing.

## Scope

In scope:

- Transition from the counter into completion.
- Save-on-mount behavior for finished sessions.
- Celebration UI content and post-session calls to action.
- Share-card capture and native share handoff.
- Mobile review and feedback prompt timing tied to completion.

Out of scope:

- The live counting behavior before completion.
- Broader stats logic beyond the completion handoff.
- Future social feed or friend-sharing systems.

## Current Product Decisions

- A completed session should feel celebratory, not purely transactional.
- Save behavior happens automatically when the completion screen mounts.
- Share behavior uses an image capture of a composed card, then hands it to the native share sheet.
- Post-session actions currently prioritize continuing jaap or viewing stats.
- A soothing temple-bell sound should play when the completion screen is reached so the user can hear that one-mala jaap is complete even with eyes closed.
- After `3` real completed sessions, mobile should show a one-time sentiment prompt from the completion screen.

## Completion Entry

1. Counter reaches `count >= targetCount`.
2. App routes to `/completion`.
3. Completion screen snapshots duration from `startTime`.
4. Completion screen saves the session exactly once using a ref guard.

## Save Flow

1. Load mantra metadata for the finished `mantraId`.
2. Insert a `sessions` record.
3. Upsert the matching `daily_stats` row.
4. Update streak state in persisted preferences.
5. Add progress to the matching active sankalpa, if present.
6. Decide whether the one-time review prompt should appear.
7. Exit loading state and render celebration content.

## Celebration UI

- Show mantra, count, malas, and duration in a summary card.
- Show streak reinforcement when a streak exists.
- Play a completion bell sound as the arrival cue for the celebration state.
- Offer a shareable card preview.
- Optionally present the one-time review and feedback prompt on mobile once the session milestone is reached.
- Offer `Continue Jaap` and `View Stats` actions.

## Share Flow

1. User taps `Share to status`.
2. App captures the share card via `react-native-view-shot`.
3. App checks whether native sharing is available.
4. If available, app opens the native share sheet with the generated image.
5. If not available, app shows an alert.

## Navigation Rules

- `Continue Jaap` resets the session and returns to the counter tab.
- `View Stats` resets the session and routes to the stats tab.
- Save should not run twice during remount or StrictMode behavior.

## Risks And Constraints

- Save is tied to screen mount, so routing behavior must remain predictable.
- The route currently passes a `duration` param that the screen does not use.
- Sharing depends on device support and environment capabilities.
- The share card currently uses fixed copy and branding.
- Store review availability varies by build type and platform environment.
- Low-rating feedback delivery is intentionally incomplete until a support inbox exists.

## Open Questions

- Should completion eventually include milestone-specific variants for streaks or sankalpa fulfilment?
- Should share-card branding and message content become tradition-aware later?
