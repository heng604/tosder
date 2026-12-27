# Tos Der Leng
React + Vite + Leaflet. Run: `npm install && npm run dev`.
Add your photos to `public/photos/` (hero-light.jpg, hero-dark.jpg, signin.jpg, siem-reap.jpg, ...).
Data is sample data in `src/data.js`. Trips, saved routes and uploaded photos are kept per signed-in account, in this browser only.
Without `VITE_GOOGLE_CLIENT_ID`, a demo name + email sign-in (no password) is shown.
Stop photos come from Wikimedia Commons search (`q` in `src/data.js`).
Map outlines: geoBoundaries KHM ADM1 (2017), © OpenStreetMap contributors, ODbL.
Logo: `public/photos/logo.jpg` (replace it with your own; keep the name).

## Admin dashboard
Open `#/admin`. Only seangheng2006@gmail.com can open it (change `ADMIN` in `src/admin.jsx`).
On a built site you must sign in with Google, so set `VITE_GOOGLE_CLIENT_ID` in `.env` before `npm run build`.
With `npm run dev` on your own computer, the demo sign-in with that email also works.

Manages routes and stops, provinces, categories, places, and visitor account data.
Changes are saved in this browser. To show them to everyone, use Publish → Download content.json,
put the file in `public/`, and deploy again. After that, `content.json` replaces the content in `src/data.js`.

Limit: there is no server. The admin check runs in the browser, so it hides the dashboard but does not
secure anything, and you cannot see or change data stored on other people's devices.
For that you need a backend with real logins (for example Supabase or Firebase).
