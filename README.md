# Venice Local

Venice Local is an offline-friendly Electron desktop app that helps residents and visitors discover and support small businesses in downtown Venice, Florida. It showcases listings, reviews, special deals, and lets patrons bookmark favorites while business owners manage their own listings.

## Run the app
1. Install dependencies (Node.js 18+ recommended):
   ```bash
   npm install
   ```
2. Start the app in development mode:
   ```bash
   npm start
   ```
3. Build a distributable desktop package (using `electron-builder`):
   ```bash
   npm run build
   ```

All data stays local in `localStorage`, so the prototype works completely offline.
