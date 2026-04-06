# Dispatch — Letters Home Book

## Project Overview

A fullstack web app (Next.js 14) that lets expats write personal "dispatches" (letters home) and turn them into printed books via the Sweetbook Book Print API. See `PRD.md` for full product spec.

## Tech Stack

- **Framework:** Next.js 14 (App Router) — TypeScript
- **Styling:** Tailwind CSS
- **Database:** SQLite via Prisma ORM
- **Book API:** Sweetbook Node.js SDK (`bookprintapi-nodejs-sdk`)
- **Image storage:** Local filesystem (`/public/uploads/`)
- **Auth:** None (single-user demo)

## Key Commands

```bash
npm install                    # Install dependencies
npx prisma migrate dev         # Create/migrate database
npx prisma db seed             # Seed with dummy data
npm run dev                    # Start dev server (http://localhost:3000)
npm run build                  # Production build
npm run lint                   # Lint check
```

## Project Structure

```
app/                    → Next.js App Router (pages + API routes)
  api/                  → Backend API routes
    dispatches/         → CRUD for dispatches
    upload/             → Photo upload
    sweetbook/          → Proxy routes to Sweetbook API (keeps API key server-side)
  dispatches/           → Frontend dispatch pages
  book/                 → Book creation + preview + order pages
  orders/               → Order tracking pages
components/             → React components (layout/, dispatches/, book/, ui/)
lib/                    → Shared utilities (prisma.ts, sweetbook.ts, utils.ts)
prisma/                 → Schema + seed + migrations
public/                 → Static assets + uploads + seed images
```

## Architecture Rules

- **API key is server-side only.** All Sweetbook API calls go through `/api/sweetbook/*` proxy routes. Never import the SDK or expose the key in client components.
- **Single orchestrated book creation.** `POST /api/sweetbook/books` handles the entire flow: create book → upload photos → apply cover → add content pages → finalize. Frontend makes one call.
- **SQLite file DB.** No database server needed. Prisma handles migrations. The `dev.db` file is gitignored.
- **Dummy data is mandatory.** The Prisma seed must populate 8 realistic dispatches with photos so the app works immediately after clone.

## Sweetbook API

- **Sandbox base URL:** `https://api-sandbox.sweetbook.com/v1`
- **Auth:** `Authorization: Bearer <SWEETBOOK_API_KEY>`
- **Required APIs:** Books API + Orders API (mandatory per task requirements)
- **SDK docs:** See `PRD.md` Section 15 for full SDK method reference
- **Full endpoint reference:** See `PRD.md` Section 4

### Book Creation Flow
```
GET /book-specs → POST /books → POST /books/{id}/photos → POST /books/{id}/cover → POST /books/{id}/contents (per dispatch) → POST /books/{id}/finalization → POST /orders/estimate → POST /orders
```

## Code Conventions

- Use TypeScript strict mode
- Use `async/await` — no raw Promises or callbacks
- Use Prisma for all DB operations — no raw SQL
- API routes return `{ success: boolean, data?: any, error?: string }`
- Use `next/navigation` for routing (App Router)
- Components use named exports
- File naming: `kebab-case` for files, `PascalCase` for components
- Keep components small — extract when >150 lines

## Design Direction

- Warm, personal, analog feel — NOT a tech SaaS look
- Color palette: cream/ivory bg, dark brown text, olive/sage accents, warm amber highlights
- Serif font for headings (literary), clean sans-serif for body
- Generous whitespace — should feel like reading a letter
- Emotional, genuine copy — not corporate

## Environment Variables

```
SWEETBOOK_API_KEY=       # Sandbox API key from api.sweetbook.com
SWEETBOOK_ENV=sandbox    # sandbox or live
DATABASE_URL=file:./dev.db
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Important Constraints

- Never commit API keys or `.env` to git
- Images: JPG, PNG, WebP, HEIC. Max 50MB/file. Max 200 files/book.
- Book pages must be within spec's min-max range in 2-page increments
- Sandbox orders stop at PAID status (no real printing)
- README must allow copy-paste setup — reviewer runs it with zero friction

## Task Tracking (CRITICAL)

**All development work MUST follow `TASKS.md`.**

Before starting any work:
1. Read `TASKS.md` to understand current progress
2. Identify the next incomplete task
3. Work on it
4. **Immediately mark the task as completed** by changing `- [ ]` to `- [x]` in `TASKS.md`
5. Update the Phase status in the Progress Summary table when all tasks in a phase are done

**Never skip a phase.** Complete phases sequentially (1 → 2 → 3 → 4 → 5 → 6).
**Never forget to update `TASKS.md`.** Every completed task must be checked off before moving to the next.

## Build Priority

1. Project setup + DB schema + seed data
2. Dispatches CRUD (list, create, view, edit, delete) + photo upload
3. Sweetbook integration (book creation + order flow)
4. Book preview + order tracking UI
5. Landing page + polish
6. README + .env.example
