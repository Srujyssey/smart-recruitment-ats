# TalentHub ATS — Backend

REST API for Project 1 (Smart Recruitment & Applicant Tracking System). Built with Node.js, Express and PostgreSQL, using the supplied database schema.

## 1. Requirements
- Node.js 20 or later
- PostgreSQL 15 or later
- Existing database schema from `database/schema.sql`

## 2. Configure
```bash
npm install
cp .env.example .env
```
Edit `.env` and set `DATABASE_URL` to your PostgreSQL database. Set `JWT_SECRET` to a long random value. Do not commit `.env`.

Create the database (example):
```sql
CREATE DATABASE talenthub;
```
Restore the supplied schema from the backend package root:
```bash
psql -U postgres -d talenthub -f database/schema.sql
```
If your local PostgreSQL/pg_dump version reports an issue with the dump's `\restrict` lines, remove only the `\restrict ...` and `\unrestrict ...` guard lines from a copy and rerun the command. Do not drop/recreate an existing database without backing it up.

## 3. Seed demo accounts
```bash
npm run seed
```
Demo credentials:
| Role | Email | Password |
|---|---|---|
| Admin | admin@talenthub.com | Admin123! |
| HR | hr@talenthub.com | HrDemo123! |
| Candidate | candidate@talenthub.com | Candidate123! |

These are demonstration credentials. Change them before any public deployment. Seed uses bcrypt hashes and resets these three demo passwords each time it is run.

## 4. Start API
```bash
npm run dev
```
API: `http://localhost:5000`
Health check: `GET http://localhost:5000/api/health`

Frontend Vite normally runs at `http://localhost:5173`; `CLIENT_ORIGIN` controls CORS.

## 5. API overview

All protected routes require:
`Authorization: Bearer <token>`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register candidate account |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/jobs` | Public | Search open jobs (`search`, `location`, `type`) |
| GET | `/api/jobs/:id` | Public | Job details |
| POST | `/api/jobs` | Admin/HR | Create job |
| PATCH | `/api/jobs/:id/status` | Admin/HR | Open/close/archive job |
| GET | `/api/applications` | Authenticated | Candidate's own applications or staff application list |
| POST | `/api/applications` | Candidate | Apply to an open job |
| PATCH | `/api/applications/:id/status` | Admin/HR | Move through controlled pipeline |
| GET | `/api/applications/:id/history` | Owner or staff | Application audit history |
| GET | `/api/hr/dashboard` | Admin/HR | Recruitment counts and pipeline |
| GET | `/api/hr/candidates` | Admin/HR | Candidate list |
| GET/POST | `/api/hr/interviews` | Admin/HR | List/create interviews |
| GET/POST | `/api/hr/offers` | Admin/HR | List/create offers |
| PATCH | `/api/hr/offers/:id/status` | Admin/HR | Update offer status |
| GET | `/api/hr/users` | Admin/HR | List users |
| GET/PUT | `/api/candidate/profile` | Candidate | Read/update own profile |
| POST | `/api/candidate/resume` | Candidate | Upload PDF resume (`multipart/form-data`, field `resume`) |
| GET | `/api/candidate/resume/:id/download` | Owning candidate | Download own resume |
| GET | `/api/candidate/notifications` | Candidate | Own notifications |
| PATCH | `/api/candidate/notifications/:id/read` | Candidate | Mark own notification read |

Application stages are `Applied → Screening → Interview → Selected → Offered`; rejection is permitted from active stages. Each transition is recorded in `application_status_history` and `activity_logs`.

## 6. Frontend integration
The current frontend is a Vite/React prototype with demo/local state. The API is a separate service; connect forms and pages by calling the endpoints above. The frontend repository should call these endpoints; its helper can be kept in the frontend repository. Configure `VITE_API_URL=http://localhost:5000/api` in the frontend `.env`.

## 7. Security notes and known limitations
- Passwords are stored with bcrypt; JWTs expire according to `JWT_EXPIRES_IN`.
- Role checks run on the API, not just in the UI.
- SQL values are parameterized and request bodies are validated with Zod.
- Resume files are stored outside the public web root and only the owning candidate can download through this API. HR resume review/download UI is not yet implemented.
- Resume upload accepts PDF only and applies a size limit.
- Notifications are stored in-app. SMTP/email delivery, retry queues, offer-letter PDF generation, onboarding task endpoints, interview feedback endpoints, and automated test suites remain follow-up work.
- Before production: add refresh-token/session revocation, stronger audit coverage, CSRF strategy if cookies are adopted, malware scanning for uploads, retention/deletion workflows, HTTPS, monitoring, and comprehensive authorization/integration tests.
- Use only synthetic candidate information in demos. Never commit uploaded resumes, `.env`, or production data.
