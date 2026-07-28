# 🚀 TechJobs — Full-Stack Job Board Application

A complete, production-ready Job Board web application featuring a modern React frontend and a secure Node.js/Express REST API backend, deployed live on the web.

---

## 🌐 Live Deployment

| Component | URL |
|-----------|-----|
| **Frontend (Netlify)** | `https://YOUR-SITE.netlify.app` |
| **Backend API (Render)** | `https://YOUR-SERVICE.onrender.com` |

> **Note:** Replace the placeholder URLs above with your actual deployment URLs after completing deployment.

---

## 📋 Project Summary

**TechJobs** is a full-stack job board platform that connects employers with job seekers. Employers can post job listings, manage applicants, and edit their postings. Job seekers can browse available positions, search and filter by keywords and job type, and submit applications — all through a sleek, responsive web interface.

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 8, TailwindCSS 4, React Router 7 |
| **Backend** | Node.js, Express 4, Mongoose ODM |
| **Database** | MongoDB (Atlas in production) |
| **Authentication** | JWT (JSON Web Tokens) + bcrypt password hashing |
| **Hosting** | Netlify (frontend), Render (backend) |

### Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend — Netlify"]
        A["React SPA\n(Vite + TailwindCSS)"]
    end

    subgraph Server["Backend — Render"]
        B["Express REST API"]
        C["JWT Auth Middleware"]
        D["Rate Limiter"]
    end

    subgraph DB["Database — MongoDB Atlas"]
        E[(MongoDB)]
    end

    A -->|"HTTPS API Calls"| B
    B --> C
    B --> D
    B -->|"Mongoose ODM"| E
```

---

## ✨ Features

### Backend (REST API)
- **Authentication & Security** — User registration/login with bcrypt password hashing (12 rounds) and JWT token verification
- **Login Rate Limiting** — Brute-force protection limiting 5 login attempts per 15-minute window
- **Role-Based Authorization** — Three roles with different permissions:
  - `jobseeker` — Browse jobs, submit applications
  - `employer` — Post jobs, edit/delete own postings, view applicants
  - `admin` — Full administrative access to all resources
- **Job Management** — Full CRUD with search (keyword) and filter (type) support
- **Company Profiles** — Company entities linked to job postings with metadata
- **Application Tracking** — Jobseekers can apply to jobs; employers can view received applications
- **Error Handling** — Centralized error handler with structured JSON error responses
- **Request Logging** — Morgan HTTP logger + custom request logger middleware

### Frontend (User Interface)
- **Modern Responsive Design** — Adaptive layout powered by TailwindCSS for all screen sizes
- **Job Discovery** — Search bar with keyword search and type filtering (Full-time, Part-time, Remote, Contract)
- **Job Details** — Rich detail pages with salary, requirements, company info, and apply action
- **Auth Flow** — Register/Login pages with form validation and session persistence (localStorage)
- **Dashboard** — Role-aware dashboard for managing jobs (employer) or tracking applications (jobseeker)
- **Client-Side Routing** — Seamless page transitions with React Router

---

## 🛠 API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | ✗ | Register a new user |
| `POST` | `/auth/login` | ✗ | Login (rate limited) |
| `GET` | `/auth/me` | ✓ | Get current user profile |
| `PATCH` | `/auth/change-password` | ✓ | Change password |

### Jobs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/jobs` | ✗ | List all jobs (supports `?keyword=` and `?type=` filters) |
| `GET` | `/jobs/:id` | ✗ | Get a single job by ID |
| `POST` | `/jobs` | ✓ Employer | Create a new job posting |
| `PUT` | `/jobs/:id` | ✓ Owner | Update a job posting |
| `DELETE` | `/jobs/:id` | ✓ Owner | Delete a job posting |

### Applications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/applications` | ✗ | List all applications |
| `GET` | `/applications/:id` | ✗ | Get a single application |
| `POST` | `/jobs/:jobId/applications` | ✓ Jobseeker | Apply to a job |
| `PUT` | `/applications/:id` | ✗ | Update an application |
| `DELETE` | `/applications/:id` | ✓ Admin | Delete an application |

### Companies
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/companies` | ✗ | List all companies |
| `GET` | `/companies/:id` | ✗ | Get a single company |
| `POST` | `/companies` | ✗ | Create a company |
| `PUT` | `/companies/:id` | ✗ | Update a company |
| `DELETE` | `/companies/:id` | ✓ Admin | Delete a company |

---

## 🚀 Deployment Guide

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ installed
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account (free M0 tier)
- A [GitHub](https://github.com) account with this repo pushed
- A [Render](https://render.com) account (free tier)
- A [Netlify](https://netlify.com) account (free tier)

### Step 1: Set Up MongoDB Atlas
1. Create a free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user with a strong password
3. Add `0.0.0.0/0` to the IP Access List (required for Render)
4. Copy the connection string: `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/jobboard`

### Step 2: Deploy Backend to Render
1. Go to [dashboard.render.com](https://dashboard.render.com) → **New** → **Web Service**
2. Connect your GitHub repository
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add environment variables:
   | Variable | Value |
   |----------|-------|
   | `MONGODB_URI` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | A secure random string (32+ characters) |
   | `JWT_EXPIRE` | `7d` |
   | `NODE_ENV` | `production` |
   | `FRONTEND_URL` | *(add after frontend deploys)* |
5. Deploy — note your backend URL (e.g., `https://job-board-api-xxxx.onrender.com`)

### Step 3: Seed the Production Database
After backend deployment, you can seed sample data by running the seed script locally with your production MongoDB URI:
```bash
cd backend
MONGODB_URI="your_atlas_connection_string" node seed.js
```

### Step 4: Deploy Frontend to Netlify
1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**
2. Connect your GitHub repository
3. Configure:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist`
4. Add environment variable:
   | Variable | Value |
   |----------|-------|
   | `VITE_API_URL` | Your Render backend URL (e.g., `https://job-board-api-xxxx.onrender.com`) |
5. Deploy — note your frontend URL

### Step 5: Update Render CORS
Go back to your Render dashboard and add/update the `FRONTEND_URL` environment variable with your Netlify URL.

---

## 💻 Local Development

### Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/jobboard
JWT_SECRET=your_local_dev_secret
JWT_EXPIRE=7d
```

Seed the database and start the server:
```bash
node seed.js
npm run dev
```
Backend runs at `http://localhost:3000`.

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## 🔑 Environment Variables Reference

### Backend (`backend/.env`)
| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: `3000`) |
| `MONGODB_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Secret key for JWT signing |
| `JWT_EXPIRE` | No | Token expiry (default: `7d`) |
| `NODE_ENV` | No | Environment (`production` / `development`) |
| `FRONTEND_URL` | No | Allowed CORS origin (defaults to `*` if not set) |

### Frontend (`frontend/.env.production`)
| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | **Yes** | Live backend API URL |

---

## 🧪 Test Credentials (Seed Data)

After running the seed script, these accounts are available:

| Role | Email | Password |
|------|-------|----------|
| Job Seeker | `jobseeker@example.com` | `password123` |
| Employer | `employer@example.com` | `password123` |
| Admin | `admin@example.com` | `password123` |

The seed script also creates **5 companies** and **15 job listings** with realistic data.

---

## 📁 Repository Structure

```text
FULL-STACK-JOB-BOARD/
├── backend/                    # Node.js + Express REST API
│   ├── controllers/            # Request handler functions
│   │   ├── authController.js   # Register, login, profile, password
│   │   ├── jobController.js    # CRUD + search/filter for jobs
│   │   ├── applicationController.js  # Job applications
│   │   └── companyController.js      # Company profiles
│   ├── models/                 # Mongoose schemas
│   │   ├── User.js             # User with role-based access
│   │   ├── Job.js              # Job postings
│   │   ├── Application.js      # Job applications
│   │   └── Company.js          # Company profiles
│   ├── routes/                 # Express route definitions
│   ├── middleware/             # Auth, validation, error handling, logging
│   ├── seed.js                 # Database seeding script
│   ├── server.js               # Main server entrypoint
│   └── package.json
│
├── frontend/                   # React SPA (Vite + TailwindCSS)
│   ├── src/
│   │   ├── pages/              # Page components
│   │   │   ├── HomePage.jsx    # Job listing with search/filter
│   │   │   ├── JobDetailsPage.jsx  # Job detail + apply form
│   │   │   ├── LoginPage.jsx   # User login
│   │   │   ├── RegisterPage.jsx    # User registration
│   │   │   ├── DashboardPage.jsx   # Role-aware dashboard
│   │   │   └── NotFoundPage.jsx    # 404 page
│   │   ├── components/         # Reusable UI components
│   │   │   ├── Navbar.jsx      # Navigation bar
│   │   │   ├── JobCard.jsx     # Job listing card
│   │   │   ├── SearchBar.jsx   # Search input
│   │   │   └── FilterBar.jsx   # Job type filter
│   │   ├── api.js              # API client with auth header injection
│   │   ├── App.jsx             # Root component with routing
│   │   └── main.jsx            # React entry point
│   ├── index.html              # HTML entry point
│   ├── .env.production         # Production API URL
│   └── package.json
│
├── render.yaml                 # Render deployment blueprint
├── netlify.toml                # Netlify build & redirect config
└── README.md                   # This file
```

---

## 📄 License

This project is for educational and portfolio purposes.
