# AreaFix BD

Smart Local Problem & Community Analytics Platform — a full-stack civic-tech project
(React + Vite + Tailwind frontend, Node/Express + MongoDB backend).

## Current status: Phase 14 — Final UI/UX + Production Polish ✅ (ALL 14 PHASES COMPLETE)

AreaFix BD is now fully built: a real full-stack civic-tech platform with
working authentication, problem reporting with image upload and map
location picking, moderation (with free rule-based duplicate/spam
detection), an authority resolution pipeline, live analytics dashboards,
an interactive map + heatmap, community features (upvotes, comments,
points, badges), a polling notification system, a free rule-based
"Smart Category Suggestion" engine (English + Bangla), and a complete
admin panel (users, areas, categories, authorities) — all backed by real
MongoDB data with no hardcoded numbers or paid API dependencies anywhere.

## Tech stack

**Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts, Leaflet,
React-Leaflet, Lucide React

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer

One deliberate substitution from the original spec: **bcryptjs** instead of
`bcrypt`. `bcrypt` is a native (C++) module that needs a compiler toolchain to
install; `bcryptjs` is a pure-JS, API-compatible drop-in that installs
anywhere with zero build step — same hashing algorithm, same security
properties, just easier for a student setup. Everything else matches the
requested stack exactly.

## Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either:
  - Local MongoDB running on `mongodb://127.0.0.1:27017`, or
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended if you don't want to install MongoDB locally)

## Setup

### 1. Backend

```bash
cd server
cp .env.example .env
# edit .env: set MONGO_URI to your MongoDB connection string,
# set JWT_SECRET to any long random string
npm install
npm run dev
```

The API starts on `http://localhost:5000`. Verify it's alive:

```bash
curl http://localhost:5000/api/health
```

### 2. Frontend

In a **second terminal**:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

The app opens on `http://localhost:5173`.

## Project structure

```
AreaFix-BD/
  client/       React + Vite frontend
  server/       Express + MongoDB backend
```

## Demo accounts

> **Warning:** `npm run seed` deletes all existing users, areas, categories,
> reports, comments, votes and notifications in the database set by
> `MONGO_URI` in `server/.env`, then adds the demo data. Never run it against
> a database that has data you want to keep.

Run this once, from inside `server/`, after your `.env` is set up and MongoDB
is reachable:

```bash
npm run seed
```

This wipes and repopulates the database with demo data and prints all demo
account credentials. All seeded accounts use the password `Password123`:

| Role       | Email                        |
|------------|------------------------------|
| Admin      | admin@areafixbd.com          |
| Moderator  | moderator1@areafixbd.com, moderator2@areafixbd.com |
| Authority  | authority1@areafixbd.com, authority2@areafixbd.com |
| User       | user1@areafixbd.com ... user10@areafixbd.com |

**This is demo/seed data for development and testing — not real reports.**

## API overview

All endpoints are prefixed with `/api`.

```
AUTH          POST /auth/register · POST /auth/login · GET /auth/me
REPORTS       GET/POST /reports · GET/PUT/DELETE /reports/:id
              POST /reports/:id/upvote · GET/POST /reports/:id/comments
              POST /reports/:id/same-problem · POST /reports/:id/confirm-resolution
              POST /reports/suggest  (Smart Category Suggestion)
MODERATION    GET /reports/moderation/queue · GET /reports/:id/duplicates
              PUT /reports/:id/verify · /reject · /merge
AUTHORITY     GET /reports/authority/queue · GET /reports/authority/stats
              PUT /reports/:id/advance-status
AREAS         GET /areas · GET /areas/:id
              POST/PUT/DELETE /areas[/:id]        (admin only)
CATEGORIES    GET /categories
              POST/PUT/DELETE /categories[/:id]   (admin only)
ANALYTICS     GET /analytics/overview · /problems · /areas · /trends
              · /resolution · /compare
NOTIFICATIONS GET /notifications · PUT /notifications/:id/read · /read-all
USERS         GET/PUT /users/profile
              GET /users · PUT /users/:id/role · DELETE /users/:id   (admin only)
```

## Database models

`User`, `Report`, `Area`, `Category`, `Notification`, `Comment`, `Vote` —
all in `server/models/`. `Report` is the central document: it carries the
full status pipeline (`Reported → Verified → Authority Notified → Work
Started → Resolved`, or `Rejected`), severity, moderation fields
(`moderationNote`, `moderatedBy`, `duplicateOf`), resolution fields
(`resolutionNote`, `resolutionPhoto`, `resolvedAt`, `confirmedBy`),
community fields (`upvotes`, `comments`, `sameProblemBy`), and an
`aiSuggestion` audit field recording what the free classifier suggested
vs. what the user actually picked.

## Analytics algorithm

Computed live in `server/services/analyticsService.js` — nothing
hardcoded. Area Problem Score (0-100) is a weighted blend: Report
Frequency 30% (population-adjusted, per 100k residents), Severity 25%
(average of the area's reports), Unresolved Duration 20% (age of
currently-open reports), Verification 15% (share past moderation), Recent
Growth 10% (30-day vs. prior-30-day volume change) — each normalized
against the worst-performing area before weighting, then bucketed into
Excellent (0-20) / Good (21-40) / Moderate (41-60) / Poor (61-80) /
Critical (81-100). Area Health Score is simply `100 - Problem Score`.
Resolution Rate is `Resolved ÷ Verified × 100` at both the platform and
per-category level. Trend Growth is `(current - previous) ÷ previous ×
100`, applied to weekly report volume and per-category 7-day windows.

## Map implementation

Leaflet + OpenStreetMap tiles (no Google Maps, no paid Mapbox) via
`react-leaflet`. Markers are color-coded by severity with popups linking
to report details; the heatmap uses `leaflet.heat` weighted by severity so
hot spots reflect real problem concentration, not just raw report count.

## Smart classification system

`server/services/aiService.js` — free, rule-based keyword matching across
English and Bangla for all 11 categories, plus severity-signal keywords
(Critical/High/Low, defaulting to Medium). This is explicitly NOT a large
language model; confidence is a simple function of keyword-match count
(1 match → 70%, 2 → 85%, 3+ → 95%), shown transparently to the user in the
"Smart Category Suggestion" banner on the report form.

## Role permissions

| Role | Can do |
|---|---|
| **user** | Report, upvote, comment, same-problem, confirm resolution, view analytics/map, manage own reports & profile |
| **moderator** | Everything a user can, plus: verify/reject reports, detect & merge duplicates |
| **authority** | Everything a user can, plus: advance verified reports through the resolution pipeline |
| **admin** | Everything, plus: full user/area/category/authority management (`/admin/*`) |

Enforced server-side via `restrictTo(...roles)` middleware on every
protected route (not just hidden in the UI), and mirrored client-side via
`ProtectedRoute`'s `roles` prop for the actual redirect behavior.

## Troubleshooting

Common issues and fixes:

- **MongoDB connection failed** — check `MONGO_URI` in `server/.env`.
- **Empty dropdowns / zeroed analytics** — run `npm run seed` in `server/`
  (only on an empty or test database; see the warning above).
- **CORS errors** — check `CLIENT_URL` in `server/.env` matches your
  Vite dev server's actual URL.
- **Leaflet map is blank / broken marker icons** — hard-refresh; confirm
  `client/src/main.jsx` still imports `leaflet/dist/leaflet.css` and
  `./utils/leafletIconFix.js`.
- **403 on an admin/moderator/authority page** — you're logged in with
  the wrong role; use one of the seeded demo accounts above.

## Roadmap (14 phases)

1. ✅ Project setup
2. ✅ Authentication
3. ✅ Database + seed data
4. ✅ Problem reporting system
5. ✅ Report management
6. ✅ Moderation system
7. ✅ Authority + solution tracking
8. ✅ Analytics backend
9. ✅ Analytics UI
10. ✅ Map + heatmap
11. ✅ Community features
12. ✅ Notification system
13. ✅ Smart free rule-based classification (English + Bangla)
14. ✅ Final UI/UX + production polish
