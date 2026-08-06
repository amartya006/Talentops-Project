# TalentOps

TalentOps is a full-stack job application and interview management platform built with the MERN stack. It supports complete workflows for Candidates, Recruiters, and Administrators, including job publishing, applications, resume handling, interview scheduling, feedback, notifications, analytics dashboards, account moderation, and role-based access control.

## Features

### Candidate

- Register, log in, and manage a Candidate profile
- Upload a PDF resume
- Browse, search, filter, sort, and paginate Jobs
- Apply to Jobs using a resume snapshot
- Prevent duplicate applications
- Track Application status and status history
- Withdraw eligible Applications
- View scheduled Interviews
- Receive in-app notifications
- View Candidate dashboard analytics

### Recruiter

- Register, log in, and manage a Recruiter/company profile
- Create, edit, publish, close, and soft-delete Jobs
- Manage active, draft, expired, and closed Jobs
- Review Applications submitted to owned Jobs
- Update Application statuses
- Schedule and reschedule Interviews
- Support multiple Interview rounds
- Update Interview statuses
- Submit Interview feedback
- Receive Application and Interview notifications
- View Recruiter dashboard analytics

### Admin

- View platform-wide analytics
- Search, filter, and paginate Users
- View User details and activity counts
- Enable or disable Candidate and Recruiter accounts
- Soft-delete User accounts
- View and moderate Jobs across the platform
- Change Job status
- Soft-delete inappropriate Jobs
- Prevent self-disable and self-delete operations
- Restrict Admin APIs to Admin accounts only

### Notifications

- Persistent MongoDB-backed notifications
- Read and unread state tracking
- Unread notification count
- Mark one notification as read
- Mark all notifications as read
- Delete owned notifications
- Notification dropdown in the Navbar
- Full Notifications page with filtering and pagination
- Navigation links to related Applications and Interviews

### Dashboards and Analytics

- Candidate dashboard
- Recruiter dashboard
- Admin dashboard
- Application counts grouped by status
- Interview counts grouped by status
- Job counts grouped by status
- Active and expired Job calculations
- Applications grouped by Job
- Recent activity lists
- Profile-completion percentage
- MongoDB aggregation pipelines using `$match`, `$group`, `$sum`, `$sort`, `$limit`, `$lookup`, `$unwind`, and `$project`

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Context API
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt
- Multer
- cookie-parser
- CORS

## Architecture

TalentOps follows a client-server architecture:

```text
React Frontend
      |
      | Axios requests with credentials
      v
Express REST API
      |
      | Mongoose
      v
MongoDB
```

The backend is organized into:

```text
Routes
  → Authentication and role middleware
  → Controllers
  → Services
  → Mongoose models
  → MongoDB
```

Notifications use a service layer so Application and Interview controllers can create notifications without duplicating persistence logic.

## User Roles

### Candidate

Candidates can manage their profiles, browse Jobs, apply, track Applications, view Interviews, and receive notifications.

### Recruiter

Recruiters can manage only their own Jobs, Applications, Interviews, and feedback records.

### Admin

Administrators can access platform-wide analytics, manage Users, and moderate Jobs.

## Authentication and Authorization

TalentOps uses JWT authentication stored in an HTTP-only cookie.

Security controls include:

- HTTP-only authentication cookie
- Environment-dependent `secure` and `sameSite` cookie settings
- Protected backend routes
- Role-based authorization middleware
- Resource ownership checks inside controllers
- Disabled-account checks during login
- Disabled-account checks on every protected API request
- Password exclusion from API responses
- Candidate, Recruiter, and Admin route protection
- Soft deletion for Users and Jobs

Role authorization and ownership authorization are handled separately:

```text
Role authorization
→ Determines which type of user may access an operation

Ownership authorization
→ Determines whether the user owns the requested resource
```

## Main Workflows

### Candidate Application Flow

```text
Browse Jobs
→ Open Job details
→ Apply with resume snapshot
→ Track status
→ Receive notifications
→ Attend Interviews
→ View final outcome
```

### Recruiter Hiring Flow

```text
Create Job
→ Publish Job
→ Receive Applications
→ Review Candidate
→ Update Application status
→ Schedule Interview
→ Submit feedback
→ Select or reject Candidate
```

### Admin Moderation Flow

```text
Open Admin dashboard
→ Review platform analytics
→ Search Users
→ Disable or reactivate accounts
→ Review all Jobs
→ Close or soft-delete inappropriate Jobs
```

## Application Status Flow

A typical successful flow is:

```text
Applied
→ Under Review
→ Shortlisted
→ Interview Scheduled
→ Selected
```

Alternative outcomes include:

```text
Applied
→ Under Review
→ Rejected
```

Candidates can withdraw Applications where the current state allows it.

## Interview Management

The Interview module supports:

- Interview scheduling
- Interview rescheduling
- Upcoming Interview views
- Multiple Interview rounds
- Scheduled, completed, cancelled, and no-show states
- Recruiter feedback
- Candidate notifications for Interview changes

## Resume Handling

- Candidate resumes are uploaded using Multer
- Only supported PDF uploads are accepted
- Applications store a resume snapshot
- A later Candidate profile update does not silently replace the resume originally used for an existing Application

## Job Lifecycle

Jobs support stored statuses such as:

- Draft
- Open
- Closed

TalentOps also calculates effective status:

```text
Open status + future deadline
→ Active Job

Open status + passed deadline
→ Expired Job
```

Soft-deleted Jobs remain stored in MongoDB but are excluded from normal frontend and API listings.

## Database Models

Core models include:

- User
- CandidateProfile
- RecruiterProfile
- Job
- Application
- Interview
- Feedback
- Notification

Important relationships:

```text
User
├── CandidateProfile or RecruiterProfile
├── Applications
├── Interviews
└── Notifications

Recruiter
├── Jobs
├── Applications received
└── Interviews managed

Job
├── Applications
└── Interviews through Applications
```

## API Overview

The backend runs locally at:

```text
http://localhost:5050
```

API base URL:

```text
http://localhost:5050/api
```

Main API groups:

```text
/api/auth
/api/profile
/api/jobs
/api/applications
/api/interviews
/api/feedback
/api/notifications
/api/dashboard
/api/admin
```

## Project Structure

```text
TalentOps/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

The exact structure may vary slightly depending on local naming.

## Local Setup

### Prerequisites

Install:

- Node.js
- npm
- MongoDB locally or a managed MongoDB database

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd TalentOps
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment variables

Create `backend/.env`:

```env
PORT=5050
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 4. Start the backend

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5050
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 6. Configure frontend environment variables

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5050/api
```

### 7. Start the frontend

```bash
npm run dev
```

The frontend should run at:

```text
http://localhost:5173
```

## Production Configuration

### Backend

```env
NODE_ENV=production
PORT=5050
MONGODB_URI=your_production_mongodb_connection_string
JWT_SECRET=your_strong_production_secret
CLIENT_URL=https://your-frontend-domain.example
```

### Frontend

```env
VITE_API_URL=https://your-backend-domain.example/api
```

Authentication cookie configuration should use:

```js
const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production"
      ? "none"
      : "lax",
});
```

The same core cookie options should be used when setting and clearing the cookie.

## Admin Account Setup

Public Admin registration is intentionally disabled.

To promote an existing User using `mongosh`:

```js
use talentops

db.users.updateOne(
  { email: "admin@example.com" },
  {
    $set: {
      role: "admin",
      isActive: true,
      isDeleted: false,
      deletedAt: null
    }
  }
)
```

Log out and log in again after changing the role.

## Build

Create a production frontend build:

```bash
cd frontend
npm run build
```

The generated output will be available in the frontend `dist` directory.

## Screenshots

Screenshots will be added later.

Recommended screenshots:

- Jobs page
- Candidate profile
- Candidate dashboard
- Recruiter dashboard
- Job creation page
- Application-management page
- Interview scheduling page
- Notification dropdown
- Admin dashboard
- Admin User management
- Admin Job moderation

## Testing Checklist

The project has been manually verified for:

- Candidate registration and login
- Recruiter registration and login
- Admin login
- Profile creation and updates
- PDF resume upload
- Job creation and management
- Job search, filters, sorting, and pagination
- Application submission
- Duplicate-Application prevention
- Application status updates
- Application withdrawal
- Interview scheduling and rescheduling
- Feedback submission
- Notification creation and read state
- Candidate dashboard
- Recruiter dashboard
- Admin dashboard
- User disabling and reactivation
- User soft deletion
- Job moderation and soft deletion
- Role-based route protection
- Ownership validation
- Disabled-session rejection
- Not Found page

## Known Limitations

- Deleted Jobs do not currently have a frontend restoration interface
- Notifications are retrieved through API requests rather than real-time WebSockets
- Uploaded resumes are stored using the current file-storage implementation
- Email and SMS notifications are not implemented
- Automated unit and integration test coverage is not yet included
- Demo data and exported Postman collection are not yet included
- Deployment configuration depends on the selected hosting providers

## Future Improvements

- Deleted Job restoration from the Admin frontend
- Real-time notifications using WebSockets
- Email notifications
- Cloud-based resume storage
- Automated tests
- Postman collection
- Seed script for demo data
- Saved Jobs
- Advanced recruiter analytics
- Candidate recommendations
- Calendar integration
- Audit logs for Admin actions
- Rate limiting and additional production hardening

## Key Engineering Decisions

### HTTP-only cookies

JWTs are stored in HTTP-only cookies to reduce exposure to browser JavaScript.

### Resume snapshots

Each Application retains the resume used at submission time, preserving historical accuracy.

### Service-layer notifications

Notification creation is centralized and treated as a secondary best-effort operation so a notification failure does not invalidate a successful core action.

### Backend analytics

Counts and grouped analytics are calculated in MongoDB and the backend rather than repeatedly recomputed by the frontend.

### Soft deletion

Users and Jobs can be hidden from normal application flows without permanently removing their database records.

### Ownership checks

Recruiters can operate only on their own Jobs, Applications, and Interviews, even after passing role-based middleware.

## Resume Summary

> Built TalentOps, a MERN-based job application and interview management platform supporting Candidate, Recruiter, and Admin workflows with JWT HTTP-only cookie authentication, role-based access control, ownership validation, resume snapshots, multi-round Interviews, notifications, analytics dashboards, pagination, account moderation, and soft deletion.

## License

This project is currently intended for educational and portfolio use.
