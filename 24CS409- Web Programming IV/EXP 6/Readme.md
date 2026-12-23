# EXPERIMENT 06

## Title
Connecting Frontend with Backend (Full-Stack Application)

## Student Details
- Name: Venkatesh V

## Aim
To connect the EventSpot React frontend to an Express REST API backed by MongoDB, and implement database-backed event browsing, event CRUD, registration, login, and JWT-protected routes.

## Algorithm

1. Start the experiment.
2. Configure the MongoDB connection string and a private JWT secret in the backend environment file.
3. Connect the Express application to the `eventspot_exp6` MongoDB database.
4. Create Mongoose schemas for events and users with timestamps and validation.
5. Hash account passwords with bcryptjs before saving them.
6. Create REST endpoints for listing, reading, creating, updating, and deleting events.
7. Protect event creation, update, and deletion with JWT authentication.
8. Create registration, login, and authenticated profile endpoints.
9. Configure CORS and JSON request parsing in the Express application.
10. Configure Vite to proxy `/api` requests from port 5173 to the API on port 5000.
11. Build reusable React components for navigation, event cards, event forms, login, and registration.
12. Retrieve event listings from the API and render them in the browser.
13. Add client-side search, category filtering, location filtering, loading, empty, success, and error states.
14. Register or sign in, then create, edit, and delete events through protected API requests.
15. Test validation and authorization, build the frontend, and verify database-dependent behavior with MongoDB running.

## Software Required

- Node.js 20.19 or later and npm
- MongoDB Community Server or a MongoDB Atlas database
- Express.js, Mongoose, bcryptjs, jsonwebtoken, cors, and dotenv
- React.js and Vite
- Visual Studio Code
- A modern web browser

## Program

EXP 6 is an independently runnable implementation. Its event data is read from MongoDB through the API; the client does not use a static event array.

### Event model — `server/src/models/Event.js`

```javascript
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    date: { type: Date, required: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Event', eventSchema);
```

Mongoose creates the `events` collection in the database named by `MONGO_URI`. The `timestamps` option maintains `createdAt` and `updatedAt`.

### Protected event creation — `server/src/routes/eventRoutes.js`

```javascript
router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const event = await Event.create(validateEventInput(req.body));
    return res.status(201).json({ event: serializeEvent(event) });
  }),
);
```

The same JWT middleware protects `PUT /api/events/:id` and `DELETE /api/events/:id`. Public `GET` routes read event records from MongoDB.

### Password hashing and token issue — `server/src/routes/authRoutes.js`

```javascript
const user = await User.create({
  name,
  email,
  password: await bcrypt.hash(password, 12),
});

return res.status(201).json({
  token: createToken(user),
  user: serializeUser(user),
});
```

The User schema excludes the password hash from normal query results. Login compares the submitted password with `bcrypt.compare`; the API never returns a password or hash.

### Configurable React API service — `client/src/services/api.js`

```javascript
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    throw new ApiError(result?.message || `Request failed with status ${response.status}`, response.status);
  }
  return result;
}

export const api = {
  getEvents: () => request('/events'),
  createEvent: (event) => request('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  }),
  updateEvent: (id, event) => request(`/events/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(event),
  }),
  deleteEvent: (id) => request(`/events/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
```

The implementation also handles network errors, parses API error messages, stores the JWT in browser storage, and provides register, login, profile, and single-event methods. The Vite proxy routes local `/api` traffic to the configured backend target.

### React event retrieval — `client/src/App.jsx`

```javascript
async function loadEvents() {
  setLoadingEvents(true);
  setEventsError('');
  try {
    const result = await api.getEvents();
    setEvents(result.events);
  } catch (error) {
    setEventsError(error instanceof Error ? error.message : 'Could not load events.');
  } finally {
    setLoadingEvents(false);
  }
}
```

Search and category/location filters operate on the API-loaded event records. Successful create/update responses and delete requests update the displayed list; no example array is used as the data source.

The complete source is organized under [`client/`](./client/) and [`server/`](./server/).

## API Endpoints

| HTTP Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Report API and MongoDB connection status |
| GET | `/api/events` | Public | Retrieve all events from MongoDB |
| GET | `/api/events/:id` | Public | Retrieve one event |
| POST | `/api/events` | JWT required | Create an event |
| PUT | `/api/events/:id` | JWT required | Update an event |
| DELETE | `/api/events/:id` | JWT required | Delete an event |
| POST | `/api/auth/register` | Public | Register and receive a JWT |
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT |
| GET | `/api/auth/profile` | JWT required | Retrieve the authenticated profile |

Protected requests use `Authorization: Bearer <token>`. Invalid IDs and request bodies return client errors; missing or invalid credentials return HTTP 401.

## Installation and Execution

### 1. Configure MongoDB and the API

Start a local MongoDB service, or create an Atlas database. Configure the database URI to use the `eventspot_exp6` database. In PowerShell:

```powershell
Set-Location '24CS409- Web Programming IV\EXP 6\server'
Copy-Item .env.example .env
```

Edit `server\.env` and set `MONGO_URI`, `CLIENT_URL`, and a unique JWT secret of at least 32 bytes. Generate a secret with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Do not commit `.env`. The checked-in `.env.example` contains placeholders only. The default local URI is `mongodb://127.0.0.1:27017/eventspot_exp6`.

Install and start the backend in its terminal:

```powershell
npm install
npm run dev
```

The API listens on port 5000 after MongoDB connects. It fails clearly instead of reporting a successful connection when MongoDB is unavailable.

### 2. Start the React client

In a second PowerShell terminal:

```powershell
Set-Location '24CS409- Web Programming IV\EXP 6\client'
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL at `http://localhost:5173`. The development proxy forwards `/api` to `http://localhost:5000`. To use another API host, set `VITE_API_BASE_URL` in the client environment and update `VITE_DEV_API_TARGET` for local development.

### 3. Build and test

```powershell
# From EXP 6\client
npm run build

# From EXP 6\server
npm test
```

After both services are connected, create an account in the UI, sign in, and use **Create event** to add database-backed event records. Authenticated users can edit or delete the records. No separate EXP 1–5 server is required.

## Output

No MongoDB service was available in the implementation environment, so successful database-backed operations and their screenshots could not be truthfully captured. No screenshots have been fabricated. The [`Output/README.md`](./Output/README.md) file lists the required screenshot names and exact manual capture steps for when MongoDB is configured and the app is running.

## Result

The EXP 6 client and API implementation is in place, including MongoDB models, REST CRUD routes, bcrypt password hashing, JWT-protected operations, client-side search/filtering, and API error states. The backend’s five automated validation/HTTP tests passed and the React production build succeeded. Live MongoDB connection, persistence, registration/login against a database, and end-to-end event CRUD remain unverified until a valid MongoDB service is available.

## Date of Submission

23/12/2026