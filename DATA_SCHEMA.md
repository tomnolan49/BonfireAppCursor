# Bonfire — Unified Data Schema

This document is the single source of truth for the Bonfire data model. It reconciles
the shapes used by:

- **Admin Portal** (`BonfireAdminPortal/` — Next.js / TypeScript)
- **Resident App** (HTML/JS screens at repo root: `newsfeed-screen.*`, `amenities-screen.*`, etc.)

Both surfaces read and write the same entities — the admin site is richer, but every
field on the admin side maps to something the resident app displays (or will display).
This doc gives the backend engineer everything needed to stand up a database on AWS.

---

## Table of contents

1. [Overview](#1-overview)
2. [Conventions](#2-conventions)
3. [High-level entity map](#3-high-level-entity-map)
4. [Core: communities, accounts, users, residences, groups](#4-core-communities-accounts-users-residences-groups)
5. [Access & permissions](#5-access--permissions)
6. [Newsfeed, reactions, polls, events on posts](#6-newsfeed)
7. [Events & RSVPs](#7-events)
8. [Amenities & reservations](#8-amenities)
9. [Approval requests](#9-approval-requests)
10. [Violations & compliance](#10-violations--compliance)
11. [Dues & assessments](#11-dues--assessments)
12. [Finances (published snapshots)](#12-finances)
13. [File Hub](#13-file-hub)
14. [Recommendations](#14-recommendations)
15. [Directory settings](#15-directory-settings)
16. [Notifications (outbound)](#16-notifications)
17. [Messages (1-1 and group)](#17-messages)
18. [AI Knowledge Base + AI chat](#18-ai-knowledge-base)
19. [Community settings, features, subscription](#19-community-settings)
20. [Activity log / dashboard stats](#20-activity-log)
21. [Invites & onboarding](#21-invites--onboarding)
22. [Attachments & media (S3)](#22-attachments--media)
23. [Enum reference](#23-enum-reference)
24. [Recommended AWS stack](#24-recommended-aws-stack)
25. [Appendix A — Postgres DDL sketch](#25-appendix-a--postgres-ddl-sketch)

---

## 1. Overview

Bonfire is a **multi-tenant** community platform. The tenant unit is a **community**
(HOA, condo association, apartment complex, neighborhood). Every non-global table
carries a `community_id` for isolation.

Two user surfaces consume the same data:

| Surface       | Who uses it                          | Writes to                                                 |
| ------------- | ------------------------------------ | --------------------------------------------------------- |
| Admin portal  | Community managers, board members    | Almost every table (moderation, publishing, config)       |
| Resident app  | Homeowners, renters, household memb. | Posts, comments, reactions, RSVPs, reservations, etc.     |

**Identity model.** A real person has a single global `account` (the login
identity — email, phone, password/OTP). The same account can belong to **multiple
communities** — e.g. the owner of a condo in one city and a vacation home in
another. Per-community data (role, status, residence, posts, etc.) lives on a
separate `user` record that links to `account`. See
[account](#42-account) and [user](#43-user) in §4.

Authentication is OTP-based (email or SMS) against `account`. Once authenticated,
the client picks an active community; every request thereafter is scoped to
`(community_id, user_id)` where `user_id` is the community-specific membership.
See [§21 Invites & onboarding](#21-invites--onboarding).

**Payments model.** Each community connects its own bank via **Stripe Connect**
(one Stripe connected account per community). Resident payments (dues,
reservation fees, approval fees) settle directly into that community's bank via
Stripe Connect — other communities can't see or touch those funds. Bonfire bills
the community separately on its own Stripe platform account for the subscription
plan. See [§19.3](#193-community_subscription), [§19.4](#194-stripe-connect-account)
and [§24](#24-recommended-aws-stack).

---

## 2. Conventions

### 2.1 Identifiers

- Primary keys are **UUID v7** (or ULID) stored as `UUID` / `CHAR(26)`.
- All IDs are opaque — surface them as strings to clients.
- Where the codebase currently hard-codes string keys (e.g. `"newsfeed"`, `"amenities"`
  for permission keys, or `"quickbooks"` for integrations), those remain **string
  enums** stored as TEXT — they are stable external identifiers, not PKs.

### 2.2 Timestamps

- Every table includes `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- Mutable tables include `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()` (trigger on
  update).
- Soft-deletable tables include `deleted_at TIMESTAMPTZ NULL`. Hard deletes are
  reserved for user-initiated data erasure / GDPR.

### 2.3 Money

- **All monetary values are stored in cents as `BIGINT`** (e.g. `fee_cents`,
  `amount_cents`, `balance_cents`). The admin code currently uses plain `number`
  dollar amounts in some places (`feeAmount: 75`) and cents in others
  (`feeCents: 10000` in the resident app). **Canonical format is cents** — convert
  on input and format on output.

### 2.4 Dates and times

- Calendar dates (no time zone): `DATE` (`YYYY-MM-DD`). Used for event dates, dues
  due dates, reservation day fields.
- Timestamps with instant semantics: `TIMESTAMPTZ` stored in UTC.
- Time-of-day: `TIME` for simple clock times (event `start_time`, `end_time`).

### 2.5 Text, JSON, enums

- Short enumerations live as Postgres enum types (see [§23](#23-enum-reference)).
- Structured but flexible payloads (reaction counts, form responses, publication
  snapshots) live as `JSONB`.
- Long free text uses `TEXT`. Short text uses `VARCHAR(n)` only for genuine caps
  (e.g. role tag labels, `VARCHAR(28)`).

### 2.6 Denormalization policy

The mock data often duplicates resident name/address onto child records
(`Reservation.residentName`, `Violation.address`). **Canonical data is normalized**;
denormalized caches are optional read-model columns named with a `_cache` suffix
and kept up to date by triggers or background jobs.

### 2.7 Multi-tenancy

- Every domain table has `community_id UUID NOT NULL REFERENCES community(id)`.
- Every domain-table index starts with `community_id` so that per-tenant reads
  stay on a narrow b-tree slice.
- Row-level security on Postgres is recommended:
  `CREATE POLICY tenant_isolation USING (community_id = current_setting('app.community_id')::uuid);`

### 2.8 Naming

- Tables: `snake_case`, singular for entities (`user`), join tables named after the
  relationship (`residence_member`, `role_member`, `group_member`).
- Foreign keys: `<table>_id`.

---

## 3. High-level entity map

```
account (global login)
   │
   └── user (per-community membership) ─── residence_member ── residence
                 │                                                  │
community ──┬────┘                                                  ├── directory_settings
            ├── role_member ── role                                 └── dues_payment
            ├── group_member ── group
            ├── post, comment, reaction, poll_vote, event_rsvp, ...
            ├── amenity ── reservation
            ├── event ── event_rsvp
            ├── approval_template ── approval_request
            ├── violation_type ── violation_record ── violation_note
            ├── dues_item ── dues_late_fee, dues_item_residence, dues_payment
            ├── finance_year ── finance_income_row, finance_expense_row
            │                    └── finance_publication
            ├── file_group ── file_item
            ├── reco_category ── reco_provider ── reco_review, reco_provider_upvote
            ├── notification ── notification_recipient
            ├── message_thread ── thread_participant, message
            ├── ai_knowledge_source, ai_conversation ── ai_message, ai_token_usage
            ├── community_feature, community_subscription, stripe_connect_account
            ├── invite
            └── activity_event (audit log)
```

---

## 4. Core: communities, accounts, users, residences, groups

### 4.1 `community`

The tenant. Maps to admin `MOCK_COMMUNITY` + general-settings page. Each community
owns its own bank relationship via a Stripe Connect account — see
[§19.4](#194-stripe-connect-account) for the full connected-account table.

| Column             | Type         | Null | Notes                                                       |
| ------------------ | ------------ | ---- | ----------------------------------------------------------- |
| `id`               | UUID         | PK   |                                                             |
| `name`             | TEXT         | NO   | e.g. "Mills Farm HOA"                                       |
| `community_type`   | ENUM         | NO   | `hoa` \| `condo` \| `apartment` \| `neighborhood`           |
| `city`             | TEXT         | NO   |                                                             |
| `state`            | VARCHAR(2)   | NO   |                                                             |
| `zip`              | VARCHAR(10)  | NO   |                                                             |
| `description`      | TEXT         | YES  | Long description shown in profile and marketing.            |
| `unit_count`       | INT          | YES  | Total number of residences (for capacity planning).         |
| `photo_url`        | TEXT         | YES  | S3 URL for the community hero image.                        |
| `fiscal_year`      | TEXT         | YES  | e.g. "Jan 1 – Dec 31" (from `mills-farm-info`).             |
| `management_company_name` | TEXT  | YES  |                                                             |
| `management_phone` | TEXT         | YES  |                                                             |
| `management_email` | TEXT         | YES  |                                                             |
| `management_address` | TEXT       | YES  |                                                             |
| `emergency_phone`  | TEXT         | YES  |                                                             |
| `annual_meeting_text` | TEXT      | YES  |                                                             |
| `default_currency` | VARCHAR(3)   | NO   | default `"USD"` — used for all community-side Stripe charges.|
| `created_at`       | TIMESTAMPTZ  | NO   |                                                             |
| `updated_at`       | TIMESTAMPTZ  | NO   |                                                             |

### 4.2 `account`

Global login identity. One row per real person, regardless of how many communities
they join. This is what the OTP flow authenticates against.

| Column               | Type         | Null | Notes                                                         |
| -------------------- | ------------ | ---- | ------------------------------------------------------------- |
| `id`                 | UUID         | PK   |                                                               |
| `email`              | TEXT         | NO   | Globally unique. Lowercase on write.                          |
| `email_verified_at`  | TIMESTAMPTZ  | YES  |                                                               |
| `phone`              | TEXT         | YES  | E.164. Globally unique if set.                                |
| `phone_verified_at`  | TIMESTAMPTZ  | YES  |                                                               |
| `first_name`         | TEXT         | NO   | Default display name; may be overridden per community.        |
| `last_name`          | TEXT         | NO   |                                                               |
| `avatar_url`         | TEXT         | YES  | S3. Defaults used across communities.                         |
| `last_login_at`      | TIMESTAMPTZ  | YES  |                                                               |
| `last_community_id`  | UUID         | YES  | Convenience cache so we can skip the picker on re-entry.      |
| `created_at`         | TIMESTAMPTZ  | NO   |                                                               |
| `updated_at`         | TIMESTAMPTZ  | NO   |                                                               |
| `deleted_at`         | TIMESTAMPTZ  | YES  |                                                               |

Indexes: `UNIQUE (email)`, `UNIQUE (phone) WHERE phone IS NOT NULL`.

> If you pick Cognito for auth, `account` can be a thin mirror of the Cognito user
> pool — `id` maps to the Cognito sub, and email/phone stay in Cognito. The rest
> of the schema (everything with `account_id` or `user_id`) stays the same.

### 4.3 `user`

A person's **membership in a specific community**. The same account can have many
users across many communities; per-community state (status, role, activity) all
lives here. Maps to admin `Person` + `Candidate` + resident-app profile screens.

| Column                  | Type         | Null | Notes                                                         |
| ----------------------- | ------------ | ---- | ------------------------------------------------------------- |
| `id`                    | UUID         | PK   |                                                               |
| `community_id`          | UUID         | NO   | FK → `community(id)`.                                         |
| `account_id`            | UUID         | NO   | FK → `account(id)`.                                           |
| `display_name`          | TEXT         | YES  | Optional override (nickname in this community). NULL = account name. |
| `avatar_url`            | TEXT         | YES  | Optional override of account avatar.                          |
| `status`                | ENUM         | NO   | `active` \| `pending` \| `inactive`                           |
| `membership_role`       | ENUM         | NO   | See [PersonRole](#23-enum-reference). Describes tenure type.  |
| `community_join_date`   | DATE         | YES  | "Neighbor since 2019".                                        |
| `last_active_at`        | TIMESTAMPTZ  | YES  | Last time this user hit this community's API.                 |
| `created_at`            | TIMESTAMPTZ  | NO   |                                                               |
| `updated_at`            | TIMESTAMPTZ  | NO   |                                                               |
| `deleted_at`            | TIMESTAMPTZ  | YES  |                                                               |

Indexes: `UNIQUE (community_id, account_id)` (one membership per person per
community), `(community_id, status)`, `(account_id)` (for cross-community
"switch community" lookups).

Reads that need name/email/phone should join `account`. Convenience views
(`user_with_account`) are recommended.

**`membership_role` vs access-control role**: `membership_role` describes what kind
of resident the person is (Owner / Renter / etc.) — a property of the person's
relationship to their home. Admin/governance permissions come from the **[§5
`role` table](#5-access--permissions)**. A person can be `Owner` (membership) AND
hold the `Board of Directors` role (access).

### 4.4 `residence`

A physical address / household. One residence may have many `user`s linked through
`residence_member`. Maps to admin `Residence` + resident-app household profile
(with kids / pets fields lifted from `auth-create-residence.html` and
`profile-screen.html`).

| Column                    | Type        | Null | Notes                                                     |
| ------------------------- | ----------- | ---- | --------------------------------------------------------- |
| `id`                      | UUID        | PK   |                                                           |
| `community_id`            | UUID        | NO   | FK                                                        |
| `address`                 | TEXT        | NO   | "1024 Millstone Creek Rd"                                 |
| `unit`                    | TEXT        | YES  | "Unit 204" if applicable                                  |
| `household_name`          | TEXT        | YES  | "The Nolans" — shown on directory detail                  |
| `primary_contact_user_id` | UUID        | YES  | FK → `user(id)`                                           |
| `kids_count`              | INT         | YES  | From onboarding `children`                                |
| `kids_detail`             | TEXT        | YES  | Names / ages free text                                    |
| `pets_count`              | INT         | YES  |                                                           |
| `pets_detail`             | TEXT        | YES  | Names / types free text                                   |
| `cover_photo_url`         | TEXT        | YES  |                                                           |
| `is_hidden_in_directory`  | BOOL        | NO   | default `false`; drives admin directory "hide" flag       |
| `status`                  | ENUM        | NO   | `active` \| `pending` \| `inactive`                       |
| `balance_cents`           | BIGINT      | NO   | default 0. Running unpaid dues balance (see §11).         |
| `join_date`               | DATE        | YES  | When the residence joined the community record.           |
| `created_at`              | TIMESTAMPTZ | NO   |                                                           |
| `updated_at`              | TIMESTAMPTZ | NO   |                                                           |

Indexes: `(community_id)`, `(community_id, address)`,
`UNIQUE (community_id, address, unit)`.

### 4.5 `residence_member`

Links users to the residences they live in. Supports edge cases like a property
manager on multiple residences, or a landlord + tenant on the same home.

| Column           | Type | Null | Notes                                                            |
| ---------------- | ---- | ---- | ---------------------------------------------------------------- |
| `residence_id`   | UUID | PK*  | FK                                                               |
| `user_id`        | UUID | PK*  | FK                                                               |
| `role`           | ENUM | NO   | `owner` \| `co_owner` \| `household_member` \| `renter` \| `property_manager` \| `management_company` |
| `is_primary`     | BOOL | NO   | Exactly one per residence enforced by partial unique index.      |
| `moved_in_at`    | DATE | YES  |                                                                  |
| `moved_out_at`   | DATE | YES  | NULL while still active.                                         |

Indexes: `UNIQUE (residence_id) WHERE is_primary` (one primary per home).

### 4.6 `group`

Arbitrary groupings for targeting (dues, notifications, violations). From admin
`Group`. Target type is either people or residences.

| Column         | Type | Null | Notes                                       |
| -------------- | ---- | ---- | ------------------------------------------- |
| `id`           | UUID | PK   |                                             |
| `community_id` | UUID | NO   | FK                                          |
| `name`         | TEXT | NO   |                                             |
| `description`  | TEXT | YES  |                                             |
| `target_type`  | ENUM | NO   | `residences` \| `people`                    |
| `color`        | TEXT | YES  | Tailwind token key (e.g. `"cypress"`)       |
| `is_system`    | BOOL | NO   | default `false` — locked from deletion      |
| `created_at` / `updated_at` | TIMESTAMPTZ | NO | |

### 4.7 `group_member`

| Column       | Type | Null | Notes                                          |
| ------------ | ---- | ---- | ---------------------------------------------- |
| `group_id`   | UUID | PK*  |                                                |
| `member_id`  | UUID | PK*  | Points to `residence.id` or `user.id`          |
| `member_type`| ENUM | PK*  | `residence` \| `user` — must match group.target_type |

---

## 5. Access & permissions

Maps to admin `Role`, `Permission`, `PermissionGroup`, and the new `tag_label`
concept from the latest Access & Roles work. Defaults are seeded once per community.

### 5.1 `role`

| Column         | Type          | Null | Notes                                                         |
| -------------- | ------------- | ---- | ------------------------------------------------------------- |
| `id`           | UUID          | PK   |                                                               |
| `community_id` | UUID          | NO   | FK                                                            |
| `name`         | TEXT          | NO   | `"Resident"`, `"Admin - Community Manager"`, `"Full Access"`, custom. |
| `description`  | TEXT          | YES  |                                                               |
| `tag_label`    | VARCHAR(28)   | YES  | Shown next to member names in the community (e.g. "Board Member"). |
| `is_default`   | BOOL          | NO   | default `false`. Default roles can't be deleted.              |
| `permissions`  | JSONB         | NO   | `{ [permission_key]: "none"\|"view"\|"manage" }` — see 5.2   |
| `created_at` / `updated_at` | TIMESTAMPTZ | NO | |

Seed per community on creation: `Resident` (all `none`), `Admin - Community Manager`
(most `manage`, no billing), `Full Access` (all `manage`).

### 5.2 Permission keys (stable strings)

Defined in admin `PERMISSION_GROUPS`:

| Group          | Keys                                                                                   |
| -------------- | -------------------------------------------------------------------------------------- |
| Content        | `newsfeed`, `events`, `filehub`, `recommendations`, `directory`, `ai_kb`, `messages`, `notifications` |
| Operations     | `amenities`, `approvals`, `violations`                                                 |
| Finances       | `finances`, `dues`, `bank`, `subscription`                                             |
| Residences     | `users`, `analytics`                                                                    |
| Admin          | `general`, `app_sections`, `access_roles`                                               |

Level enum: `none` (hides feature) / `view` (read-only) / `manage` (CRUD).

### 5.3 `role_member`

| Column     | Type | Null | Notes         |
| ---------- | ---- | ---- | ------------- |
| `role_id`  | UUID | PK*  | FK            |
| `user_id`  | UUID | PK*  | FK            |

A user may hold multiple roles; effective permissions are the **union** at each key
(`manage` > `view` > `none`).

---

## 6. Newsfeed

Covers admin `FeedPost`, `FeedComment`, `PollOption`, `EventDetails` + resident app
reactions, poll votes, and event cards on posts.

### 6.1 `post`

| Column          | Type         | Null | Notes                                                   |
| --------------- | ------------ | ---- | ------------------------------------------------------- |
| `id`            | UUID         | PK   |                                                         |
| `community_id`  | UUID         | NO   | FK                                                      |
| `author_id`     | UUID         | NO   | FK → `user(id)`                                         |
| `type`          | ENUM         | NO   | `text` \| `image` \| `video` \| `poll` \| `event`       |
| `body`          | TEXT         | YES  | Main text. Empty allowed for poll/event only            |
| `image_url`     | TEXT         | YES  | Single image. For galleries, use `post_media` table     |
| `video_url`     | TEXT         | YES  |                                                         |
| `event_id`      | UUID         | YES  | FK → `event(id)` if `type='event'` references a real event |
| `is_pinned`     | BOOL         | NO   | default `false`                                         |
| `is_hidden`     | BOOL         | NO   | Admin moderation                                        |
| `created_at`    | TIMESTAMPTZ  | NO   |                                                         |
| `updated_at`    | TIMESTAMPTZ  | NO   |                                                         |
| `deleted_at`    | TIMESTAMPTZ  | YES  |                                                         |

Indexes: `(community_id, created_at DESC)` — the default feed ordering.

### 6.2 `post_media` (optional galleries)

| Column       | Type   | Null | Notes                                   |
| ------------ | ------ | ---- | --------------------------------------- |
| `id`         | UUID   | PK   |                                         |
| `post_id`    | UUID   | NO   | FK                                      |
| `kind`       | ENUM   | NO   | `image` \| `video`                      |
| `url`        | TEXT   | NO   |                                         |
| `display_order` | INT | NO   |                                         |

### 6.3 `post_reaction`

One row per emoji per user per post. Admin dashboards expose counts; clients
compute `{ emoji → count }` via aggregation.

| Column     | Type        | Null | Notes                 |
| ---------- | ----------- | ---- | --------------------- |
| `post_id`  | UUID        | PK*  |                       |
| `user_id`  | UUID        | PK*  |                       |
| `emoji`    | TEXT        | PK*  | Unicode emoji, e.g. `"👍"` |
| `created_at`| TIMESTAMPTZ| NO   |                       |

### 6.4 `post_comment`

| Column       | Type        | Null | Notes                                      |
| ------------ | ----------- | ---- | ------------------------------------------ |
| `id`         | UUID        | PK   |                                            |
| `post_id`    | UUID        | NO   | FK                                         |
| `author_id`  | UUID        | NO   | FK → `user(id)`                            |
| `body`       | TEXT        | NO   |                                            |
| `is_admin_reply` | BOOL    | NO   | Admin-on-behalf-of-community posts         |
| `created_at` | TIMESTAMPTZ | NO   |                                            |
| `deleted_at` | TIMESTAMPTZ | YES  |                                            |

### 6.5 `poll` / `poll_option` / `poll_vote`

Polls always embed in a `post` (`post.type = 'poll'`).

**`poll`** (1:1 with post)

| Column         | Type        | Null | Notes                    |
| -------------- | ----------- | ---- | ------------------------ |
| `post_id`      | UUID        | PK   | FK → `post(id)`          |
| `question`     | TEXT        | NO   | Poll title               |
| `allow_multiple` | BOOL      | NO   | default `false`          |
| `closes_at`    | TIMESTAMPTZ | YES  |                          |

**`poll_option`**

| Column         | Type | Null | Notes   |
| -------------- | ---- | ---- | ------- |
| `id`           | UUID | PK   |         |
| `post_id`      | UUID | NO   | FK      |
| `label`        | TEXT | NO   |         |
| `display_order`| INT  | NO   |         |

**`poll_vote`**

| Column         | Type | Null | Notes   |
| -------------- | ---- | ---- | ------- |
| `poll_option_id`| UUID| PK*  | FK      |
| `user_id`      | UUID | PK*  | FK      |
| `created_at`   | TIMESTAMPTZ | NO |     |

When `allow_multiple=false`, enforce `UNIQUE (post_id, user_id)` via a helper column
or trigger.

---

## 7. Events

Standalone community events. Posts of `type='event'` reference these via
`post.event_id`.

### 7.1 `event`

| Column           | Type        | Null | Notes                                                   |
| ---------------- | ----------- | ---- | ------------------------------------------------------- |
| `id`             | UUID        | PK   |                                                         |
| `community_id`   | UUID        | NO   | FK                                                      |
| `title`          | TEXT        | NO   |                                                         |
| `kind`           | ENUM        | NO   | `meeting` \| `social` \| `townhall` \| `party` \| `announcement` \| `other` |
| `start_date`     | DATE        | NO   |                                                         |
| `start_time`     | TIME        | NO   |                                                         |
| `end_time`       | TIME        | YES  |                                                         |
| `location`       | TEXT        | YES  |                                                         |
| `summary`        | TEXT        | YES  | Short blurb in cards.                                   |
| `details`        | TEXT        | YES  | Long description.                                       |
| `cover_image_url`| TEXT        | YES  |                                                         |
| `allow_rsvp`     | BOOL        | NO   | default `true`                                          |
| `notify_on_publish` | BOOL     | NO   | One-shot: send push when the event was created.         |
| `created_by`     | UUID        | NO   | FK → `user(id)`                                         |
| `created_at`/`updated_at` | TIMESTAMPTZ | NO |                                                  |

Indexes: `(community_id, start_date)` for upcoming/past splits.

### 7.2 `event_rsvp`

| Column         | Type | Null | Notes                                   |
| -------------- | ---- | ---- | --------------------------------------- |
| `event_id`     | UUID | PK*  | FK                                      |
| `user_id`      | UUID | PK*  | FK                                      |
| `response`     | ENUM | NO   | `yes` \| `maybe` \| `no`                |
| `responded_at` | TIMESTAMPTZ | NO |                                       |

Resident app stores a boolean in `localStorage` today — backend replaces that with
this table. `rsvp_count` in admin is a computed aggregate:
`COUNT(*) WHERE response='yes'`.

---

## 8. Amenities

### 8.1 `amenity`

Maps to admin `MockAmenityItem` + resident-app `AMENITIES`. Unifies
`fee_per_hour_cents`/`deposit_cents` (resident) with `fee_amount`/`deposit_amount`
(admin) — canonical is **cents**.

| Column                  | Type        | Null | Notes                                                         |
| ----------------------- | ----------- | ---- | ------------------------------------------------------------- |
| `id`                    | UUID        | PK   |                                                               |
| `community_id`          | UUID        | NO   | FK                                                            |
| `name`                  | TEXT        | NO   |                                                               |
| `short_description`     | TEXT        | YES  | One-liner in cards                                            |
| `long_description`      | TEXT        | YES  | Rules + hours blob                                            |
| `active`                | BOOL        | NO   | default `true` — inactive hides from residents                |
| `allow_reservations`    | BOOL        | NO   | default `true` — if false, info-only                          |
| `auto_approve`          | BOOL        | NO   | default `false`                                               |
| `requires_fee`          | BOOL        | NO   | default `false`                                               |
| `fee_cents`             | BIGINT      | YES  | Per booking slot or per hour; see `fee_basis`                 |
| `fee_basis`             | ENUM        | YES  | `per_booking` \| `per_hour`                                    |
| `requires_deposit`      | BOOL        | NO   | default `false`                                               |
| `deposit_cents`         | BIGINT      | YES  |                                                               |
| `booking_slot_minutes`  | INT         | NO   | default `60`                                                  |
| `max_advance_days`      | INT         | NO   | default `7`                                                   |
| `hours_text`            | TEXT        | YES  | Free-text display string                                      |
| `rules`                 | JSONB       | YES  | `string[]` of rule bullets                                    |
| `photo_url`             | TEXT        | YES  |                                                               |
| `gallery_urls`          | JSONB       | YES  | `string[]`                                                    |
| `created_at` / `updated_at` | TIMESTAMPTZ | NO |                                                         |

### 8.2 `reservation`

Admin `MockReservation` + resident-app `bookings`. Unified status enum.

| Column             | Type        | Null | Notes                                                      |
| ------------------ | ----------- | ---- | ---------------------------------------------------------- |
| `id`               | UUID        | PK   |                                                            |
| `community_id`     | UUID        | NO   |                                                            |
| `amenity_id`       | UUID        | NO   | FK → `amenity(id)`                                         |
| `residence_id`     | UUID        | YES  | FK                                                         |
| `user_id`          | UUID        | NO   | Who booked it                                              |
| `starts_at`        | TIMESTAMPTZ | NO   | Canonical slot start                                       |
| `ends_at`          | TIMESTAMPTZ | NO   |                                                            |
| `slot_label_cache` | TEXT        | YES  | e.g. "2:00 PM – 4:00 PM" for display                       |
| `status`           | ENUM        | NO   | `pending` \| `approved` \| `completed` \| `rejected` \| `cancelled` |
| `note`             | TEXT        | YES  | Resident-provided note ("Family gathering")                |
| `reject_message`   | TEXT        | YES  | Admin-provided reason                                      |
| `fee_cents`        | BIGINT      | YES  |                                                            |
| `fee_paid`         | BOOL        | NO   | default `false`                                            |
| `deposit_cents`    | BIGINT      | YES  |                                                            |
| `deposit_returned` | BOOL        | NO   | default `false`                                            |
| `payment_method`   | ENUM        | YES  | `card` \| `ach` \| `none`                                  |
| `stripe_payment_intent_id` | TEXT | YES  | Fee charge on the community's Stripe Connect account.      |
| `stripe_deposit_payment_intent_id` | TEXT | YES | Refundable deposit (if separate from fee).              |
| `stripe_connect_account_id` | TEXT | YES  | `acct_…` denormalized for reconciliation.                  |
| `submitted_at`     | TIMESTAMPTZ | NO   |                                                            |
| `approved_by`      | UUID        | YES  | FK → `user(id)`                                            |
| `rejected_by`      | UUID        | YES  | FK                                                         |
| `action_at`        | TIMESTAMPTZ | YES  | Last state-change timestamp                                |

Indexes: `(amenity_id, starts_at)` for conflict detection, `(community_id, status, starts_at)` for admin queues.

---

## 9. Approval requests

Admin `RequestTemplate` + `FormSection` define the form; `IncomingRequest`
captures submissions (mirrored by resident `REQUEST_TYPES` + `requests`).

### 9.1 `approval_template`

| Column         | Type | Null | Notes                                      |
| -------------- | ---- | ---- | ------------------------------------------ |
| `id`           | UUID | PK   |                                            |
| `community_id` | UUID | NO   |                                            |
| `name`         | TEXT | NO   | e.g. "Home Architectural Change"           |
| `description`  | TEXT | YES  | Short summary                              |
| `instructions` | TEXT | YES  | Shown to resident before submitting        |
| `active`       | BOOL | NO   | default `true`                             |
| `created_at` / `updated_at` | TIMESTAMPTZ | NO | |

### 9.2 `approval_template_section`

| Column         | Type   | Null | Notes                                              |
| -------------- | ------ | ---- | -------------------------------------------------- |
| `id`           | UUID   | PK   |                                                    |
| `template_id`  | UUID   | NO   | FK                                                 |
| `type`         | ENUM   | NO   | `text` \| `files` \| `payment`                      |
| `title`        | TEXT   | NO   | Label shown to resident (also used as response key)|
| `instructions` | TEXT   | YES  |                                                    |
| `required`     | BOOL   | NO   | default `true`                                     |
| `fee_cents`    | BIGINT | YES  | For `payment` sections                             |
| `fee_handling` | ENUM   | YES  | `absorb` \| `add_on`                                |
| `cost_details` | TEXT   | YES  | Admin-only description of costs                    |
| `display_order`| INT    | NO   |                                                    |

### 9.3 `approval_request`

| Column            | Type        | Null | Notes                                                |
| ----------------- | ----------- | ---- | ---------------------------------------------------- |
| `id`              | UUID        | PK   |                                                      |
| `community_id`    | UUID        | NO   |                                                      |
| `template_id`     | UUID        | NO   | FK                                                   |
| `residence_id`    | UUID        | NO   | FK                                                   |
| `submitted_by`    | UUID        | NO   | FK → `user(id)`                                      |
| `submitted_at`    | TIMESTAMPTZ | NO   |                                                      |
| `status`          | ENUM        | NO   | `pending` \| `approved` \| `rejected`                 |
| `approved_by`     | UUID        | YES  |                                                      |
| `approved_at`     | TIMESTAMPTZ | YES  |                                                      |
| `rejected_by`     | UUID        | YES  |                                                      |
| `rejected_at`     | TIMESTAMPTZ | YES  |                                                      |
| `rejection_message` | TEXT      | YES  |                                                      |
| `has_payment`     | BOOL        | NO   |                                                      |
| `fee_cents`       | BIGINT      | NO   | default 0                                            |
| `payment_method`  | ENUM        | YES  | `card` \| `ach` \| `none`                            |
| `stripe_payment_intent_id` | TEXT | YES | Fee charge on the community's Stripe Connect account. |
| `stripe_connect_account_id` | TEXT | YES | `acct_…` denormalized for reconciliation.            |
| `responses`       | JSONB       | NO   | `{ [section_id\|title]: string \| string[] }`        |

### 9.4 `approval_attachment`

For `files` sections.

| Column        | Type   | Null | Notes                |
| ------------- | ------ | ---- | -------------------- |
| `id`          | UUID   | PK   |                      |
| `request_id`  | UUID   | NO   | FK                   |
| `section_id`  | UUID   | NO   | FK                   |
| `s3_key`      | TEXT   | NO   |                      |
| `filename`    | TEXT   | NO   |                      |
| `size_bytes`  | BIGINT | NO   |                      |
| `mime_type`   | TEXT   | YES  |                      |
| `uploaded_at` | TIMESTAMPTZ | NO |                    |

---

## 10. Violations & compliance

### 10.1 `violation_type`

| Column               | Type   | Null | Notes                                             |
| -------------------- | ------ | ---- | ------------------------------------------------- |
| `id`                 | UUID   | PK   |                                                   |
| `community_id`       | UUID   | NO   |                                                   |
| `name`               | TEXT   | NO   |                                                   |
| `description`        | TEXT   | YES  |                                                   |
| `warning_count`      | INT    | NO   | Warnings allowed before fine; e.g. 2              |
| `fee_cents`          | BIGINT | NO   | Fine amount                                       |
| `auto_escalate_days` | INT    | NO   | default 14                                        |
| `active`             | BOOL   | NO   | default `true`                                    |

### 10.2 `violation_record`

| Column                  | Type        | Null | Notes                                                   |
| ----------------------- | ----------- | ---- | ------------------------------------------------------- |
| `id`                    | UUID        | PK   |                                                         |
| `community_id`          | UUID        | NO   |                                                         |
| `type_id`               | UUID        | NO   | FK                                                      |
| `residence_id`          | UUID        | NO   | FK                                                      |
| `linked_contact_user_id`| UUID        | YES  | Specific person on file, e.g. homeowner                  |
| `description`           | TEXT        | NO   | Resident/staff description                              |
| `admin_details`         | TEXT        | YES  | Internal notes                                          |
| `submitted_by_user_id`  | UUID        | YES  | NULL when anonymous                                     |
| `anonymous`             | BOOL        | NO   |                                                         |
| `status`                | ENUM        | NO   | `open` \| `warned` \| `fined` \| `resolved`              |
| `warnings_issued`       | INT         | NO   | default 0                                               |
| `warnings_allowed`      | INT         | NO   | Snapshot from type at creation                          |
| `fine_cents`            | BIGINT      | YES  |                                                         |
| `fine_paid`             | BOOL        | NO   | default `false`                                         |
| `resolved_at`           | TIMESTAMPTZ | YES  |                                                         |
| `auto_escalate_at`      | TIMESTAMPTZ | YES  |                                                         |
| `last_action_by`        | UUID        | YES  |                                                         |
| `last_action_at`        | TIMESTAMPTZ | YES  |                                                         |
| `submitted_at`          | TIMESTAMPTZ | NO   |                                                         |

### 10.3 `violation_note`

Timeline entries on a violation.

| Column          | Type        | Null | Notes                                              |
| --------------- | ----------- | ---- | -------------------------------------------------- |
| `id`            | UUID        | PK   |                                                    |
| `violation_id`  | UUID        | NO   | FK                                                 |
| `author_id`     | UUID        | YES  | System-generated notes may be NULL                 |
| `action`        | ENUM        | NO   | `warning` \| `fine` \| `resolved` \| `note`         |
| `body`          | TEXT        | NO   |                                                    |
| `created_at`    | TIMESTAMPTZ | NO   |                                                    |

---

## 11. Dues & assessments

Admin model is the canonical one (richer than the resident charge list).
Resident-app `charges`/`balance` are read-models derived from these tables.

### 11.1 `dues_item`

| Column           | Type        | Null | Notes                                                     |
| ---------------- | ----------- | ---- | --------------------------------------------------------- |
| `id`             | UUID        | PK   |                                                           |
| `community_id`   | UUID        | NO   |                                                           |
| `type`           | ENUM        | NO   | `dues` \| `assessment`                                     |
| `name`           | TEXT        | NO   |                                                           |
| `description`    | TEXT        | YES  |                                                           |
| `image_url`      | TEXT        | YES  |                                                           |
| `amount_cents`   | BIGINT      | NO   | Amount per residence                                      |
| `terms`          | ENUM        | NO   | `yearly` \| `quarterly` \| `monthly` \| `lump_sum`         |
| `due_date`       | DATE        | NO   |                                                           |
| `notify_date`    | DATE        | YES  |                                                           |
| `reminders`      | JSONB       | NO   | `int[]` days-before-due, e.g. `[15,5,1]`                   |
| `fee_handling`   | ENUM        | NO   | `absorb` \| `add_on` (for processing fees)                 |
| `status`         | ENUM        | NO   | `active` \| `upcoming` \| `closed`                         |
| `year`           | INT         | YES  | Fiscal year display                                       |
| `created_at` / `updated_at` | TIMESTAMPTZ | NO | |

### 11.2 `dues_late_fee`

Ladder of late fees per item.

| Column         | Type   | Null | Notes                      |
| -------------- | ------ | ---- | -------------------------- |
| `id`           | UUID   | PK   |                            |
| `dues_item_id` | UUID   | NO   | FK                         |
| `enabled`      | BOOL   | NO   |                            |
| `days_late`    | INT    | NO   | e.g. 30                    |
| `fee_cents`    | BIGINT | NO   |                            |

### 11.3 `dues_item_residence`

Which residences this item applies to.

| Column         | Type | Null | Notes |
| -------------- | ---- | ---- | ----- |
| `dues_item_id` | UUID | PK*  | FK    |
| `residence_id` | UUID | PK*  | FK    |

### 11.4 `dues_payment`

One row per (item, residence). Starts unpaid and transitions. Money flows via the
community's Stripe Connect account (see [§19.4](#194-stripe-connect-account)); the
`stripe_payment_intent_id` below is on the community's connected account, not
Bonfire's platform account.

| Column                         | Type        | Null | Notes                                                 |
| ------------------------------ | ----------- | ---- | ----------------------------------------------------- |
| `id`                           | UUID        | PK   |                                                       |
| `dues_item_id`                 | UUID        | NO   | FK                                                    |
| `residence_id`                 | UUID        | NO   | FK                                                    |
| `status`                       | ENUM        | NO   | `paid` \| `unpaid` \| `partial` \| `late`              |
| `amount_paid_cents`            | BIGINT      | NO   | default 0                                             |
| `paid_at`                      | TIMESTAMPTZ | YES  |                                                       |
| `late_fee_applied_cents`       | BIGINT      | NO   | default 0                                             |
| `payment_method`               | ENUM        | YES  | `card` \| `ach`                                       |
| `stripe_payment_intent_id`     | TEXT        | YES  | `pi_…` on the community's Stripe Connect account.     |
| `stripe_connect_account_id`    | TEXT        | YES  | `acct_…` — denormalized for reconciliation.           |
| `platform_fee_cents`           | BIGINT      | NO   | default 0. Bonfire's application fee, if any.         |

Unique `(dues_item_id, residence_id)`.

### 11.5 `dues_reminder_log`

| Column            | Type        | Null | Notes                             |
| ----------------- | ----------- | ---- | --------------------------------- |
| `id`              | UUID        | PK   |                                   |
| `dues_item_id`    | UUID        | NO   |                                   |
| `residence_id`    | UUID        | NO   |                                   |
| `days_before`     | INT         | NO   |                                   |
| `sent_at`         | TIMESTAMPTZ | NO   |                                   |
| `channel`         | ENUM        | NO   | `push` \| `email` \| `sms`         |

---

## 12. Finances

Published snapshots — not accounting. Latest-published year is what residents see.

### 12.1 `finance_year`

The editable draft (+ publish pointer).

| Column                     | Type    | Null | Notes                                            |
| -------------------------- | ------- | ---- | ------------------------------------------------ |
| `id`                       | UUID    | PK   |                                                  |
| `community_id`             | UUID    | NO   |                                                  |
| `year`                     | INT     | NO   | Unique per `(community_id, year)`                |
| `cash_on_hand_cents`       | BIGINT  | NO   |                                                  |
| `cash_yoy_pct`             | NUMERIC(6,2) | YES | NULL → compute from previous year               |
| `prior_year_expenses_cents`| BIGINT  | NO   |                                                  |
| `prior_expenses_yoy_pct`   | NUMERIC(6,2) | YES | NULL → compute                                  |
| `is_published`             | BOOL    | NO   | default `false`                                  |
| `last_published_at`        | TIMESTAMPTZ | YES |                                                |
| `updated_at`               | TIMESTAMPTZ | NO |                                                  |

### 12.2 `finance_income_row` & `finance_expense_row`

**`finance_income_row`**

| Column         | Type   | Null | Notes         |
| -------------- | ------ | ---- | ------------- |
| `id`           | UUID   | PK   |               |
| `year_id`      | UUID   | NO   | FK            |
| `label`        | TEXT   | NO   | "HOA Dues"    |
| `amount_cents` | BIGINT | NO   |               |
| `display_order`| INT    | NO   |               |

**`finance_expense_row`**

| Column         | Type   | Null | Notes                    |
| -------------- | ------ | ---- | ------------------------ |
| `id`           | UUID   | PK   |                          |
| `year_id`      | UUID   | NO   | FK                       |
| `title`        | TEXT   | NO   | "Pool renovation"        |
| `vendor`       | TEXT   | YES  |                          |
| `amount_cents` | BIGINT | NO   |                          |
| `occurred_on`  | DATE   | NO   |                          |
| `display_order`| INT    | NO   |                          |

### 12.3 `finance_publication`

Immutable snapshot per publish.

| Column         | Type        | Null | Notes                                                   |
| -------------- | ----------- | ---- | ------------------------------------------------------- |
| `id`           | UUID        | PK   |                                                         |
| `community_id` | UUID        | NO   |                                                         |
| `published_at` | TIMESTAMPTZ | NO   |                                                         |
| `published_by` | UUID        | NO   | FK → `user(id)`                                         |
| `snapshot`     | JSONB       | NO   | All years + rows as of publish                          |
| `change_summary` | JSONB     | NO   | `{ [year]: string[] }` — what changed since prior pub   |

---

## 13. File Hub

### 13.1 `file_group`

| Column         | Type | Null | Notes                                      |
| -------------- | ---- | ---- | ------------------------------------------ |
| `id`           | UUID | PK   |                                            |
| `community_id` | UUID | NO   |                                            |
| `name`         | TEXT | NO   |                                            |
| `description`  | TEXT | YES  |                                            |
| `group_type`   | ENUM | NO   | `documents` \| `gallery` \| `mixed`         |
| `visibility`   | ENUM | NO   | `public` \| `admin`                         |
| `color`        | TEXT | YES  | Tailwind token                             |
| `display_order`| INT  | NO   |                                            |

### 13.2 `file_item`

| Column         | Type   | Null | Notes                                               |
| -------------- | ------ | ---- | --------------------------------------------------- |
| `id`           | UUID   | PK   |                                                     |
| `community_id` | UUID   | NO   |                                                     |
| `group_id`     | UUID   | NO   | FK                                                  |
| `name`         | TEXT   | NO   |                                                     |
| `type`         | ENUM   | NO   | `pdf` \| `doc` \| `image` \| `video` \| `spreadsheet` \| `other` |
| `s3_key`       | TEXT   | NO   |                                                     |
| `size_bytes`   | BIGINT | NO   |                                                     |
| `mime_type`    | TEXT   | YES  |                                                     |
| `thumbnail_url`| TEXT   | YES  |                                                     |
| `visibility`   | ENUM   | NO   | `public` \| `admin` — may differ from parent group  |
| `uploaded_by`  | UUID   | NO   | FK                                                  |
| `uploaded_at`  | TIMESTAMPTZ | NO |                                                  |

---

## 14. Recommendations

Community-sourced vendor directory.

### 14.1 `reco_category`

| Column         | Type | Null | Notes                          |
| -------------- | ---- | ---- | ------------------------------ |
| `id`           | UUID | PK   |                                |
| `community_id` | UUID | NO   |                                |
| `title`        | TEXT | NO   | "Plumbing"                     |
| `subtitle`     | TEXT | YES  |                                |
| `emoji`        | VARCHAR(8) | YES |                              |
| `display_order`| INT  | NO   |                                |

### 14.2 `reco_provider`

| Column                   | Type        | Null | Notes                                            |
| ------------------------ | ----------- | ---- | ------------------------------------------------ |
| `id`                     | UUID        | PK   |                                                  |
| `community_id`           | UUID        | NO   |                                                  |
| `category_id`            | UUID        | NO   | FK                                               |
| `name`                   | TEXT        | NO   |                                                  |
| `contact_name`           | TEXT        | YES  |                                                  |
| `phone`                  | TEXT        | YES  |                                                  |
| `email`                  | TEXT        | YES  |                                                  |
| `website`                | TEXT        | YES  |                                                  |
| `address`                | TEXT        | YES  |                                                  |
| `recommended_by_board`   | BOOL        | NO   | default `false`                                  |
| `google_places_id`       | TEXT        | YES  | When created from Places API                     |
| `lat` / `lng`            | NUMERIC     | YES  | For distance sorting                             |
| `is_hidden`              | BOOL        | NO   | Admin moderation                                 |
| `reports_count`          | INT         | NO   | default 0                                        |
| `created_by`             | UUID        | NO   | FK                                               |
| `created_at`             | TIMESTAMPTZ | NO   |                                                  |

Derived: `list_upvotes` = count from `reco_provider_upvote`; `heat` = recency
score; `distance_mi` = `ST_Distance(provider.lat/lng, user.lat/lng)` at query time.

### 14.3 `reco_provider_upvote`

| Column       | Type | Null | Notes                         |
| ------------ | ---- | ---- | ----------------------------- |
| `provider_id`| UUID | PK*  | FK                            |
| `user_id`    | UUID | PK*  | FK                            |
| `created_at` | TIMESTAMPTZ | NO |                             |

### 14.4 `reco_review`

| Column         | Type        | Null | Notes                                             |
| -------------- | ----------- | ---- | ------------------------------------------------- |
| `id`           | UUID        | PK   |                                                   |
| `provider_id`  | UUID        | NO   | FK                                                |
| `author_id`    | UUID        | NO   | FK                                                |
| `rating`       | INT         | NO   | `CHECK (rating BETWEEN 1 AND 5)`                   |
| `body`         | TEXT        | NO   |                                                   |
| `is_admin_reply`| BOOL       | NO   | default `false`                                   |
| `reports_count`| INT         | NO   | default 0                                         |
| `is_hidden`    | BOOL        | NO   | Moderation                                        |
| `created_at`   | TIMESTAMPTZ | NO   |                                                   |

---

## 15. Directory settings

Simple per-community config.

### 15.1 `directory_settings`

| Column               | Type | Null | Notes              |
| -------------------- | ---- | ---- | ------------------ |
| `community_id`       | UUID | PK   | FK                 |
| `list_view_enabled`  | BOOL | NO   | default `true`     |
| `map_view_enabled`   | BOOL | NO   | default `true`     |
| `updated_at`         | TIMESTAMPTZ | NO |               |

### 15.2 `directory_favorite`

Resident-app favorite stars.

| Column         | Type | Null | Notes |
| -------------- | ---- | ---- | ----- |
| `user_id`      | UUID | PK*  | FK    |
| `residence_id` | UUID | PK*  | FK    |
| `created_at`   | TIMESTAMPTZ | NO | |

---

## 16. Notifications

Admin-authored outbound pushes. Separate from [§20 activity log](#20-activity-log)
which is purely a read-model.

### 16.1 `notification`

| Column           | Type        | Null | Notes                                                     |
| ---------------- | ----------- | ---- | --------------------------------------------------------- |
| `id`             | UUID        | PK   |                                                           |
| `community_id`   | UUID        | NO   |                                                           |
| `title`          | TEXT        | NO   |                                                           |
| `description`    | TEXT        | NO   |                                                           |
| `icon_id`        | TEXT        | NO   | Admin picker string (e.g. `"bell"`)                       |
| `color_id`       | TEXT        | NO   | Admin picker color key                                    |
| `status`         | ENUM        | NO   | `draft` \| `scheduled` \| `sent`                           |
| `scheduled_for`  | TIMESTAMPTZ | YES  |                                                           |
| `sent_at`        | TIMESTAMPTZ | YES  |                                                           |
| `recipient_preset`| TEXT       | NO   | `"all"` \| `"unpaid_dues"` \| `"board"` \| `"group:<id>"`  |
| `recipient_count_cache` | INT  | NO   | Snapshotted at send time                                  |
| `created_by`     | UUID        | NO   | FK                                                        |
| `created_at` / `updated_at` | TIMESTAMPTZ | NO |                                                    |

### 16.2 `notification_recipient`

Expanded recipient list once the notification is sent (or resolved for preview).

| Column            | Type | Null | Notes                                         |
| ----------------- | ---- | ---- | --------------------------------------------- |
| `notification_id` | UUID | PK*  | FK                                            |
| `target_type`     | ENUM | PK*  | `user` \| `residence`                          |
| `target_id`       | UUID | PK*  | Points to `user.id` or `residence.id`         |
| `delivered_at`    | TIMESTAMPTZ | YES |                                             |
| `read_at`         | TIMESTAMPTZ | YES |                                             |

---

## 17. Messages

Supports 1-1 and group threads. Resident app already displays unread counts and
group avatars.

### 17.1 `message_thread`

| Column           | Type        | Null | Notes                                        |
| ---------------- | ----------- | ---- | -------------------------------------------- |
| `id`             | UUID        | PK   |                                              |
| `community_id`   | UUID        | NO   |                                              |
| `name`           | TEXT        | YES  | Group name, NULL for 1-1                     |
| `is_group`       | BOOL        | NO   | default `false`                              |
| `created_by`     | UUID        | NO   |                                              |
| `created_at`     | TIMESTAMPTZ | NO   |                                              |
| `last_message_at`| TIMESTAMPTZ | YES  | Maintained by trigger                        |

### 17.2 `thread_participant`

| Column         | Type | Null | Notes                                          |
| -------------- | ---- | ---- | ---------------------------------------------- |
| `thread_id`    | UUID | PK*  | FK                                             |
| `user_id`      | UUID | PK*  | FK                                             |
| `joined_at`    | TIMESTAMPTZ | NO |                                              |
| `last_read_at` | TIMESTAMPTZ | YES | Drives unread count                          |
| `muted`        | BOOL | NO   | default `false`                                |

### 17.3 `message`

| Column        | Type        | Null | Notes                                      |
| ------------- | ----------- | ---- | ------------------------------------------ |
| `id`          | UUID        | PK   |                                            |
| `thread_id`   | UUID        | NO   | FK                                         |
| `sender_id`   | UUID        | NO   | FK                                         |
| `body`        | TEXT        | NO   | `LENGTH(body) <= 4000`                     |
| `created_at`  | TIMESTAMPTZ | NO   |                                            |
| `deleted_at`  | TIMESTAMPTZ | YES  |                                            |

### 17.4 `message_attachment`

| Column         | Type   | Null | Notes                  |
| -------------- | ------ | ---- | ---------------------- |
| `id`           | UUID   | PK   |                        |
| `message_id`   | UUID   | NO   | FK                     |
| `s3_key`       | TEXT   | NO   |                        |
| `filename`     | TEXT   | NO   |                        |
| `size_bytes`   | BIGINT | NO   |                        |
| `mime_type`    | TEXT   | YES  |                        |

---

## 18. AI Knowledge Base

### 18.1 `ai_knowledge_source`

| Column           | Type        | Null | Notes                                                   |
| ---------------- | ----------- | ---- | ------------------------------------------------------- |
| `id`             | UUID        | PK   |                                                         |
| `community_id`   | UUID        | NO   |                                                         |
| `name`           | TEXT        | NO   |                                                         |
| `type`           | ENUM        | NO   | `pdf` \| `doc` \| `spreadsheet` \| `image` \| `url` \| `text` \| `auto` |
| `status`         | ENUM        | NO   | `active` \| `processing` \| `error` \| `excluded`        |
| `included`       | BOOL        | NO   | Toggle for admins                                       |
| `s3_key`         | TEXT        | YES  | For file-backed sources                                 |
| `source_url`     | TEXT        | YES  | For URL sources                                         |
| `text_content`   | TEXT        | YES  | For pasted text                                         |
| `size_bytes`     | BIGINT      | YES  |                                                         |
| `tokens`         | INT         | NO   | default 0                                               |
| `description`    | TEXT        | YES  |                                                         |
| `added_at`       | TIMESTAMPTZ | NO   |                                                         |
| `last_indexed_at`| TIMESTAMPTZ | YES  |                                                         |

### 18.2 `ai_conversation`

| Column         | Type        | Null | Notes                            |
| -------------- | ----------- | ---- | -------------------------------- |
| `id`           | UUID        | PK   |                                  |
| `community_id` | UUID        | NO   |                                  |
| `user_id`      | UUID        | NO   | FK                               |
| `title`        | TEXT        | YES  | Auto-summarized from first turn  |
| `created_at`   | TIMESTAMPTZ | NO   |                                  |
| `last_message_at` | TIMESTAMPTZ | YES |                                |

### 18.3 `ai_message`

| Column           | Type        | Null | Notes                                             |
| ---------------- | ----------- | ---- | ------------------------------------------------- |
| `id`             | UUID        | PK   |                                                   |
| `conversation_id`| UUID        | NO   | FK                                                |
| `role`           | ENUM        | NO   | `user` \| `assistant` \| `system`                  |
| `body`           | TEXT        | NO   |                                                   |
| `cited_sources`  | JSONB       | YES  | `string[]` of `ai_knowledge_source.id` references |
| `tokens_in`      | INT         | YES  |                                                   |
| `tokens_out`     | INT         | YES  |                                                   |
| `created_at`     | TIMESTAMPTZ | NO   |                                                   |

### 18.4 `ai_token_usage`

Monthly aggregate for billing dashboards.

| Column           | Type        | Null | Notes                     |
| ---------------- | ----------- | ---- | ------------------------- |
| `community_id`   | UUID        | PK*  |                           |
| `month`          | DATE        | PK*  | First day of month        |
| `tokens_used`    | BIGINT      | NO   |                           |
| `plan_total`     | BIGINT      | NO   | Plan's monthly allotment  |
| `reset_on`       | DATE        | YES  |                           |

---

## 19. Community settings

### 19.1 `community_feature`

Per-community toggles matching admin's "App sections" screen. `OPTIONAL_FEATURES`
ids: `payments`, `violations`, `approvals`, `amenities`, `finances`, `events`.

| Column         | Type | Null | Notes                                     |
| -------------- | ---- | ---- | ----------------------------------------- |
| `community_id` | UUID | PK*  |                                           |
| `feature_key`  | TEXT | PK*  | One of OPTIONAL_FEATURES.id               |
| `enabled`      | BOOL | NO   |                                           |
| `updated_at`   | TIMESTAMPTZ | NO |                                         |

### 19.2 `plan` (global, not per-community)

From admin `PLANS` constant.

| Column         | Type   | Null | Notes                                     |
| -------------- | ------ | ---- | ----------------------------------------- |
| `id`           | TEXT   | PK   | `free` / `starter` / `community` / `pro` / `enterprise` |
| `name`         | TEXT   | NO   |                                           |
| `price_cents`  | BIGINT | YES  | NULL = "Contact sales"                    |
| `price_label`  | TEXT   | NO   | "$79 / mo"                                |
| `user_max`     | INT    | YES  | NULL for enterprise                       |
| `popular`      | BOOL   | NO   |                                           |
| `features`     | JSONB  | NO   | `string[]` of bullet features             |
| `sort_order`   | INT    | NO   |                                           |

### 19.3 `community_subscription`

**Platform billing.** This is how Bonfire bills the community for the platform
(Starter / Growth / Pro plans). It lives on Bonfire's **platform Stripe account**,
not the community's connected account. Don't confuse with
[§19.4](#194-stripe-connect-account), which is how the community collects money
from residents.

| Column                 | Type        | Null | Notes                                      |
| ---------------------- | ----------- | ---- | ------------------------------------------ |
| `community_id`         | UUID        | PK   | FK                                         |
| `plan_id`              | TEXT        | NO   | FK → `plan(id)`                            |
| `status`               | ENUM        | NO   | `active` \| `past_due` \| `cancelled` \| `trial` |
| `activated_at`         | TIMESTAMPTZ | NO   |                                            |
| `renews_at`            | TIMESTAMPTZ | YES  |                                            |
| `stripe_customer_id`   | TEXT        | YES  | Customer object on Bonfire's platform account. |
| `stripe_subscription_id`| TEXT       | YES  | Subscription object on Bonfire's platform account. |

### 19.4 `stripe_connect_account`

**Community payments.** Each community has exactly one Stripe Connect account
(Express recommended). Residents pay dues, reservation fees, and approval fees
directly into this account; funds settle to the community's own bank. Bonfire
never touches the money beyond taking an optional application fee.

| Column                      | Type        | Null | Notes                                                    |
| --------------------------- | ----------- | ---- | -------------------------------------------------------- |
| `community_id`              | UUID        | PK   | One connect account per community.                       |
| `stripe_account_id`         | TEXT        | NO   | `acct_…`. Unique.                                        |
| `account_type`              | ENUM        | NO   | `express` \| `standard` \| `custom` — `express` is the default. |
| `onboarding_status`         | ENUM        | NO   | `not_started` \| `pending` \| `active` \| `restricted` \| `rejected` |
| `charges_enabled`           | BOOL        | NO   | default `false`. From Stripe `account.charges_enabled`.  |
| `payouts_enabled`           | BOOL        | NO   | default `false`.                                         |
| `details_submitted`         | BOOL        | NO   | default `false`.                                         |
| `requirements_currently_due`| JSONB       | YES  | Array of requirement strings from Stripe.                |
| `country`                   | VARCHAR(2)  | NO   | default `"US"`.                                          |
| `default_currency`          | VARCHAR(3)  | NO   | default `"USD"`.                                         |
| `bank_last4`                | TEXT        | YES  | From `external_accounts` — for display only.             |
| `bank_name`                 | TEXT        | YES  | e.g. "CHASE" — for display only.                         |
| `application_fee_bps`       | INT         | NO   | Basis points Bonfire takes per resident charge (0 = none). |
| `connected_at`              | TIMESTAMPTZ | YES  | When `charges_enabled` first flipped true.               |
| `disabled_reason`           | TEXT        | YES  | If Stripe disables charges.                              |
| `updated_at`                | TIMESTAMPTZ | NO   |                                                          |

Indexes: `UNIQUE (stripe_account_id)`.

Stripe bank details (routing number, full account number) are held in Stripe —
we never store them. Use Stripe Connect onboarding links to collect them.

Isolation guarantee: resident charges specify
`{ stripe_account: <community.stripe_account_id> }` so the money settles to the
right community; Bonfire application-fee revenue is routed to the platform
account via `application_fee_amount`. No community can see another's balance.

### 19.5 `integration`

Finance integration status from the Finances import modal.

| Column         | Type | Null | Notes                                                     |
| -------------- | ---- | ---- | --------------------------------------------------------- |
| `community_id` | UUID | PK*  |                                                           |
| `provider`     | ENUM | PK*  | `quickbooks` \| `xero` \| `wave` \| `stripe`               |
| `status`       | ENUM | NO   | `disconnected` \| `connecting` \| `connected`              |
| `connected_at` | TIMESTAMPTZ | YES |                                                         |
| `external_id`  | TEXT | YES  |                                                           |

---

## 20. Activity log

Feeds `RECENT_ACTIVITY` on the dashboard + any resident-side "community" feed.

### 20.1 `activity_event`

| Column         | Type        | Null | Notes                                                    |
| -------------- | ----------- | ---- | -------------------------------------------------------- |
| `id`           | UUID        | PK   |                                                          |
| `community_id` | UUID        | NO   |                                                          |
| `actor_user_id`| UUID        | YES  | NULL for system events                                   |
| `type`         | ENUM        | NO   | `invite`, `violation`, `payment`, `approval`, `ai`, `event`, `post`, `reservation`, `trash`, `other` |
| `title`        | TEXT        | NO   | "Violation Alert"                                        |
| `body`         | TEXT        | YES  | "New violation reported at Unit 1622"                    |
| `target_type`  | ENUM        | YES  | `post` \| `reservation` \| `approval_request` \| ...     |
| `target_id`    | UUID        | YES  |                                                          |
| `created_at`   | TIMESTAMPTZ | NO   |                                                          |

### 20.2 Dashboard counters

Not a table — compute at query time from base tables. Match
`DASHBOARD_STATS` exactly:

- `totalResidents` = `COUNT(user) WHERE community_id=? AND status IN ('active','pending')`
- `activeResidents` = `COUNT(user) WHERE status='active'`
- `pendingInvites` = `COUNT(invite) WHERE status='pending'`
- `openViolations` = `COUNT(violation_record) WHERE status IN ('open','warned','fined')`
- `pendingApprovals` = `COUNT(approval_request) WHERE status='pending'`
- `upcomingEvents` = `COUNT(event) WHERE start_date >= CURRENT_DATE`
- `monthlyDuesCollected`, `monthlyDuesPending`, `duesCollectionRate` = from `dues_payment` aggregates for current period
- `newPostsThisWeek` = `COUNT(post) WHERE created_at >= now() - interval '7 days'`
- `aiInsightsAvailable` = `COUNT(ai_insight) WHERE status='unread'` (not yet modeled — add when AI insights ship)

---

## 21. Invites & onboarding

Two invite kinds: **community** invites (a manager inviting someone new to the
community) and **residence** invites (a primary contact inviting a household
member). Distinguished in `auth-join-code.html` and `auth-join-household.html`.

### 21.1 `invite`

| Column             | Type        | Null | Notes                                                    |
| ------------------ | ----------- | ---- | -------------------------------------------------------- |
| `id`               | UUID        | PK   |                                                          |
| `community_id`     | UUID        | NO   |                                                          |
| `kind`             | ENUM        | NO   | `community` \| `residence`                                |
| `code`             | TEXT        | NO   | 6 digits formatted `###-###`, unique per community       |
| `residence_id`     | UUID        | YES  | Required when `kind='residence'`                         |
| `role`             | ENUM        | YES  | Membership role to assign on accept                      |
| `email`            | TEXT        | YES  | Optional targeted invite                                 |
| `phone`            | TEXT        | YES  |                                                          |
| `invited_by`       | UUID        | NO   | FK                                                       |
| `used_by`          | UUID        | YES  | FK                                                       |
| `used_at`          | TIMESTAMPTZ | YES  |                                                          |
| `expires_at`       | TIMESTAMPTZ | YES  |                                                          |
| `status`           | ENUM        | NO   | `pending` \| `used` \| `expired` \| `revoked`             |
| `created_at`       | TIMESTAMPTZ | NO   |                                                          |

### 21.2 `auth_otp`

OTP challenges for login. Scoped to an `account`, not to a community — after the
code is verified the client picks which of the account's communities to enter.
Short TTL.

| Column          | Type        | Null | Notes                                                    |
| --------------- | ----------- | ---- | -------------------------------------------------------- |
| `id`            | UUID        | PK   |                                                          |
| `account_id`    | UUID        | YES  | FK → `account(id)`. NULL until the email/phone is matched. |
| `channel`       | ENUM        | NO   | `email` \| `sms`                                          |
| `destination`   | TEXT        | NO   | Email or phone (raw value used to send the code).        |
| `code_hash`     | TEXT        | NO   | Argon2 / bcrypt hash of the 6-digit code                  |
| `expires_at`    | TIMESTAMPTZ | NO   |                                                          |
| `consumed_at`   | TIMESTAMPTZ | YES  |                                                          |
| `attempts`      | INT         | NO   | Rate-limiting counter                                    |
| `created_at`    | TIMESTAMPTZ | NO   |                                                          |

> Prefer Cognito (or Auth0) for the OTP + session machinery; if you do, this
> table can be omitted and `account.id` mirrors the Cognito `sub`.

### 21.3 `session`

Standard session table (or use a managed identity provider like Cognito/Auth0 —
recommended). A session belongs to an `account_id`; the currently-selected
community is stored separately (session claim or cookie) so a single session can
switch between communities without re-auth.

---

## 22. Attachments & media

Any column ending in `_url` is a full HTTPS URL to a CloudFront asset. Any column
ending in `s3_key` is a raw key into the community bucket. Suggested S3 layout:

```
s3://bonfire-prod-uploads/<community_id>/
  avatars/<user_id>.png
  residences/<residence_id>/cover.jpg
  amenities/<amenity_id>/photo.jpg
  amenities/<amenity_id>/gallery/<n>.jpg
  posts/<post_id>/<n>.jpg
  filehub/<file_item_id>/original
  filehub/<file_item_id>/thumb.jpg
  approvals/<request_id>/<section_id>/<filename>
  messages/<message_id>/<filename>
  knowledge/<source_id>/original
  knowledge/<source_id>/extracted.txt
```

Serve through CloudFront with signed URLs for admin-visibility files. Public-visibility
files can be served with long-lived cache.

---

## 23. Enum reference

All enums are Postgres `CREATE TYPE`s — names prefixed for clarity. Values are
**lowercase snake_case** canonically; convert to display casing in UI.

| Enum                         | Values                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| `community_type`             | `hoa` / `condo` / `apartment` / `neighborhood`                                               |
| `user_status`                | `active` / `pending` / `inactive`                                                            |
| `membership_role`            | `owner` / `co_owner` / `household_member` / `renter` / `board_member` / `property_manager` / `management_company` |
| `residence_status`           | `active` / `pending` / `inactive`                                                            |
| `access_level`               | `none` / `view` / `manage`                                                                   |
| `group_target_type`          | `residences` / `people`                                                                      |
| `group_member_type`          | `residence` / `user`                                                                         |
| `post_type`                  | `text` / `image` / `video` / `poll` / `event`                                                |
| `post_media_kind`            | `image` / `video`                                                                            |
| `event_kind`                 | `meeting` / `social` / `townhall` / `party` / `announcement` / `other`                       |
| `event_rsvp_response`        | `yes` / `maybe` / `no`                                                                       |
| `amenity_fee_basis`          | `per_booking` / `per_hour`                                                                   |
| `reservation_status`         | `pending` / `approved` / `completed` / `rejected` / `cancelled`                              |
| `approval_section_type`      | `text` / `files` / `payment`                                                                 |
| `approval_request_status`    | `pending` / `approved` / `rejected`                                                          |
| `fee_handling`               | `absorb` / `add_on`                                                                          |
| `violation_status`           | `open` / `warned` / `fined` / `resolved`                                                     |
| `violation_action`           | `warning` / `fine` / `resolved` / `note`                                                     |
| `dues_type`                  | `dues` / `assessment`                                                                        |
| `dues_terms`                 | `yearly` / `quarterly` / `monthly` / `lump_sum`                                              |
| `dues_status`                | `active` / `upcoming` / `closed`                                                             |
| `dues_payment_status`        | `paid` / `unpaid` / `partial` / `late`                                                       |
| `notification_status`        | `draft` / `scheduled` / `sent`                                                               |
| `notification_target_type`   | `user` / `residence`                                                                         |
| `reminder_channel`           | `push` / `email` / `sms`                                                                     |
| `file_group_type`            | `documents` / `gallery` / `mixed`                                                            |
| `file_visibility`            | `public` / `admin`                                                                           |
| `file_type`                  | `pdf` / `doc` / `image` / `video` / `spreadsheet` / `other`                                  |
| `knowledge_source_type`      | `pdf` / `doc` / `spreadsheet` / `image` / `url` / `text` / `auto`                            |
| `knowledge_source_status`    | `active` / `processing` / `error` / `excluded`                                               |
| `ai_message_role`            | `user` / `assistant` / `system`                                                              |
| `subscription_status`        | `active` / `past_due` / `cancelled` / `trial`                                                |
| `stripe_connect_account_type`| `express` / `standard` / `custom`                                                            |
| `stripe_connect_status`      | `not_started` / `pending` / `active` / `restricted` / `rejected`                             |
| `payment_method`             | `card` / `ach` / `none`                                                                      |
| `integration_provider`       | `quickbooks` / `xero` / `wave` / `stripe`                                                    |
| `integration_status`         | `disconnected` / `connecting` / `connected`                                                  |
| `activity_type`              | `invite` / `violation` / `payment` / `approval` / `ai` / `event` / `post` / `reservation` / `trash` / `other` |
| `invite_kind`                | `community` / `residence`                                                                    |
| `invite_status`              | `pending` / `used` / `expired` / `revoked`                                                   |
| `otp_channel`                | `email` / `sms`                                                                              |

---

## 24. Recommended AWS stack

Suggested baseline — tune to scale once live traffic arrives.

| Concern                | Service                                                        | Notes                                                         |
| ---------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| Relational store       | **Amazon Aurora PostgreSQL (Serverless v2)**                   | Native Postgres, JSONB, enums, RLS, row counts scale to millions. |
| Search                 | **Amazon OpenSearch Service** from day one                     | See [§24.1](#241-search-strategy-opensearch). Give residents a modern, typo-tolerant search (newsfeed, directory, files, recommendations). |
| Object storage         | **S3** (`bonfire-prod-uploads`) + **CloudFront**                | Signed URLs for admin-private files.                          |
| Background jobs        | **SQS** + **Lambda** or **ECS Fargate workers**                  | Push delivery, OTP send, knowledge-source indexing, CSV import.|
| Email + SMS            | **SES** (email), **Pinpoint** or Twilio (SMS)                   | OTP + notification delivery.                                  |
| Push notifications     | **TBD** — SNS, FCM, APNs, or **Expo Push** if RN is chosen      | Notification schema is channel-agnostic; wire this up when the mobile client is decided. |
| AI inference           | **Amazon Bedrock** — Claude / Nova / Titan                      | Used for: AI chat answers over community KB, newsfeed/recommendations moderation, summary generation. Keep a thin provider abstraction so a non-Bedrock model can be swapped in if needed. |
| AI embeddings          | **Bedrock Titan Embeddings** → stored in **pgvector**           | One embedding per `ai_knowledge_source` chunk.                |
| Auth / identity        | **Cognito** (recommended) or homegrown OTP + `account` + session | Maps well to email/SMS OTP flows. `account.id` = Cognito `sub`. |
| Platform billing       | **Stripe** on Bonfire's platform account                        | Plans / subscriptions ([§19.3](#193-community_subscription)). |
| Community payments     | **Stripe Connect (Express)** — one connected account per community | Residents pay dues / fees / deposits directly into the community's bank ([§19.4](#194-stripe-connect-account)). Use `destination_charge` with an optional `application_fee_amount` for Bonfire's cut. |
| Observability          | **CloudWatch** + **AWS X-Ray** + **RUM**                         | Plus Sentry for client errors.                                |
| Secrets                | **AWS Secrets Manager**                                         |                                                               |
| IaC                    | **Terraform** or **CDK**                                        | Keep migrations in Prisma/Drizzle/Flyway.                     |

Schema migration: use one sequentially-numbered migration per change (`001_init.sql`,
`002_add_role_tag_label.sql`, ...). Run in a single transaction where possible.

Tenant isolation: apply `SET LOCAL app.community_id = :id;` at the start of every
request; enforce with RLS policies on every table with a `community_id` column.

### 24.1 Search strategy (OpenSearch)

Residents should see typo-tolerant, ranked results across newsfeed, directory,
recommendations, file hub, events, and amenities. Use OpenSearch from day one;
Postgres FTS is not strong enough for a modern search bar.

Pipeline:

1. Aurora stays the source of truth. OpenSearch is a derived read model.
2. Indexing happens via SQS + Lambda: on every create/update/delete, enqueue an
   `indexer` job with `(entity_type, entity_id, community_id, op)`. A Lambda
   consumer pulls the row from Aurora and upserts into the matching OpenSearch
   index (`posts-<env>`, `residences-<env>`, `reco_providers-<env>`, etc.).
3. Enforce multi-tenancy at query time — every search request includes a
   `term: { community_id: <id> }` filter. One OpenSearch index per entity type
   is fine at MVP scale; split later only if needed.
4. Index templates define analyzers (english + edge n-gram for typeahead,
   synonyms where useful).
5. Run a nightly re-index job (or an on-demand admin button) to heal drift.

For the AI knowledge base, vectors live in **pgvector** on Aurora (colocated
with the source chunks). Move to OpenSearch k-NN only if the corpus outgrows
what a single Aurora instance handles.

### 24.2 Stripe Connect payment flow (resident → community)

```
1. Resident opens checkout (dues / reservation / approval fee).
2. Server creates a PaymentIntent on the COMMUNITY's connected account:
     stripe.paymentIntents.create(
       { amount, currency, payment_method_types: ["card", "us_bank_account"],
         application_fee_amount:
           floor(amount * connect.application_fee_bps / 10000) },
       { stripeAccount: community.stripe_account_id }
     );
3. Client confirms the PaymentIntent (Stripe Elements / Mobile SDK, using the
   community's connected account).
4. Stripe webhook `payment_intent.succeeded` → update dues_payment /
   reservation / approval_request row by `stripe_payment_intent_id`.
5. Funds settle to the community's bank on their own payout schedule.
   Bonfire's `application_fee_amount` is automatically transferred to the
   platform account.
```

Run two Stripe webhook endpoints: one for the platform account (subscriptions
in [§19.3](#193-community_subscription)) and one Connect webhook for all
community charges.

---

## 25. Appendix A — Postgres DDL sketch

This is a pragmatic skeleton, not a migration-ready file. Use it to kick off the
first migration. Drop-in enum creation is omitted for brevity but follows the list
in §23 (e.g. `CREATE TYPE user_status AS ENUM ('active', 'pending', 'inactive');`).

```sql
-- 001_init.sql (excerpt — not exhaustive)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE community (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   TEXT NOT NULL,
  community_type         community_type NOT NULL,
  city                   TEXT NOT NULL,
  state                  VARCHAR(2) NOT NULL,
  zip                    VARCHAR(10) NOT NULL,
  description            TEXT,
  unit_count             INT,
  photo_url              TEXT,
  fiscal_year            TEXT,
  management_company_name TEXT,
  management_phone       TEXT,
  management_email       TEXT,
  management_address     TEXT,
  emergency_phone        TEXT,
  annual_meeting_text    TEXT,
  default_currency       VARCHAR(3) NOT NULL DEFAULT 'USD',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE account (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email               TEXT NOT NULL,
  email_verified_at   TIMESTAMPTZ,
  phone               TEXT,
  phone_verified_at   TIMESTAMPTZ,
  first_name          TEXT NOT NULL,
  last_name           TEXT NOT NULL,
  avatar_url          TEXT,
  last_login_at       TIMESTAMPTZ,
  last_community_id   UUID REFERENCES community(id),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at          TIMESTAMPTZ
);
CREATE UNIQUE INDEX account_email_key ON account (lower(email));
CREATE UNIQUE INDEX account_phone_key ON account (phone) WHERE phone IS NOT NULL;

-- "user" = per-community membership on top of a global account.
CREATE TABLE "user" (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id         UUID NOT NULL REFERENCES community(id) ON DELETE CASCADE,
  account_id           UUID NOT NULL REFERENCES account(id) ON DELETE CASCADE,
  display_name         TEXT,
  avatar_url           TEXT,
  status               user_status NOT NULL DEFAULT 'pending',
  membership_role      membership_role NOT NULL,
  community_join_date  DATE,
  last_active_at       TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at           TIMESTAMPTZ,
  UNIQUE (community_id, account_id)
);
CREATE INDEX user_community_status_idx ON "user" (community_id, status);
CREATE INDEX user_account_idx ON "user" (account_id);

CREATE TABLE stripe_connect_account (
  community_id                UUID PRIMARY KEY REFERENCES community(id) ON DELETE CASCADE,
  stripe_account_id           TEXT NOT NULL UNIQUE,
  account_type                stripe_connect_account_type NOT NULL DEFAULT 'express',
  onboarding_status           stripe_connect_status NOT NULL DEFAULT 'not_started',
  charges_enabled             BOOLEAN NOT NULL DEFAULT FALSE,
  payouts_enabled             BOOLEAN NOT NULL DEFAULT FALSE,
  details_submitted           BOOLEAN NOT NULL DEFAULT FALSE,
  requirements_currently_due  JSONB,
  country                     VARCHAR(2) NOT NULL DEFAULT 'US',
  default_currency            VARCHAR(3) NOT NULL DEFAULT 'USD',
  bank_last4                  TEXT,
  bank_name                   TEXT,
  application_fee_bps         INT NOT NULL DEFAULT 0,
  connected_at                TIMESTAMPTZ,
  disabled_reason             TEXT,
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE residence (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id             UUID NOT NULL REFERENCES community(id) ON DELETE CASCADE,
  address                  TEXT NOT NULL,
  unit                     TEXT,
  household_name           TEXT,
  primary_contact_user_id  UUID REFERENCES "user"(id),
  kids_count               INT,
  kids_detail              TEXT,
  pets_count               INT,
  pets_detail              TEXT,
  cover_photo_url          TEXT,
  is_hidden_in_directory   BOOLEAN NOT NULL DEFAULT FALSE,
  status                   residence_status NOT NULL DEFAULT 'active',
  balance_cents            BIGINT NOT NULL DEFAULT 0,
  join_date                DATE,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (community_id, address, unit)
);

CREATE TABLE residence_member (
  residence_id UUID NOT NULL REFERENCES residence(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  role         membership_role NOT NULL,
  is_primary   BOOLEAN NOT NULL DEFAULT FALSE,
  moved_in_at  DATE,
  moved_out_at DATE,
  PRIMARY KEY (residence_id, user_id)
);
CREATE UNIQUE INDEX residence_primary_unique
  ON residence_member (residence_id) WHERE is_primary;

CREATE TABLE role (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES community(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT,
  tag_label    VARCHAR(28),
  is_default   BOOLEAN NOT NULL DEFAULT FALSE,
  permissions  JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (community_id, name)
);

CREATE TABLE role_member (
  role_id UUID NOT NULL REFERENCES role(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, user_id)
);

-- ... continue with post, event, amenity, reservation, violation_type,
--     violation_record, violation_note, dues_item, dues_payment,
--     approval_template, approval_template_section, approval_request,
--     reco_category, reco_provider, reco_review, file_group, file_item,
--     notification, notification_recipient, message_thread, message,
--     ai_knowledge_source, ai_conversation, ai_message, invite, etc.
```

---

### Product decisions made (baked into this schema)

1. **Multi-community users — YES.** A person has one global `account` and can
   belong to any number of communities via per-community `user` rows. See
   [§4.2 account](#42-account) and [§4.3 user](#43-user).
2. **AI provider — Amazon Bedrock.** AI chat answers, summaries, and moderation
   run through Bedrock. Embeddings (Titan) are stored in pgvector on Aurora.
   Keep a thin provider abstraction in the API layer so models can be swapped.
3. **Payments — Stripe Connect, one connected account per community.** Resident
   dues / reservation / approval charges land directly in the community's bank;
   each community is fully isolated from every other community's money. Bonfire
   bills communities for the platform on its own Stripe platform account. See
   [§19.3](#193-community_subscription), [§19.4](#194-stripe-connect-account),
   and [§24.2](#242-stripe-connect-payment-flow-resident--community).
4. **Search — modern (OpenSearch) from day one.** See
   [§24.1](#241-search-strategy-opensearch) for the indexing pipeline.

### Still open

1. **Push infrastructure.** The `notification_recipient` table is channel-agnostic
   today. Pick one of: SNS + APNs/FCM, Expo Push (if React Native), or OneSignal.
   That choice drives how `push_token` is stored and how delivery receipts come
   back.

Ship the first migration (§25 skeleton) and iterate — the schema will change, but
the entity list is stable.
