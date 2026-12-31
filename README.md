# Satendra Rajput portfolio

Angular 22 and SCSS. The production build prerenders each route to HTML. Publish the contents of web/dist/site/browser at the domain root on a static host supporting directory indexes. No application server or database is needed.

## Local checks

Use Node 24 and npm 11.

```sh
cd web
npm ci
npm run lint
npm test -- --watch=false
npm run build -- --output-path dist/site
python3 -m http.server 3000 --directory dist/site/browser
```

Run `node smoke.mjs` from web in another terminal. Use `npm start` for interactive development.

Contact links use src/app/portfolio-data.ts. WhatsApp uses the mobile number. Portrait icons are in public. Update the production origin in src/app/catalog.ts if changing domains.
