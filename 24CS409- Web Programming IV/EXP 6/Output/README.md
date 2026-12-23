# EXP 6 Screenshot Capture Guide

Screenshots are intentionally not fabricated. Capture them only after the backend reports a MongoDB connection and the client is using the live API.

## Start the application

1. Start MongoDB locally or configure a valid Atlas URI in `server\.env`.
2. Start the backend with `npm run dev` from `EXP 6\server`.
3. Confirm `http://localhost:5000/api/health` returns HTTP 200 with `"database": "connected"`.
4. Start the client with `npm run dev` from `EXP 6\client`, then open `http://localhost:5173`.
5. Register a real test account and use it to create the event records needed for the screenshots.

## Required screenshots

Save genuine browser or terminal screenshots in this folder using these names:

| File | Capture |
|---|---|
| `01-homepage.png` | EventSpot homepage with navigation and hero |
| `02-events-from-mongodb.png` | Event cards loaded from the database |
| `03-event-creation-form.png` | Signed-in event creation form |
| `04-created-event.png` | Event after it has been published and loaded |
| `05-event-update.png` | Updated event shown after saving changes |
| `06-event-deletion.png` | Event list after the deleted record is removed |
| `07-registration.png` | Successful registration confirmation |
| `08-login.png` | Signed-in UI after a successful login |
| `09-protected-api.png` | Authenticated API request with a successful response; redact the token |
| `10-backend-mongodb.png` | Backend terminal showing the API and MongoDB connection |

Do not include passwords, full JWTs, database credentials, or `.env` contents in screenshots. At the time this guide was written, MongoDB was not available locally, so these captures remain pending.
