# Tos Der Leng
React + Vite + Leaflet. Run: `npm install && npm run dev`.
Add your photos to `public/photos/` (hero-light.jpg, hero-dark.jpg, signin.jpg, siem-reap.jpg, ...).
Data is sample data in `src/data.js`. Trips, saved routes and uploaded photos are kept per signed-in account, in this browser only.
Without `VITE_GOOGLE_CLIENT_ID`, a demo name + email sign-in (no password) is shown.
Stop photos come from Wikimedia Commons search (`q` in `src/data.js`).
Map outlines: geoBoundaries KHM ADM1 (2017), © OpenStreetMap contributors, ODbL.
Logo: `public/photos/logo.jpg` (replace it with your own; keep the name).
