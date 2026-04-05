# Open Decisions

This file centralizes the main unresolved product and architecture questions across the spec tree.

## How To Use This File

- Use this as the shortlist of decisions that still need product clarity.
- Resolve an item here, then update the linked subsystem spec so the decision lives close to the behavior it affects.
- Remove or mark items settled once the decision is made.

## Practice Session

### Active Session Recovery
Question: Should active sessions survive app restarts, or is restart recovery out of scope for v1?
Why it matters: This changes whether in-memory session state is good enough or whether active-session persistence is required.
Source: [session-lifecycle.md](./practice-session/session-lifecycle.md)

### Completion Variants
Question: Should completion eventually include milestone-specific variants for streaks or sankalpa fulfilment?
Why it matters: This affects whether completion stays a single generic celebration flow or branches by milestone type.
Source: [completion-and-sharing.md](./practice-session/completion-and-sharing.md)

### Tradition-Aware Sharing
Question: Should share-card branding and message content become tradition-aware later?
Why it matters: This affects share-card copy, content ownership, and how tradition settings influence outbound content.
Source: [completion-and-sharing.md](./practice-session/completion-and-sharing.md)

### Sankalpa Visibility And History
Question: Should paused sankalpas surface differently across the rest of the app, and should completed sankalpas get an archive or celebration view?
Why it matters: This changes how sankalpa state appears outside the sankalpa screen and whether completed vows remain visible.
Source: [sankalpa-lifecycle.md](./practice-session/sankalpa-lifecycle.md)

## Content And Traditions

### Tradition Expansion Shape
Question: Should future multi-tradition support stay in this subsystem, or eventually split into separate `traditions` and `content` specs?
Why it matters: This affects the long-term organization of spiritual content and terminology logic.
Source: [mantra-library-and-traditions.md](./content-and-traditions/mantra-library-and-traditions.md)

### Custom Mantra Lifecycle
Question: Should custom mantras support editing, and should deletion become archive or hide behavior instead of permanent removal?
Why it matters: This affects content safety, user trust, and downstream effects on sankalpas and history.
Source: [custom-mantra-management.md](./content-and-traditions/custom-mantra-management.md)

### Seed Content Strategy
Question: Should starter content differ by selected tradition, and should seed content be versioned over time?
Why it matters: This affects onboarding experience, install consistency, and future content migrations.
Source: [mantra-seed-content.md](./content-and-traditions/mantra-seed-content.md)

## Progress And History

### Streak Ownership
Question: Should streaks remain persisted preference fields or eventually be recomputed from session history?
Why it matters: This affects consistency, migration behavior, and where the source of truth for continuity lives.
Source: [streak-model.md](./progress-and-history/streak-model.md)

### Stats Semantics
Question: Should stats become aware of selected default mala size when calculating derived metrics like `Malas`?
Why it matters: This affects whether current aggregates reflect user practice accurately once non-108 mala sizes are common.
Source: [stats-heatmap.md](./progress-and-history/stats-heatmap.md)

### Dashboard Scope
Question: Should the heatmap eventually cover a longer range, and should completed sankalpas or other long-term milestones appear in reporting views?
Why it matters: This changes whether stats remains a light dashboard or grows into a deeper history product.
Source: [stats-heatmap.md](./progress-and-history/stats-heatmap.md), [progress-tracking.md](./progress-and-history/progress-tracking.md)

## User Setup And Preferences

### Tradition As Preference
Question: Should tradition stay mostly an onboarding choice, or become a richer editable preference with migration rules later?
Why it matters: This affects content switching, terminology behavior, and how much user state can safely change post-setup.
Source: [onboarding-and-settings.md](./user-setup-and-preferences/onboarding-and-settings.md)

### Reminder Scope
Question: Should reminders stay as one simple daily reminder, or evolve into multiple reminder types with more dynamic copy?
Why it matters: This affects whether reminders remain a small settings feature or become a broader notification system.
Source: [reminder-behavior.md](./user-setup-and-preferences/reminder-behavior.md)

### Profile Direction
Question: Should `Change Name` become a real edit flow, and should the profile tab stay minimal or grow into a broader spiritual profile hub?
Why it matters: This determines whether profile remains a compact settings page or becomes a richer identity surface.
Source: [profile-settings.md](./user-setup-and-preferences/profile-settings.md)

### Feedback Destination
Question: Which support email or feedback destination should low-rating users send their written feedback to?
Why it matters: This determines when the currently disabled `Share Feedback` action can be enabled and whether feedback goes to email, form tooling, or a future backend.
Source: [review-and-feedback-prompt.md](./practice-session/review-and-feedback-prompt.md)

## Local First Data

### Bootstrap Safety
Question: Should demo seed history move to a development-only path, and how should existing installs migrate to production-safe initialization?
Why it matters: This affects startup safety and whether real user history can be overwritten by bootstrap logic.
Source: [seed-data-and-bootstrap.md](./local-first-data/seed-data-and-bootstrap.md)

### Sync Boundary
Question: If cloud backup arrives later, which parts of SQLite and AsyncStorage should remain local-only versus syncable?
Why it matters: This affects long-term data architecture and how storage ownership evolves.
Source: [storage-and-device-services.md](./local-first-data/storage-and-device-services.md), [persistence-ownership.md](./local-first-data/persistence-ownership.md)
