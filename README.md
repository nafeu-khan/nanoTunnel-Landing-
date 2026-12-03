# Landing site

Product site for our apps (first: **nanoTunnel**).

| Folder | What it is |
|---|---|
| `frontend/` | Next.js 16 (App Router, TypeScript, `motion`): landing page, animated nanoTunnel tour, `/apps/<slug>` pages, and a runtime proxy `/api/*` to the backend |
| `backend/` | Express 5 API: app catalog (`data/apps.json`), installer downloads (`downloads/<slug>/`), download counters, SHA-256 checksums. See `backend/README.md` |

## Configure

```bash
cp .env.example .env     # then edit
```

The site name is not final, so it lives only in `.env` (`SITE_NAME`, `SITE_TAGLINE`, `SITE_DESCRIPTION`, `SITE_URL`,
`CONTACT_EMAIL`, `GITHUB_URL`). Both services read these values at **runtime**, so a new name needs only a restart, not a rebuild:

```bash
make restart             # = docker compose -f docker-compose.prod.yml up -d
```

## Run

| | Command | URL |
|---|---|---|
| Production | `make prod` (`docker compose -f docker-compose.prod.yml up -d --build`) | `http://$WEB_BIND:$WEB_PORT` (default 127.0.0.1:3090) |
| Development (hot reload) | `make dev` (`docker compose -f docker-compose.dev.yml up`) | site 127.0.0.1:3091, API 127.0.0.1:4001 |

* **prod**: built images (Next.js standalone server, Express), non-root, healthchecks, CPU/RAM limits. Only the
  frontend is published; the backend is reachable only inside the compose network. Put nginx/Caddy in front for TLS
  (or set `WEB_BIND=0.0.0.0`).
* **dev**: `node:24-alpine` with the source folders mounted; `next dev` and `node --watch` reload on save. The
  containers run as `UID`/`GID` from `.env`, so files they create stay yours.

## Publish a download

1. Copy the installer into `backend/downloads/<app-slug>/` (prod: `DOWNLOADS_PATH`, mounted read-only).
   The platform, architecture and version are detected from the file name, e.g. `nanoTunnel_0.2.0_amd64.deb`,
   `nanoTunnel_0.2.0_x64-setup.exe`, `nanoTunnel_0.2.0_aarch64.dmg`, `nanoTunnel_0.2.0_universal.apk`.
2. That's it. It appears on the site within about 5 s, with its size and SHA-256.

Stable links for docs and READMEs: `/api/download/<slug>/latest/<linux|windows|macos|android>`.

## Add an app

Add an entry to `backend/data/apps.json` (copy the nanoTunnel one; `status`: `available` | `beta` | `soon`).
It is reloaded automatically and shows up in the apps grid and at `/apps/<slug>`. Replace one of the two
`soon` placeholders when the next app is ready. A custom showcase section like nanoTunnel's tour goes in
`frontend/app/page.tsx`.
