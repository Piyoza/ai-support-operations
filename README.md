# AI Support Operations Portal

Enterprise internal platform for support requests, project intake, task tracking, evidence management, reporting, and handover documentation — with role-based dashboards and optional OpenAI automation.

## Features

- **Authentication**: JWT login/register, forgot/reset password, Admin & User roles
- **User portal**: Submit requests, track progress, upload evidence, generate reports (PDF/CSV)
- **Admin portal**: Manage all requests, assign staff, user management, analytics (Recharts), AI insights
- **Real-time**: Socket.io notifications on assignments and new requests
- **Audit**: Activity logs and request timelines
- **AI** (optional): Auto-summarize, classify, suggest priority, generate handover docs

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS, ShadCN-style UI (Radix), React Router, Axios, Recharts |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Auth | JWT, bcrypt |
| Files | Multer (local uploads) |
| Real-time | Socket.io |

## Prerequisites

- Node.js 18+
- MongoDB 6+ (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Quick Start

### 1. Clone and configure

```bash
cd "AI Project"
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/ai-support-ops
JWT_SECRET=your-secret-key
CLIENT_URL=http://localhost:5173
# Optional:
OPENAI_API_KEY=sk-...
```

### 2. Backend

```bash
cd backend
npm install
npm run seed    # Creates demo users and sample requests
npm run dev     # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173
```

### Admin access

- **Admin login**: http://localhost:5173/login?portal=admin (or `/admin/login`)
- **Admin sign up**: http://localhost:5173/register?portal=admin — requires setup code (default: `AdminSetup2024!`)
- Use the **Admin Portal** tab on login/register pages

### Demo accounts (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@supportops.com | Admin123! |
| User | jane@supportops.com | User123! |

## Project Structure

```
AI Project/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, upload, errors
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # AI, email, reports, notifications
│   │   ├── seed/           # Sample data
│   │   └── server.js
│   └── uploads/            # File storage (created at runtime)
└── frontend/
    └── src/
        ├── components/     # UI, layout, charts, tables
        ├── contexts/       # Auth, theme, toast
        ├── hooks/          # Socket.io
        ├── pages/          # Auth, user, admin views
        ├── services/       # API client
        └── lib/            # Utilities
```

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| GET | `/api/requests` | List requests (filtered by role) |
| POST | `/api/requests` | Create request (multipart) |
| GET | `/api/requests/stats/dashboard` | Dashboard analytics |
| PATCH | `/api/requests/:id` | Update (admin) |
| POST | `/api/evidence` | Upload evidence |
| POST | `/api/reports/generate` | Generate report |
| GET | `/api/reports/:id/export?format=pdf\|csv` | Export |
| GET | `/api/ai/insights` | AI dashboard (admin) |

## Production Notes

1. Set strong `JWT_SECRET` and use HTTPS
2. Use MongoDB Atlas or managed MongoDB with backups
3. Configure `SMTP_*` for email notifications
4. Consider Cloudinary or S3 instead of local `uploads/`
5. Set `OPENAI_API_KEY` for full AI features
6. Build frontend: `cd frontend && npm run build` — serve `dist/` behind nginx or similar

## License

MIT — Internal use / educational project.
