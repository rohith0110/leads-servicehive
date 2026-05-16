# GigFlow – Smart Leads Dashboard

A full-stack **Lead Management Dashboard** built with the **MERN stack in
TypeScript**. It covers JWT authentication, role-based access control,
CRUD for leads, advanced multi-filter search with debounced input,
backend pagination, CSV export, dark mode, and a fully responsive UI.

> Built for the ServiceHive Full Stack Internship assignment.

---

## ✨ Features

### Authentication

- JWT-based register / login with `bcrypt` password hashing
- Auth middleware + protected routes (frontend & backend)
- Session persistence and graceful token expiry handling

### Role-Based Access Control (RBAC)

- **Admin** – sees and manages **every** lead; can **delete** leads
- **Sales User** – sees and manages only the leads they **own**; cannot delete
- Enforced on the backend (middleware) _and_ reflected in the UI

### Leads Management (CRUD)

- Create / view / update / delete leads
- Fields: Name, Email, Status (`New`, `Contacted`, `Qualified`, `Lost`),
  Source (`Website`, `Instagram`, `Referral`), Notes, Created At
- List view + single lead detail view

### Advanced Filtering & Search

- Filter by **Status** and **Source**
- **Debounced** search by name or email (450 ms)
- Sort by **Latest** / **Oldest**
- All filters compose together and combine with pagination

### Pagination

- Backend pagination using `skip` + `limit` (10 records/page)
- Full pagination metadata in every list response

### UX

- Responsive across mobile / tablet / desktop (table ⇄ stacked cards)
- Loading skeletons, empty states, error states with retry
- Client + server form validation
- **CSV export** that respects the active filters
- **Dark mode** (system-aware, persisted)
- Toast notifications

### API

- RESTful structure, correct status codes
- Centralized error handler + consistent response envelope
- Zod request validation on every endpoint
- `helmet`, CORS all-list and rate limiting

---

## 🧱 Tech Stack

| Layer      | Tech                                                         |
| ---------- | ------------------------------------------------------------ |
| Frontend   | React 18, TypeScript, Vite, TailwindCSS, React Router, Axios |
| Backend    | Node.js, Express, TypeScript, Mongoose                       |
| Database   | MongoDB                                                      |
| Auth       | JWT, bcryptjs                                                |
| Validation | Zod (frontend & backend)                                     |
| Tooling    | pnpm, ESLint, Docker, Docker Compose                         |

---

## 📁 Project Structure

```plaintext
leads/
├── backend/
│   └── src/
│       ├── config/        # env validation, DB connection
│       ├── controllers/   # request handlers
│       ├── middleware/     # auth, rbac, validation, error handler
│       ├── models/         # Mongoose schemas (User, Lead)
│       ├── routes/         # route definitions
│       ├── services/       # business logic
│       ├── types/          # shared types & enums
│       ├── utils/          # ApiError, logger, csv, seed
│       ├── validators/     # Zod schemas
│       ├── app.ts          # express app
│       └── server.ts       # bootstrap
├── frontend/
│   └── src/
│       ├── api/            # typed API clients
│       ├── components/     # ui / layout / leads (reusable)
│       ├── context/        # Auth & Theme providers
│       ├── hooks/          # useAuth, useTheme, useDebounce
│       ├── lib/            # axios instance & error helpers
│       ├── pages/          # route pages
│       ├── routes/         # route guards
│       └── types/          # shared types
├── docker-compose.yml
├── API.md                  # full API documentation
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

| Tool    | Version | Notes                                                          |
| ------- | ------- | -------------------------------------------------------------- |
| Node.js | ≥ 20    | Tested on Node 20 LTS                                          |
| pnpm    | ≥ 9     | `npm install -g pnpm`                                          |
| MongoDB | —       | Local, MongoDB Atlas, **or** skip it entirely (in-memory mode) |

### Step 1 — Clone & enter the project

```bash
git clone <repository-url>
cd leads
```

### Step 2 — Choose how to run the database

The backend connects to whatever `MONGODB_URI` points to. Pick one:

| Option                               | When to use                    | What to set in `backend/.env`                      |
| ------------------------------------ | ------------------------------ | -------------------------------------------------- |
| **A. MongoDB Atlas / local MongoDB** | You have a connection string   | `MONGODB_URI=<your-uri>` and `USE_MEMORY_DB=false` |
| **B. In-memory (zero setup)**        | No DB available; quickest demo | `USE_MEMORY_DB=true` (auto-seeds on boot)          |

### Step 3 — Backend

```bash
cd backend
cp .env.example .env          # then edit the values (see table above)
pnpm install
```

Run with your database (Option A):

```bash
pnpm seed                     # one-time: create demo users + sample leads
pnpm dev                      # http://localhost:5000
```

Or run with the zero-setup in-memory database (Option B — auto-seeds, no `pnpm seed` needed):

```bash
pnpm dev:memory
```

### Step 4 — Frontend

In a **second terminal**:

```bash
cd frontend
cp .env.example .env          # default values work for local dev
pnpm install
pnpm dev
```

Open **<http://localhost:5173>**.

### Step 5 — Log in

| Role  | Email               | Password    | Capabilities                      |
| ----- | ------------------- | ----------- | --------------------------------- |
| Admin | `admin@gigflow.dev` | `Admin@123` | Full access to all leads + delete |
| Sales | `sales@gigflow.dev` | `Sales@123` | Manage own leads (no delete)      |

> These accounts are created by `pnpm seed` (Option A) or automatically
> on startup in `dev:memory` mode (Option B). You can also register a
> new account from the UI.

---

## 🐳 Docker (mandatory deliverable)

`docker-compose.yml` provisions **MongoDB + backend + frontend** as one
stack. With Docker Desktop running, from the project root:

```bash
docker compose up --build
```

| Service  | URL                            |
| -------- | ------------------------------ |
| Frontend | <http://localhost:8080>        |
| Backend  | <http://localhost:5000>        |
| MongoDB  | localhost:27017 (in-container) |

Stop with `Ctrl+C`, then `docker compose down`. Override `JWT_SECRET`
via your environment for anything beyond local use.

---

## 📜 Available Scripts

**Backend** (`/backend`)

| Script            | Description                              |
| ----------------- | ---------------------------------------- |
| `pnpm dev`        | Dev server (watch) using `MONGODB_URI`   |
| `pnpm dev:memory` | Dev server with in-memory MongoDB + seed |
| `pnpm build`      | Compile TypeScript to `dist/`            |
| `pnpm start`      | Run the compiled server                  |
| `pnpm seed`       | Seed demo users & leads                  |
| `pnpm typecheck`  | Type-check without emitting              |
| `pnpm lint`       | ESLint                                   |

**Frontend** (`/frontend`)

| Script         | Description                   |
| -------------- | ----------------------------- |
| `pnpm dev`     | Vite dev server               |
| `pnpm build`   | Type-check + production build |
| `pnpm preview` | Preview the build             |
| `pnpm lint`    | ESLint                        |

---

## 🔌 API

See **[API.md](./API.md)** for the full endpoint reference (request /
response shapes, query params, status codes).

Base URL: `/api/v1`

| Method | Endpoint         | Auth           | Description                  |
| ------ | ---------------- | -------------- | ---------------------------- |
| POST   | `/auth/register` | –              | Register                     |
| POST   | `/auth/login`    | –              | Login                        |
| GET    | `/auth/me`       | Bearer         | Current user                 |
| GET    | `/leads`         | Bearer         | List (filter/search/page)    |
| POST   | `/leads`         | Bearer         | Create lead                  |
| GET    | `/leads/:id`     | Bearer         | Lead details                 |
| PATCH  | `/leads/:id`     | Bearer         | Update lead                  |
| DELETE | `/leads/:id`     | Bearer (Admin) | Delete lead                  |
| GET    | `/leads/export`  | Bearer         | CSV export (honours filters) |

---

## ✅ Responsive / Smoke Verification

A Playwright script drives a real Chromium browser through the core
hiring workflow (login → dashboard → leads → filter → search → create →
dark mode) and asserts there is **no horizontal overflow** at mobile
(375px), tablet (768px) and desktop (1440px), capturing screenshots for
each.

```bash
# with backend (pnpm dev:memory) and frontend (pnpm dev) running:
cd frontend
pnpm verify:responsive     # screenshots → frontend/e2e/screenshots/
```

---

## 🔐 Environment Variables

See [`backend/.env.example`](./backend/.env.example) and
[`frontend/.env.example`](./frontend/.env.example). No secrets are
committed.

---

## 📝 License

MIT — built as an assignment submission.
