# MedaX: Healthcare & Appointment Booking Platform
**Interview Preparation & Architecture Guide**

## 1. Executive Summary & Problem Statement
**The Problem:** Traditional clinics and hospitals force patients to waste hours in queues—first to get a ticket, then sitting in crowded waiting rooms just hoping their turn arrives. 
**The Solution:** MedaX is a modern, web-based appointment scheduling platform that eliminates waiting times. Patients can browse certified doctors, pick their preferred date and exact time slot, and simply walk in on schedule. 

## 2. Technology Stack
MedaX is built using the **MERN Stack** (with a slight variation using Vite for the frontend):
* **Frontend:** React.js, React Router, Tailwind CSS, React Hook Form, Axios. Build tool: Vite.
* **Backend:** Node.js, Express.js.
* **Database:** MongoDB (via Mongoose ODM).
* **Authentication:** JWT (JSON Web Tokens) stored securely in HttpOnly cookies, plus Google OAuth integration.

## 3. User Roles & Authorization Logic
The platform utilizes Role-Based Access Control (RBAC) with three distinct user types:
1. **Patient:** Can browse doctors, check availability, book time slots, view past appointments, and access medical reports.
2. **Doctor:** Must be approved by an admin before appearing on the platform. Once approved, they can view their daily schedule, manage appointments, and track patient histories.
3. **Admin:** Has a system-wide view. Approves pending doctor registrations and views global statistics (total users, total appointments, etc.).

### Security & Routing Logic:
* **Backend:** Routes are protected by a `projectAuth` middleware (which verifies the JWT cookie) and an `authorize` middleware (which checks if `req.user.role` matches the required role).
* **Frontend:** A `<ProtectedRoute>` component intercepts routing. It checks the global auth context. If the user's role does not match the `allowedRoles` array, they are redirected away from the page.

## 4. Key Workflows & Core Logic

### A. The Booking Engine (Core Feature)
The most critical part of MedaX is ensuring patients can easily pick a time without double-booking.
* **Data Structure:** Each doctor has an `availability` array in their profile. Example: `[{ day: "Monday", slots: ["09:00 AM", "10:00 AM"] }]`.
* **Frontend Logic:**
  1. The user selects a specific date from a calendar input.
  2. A helper function `getDayName()` converts that Date object into a string (e.g., "Monday").
  3. The app finds the matching `availabilityEntry` for that doctor and displays *only* the specific `slots` available for that day.
  4. A visual UI provides a countdown (e.g., "In 3 Days" or "Tomorrow") to improve user experience.
* **Backend Validation & Concurrency Control:**
  1. Checks if the Date is in the past.
  2. Validates that the requested `timeSlot` actually exists in the doctor's availability array for that specific day of the week.
  3. **Double-Booking Prevention:** The database relies on a MongoDB Unique Compound Index on the `Appointment` model combining `(doctor, date, timeSlot)`. If two users successfully submit a request for the exact same slot, MongoDB will throw an `11000 Duplicate Key Error` for the second user, which the controller explicitly catches and returns to the user as a friendly error message ("This time slot is already booked").

### B. Doctor Onboarding & Approval Workflow
* When a doctor registers and fills out their profile, their `isApproved` flag in the MongoDB document defaults to `false`.
* The frontend suppresses unapproved doctors—they don't render in the patient's booking list.
* The Admin Dashboard fetches `.find({ isApproved: false })` and displays a pending queue.
* The admin clicks "Approve", an API call flips `isApproved = true`, and the doctor instantly becomes available for public booking.

### C. Advanced Querying & Statistics
The platform makes heavy use of Mongoose's querying capabilities for dashboards:
* **Populate:** Used extensively (e.g., `.populate("user", "name email")`) to join the `Appointment` collection with the `User` and `Doctor` collections, preventing excessive API calls.
* **Deduplication Logic:** In the doctor's "My Patients" view, a `Map` is used in Javascript to loop through all past appointments and bundle them by Patient ID. This provides the doctor with a clean list of unique patients along with their "Total Visit Count", rather than showing duplicate rows for returning patients.
* **Date Filtering:** Uses MongoDB's `$gte` (Greater Than or Equal) and `$lte` (Less Than or Equal) operators against Midnight `Date` objects to accurately query "Today's Appointments" or "Upcoming Appointments".

## 5. Summary for Interviews
If asked "What was the most challenging part of MedaX?", you can confidently focus on **Booking Concurrency and Time Management**:
> *"The hardest part was ensuring the booking system was bulletproof. I had to map frontend date selections to dynamic day-of-the-week arrays from the doctor's profile, while ensuring the backend prevented race conditions. I solved the concurrency issue by utilizing MongoDB's unique indexing on date and time slots, which natively catches double-booking attempts at the database level without requiring complex manual locks."*

---

## 6. Key API Endpoints Overview
The backend exposes a highly modular RESTful API architecture. Here are the most critical endpoints that power the application:

### Authentication (`/api/auth`)
* `POST /api/auth/register` - Registers a new user (`student` or `doctor`). Hashes password with `bcryptjs`.
* `POST /api/auth/login` - Authenticates user. Returns an `HttpOnly` cookie containing the JWT.
* `POST /api/auth/google` - Verifies a Google OAuth token via `google-auth-library` and logs the user in.
* `GET /api/auth/me` - (Protected) Returns the safe user profile (`name`, `email`, `role`) attached to the currently active JWT session.
* `POST /api/auth/logout` - Clears the active auth cookie.

### Doctors (`/api/doctors`)
* `POST /api/doctors/profile` - (Protected, Doctor-only) Allows a newly registered doctor user to fill out their professional information (bio, fee, specialization, availability arrays). Sets `isApproved: false` automatically.
* `GET /api/doctors` - Returns an array of heavily populated, active, public doctors where `isApproved: true` is true. Used heavily on the main booking page.
* `PUT /api/doctors/:id/approve` - (Protected, Admin-only) Transitions the `isApproved` flag, making the doctor public.

### Appointments (`/api/appointments`)
* `POST /api/appointments/book` - (Protected, Patient-only) Creates a new appointment. Checks the requested timestamp, validates it against the doctor's availability array, and guards against concurrency (`Duplicate Key Error 11000`).
* `GET /api/appointments/patient` - (Protected, Patient-only) Returns a history of all appointments booked by the active patient instance, populated with full doctor and specialization details.
* `GET /api/appointments/doctor` - (Protected, Doctor-only) Returns a historical and pending list of all appointments for the current active doctor, populated with patient metadata.
* `PUT /api/appointments/status/:id` - Allows updates to an appointment's status (e.g., from `pending` to `confirmed` or `cancelled`).

### Statistics & Dashboard Data (`/api/stats`)
These endpoints aggregate relational data for rich, real-time dashboards utilizing robust Mongoose queries and Map reductions.
* `GET /api/stats/admin` - (Protected, Admin-only) Summarizes entire platform operations (`totalUsers`, `approvedDoctors`, `pendingDoctors`, `totalAppointments`).
* `GET /api/stats/patient` - (Protected, Patient-only) Counts a patient's upcoming schedules (`$gte` query) versus historically completed visits.
* `GET /api/stats/doctor` - (Protected, Doctor-only) Computes today's workload against overall patient counts, aggregating via `Array.distinct()`.
* `GET /api/stats/doctor/patients` - Returns a deduplicated flat object (`<Map<PatientID, Records>>`) of a doctor's entire patient roster, ensuring a patient doesn't appear multiple times if they visited twice.
