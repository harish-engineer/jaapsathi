# Profile Settings

Owner: TBD
Status: draft
Last Updated: 2026-04-05
Related: [../index.md](../index.md)

## Purpose

Define the current profile tab as the user's settings hub, including what is actually editable today and what is still placeholder or cleanup material.

## Scope

In scope:

- Profile header content.
- Editable settings currently exposed in the profile tab.
- Placeholder and testing-only actions that still exist in the UI.

Out of scope:

- First-run onboarding behavior.
- Reminder scheduling internals beyond the profile entry points.
- Long-term stats or history presentation outside of the best-streak summary.

## Current Product Decisions

- The profile tab is the main post-onboarding settings surface.
- It should feel personal and practice-oriented rather than like generic app settings.
- The current implementation keeps the screen lightweight and preference-focused.

## Current Sections

- User avatar and name header.
- Tradition label.
- Best streak summary.
- Haptic feedback toggle.
- Daily reminder toggle and time row.
- Default mala count row.
- Placeholder `Change Name` row.
- Development-only testing tools section.

## Editable Controls Today

- Haptic feedback toggle updates preferences immediately.
- Reminder toggle enables or disables daily reminders.
- Reminder time row opens the time picker when reminders are enabled.
- Default mala count cycles between `108`, `27`, and `54`.
- Development builds expose explicit testing actions for seeding mock history, clearing practice data, and starting from scratch.

## Non-Final Or Placeholder Elements

- `Change Name` looks interactive but has no editing flow yet.
- Testing tools are intentionally hidden outside development builds.

## UX Risks

- Users may expect `Change Name` to work immediately.
- Even in development, destructive testing tools need clear labels because they can wipe local progress quickly.
- The current screen does not yet expose some blueprint-level preferences like favourite mantra or richer profile identity.

## Open Questions

- Should `Change Name` become an inline edit, modal, or separate settings detail screen later?
- Should the profile tab stay minimal, or grow into a broader spiritual-profile and preferences hub?
