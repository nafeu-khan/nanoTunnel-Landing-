# landing backend

Small Express 5 API that serves the app catalog and installer downloads for the landing site.
No database: the catalog is `data/apps.json`, installers are files in `downloads/<slug>/`,
download counters are a JSON file.

```sh
npm install
npm run dev      # node --watch
npm start
```

## Endpoints

| Method | Path | Response |
| --- | --- | --- |
| GET | `/api/health` | `{ ok: true, uptime }` |
| GET | `/api/site` | `{ name, tagline, description, contactEmail, githubUrl }` (unset = `null`) |
| GET | `/api/apps` | `{ apps: App[] }` |
| GET | `/api/apps/:slug` | `App`, or 404 `{ error }` |
| GET | `/api/download/:slug/:file` | the file as an attachment (Range, ETag, Last-Modified). 404 unless `file` is in the listing |
| GET | `/api/download/:slug/latest/:platform` | 302 to the best file for `linux`, `windows`, `macos`, `android`; optional `?arch=x64\|arm64\|universal`. 404 if none |

`App`: `{ slug, name, status: "available"|"beta"|"soon", tagline, description, icon, accent, version, platforms[], features[{title, body, icon}], links{}, downloads: Download[] }`

`Download`: `{ file, platform, kind, label, arch, version, size, sizeLabel, sha256, updatedAt, downloads, url }`
(`sha256` is `null` until the background hash finishes).

"Latest" preference: linux `.AppImage > .deb > .rpm`, windows `.msi > .exe`, macos `.dmg > .app.tar.gz`,
android `.apk`. On linux/windows x64 (or universal / arch-less) builds win unless `?arch=` says otherwise.

A download is counted when a GET completes with 200, or 206 for a range starting at byte 0
(resumed chunks, HEAD and 304 are not counted).

## Environment

All optional. Relative paths resolve against this folder. See `.env.example`.

| Variable | Default |
| --- | --- |
| `PORT` | `4000` |
| `HOST` | `0.0.0.0` |
| `DOWNLOADS_DIR` | `./downloads` |
| `CATALOG_FILE` | `./data/apps.json` |
| `STATS_FILE` | `./data/stats/downloads.json` |
| `CORS_ORIGIN` | empty = same-origin only; comma list of origins, or `*` |
| `TRUST_PROXY` | `loopback, linklocal, uniquelocal` (also `true`, `false`, hop count) |
| `SITE_NAME` | `nanoApps` |
| `SITE_TAGLINE`, `SITE_DESCRIPTION`, `CONTACT_EMAIL`, `GITHUB_URL` | unset (`null`) |

## Adding an app

1. Add an entry to `data/apps.json` (`slug` must match `^[a-z0-9-]{1,64}$`).
   The catalog is re-read automatically when the file changes.
2. Create `downloads/<slug>/` and drop the installers in. They show up within ~5 s.
   See `downloads/README.md` for the naming conventions.

## Docker

```sh
docker build -t landing-backend .
docker run -d --name landing-backend -p 127.0.0.1:4000:4000 \
  -v /srv/landing/downloads:/data/downloads:ro -e DOWNLOADS_DIR=/data/downloads \
  -v landing-stats:/data/stats -e STATS_FILE=/data/stats/downloads.json \
  landing-backend
```

The image runs as the `node` user and has a HEALTHCHECK on `/api/health`.
To override the catalog, mount a file and set `CATALOG_FILE`.
