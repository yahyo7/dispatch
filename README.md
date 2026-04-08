# Dispatch — 집으로 보내는 편지책

> 타지에 사는 사람들이 조용히 집으로 편지를 써 내려가고, 그것을 아름답게 인쇄된 책으로 엮어주는 공간.

Dispatch는 **Sweetbook Book Print API** 개발자 채용 과제를 위해 만든 풀스택 Next.js 14 데모 애플리케이션입니다. 단일 사용자(인증 없음, 데모 모드)가 "디스패치" — 사진과 함께 집으로 보내는 짧은 편지 — 를 작성하고, 시간에 걸쳐 모은 뒤, Sweetbook으로 보내 실제 물리적 책으로 인쇄·제본할 수 있도록 해줍니다.

---

## 이 서비스를 만든 이유

대부분의 포토북 앱은 책을 *상품*으로 다룹니다. Dispatch는 책을 *의식(ritual)*으로 다룹니다.

- **타겟 사용자:** 해외에 살고 있는 모든 사람 — 교환학생, 주재원, 디지털 노마드, 이민자, 선교사 — 즉, 타지에서 보낸 시간을 고향 가족들이 손에 쥘 수 있는 형태로 간직하길 바라는 사람들.
- **인사이트:** 사람들은 이미 인스타그램 캡션과 가족 단톡방에 긴 글을 쓰고 있습니다. 그 글들은 진심이고, 감정적이고, 좋습니다 — 하지만 플랫폼이 잊는 순간 사라져버립니다. Dispatch는 그 글을 종이에 담아, 지울 수 없는 형태로 보존합니다.
- **비즈니스 가능성:** 이메일로 보내는 "디스패치 알림" 스케줄러, 여러 저자가 함께 쓰는 가족 책, 연말 자동 편집 "올해의 디스패치" 책, 수신자 선물 플로우(자신을 위한 책이 아니라 *누군가에게* 보내는 책).

---

## 기술 스택

| 레이어 | 선택 | 이유 |
|---|---|---|
| 프레임워크 | **Next.js 14 (App Router) + TypeScript** | 단일 리포지토리, RSC로 데이터 읽기는 배관 없이 처리, API 라우트로 쓰기 처리 |
| 스타일링 | **Tailwind CSS** + 커스텀 웜 팔레트 | 빠른 반복, 원자 단위 디자인 제어 |
| 데이터베이스 | **SQLite + Prisma ORM** | 설치 제로, 파일 기반 — 리뷰어가 Postgres를 띄울 필요 없음 |
| Book API | **Sweetbook Node.js SDK** (`bookprintapi-nodejs-sdk`) | 공식 SDK. SDK가 아직 감싸지 못한 엔드포인트는 raw `fetch`로 폴백 |
| 이미지 저장소 | 로컬 파일시스템 (`/public/uploads/`) | 데모 단순성. 프로덕션이라면 S3/R2 |
| 인증 | **없음** (단일 사용자 데모) | 과제 스펙에 따름 |

---

## 빠른 시작 (복사·붙여넣기 가능)

```bash
# 1. 클론 및 설치
git clone <this-repo>
cd sweetbook-task
npm install

# 2. 환경 변수 설정
cp .env.example .env
# → .env 파일을 열고 SWEETBOOK_API_KEY를 붙여넣으세요 (api.sweetbook.com의 sandbox 키)

# 3. 데이터베이스 초기화 (dev.db 생성 + 마이그레이션 실행)
npx prisma migrate dev

# 4. 26개의 예시 디스패치와 사진 시드
npx prisma db seed

# 5. 실행
npm run dev
```

**http://localhost:3000** 을 여세요. 시드 디스패치는 `/dispatches`에서 바로 확인할 수 있습니다.

### API 키 없이 할 수 있는 것

- 사진과 함께 디스패치 작성, 수정, 삭제
- 시드된 콘텐츠 탐색
- `/book` 열고 디스패치 + 포맷 선택
- `/book/preview?id=…` 에서 인쇄될 책의 프리뷰 확인

### Sandbox 키가 필요한 것

- `/book/order` — Sweetbook을 호출해 실제로 서버에 책을 만들고, 가격 견적을 가져오고, (sandbox) 주문을 생성
- `/orders/[id]` — Sweetbook에서 실시간 상태 폴링

---

## 환경 변수

```env
# Sweetbook Book Print API
SWEETBOOK_API_KEY=SB_xxxxxxxxxxxxxxxxxxxxx   # api.sweetbook.com의 sandbox 키
SWEETBOOK_ENV=sandbox                         # 'sandbox' 또는 'live'

# Database
DATABASE_URL="file:./dev.db"

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> API 키는 오직 **서버 사이드**에서만 읽힙니다 (`lib/sweetbook.ts` 및 `/api/sweetbook/*` 프록시 라우트). 클라이언트 컴포넌트는 절대 키를 보지 못합니다.

---

## 아키텍처

```
┌──────────────────────────────────┐
│  클라이언트 (브라우저)           │
│  React Server + Client Components│
└──────────┬───────────────────────┘
           │  fetch()
           ▼
┌──────────────────────────────────┐
│  Next.js API 라우트              │
│  /api/dispatches/*               │ ──→ Prisma → SQLite (dev.db)
│  /api/upload                     │ ──→ disk → /public/uploads/
│  /api/book-projects/*            │
│  /api/sweetbook/*  (프록시)      │ ──→ Sweetbook SDK ──→ api-sandbox.sweetbook.com
└──────────────────────────────────┘
```

**첫날부터 지킨 세 가지 아키텍처 원칙:**

1. **API 키는 서버 사이드 전용.** `bookprintapi-nodejs-sdk`는 클라이언트 컴포넌트에서 import하지 않습니다. 모든 Sweetbook 호출은 `process.env.SWEETBOOK_API_KEY`를 읽는 `/api/sweetbook/*` 프록시 라우트를 거칩니다.
2. **책 생성은 오케스트레이션된 단일 엔드포인트.** `POST /api/sweetbook/books`는 전체 체인을 한 번의 서버 호출로 실행합니다: 책 생성 → 사진 업로드 → 커버 적용 → 디스패치별 컨텐츠 삽입 → 파이널라이즈. 프론트엔드는 진행 상태만 보여줍니다.
3. **서버 컴포넌트는 읽고, API 라우트는 쓴다.** 리스트/뷰/에디트 페이지는 RSC 내부에서 Prisma를 직접 호출합니다 (내부 HTTP 홉 없음). 폼은 API 라우트로 POST/PUT하고, `router.refresh()`로 RSC를 재실행합니다. 클라이언트 사이드 데이터 스토어가 필요 없습니다.

---

## 사용한 Sweetbook API

| SDK 호출 | 용도 | 위치 |
|---|---|---|
| `client.books.create` | Sweetbook에 새 책 생성 | `/api/sweetbook/books` (오케스트레이터 1단계) |
| `client.photos.upload` | 디스패치 사진 각각 업로드 | 오케스트레이터 2단계 |
| `client.covers.create` | 선택한 커버 템플릿 적용 | 오케스트레이터 3단계 |
| `client.contents.insert` | 디스패치마다 콘텐츠 페이지 추가 (텍스트 + 사진) | 오케스트레이터 4단계 |
| `client.books.finalize` | 책 잠그고 PDF 생성 트리거 | 오케스트레이터 5단계 |
| `client.orders.estimate` | 결제 전 가격 견적 | `/api/sweetbook/estimate` |
| `client.orders.create` | (sandbox) 주문 생성 | `/api/sweetbook/orders` |
| `client.orders.get` | 주문 상태 갱신 (PAID → DELIVERED) | `/api/sweetbook/orders/[id]` |
| `client.credits.getBalance` | 남은 sandbox 크레딧 표시 | `/api/sweetbook/credits` |
| `client.credits.sandboxCharge` | 테스트 크레딧 충전 | `POST /api/sweetbook/credits` |
| **raw** `GET /book-specs` | 사용 가능한 포맷 목록 (A4/A5) | `/api/sweetbook/book-specs` |
| **raw** `GET /Templates/{uid}` | 블레스드 프리셋의 썸네일 조회 | `/api/sweetbook/templates` |

오케스트레이터는 작고 수작업으로 큐레이션한 **블레스드 템플릿 레지스트리** (`lib/sweetbook-blessed-templates.ts`)를 기반으로 렌더링합니다 — 각 엔트리는 Dispatch 도메인 모델을 해당 템플릿의 정확한 파라미터 스키마로 번역하는 어댑터 함수를 함께 가집니다. 이유에 대해서는 아래 **"프리뷰에서 진짜와 목업의 구분"** 섹션을 참고하세요.

---

## 프리뷰에서 진짜와 목업의 구분

**Preview Book**을 클릭했을 때 끝에서 끝까지 정확히 무슨 일이 일어나는지, 그리고 화면의 각 요소가 실제로 무엇인지:

| 요소 | 출처 |
|---|---|
| **Sweetbook 서버에 생성된 책** | **진짜** — `books.create`로 책을 만들고, `photos.upload`로 모든 디스패치 사진을 보내고, `covers.create`로 블레스드 템플릿을 책별 실제 파라미터와 함께 적용합니다 (책 제목 → `childName`/`spineTitle`, 첫 번째 사진 → `frontPhoto`/`coverPhoto`, 날짜 범위 → `periodText`/`dateRange`). Preview 실행 후, sandbox의 `GET /v1/Books`에서 올바른 `bookSpecUid`, `title`, `accountUid`로 책이 조회 가능합니다. |
| **프리뷰에 보이는 커버 이미지** | **템플릿의 스톡 썸네일.** Sandbox API는 렌더된 책 결과물을 가져오는 `GET` 엔드포인트를 전혀 제공하지 않습니다 — `GET /Books/{uid}`와 `GET /Books/{uid}/cover` 모두 HTTP 405를 반환합니다 (해당 라우트에서 허용되는 유일한 메서드는 `DELETE`). 사용자의 사진이 들어간 렌더된 커버는 Sweetbook 서버에 실제로 존재하지만, sandbox의 API 표면에서는 조회할 수 없습니다. 대신 프리뷰는 책이 렌더된 블레스드 템플릿 자체의 `thumbnails.layout` URL (`GET /Templates/{uid}`로 조회)을 보여줍니다 — 이것은 해당 템플릿의 스톡 아트입니다. |
| **본문 페이지** (사진과 함께 배치된 디스패치 본문) | **로컬 에디토리얼 갤리** — 프리뷰 페이지에서 CSS 스타일링된 스프레드로 렌더. Sweetbook 출력이 아닙니다. |
| **주문 플로우** (견적 → 주문 → 상태) | **진짜** — `orders.estimate`, `orders.create`, `orders.get`를 실제 sandbox로 호출합니다. |

### 왜 프리뷰가 풀 라이브 렌더가 아닌가

sandbox API의 두 가지 하드 리밋이 이 형태를 강제했고, API를 직접 프로빙하여 두 가지 모두 확인했습니다:

**1. 책 결과물에 대한 GET 없음.** `GET /Books/{bookUid}`와 `GET /Books/{bookUid}/cover` 모두 `HTTP 405` + `Allow: DELETE`로 응답합니다. `/pages`, `/preview`, `/pdf`, `/thumbnails` 같은 엔드포인트도 존재하지 않습니다 (전부 404). 렌더된 이미지를 가져올 수 있는 유일한 경로는 `pdfStatus` 플로우이고, 이는 `finalize` 성공 후에만 채워집니다.

**2. `finalize`는 실제 컨텐츠 페이지를 요구합니다** (빈 책에서는 `epages에 데이터가 없음` 에러). 컨텐츠 페이지는 호환 가능한 컨텐츠 템플릿이 필요한데, 공개된 대부분의 컨텐츠 템플릿은 Dispatch가 정직하게 채울 수 없는 파라미터를 요구했습니다 — 예를 들어 `weatherLabelX`/`mealLabelX` 픽셀 좌표, 또는 템플릿 테마의 장식 요소인 필수 `lineVertical` PNG 에셋 업로드. 다행히 `일기장A 내지a` 템플릿(A4/A5용)이 깔끔한 스키마(`monthNum`, `dayNum`, `diaryText`, `photo`)를 제공하여 블레스드 컨텐츠 프리셋으로 채택했습니다.

이 오케스트레이터는:
- 실제로 Sweetbook에 책을 생성합니다.
- 실제 사진을 업로드합니다.
- 선택된 블레스드 커버 템플릿을 실제 파라미터와 함께 적용합니다.
- 디스패치마다 `contents.insert`를 호출하여 실제 컨텐츠 페이지를 삽입합니다.
- `finalize`를 호출해 책을 잠급니다.
- 프리뷰에서는 "당신의 커버가 인쇄될 모습"의 참조 이미지로 템플릿 스톡 썸네일을 보여줍니다.

sandbox의 API 표면을 고려했을 때 이것이 이 통합의 정직한 모습이고, 레지스트리 패턴 덕분에 새로운 호환 템플릿이 추가되는 순간 깔끔하게 업그레이드됩니다.

### 컨텐츠 템플릿 추가하기 (단일 파일 변경)

1. Sweetbook 파트너 포털에서 공개 컨텐츠 템플릿을 열어 `uid`, `bookSpecUid`, 그리고 필수 파라미터 키를 복사합니다.
2. `BLESSED_TEMPLATES`에 `kind: "content"`와 `buildParams({ dispatch, photoNames })`가 해당 키를 정확히 반환하는 새 엔트리를 추가합니다.
3. 개발 서버 재시작. 오케스트레이터가 자동으로 디스패치마다 `contents.insert`를 호출하게 됩니다.

다른 코드는 전혀 손댈 필요 없습니다. 이것이 블레스드 레지스트리 패턴의 핵심입니다: 어댑터가 곧 계약입니다.

---

## 프로젝트 구조

```
app/
├── api/
│   ├── dispatches/          GET POST PUT DELETE — 로컬 CRUD
│   ├── upload/              POST — /public/uploads 로 이미지 업로드
│   ├── book-projects/       GET POST PUT — 로컬 책 프로젝트 레코드
│   └── sweetbook/           Sweetbook API로의 서버 사이드 프록시
│       ├── book-specs/
│       ├── templates/
│       ├── books/           ← 오케스트레이터
│       ├── credits/
│       ├── estimate/
│       └── orders/
├── dispatches/              리스트, 뷰, 작성, 편집 페이지
├── book/                    빌더, 프리뷰, 주문 페이지
├── orders/                  주문 내역 목록 + 상세 (상태 타임라인)
├── page.tsx                 랜딩 페이지
├── not-found.tsx            커스텀 404
├── error.tsx                글로벌 에러 바운더리
└── layout.tsx               네비바 + 푸터 + 폰트

components/
├── layout/                  Navbar, Footer
├── ui/                      Button, Input, TextArea, Card, Badge, Modal, LoadingSpinner
├── dispatches/              DispatchCard, DispatchForm, PhotoUploader
└── book/                    BookBuilder, OrderFlow, OrderStatusTimeline

lib/
├── prisma.ts                         PrismaClient 싱글톤
├── sweetbook.ts                      SDK 싱글톤 + raw fetch 헬퍼
├── sweetbook-orchestrator.ts         한 번의 호출로 책 생성하는 파이프라인 (멱등)
├── sweetbook-blessed-templates.ts    검증된 템플릿 + 어댑터 레지스트리
├── book-specs.ts                     폴백 스펙 + 페이지 수 계산 휴리스틱
└── utils.ts                          formatDate, truncate, apiResponse, apiError

prisma/
├── schema.prisma            Dispatch, Photo, BookProject, Order
└── seed.ts                  감정이 담긴 26개 시드 디스패치 + 사진
```

---

## 개발 중 사용한 AI 도구

| 도구 | 사용 용도 |
|---|---|
| **Claude (Sonnet / Opus)** | 컨셉 브레인스토밍, PRD 작성, API 라우트 스캐폴딩, Prisma 스키마 생성, 시드 카피 드래프트 |
| **Claude Code** | 페이즈별 구현, 빌드 검증, 리팩토링, TypeScript 에러 수정 |
| **Cursor / GitHub Copilot** | 인라인 자동 완성 |

시드 디스패치(`prisma/seed.ts`)는 서울에서 첫 해를 보내는 가상의 미국인 영어 교사의 진짜 편지처럼 느껴지도록 Claude와 함께 작성했습니다. 기술 데모용 플레이스홀더 텍스트가 아니라 의도적으로 감정적입니다 — Dispatch의 핵심은 글 자체가 상품이라는 것이기 때문입니다.

---

## 디자인 의도

| 원칙 | 구현 방식 |
|---|---|
| **따뜻하고 아날로그한, SaaS스럽지 않은** | 크림/브라운/올리브/앰버 팔레트, 세리프(Lora) 헤딩, 넉넉한 여백 |
| **읽기 우선** | 본문 폰트는 크게, 행간은 여유있게, 사진은 글을 압도하지 않고 *함께* 배치 |
| **정직한 카피** | "가장 어려운 건 첫 문장입니다." "당신의 스토리텔링 여정에 힘을 불어넣으세요" 같은 문구 없음 |
| **관대한 폼** | 사진 업로더는 파일을 먼저 스테이지하고, 디스패치가 저장된 후에만 DB 행을 씁니다 — 고아 레코드 불가능 |
| **점진적 노출** | 주문 플로우는 `idle → building → ready → ordering → done`으로 진행되어, 60초짜리 Sweetbook 오케스트레이션이 멈춘 스피너처럼 느껴지지 않도록 |

---

## 향후 기능

- 이메일 알림 ("마지막 디스패치를 쓴 지 3주가 지났어요")
- 여러 저자가 함께 쓰는 가족 책 (당신과 해외에 있는 형제가 함께 기여)
- 연간 자동 편집 ("2026년 디스패치가 인쇄할 준비가 되었어요")
- 수신자 선물 플로우 (할머니*에게* 보내는 책을 써서 바로 배송)
- 디스패치 본문에 Markdown / Rich text
- 로컬 디스크 대신 S3/R2 이미지 저장소
- 실제 인증 (Clerk / NextAuth)으로 멀티 유저 모드

---

## 제출 전 검증

- 클린 클론에서 `npm install` 동작
- `npx prisma migrate dev && npx prisma db seed`로 26개의 디스패치와 사진 생성
- `npm run dev`가 http://localhost:3000 에서 깔끔하게 시작
- `npm run build` 통과 (에러 0)
- `npm run lint` 통과
- `.env`는 gitignore됨, `.env.example`이 모든 변수 문서화
- `dev.db`와 `/public/uploads/*`는 gitignore됨 (`.gitkeep` 유지)
- 어디에도 API 키 커밋되지 않음

---

## 라이선스

MIT — **Sweetbook** 채용 과제로 제작. 비공식 프로젝트입니다.

---

> 🇬🇧 **English version:** [README_eng.md](./README_eng.md)
