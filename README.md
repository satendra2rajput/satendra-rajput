# Satendra Rajput portfolio

Angular 22 and SCSS. The production build prerenders each route to HTML. Publish the contents of dist/web/browser at the domain root on a static host supporting directory indexes. No application server or database is needed.

## Vercel

Use the repository root (`./`) as the Root Directory. The included vercel.json runs `npm run build` and publishes `dist/web/browser`.

## Local checks

Use Node 24 and npm 11.

```sh
npm ci
npm run lint
npm test -- --watch=false
npm run build
python3 -m http.server 3000 --directory dist/web/browser
```

Run `node smoke.mjs` from the repository root in another terminal. Use `npm start` for interactive development.

Contact links use src/app/portfolio-data.ts. WhatsApp uses the mobile number. Portrait icons are in public. Update the production origin in src/app/catalog.ts if changing domains.
