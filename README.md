# Project Management & Collaboration Tool

A full-stack project management application built with Node.js, Express, MongoDB, React, Redux Toolkit, and Tailwind CSS.

---

## Features

- **Auth** — Register/Login, JWT access tokens (15 min) + refresh tokens (7 days), server-side revocation on logout
- **Projects** — Create, update, delete, invite team members, role-based access (owner / admin / member)
- **Boards** — Kanban boards inside projects
- **Tasks** — Title, description, status, priority, due date, assignee, tags, activity history
- **Drag & Drop** — Move tasks between Kanban columns (optimistic UI)
- **Comments** — Add/delete comments on tasks
- **Search & Filter** — Full-text search, filter by status / priority / assignee / due date
- **Swagger UI** — Interactive API docs at `http://localhost:5000/api-docs`

---

## Prerequisites

- Node.js >= 18
- MongoDB running locally (default: `mongodb://localhost:27017/pm_tool`)

---

## Getting Started

### 1. Backend

```bash
cd backend
cp .env.example .env   # edit secrets if needed
npm install
npm run dev
```

Server starts at **http://localhost:5000**
Swagger UI: **http://localhost:5000/api-docs**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at **http://localhost:5173**

---

## Environment Variables

### `backend/.env`

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL (e.g. `15m`) |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL (e.g. `7d`) |
| `CLIENT_URL` | Frontend URL for CORS allowlist |

### `frontend/.env`

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL |

---

## API Overview

Base URL: `http://localhost:5000/api/v1`

| Resource | Endpoints |
|----------|-----------|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/me`, `PATCH /auth/me/password` |
| Projects | `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id`, `POST /projects/:id/invite`, `DELETE /projects/:id/members/:userId`, `PATCH /projects/:id/members/:userId/role` |
| Boards | `GET/POST /projects/:projectId/boards`, `GET/PATCH/DELETE /projects/:projectId/boards/:boardId` |
| Tasks | `GET/POST /projects/:projectId/boards/:boardId/tasks`, `GET/PATCH/DELETE .../tasks/:taskId`, `PATCH .../tasks/:taskId/move` |
| Search | `GET /projects/:projectId/tasks/search?q=&status=&priority=&assignedTo=&dueBefore=&dueAfter=` |
| Comments | `GET/POST /tasks/:taskId/comments`, `PATCH/DELETE /tasks/:taskId/comments/:commentId` |

See full docs at `/api-docs` (Swagger UI).

---

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express 4
- **Database**: MongoDB + Mongoose 8
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit
- **Docs**: swagger-jsdoc + swagger-ui-express

### Frontend
- **Framework**: React 18 + Vite
- **State**: Redux Toolkit
- **Router**: React Router v6
- **HTTP**: Axios (with silent token refresh interceptor)
- **Drag & Drop**: @hello-pangea/dnd
- **Forms**: react-hook-form
- **Styling**: Tailwind CSS v3
- **Date utils**: date-fns

---

## Architecture Decisions

- **Activity history embedded in Task** — task activity is always read together with the task, embedding avoids joins and keeps reads fast
- **Refresh token stored in DB** — enables server-side revocation on logout; rotated on every use
- **Optimistic drag-and-drop** — Redux state updates immediately, API call happens in background; state reverts on failure
- **Centralized error handling** — all errors flow through `errorHandler.js` middleware; `ApiError` distinguishes operational vs programmer errors
- **Consistent response shape** — every response follows `{ success, message, data, pagination? }`
- **Role resolution per-request** — `requireRole` middleware reads the user's role from `Project.members` for the specific project in the request params, preventing stale role caching
