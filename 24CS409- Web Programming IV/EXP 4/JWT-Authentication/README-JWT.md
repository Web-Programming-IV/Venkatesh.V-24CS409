# Experiment 4 — JWT Authentication

This folder contains an independent Express + MongoDB authentication example. Registration hashes passwords with bcrypt, login issues a one-hour JWT, and `/api/auth/me` is protected by bearer-token middleware.

## Run

Prerequisites: Node.js 20.19+ and MongoDB.

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Set `MONGO_URI` and a private `JWT_SECRET` in `.env`. Test registration and login with JSON requests to `/api/auth/register` and `/api/auth/login`; send the returned token as `Authorization: Bearer <token>` to `/api/auth/me`.
