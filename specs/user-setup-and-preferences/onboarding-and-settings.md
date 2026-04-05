# Onboarding And Settings

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Describe how JaapSaathi personalizes itself on first launch and how the user later manages the defaults that shape daily practice.

## Scope

In scope:

- First-run onboarding and the completion gate into the main app.
- Personal identity fields and spiritual defaults stored in preferences.
- Reminder enablement, reminder time selection, and haptic preferences.
- Profile-level controls that directly mutate user-facing practice settings.

Out of scope:

- Mantra library behavior outside of tradition selection context.
- Session-counting behavior after the user enters the main app.
- Long-term analytics beyond the streak summary shown in profile.

## Current Product Decisions

- Onboarding is required until the user completes a single first-run setup screen.
- The onboarding flow currently captures name, tradition, and default beads per mala.
- Only Hindu is selectable today; other traditions are visible but disabled.
- Preferences are persisted locally and immediately affect other screens.

## Actors And Components

- User: completes setup and adjusts daily preferences later.
- Onboarding screen: first-run data collection and gate into the tabbed app.
- Profile screen: current surface for editing preferences after onboarding.
- `usePreferencesStore`: persisted source of truth for preference state.
- Notification helper functions: request permissions, schedule reminders, and cancel reminders.

## Preferences Owned Here

- `userName`
- `selectedTradition`
- `defaultBeadCount`
- `onboardingComplete`
- `hapticsEnabled`
- `reminderEnabled`
- `reminderTime`
- `currentStreak`, `bestStreak`, and `lastSessionDate` also live in this store, though their behavior is specified in `progress-and-history`.

## Main Flows

### First-Run Onboarding

1. App opens on onboarding until `onboardingComplete` is `true`.
2. User enters a display name.
3. User chooses a tradition, though only Hindu is currently available.
4. User chooses default beads per mala by cycling between `108`, `27`, and `54`.
5. App persists the values and routes into the main counter tab.

### Manage Haptics

1. User opens the profile screen.
2. User toggles haptics on or off.
3. Preference updates immediately and affects future session feedback.

### Manage Daily Reminder

1. User enables the reminder toggle.
2. App requests notification permission.
3. If granted, app schedules a daily local notification for the chosen time.
4. If disabled later, app cancels scheduled reminders of type `daily_reminder`.
5. If reminder is already enabled and the user picks a new time, app reschedules it.

### Change Default Mala Count

1. User taps the default-mala-count row in profile.
2. App cycles the value between `108`, `27`, and `54`.
3. Fresh or untouched sessions adopt the new value.

## Reminder Rules

- Permission is requested only when reminders are being enabled.
- Existing scheduled daily reminders are cleared before a new one is scheduled.
- Reminder time options are currently generated every 30 minutes from `04:00` to `22:30`.
- Reminder scheduling behavior is constrained by the Expo runtime and device environment.

## Why This Is A Subsystem

- These settings define the user's identity and daily defaults across the rest of the app.
- Onboarding and profile share ownership of the same persisted preference state.
- This area is likely to grow with feedback prompts, favourite mantra preferences, and richer identity settings.

## Edge Cases

- Empty name blocks onboarding completion.
- If reminder permission is denied, the app keeps reminders off and surfaces an alert.
- Simulators currently return a successful permission result from the helper for convenience.
- Reminder scheduling can fail in Expo Go on Android, in which case the app shows an alert about environment limitations.
- The `Change Name` row is present in UI but does not currently open an edit flow.

## Current Gaps And Risks

- The profile screen still exposes a `Test App From Scratch` action that the todo list says should be removed.
- There is no dedicated edit flow yet for changing the user's name even though the settings UI implies one.
- The blueprint mentions more profile fields and reminder nuance than the current implementation supports.
- Tradition is captured in onboarding but is not yet deeply connected to runtime content filtering or terminology changes.

## Open Questions

- Should tradition selection remain mostly an onboarding choice, or become a richer editable preference with migration rules later?
- Should reminder copy and scheduling logic stay here, or move into a separate notification-focused spec if messaging becomes more sophisticated?
