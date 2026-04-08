# TalentBridge Frontend

Production-grade React frontend for the TalentBridge job portal platform.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript (strict) |
| Styling | Tailwind CSS + custom design system |
| State | Redux Toolkit |
| Routing | React Router v6 |
| Forms | React Hook Form + Zod |
| HTTP | Axios with interceptors + auto token refresh |
| Build | Vite |
| Deploy | Nginx + Docker |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Backend running at `http://localhost:8080` (see main project README)

### Development

```bash
# Install dependencies
npm install

# Start dev server (proxies /api to localhost:8080)
npm run dev
# → http://localhost:3000
```

### Production Build

```bash
npm run build
npm run preview
```

### Docker

```bash
# Build and run standalone
docker build -t talentbridge-frontend .
docker run -p 3000:80 talentbridge-frontend

# Or add to existing docker-compose (see docker-compose.frontend.yml)
```

---

## Features

### For Job Seekers
- Browse & search jobs with filters (type, level, location, remote, category, salary)
- View full job details with one-click apply
- Upload resume during application
- Cover letter support
- Track all applications with live status updates
- Withdraw applications

### For Recruiters
- Post and manage job listings
- Edit job details and status
- View all applicants per job
- Update application status (review → shortlist → interview → offer/reject)
- Add notes to applicants

### For Admins
- Platform analytics dashboard
- User management (activate/deactivate/delete)
- Overview of all users by role

### Common
- JWT auth with automatic refresh token rotation
- Role-based routing & UI
- Dark / Light theme (persisted)
- Responsive mobile-first design
- Toast notifications
- Loading skeletons
- Error boundaries

---

## Project Structure

```
src/
├── core/
│   ├── api/
│   │   ├── axios.ts          # Axios instance + JWT interceptor + token helpers
│   │   └── services.ts       # All API service functions + TypeScript types
│   └── guards/
│       └── RouteGuards.tsx   # ProtectedRoute + PublicOnlyRoute
├── store/
│   ├── index.ts              # Redux store
│   └── slices/
│       ├── authSlice.ts      # Auth state + thunks
│       ├── jobsSlice.ts      # Jobs state + thunks
│       ├── applicationsSlice.ts
│       └── uiSlice.ts        # Dark mode, sidebar
├── shared/
│   ├── components/ui/        # Reusable UI components
│   ├── hooks/redux.ts        # Typed useAppDispatch / useAppSelector
│   └── utils/helpers.ts      # Formatters, constants, debounce
├── layouts/
│   ├── MainLayout.tsx
│   ├── Navbar.tsx
│   └── Footer.tsx
├── features/
│   ├── auth/                 # Login, Register pages
│   ├── jobs/                 # Home, Jobs listing, Job detail, Post/Edit job, Recruiter jobs
│   ├── applications/         # Job seeker tracker, Recruiter inbox
│   ├── profile/              # Profile + password change
│   └── admin/                # Admin dashboard
└── styles/
    └── globals.css           # Tailwind + custom component classes
```

---

## Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8080   # Backend API Gateway URL
VITE_APP_NAME=TalentBridge
VITE_APP_VERSION=1.0.0
```

---

## API Integration

All API calls go through the API Gateway at port `8080`.

| Service | Base Path |
|---|---|
| Auth | `/api/v1/auth/**`, `/api/v1/users/**` |
| Jobs | `/api/v1/jobs/**` |
| Applications | `/api/v1/applications/**` |
| Files | `/api/v1/files/**` |
| Admin | `/api/v1/admin/**` |

The Axios interceptor automatically:
- Attaches `Authorization: Bearer <token>` to every request
- Refreshes expired tokens via `/api/v1/auth/refresh`
- Queues concurrent requests during refresh
- Redirects to `/login` if refresh fails

---

## Running the Full Stack

1. Start the backend (from main project root):
   ```bash
   docker compose up --build
   ```

2. Start the frontend (from this directory):
   ```bash
   npm install && npm run dev
   ```

3. Visit `http://localhost:3000`

Default admin credentials (seeded by backend):
- Email: `admin@talentbridge.com`
- Password: `Admin@123`
