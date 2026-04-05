# Review And Feedback Prompt

Owner: TBD
Status: draft
Last Updated: 2026-04-05
Related: [../index.md](../index.md), [./completion-and-sharing.md](./completion-and-sharing.md)

## Purpose

Define when JaapSaathi should ask for post-session sentiment, how that prompt branches into store review versus private feedback, and what is intentionally deferred until a support channel exists.

## Scope

In scope:

- The one-time trigger after meaningful session completion.
- The in-app star prompt shown on mobile after completion.
- The high-rating handoff into native store review.
- The low-rating feedback placeholder state while no support inbox exists.

Out of scope:

- Backend feedback ingestion.
- Ongoing recurring review prompts.
- Full customer-support tooling or analytics pipelines.

## Current Product Decisions

- The prompt should appear only after `3` real completed sessions.
- Mock seeded sessions must not count toward this threshold.
- The prompt should be one-time for now.
- Ratings of `4` or `5` should attempt the native App Store or Play Store review flow.
- Ratings of `1` to `3` should stay private and invite written feedback instead of redirecting to public review.
- Feedback sending remains disabled until a support email is configured.

## Trigger Rules

1. User completes a real jaap session and lands on the completion screen.
2. App saves the session successfully.
3. App counts real session records only, excluding seeded rows whose ids start with `mock_`.
4. If the real-session count is at least `3` and the prompt has not already been shown, app opens the prompt.

## Prompt Flow

### High Rating

1. User taps `4` or `5` stars.
2. App dismisses the custom prompt.
3. App attempts `expo-store-review`.
4. If native review is unavailable in the current build or environment, app shows a polite thank-you message instead of failing silently.

### Lower Rating

1. User taps `1`, `2`, or `3` stars.
2. App reveals a multiline feedback field inside the prompt.
3. App shows a disabled `Share Feedback` action.
4. App explains that feedback sending will be enabled after support email setup is complete.

## Persistence

- Prompt-shown state lives in persisted preferences storage.
- The current implementation does not persist the typed low-rating feedback draft across app restarts.

## Risks And Constraints

- Native store review behavior varies by environment and may not appear in Expo Go or pre-release builds.
- Because there is no backend or support inbox yet, low-rating feedback cannot be delivered today.
- One-time prompt state means users who dismiss the prompt will not see it again unless the flag is reset manually.

## Open Questions

- Which support email or feedback destination should power the low-rating `Share Feedback` action?
- Should the app eventually re-prompt after substantial improvement or only ever ask once?
