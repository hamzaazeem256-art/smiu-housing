# SMIU Society Maintanance Management System

A beginner-friendly but professional final year project style full-stack website.

- **Frontend:** Next.js (App Router, responsive UI)
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas

## Main Features

- Separate login for **Admin** and **Resident**
- Admin dashboard for:
  - resident and flat management
  - monthly maintenance bill generation
  - payment status tracking (paid/unpaid)
  - additional services and service assignments
- Resident dashboard for:
  - own flat details
  - own bills
  - own service usage

## Project Structure

```
my-app/
  app/
    admin/page.tsx
    login/page.tsx
    register/page.tsx
    user/page.tsx
  components/
    Navbar.tsx
    DashboardCard.tsx
  lib/
    api.ts
    auth.ts
  backend/
    .env.example
    src/
      config/db.js
      controllers/
      middleware/
      routes/
      app.js
      server.js
```

## Database Setup

1. Make a backend env file:
   - Copy `backend/.env.example` to `backend/.env`
   - Add `MONGODB_URL` and `JWT_SECRET`
2. Start backend:
   - It will auto-connect to MongoDB on startup

## Frontend Env Setup

1. Copy `.env.example` to `.env.local`
2. Confirm:
   - `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api`

## Install Dependencies

From project root:

```bash
npm install
```

From backend folder:

```bash
cd backend
npm install
```

## Run Project

Open two terminals:

Terminal 1 (backend):

```bash
cd backend
npm run dev
```

Terminal 2 (frontend):

```bash
npm run dev
```

Now open:
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend health check: [http://localhost:5000/api/health](http://localhost:5000/api/health)

## Important API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET/POST /api/flats`
- `POST /api/bills/generate`
- `GET /api/bills`
- `GET /api/bills/my`
- `PATCH /api/bills/:id/status`
- `GET/POST /api/services`
- `POST /api/services/assign`
- `GET /api/services/usage`
- `GET /api/services/my-usage`

## Notes

- Monthly maintenance amount is auto-calculated from flat type:
  - 1-room: 2000
  - 2-rooms: 3000
  - 3-rooms: 4000
  - 4-rooms: 5000
  - 5-rooms: 6000
- Services can include generator, cleaning, or any custom service.
