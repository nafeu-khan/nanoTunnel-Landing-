import type { App } from "./types";

/**
 * Used only when the backend cannot be reached, so the landing page still renders.
 * The real catalog lives in backend/data/apps.json.
 */
export const FALLBACK_APPS: App[] = [
  {
    slug: "nanotunnel",
    name: "nanoTunnel",
    status: "available",
    tagline: "An agentless SSH workstation that never weighs on your servers.",
    description:
      "Terminal, files, tunnels, live monitoring and server management over a single SSH connection. Nothing to install on the server.",
    icon: "nanotunnel",
    accent: "#38bdf8",
    version: "0.1.0",
    platforms: ["linux", "windows", "macos", "android"],
    features: [
      { icon: "terminal", title: "Terminal", body: "A fast xterm-based SSH terminal with password, key and SSH-agent auth, jump hosts and several shells per connection." },
      { icon: "session", title: "Persistent sessions", body: "Commands keep running after you close the tab, disconnect or quit, and you reattach on reconnect. No tmux needed." },
      { icon: "gauge", title: "Agentless live dashboard", body: "CPU, memory, disk and network read from /proc over the open SFTP channel. No process per sample, and the client does the math." },
      { icon: "folder", title: "SFTP file manager", body: "Browse, upload and download with progress, rename, delete, create folders and edit text files in place." },
      { icon: "tunnel", title: "Port forwarding", body: "Open local tunnels to databases and internal services from the Tunnels tab." },
      { icon: "server", title: "Server management on demand", body: "System, Docker, Logs and Cron views run only when you open them." },
      { icon: "bell", title: "Alerts", body: "Per-server alerts in the app or on the server via cron, with webhook and bot channels." },
      { icon: "shield", title: "Secure by default", body: "Trust-on-first-use host keys with SHA-256 fingerprints. A changed key is a hard error. Secrets go only to the OS keychain." },
      { icon: "broom", title: "Clean footprint", body: "Everything it places on a server lives in ~/.nanotunnel, and one click removes it all. Your dotfiles are never touched." },
      { icon: "devices", title: "Cross-platform", body: "Linux, Windows, macOS and Android from one codebase built with Tauri, Rust and React." },
      { icon: "import", title: "Import from ~/.ssh/config", body: "Bring your existing hosts in with one click." },
    ],
    downloads: [],
  },
  {
    slug: "app-two",
    name: "Coming soon",
    status: "soon",
    tagline: "Another small, sharp tool is in the works.",
    description: "",
    icon: "soon",
    accent: "#a78bfa",
    version: null,
    platforms: [],
    features: [],
    downloads: [],
  },
  {
    slug: "app-three",
    name: "Coming soon",
    status: "soon",
    tagline: "Another small, sharp tool is in the works.",
    description: "",
    icon: "soon",
    accent: "#f59e0b",
    version: null,
    platforms: [],
    features: [],
    downloads: [],
  },
];
