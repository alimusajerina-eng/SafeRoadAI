# SafeRoad AI

SafeRoad AI is a lightweight incident reporting and management system (frontend + backend) for detecting and tracking road incidents. It includes an Express/MongoDB backend and a static frontend with administrative and user dashboards.

## Contents

- `backend/` — Express API, controllers, models, and routes.
- `frontend/` — Static HTML/CSS/JS UI (owner and user dashboards, reports, settings).

## Quick start

Prerequisites:
- Node.js (>= 14)
- MongoDB (local or remote)

Backend

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create a `.env` file in `backend/` with the required variables (example):

```
MONGO_URI=mongodb://localhost:27017/saferoad
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=30
NODE_ENV=development
PORT=5000
```

3. Seed demo data (optional):

```bash
npm run seed
```

4. Start the backend:

```bash
npm run dev
# or
npm start
```

Frontend

The frontend is plain static files under `frontend/`. You can open the HTML files directly for simple testing, or serve them from a static server. If the backend serves static files, start the backend and open the app in the browser at the configured origin.

For a quick static server you can use `live-server` or `http-server`:

```bash
# from repository root
npx http-server frontend -p 8080
# then open http://localhost:8080/dashboard.html
```

## Important endpoints (backend)

See `backend/routes/` for the full list. Important ones include:

- `POST /api/auth/register` — register
- `POST /api/auth/login` — login
- `GET /api/auth/me` — get profile (protected)
- `PUT /api/auth/updatedetails` — update profile (protected)
- `DELETE /api/auth/me` — delete account (protected)
- `GET /api/incidents` — list incidents (supports query filters for `search`, `type`, `status`)
- `POST /api/incidents` — create incident

## Development notes

- Backend code lives under `backend/` and uses Mongoose models in `backend/models`.
- Frontend scripts are in `frontend/js/`. Major entry points: `jsDashboard.js`, `dashboard.js`, `incidentUser.js`.
- A `delete account` endpoint was added at `DELETE /api/auth/me`. Deleting a user relies on model hooks to cascade-delete related resources (reports). Confirm this behavior before using in production.

## Code style & comments

- Some files include JSDoc-style comments. Continue using JSDoc for new functions and controllers.

## Tests

No automated tests are provided. Consider adding unit/integration tests for critical controllers.

## License

This project does not include a license file. Add a LICENSE if you intend to open-source it.
