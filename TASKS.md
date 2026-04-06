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
- [ ] Verify sandbox connection with a test call to `GET /book-specs`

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
- [ ] Verify app shows seed data on first run

**Phase 1 Checkpoint:** `npm run dev` starts, shows navbar + seeded data exists in DB.

---

## Phase 2: Dispatches CRUD

### 2.1 API Routes — Dispatches
- [ ] `GET /api/dispatches` — list all dispatches with photos
- [ ] `POST /api/dispatches` — create new dispatch
- [ ] `GET /api/dispatches/[id]` — get single dispatch
- [ ] `PUT /api/dispatches/[id]` — update dispatch
- [ ] `DELETE /api/dispatches/[id]` — delete dispatch + cascade photos

### 2.2 API Routes — Photo Upload
- [ ] `POST /api/upload` — accept multipart file, save to `/public/uploads/`, create Photo record
- [ ] Validate file type (JPG, PNG, WebP, HEIC)
- [ ] Validate file size (max 50MB)
- [ ] Return file path and metadata

### 2.3 Dispatches List Page (`/dispatches`)
- [ ] Fetch and display all dispatches as cards
- [ ] Each card: title, location, date, body preview, photo thumbnail
- [ ] Sort by `createdAt` descending
- [ ] Empty state with encouraging message
- [ ] "Write New" button in header
- [ ] "Create Book" button (visible when dispatches exist)

### 2.4 Write Dispatch Page (`/dispatches/new`)
- [ ] Form: title, location, body (textarea)
- [ ] Photo uploader (drag & drop or click, multiple files)
- [ ] Photo preview thumbnails with remove button
- [ ] Form validation (all text fields required)
- [ ] Submit → POST to API → redirect to list
- [ ] Loading state on submit

### 2.5 View Dispatch Page (`/dispatches/[id]`)
- [ ] Display full dispatch: title, location, date, body
- [ ] Photo gallery grid
- [ ] "Edit" and "Delete" action buttons
- [ ] Delete confirmation modal
- [ ] "Back to Dispatches" link

### 2.6 Edit Dispatch Page (`/dispatches/[id]/edit`)
- [ ] Pre-filled form with existing data
- [ ] Can add new photos
- [ ] Can remove existing photos
- [ ] Submit → PUT to API → redirect to view page

**Phase 2 Checkpoint:** Full CRUD works — create, read, update, delete dispatches with photos.

---

## Phase 3: Sweetbook API Integration

### 3.1 Proxy API Routes
- [ ] `GET /api/sweetbook/book-specs` — proxy to Sweetbook BookSpecs API
- [ ] `GET /api/sweetbook/templates` — proxy with query params (bookSpecUid, templateKind)
- [ ] `GET /api/sweetbook/credits` — proxy to check credit balance
- [ ] `POST /api/sweetbook/credits` — charge sandbox test credits

### 3.2 Book Creation API Route
- [ ] `POST /api/sweetbook/books` — orchestrated book creation flow:
  - [ ] Accept `bookProjectId` from request body
  - [ ] Fetch book project + selected dispatches from DB
  - [ ] Call `POST /v1/books` to create book
  - [ ] Upload all dispatch photos via `POST /v1/books/{uid}/photos`
  - [ ] Apply cover template via `POST /v1/books/{uid}/cover`
  - [ ] Add each dispatch as content pages via `POST /v1/books/{uid}/contents`
  - [ ] Finalize book via `POST /v1/books/{uid}/finalization`
  - [ ] Update BookProject record with `sweetbookBookUid` and status
  - [ ] Return book UID and page count

### 3.3 Order API Routes
- [ ] `POST /api/sweetbook/estimate` — price estimate for a book
- [ ] `POST /api/sweetbook/orders` — create order with shipping info
- [ ] `GET /api/sweetbook/orders/[id]` — fetch order status from Sweetbook

### 3.4 Book Project API Routes
- [ ] `POST /api/book-projects` — create book project (title, spec, selected dispatch IDs)
- [ ] `GET /api/book-projects/[id]` — get book project details
- [ ] `PUT /api/book-projects/[id]` — update book project

**Phase 3 Checkpoint:** Can create a book from dispatches and place an order via Sweetbook sandbox.

---

## Phase 4: Book & Order UI

### 4.1 Create Book Page (`/book`)
- [ ] Dispatch selector — checkboxes for each dispatch (title, date, location)
- [ ] Book format picker — cards for A4/A5/Square with specs info
- [ ] Book title input field
- [ ] Page count estimate display
- [ ] "Preview Book" button → creates BookProject → navigates to preview

### 4.2 Book Preview Page (`/book/preview`)
- [ ] Cover mockup (title, date range)
- [ ] Table of contents listing
- [ ] Dispatch pages preview (title + body snippet + photos)
- [ ] Page count validation warning if outside spec range
- [ ] "Edit Selection" button → back to `/book`
- [ ] "Order This Book" button → navigates to `/book/order`

### 4.3 Order Page (`/book/order`)
- [ ] Shipping address form (name, phone, postal, address1, address2, memo)
- [ ] Trigger book creation via Sweetbook API (loading state with progress)
- [ ] Price estimate display (product + shipping + VAT + total)
- [ ] Credit balance display + "Charge Test Credits" button
- [ ] "Place Order" button → create order → redirect to tracking
- [ ] Error handling for insufficient credits, API failures

### 4.4 Order Tracking Page (`/orders/[id]`)
- [ ] Order summary (book title, quantity, price)
- [ ] Status timeline visualization (PAID → PDF_READY → ... → DELIVERED)
- [ ] Current status highlighted
- [ ] Shipping address info
- [ ] Auto-refresh or manual refresh button
- [ ] Sandbox notice ("In sandbox, orders stop at PAID status")

**Phase 4 Checkpoint:** Complete flow works — select dispatches → preview → order → track.

---

## Phase 5: Landing Page & Polish

### 5.1 Landing Page (`/`)
- [ ] Hero section with emotional headline
- [ ] 3-step visual explanation (Write → Collect → Print)
- [ ] Feature highlights
- [ ] CTA button → `/dispatches`
- [ ] Warm, personal design matching the brand direction

### 5.2 UI Polish
- [ ] Consistent color palette across all pages
- [ ] Typography hierarchy (serif headings, sans-serif body)
- [ ] Loading states / spinners for all async operations
- [ ] Toast notifications for success/error actions
- [ ] Smooth page transitions
- [ ] Responsive layout (mobile + tablet + desktop)

### 5.3 Error Handling
- [ ] API error responses shown as user-friendly messages
- [ ] 404 page for missing dispatches/orders
- [ ] Graceful handling of Sweetbook API downtime
- [ ] Form validation messages

**Phase 5 Checkpoint:** App looks polished and professional for demo.

---

## Phase 6: Documentation & Submission

### 6.1 README.md
- [ ] Service introduction (one-liner, target users, features)
- [ ] Setup instructions (copy-paste ready)
- [ ] Environment variable setup guide
- [ ] API endpoints used (table format)
- [ ] AI tools used (table format)
- [ ] Design intent (why this service, business potential, future features)
- [ ] Screenshots of key screens

### 6.2 Submission Prep
- [ ] `.env.example` is complete and correct
- [ ] `.gitignore` covers all sensitive files
- [ ] Seed data works on fresh clone (`npm install && npx prisma migrate dev && npx prisma db seed && npm run dev`)
- [ ] No API keys committed
- [ ] GitHub repository set to Public
- [ ] `npm run build` passes without errors
- [ ] `npm run lint` passes without errors

### 6.3 Google Form
- [ ] Write answer for Q1: How you worked through the task
- [ ] Write answer for Q2: Impressions of the API
- [ ] Write answer for Q3: Most important decision made
- [ ] Write answer for Q4: AI tool failure or problem encountered
- [ ] Submit GitHub URL + answers via Google Form

### 6.4 Interview Prep
- [ ] Take screenshots of all key screens
- [ ] Record short video walkthrough (optional)
- [ ] Prepare 5-min presentation (slides or video)

**Phase 6 Checkpoint:** Everything submitted. Done.

---

## Progress Summary

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Project Foundation | Complete |
| 2 | Dispatches CRUD | Not Started |
| 3 | Sweetbook API Integration | Not Started |
| 4 | Book & Order UI | Not Started |
| 5 | Landing Page & Polish | Not Started |
| 6 | Documentation & Submission | Not Started |
