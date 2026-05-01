# TaskFlow - Full Stack Task Management App

TaskFlow is a full stack team task management app with authentication, role-based access (`admin`, `member`), project and task management, assignment workflows, and realtime task updates using Socket.IO.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Zustand, Axios, React Router
- Backend: Node.js, Express, MongoDB (Mongoose), JWT, Socket.IO
- Auth: JWT bearer tokens
- Database: MongoDB Atlas (or local MongoDB)

## Project Structure

```text
Assignment/
├── frontend/          # React + Vite client
├── backend/           # Express API + MongoDB + Socket.IO
└── README.md
```

## Features

- User signup/login with JWT
- Admin and member roles
- Project creation and member assignment
- Task creation and assignment
- Task board with drag-and-drop status updates
- Realtime task updates (create/update/delete)
- Admin members page

## Prerequisites

- Node.js 18+ (recommended: latest LTS)
- npm
- MongoDB connection string

## Environment Variables

### Backend (`backend/.env`)

Create `backend/.env`:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
FRONTEND_URL=http://localhost:5173
NODE_ENV=development

# Optional (used by admin seed script)
ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@taskflow.com
ADMIN_PASSWORD=Admin@123
```

### Frontend (`frontend/.env`)

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5001/api
VITE_SOCKET_URL=http://localhost:5001
```

> If your backend runs on a different port/host, update both values.

## Installation

From project root:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

## Run Locally

Open 2 terminals.

### Terminal 1 - Backend

```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

Frontend default URL: `http://localhost:5173`  
Backend default URL (from env above): `http://localhost:5001`

## Seed Admin User

Run:

```bash
cd backend
npm run seed:admin
```

This creates (or recreates) an admin user using env values (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, etc.).

## Available Scripts

### Root

- `npm install` - installs root dependencies

### Backend

- `npm run dev` - start backend with nodemon
- `npm start` - start backend with node
- `npm run seed:admin` - create admin user

### Frontend

- `npm run dev` - start Vite dev server
- `npm run build` - production build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint

## API Overview

Base URL: `/api`

- Auth: `/auth/register`, `/auth/login`, `/auth/me`
- Projects: `/projects`, `/projects/:id`, `/projects/:id/members`
- Tasks: `/tasks`, `/tasks/:id`, `/tasks/my-tasks`
- Users (admin): `/users`

## Realtime Events (Socket.IO)

Backend emits:

- `taskCreated`
- `taskUpdated`
- `taskDeleted`

Frontend listens and refreshes task/dashboard data accordingly.

## Troubleshooting

- Login works but page redirects back to login:
  - verify `VITE_API_URL` points to backend
  - ensure token is stored in browser local storage
- Realtime not working:
  - verify `VITE_SOCKET_URL` and backend port
  - ensure backend `FRONTEND_URL` includes your frontend origin
- CORS errors:
  - set backend `FRONTEND_URL=http://localhost:5173` (or your active port)
- Cannot assign task to member:
  - ensure user is added to project members

## Security Notes

- Do not commit real credentials in `.env`.
- Rotate `JWT_SECRET` and DB credentials before production deployment.

