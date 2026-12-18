# Portage Theater Documentary

A documentary project website featuring the Portage Theater's story, with a public form for community submissions and an internal admin dashboard for reviewing them and editing page content.

## Repository Structure

- `frontend/`: public React website (Vite)
- `admin/`: internal React dashboard (Vite)
- `backend/`: Express API shared by both

## Branch Strategy

- `dev` is the active working branch and the source of the dev deployment. All feature work merges here via pull request.
- `main` is the production branch and the source of the production deployment. It's protected: it requires a pull request, 2 approvals, and a passing CI check before anything merges in. Never push directly to `main`.
- Never push directly to `dev` either; all changes go through a pull request.

```bash
git checkout dev
git pull
git checkout -b feature/your-feature-name
# make changes
git push origin feature/your-feature-name
# open a PR into dev on GitHub
```

When a set of changes on `dev` is ready to go live, open a PR from `dev` into `main`.

## Continuous Integration

GitHub Actions runs on every pull request and push to `main` and `dev`. Jobs are path-filtered, so only the packages that changed are built:

- **Frontend** and **Admin**: install, lint, build, and test.
- **Backend**: install, lint, unit tests, SQL integration tests (against a Postgres service container), and dependency audit.

A separate auto-format workflow runs Prettier on pull requests targeting `main` and commits any formatting fixes back to the branch.

## Frontend

React front end application for the Portage Theater Documentary website. Built with Vite for fast development and optimized builds.

### Tech Stack

- **React**: UI component library
- **Vite**: build tool and dev server with HMR
- **Lenis**: smooth scrolling with programmatic page snapping
- **Motion** (`motion/react`): scroll-linked animations and transitions
- **DOMPurify**: sanitizes admin-authored rich text before it's rendered
- **ESLint**: code quality checks enforced on every PR
- **Vitest**: unit testing
- **reCAPTCHA v3**: invisible bot protection on the submission form

### Getting Started

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Create `frontend/.env` (see `frontend/.env.example`):

```
VITE_API_URL=http://localhost:3001
VITE_RECAPTCHA_SITE_KEY=
```

| Variable                  | Required                                | Description                                                                                                                                                                                                                                            |
| ------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_API_URL`            | No, defaults to `http://localhost:3001` | Base URL of the backend API. Must be prefixed with `VITE_` for Vite to expose it to the browser bundle. Update this per environment (dev/prod) when deployed.                                                                                          |
| `VITE_RECAPTCHA_SITE_KEY` | **Yes**                                 | Public reCAPTCHA v3 site key from the [reCAPTCHA admin console](https://www.google.com/recaptcha/admin). The domain the app runs on (including `localhost` for local dev) must be added to that key's allowed domains list, or verification will fail. |

reCAPTCHA v3 runs invisibly; there's no checkbox widget. A token is generated fresh at submit time and sent to the backend, which verifies it with Google and decides whether to accept the submission based on the returned score.

The home page (`/`) layers the theater exterior over a scroll-linked info section. Lenis provides smooth scrolling and snaps to the nearest full page when the visitor stops, while Motion drives a cinematic focus-pull: the exterior photo zooms in, blurs, and darkens as the info section fades in. The info copy is admin-authored rich text (HTML) fetched at runtime from `GET /api/v1/content/main_info` and sanitized with DOMPurify before rendering, so it can be edited from the admin dashboard without a redeploy. A footer with social links, partner logos, and a copyright line anchors the bottom of the info section.

The background footage video plays unmuted by default; since browsers block autoplay-with-sound, playback falls back to the first user interaction. A mute/unmute button is overlaid on the video.

### Scripts

- `npm run dev`: start local dev server
- `npm run build`: production build
- `npm run preview`: preview production build locally
- `npm run lint`: run ESLint
- `npm run format`: auto-format with Prettier
- `npm run format:check`: check formatting without writing changes
- `npm run test`: run Vitest
- `npm run audit`: check for known dependency vulnerabilities

## Admin

Internal dashboard for reviewing community submissions and editing public page content. It's a separate React app from the public site and talks to the same backend API.

### Tech Stack

- **React**: UI component library
- **Vite**: build tool and dev server with HMR
- **TipTap**: rich-text editing for page content
- **react-colorful**: color picker for the text-color control
- **ESLint** + **Prettier**: code quality and formatting, enforced on every PR
- **Vitest**: unit testing

### Getting Started

```bash
cd admin
npm install
npm run dev
```

### Environment Variables

Create `admin/.env` (see `admin/.env.example`):

```
VITE_API_URL=http://localhost:3001
```

| Variable       | Required | Description                                                                                                                                                |
| -------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL` | **Yes**  | Base URL of the backend API. Must point at wherever the backend is running, and must be prefixed with `VITE_` for Vite to expose it to the browser bundle. |

Unlike the public site, the admin app needs no reCAPTCHA key.

### Logging in

The dashboard is gated by the backend's shared admin token (see [Admin authentication](#admin-authentication)). It prompts for the token, verifies it with `GET /api/v1/submissions?size=60`, and on success stores it in `sessionStorage`, which is cleared when the tab closes. Any request that returns `401` discards the token and returns to the prompt.

### Layout

- **Submissions (left, larger)**: fetches all submission IDs up front, then displays 6 per page with clickable, windowed pagination (at most 5 page numbers plus an ellipsis). Each card shows the submitter's name, email, phone (when provided), full message, and the original filenames of any attachments. Downloading attachments isn't wired up yet.
- **Edit content (right)**: loads the `main_info` page content into a TipTap rich-text editor with bold/italic/underline, font size, font family, and text color controls. **Save** sends the editor's HTML to `PUT /api/v1/content/main_info`; **Reset** re-fetches the stored value. Save is disabled until the content has been edited.

### Scripts

- `npm run dev`: start local dev server
- `npm run build`: production build
- `npm run preview`: preview production build locally
- `npm run lint`: run ESLint
- `npm run format`: auto-format with Prettier
- `npm run format:check`: check formatting without writing changes
- `npm run test`: run Vitest
- `npm run audit`: check for known dependency vulnerabilities

## Backend

Express 5 API shared by the public site and the admin dashboard. It accepts community submissions (validated, rate limited and reCAPTCHA-checked, with files stored in Dropbox and records in Postgres), serves editable page content, and hands out short-lived signed URLs so browsers stream the footage directly from the Railway bucket.

### Tech Stack

- **Express 5**: HTTP server and routing (async errors are handled natively)
- **PostgreSQL** (`pg`): database
- **Zod**: environment and request validation
- **Multer**: multipart uploads, streamed to disk rather than held in memory
- **Dropbox SDK**: storage for submitted files (chunked upload sessions for large files)
- **AWS SDK (S3-compatible)**: presigned URLs for the Railway bucket
- **Helmet**: security headers
- **Vitest** + **Supertest**: tests

### Project Structure

Code is grouped by feature. Each module owns its routes, request handling, business logic, SQL and request schemas, so everything about one feature lives in one folder.

```
backend/
├── db/schema.sql              # database schema (run once, see below)
├── src/
│   ├── server.js              # starts the HTTP server, graceful shutdown
│   ├── app.js                 # createApp(): middleware → routes → error handling
│   ├── config/env.js          # validated environment variables
│   ├── lib/                   # shared infrastructure, no business rules
│   │   ├── db.js              #   Postgres pool, query(), withTransaction()
│   │   ├── bucket.js          #   presigned bucket URLs
│   │   ├── dropbox.js         #   Dropbox uploads (chunked) and deletes
│   │   ├── recaptcha.js       #   token verification with Google
│   │   ├── clientIp.js        #   caller IP behind Railway's proxy
│   │   └── errors.js          #   HttpError + helpers (badRequest, notFound, ...)
│   ├── middleware/            # app-wide middleware: CORS, admin auth, error handler
│   └── modules/
│       ├── submissions/       # community submissions
│       ├── content/           # editable page content
│       └── media/             # signed footage URLs
└── test/
    ├── helpers.js             # supertest client + admin headers
    └── integration/           # SQL tests against a real Postgres
```

Inside a module each file has one job:

| File              | Responsibility                                                                      |
| ----------------- | ----------------------------------------------------------------------------------- |
| `*.routes.js`     | URL → middleware → controller wiring                                                |
| `*.controller.js` | Parses the request with the module's schemas, calls the service, sends the response |
| `*.service.js`    | Business rules; throws HTTP errors via the helpers in `lib/errors.js`               |
| `*.repository.js` | SQL (kept next to the code that runs it); returns camelCase rows or `null`          |
| `*.schemas.js`    | Zod schemas named `<module>Params`, `<module>Body`, `<module>ListQuery`             |
| `*.middleware.js` | Module-specific middleware; as thin as a controller, delegating to the service      |
| `*.config.js`     | Module constants (limits, allowed types)                                            |
| `*.test.js`       | Route-level tests: the real app with only the edges mocked                          |

#### Conventions

- **Requests flow one way:** routes → (middleware) → controller → service → repository. Only repositories touch `lib/db.js`, and only services call external clients (`lib/dropbox.js`, `lib/bucket.js`, `lib/recaptcha.js`).
- **Controller and service functions share a name** (`get`, `list`, `create`, `save`, `getUrl`); the module namespace says what they act on, e.g. `submissionsService.get(id)`. Repositories use data-access names: `findById`, `findBySlug`, `list`, `countBy…`, `create`, `upsert`.
- **Layers and clients are imported as namespaces** (`* as submissionsService`, `* as db`, `* as dropbox`); small helpers are named imports (`notFound`, `getClientIp`, schemas, config constants).
- **Errors are thrown, never passed to `next()`.** Express 5 forwards thrown and rejected errors to the error handler. Use the helpers (`badRequest`, `notFound`, ...) rather than `new HttpError`.
- **Every exported function that does I/O is `async`**, and reads come before writes in each file.
- **Messages:** single-clause messages have no trailing period (`Content not found`); multi-sentence ones punctuate every sentence (`Verification failed. Please try again.`).

### Getting Started

```bash
cd backend
npm install
npm run dev
```

The server won't start if any required environment variable is missing. It validates config on boot and prints exactly what's wrong.

### Environment Variables

Create `backend/.env` (see `backend/.env.example`):

```
PORT=3001
NODE_ENV=development

DATABASE_URL=

FRONTEND_URL=http://localhost:5173
ADMIN_URL=
ADMIN_TOKEN=

RECAPTCHA_SECRET_KEY=

DROPBOX_APP_KEY=
DROPBOX_APP_SECRET=
DROPBOX_REFRESH_TOKEN=
DROPBOX_UPLOAD_FOLDER=/dev

BUCKET_ENDPOINT=
BUCKET_REGION=auto
BUCKET_ACCESS_KEY=
BUCKET_SECRET_KEY=
BUCKET_NAME=
BUCKET_FORCE_PATH_STYLE=false
BUCKET_FOOTAGE_KEY=footage.mp4
BUCKET_FOOTAGE_MOBILE_KEY=footage_mobile.mp4
```

| Variable                    | Required                                | Description                                                                                                                                                                                                                                         |
| --------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                      | No, defaults to `3001`                  | Port the Express server listens on.                                                                                                                                                                                                                 |
| `NODE_ENV`                  | No, defaults to `development`           | `development`, `production`, or `test`.                                                                                                                                                                                                             |
| `DATABASE_URL`              | **Yes**                                 | Postgres connection string. Locally, use Railway's `DATABASE_PUBLIC_URL` value for the dev database. The plain `DATABASE_URL` Railway shows is only reachable from inside Railway's network, not from your machine.                                 |
| `DROPBOX_APP_KEY`           | **Yes**                                 | From the Dropbox App Console, under your app's Settings tab.                                                                                                                                                                                        |
| `DROPBOX_APP_SECRET`        | **Yes**                                 | Same location; click "Show" to reveal it.                                                                                                                                                                                                           |
| `DROPBOX_REFRESH_TOKEN`     | **Yes**                                 | Obtained via a one-time OAuth authorization flow. Does not expire under normal use. See team docs for the exact steps if you need to generate a new one.                                                                                            |
| `DROPBOX_UPLOAD_FOLDER`     | No, defaults to `/dev`                  | Folder path in Dropbox where uploaded media is stored.                                                                                                                                                                                              |
| `FRONTEND_URL`              | No, defaults to `http://localhost:5173` | Used for CORS. Must match wherever the frontend is actually running, or browser requests to the API will be blocked.                                                                                                                                |
| `ADMIN_URL`                 | No                                      | Origin of the admin dashboard, also allowed for CORS. Set it to the admin app's deployed URL so the dashboard can call the API. Leave blank if you only run the public site.                                                                        |
| `RECAPTCHA_SECRET_KEY`      | **Yes**                                 | Private reCAPTCHA v3 secret key from the [reCAPTCHA admin console](https://www.google.com/recaptcha/admin) (pairs with the frontend's `VITE_RECAPTCHA_SITE_KEY`). Never exposed to the browser; used server-side only to verify tokens with Google. |
| `ADMIN_TOKEN`               | **Yes**                                 | Shared secret for the admin endpoints (see [Admin authentication](#admin-authentication)). Sent by clients as `Authorization: Bearer <token>`. Must be at least 16 characters. Generate one with `openssl rand -hex 32`.                            |
| `BUCKET_ENDPOINT`           | **Yes**                                 | S3-compatible endpoint URL for the Railway bucket. Use the value as given in Railway's bucket credentials. It already includes the `https://` scheme, don't prepend it again.                                                                       |
| `BUCKET_REGION`             | No, defaults to `auto`                  | Region for the S3 client. Railway buckets use `auto`.                                                                                                                                                                                               |
| `BUCKET_ACCESS_KEY`         | **Yes**                                 | From the Railway bucket's Credentials tab. Pass into this service via a Variable Reference rather than copy-pasting, so it stays in sync if rotated.                                                                                                |
| `BUCKET_SECRET_KEY`         | **Yes**                                 | Same location as above; pass via Variable Reference.                                                                                                                                                                                                |
| `BUCKET_NAME`               | **Yes**                                 | The bucket's name as shown in Railway (display name + hash suffix).                                                                                                                                                                                 |
| `BUCKET_FORCE_PATH_STYLE`   | No, defaults to `false`                 | Set to `true` only if the bucket's Credentials tab in Railway says it uses path-style URLs (buckets created before Railway switched to virtual-hosted style).                                                                                       |
| `BUCKET_FOOTAGE_KEY`        | No, defaults to `footage.mp4`           | Object key in the bucket for the desktop footage video. Change this instead of editing code if the file is renamed.                                                                                                                                 |
| `BUCKET_FOOTAGE_MOBILE_KEY` | No, defaults to `footage_mobile.mp4`    | Object key in the bucket for the mobile footage video. Change this instead of editing code if the file is renamed.                                                                                                                                  |

`FRONTEND_URL` and `ADMIN_URL` control CORS: the browser must send a request whose origin matches one of them, or the API rejects it. In `development`, any `http://localhost:<port>` origin is also allowed, so the public frontend and the admin dashboard can both call the API locally without changing the config.

### Database

Run `db/schema.sql` once against a fresh Postgres database. It isn't run automatically. The easiest way is Railway's Postgres service → Data/query console → paste and execute the file. It creates the `submissions`, `submission_files` and `content` tables and is safe to re-run.

The `content` table can start empty: saving a page from the admin editor creates its row (`main_info` for the info section). Until then, `GET /content/main_info` returns `404`.

### Submission protections

`POST /submissions` runs its checks in this order, cheapest first, so a rejected request never uploads its files to the server:

1. **IP rate limit**: 2 submissions per IP per 7 days. The IP comes from Railway's `X-Real-IP` header, which clients can't spoof the way they can `X-Forwarded-For`. Over the limit returns `429` with a message pointing to `footage@portagetheaterdocumentary.com`.
2. **reCAPTCHA v3**: the token is sent in the `X-Recaptcha-Token` header and verified with Google. Fails if verification fails, the action isn't `submit_form`, or the score is below 0.5.
3. **Uploads**: up to 10 files, 500 MB each, 3 GB total, in the `media` field. Unsupported types are rejected as they arrive. Files are written to the OS temp directory and deleted when the request ends.
4. **Fields**: validated with Zod (`submissions.schemas.js`). Names are trimmed and capped, email must be valid, the message is capped at 100 words, and the optional phone is reduced to digits and must then be exactly 10.

Files are then uploaded to Dropbox (in 8 MB chunks above 8 MB, since Dropbox rejects single uploads over 150 MB) and the submission is saved in one transaction. If either step fails, files already sent to Dropbox are deleted.

Railway closes a request if its body takes longer than 5 minutes to upload, so very large submissions on slow connections will fail. The error message points people to the fallback email.

### API

All endpoints are under `/api/v1`. `GET /health` (outside the prefix) returns `{ "status": "ok" }` for Railway health checks.

| Method | Endpoint           | Auth   | Request                                                                                                 | Response                                               |
| ------ | ------------------ | ------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| POST   | `/submissions`     | Public | multipart: `firstName`, `lastName`, `email`, `phone?`, `message`, `media[]`; header `X-Recaptcha-Token` | `201 { id }`                                           |
| GET    | `/submissions`     | Admin  | query: `limit` (1–100, default 20), `offset` (default 0)                                                | `{ items, total, limit, offset }`, newest first        |
| GET    | `/submissions/:id` | Admin  | `id` must be a UUID                                                                                     | Submission with `files`                                |
| GET    | `/content/:slug`   | Public | slug: lowercase letters, digits, `-`, `_`                                                               | `{ slug, body, updatedAt }`                            |
| PUT    | `/content/:slug`   | Admin  | JSON `{ body }`                                                                                         | Saved `{ slug, body, updatedAt }` (creates if missing) |
| GET    | `/media/:name`     | Public | `footage` or `footage-mobile`                                                                           | `{ url, expiresAt }`                                   |

A submission looks like `{ id, firstName, lastName, email, phone, message, createdAt, files: [{ originalFilename, generatedFilename, mimeType, sizeBytes }] }`.

`/media/:name` returns a presigned bucket URL to use directly as the `<video>` source. The browser streams from the bucket with native Range requests, so seeking works and video traffic never goes through the API (bucket egress is free on Railway, service egress isn't). Each URL lives 6 hours and is reused until it has less than an hour left, which keeps it stable enough for the browser to cache the video.

**Errors** always have the shape `{ "error": "Human-readable message", "details"?: {...} }`. Validation errors set `error` to the first problem and `details` to per-field messages, e.g. `{ "error": "Must be a valid email address", "details": { "email": ["Must be a valid email address"] } }`. Unexpected failures return a generic `500` and are logged server-side.

### Admin authentication

Endpoints marked **Admin** require an `Authorization: Bearer <token>` header matching `ADMIN_TOKEN`. There is no user database; it's a single shared secret checked by `middleware/requireAdmin.js` with a constant-time comparison. Requests without a valid token get `401 Unauthorized`.

Generate a strong token locally:

```bash
openssl rand -hex 32
```

Set the result as `ADMIN_TOKEN` in your local `.env` and in the deployed environment.

### Testing

- **Unit and route tests** (`npm test`) run the real Express app through Supertest with only the edges mocked (repositories, Dropbox, reCAPTCHA, bucket). They need no services or `.env`; `vitest.config.js` supplies dummy values.
- **SQL integration tests** (`npm run test:integration`) run every repository query against a real Postgres. They're skipped unless `TEST_DATABASE_URL` is set, and they **wipe the database**, so only point them at a throwaway one:

```bash
docker run --rm -d --name pt-test-db -p 55432:5432 -e POSTGRES_PASSWORD=pt postgres:17-alpine
TEST_DATABASE_URL=postgres://postgres:pt@localhost:55432/postgres npm run test:integration
```

### Scripts

- `npm run dev`: start the dev server (restarts on file changes)
- `npm run start`: start without auto-restart
- `npm run lint`: run ESLint
- `npm test`: run unit and route tests
- `npm run test:watch`: run tests in watch mode
- `npm run test:integration`: run SQL tests (needs `TEST_DATABASE_URL`)
- `npm run audit`: check for known dependency vulnerabilities
