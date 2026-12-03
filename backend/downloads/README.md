# downloads/

One folder per app, named exactly like the app's `slug` in `data/apps.json`:

```
downloads/
  nanotunnel/
    nanoTunnel_0.1.0_amd64.deb
    nanoTunnel_0.1.0_x86_64.rpm
    nanoTunnel_0.1.0_amd64.AppImage
    nanoTunnel_0.1.0_x64-setup.exe
    nanoTunnel_0.1.0_universal.dmg
    nanoTunnel_0.1.0_arm64.apk
```

- Every regular file in an app folder is listed by `GET /api/apps/<slug>`.
  Symlinks, dotfiles, `README*`, `*.md`, `*.sha256`, `*.sig`, `*.idsig` are ignored.
- Platform and kind come from the extension (`.AppImage .deb .rpm` linux,
  `.msi .exe` windows, `.dmg .app.tar.gz` macos, `.apk` android, anything else "other").
- Arch is parsed from the name (`amd64`/`x86_64`/`x64`, `arm64`/`aarch64`, `universal`),
  version from `_1.2.3` or `-1.2.3`.
- SHA-256 is computed in the background; to supply it yourself, add `<file>.sha256`
  (first hex token is used).
- Folders whose name is not a catalog slug are ignored.
- Changes are picked up within ~5 seconds; no restart needed.

In Docker, mount this folder read-only (e.g. at `/data/downloads`) and set `DOWNLOADS_DIR`.
