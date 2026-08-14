# Northstar Support Deflection MVP

A customer-facing support portal for Northstar Retail Co. — track orders, manage returns, check stock, and get AI-powered FAQ answers. Includes an admin dashboard to manage return statuses.

---

## Quick Start


### Prerequisites
- [Node.js](https://nodejs.org/) v18 or later  
- npm v9 or later

### 1. Install dependencies

```bash
cd northstar-support-mvp/server && npm install
cd ../client && npm install
```

### 2. Seed the database

```bash
cd server && npm run seed
```

### 3. Start the application

## Troubleshooting

If the application does not start:

1. Make sure Node.js v18 or later is installed.
2. Make sure npm v9 or later is installed.
3. Run `npm install` to install dependencies.
4. Run `npm run dev` to start the development server.
5. Check the terminal for any error messages.


**Terminal 1 — Backend (port 4000):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (port 5173):**
```bash
cd client
npx vite
```

Open **http://localhost:5173** in your browser.

---

## Demo Data & Credentials

### Customer verification (new — required to view orders/returns)

| Order # | Customer | Email |
|---------|----------|-------|
| NS1001 | Jane Doe | `jane.doe@example.com` |
| NS1002 | Michael Smith | `michael.smith@example.com` |
| NS1003 | Emily Johnson | `emily.j@example.com` |
| NS1004 | Robert Williams | `rwilliams@example.com` |
| NS1005 | Sarah Brown | `sarah.brown@example.com` |
| NS1006–NS1010 | Various | See seed data |

### Order statuses

| Order # | Status | Return Status |
|---------|--------|---------------|
| NS1001 | Processing | Eligible — Not Started |
| NS1002 | Shipped | Requested |
| NS1003 | In Transit | Item Received |
| NS1004 | Out for Delivery | Not Eligible |
| NS1005 | Delivered | Completed / Refunded |

### Admin Dashboard
- URL: **http://localhost:5173/admin**
- Token: `northstar-admin-2026`

---

## Application Routes

| Path | Description |
|------|-------------|
| `/` | Support Center homepage |
| `/track-order` | Email-verified order tracking |
| `/returns` | Email-verified returns & refunds |
| `/stock` | Product stock availability |
| `/help` | AI FAQ search + accordion |
| `/admin` | Admin dashboard (token-protected) |

---

## API Endpoints

```
GET  /api/health                         Health check

# Verification (required before order/return access)
POST /api/verify                         Verify order + email → returns sessionToken

# Orders (require x-session-token header)
GET  /api/orders/:orderNumber            Get order by number

# Returns (require x-session-token header)
GET  /api/returns/:orderNumber           Get return status
POST /api/returns                        Submit a return request

# Products (public)
GET  /api/products                       List all products
GET  /api/products/:id/stock             Get stock variants

# FAQ
POST /api/faq/search                     Keyword/AI FAQ search

# Admin (require x-admin-token header)
GET  /api/admin/stats                    Dashboard stats
GET  /api/admin/returns                  List all returns with order info
PATCH /api/admin/returns/:id             Update return/refund status
```

---

## Environment Variables

Copy `.env.example` to `.env` in the `server/` folder:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development

# Transactional email — Resend (https://resend.com)
# Get a free API key at resend.com, verify a domain or use onboarding address
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=Northstar Support <support@yourdomain.com>

# AI FAQ — OpenAI (https://platform.openai.com)
# Uses gpt-4o-mini. Falls back to keyword search if not set.
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx

# Admin dashboard token — change this in production!
ADMIN_TOKEN=northstar-admin-2026
```

> Both `RESEND_API_KEY` and `OPENAI_API_KEY` are optional. The app runs fully without them — emails are logged to the console and FAQ uses keyword matching.

---

## Running Tests

```bash
cd server && npm test
```

**26 tests across 5 suites:**
- Verify endpoint (4 tests)
- Order tracking with session auth (5 tests)
- Return status with session auth (3 tests)
- Return submission (5 tests)
- Admin endpoints (5 tests)
- FAQ search (4 tests)

---

## Deployment of project

### Backend → Railway

1. Create a new Railway project and connect the `server/` folder
2. Set environment variables in the Railway dashboard
3. Railway auto-detects `railway.json` — deploy runs `node server.js`

```bash
# railway.json is already configured at server/railway.json
```

### Frontend → Vercel

1. Connect the repo to Vercel, set root to `client/`
2. Build command: `npm run build`  Output: `dist/`
3. Add environment variable: `VITE_API_BASE=https://your-railway-app.up.railway.app`
4. Update `vercel.json` proxy routes to point to your Railway URL

```bash
# vercel.json is at the project root
```

### CORS
Update `CLIENT_ORIGIN` on the server to match your Vercel deployment URL.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS 3, React Router v6 |
| Backend | Node.js, Express 4 |
| Database | SQLite via better-sqlite3 |
| Email | Resend SDK (graceful no-op if key absent) |
| AI FAQ | OpenAI gpt-4o-mini (keyword fallback if key absent) |
| Auth | Session tokens (order verification) + header token (admin) |
| Rate limiting | express-rate-limit |
| Tests | Jest + Supertest |

---

## Project Structure

```
northstar-support-mvp/
├── client/
│   └── src/
│       ├── components/
│       │   ├── VerifyGate.jsx      ← email/order verification form
│       │   ├── FaqSearch.jsx       ← AI-powered FAQ search
│       │   ├── AdminPage.jsx       ← admin dashboard
│       │   ├── OrderStatus.jsx
│       │   ├── StatusTimeline.jsx
│       │   ├── ReturnStatus.jsx
│       │   ├── ReturnForm.jsx
│       │   └── ...
│       └── pages/
│           ├── HomePage.jsx
│           ├── TrackOrderPage.jsx  ← uses VerifyGate
│           ├── ReturnsPage.jsx     ← uses VerifyGate
│           ├── StockPage.jsx
│           ├── HelpPage.jsx        ← uses FaqSearch
│           └── AdminPage.jsx
├── server/
│   ├── controllers/
│   │   ├── verifyController.js     ← email verification + session tokens
│   │   ├── orderController.js
│   │   ├── returnController.js     ← fires Resend email on submission
│   │   ├── adminController.js      ← returns management
│   │   └── faqController.js        ← keyword + OpenAI FAQ search
│   ├── middleware/
│   │   ├── adminAuth.js            ← x-admin-token guard
│   │   └── errorHandler.js
│   ├── services/
│   │   └── emailService.js         ← Resend integration
│   ├── routes/, database/, seed/
│   └── server.js
├── vercel.json                     ← Vercel deployment config
├── .env.example
└── README.md
```
