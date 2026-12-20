# Experiment 2 — Express and MongoDB REST API

This folder contains the working EventSpot API, including MongoDB models, event read/search routes, admin-protected event CRUD routes, JWT auth, and registration endpoints.

## Run

Prerequisites: Node.js 20.19+ and MongoDB.

```powershell
Copy-Item .env.example .env
npm install
```

Set `MONGO_URI` and `JWT_SECRET` in `.env`, then seed starter categories and events:

```powershell
npm run seed
npm start
```

The API listens on port 5000. Event CRUD is available under `/api/admin/events` to admin users; public event browsing is under `/api/events`.
