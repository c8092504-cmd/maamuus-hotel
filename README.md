# Maamuus Hotel Website

React + TypeScript + Vite + Tailwind CSS website assembled from the supplied `App.tsx` source.

## Run locally

1. Install Node.js (LTS).
2. Open a terminal in this project folder.
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (normally http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Images

The source references six local hero images under `public/hotel-slides/`:
`hotel-view-1.png` through `hotel-view-6.png`. Add those image files to that folder to show the complete hero slideshow. Other room, food and gallery images are loaded from Unsplash URLs already present in the source.

## Scope note

This package contains the supplied client-side React website and the Vite/Tailwind setup needed to run it. It does not add a backend, database, real payment processing, or persistent reservation/order storage.
