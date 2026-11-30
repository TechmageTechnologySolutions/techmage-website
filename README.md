# techmage.in

Static company site built with [Astro](https://astro.build). Outputs plain HTML with inlined CSS and no client-side JavaScript.

## Develop

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # → dist/
npm run preview   # serve dist/ locally
```

## Edit content

- Company details (phone, WhatsApp, optional email/Instagram): `src/site.ts`
- Page sections and copy: `src/pages/index.astro`
- Colours and type: `src/styles/global.css`
- Logo: `public/logo.webp` (source: `src/logo-source.png`)

## Deploy

`dist/` is plain static files, so it runs on any static host: Cloudflare Pages, Netlify, Vercel or GitHub Pages.
Build command `npm run build`, output directory `dist`.

## Docker

The image is built in two stages: Node builds the site, then nginx serves the result with gzip and cache headers.

```sh
docker compose up -d --build      # → http://localhost:8080
# or
docker build -t techmage-website .
docker run -d -p 8080:80 --restart unless-stopped techmage-website
```

Put a reverse proxy in front for HTTPS (Caddy, Traefik, or nginx with Let's Encrypt), or change the port mapping to `80:80`.
