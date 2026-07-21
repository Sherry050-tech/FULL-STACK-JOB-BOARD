# Job Board API - Authentication & Security

This project implements a complete authentication and authorization system for the Job Board API, using Node.js, Express, Mongoose, and JWT.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=your_mongodb_connection_uri
   JWT_SECRET=your_jwt_signing_secret
   JWT_EXPIRE=7d
   ```

3. **Seed the database:**
   Seeds default users (admin, employer, jobseeker), companies, and jobs:
   ```bash
   node seed.js
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication (`/auth`)
* `POST /auth/register` - Register a new user (with bcrypt hashing, 12 rounds)
* `POST /auth/login` - Login and get JWT (7-day expiry, rate limited to 5 attempts / 15 mins)
* `GET /auth/me` - Get current user profile (requires Bearer token)
* `PATCH /auth/change-password` - Change logged-in user password (requires oldPassword and newPassword)

### Companies (`/companies`)
* `GET /companies` - Get all companies
* `GET /companies/:id` - Get a single company
* `POST /companies` - Create a company
* `PUT /companies/:id` - Update a company
* `DELETE /companies/:id` - Delete a company (Admins only)

### Jobs (`/jobs`)
* `GET /jobs` - Get all jobs (supports search queries)
* `GET /jobs/:id` - Get a single job
* `POST /jobs` - Create a job (Employers only)
* `PUT /jobs/:id` - Update a job (Only the employer who posted it)
* `DELETE /jobs/:id` - Delete a job (Only the employer who posted it, or Admins)

### Applications (`/applications`)
* `GET /applications` - Get all applications
* `POST /jobs/:jobId/applications` - Apply for a job (Jobseekers only)
* `DELETE /applications/:id` - Delete an application (Admins only)

## Testing
Import `Job_Board_API.postman_collection.json` into Postman to run manual requests with pre-configured headers.
