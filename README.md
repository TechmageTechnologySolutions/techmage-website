# techmage.in

Company website for TechMage Solutions, built with [Astro](https://astro.build).
The build produces plain static files (HTML with inlined CSS, a font, and images) with **no client-side JavaScript**,
so it can be served by any web server.

- [Local development](#local-development)
- [Editing content](#editing-content)
- [Deployment with Docker](#deployment-with-docker)
- [Deployment without Docker](#deployment-without-docker)
- [Updating the site](#updating-the-site)
- [Troubleshooting](#troubleshooting)

---

## Local development

Requires Node.js 20+ (Node 24 recommended).

```sh
npm install
npm run dev       # dev server with live reload → http://localhost:4321
npm run build     # production build → dist/
npm run preview   # serve the built dist/ → http://localhost:4321
```

## Editing content

| What                                        | Where                                                |
| ------------------------------------------- | ---------------------------------------------------- |
| Phone, WhatsApp, optional email / Instagram | `src/site.ts`                                        |
| Page sections and copy                      | `src/pages/index.astro`                              |
| Header / footer                             | `src/components/Header.astro`, `Footer.astro`        |
| Colours, typography                         | `src/styles/global.css`                              |
| Logo                                        | `public/logo.webp` (original: `src/logo-source.png`) |
| SEO title / description, social preview     | `src/layouts/Base.astro`, `public/og.png`            |

Leave `email` or `instagram` empty in `src/site.ts` and they are hidden from the page automatically.

---

## Deployment with Docker

The `Dockerfile` is a two-stage build: Node builds the site, then a small **nginx** image serves the static files
with gzip, cache headers and the custom 404 page. Only Docker is needed on the server, not Node.

### Run it

```sh
git clone https://github.com/TechmageTechnologySolutions/techmage-website.git
cd techmage-website
docker compose up -d --build
```

The site is now at `http://<server>:8080`.

Without Compose:

```sh
docker build -t techmage-website .
docker run -d --name techmage-website -p 8080:80 --restart unless-stopped techmage-website
```

### Ports

The container always listens on port **80 inside**. Choose the host port in `docker-compose.yml`
(format `"HOST:CONTAINER"`, so change only the left-hand side):

```yaml
ports:
  - "8080:80"              # host port 8080 (default)
  # - "80:80"              # host port 80, if nothing else on the server uses it
  # - "127.0.0.1:8080:80"  # local only, when an existing reverse proxy on the server forwards to it
```

With `docker run`, use the same value in `-p`, e.g. `-p 80:80`.

### Behind an existing reverse proxy

If the server already has nginx / Traefik / Nginx Proxy Manager handling the domain, bind the container to
`127.0.0.1:8080:80` and point the proxy at `http://127.0.0.1:8080`. For host nginx:

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

If the proxy runs as a container on the same Docker network, it can point at `http://techmage-website:80`
instead, and no port needs publishing.

### Shipping the image without building on the server

```sh
# On your machine
docker build -t techmage-website .
docker save techmage-website | gzip > techmage-website-image.tar.gz
scp techmage-website-image.tar.gz user@server:~

# On the server
docker load < techmage-website-image.tar.gz
docker run -d --name techmage-website -p 8080:80 --restart unless-stopped techmage-website
```

The image must match the server's CPU architecture. For an ARM server, build with
`docker buildx build --platform linux/arm64 -t techmage-website --load .`

---

## Deployment without Docker

The site is just files. Build once, then serve `dist/` with any web server.

```sh
npm ci
npm run build          # → dist/
```

### On a server with nginx (or Apache)

Copy the **contents** of `dist/` to the web root, e.g.:

```sh
sudo mkdir -p /var/www/techmage
sudo cp -r dist/. /var/www/techmage/
```

nginx server block. The repo's `nginx.conf` has the same rules:

```nginx
server {
    listen 80;
    server_name techmage.in www.techmage.in;
    root /var/www/techmage;
    index index.html;

    gzip on;
    gzip_types text/css application/javascript image/svg+xml application/manifest+json application/xml text/plain;

    location / {
        try_files $uri $uri/ $uri.html =404;
        add_header Cache-Control "no-cache";
    }
    location ~* \.(?:woff2|webp|png|ico|svg|webmanifest)$ {
        expires 30d;
        add_header Cache-Control "public";
    }
    error_page 404 /404.html;
}
```

Then `sudo nginx -t && sudo systemctl reload nginx`.

Apache needs no special config. Copy the files into the document root and add `ErrorDocument 404 /404.html`
if you want the custom 404 page.

### Shared hosting / cPanel

Upload the **contents** of `dist/` (not the folder itself) into `public_html/` via File Manager or FTP.
`index.html` must sit directly in `public_html/`.

### Static hosting platforms

Cloudflare Pages, Netlify or Vercel: connect this repository with build command `npm run build` and output
directory `dist`. Every push to `main` then redeploys automatically.

---

## Updating the site

| Setup         | Command                                                                       |
| ------------- | ----------------------------------------------------------------------------- |
| Docker        | `git pull && docker compose up -d --build`                                    |
| nginx/Apache  | `git pull && npm ci && npm run build && sudo cp -r dist/. /var/www/techmage/` |
| Shared hosting| `npm run build`, then re-upload the contents of `dist/`                       |
| Static host   | `git push` to `main`                                                          |

With Docker, remove old images occasionally with `docker image prune -f`.

## Troubleshooting

| Symptom | Check |
| ------- | ----- |
| `port is already allocated` / `address already in use` | Another service uses that host port: `sudo ss -tlnp \| grep :8080`. Pick a different left-hand port. |
| Container running but page doesn't load | `docker compose ps` and `docker compose logs web`. `curl -I http://localhost:8080` on the server should return `200`. |
| Old version still showing | Hard refresh (Ctrl+Shift+R). HTML is served with `no-cache`, so a normal reload normally picks up changes. |
| Unstyled page / missing images | The `dist` folder itself was uploaded instead of its **contents**. |
