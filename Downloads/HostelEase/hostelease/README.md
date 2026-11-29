# HostelEase – Hostel Room Allocation and Complaints

MERN project: wardens allocate hostel rooms, students raise and track maintenance complaints.

**Backend:** express, mongoose, dotenv, bcrypt, jsonwebtoken, cors
**Frontend:** react, react-router-dom, Fetch API, Context API (Vite)

## Run (needs Node 18+ and MongoDB running locally)

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env      # (a ready .env is already included, never commit it)
npm run seed              # creates demo users, a hostel and 10 rooms
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

## Demo logins (created by `npm run seed`)

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@hostelease.com     | Admin@123   |
| Warden  | warden@hostelease.com    | Warden@123  |
| Student | student@hostelease.com   | Student@123 |

Students can also self-register at `/register`. Wardens are created only by the admin (Users page).

## Demo flow (for viva)
1. Login as **student** → request a vacant room → raise a complaint.
2. Login as **warden** → Allocations → Allot the request; Complaints → change status to in progress / resolved; Dashboard shows aggregation stats.
3. Student → vacate the room; warden dashboard occupancy updates.
4. Login as **admin** → Users → create a warden.

## Mandatory requirements checklist

| Requirement | Where |
|---|---|
| MVC structure (models, controllers, routes, middleware, config) | `backend/src/*` |
| `.env`, never committed | `backend/.env`, `.gitignore`, `.env.example` |
| bcrypt hashing + JWT access & refresh tokens | `models/User.js`, `controllers/authController.js` (refresh token rotation, hash stored in DB, logout revokes) |
| Protected route + RBAC route | `middleware/auth.js` (`protect`, `authorize`); e.g. `routes/userRoutes.js` admin only |
| Mongoose schemas with validation + relationships | `models/*` (Room→Hostel, Allocation→User/Room, Complaint→User/Room) |
| Aggregation pipeline + index | `controllers/statsController.js` (`$group`, `$lookup`, `$project`); indexes in `Room`, `Allocation` (partial unique), `Complaint` |
| Centralised error middleware, proper status codes | `middleware/errorHandler.js` (400/401/403/404/409/500) |
| REST API tested with Postman | `backend/postman/HostelEase.postman_collection.json` |
| React: routing, controlled forms, Context API, protected pages | `frontend/src` (`App.jsx`, `AuthContext.jsx`, `ProtectedRoute.jsx`, all pages) |

## Features
- Roles: student, warden, admin
- Hostel → block → room management with capacity check (atomic increment, cannot exceed capacity, cannot lower below occupancy)
- Room request → allot / reject → vacate flow (one active request per student, enforced by a partial unique index)
- Complaint ticket with category, priority, status (open / in_progress / resolved) and warden remarks
- Warden dashboard: open complaints, vacant rooms, occupancy per hostel, complaints per category (aggregation)

## Postman
Import `backend/postman/HostelEase.postman_collection.json`. Run the folders in order (1 → 8). Login requests save tokens and ids into collection variables automatically. Run `npm run seed` first.

## API summary
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /login, /refresh | public |
| POST | /api/auth/logout, GET /api/auth/me | logged in |
| POST/GET | /api/users/warden, /api/users | admin |
| GET | /api/hostels, /api/rooms (?vacant=true) | logged in |
| POST/PATCH/DELETE | /api/hostels, /api/rooms | warden, admin |
| POST, GET /me, PATCH /:id/cancel | /api/allocations | student |
| GET, PATCH /:id/allot, /:id/reject | /api/allocations | warden, admin |
| PATCH /:id/vacate | /api/allocations | student (own), warden, admin |
| POST, GET /me | /api/complaints | student |
| GET, PATCH /:id | /api/complaints | warden, admin |
| GET | /api/stats | warden, admin |
