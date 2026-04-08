# Dispatch — Development Task Tracker

> **Deadline:** 2026-04-08 (Tuesday) 23:59 KST
> **Status:** Phase 1 Complete
> **Last Updated:** 2026-04-06

---

## Phase 1: Project Foundation

### 1.1 Project Initialization
- [x] Initialize Next.js 14 project with TypeScript + App Router
- [x] Configure Tailwind CSS with custom theme (warm palette from PRD)
- [x] Configure TypeScript strict mode in `tsconfig.json`
- [x] Set up `eslint` and `prettier` config
- [x] Create `.env.example` with all required variables
- [x] Create `.gitignore` (node_modules, .env, *.db, uploads)
- [x] Initialize git repository

### 1.2 Database Setup
- [x] Install Prisma and initialize with SQLite provider
- [x] Define schema: `Dispatch`, `Photo`, `BookProject`, `Order` models
- [x] Run initial migration (`npx prisma migrate dev`)
- [x] Create Prisma client singleton (`lib/prisma.ts`)

### 1.3 Sweetbook SDK Setup
- [x] Install `bookprintapi-nodejs-sdk`
- [x] Create SDK client wrapper (`lib/sweetbook.ts`)
- [x] Verify sandbox connection with a test call to `GET /book-specs`

### 1.4 Project Skeleton
- [x] Create root layout with fonts (serif + sans-serif)
- [x] Create base UI components (`Button`, `Input`, `TextArea`, `Card`)
- [x] Create `Navbar` component with navigation links
- [x] Create `Footer` component
- [x] Set up `/public/uploads/` directory with `.gitkeep`
- [x] Set up `/public/seed-images/` directory

### 1.5 Seed Data
- [x] Source or generate 8–12 placeholder images for seed dispatches
- [x] Write seed script with 8 realistic dispatches (see PRD Section 9)
- [x] Each seed dispatch includes 1–3 photos
- [x] Verify seed runs successfully (`npx prisma db seed`)
- [x] Verify app shows seed data on first run

**Phase 1 Checkpoint:** `npm run dev` starts, shows navbar + seeded data exists in DB.

---

## Phase 2: Dispatches CRUD

### 2.1 API Routes — Dispatches
- [x] `GET /api/dispatches` — list all dispatches with photos
- [x] `POST /api/dispatches` — create new dispatch
- [x] `GET /api/dispatches/[id]` — get single dispatch
- [x] `PUT /api/dispatches/[id]` — update dispatch
- [x] `DELETE /api/dispatches/[id]` — delete dispatch + cascade photos

### 2.2 API Routes — Photo Upload
- [x] `POST /api/upload` — accept multipart file, save to `/public/uploads/`, create Photo record
- [x] Validate file type (JPG, PNG, WebP, HEIC)
- [x] Validate file size (max 50MB)
- [x] Return file path and metadata

### 2.3 Dispatches List Page (`/dispatches`)
- [x] Fetch and display all dispatches as cards
- [x] Each card: title, location, date, body preview, photo thumbnail
- [x] Sort by `createdAt` descending
- [x] Empty state with encouraging message
- [x] "Write New" button in header
- [x] "Create Book" button (visible when dispatches exist)

### 2.4 Write Dispatch Page (`/dispatches/new`)
- [x] Form: title, location, body (textarea)
- [x] Photo uploader (drag & drop or click, multiple files)
- [x] Photo preview thumbnails with remove button
- [x] Form validation (all text fields required)
- [x] Submit → POST to API → redirect to list
- [x] Loading state on submit

### 2.5 View Dispatch Page (`/dispatches/[id]`)
- [x] Display full dispatch: title, location, date, body
- [x] Photo gallery grid
- [x] "Edit" and "Delete" action buttons
- [x] Delete confirmation modal
- [x] "Back to Dispatches" link

### 2.6 Edit Dispatch Page (`/dispatches/[id]/edit`)
- [x] Pre-filled form with existing data
- [x] Can add new photos
- [x] Can remove existing photos
- [x] Submit → PUT to API → redirect to view page

**Phase 2 Checkpoint:** Full CRUD works — create, read, update, delete dispatches with photos.

---

## Phase 3: Sweetbook API Integration

### 3.1 Proxy API Routes
- [x] `GET /api/sweetbook/book-specs` — proxy to Sweetbook BookSpecs API
- [x] `GET /api/sweetbook/templates` — proxy with query params (bookSpecUid, templateKind)
- [x] `GET /api/sweetbook/credits` — proxy to check credit balance
- [x] `POST /api/sweetbook/credits` — charge sandbox test credits

### 3.2 Book Creation API Route
- [x] `POST /api/sweetbook/books` — orchestrated book creation flow:
  - [x] Accept `bookProjectId` from request body
  - [x] Fetch book project + selected dispatches from DB
  - [x] Call `POST /v1/books` to create book
  - [x] Upload all dispatch photos via `POST /v1/books/{uid}/photos`
  - [x] Apply cover template via `POST /v1/books/{uid}/cover`
  - [x] Add each dispatch as content pages via `POST /v1/books/{uid}/contents`
  - [x] Finalize book via `POST /v1/books/{uid}/finalization`
  - [x] Update BookProject record with `sweetbookBookUid` and status
  - [x] Return book UID and page count

### 3.3 Order API Routes
- [x] `POST /api/sweetbook/estimate` — price estimate for a book
- [x] `POST /api/sweetbook/orders` — create order with shipping info
- [x] `GET /api/sweetbook/orders/[id]` — fetch order status from Sweetbook

### 3.4 Book Project API Routes
- [x] `POST /api/book-projects` — create book project (title, spec, selected dispatch IDs)
- [x] `GET /api/book-projects/[id]` — get book project details
- [x] `PUT /api/book-projects/[id]` — update book project

**Phase 3 Checkpoint:** Can create a book from dispatches and place an order via Sweetbook sandbox.

---

## Phase 4: Book & Order UI

### 4.1 Create Book Page (`/book`)
- [x] Dispatch selector — checkboxes for each dispatch (title, date, location)
- [x] Book format picker — cards for A4/A5/Square with specs info
- [x] Book title input field
- [x] Page count estimate display
- [x] "Preview Book" button → creates BookProject → navigates to preview

### 4.2 Book Preview Page (`/book/preview`)
- [x] Cover mockup (title, date range)
- [x] Table of contents listing
- [x] Dispatch pages preview (title + body snippet + photos)
- [x] Page count validation warning if outside spec range
- [x] "Edit Selection" button → back to `/book`
- [x] "Order This Book" button → navigates to `/book/order`

### 4.3 Order Page (`/book/order`)
- [x] Shipping address form (name, phone, postal, address1, address2, memo)
- [x] Trigger book creation via Sweetbook API (loading state with progress)
- [x] Price estimate display (product + shipping + VAT + total)
- [x] Credit balance display + "Charge Test Credits" button
- [x] "Place Order" button → create order → redirect to tracking
- [x] Error handling for insufficient credits, API failures

### 4.4 Order Tracking Page (`/orders/[id]`)
- [x] Order summary (book title, quantity, price)
- [x] Status timeline visualization (PAID → PDF_READY → ... → DELIVERED)
- [x] Current status highlighted
- [x] Shipping address info
- [x] Auto-refresh or manual refresh button
- [x] Sandbox notice ("In sandbox, orders stop at PAID status")

**Phase 4 Checkpoint:** Complete flow works — select dispatches → preview → order → track.

---

## Phase 5: Landing Page & Polish

### 5.1 Landing Page (`/`)
- [x] Hero section with emotional headline
- [x] 3-step visual explanation (Write → Collect → Print)
- [x] Feature highlights
- [x] CTA button → `/dispatches`
- [x] Warm, personal design matching the brand direction

### 5.2 UI Polish
- [x] Consistent color palette across all pages
- [x] Typography hierarchy (serif headings, sans-serif body)
- [x] Loading states / spinners for all async operations
- [x] Toast notifications for success/error actions
- [x] Smooth page transitions
- [x] Responsive layout (mobile + tablet + desktop)

### 5.3 Error Handling
- [x] API error responses shown as user-friendly messages
- [x] 404 page for missing dispatches/orders
- [x] Graceful handling of Sweetbook API downtime
- [x] Form validation messages

**Phase 5 Checkpoint:** App looks polished and professional for demo.

---

## Phase 6: Documentation & Submission

### 6.1 README.md
- [x] Service introduction (one-liner, target users, features)
- [x] Setup instructions (copy-paste ready)
- [x] Environment variable setup guide
- [x] API endpoints used (table format)
- [x] AI tools used (table format)
- [x] Design intent (why this service, business potential, future features)
- [x] Screenshots of key screens

### 6.2 Submission Prep
- [x] `.env.example` is complete and correct
- [x] `.gitignore` covers all sensitive files
- [x] Seed data works on fresh clone (`npm install && npx prisma migrate dev && npx prisma db seed && npm run dev`)
- [x] No API keys committed
- [x] GitHub repository set to Public
- [x] `npm run build` passes without errors
- [x] `npm run lint` passes without errors

---

## Progress Summary

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Project Setup & Foundation | Complete |
| 2 | Dispatches CRUD | Complete |
| 3 | Sweetbook API Integration | Complete |
| 4 | Book & Order UI | Complete |
| 5 | Landing Page & Polish | Complete |
| 6 | Documentation & Submission | Complete |