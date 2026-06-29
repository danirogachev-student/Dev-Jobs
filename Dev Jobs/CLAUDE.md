# Dev Jobs

A platform where employers post job offers and candidates apply for them.

The guiding principle for the whole project is **keep it as simple as possible**. Build the
minimum that satisfies the requirements cleanly. Avoid premature abstractions, extra
libraries, and speculative features.

## Tech Stack

- **Frontend:** React with **TypeScript**
- **Backend:** Node.js + **Express.js** with **TypeScript**
- **Database:** MongoDB (use Mongoose for schema/model definitions)
- **Routing (frontend):** React Router **v6**
- **Authentication:** JWT-based auth implemented with Express **middleware**

Use TypeScript everywhere — both client and server. Avoid `any`; prefer explicit types and
shared types where it reduces duplication.

## Core Principles

### Clean Architecture
Organize code by **feature**, and within each feature separate it into three layers with a
strict dependency direction: **presentation → domain → data**. Inner layers must not know
about outer layers — the domain layer never imports from presentation or data.

- **Domain layer** — the core of the feature. Holds entities/models (plain TypeScript types),
  and the contracts (interfaces) and use cases that describe *what* the feature does. No
  framework, no HTTP, no React — pure business logic and types.
- **Data layer** — implements the domain's contracts. Knows *how* data is fetched and
  persisted: API/HTTP calls, repositories, DTOs, and mapping between API responses and domain
  models.
- **Presentation layer** — the UI. React components, pages, hooks, and local view state. Calls
  the domain's use cases (which are backed by the data layer) and never talks to the API
  directly.

Dependencies point inward only: presentation depends on domain, data depends on domain, and
domain depends on nothing. This keeps features self-contained, swappable, and testable.

### Separation of Concerns
This is the most important architectural rule. Each part of the system has one clear
responsibility and does not leak into others.

**Backend layers:**
- **Routes** — define endpoints and wire them to controllers. No business logic here.
- **Controllers** — handle the request/response cycle: read input, call services, send the
  response. No direct database access.
- **Services** — contain business logic. Call models/data layer. Framework-agnostic
  (no `req`/`res` here).
- **Models** — Mongoose schemas and data access only.
- **Middleware** — cross-cutting concerns (auth, validation, error handling).

**Frontend:** the client follows Clean Architecture (see above) — each feature is split into
`domain`, `data`, and `presentation`. Anything genuinely shared across features (UI kit,
router, app shell, common types) lives in a top-level `shared`/`core` area, not inside a
feature.

Do not mix these layers. A controller should never run a Mongoose query directly; a React
component should never call `fetch` directly.

### Authentication (JWT + Middleware)
- On login/register, issue a signed JWT containing the user id and role.
- Protect routes with an **auth middleware** that verifies the token and attaches the user to
  the request.
- Authorize by role where needed (e.g. only employers can post jobs, only candidates can
  apply) — handled in middleware or services, not scattered in controllers.
- Store the JWT secret and other secrets in environment variables, never in code.

### Routing (React Router v6)
- Use React Router v6 patterns: `createBrowserRouter` / `<Routes>` + `<Route>`, `element`
  prop, `useNavigate`, `useParams`.
- Implement protected routes (redirect unauthenticated users to login) as a reusable wrapper.

## Suggested Project Structure

```
/client                 # React + TypeScript frontend (Clean Architecture, feature-based)
  /src
    /features
      /<feature>            # e.g. auth, jobs, applications
        /domain             # entities, contracts (interfaces), use cases
        /data               # repositories, API calls, DTOs, mappers
        /presentation       # components, pages, hooks, view state
    /shared                 # cross-feature: UI kit, types, helpers
    /core                   # app shell, router, providers, config
/server                 # Node + Express + TypeScript backend
  /src
    /routes
    /controllers
    /services
    /models             # Mongoose schemas
    /middleware
    /types
    /config             # db connection, env config
```

## Conventions

- Keep functions small and single-purpose.
- Validate input at the boundary (middleware or controller) before it reaches services.
- Use a centralized error-handling middleware; controllers throw/forward errors rather than
  handling them inline.
- Use environment variables for all configuration and secrets (`.env`, never committed).
- Consistent naming: `camelCase` for variables/functions, `PascalCase` for components and
  types/models.
- Return meaningful HTTP status codes and a consistent JSON response shape.

## Roles

- **Employer** — can create, edit, and delete their own job offers, and view applications.
- **Candidate** — can browse job offers and apply to them.
