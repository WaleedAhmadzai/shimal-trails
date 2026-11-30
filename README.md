# Shimal Trails — Northern Pakistan trip planner (full-stack)

**CS4032 Web Programming · Semester Project · Fall 2026**
**Group:** G03 · **Topic:** #17 Northern Pakistan trip planner

| Member | Roll no. |
| --- | --- |
| Waleed Ahmadzai (group leader) | 23I-2128 |
| Ayesha | 24I-2077 |
| Umar Aziz | 23I-2022 |

- Repository: https://github.com/WaleedAhmadzai/shimal-trails/tree/final-project
- Live site (Vercel): _to be added_
- Video demo: _to be added_

## About the app

Shimal Trails helps you plan a realistic trip to northern Pakistan. Browse destinations, filter them by the month you can travel, and build a day-by-day itinerary: the planner finds the route on real roads, checks seasonal pass closures and altitude gain, and prices the trip in PKR.

The semester project turns the Assignment 3 frontend into a full-stack application. Destinations, users, itineraries, trip requests, quotes and reviews now live in a MongoDB database. Travellers sign in, save itineraries and ask for quotes; tour operators reply with prices; admins manage the content.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 · MongoDB · Auth.js (NextAuth v5) · bcrypt · zod.

## Roles

| Role | Can do |
| --- | --- |
| **Traveller** (`USER`) | Build and save itineraries, favourite destinations, write reviews, send trip requests, compare and accept quotes, cancel own requests, edit own profile |
| **Tour operator** (`OPERATOR`) | Everything a traveller can, plus: see open trip requests in the regions they serve and send quotes. They see a traveller's phone and email only after their quote is accepted |
| **Admin** (`ADMIN`) | Everything, plus: create, edit and delete destinations (with photo upload), see and manage every trip request, change user roles, remove reviews |

New accounts are always travellers. Only an admin can make someone an operator or an admin.

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env          # then set AUTH_SECRET (run: npx auth secret)
npm run db:dev                # terminal 1: starts a local MongoDB (leave it running)
npx prisma db push            # terminal 2: creates collections and indexes
npx prisma db seed            # adds the test accounts and sample data
npm run dev                   # http://localhost:3000
```

Notes:

- **No MongoDB install is needed.** `npm run db:dev` downloads MongoDB once and runs it on port 27018, keeping its data in `./.mongo`. To use MongoDB Atlas or your own server instead, put its connection string in `DATABASE_URL` and skip that step.
- **`prisma db push` replaces `prisma migrate dev`.** Prisma migrations only exist for SQL databases; with MongoDB the schema is applied with `db push`. See [prisma/migrations/README.md](prisma/migrations/README.md).
- On Windows, use `copy .env.example .env` instead of `cp`.

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (30 unit tests), `npm run db:studio` (Prisma Studio), and `node scripts/api-check.mjs` (33 checks of status codes and permissions against the running app).

## Test logins

Created by `npx prisma db seed`.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@shimaltrails.test` | `Admin@123` |
| Traveller | `user@shimaltrails.test` | `User@123` |
| Traveller 2 (for ownership tests) | `sara@shimaltrails.test` | `User@123` |
| Operator (Gilgit-Baltistan) | `operator@shimaltrails.test` | `Operator@123` |
| Operator (Khyber Pakhtunkhwa, Galiyat) | `swat@shimaltrails.test` | `Operator@123` |

## Environment variables

Listed in [.env.example](.env.example). `.env` is in `.gitignore` and is never committed.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | MongoDB connection string |
| `AUTH_SECRET` | Signs the session cookie |
| `AUTH_URL` | Public address of the site |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Optional. Enables "Continue with Google" |

## How a request is checked

Every request passes the same three layers:

1. **`proxy.ts`** (first check): reads the signed session cookie, with no database call. Signed-out users opening `/dashboard/*`, `/admin/*`, `/operator/*` or `/plan-trip` are redirected to `/login?callbackUrl=…`. Signed-in users opening `/login` or `/register` go to their dashboard. Non-admins opening `/admin/*` get the 403 page.
2. **Session and role, again, on the server** (`lib/auth/session.ts`): every protected page, Route Handler and Server Action calls `requireUser()` or `requireRole()`. These re-read the user from the database, so a deleted account or a changed role takes effect immediately.
3. **Ownership in the service layer** (`lib/services/*`): queries are scoped to the signed-in user. Asking for another user's itinerary or trip request returns 404, the same as an id that does not exist, so ids cannot be probed.

Route Handlers and Server Actions both call the same service functions, so these rules live in one place.

## Pages

| Route | Access | What it shows |
| --- | --- | --- |
| `/` | Public | Home: search, featured destinations, seasons, sample plan |
| `/destinations` | Public | Listing with search, filters and sort (in the URL) |
| `/destinations/[slug]` | Public | Destination details, road from Islamabad, costs, reviews. Reviewing needs login |
| `/itinerary` | Public | Itinerary builder. Saving to an account needs login |
| `/about` | Public | About, safety, team |
| `/login`, `/register` | Signed-out only | Sign in, create an account |
| `/plan-trip` | Login | Trip request form (saved by a Server Action) |
| `/dashboard` | Login | Overview: counts and recent requests |
| `/dashboard/itineraries`, `/dashboard/itineraries/[id]` | Login, owner only | Saved itineraries; day-by-day plan of one |
| `/dashboard/requests`, `/dashboard/requests/[id]` | Login, owner only | Trip requests and their quotes; accept a quote, cancel |
| `/dashboard/favourites` | Login | Saved destinations |
| `/dashboard/profile` | Login | Edit name, change password |
| `/operator`, `/operator/requests/[id]` | Operator (or admin) | Requests in the operator's regions; send a quote |
| `/admin` | Admin | Overview and statistics |
| `/admin/destinations`, `/new`, `/[id]/edit` | Admin | Create, edit, delete destinations; upload photos |
| `/admin/requests` | Admin | All trip requests; change status, delete |
| `/admin/users` | Admin | Change roles, delete users |
| `/admin/reviews` | Admin | Remove reviews |
| `/forbidden` | Any | 403 page |

`loading.tsx` and `error.tsx` exist for `/destinations`, `/destinations/[slug]`, `/dashboard`, `/operator` and `/admin`, with `app/error.tsx`, `app/global-error.tsx` and `app/not-found.tsx` as fallbacks. Stack traces are never shown.

## API endpoints

All endpoints are under `/api`. Errors always have the shape `{ "error": "message" }`, with `"fields": { "name": "message" }` added for validation errors. Status codes: 200/201 success · 400 invalid input · 401 not signed in · 403 signed in but not allowed · 404 not found (or not yours) · 409 conflict · 500 server error.

| Method | Path | Auth | Role | Body | Success response |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/destinations?q=&region=&difficulty=&month=&page=&limit=` | No | — | — | 200 `{ items, page, limit, total, totalPages }` |
| POST | `/api/destinations` | Yes | Admin | Destination fields | 201 `{ destination }` |
| GET | `/api/destinations/:id` (id or slug) | No | — | — | 200 `{ destination }` |
| PUT | `/api/destinations/:id` | Yes | Admin | Destination fields | 200 `{ destination }` |
| DELETE | `/api/destinations/:id` | Yes | Admin | — | 200 `{ deleted: true }` |
| GET | `/api/destinations/:id/reviews` | No | — | — | 200 `{ reviews }` |
| POST | `/api/destinations/:id/reviews` | Yes | Any | `{ rating, comment }` | 201 `{ review }` |
| DELETE | `/api/reviews/:id` | Yes | Author or admin | — | 200 `{ deleted: true }` |
| GET | `/api/itineraries` | Yes | Any (own only) | — | 200 `{ itineraries }` |
| POST | `/api/itineraries` | Yes | Any | `{ title, startDate, startCity, travellers, tier, stops: [{ slug, nights }] }` | 201 `{ itinerary }` |
| GET | `/api/itineraries/:id` | Yes | Owner (admin may read) | — | 200 `{ itinerary }` |
| PUT | `/api/itineraries/:id` | Yes | Owner | Same as POST | 200 `{ itinerary }` |
| DELETE | `/api/itineraries/:id` | Yes | Owner or admin | — | 200 `{ deleted: true }` |
| GET | `/api/trip-requests?status=` | Yes | Scoped by role | — | 200 `{ tripRequests }` |
| POST | `/api/trip-requests` | Yes | Any | `{ fullName, mobile, email, contactBy, pickupCity, notes?, itineraryId?, trip }` | 201 `{ tripRequest }` |
| GET | `/api/trip-requests/:id` | Yes | Owner, operator of the region, or admin | — | 200 `{ tripRequest }` |
| PATCH | `/api/trip-requests/:id` | Yes | Admin (any status) or owner (`CANCELLED` only) | `{ status }` | 200 `{ tripRequest }` |
| DELETE | `/api/trip-requests/:id` | Yes | Admin | — | 200 `{ deleted: true }` |
| POST | `/api/trip-requests/:id/quotes` | Yes | Operator of the region | `{ pricePkr, message }` | 201 `{ tripRequest }` |
| POST | `/api/trip-requests/:id/quotes/:quoteId/accept` | Yes | Owner | — | 200 `{ tripRequest }` |
| GET | `/api/favourites` | Yes | Any | — | 200 `{ favourites: [slug] }` |
| PUT / DELETE | `/api/favourites/:id` (id or slug) | Yes | Any | — | 200 `{ slug, favourite }` |
| GET | `/api/me` | Yes | Any | — | 200 `{ user }` |
| GET | `/api/admin/users?q=` | Yes | Admin | — | 200 `{ users }` |
| PATCH | `/api/admin/users/:id` | Yes | Admin | `{ role, company?, operatorRegions }` | 200 `{ user }` |
| DELETE | `/api/admin/users/:id` | Yes | Admin | — | 200 `{ deleted: true }` |
| POST | `/api/uploads` | Yes | Admin | multipart form, field `file` (JPEG/PNG/WebP, max 2 MB) | 201 `{ id, src }` |
| GET | `/api/images/:id` | No | — | — | 200 image bytes |
| GET, POST | `/api/auth/*` | — | — | Auth.js: sign-in, sign-out, session, OAuth callback | — |

Password hashes are never selected for a response: user queries use Prisma `select` with a fixed list of public fields (`lib/services/users.ts`).

To test in Postman: sign in in the browser, copy the `authjs.session-token` cookie into Postman's cookie jar for `localhost`, then call any endpoint. Without the cookie, protected endpoints return 401.

## Database

MongoDB through Prisma. Schema: [prisma/schema.prisma](prisma/schema.prisma). Diagram: [docs/erd.png](docs/erd.png).

![Entity-relationship diagram](docs/erd.png)

Nine models: `User`, `Destination`, `Tag`, `Itinerary`, `ItineraryStop`, `TripRequest`, `Quote`, `Review`, `Image`.

- **One-to-many:** User → Itinerary, Itinerary → ItineraryStop, User → TripRequest, TripRequest → Quote, Destination → Review.
- **Many-to-many:** User ↔ Destination (favourites), Destination ↔ Tag.
- One shared Prisma Client: [lib/prisma.ts](lib/prisma.ts).
- Seed: [prisma/seed.ts](prisma/seed.ts) creates 5 users (admin, 2 travellers, 2 operators), 18 destinations, 31 tags, 10 reviews, 3 itineraries with 8 stops, 3 trip requests and 1 quote.

## Server Actions

In `lib/actions/` (`'use server'`). Each one checks the session and role itself, validates its input with zod, then calls a service.

| Action | What it does |
| --- | --- |
| `registerAction`, `loginAction`, `logoutAction`, `googleSignInAction` | Accounts and sessions |
| `saveDestinationAction`, `deleteDestinationAction` | Admin: create, update (with photo upload), delete a destination |
| `saveItineraryAction`, `deleteItineraryAction` | Save the builder's plan to the account; delete it |
| `createTripRequestAction`, `cancelTripRequestAction`, `acceptQuoteAction` | Traveller: send a request, cancel it, accept a quote |
| `submitQuoteAction` | Operator: send or update a quote |
| `setRequestStatusAction`, `deleteTripRequestAction` | Admin: manage requests |
| `saveReviewAction`, `deleteReviewAction`, `toggleFavouriteAction` | Reviews and favourites |
| `updateProfileAction`, `changePasswordAction` | Own profile |
| `setUserRoleAction`, `deleteUserAction` | Admin: manage users |

Form feedback uses `useActionState` and `useFormStatus`.

## Security

- Passwords hashed with **bcrypt** (12 rounds). Login gives one message for an unknown email and a wrong password, and takes the same time for both.
- Sessions are signed, HTTP-only cookies (JWT). Roles are stored in the database and re-read on every protected request.
- All input validated with zod on the server (`lib/validation/schemas.ts`), in both Route Handlers and Server Actions.
- Trip costs, days and regions are recalculated on the server when a request is sent; numbers from the browser are not trusted.
- Uploads: admin only, 2 MB limit, file type detected from the file's first bytes, not its name.
- `callbackUrl` only accepts paths on this site (no open redirect).
- Security headers on every response (`next.config.ts`): `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`.
- Secrets live in `.env` (ignored by Git); `.env.example` has placeholders only.

## Bonus features

| Bonus | Status |
| --- | --- |
| Third role with its own pages and permissions (+2) | Done: tour operator (`/operator`) |
| Image upload for records (+2) | Done: destination photos, stored in MongoDB and served by `/api/images/:id` |
| OAuth login (+3) | Built: Google sign-in appears when `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` are set |
| Deployed on Vercel with a hosted database (+3) | _To do: needs a MongoDB Atlas database and the environment variables on Vercel_ |
| AI feature (+3) | Not built |

## Folder structure

```text
app/              pages, layouts, loading/error files, and app/api Route Handlers
auth.ts           Auth.js setup (credentials + optional Google)
auth.config.ts    the part of the auth setup shared with proxy.ts
proxy.ts          route protection (first check)
components/       UI, grouped by area (auth, admin, dashboard, destinations, itinerary, forms, reviews…)
context/          client state: catalog, itinerary draft, favourites, toasts
lib/actions/      Server Actions
lib/services/     business rules and permission checks (used by API and actions)
lib/auth/         getCurrentUser, requireUser, requireRole
lib/validation/   zod schemas
lib/itinerary/    route finding, day plan, cost, warnings (pure, unit-tested)
prisma/           schema.prisma, seed.ts, seed-data/
data/             fixed configuration: road graph, pricing, regions, templates
docs/             erd.png
scripts/          dev-db.mjs (local MongoDB), api-check.mjs (API checks)
```

## Contribution

| Member | Built |
| --- | --- |
| Waleed Ahmadzai | Database schema and seed; itineraries, trip requests and quotes (services, API, Server Actions); operator desk; itinerary builder "save to account"; quote form; deployment |
| Ayesha | Destinations API (list with search and pagination, CRUD); admin destinations pages and form; photo upload; reviews (API, action, UI); destination pages reading from the database |
| Umar Aziz | Authentication (register, login, logout, Google); `proxy.ts`; roles and session checks; traveller dashboard, profile and favourites; admin users and requests pages; navigation and account menu |

## AI tools used

- Claude (Anthropic), through Claude Code, was used to plan the architecture, write and review code, write tests and draft this README. Every member reviewed the code for their part and can explain it.

## Credits

Destination photos are from Wikimedia Commons under free licences; each is credited on its destination page (see `prisma/seed-data/photos.ts`). Altitudes, seasons and drive times are approximate and come from the public sources linked on each destination page. Prices are planning estimates from November 2026.
