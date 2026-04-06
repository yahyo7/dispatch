# PRD: Dispatch — Letters Home Book

## 1. Product Overview

**Dispatch** is a web application that lets expats, travelers, and anyone living abroad write regular "dispatches" (personal letters home) and turn them into a beautifully printed physical book using the Sweetbook Book Print API.

**One-liner:** Write your life abroad. Print it as a book.

**Target users:** Expats in Korea (or anywhere), exchange students, English teachers abroad, corporate assignees, long-term travelers.

---

## 2. Core User Flow

```
Landing Page → Start Writing → Build Library of Dispatches → Select Letters for Book → Preview Book → Order Print
```

### Detailed Flow

1. User lands on the homepage — sees emotional pitch + CTA "Start Writing"
2. User writes dispatches over time (title, location, date, body text, optional photos)
3. User views their dispatch library — chronological list of all letters
4. User clicks "Create Book" — selects which dispatches to include
5. App shows a book preview (cover + ordered chapters)
6. User enters shipping address → sees price estimate
7. User confirms → order placed via Book Print API
8. User tracks order status until delivery

---

## 3. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) — fullstack |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | SQLite via Prisma ORM |
| Book API | Sweetbook Node.js SDK (`bookprintapi-nodejs-sdk`) |
| Image upload | Local file storage (`/public/uploads/`) |
| Auth | None (single-user demo) |

### Why This Stack

- **One repo, one command** (`npm run dev`) — meets the "reviewer can run it immediately" requirement
- **SQLite** — no database server needed, just a file on disk
- **Prisma** — type-safe queries, easy seeding, auto-migration
- **No auth** — keeps scope tight for a 2-day build, focuses evaluation on API integration and product thinking

---

## 4. Sweetbook Book Print API Integration

### Base URL

```
Sandbox: https://api-sandbox.sweetbook.com/v1
```

### Authentication

```
Authorization: Bearer <SWEETBOOK_API_KEY>
```

Key stored in `.env`, never committed. `.env.example` included in repo.

### API Endpoints Used

| API | Method | Endpoint | Purpose |
|---|---|---|---|
| BookSpecs | `GET` | `/v1/book-specs` | List available book formats (size, page limits, pricing) |
| Templates | `GET` | `/v1/templates` | Get available cover + content templates |
| Books | `POST` | `/v1/books` | Create a new book |
| Photos | `POST` | `/v1/books/{bookUid}/photos` | Upload dispatch photos to the book |
| Cover | `POST` | `/v1/books/{bookUid}/cover` | Apply cover template with title + image |
| Contents | `POST` | `/v1/books/{bookUid}/contents` | Add each dispatch as content pages |
| Finalize | `POST` | `/v1/books/{bookUid}/finalization` | Lock book for printing |
| Estimate | `POST` | `/v1/orders/estimate` | Get price before ordering |
| Orders | `POST` | `/v1/orders` | Place print order |
| Orders | `GET` | `/v1/orders/{orderUid}` | Track order status |
| Credits | `GET` | `/v1/credits` | Check sandbox credit balance |
| Credits | `POST` | `/v1/credits/sandbox/charge` | Top up sandbox test credits |

### Book Creation Flow (Backend)

```
1. GET /book-specs → pick a format (e.g. PHOTOBOOK_A5_SC — softcover A5)
2. GET /templates?bookSpecUid=...&templateKind=cover → pick cover template
3. GET /templates?bookSpecUid=...&templateKind=content → pick content template
4. POST /books { title, bookSpecUid } → get bookUid
5. POST /books/{bookUid}/photos → upload each dispatch photo
6. POST /books/{bookUid}/cover { templateUid, parameters, images } → apply cover
7. For each dispatch:
   POST /books/{bookUid}/contents { templateUid, parameters, images } → add pages
8. POST /books/{bookUid}/finalization → lock the book
9. POST /orders/estimate { items: [{ bookUid, quantity: 1 }] } → show price
10. POST /orders { items, shipping } → place order
```

### Available Book Specs

| UID | Size | Cover | Pages |
|---|---|---|---|
| `PHOTOBOOK_A4_SC` | 210×297mm (A4) | Softcover | 24–130 |
| `PHOTOBOOK_A5_SC` | 148×210mm (A5) | Softcover | 50–200 |
| `SQUAREBOOK_HC` | 243×248mm | Hardcover | 24–130 |

**Recommended for Dispatch:** `PHOTOBOOK_A5_SC` — compact, book-like feel, supports more pages.

### Template System

- Templates have `parameters.definitions` — these define variables (text fields, image slots)
- Text parameters: bound with `$$variableName$$` syntax
- Image parameters: uploaded as multipart form fields matching the variable name
- `breakBefore` query param controls pagination: `page` (new page per dispatch)

### Important Constraints

- Images: JPG, PNG, WebP, HEIC. Max 50MB per file. Max 200 files per book.
- Pages must be within spec's `pageMin`–`pageMax` range, in `pageIncrement` steps (2 pages)
- Credits auto-deduct on order creation. Insufficient balance → `402`
- Sandbox orders stop at `PAID` status (no real printing)

---

## 5. Database Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Dispatch {
  id          String   @id @default(cuid())
  title       String                          // Letter title
  body        String                          // Letter content (markdown/plain text)
  location    String                          // Where the writer is (e.g. "Itaewon, Seoul")
  photos      Photo[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Photo {
  id          String   @id @default(cuid())
  fileName    String                          // Original filename
  filePath    String                          // Path on disk (/public/uploads/...)
  dispatchId  String
  dispatch    Dispatch @relation(fields: [dispatchId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
}

model BookProject {
  id              String   @id @default(cuid())
  title           String                      // Book title (e.g. "Letters from Seoul")
  bookSpecUid     String                      // Sweetbook book spec ID
  sweetbookBookUid String?                    // Returned by POST /books
  status          String   @default("draft")  // draft | finalized | ordered
  dispatchIds     String                      // JSON array of selected dispatch IDs
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Order {
  id              String   @id @default(cuid())
  bookProjectId   String
  sweetbookOrderUid String                    // Returned by POST /orders
  status          String   @default("PAID")   // PAID → PDF_READY → CONFIRMED → ...
  recipientName   String
  recipientPhone  String
  postalCode      String
  address1        String
  address2        String?
  totalPrice      Int?                        // In KRW
  createdAt       DateTime @default(now())
}
```

---

## 6. Project Structure

```
dispatch/
├── app/
│   ├── layout.tsx                  # Root layout (Tailwind, fonts, nav)
│   ├── page.tsx                    # Landing page
│   │
│   ├── dispatches/
│   │   ├── page.tsx                # List all dispatches
│   │   ├── new/
│   │   │   └── page.tsx            # Write a new dispatch
│   │   └── [id]/
│   │       ├── page.tsx            # View a dispatch
│   │       └── edit/
│   │           └── page.tsx        # Edit a dispatch
│   │
│   ├── book/
│   │   ├── page.tsx                # Create book: select dispatches, pick format
│   │   ├── preview/
│   │   │   └── page.tsx            # Preview book layout before ordering
│   │   └── order/
│   │       └── page.tsx            # Shipping form + price estimate + confirm
│   │
│   ├── orders/
│   │   └── [id]/
│   │       └── page.tsx            # Order tracking / status page
│   │
│   └── api/
│       ├── dispatches/
│       │   ├── route.ts            # GET: list all, POST: create new
│       │   └── [id]/
│       │       └── route.ts        # GET: single, PUT: update, DELETE: delete
│       │
│       ├── upload/
│       │   └── route.ts            # POST: upload photo file
│       │
│       ├── sweetbook/
│       │   ├── book-specs/
│       │   │   └── route.ts        # GET: proxy to Sweetbook GET /book-specs
│       │   ├── templates/
│       │   │   └── route.ts        # GET: proxy to Sweetbook GET /templates
│       │   ├── books/
│       │   │   └── route.ts        # POST: full book creation flow
│       │   ├── orders/
│       │   │   ├── route.ts        # POST: create order, GET: list orders
│       │   │   └── [id]/
│       │   │       └── route.ts    # GET: order status
│       │   ├── estimate/
│       │   │   └── route.ts        # POST: price estimate
│       │   └── credits/
│       │       └── route.ts        # GET: balance, POST: charge sandbox credits
│       │
│       └── book-projects/
│           ├── route.ts            # GET: list, POST: create
│           └── [id]/
│               └── route.ts        # GET: single, PUT: update, DELETE: delete
│
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── dispatches/
│   │   ├── DispatchCard.tsx        # Card in the list view
│   │   ├── DispatchForm.tsx        # Create/edit form
│   │   └── PhotoUploader.tsx       # Drag & drop photo upload
│   ├── book/
│   │   ├── DispatchSelector.tsx    # Checkbox list to pick dispatches
│   │   ├── BookPreview.tsx         # Visual book preview
│   │   ├── FormatPicker.tsx        # Book spec selection (A4/A5/Square)
│   │   └── ShippingForm.tsx        # Address form for ordering
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── TextArea.tsx
│       ├── Card.tsx
│       ├── Badge.tsx
│       ├── Modal.tsx
│       └── LoadingSpinner.tsx
│
├── lib/
│   ├── prisma.ts                   # Prisma client singleton
│   ├── sweetbook.ts                # Sweetbook SDK client initialization
│   └── utils.ts                    # Shared helpers (date formatting, etc.)
│
├── prisma/
│   ├── schema.prisma               # Database schema (above)
│   ├── seed.ts                     # Seeds DB with 8 sample dispatches
│   └── migrations/                 # Auto-generated by Prisma
│
├── public/
│   ├── uploads/                    # User-uploaded photos (gitignored except seed data)
│   └── seed-images/                # Pre-included sample photos for dummy data
│
├── .env.example                    # Template: SWEETBOOK_API_KEY, DATABASE_URL
├── .gitignore
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── next.config.js
└── README.md
```

---

## 7. Pages & UI Specification

### 7.1 Landing Page (`/`)

- Hero section: "Write your life abroad. Print it as a book."
- Brief explanation: what Dispatch is, who it's for
- 3-step visual: Write → Collect → Print
- CTA button: "Start Writing" → navigates to `/dispatches`
- Warm, personal tone. Earthy color palette (cream, brown, olive)

### 7.2 Dispatches List (`/dispatches`)

- Header: "Your Dispatches" + "Write New" button
- List of dispatch cards, sorted newest first
- Each card shows: title, location pin icon + location text, date, first 100 chars of body, photo thumbnail (if any), photo count badge
- Empty state: illustration + "No dispatches yet. Write your first letter home."
- "Create Book" floating action button (appears when ≥1 dispatch exists)

### 7.3 Write Dispatch (`/dispatches/new`)

- Form fields:
  - **Title** (text input, required, placeholder: "First Week in Seoul")
  - **Location** (text input, required, placeholder: "Itaewon, Seoul")
  - **Body** (large textarea, required, supports markdown, placeholder: "Dear everyone back home...")
  - **Photos** (drag & drop zone, multiple files, preview thumbnails, max 10 per dispatch)
- "Save" button → POST /api/dispatches → redirect to dispatches list
- "Cancel" link → back to list

### 7.4 View Dispatch (`/dispatches/[id]`)

- Full letter view: title, location + date header, body text rendered nicely, photos in a grid
- "Edit" and "Delete" buttons
- "← Back to Dispatches" link

### 7.5 Edit Dispatch (`/dispatches/[id]/edit`)

- Same form as Write, pre-filled with existing data
- "Save Changes" button → PUT /api/dispatches/[id]
- Can add/remove photos

### 7.6 Create Book (`/book`)

- Step 1: Select dispatches (checkbox list, ordered by date, show title + location + date)
- Step 2: Pick book format (3 cards: A4 Softcover, A5 Softcover, Square Hardcover — show size, page range, base price)
- Step 3: Enter book title (default: "Letters from [most common location]")
- "Preview Book" button → navigates to `/book/preview`

### 7.7 Book Preview (`/book/preview`)

- Visual representation of the book:
  - Cover: title + optional cover photo
  - Table of contents: list of dispatch titles with page numbers
  - Selected dispatches in order, each starting on a new page
- Page count validation: show warning if too few or too many pages for the chosen spec
- "Edit Selection" button → back to `/book`
- "Order This Book" button → navigates to `/book/order`

### 7.8 Order Page (`/book/order`)

- Shipping form:
  - Recipient name (required)
  - Phone number (required)
  - Postal code (required)
  - Address line 1 (required)
  - Address line 2 (optional)
  - Delivery memo (optional)
- Price estimate panel (fetched from `POST /orders/estimate`):
  - Product price
  - Shipping fee
  - VAT
  - Total
- Credit balance display (fetched from `GET /credits`)
- "Charge Test Credits" button (calls `POST /credits/sandbox/charge` with 100000)
- "Place Order" button → creates book via Sweetbook API → places order → redirects to order tracking

### 7.9 Order Tracking (`/orders/[id]`)

- Order summary: book title, quantity, total price
- Status timeline: PAID → PDF_READY → CONFIRMED → IN_PRODUCTION → SHIPPED → DELIVERED
- Current status highlighted
- Shipping address display
- Auto-refresh every 10 seconds (or manual refresh button)
- Note: "Sandbox orders stop at PAID status. In production, your book would be printed and shipped."

---

## 8. API Routes Specification

### 8.1 Dispatches CRUD

**`GET /api/dispatches`**
- Returns all dispatches with photos, sorted by `createdAt DESC`

**`POST /api/dispatches`**
- Body: `{ title, body, location }`
- Creates dispatch, returns the new record

**`GET /api/dispatches/[id]`**
- Returns single dispatch with photos

**`PUT /api/dispatches/[id]`**
- Body: `{ title?, body?, location? }`
- Updates dispatch

**`DELETE /api/dispatches/[id]`**
- Deletes dispatch and associated photos (cascade)

### 8.2 Photo Upload

**`POST /api/upload`**
- Multipart form data: `file` (image), `dispatchId`
- Saves to `/public/uploads/`, creates Photo record
- Returns `{ fileName, filePath }`

### 8.3 Sweetbook Proxy Routes

All routes under `/api/sweetbook/` proxy to the Sweetbook API, adding the API key from server-side env.

**`GET /api/sweetbook/book-specs`**
- Proxies to `GET /v1/book-specs`
- Returns available formats

**`GET /api/sweetbook/templates`**
- Query params: `bookSpecUid`, `templateKind`
- Proxies to `GET /v1/templates`

**`POST /api/sweetbook/books`**
- Body: `{ bookProjectId }`
- Orchestrates the full book creation:
  1. Fetch book project + selected dispatches from DB
  2. `POST /v1/books` → create book
  3. Upload photos for each dispatch → `POST /v1/books/{uid}/photos`
  4. Apply cover template → `POST /v1/books/{uid}/cover`
  5. For each dispatch: add content pages → `POST /v1/books/{uid}/contents`
  6. Finalize → `POST /v1/books/{uid}/finalization`
  7. Update BookProject with `sweetbookBookUid` and status "finalized"
  8. Return `{ bookUid, pageCount }`

**`POST /api/sweetbook/estimate`**
- Body: `{ bookUid, quantity }`
- Proxies to `POST /v1/orders/estimate`

**`POST /api/sweetbook/orders`**
- Body: `{ bookProjectId, shipping: { recipientName, recipientPhone, postalCode, address1, address2?, memo? } }`
- Calls `POST /v1/orders` with idempotency key
- Creates Order record in local DB
- Returns `{ orderUid, status }`

**`GET /api/sweetbook/orders/[id]`**
- Fetches order status from Sweetbook API
- Updates local Order record
- Returns current status

**`GET /api/sweetbook/credits`**
- Proxies to `GET /v1/credits`

**`POST /api/sweetbook/credits`**
- Charges sandbox credits: `POST /v1/credits/sandbox/charge { amount: 100000 }`

---

## 9. Dummy Data (Seed)

The database seeds with **8 dispatches** from a fictional character: **Alex**, an American English teacher who moved to Seoul.

| # | Title | Location | Date | Summary |
|---|---|---|---|---|
| 1 | First Week in Seoul | Itaewon, Seoul | 2024-03-05 | Arriving, culture shock, first impressions of the city |
| 2 | The Subway System Changed My Life | Gangnam, Seoul | 2024-03-20 | Navigating public transit, comparing to back home |
| 3 | Learning to Order Coffee in Korean | Hongdae, Seoul | 2024-04-08 | First successful Korean conversation, language struggles |
| 4 | Missing Sunday Dinners | Mapo-gu, Seoul | 2024-04-22 | Homesickness, calling family, comfort food hunt |
| 5 | Cherry Blossoms at Yeouido | Yeouido, Seoul | 2024-04-10 | Spring in Korea, the beauty, making expat friends |
| 6 | Six Months In | Yongsan, Seoul | 2024-09-15 | Reflection on how much has changed, feeling at home |
| 7 | Korean Winters Are No Joke | Itaewon, Seoul | 2024-12-20 | First winter, ondol heating, Christmas away from home |
| 8 | One Year Later | Seoul | 2025-03-05 | Full circle, gratitude, what this year taught me |

Each dispatch includes 1–3 sample photos (included in `/public/seed-images/`). These can be placeholder images or AI-generated images of Seoul life.

**The seed data must create a coherent, emotionally resonant story** that demonstrates the full product experience when the reviewer opens the app.

---

## 10. Environment Variables

### `.env.example`

```env
# Sweetbook Book Print API
SWEETBOOK_API_KEY=your_sandbox_api_key_here
SWEETBOOK_ENV=sandbox

# Database
DATABASE_URL="file:./dev.db"

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### `.gitignore` must include

```
.env
*.db
*.db-journal
/public/uploads/*
!/public/uploads/.gitkeep
node_modules/
```

---

## 11. Design Direction

### Visual Style

- **Warm, personal, analog feel** — not a tech SaaS look
- Color palette: cream/ivory background, dark brown text, olive/sage accents, warm amber highlights
- Typography: serif for headings (literary feel), clean sans-serif for body
- Subtle paper/letter textures where appropriate
- Generous whitespace — it should feel like reading a letter

### Emotional Tone

- Not corporate. Not playful. **Personal and genuine.**
- Copy should feel like talking to a friend: "Your stories deserve more than a screen."
- Empty states should encourage, not instruct: "No letters yet. Where will you write from first?"

---

## 12. README Requirements

The README.md must include all of the following (per Sweetbook's requirements):

1. **Service intro** — one-liner + target users + features list
2. **How to run** — copy-paste commands: install, env setup, seed, run
3. **API endpoints used** — table of all Sweetbook endpoints
4. **AI tools used** — table of AI tools and what they were used for
5. **Design intent** — why this service, business potential, future features

---

## 13. Build Priority

If time is short, build in this order:

### Must Have (Core)
1. Project setup (Next.js + Tailwind + Prisma + SQLite)
2. DB schema + seed with dummy data
3. Dispatches CRUD (list, create, view, edit, delete)
4. Photo upload
5. Book creation flow (select dispatches → call Books API → finalize)
6. Order flow (estimate → create order → track status)
7. Landing page
8. README + .env.example

### Should Have (Polish)
9. Book preview page with visual layout
10. Credit balance display + charge button
11. Order status timeline UI
12. Responsive design / mobile-friendly

### Nice to Have (Bonus)
13. Book format picker with visual cards
14. Template browsing
15. Markdown rendering in dispatch body
16. Toast notifications for actions
17. Loading skeletons

---

## 14. Key Technical Decisions

| Decision | Choice | Reasoning |
|---|---|---|
| Auth | None | Demo scope — single user is sufficient for showcasing API integration |
| DB | SQLite | Zero-config for reviewer, file-based, Prisma handles it cleanly |
| Photo storage | Local filesystem | Simple for demo, no cloud dependency |
| API key handling | Server-side only | Backend proxies all Sweetbook calls — key never exposed to frontend |
| Book creation | Single orchestrated API call | One backend route handles the entire create→upload→cover→contents→finalize chain |
| Idempotency | UUID per order | Prevents duplicate orders on retry |

---

## 15. Sweetbook SDK Reference

### Installation

```bash
npm install bookprintapi-nodejs-sdk
```

### Client Setup

```typescript
import { SweetbookClient } from 'bookprintapi-nodejs-sdk';

const client = new SweetbookClient({
  apiKey: process.env.SWEETBOOK_API_KEY!,
  environment: process.env.SWEETBOOK_ENV as 'sandbox' | 'live',
});
```

### Key Methods

```typescript
// Book specs
const specs = await client.bookSpecs.list();

// Templates
const templates = await client.templates.list({ bookSpecUid, templateKind: 'cover' });

// Create book
const book = await client.books.create({ title, bookSpecUid });

// Upload photo
const photo = await client.photos.upload(bookUid, filePath);

// Apply cover
const cover = await client.covers.create(bookUid, { templateUid, parameters, images });

// Add content pages
const content = await client.contents.insert(bookUid, { templateUid, parameters, images }, { breakBefore: 'page' });

// Finalize
const finalized = await client.books.finalize(bookUid);

// Estimate price
const estimate = await client.orders.estimate({ items: [{ bookUid, quantity: 1 }] });

// Create order
const order = await client.orders.create({
  items: [{ bookUid, quantity: 1 }],
  shipping: { recipientName, recipientPhone, postalCode, address1 }
}, { idempotencyKey });

// Check order
const status = await client.orders.get(orderUid);

// Credits
const balance = await client.credits.getBalance();
await client.credits.sandboxCharge({ amount: 100000 });
```
