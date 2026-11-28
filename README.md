# FitPower (MERN gym app)

React (Vite) + Node/Express + MongoDB. Pages: landing, exercises by muscle, nutrition, AI plan, nearest gyms (Google Maps), my data, admin, login/register.

## Run
Requires Node 20+.
```
cd server && cp .env.example .env && npm install
cd ../client && npm install && npm run build
cd ../server && npm start        # open http://localhost:4000
```
- With `MONGO_URI` set to a real MongoDB, data persists. With it unset, a temporary in-memory MongoDB is downloaded and used (demo only, data lost on restart).
- First start seeds exercises, foods, gyms and an admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD`, default admin@gym.local / admin123). Change these and `JWT_SECRET` before any real use. `npm run seed` in `server` resets the content collections.
- Dev mode: `npm start` in server, `npm run dev` in client (http://localhost:5173, proxies /api).

## Roles
Registration always creates a `user`. Only an admin can promote someone in Admin > users. `/api/admin/*` returns 403 for non-admins. Admin can add/edit/delete exercises, foods, gyms and manage users.

## AI plan
`server/src/planner.js` `generatePlan(profile, exercises, foods)` is rule based (Mifflin-St Jeor calories, goal/level/days split, rep schemes). No model is called. To use a model, replace that function with a call (e.g. OpenAI) that returns the same JSON shape, and set `source` to the model name.

## Google Maps
Set `GOOGLE_MAPS_API_KEY` in `server/.env` (enable Maps JavaScript API). The key is served to the browser by `/api/config`, so restrict it by HTTP referrer in Google Cloud. Without a key, the page shows gyms sorted by distance (browser geolocation) with Directions links.

## Data notes
Exercises and foods are standard entries (food macros are approximate per 100 g). The gyms are SAMPLE entries with approximate Cairo coordinates, labelled "Sample Gym". Replace them with real gyms in the Admin page.

## Images
Photos on the landing page, feature cards and page banners are stock photos from Unsplash (Unsplash License, free to use) and are only illustrative. Sources are listed in [CREDITS.md](CREDITS.md).

## Live demo

Open it here: https://fitpower.onrender.com (free tier: the first load after 15 minutes idle takes about 30 to 60 seconds).

The repo includes a `render.yaml` for one-click deploy on Render's free tier. The demo runs on an in-memory MongoDB that reseeds on every start, so data resets when the service restarts or wakes from sleep.
