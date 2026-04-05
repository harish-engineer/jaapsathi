# Spec Index

This is the first-pass spec tree for JaapSaathi.
Current mode: bootstrap.
Decision: `local-first-data` remains a top-level subsystem because storage ownership and startup behavior cut across multiple product areas.

## How To Use This Spec System

- Start here to choose the right subsystem.
- Open a subsystem `index.md` when you know the area but need the right spec file.
- Read the broad subsystem spec first for orientation.
- Read the narrower spec files in that folder when you are changing one specific behavior.
- Use [open-decisions.md](./open-decisions.md) when you want the current unresolved product and architecture questions in one place.

## Current Fixed Decisions

- One session equals one mala.
- `sankalpa` lives under `practice-session`, not as a top-level subsystem.
- `local-first-data` stays top-level because storage and startup behavior are cross-cutting.

## Open Decisions

- [open-decisions.md](./open-decisions.md)

## Practice Session
Scope: Active jaap flow from mantra selection through counting, completion, celebration, sharing, and sankalpa-linked session behavior.
Keywords: counter, session, jaap, target, mala, completion, haptics, sharing, sankalpa
Read this when: changing the main chanting flow, counter logic, sankalpa-linked session behavior, completion behavior, or post-session actions.

- [index.md](./practice-session/index.md)

## Content And Traditions
Scope: Mantra library, search and selection, custom mantra creation, and future multi-tradition expansion.
Keywords: mantras, library, search, deity, tradition, content, custom mantra
Read this when: changing mantra data, mantra browsing, custom mantra flows, or tradition-specific content.

- [index.md](./content-and-traditions/index.md)

## Progress And History
Scope: Streaks, session persistence, daily aggregates, stats summaries, and recent history views.
Keywords: streak, stats, history, sessions, heatmap, daily stats, aggregates
Read this when: changing saved session records, streak rules, stats cards, or reporting views.

- [index.md](./progress-and-history/index.md)

## User Setup And Preferences
Scope: Onboarding, user identity, selected tradition, default mala size, reminder settings, and profile controls.
Keywords: onboarding, profile, preferences, reminder, haptics, user name, tradition
Read this when: changing first-run experience, user settings, or personal configuration.

- [index.md](./user-setup-and-preferences/index.md)

## Local First Data
Scope: On-device storage, database initialization, seeded content, persisted preference state, and device service setup.
Keywords: local-first, sqlite, zustand, asyncstorage, notifications, initialization, seed data
Read this when: changing persistence rules, schema, storage ownership, startup initialization, or device integrations.

- [index.md](./local-first-data/index.md)
