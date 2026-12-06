# Task API

REST API for a personal task list. Every user can see and change only their own tasks.

**Stack:** Node.js, TypeScript, Express, PostgreSQL (in Docker), JWT, zod.

## Features

- Registration and login with JWT authentication
- CRUD for tasks, scoped to the authenticated user
- Input validation with zod
- Parameterized SQL queries (no string concatenation)
- PostgreSQL runs via Docker Compose; the schema is created automatically on first start

## Getting started

Requirements: Node.js, Docker Desktop, Git.

```powershell
git clone https://github.com/Nazarchona/task-api.git
cd task-api
Copy-Item .env.example .env
```

Open `.env` and set your own values (at least `DB_PASSWORD` and `JWT_SECRET`). Then:

```powershell
docker compose up -d
npm install
npx ts-node src/index.ts
```

The server starts on http://localhost:3000.

## API

| Method | Path | Body | Description |
|--------|------|------|-------------|
| POST | /auth/register | `{ "email", "password" }` (password: min 8 chars) | Create a user |
| POST | /auth/login | `{ "email", "password" }` | Returns a JWT in the `token` field |
| GET | /tasks | | List your tasks |
| GET | /tasks/:id | | Get one task |
| POST | /tasks | `{ "title" }` | Create a task (201) |
| PATCH | /tasks/:id | `{ "title"?, "done"? }` | Update a task |
| DELETE | /tasks/:id | | Delete a task (204) |

All `/tasks` routes require the header `Authorization: Bearer <token>`.
A task that does not exist or belongs to another user returns 404.

## Notes

- Secrets live in `.env`, which is not committed. `.env.example` lists the required variables.
- The database port is bound to `127.0.0.1` only.