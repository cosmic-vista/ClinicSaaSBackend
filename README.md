# ClinicWeb (MedaX) — Project Documentation

## Overview
ClinicWeb (UI name: **MedaX**) is a small full‑stack clinic web app with:
- **Role-based accounts**: patient / doctor (and some admin-only endpoints)
- **Appointments**: patients book; doctors review and update statuses
- **Reports**: patients upload PDF reports; server extracts text and generates an AI summary
- **AI Doc (symptom triage)**: patients describe symptoms; server returns urgency + guidance (Gemini)

Repo layout:
- `frontend/ClinicSaaS/` — React UI (Vite + Tailwind)
- `backend/` — Node/Express API (MongoDB + JWT cookie sessions)

---

## Tech stack
### Frontend
- **React 19** + **React Router**
- **Vite** (dev server + build)
- **TailwindCSS**
- **Axios** (API client)
- **react-hook-form** (forms)
- **Google OAuth** (`@react-oauth/google`)

### Backend
- **Node.js** + **Express**
- **MongoDB + Mongoose**
- **JWT auth** stored in **httpOnly signed cookies**
- **CORS** + **Helmet** (basic security hardening)
- **multer** for PDF uploads, **pdf-parse** for text extraction
- **Gemini** (`@google/generative-ai`) for:
  - report summarization
  - symptom triage
- **express-rate-limit** to rate-limit login + AI + uploads

---

## How it works (high level)
### Authentication & roles
- Backend creates a JWT and attaches it as a **signed httpOnly cookie** called `token`.
- Frontend uses `withCredentials: true` so the cookie is sent automatically.
- `GET /api/auth/me` is used to restore the logged-in user on page refresh.
- Protected API routes require `projectAuth` middleware and some require `authorize(role...)`.

### Frontend ↔ Backend in development
Frontend uses a Vite proxy so calls to `/api/*` go to the backend.
- Frontend dev origin: `http://localhost:5173`
- Backend dev origin: `http://localhost:5000`
- Proxy makes requests **same-origin style** from the browser’s perspective, so auth cookies work reliably.

### AI features
Backend Gemini integration lives in:
- `backend/src/services/gemini.service.js`

There are two AI capabilities:
- **Triage**: returns JSON with `urgencyLevel`, `explanation`, `suggestedDepartment`, `possibleConditions`
- **Report summary**: returns JSON with `keyFindings`, `abnormalValues`, `recommendedFollowUp`

The service enforces output structure validation and falls back to safe default messages if Gemini fails.

---

## Running the project (local)
### Prereqs
- Node.js (LTS recommended)
- A MongoDB connection string
- A Gemini API key

### Backend
From repo root:
```bash
cd backend
npm install
npm run dev
```

Backend runs on `PORT` (default `5000`).

### Frontend
From repo root:
```bash
cd frontend/ClinicSaaS
npm install
npm run dev
```

Frontend runs on Vite (typically `5173`).

---

## Environment variables
### Backend (`backend/.env`)
Required:
- `PORT=5000`
- `MONGO_URI=...`
- `JWT_SECRET=...`
- `JWT_EXPIRES_IN=1d`
- `COOKIE_SECRET=...`
- `GEMINI_API_KEY=...`
- `GOOGLE_CLIENT_ID=...`

Optional:
- `ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173`
- `NODE_ENV=development`

### Frontend (`frontend/ClinicSaaS/.env`)
- `VITE_API_BASE_URL=/api`
- `VITE_GOOGLE_CLIENT_ID=...`

---

## API endpoints (Backend)
Base URL in dev: `http://localhost:5000/api`

### Health
- **GET** `/`  
  Returns `{ success: true, message: "AI Healthcare API is running..." }`

### Auth (`/api/auth`)
- **POST** `/auth/register`  
  Creates a user, sets `token` cookie, returns `{ success, user, token }`
- **POST** `/auth/login`  
  Logs in a local user, sets `token` cookie, returns `{ success, user, token }`
- **POST** `/auth/google`  
  Google login, sets `token` cookie, returns `{ success, user, token }`
- **POST** `/auth/logout`  
  Clears `token` cookie
- **GET** `/auth/me` *(auth required)*  
  Returns current user `{ success: true, user }`

### Doctors (`/api/doctors`)
- **POST** `/doctors/profile` *(auth required, role: doctor)*  
  Create doctor profile (specialization, fee, availability, etc.)
- **GET** `/doctors`  
  List approved doctors
- **GET** `/doctors/approved`  
  List approved doctors (same as above)
- **PATCH** `/doctors/approve/:id` *(auth required, role: admin)*  
  Approve a doctor profile

### Appointments (`/api/appointments`)
- **POST** `/appointments/book` *(auth required, role: patient)*  
  Book an appointment (`doctorId`, `date`, `timeSlot`, `reason`)
- **PATCH** `/appointments/status/:appointmentId` *(auth required, role: doctor/admin)*  
  Update appointment status (`confirmed` or `cancelled`)
- **GET** `/appointments/patient` *(auth required, role: patient)*  
  Patient’s appointments
- **GET** `/appointments/doctor` *(auth required, role: doctor)*  
  Doctor’s appointments

### Reports (`/api/reports`)
- **POST** `/reports/upload` *(auth required, role: patient)*  
  Upload PDF (`multipart/form-data`, field name: `report`)  
  Server extracts text and generates AI summary; returns created report.
- **GET** `/reports/patient` *(auth required, role: patient)*  
  Patient’s own reports
- **GET** `/reports/doctor/:patientId` *(auth required, role: doctor)*  
  Doctor can view a patient’s reports **only if** they have an appointment with that patient
- **GET** `/reports/:id` *(auth required, role: patient)*  
  Get single report (patient’s own)
- **DELETE** `/reports/:id` *(auth required, role: patient)*  
  Delete own report (also deletes file from `uploads/` when possible)

### AI (`/api/ai`) *(auth required)*
Rate-limited.
- **POST** `/ai/triage`  
  Body: `{ symptoms: string }`  
  Returns: `{ success: true, triage: { urgencyLevel, explanation, suggestedDepartment, possibleConditions } }`
- **POST** `/ai/summarize-report`  
  Body: `{ text: string }`  
  Returns: `{ success: true, summary: { keyFindings, abnormalValues, recommendedFollowUp } }`

### Stats (`/api/stats`)
- **GET** `/stats/patient` *(auth required, role: patient)*  
  Returns counts + recent appointments
- **GET** `/stats/doctor` *(auth required, role: doctor)*  
  Returns counts + recent appointments
- **GET** `/stats/doctor/patients` *(auth required, role: doctor)*  
  Returns deduped list of patients from the doctor’s appointments

---

## Frontend pages (rough map)
- Public:
  - `/` — landing page (`src/pages/Home.jsx`)
  - `/login` — login
  - `/register` — register
- Protected (behind `ProtectedRoute`):
  - Patient:
    - `/patient`
    - `/patient/appointments`
    - `/patient/appointments/book`
    - `/patient/reports`
    - `/patient/triage` (AI Doc)
  - Doctor:
    - `/doctor`
    - `/doctor/schedule`
    - `/doctor/patients`

---

## What makes this project different
- **Cookie-based auth with role checks**: the backend protects routes with `projectAuth` + `authorize(...)`.
- **AI is structured + validated**: Gemini responses are requested as JSON and validated; there are safe fallbacks.
- **PDF → text → AI summary pipeline**: upload a PDF, extract text, then generate a patient-friendly summary.
- **Real clinic workflow**: separation between patient and doctor experiences (booking vs schedule management).

---

## Notes / gotchas
- **Do not commit `.env`** files publicly. Rotate keys if leaked.
- AI routes are **auth-protected**. If AI Doc “doesn’t work”, check you’re logged in and cookies are being sent.

