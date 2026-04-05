# Local First Data Specs

## Storage And Device Services
Summary: Documents how the app boots local storage, seeds content, persists state, and uses device APIs for reminders and session-adjacent capabilities.
Keywords: sqlite, local storage, asyncstorage, zustand persist, seed data, initialization, notifications
Read this when: changing database schema, startup initialization, seeded data rules, or persistence ownership.

- [storage-and-device-services.md](./storage-and-device-services.md)

## Seed Data And Bootstrap
Summary: Defines what happens during app startup, when seed data is inserted, and how bootstrap behavior differs from production-safe initialization.
Keywords: bootstrap, seed data, init database, startup, mock data, migrations, first launch
Read this when: changing database initialization, default content seeding, demo data behavior, or startup safety.

- [seed-data-and-bootstrap.md](./seed-data-and-bootstrap.md)

## Persistence Ownership
Summary: Defines which data belongs in SQLite, persisted preferences, or in-memory session state and why.
Keywords: persistence ownership, sqlite, asyncstorage, zustand, session state, storage boundaries
Read this when: deciding where new state should live or refactoring storage boundaries between subsystems.

- [persistence-ownership.md](./persistence-ownership.md)
