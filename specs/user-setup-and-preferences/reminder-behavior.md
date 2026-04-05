# Reminder Behavior

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define how daily reminder notifications are enabled, scheduled, updated, and constrained by the local device environment.

## Scope

In scope:

- Reminder permission requests.
- Reminder enable and disable flow.
- Time selection and rescheduling behavior.
- Notification content currently used for daily reminders.

Out of scope:

- Full messaging strategy for future reminder campaigns.
- Push-notification infrastructure or backend delivery.
- Non-reminder notifications.

## Current Product Decisions

- Reminders are local notifications, not server-driven push messages.
- Permission is requested only when the user tries to enable reminders.
- Only one daily reminder schedule should exist at a time.
- Reminder times are selectable in 30-minute increments.

## Main Flow

### Enable Reminder

1. User turns on the reminder toggle in profile.
2. App requests notification permission if needed.
3. If permission is granted, app cancels any prior `daily_reminder` schedules.
4. App schedules one repeating daily notification for `reminderTime`.
5. App sets `reminderEnabled = true`.

### Disable Reminder

1. User turns off the reminder toggle.
2. App cancels scheduled notifications tagged as `daily_reminder`.
3. App sets `reminderEnabled = false`.

### Change Reminder Time

1. User opens the time picker while reminders are enabled.
2. User selects a new time.
3. App stores the new `reminderTime`.
4. App reschedules the daily reminder at the new time if reminders are currently on.

## Notification Content

- Title: `Time for your Jaap 🪔`
- Body pattern: `Namaste <userName>! Your daily mantra practice awaits.`
- Data payload: `type = daily_reminder`

## Rules

- The scheduler should clear previous reminder schedules before creating a new one.
- Simulators currently return a successful permission result for convenience.
- If scheduling fails in Expo Go on Android, the app should explain the environment limitation instead of silently failing.

## Platform Constraints

- `expo-notifications` behavior differs between real devices, simulators, and Expo Go.
- Android Expo Go has known local-notification limitations for the current SDK setup.
- Reminder reliability is therefore partly an environment concern, not purely a product rule.

## Risks And Constraints

- There is no identifier persisted for the active reminder beyond searching scheduled notifications by payload type.
- Reminder copy is static today and not yet personalized by tradition or streak state.
- If the reminder feature grows substantially, this logic may deserve a separate notifications subsystem or deeper spec family.

## Open Questions

- Should reminder copy vary by user tradition, streak state, or time of day later?
- Should the app eventually support multiple reminder types, or keep exactly one daily reminder for simplicity?
