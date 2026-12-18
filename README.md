# Portage Theater Documentary

A documentary project website featuring the Portage Theater's story, with a public form for community submissions and an internal admin dashboard for reviewing them and editing page content.

## Repository Structure

- `frontend/`: public React website (Vite)
- `admin/`: internal React dashboard (Vite)
- `backend/`: Express API shared by both

Each folder is its own npm package with its own `package.json`, dependencies and scripts. There is no root package; run commands from inside the folder you're working on.

The two React apps share the same structure and conventions (see [Frontend](#frontend)), so moving between them feels the same.

## Local Development

Run the backend first, then whichever app you're working on, each in its own terminal:

```bash
cd backend && npm install && npm run dev    # http://localhost:3001
cd frontend && npm install && npm run dev   # http://localhost:5173
cd admin && npm install && npm run dev      # next free port, e.g. http://localhost:5174
```

Each package needs a `.env` copied from its `.env.example` (details in each section below). Point both apps' `VITE_API_URL` at the backend. With `NODE_ENV=development` the backend accepts requests from any `http://localhost:<port>`, so both apps work locally without extra CORS setup.

## Formatting

Prettier is configured once at the repository root (`.prettierrc`: no semicolons, single quotes) and applies to all three packages. The frontend and admin have `npm run format` and `npm run format:check`; for the backend, or everything at once, run `npx prettier --write .` from the root.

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

| Variable                  | Required | Description                                                                                                                                                                                                                                            |
| ------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_API_URL`            | **Yes**  | Base URL of the backend API, e.g. `http://localhost:3001`. Must be prefixed with `VITE_` for Vite to expose it to the browser bundle. Update this per environment (dev/prod) when deployed.                                                            |
| `VITE_RECAPTCHA_SITE_KEY` | **Yes**  | Public reCAPTCHA v3 site key from the [reCAPTCHA admin console](https://www.google.com/recaptcha/admin). The domain the app runs on (including `localhost` for local dev) must be added to that key's allowed domains list, or verification will fail. |

reCAPTCHA v3 runs invisibly; there's no checkbox widget. A token is generated fresh at submit time and sent to the backend in the `X-Recaptcha-Token` header, which verifies it with Google and decides whether to accept the submission based on the returned score.

### Pages and Features

**Home (`/`)** layers the theater exterior over a scroll-linked info screen.

- **Exterior:** a photo of the theater (a portrait photo on screens up to 1024px wide) with the title and three marquee buttons drawn on it. **Donate now** opens the GoFundMe page in a new tab, **Contact us** opens the contact form, and **View our progress** goes to the interior page.
- **Scroll transition:** Lenis provides smooth scrolling and snaps to the nearest full screen when the visitor stops. Motion drives a cinematic focus-pull: the exterior zooms in, blurs and darkens while the info screen fades in over it.
- **Info screen:** admin-authored rich text fetched at runtime from `GET /api/v1/content/main_info` and sanitized with DOMPurify before rendering, so it can be edited from the admin dashboard without a redeploy. A footer with partner logos, the brand mark, social links and a copyright line rises in with it.

**Contact form:** a dialog for community submissions: first and last name, email, optional phone, a message (up to 100 words) and optional attachments (up to 10 images, videos, MP3s or PDFs; 500 MB each, 3 GB total). The limits mirror the backend's and are checked before upload, with files that break them skipped and explained. Submissions are sent as multipart form data to `POST /api/v1/submissions`; server errors are shown in the form. Escape, the close button or a click outside closes it, and its contents survive closing. The reCAPTCHA badge is only visible while the form is open, and the form shows Google's required disclosure text.

**Interior (`/interior`):** the documentary footage. On desktop it plays on the cinema screen of a photo of the auditorium; on mobile it fills the screen. The video URL comes from `GET /api/v1/media/footage` (or `footage-mobile`) after the page has loaded, and the browser streams it straight from the bucket. It plays with sound by default; since browsers block autoplay with sound, playback falls back to the first interaction. A mute toggle sits in the video's corner and a back button returns home.

Unknown paths show the home page. The host must serve `index.html` for every path (single-page app fallback) so `/interior` works when loaded directly.

### Project Structure

Code is grouped by page and component. Each component folder holds its JSX, CSS, hooks and tests, so everything about one piece of UI lives in one place.

```
frontend/
├── index.html                 # HTML shell, loads the display font
├── public/images/             # backgrounds/, buttons/<name>/{default,hover,pressed}.svg, logos/
├── design-assets/             # full-size source images, not shipped
└── src/
    ├── main.jsx               # mounts <App> inside the reCAPTCHA provider
    ├── app/
    │   ├── App.jsx            # picks the page for the current path
    │   ├── router.js          # usePathname() + navigate(), on the History API
    │   ├── routes.js          # ROUTES: every path in one place
    │   └── useSmoothScroll.js # Lenis smooth scrolling + snap to whole screens
    ├── pages/
    │   ├── Home/              # Home (scroll transition), Exterior, Info, exteriorLayout.js
    │   └── Interior/          # Interior (footage on the theater screen), interiorLayout.js
    ├── components/
    │   ├── Stage/             # Stage + StageItem: content locked to spots on a photo
    │   ├── SceneButton/       # a button drawn as artwork on a Stage
    │   ├── RoundButton/       # small circular button over images and video
    │   ├── Footage/           # the documentary video with a mute toggle
    │   ├── ContactForm/       # dialog, useContactForm state hook, formRules limits
    │   └── Footer/
    ├── hooks/                 # useMediaQuery/useIsMobile, useFetched, useRiseIn
    ├── lib/                   # api.js (backend calls), richText, format, classNames
    ├── config/                # breakpoints, motion timings, external links
    ├── styles/                # tokens.css (colors, fonts), global.css (reset)
    └── test/                  # Vitest setup and helpers
```

#### Adding a page

1. Create `src/pages/<Name>/<Name>.jsx` (plus `<Name>.css`), wrapping each full-screen section in `<section className="page">`.
2. Add its path to `ROUTES` in `src/app/routes.js`.
3. Register it in `PAGES` in `src/app/App.jsx`. Set `snapToScreens: true` only if the page is made of full-screen sections; leave it `false` for pages with free-flowing content.
4. Navigate to it with `navigate(ROUTES.<name>)` from `src/app/router.js`.

#### Placing things on a photo

The exterior and interior pages put buttons, the title and the video at exact spots on a photo, whatever the screen size. `<Stage background={...}>` renders the photo inside a box with the photo's aspect ratio; each `<StageItem box={{ x, y, width, height }}>` is given in the photo's own pixels and CSS converts it to percentages of the stage, so it stays locked to the same spot as the photo scales. Positions live in each page's `*Layout.js` file, separate from the JSX. How the stage fits the screen (fill the height on desktop, the width on smaller screens) is defined once in `Stage.css`.

#### Conventions

- **One component per file, default-exported, in a folder named after it** alongside its CSS (`Footer/Footer.jsx`, `Footer/Footer.css`). Hooks, helpers and config are named exports.
- **CSS classes are prefixed with their component's name** (`.contact-form-title`, `.footer-brand`), so styles never leak between components.
- **Colors and fonts come from `styles/tokens.css`.** Translucent variants are derived with `color-mix()` rather than new raw values.
- **Breakpoints:** the mobile layout applies up to 1024px (`config/breakpoints.js`). JavaScript reads it with `useIsMobile()`; CSS repeats the number in media queries.
- **Backend calls go through `lib/api.js`**, which throws an `ApiError` whose `serverMessage` is safe to show to visitors. Components load data with `useFetched(fetcher, arg)`, which returns `{ data, error }` (both `null` while loading).
- **Tests sit next to the code they test** (`*.test.js(x)`). `mockScreenWidth()` from `src/test` switches between desktop and mobile.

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

The dashboard is gated by the backend's shared admin token (see [Admin authentication](#admin-authentication)). It prompts for the token, checks it with `GET /api/v1/submissions?limit=1`, and on success stores it in `sessionStorage`, so it survives reloads but is forgotten when the tab closes. Any request that returns `401` discards the token and returns to the prompt.

### Layout

- **Submissions (left, larger):** 6 submissions per page, newest first, loaded one page at a time from `GET /api/v1/submissions` (`limit`/`offset`). The total comes from the same response. Pagination shows previous/next and at most 5 page numbers, with ellipses for the rest. Each card shows the submitter's name, email (a `mailto:` link), phone when provided, the full message, and the original filenames of any attachments. Downloading attachments isn't wired up yet; the files are in Dropbox.
- **Edit content (right):** loads the `main_info` content into a TipTap rich-text editor with bold, italic, underline, font size, font family and text color controls. Size, font and color apply to the selection, or to the whole text when nothing is selected. **Save** sends the editor's HTML to `PUT /api/v1/content/main_info` and is disabled until something changes; **Reset** discards unsaved changes by reloading the published version. If nothing has been published yet the editor starts empty, and saving creates the content.

Below 900px wide the two panels stack.

### Project Structure

The admin follows the same conventions as the [frontend](#conventions): one default-exported component per folder with its CSS and tests, class names prefixed with the component's name, colors and fonts from `styles/tokens.css`, and backend calls only through `lib/api.js`.

```
admin/
├── index.html                   # HTML shell, loads the display font
└── src/
    ├── main.jsx                 # mounts <App>
    ├── app/
    │   ├── App.jsx              # login gate, then the two-panel dashboard
    │   └── useSessionToken.js   # the admin token in sessionStorage
    ├── components/
    │   ├── Login/
    │   ├── Panel/               # Panel (titled dashboard column) + PanelMessage
    │   ├── SubmissionsPanel/    # SubmissionsPanel + SubmissionCard
    │   ├── ContentPanel/        # ContentPanel, EditorToolbar, ToolbarMenu, ColorPicker, editorOptions.js
    │   ├── Pagination/          # Pagination + pageWindow()
    │   └── ToolButton/          # compact outlined button (toolbar, pagination)
    ├── hooks/useFetched.js      # same hook as the frontend's
    ├── lib/                     # api.js, classNames
    ├── styles/                  # tokens.css, global.css
    └── test/                    # Vitest setup, mockFetch() and fixtures
```

`lib/api.js` exports `checkToken(token)` for the login screen and `createAdminApi(token, { onUnauthorized })`, which returns the admin calls (`listSubmissions`, `getContent`, `saveContent`) already carrying the token. `App` creates it once per token, with `onUnauthorized` signing out, so no component has to handle `401`s itself. To add an admin feature, add a method to `createAdminApi`, then a component that receives `api` as a prop.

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

`FRONTEND_URL` and `ADMIN_URL` control CORS: the browser must send a request whose origin matches one of them, or the API rejects it. Each is expanded to its `http`/`https` and `www`/non-`www` variants, so `example.com` also allows `https://www.example.com`. In `development`, any `http://localhost:<port>` origin is also allowed, so the public frontend and the admin dashboard can both call the API locally without changing the config.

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
| GET    | `/submissions`     | Admin  | query: `limit` (1 to 100, default 20), `offset` (default 0)                                             | `{ items, total, limit, offset }`, newest first        |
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
