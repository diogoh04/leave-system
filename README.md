# Leave Management System

A full-stack internal tool for requesting and approving staff leave
(vacation/absence), with automated business-rule validation to prevent too
many people being off on the same day — replacing ad-hoc approval over
chat/email with a tracked, rule-enforced system.

## Tech Stack

- **Framework:** Next.js (App Router, Route Handlers)
- **Language:** TypeScript
- **Database:** PostgreSQL via Prisma ORM
- **Styling:** Tailwind CSS
- **Auth:** JWT (`jsonwebtoken`) + bcrypt-hashed passwords
- **Calendar UI:** `react-calendar`

## Key Features

- **Leave requests** — users submit a start date, end date, and type (Paid,
  Unpaid, or "AA" / authorized absence).
- **Business-rule validation on submission:**
  - minimum 15 days' notice before the requested start date
  - start date can't be in the past, and must be before the end date
  - a user can't submit overlapping requests for a period they've already
    requested
  - **daily headcount limit** — at most 3 people (6 for "AA" requests) can be
    off on the same calendar day; checked inside a `Serializable` database
    transaction so two requests submitted at the same time can't both sneak
    past the limit (race-condition safe)
- **Role-based access (User / Admin)** — regular users manage their own
  requests; admins see and action every request in the system.
- **Admin approval queue** — admins approve or reject pending requests.
- **Visual leave calendar** — a month calendar (shared between the user
  dashboard and the admin panel) highlights which days have approved/pending
  leave and who's off, with filters by name, year, month, and week.
- **Signup/login** with hashed passwords and a signed JWT carrying the
  user's id, email, and role, sent as a Bearer token on subsequent requests.

## Notable Engineering Details

- **Race-condition-safe daily limit**: the headcount check and the request
  insert happen inside a single `Serializable` Prisma transaction, so
  concurrent submissions for the same day are evaluated consistently instead
  of both reading a stale count and both succeeding when only one should.
- **Dual authorization pattern**: some routes trust a signed JWT verified
  server-side (`Authorization: Bearer <token>`), while a couple of
  user-management routes currently key off plain `x-user-id` /
  `x-user-role` request headers — these should be migrated to verified JWT
  claims before this leaves a personal/learning project.

## Project Structure

```
app/
  page.tsx                Landing page
  login/, signup/          Auth screens
  dashboard/                User view: submit requests, see own leave + calendar
  admin/                    Admin view: approve/reject requests, calendar with filters
  api/
    login/, signup/         Auth endpoints (bcrypt + JWT)
    me/                      Current user profile (get/update name)
    users/                   User management
    leaves/                  Create/list leave requests (role-aware)
    leaves/[id]               Approve/reject (PATCH) or delete (DELETE) a request
    leaves/all/                Admin: full request list with requester info
    leaves/full-dates/        Day -> [people on leave] map, used to paint the calendar

lib/
  prisma.ts                Prisma client singleton
  auth.ts                  JWT verification
  theme.ts                 Shared style tokens (colors, cards, buttons, inputs)

prisma/                    Schema (User, LeaveRequest) + migrations
```

## Data Model

- **User** — `name`, `email` (unique), hashed `password`, `role` (`USER` |
  `ADMIN`), with many `LeaveRequest`s.
- **LeaveRequest** — `startDate`, `endDate`, `type` (Paid / Unpaid / AA),
  `status` (`pending` | `approved` | `rejected`), linked to a `User`.

## Getting Started

```bash
# PostgreSQL connection string
DATABASE_URL=

# Secret used to sign JWTs
JWT_SECRET=
```

```bash
npm install
npx prisma migrate dev
npm run dev
```

Sign up a user via `/signup`, then promote it to `ADMIN` directly in the
database if you need admin access (there's no self-service promotion by
design).
