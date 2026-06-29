# DevJobs Platform

A platform connecting software developers (**Candidates**) with **Employers**: candidates
browse and apply for jobs, upload documents, bookmark listings and track applications;
employers post jobs, review applicants and schedule interviews.

See [CLAUDE.md](CLAUDE.md) for engineering guidelines and [REQUIREMENTS.md](REQUIREMENTS.md)
for the full domain model, views and API.

## Stack

- **Frontend:** React + TypeScript + React Router v6 + Vite (Clean Architecture, feature-based)
- **Backend:** Node.js + Express + TypeScript (layered: routes → controllers → services → models)
- **Database:** MongoDB via Mongoose
- **Auth:** JWT with Express middleware + role-based access control

## Prerequisites

- Node.js 18+
- A running MongoDB instance (local `mongodb://127.0.0.1:27017` or a connection string)

## Setup & run

### 1. Backend

```bash
cd server
npm install
cp .env.example .env   # adjust MONGO_URI / JWT_SECRET if needed
npm run dev            # http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

The Vite dev server proxies `/api` to the backend on port 5000.

## Project layout

```
server/   Express API — config, models, middleware, services, controllers, routes
client/   React SPA — features/<name>/{domain,data,presentation}, shared/, core/
```

## Roles & quick tour

1. Register as an **Employer** (a company is created for you) → **Post a job** from the dashboard.
2. Register as a **Candidate** → upload a CV in **Profile** → browse **Jobs** → **Apply**.
3. Employer reviews the application (`/application/:id`), updates status, and **schedules an
   interview**; the candidate **accepts/declines** it.
