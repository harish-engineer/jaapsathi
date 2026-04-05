# Mantra Seed Content

Owner: TBD
Status: draft
Last Updated: 2026-03-31
Related: [../index.md](../index.md)

## Purpose

Define the built-in starter mantra set that ships with a fresh install and clarify the role of seeded content in the product.

## Scope

In scope:

- The default built-in mantra rows inserted on first bootstrap.
- Why those rows exist and what they are meant to provide.
- The difference between curated starter content and demo/mock history.

Out of scope:

- Custom mantra creation.
- Runtime search and selection behavior beyond using the seeded rows.
- Future rich mantra detail pages.

## Current Product Decisions

- A fresh install should have a usable core mantra library without requiring user setup.
- Built-in mantra seed content is curated Hindu-first content.
- Seeded mantra content is separate in purpose from mock history used for UI demos.

## Current Built-In Starter Set

- `Om`
- `Om Namah Shivaya`
- `Om Gam Ganapataye Namaha`
- `Gayatri`

Each record currently includes:

- `tradition_id = 'hindu'`
- a `deity`
- Sanskrit text
- transliteration
- short meaning
- `recommended_count = 108`

## Why This Exists

- The app needs at least one usable mantra even if the user never creates custom content.
- The counter fallback relies on the presence of a seeded `Om` mantra when possible.
- A small curated set makes the app feel alive on first launch.

## Content Principles

- Built-in content should be spiritually coherent and respectful.
- The initial set should be small but meaningful.
- Seed content should be safe to assume in UI fallback paths.

## Risks And Constraints

- The current set is still minimal and may feel too sparse for a spiritual app with a mantra-first promise.
- There is no versioned curation process yet for adding or revising built-in rows.
- If the project later expands traditions, starter content may need to vary by selected tradition.

## Open Questions

- Should future starter content differ by selected tradition after onboarding?
- Should seed content eventually be versioned so new installs and upgraded installs stay consistent?
