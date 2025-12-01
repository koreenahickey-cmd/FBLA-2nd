# Venice Local

Venice Local is an offline Electron desktop prototype that highlights small businesses in downtown Venice, Florida. Users can create local accounts, browse listings, post reviews with human verification, and bookmark favorites without any external APIs.

## Scripts
- `npm install` — install dependencies.
- `npm start` — run the Electron app in development.
- `npm run build` — package the desktop executable via `electron-builder`.

## Features
- Local-only auth with bot checks, guest mode, and role-based permissions (Business Owner vs. Local Patron).
- Search, category filtering, and sorting by rating or review count.
- Business detail modal with special deals/coupons, reviews, and review submission verification.
- Favorites list tied to each logged-in user.
- Business owner tools to add or edit their own listings.
- Data stored entirely in `localStorage` with downtown Venice seed data on first run.
