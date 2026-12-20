# EventSpot — MERN Local Event Finder

EventSpot is a full-stack event discovery and registration app built with MongoDB, Express.js, React, and Node.js. The React UI supports searching and filtering events, account registration and login, JWT-protected bookings, and admin event management.

## Stack

- **MongoDB + Mongoose** — event, category, user, and registration data
- **Express.js + Node.js** — REST API, validation, password hashing, and JWT authorization
- **React + TypeScript + Vite** — responsive frontend, form validation, and error states
- **Leaflet / OpenStreetMap** — event maps

## Run locally

Prerequisites: Node.js 20.19+, npm, and a running MongoDB instance.

1. Install frontend and API dependencies:

   ```powershell
   npm install
   npm --prefix server install
   ```

2. Create the API environment file and set a private JWT secret:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   Edit `server\.env` and set `MONGO_URI` and a long random `JWT_SECRET`. Do not commit this file.

3. Add starter categories and events:

   ```powershell
   npm run seed
   ```

4. Start the API and frontend in separate terminals:

   ```powershell
   npm run dev:server
   npm run dev
   ```

   Open the Vite URL shown in the frontend terminal. Vite proxies `/api` requests to `http://localhost:5000`.

5. To grant admin permissions, register the user first, then run:

   ```powershell
   npm --prefix server run make-admin -- user@example.com
   ```

   Admin authorization is checked by the API on every protected request.

## REST API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/events` | Public | Search and filter events |
| GET | `/api/events/:id` | Public | Get event details |
| GET | `/api/events/categories` | Public | List categories |
| POST | `/api/auth/register` | Public | Create an account and receive a JWT |
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT |
| GET | `/api/auth/me` | JWT | Get the current profile |
| POST | `/api/registrations/:eventId` | JWT | Register for an event |
| GET | `/api/registrations/mine` | JWT | List the current user's registrations |
| DELETE | `/api/registrations/:eventId` | JWT | Cancel a registration |
| POST/PUT/DELETE | `/api/admin/events` | Admin JWT | Create, update, and delete events |

Passwords are hashed with bcrypt before storage. JWTs expire after one hour. Protected API routes derive user identity from the token; admin privileges are read from MongoDB, not trusted from client input.

## Experiment mapping

The shared implementation demonstrates all five experiments: MERN architecture, MongoDB-backed REST CRUD, the React frontend, JWT authentication, and client/server form validation with error handling. The coursework folders in the GitHub repository link to the relevant implementation areas.

## Project structure

- `src/` — React application
- `server/src/models/` — Mongoose models
- `server/src/routes/` — Express REST routes
- `server/src/middleware/` — JWT authorization and API error handling
- `server/scripts/` — sample-data seeding and local admin provisioning
