# Fullstack Tech Job Board

A complete, feature-rich Job Board web application. This project is structured as a monorepo containing a modern React frontend and a secure Node.js Express REST API backend.

## Repository Structure

```text
FULL-STACK-JOB-BOARD/
├── backend/                  # Node.js + Express API
│   ├── controllers/          # Request handler functions
│   ├── models/               # Mongoose database models (MongoDB)
│   ├── routes/               # API endpoints & routing definition
│   ├── middleware/           # Security, authentication, and error middleware
│   ├── seed.js               # Database seeding script
│   └── server.js             # Main server entrypoint
│
└── frontend/                 # React SPA (Vite + TailwindCSS)
    ├── src/
    │   ├── pages/            # View pages (Dashboard, Home, JobDetails, Login/Register)
    │   ├── components/       # Reusable React components (Navbar, JobCard, FilterBar)
    │   └── main.jsx          # Frontend entrypoint
    └── index.html
```

---

## Features

### Backend (API)
- **Authentication & Security**: User signup/login utilizing secure bcrypt password hashing (12 rounds) and JWT verification.
- **Login Rate Limiting**: Security middleware configured to prevent brute-force attacks (limited to 5 login attempts per 15 minutes).
- **Role-Based Authorization**:
  - `jobseeker`: Can view jobs and apply to them.
  - `employer`: Can post jobs, edit/delete their own job postings, and view applicants.
  - `admin`: Full administrative access (delete companies, delete any job/application, etc.).
- **Job Management & Search**: CRUD operations for jobs, including support for search parameters and filter queries.
- **Company Profile Support**: Associated job postings linked to registered company profiles.

### Frontend (User Interface)
- **Modern Responsive Design**: Built with React, styled using **TailwindCSS** for an adaptive layout across all devices.
- **Interactive UI Components**: Responsive Navigation, Search bar, Job Filtering, and descriptive details pages.
- **State Management & Client-Side Routing**: Handled using `react-router-dom` for seamless page transitions.

---

## Getting Started

Follow these instructions to set up and run the fullstack application locally.

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas account)

---

### Step 1: Setting Up the Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env` file in the `backend` directory with the following variables:
   ```env
   PORT=3000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_signing_secret
   JWT_EXPIRE=7d
   ```
   *(Note: For local MongoDB databases, use `mongodb://127.0.0.1:27017/jobboard`)*

4. Seed the Database:
   Populate the database with sample users (jobseeker, employer, admin), companies, and jobs:
   ```bash
   node seed.js
   ```

5. Start the Backend Server:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:3000`.

---

### Step 2: Setting Up the Frontend

1. Open a new terminal window and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Frontend Development Server:
   ```bash
   npm run dev
   ```
   The frontend application will run on `http://localhost:5173`.

---

## API Testing with Postman
You can import the preconfigured Postman collection file `Job_Board_API.postman_collection.json` located in the `backend/` folder into Postman to test all endpoints (authentication headers, requests, and payloads).
