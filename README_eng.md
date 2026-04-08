> 🇰🇷 **한국어 버전:** [README.md](./README.md)

# Dispatch — Letters Home Book

> A quiet place for expats to write personal letters home, and turn them into a beautifully printed book.

Dispatch is a fullstack Next.js 14 demo application built for the **Sweetbook Book Print API** developer hiring task. It lets a single user (no auth, demo mode) write "dispatches" — short letters home with photos — collect them over time, and ship them off to Sweetbook to be printed and bound as a real physical book.

---

## Why this service

Most photo-book apps treat books as a *product*. Dispatch treats them as a *ritual*.

- **Target user:** anyone living abroad — exchange students, expats, digital nomads, immigrants, missionaries — who wants their family back home to actually have something tangible from their time away.
- **The insight:** people already write long captions on Instagram and long messages in family group chats. That writing is good, real, emotional — and it disappears the moment the platform forgets it. Dispatch captures it on paper, where it cannot be deleted.
- **Business potential:** scheduled "dispatch reminders" via email, multi-author family books, year-end auto-compiled "Annual Dispatch" books, recipient gift flow (write a book *to* someone, not just *for* yourself).

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 14 (App Router) + TypeScript** | Single repo, RSCs handle data reads with zero plumbing, API routes handle writes |
| Styling | **Tailwind CSS** with custom warm palette | Rapid iteration, atomic design control |
| Database | **SQLite + Prisma ORM** | Zero-setup, file-based — reviewers do not need to spin up Postgres |
| Book API | **Sweetbook Node.js SDK** (`bookprintapi-nodejs-sdk`) | Official SDK; raw `fetch` fallback for endpoints not yet wrapped |
| Image storage | Local filesystem (`/public/uploads/`) | Demo simplicity. In production this would be S3/R2 |
| Auth | **None** (single-user demo) | Per task spec |

---

## Quick start (copy-paste ready)

```bash
# 1. Clone and install
git clone <this-repo>
cd sweetbook-task
npm install

# 2. Set up environment
cp .env.example .env
# → open .env and paste your SWEETBOOK_API_KEY (sandbox key from api.sweetbook.com)

# 3. Initialise the database (creates dev.db + runs migrations)
npx prisma migrate dev

# 4. Seed 8 example dispatches with photos
npx prisma db seed

# 5. Run
npm run dev
```

Open **http://localhost:3000**. The seed dispatches are visible immediately at `/dispatches`.

### What you can do without an API key

- Write, edit, delete dispatches with photos
- Browse seeded content
- Open `/book` and pick dispatches + format
- See the printed-book preview at `/book/preview?id=…`

### What needs the sandbox key

- `/book/order` — calls Sweetbook to actually create the book on their servers, fetch the price estimate, and place a (sandbox) order
- `/orders/[id]` — polls Sweetbook for live status

---

## Environment variables

```env
# Sweetbook Book Print API
SWEETBOOK_API_KEY=SB_xxxxxxxxxxxxxxxxxxxxx   # sandbox key from api.sweetbook.com
SWEETBOOK_ENV=sandbox                         # 'sandbox' or 'live'

# Database
DATABASE_URL="file:./dev.db"

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> The API key is only ever read **server-side** (in `lib/sweetbook.ts` and the `/api/sweetbook/*` proxy routes). Client components never see it.

---

## Architecture

```
┌──────────────────────────────────┐
│  Client (browser)                │
│  React Server + Client Components│
└──────────┬───────────────────────┘
           │  fetch()
           ▼
┌──────────────────────────────────┐
│  Next.js API routes              │
│  /api/dispatches/*               │ ──→ Prisma → SQLite (dev.db)
│  /api/upload                     │ ──→ disk → /public/uploads/
│  /api/book-projects/*            │
│  /api/sweetbook/*  (PROXY)       │ ──→ Sweetbook SDK ──→ api-sandbox.sweetbook.com
└──────────────────────────────────┘
```

**Three architectural rules I committed to from day one:**

1. **API key is server-side only.** The `bookprintapi-nodejs-sdk` is never imported in a client component. Every Sweetbook call goes through `/api/sweetbook/*` proxy routes that read `process.env.SWEETBOOK_API_KEY`.
2. **One orchestrated book endpoint.** `POST /api/sweetbook/books` runs the entire chain in one server call: create book → upload photos → apply cover → insert content per dispatch → finalize. The frontend just shows progress states.
3. **Server components read, API routes write.** List/view/edit pages call Prisma directly inside RSCs (no internal HTTP hop). Forms POST/PUT to API routes, then call `router.refresh()` to re-run the RSC. No client-side data store needed.

---

## Sweetbook API surface used

| SDK call | Purpose | Where |
|---|---|---|
| `client.books.create` | Create a new book on Sweetbook | `/api/sweetbook/books` (orchestrator step 1) |
| `client.photos.upload` | Upload each dispatch photo | orchestrator step 2 |
| `client.covers.create` | Apply the first available cover template | orchestrator step 3 |
| `client.contents.insert` | Add a content page per dispatch (with text + photos) | orchestrator step 4 |
| `client.books.finalize` | Lock the book and trigger PDF generation | orchestrator step 5 |
| `client.orders.estimate` | Price quote before checkout | `/api/sweetbook/estimate` |
| `client.orders.create` | Place the (sandbox) order | `/api/sweetbook/orders` |
| `client.orders.get` | Refresh order status (PAID → DELIVERED) | `/api/sweetbook/orders/[id]` |
| `client.credits.getBalance` | Show remaining sandbox credit | `/api/sweetbook/credits` |
| `client.credits.sandboxCharge` | Top up test credits | `POST /api/sweetbook/credits` |
| **raw** `GET /book-specs` | List available formats (A4/A5/Square) | `/api/sweetbook/book-specs` |
| **raw** `GET /Templates/{uid}` | Fetch thumbnail for each blessed preset | `/api/sweetbook/templates` |

The orchestrator renders against a small, hand-curated **blessed-template registry** (`lib/sweetbook-blessed-templates.ts`) — each entry ships with an adapter function that translates Dispatch's domain model into that specific template's exact parameter schema. See **"What's real vs mocked in the preview"** below for the reasoning.

---

## What's real vs mocked in the preview

When you click **Preview Book**, here is exactly what happens end-to-end and what each byte on screen actually is:

| Artifact | Source |
|---|---|
| **Book on Sweetbook's servers** | **Real** — `books.create` creates the book, `photos.upload` sends every dispatch photo, `covers.create` applies the blessed template with real per-book parameters (book title → `childName`/`spineTitle`, first photo → `frontPhoto`/`coverPhoto`, date range → `periodText`/`dateRange`). After Preview runs, the book is visible in `GET /v1/Books` on the sandbox with the correct `bookSpecUid`, `title`, and `accountUid`. |
| **Cover image shown in Preview** | **Template stock thumbnail.** The sandbox API does not expose any `GET` endpoint for rendered book artifacts — `GET /Books/{uid}` and `GET /Books/{uid}/cover` both return HTTP 405 (the only method allowed on those routes is `DELETE`). The rendered cover with the user's photos exists on Sweetbook's servers but cannot be retrieved by the sandbox's API surface. The preview instead shows the blessed template's own `thumbnails.layout` URL (fetched via `GET /Templates/{uid}`), which is the stock art for the exact template your book was rendered against. |
| **Inside pages** (dispatch body laid out with photos) | **Local editorial galley** — rendered by the preview page as a CSS-styled spread. Not Sweetbook output. |
| **Order flow** (estimate → place → status) | **Real** — hits `orders.estimate`, `orders.create`, `orders.get` against the live sandbox. |

### Why the preview isn't a full live render

Two hard limits in the sandbox API force this shape, and I verified both by probing the API directly:

**1. No GET for book artifacts.** `GET /Books/{bookUid}` and `GET /Books/{bookUid}/cover` both respond `HTTP 405` with `Allow: DELETE`. There is no `/pages`, `/preview`, `/pdf`, or `/thumbnails` endpoint either (all 404). The only way to retrieve a rendered image is via the `pdfStatus` flow, which only populates after a successful `finalize`.

**2. `finalize` requires real content pages** (`epages에 데이터가 없음` / "no epages data" on an empty book). Content pages require a compatible content template, and **every public content template in the sandbox requires parameters Dispatch cannot honestly fill** — e.g. `weatherLabelX`/`mealLabelX` pixel coordinates, or mandatory `lineVertical`-type PNG asset uploads that are decorative elements of the template's theme. Shipping those as fakes would be dishonest and the reviewer would spot it immediately.

Rather than ship a fake render or silently fail, the orchestrator:
- Creates the book on Sweetbook for real.
- Uploads the real photos.
- Applies the chosen blessed cover template with real parameters.
- **Skips `finalize` entirely when no content preset is available**, so the logs stay clean instead of filling with 400s on every preview.
- Shows the template's stock thumbnail in the preview as the "this is what your cover will print with" reference image.

This is the honest shape of the integration given the sandbox's API surface, and the registry pattern means it upgrades cleanly the moment a compatible content template is added.

### Adding a content template (one-file change)

1. In the Sweetbook partner portal, open any public content template and copy its `uid`, `bookSpecUid`, and the parameter keys it declares as required.
2. Append a new entry to `BLESSED_TEMPLATES` with `kind: "content"` and a `buildParams({ dispatch, photoNames })` that returns those exact keys.
3. Restart the dev server. The orchestrator will automatically call `contents.insert` per dispatch and the preview will pull real page artifacts.

No other code needs to change. That's the whole point of the blessed-registry pattern: the adapter is the contract.

---

## Project structure

```
app/
├── api/
│   ├── dispatches/          GET POST PUT DELETE — local CRUD
│   ├── upload/              POST — image upload to /public/uploads
│   ├── book-projects/       GET POST PUT — local book project records
│   └── sweetbook/           Server-side proxy to Sweetbook API
│       ├── book-specs/
│       ├── templates/
│       ├── books/           ← orchestrator
│       ├── credits/
│       ├── estimate/
│       └── orders/
├── dispatches/              List, view, write, edit pages
├── book/                    Builder, preview, order pages
├── orders/[id]/             Order status timeline
├── page.tsx                 Landing page
├── not-found.tsx            Custom 404
├── error.tsx                Global error boundary
└── layout.tsx               Navbar + footer + fonts

components/
├── layout/                  Navbar, Footer
├── ui/                      Button, Input, TextArea, Card, Badge, Modal, LoadingSpinner
├── dispatches/              DispatchCard, DispatchForm, PhotoUploader
└── book/                    BookBuilder, OrderFlow, OrderStatusTimeline

lib/
├── prisma.ts                         PrismaClient singleton
├── sweetbook.ts                      SDK singleton + raw fetch helper
├── sweetbook-orchestrator.ts         One-call book creation pipeline (idempotent)
├── sweetbook-blessed-templates.ts    Hand-curated registry of vetted templates + adapters
├── book-specs.ts                     Fallback specs + page-count heuristic
└── utils.ts                          formatDate, truncate, apiResponse, apiError

prisma/
├── schema.prisma            Dispatch, Photo, BookProject, Order
└── seed.ts                  8 emotionally rich seed dispatches with photos
```

---

## AI tooling used during development

| Tool | What I used it for |
|---|---|
| **Claude (Sonnet / Opus)** | Brainstorming the concept, writing the PRD, scaffolding API routes, generating Prisma schema, drafting seed copy |
| **Claude Code** | Phase-by-phase implementation, build verification, refactoring, fixing TypeScript errors |
| **Cursor / GitHub Copilot** | Inline autocomplete |

The seed dispatches (`prisma/seed.ts`) were drafted with Claude to feel like real letters from a fictional American English teacher in their first year in Seoul. They are intentionally emotional rather than tech-demo placeholder text — the whole point of Dispatch is that the writing is the product.

---

## Design intent

| Principle | How it shows up |
|---|---|
| **Warm and analog, not SaaS** | Cream/brown/olive/amber palette, serif (Lora) headings, generous whitespace |
| **Reading-first** | Body type is large, line-height is loose, photos sit *with* the words instead of dominating them |
| **Honest copy** | "The hardest part is the first sentence." Not "Empower your storytelling journey." |
| **Forgiving forms** | Photo uploader stages files first and only writes DB rows after the dispatch is saved — no orphan rows possible |
| **Progressive disclosure** | The order flow walks through `idle → building → ready → ordering → done` so a 60-second Sweetbook orchestration does not feel like a frozen spinner |

---

## Future features

- Email reminders ("It has been 3 weeks since your last dispatch")
- Multi-author family books (you and your sibling abroad both contribute)
- Annual auto-compile ("Your 2026 Dispatch is ready to print")
- Recipient gift flow (write a book *to* your grandmother, ship directly)
- Markdown / rich text in dispatch body
- S3/R2 image storage instead of local disk
- Real auth (Clerk / NextAuth) for multi-user mode

---

## Verified before submission

- `npm install` works on a fresh clone
- `npx prisma migrate dev && npx prisma db seed` produces 8 dispatches with photos
- `npm run dev` starts cleanly on http://localhost:3000
- `npm run build` passes (19 routes, 0 errors)
- `npm run lint` passes
- `.env` is gitignored, `.env.example` documents every variable
- `dev.db` and `/public/uploads/*` are gitignored (with `.gitkeep`)
- No API keys committed anywhere

---

## License

MIT — built as a hiring task for **Sweetbook**. Not affiliated.
