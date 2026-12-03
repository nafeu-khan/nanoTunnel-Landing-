"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

/* ------------------------------------------------------------------------ *
 * An auto-playing, fictional walkthrough of the nanoTunnel app.
 * All hosts, numbers and output below are illustrative.
 * ------------------------------------------------------------------------ */

type SceneId = "connect" | "terminal" | "monitor" | "files" | "tunnels";

const SCENES: { id: SceneId; nav: string; icon: string; title: string; body: string; ms: number }[] = [
  {
    id: "connect",
    nav: "Connect",
    icon: "shield",
    title: "Connect once.",
    body: "One SSH connection per server carries your shells, files, metrics and tunnels. Host keys are checked on first use and pinned.",
    ms: 6000,
  },
  {
    id: "terminal",
    nav: "Terminal",
    icon: "terminal",
    title: "Work in a real terminal.",
    body: "Several shells per server, and sessions that keep running when you close the tab or your Wi-Fi drops.",
    ms: 7600,
  },
  {
    id: "monitor",
    nav: "Dashboard",
    icon: "gauge",
    title: "Watch it live, with no agent.",
    body: "Metrics come straight from /proc over SFTP. Polling slows down when you look away and stops when you minimize.",
    ms: 7600,
  },
  {
    id: "files",
    nav: "Files",
    icon: "folder",
    title: "Move files without switching apps.",
    body: "Uploads and downloads with progress, plus in-place editing of config files over SFTP.",
    ms: 6500,
  },
  {
    id: "tunnels",
    nav: "Tunnels",
    icon: "tunnel",
    title: "Reach private services.",
    body: "Forward a local port to a database or dashboard that only your server can see.",
    ms: 6500,
  },
];

const SERVERS = [
  { name: "prod-web-01", ok: true },
  { name: "db-primary", ok: true },
  { name: "edge-02", ok: true },
  { name: "staging", ok: false },
];

export function AppDemo() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const progress = useRef(0);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  useEffect(() => {
    if (reduce) setPaused(true);
  }, [reduce]);

  const playing = started && inView && !paused;

  // progress bars: finished steps full, upcoming empty
  useLayoutEffect(() => {
    bars.current.forEach((el, i) => {
      if (el) el.style.transform = `scaleX(${i < idx ? 1 : i === idx ? progress.current : 0})`;
    });
  }, [idx]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      progress.current += (now - last) / SCENES[idx].ms;
      last = now;
      if (progress.current >= 1) {
        progress.current = 0;
        setIdx((i) => (i + 1) % SCENES.length);
        return;
      }
      const el = bars.current[idx];
      if (el) el.style.transform = `scaleX(${progress.current})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, idx]);

  const go = (i: number) => {
    progress.current = 0;
    setIdx(i);
  };

  const scene = SCENES[idx];
  const navActive = scene.id === "connect" ? "terminal" : scene.id;

  return (
    <div className="demo" ref={rootRef}>
      <div className="demo-steps" role="tablist" aria-label="nanoTunnel tour">
        {SCENES.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === idx}
            className={`step ${i === idx ? "is-active" : ""}`}
            onClick={() => go(i)}
          >
            <span className="step-head">
              <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="step-title">{s.title}</span>
            </span>
            <AnimatePresence initial={false}>
              {i === idx && (
                <motion.span
                  className="step-body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span>{s.body}</span>
                </motion.span>
              )}
            </AnimatePresence>
            <span className="step-track">
              <span
                className="step-bar"
                ref={(el) => {
                  bars.current[i] = el;
                }}
              />
            </span>
          </button>
        ))}
        <button className="demo-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? "▶ Play tour" : "❚❚ Pause tour"}
        </button>
      </div>

      <div className="win" aria-label="Animated preview of the nanoTunnel app" role="img">
        <div className="win-bar">
          <span className="win-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="win-title">nanoTunnel — prod-web-01</span>
          <span className="win-chip">
            <i /> 1 connection
          </span>
        </div>
        <div className="win-body">
          <aside className="win-side">
            <div className="side-label">Servers</div>
            {SERVERS.map((s, i) => (
              <div key={s.name} className={`side-server ${i === 0 ? "is-active" : ""}`}>
                <i className={s.ok ? "up" : "down"} />
                {s.name}
              </div>
            ))}
            <div className="side-label">Views</div>
            {SCENES.filter((s) => s.id !== "connect").map((s) => (
              <div key={s.id} className={`side-nav ${navActive === s.id ? "is-active" : ""}`}>
                <Icon name={s.icon} size={14} />
                {s.nav}
              </div>
            ))}
          </aside>
          <div className="win-main">
            {started && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={scene.id}
                  className="scene"
                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ duration: 0.35 }}
                >
                  {scene.id === "connect" && <SceneConnect />}
                  {scene.id === "terminal" && <SceneTerminal />}
                  {scene.id === "monitor" && <SceneMonitor />}
                  {scene.id === "files" && <SceneFiles />}
                  {scene.id === "tunnels" && <SceneTunnels />}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- helpers -------------------------------- */

function useElapsed(stepMs = 40) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setT(performance.now() - start), stepMs);
    return () => clearInterval(id);
  }, [stepMs]);
  return t;
}

const rise = (delay: number) => ({
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0 },
  transition: { delay, duration: 0.4 },
});

/* --------------------------------- scenes --------------------------------- */

function SceneConnect() {
  const t = useElapsed(100);
  const trusted = t > 2500;
  return (
    <div className="sc-connect">
      <div className="sc-connect-head">
        <span className="sc-kicker">Connecting</span>
        <b>deploy@prod-web-01</b>
        <span className="muted"> · 10.0.4.21:22</span>
      </div>
      <ul className="sc-log">
        <motion.li {...rise(0.2)}>
          <Icon name="check" size={14} /> TCP connected
        </motion.li>
        <motion.li {...rise(0.8)} className="sc-hostkey">
          <div>
            <span className="tag amber">New host key</span> ED25519
            <div className="mono fp">SHA256:4fJqR2v…Xn8Lx2c</div>
          </div>
          <motion.span
            className={`btn-mini ${trusted ? "is-done" : ""}`}
            animate={trusted ? { scale: [1, 0.92, 1] } : { scale: [1, 1.04, 1] }}
            transition={trusted ? { duration: 0.3 } : { duration: 1.2, repeat: Infinity }}
          >
            {trusted ? "Trusted · pinned" : "Trust"}
          </motion.span>
        </motion.li>
        {trusted && (
          <>
            <motion.li {...rise(0.3)}>
              <Icon name="check" size={14} /> Authenticated with ssh-agent (ed25519)
            </motion.li>
            <motion.li {...rise(0.9)}>
              <Icon name="check" size={14} /> Channels ready: shell · sftp · metrics
            </motion.li>
            <motion.li {...rise(1.5)} className="sc-strong">
              <span className="tag cyan">1 connection</span> nothing installed on the server
            </motion.li>
          </>
        )}
      </ul>
    </div>
  );
}

const SCRIPT = [
  { cmd: "uptime", out: [" 14:02:11 up 41 days,  2 users,  load average: 0.21, 0.18, 0.15"] },
  {
    cmd: "docker ps --format '{{.Names}}  {{.Status}}'",
    out: ["web      Up 3 days (healthy)", "worker   Up 3 days", "redis    Up 12 days"],
  },
  { cmd: "./deploy.sh v2.4.1", out: ["→ pulling image ........ done", "→ migrating ............ done", "→ restarting web ....... done ✓"] },
];
const CHAR_MS = 32;
const PAUSE_MS = 260;
const LINE_MS = 130;
const GAP_MS = 420;

function SceneTerminal() {
  const t = useElapsed(30);
  const lines: { kind: "cmd" | "out"; text: string; typing?: boolean }[] = [];
  let clock = 200;
  let done = true;
  for (const step of SCRIPT) {
    if (t < clock) {
      done = false;
      break;
    }
    const typed = Math.min(step.cmd.length, Math.floor((t - clock) / CHAR_MS));
    const typing = typed < step.cmd.length;
    lines.push({ kind: "cmd", text: step.cmd.slice(0, typed), typing });
    clock += step.cmd.length * CHAR_MS + PAUSE_MS;
    if (typing || t < clock) {
      done = false;
      break;
    }
    const shown = Math.min(step.out.length, Math.floor((t - clock) / LINE_MS) + 1);
    step.out.slice(0, shown).forEach((o) => lines.push({ kind: "out", text: o }));
    clock += step.out.length * LINE_MS + GAP_MS;
    if (shown < step.out.length || t < clock) {
      done = shown === step.out.length && step === SCRIPT[SCRIPT.length - 1];
      if (!done) break;
    }
  }
  const idle = done || lines.length === 0 || lines[lines.length - 1].kind === "out";

  return (
    <div className="sc-term">
      <div className="term-tabs">
        <span className="term-tab is-active">
          <i /> shell 1
        </span>
        <span className="term-tab">shell 2</span>
        <span className="term-tab ghost">+</span>
      </div>
      <pre className="term">
        {lines.map((l, i) =>
          l.kind === "cmd" ? (
            <div key={i}>
              <span className="p-user">deploy@prod-web-01</span>
              <span className="p-path">:~</span>
              <span className="p-sym">$ </span>
              {l.text}
              {l.typing && <span className="caret" />}
            </div>
          ) : (
            <div key={i} className={l.text.includes("✓") ? "out ok" : "out"}>
              {l.text}
            </div>
          ),
        )}
        {idle && (
          <div>
            <span className="p-user">deploy@prod-web-01</span>
            <span className="p-path">:~</span>
            <span className="p-sym">$ </span>
            <span className="caret" />
          </div>
        )}
      </pre>
      <AnimatePresence>
        {done && (
          <motion.div
            className="term-toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Icon name="session" size={15} />
            Session kept on the server. Safe to close this tab.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type PollMode = "visible" | "background" | "minimized";
const POLL: Record<PollMode, { label: string; every: number | null; tone: string }> = {
  visible: { label: "Visible · every 2 s", every: 700, tone: "lime" },
  background: { label: "In background · every 15 s", every: 2200, tone: "amber" },
  minimized: { label: "Minimized · paused", every: null, tone: "muted" },
};

function Gauge({ label, value, color }: { label: string; value: number; color: string }) {
  const r = 30;
  return (
    <div className="gauge">
      <svg viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} className="gauge-bg" />
        <motion.circle
          cx="40"
          cy="40"
          r={r}
          stroke={color}
          style={{ color }}
          className="gauge-fg"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: value / 100 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="gauge-val">
        <b>{Math.round(value)}</b>
        <small>%</small>
      </div>
      <div className="gauge-label">{label}</div>
    </div>
  );
}

function SceneMonitor() {
  const [mode, setMode] = useState<PollMode>("visible");
  const [v, setV] = useState({ cpu: 22, mem: 61, disk: 48, swap: 4 });
  const [rx, setRx] = useState<number[]>(() => Array.from({ length: 32 }, (_, i) => 30 + 12 * Math.sin(i / 3)));
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const a = setTimeout(() => setMode("background"), 3000);
    const b = setTimeout(() => setMode("minimized"), 5400);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  useEffect(() => {
    const every = POLL[mode].every;
    if (!every) return;
    const id = setInterval(() => {
      setTicks((n) => n + 1);
      setV((p) => ({
        cpu: Math.max(8, Math.min(72, p.cpu + (Math.random() - 0.45) * 14)),
        mem: Math.max(58, Math.min(66, p.mem + (Math.random() - 0.5) * 2)),
        disk: 48,
        swap: 4,
      }));
      setRx((p) => [...p.slice(1), Math.max(6, Math.min(70, p[p.length - 1] + (Math.random() - 0.5) * 26))]);
    }, every);
    return () => clearInterval(id);
  }, [mode]);

  const w = 260;
  const h = 70;
  const pts = rx.map((y, i) => `${(i / (rx.length - 1)) * w},${h - y}`).join(" ");

  return (
    <div className="sc-mon">
      <div className="mon-head">
        <motion.span key={mode} className={`poll tone-${POLL[mode].tone}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          <i /> {POLL[mode].label}
        </motion.span>
        <span className="mon-meta">
          server processes: <b>1</b> · samples: <b>{ticks}</b>
        </span>
      </div>
      <div className="gauges">
        <Gauge label="CPU" value={v.cpu} color="#38bdf8" />
        <Gauge label="Memory" value={v.mem} color="#a78bfa" />
        <Gauge label="Disk /" value={v.disk} color="#fbbf24" />
        <Gauge label="Swap" value={v.swap} color="#a3e635" />
      </div>
      <div className="net">
        <div className="net-head">
          <span>eth0 · receive</span>
          <span className="mono">{(rx[rx.length - 1] / 9).toFixed(1)} MB/s</span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="net-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#38bdf8" stopOpacity=".35" />
              <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#net-fill)" />
          <polyline points={pts} fill="none" stroke="#38bdf8" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="mon-foot">CPU % and rates are computed on your machine, using the server&apos;s own clock.</div>
    </div>
  );
}

const FILES = [
  { name: "releases/", size: "—", dir: true },
  { name: "storage/", size: "—", dir: true },
  { name: "docker-compose.yml", size: "2.1 KB" },
  { name: "nginx.conf", size: "3.4 KB" },
  { name: ".env.production", size: "1.2 KB" },
];

function SceneFiles() {
  const t = useElapsed(50);
  const pct = Math.max(0, Math.min(100, ((t - 600) / 2600) * 100));
  const uploaded = pct >= 100;
  const editing = t > 3900;
  return (
    <div className="sc-files">
      <div className="crumbs mono">
        <span className="muted">sftp://prod-web-01</span> / var / www / <b>app</b>
      </div>
      <div className="file-grid">
        <div className="files">
          <div className="file-row head">
            <span>Name</span>
            <span>Size</span>
          </div>
          {FILES.map((f, i) => (
            <motion.div
              key={f.name}
              className={`file-row ${editing && f.name === "nginx.conf" ? "is-active" : ""}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.05 * i }}
            >
              <span>
                <Icon name={f.dir ? "folder" : "copy"} size={14} /> {f.name}
              </span>
              <span className="muted">{f.size}</span>
            </motion.div>
          ))}
          <motion.div className="file-row upload" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ delay: 0.5 }}>
            <span>
              <Icon name={uploaded ? "check" : "import"} size={14} /> release-2.4.1.tar.gz
            </span>
            <span className="mono muted">{uploaded ? "24.8 MB" : `${Math.round(pct)}%`}</span>
            <span className="upbar">
              <span style={{ transform: `scaleX(${pct / 100})` }} />
            </span>
          </motion.div>
        </div>
        <AnimatePresence>
          {editing && (
            <motion.div
              className="editor"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="editor-head">
                nginx.conf <span className="tag lime">saved</span>
              </div>
              <pre className="mono">
                <span className="ln">12</span> server_name example.com;{"\n"}
                <span className="ln">13</span> <mark>client_max_body_size 64m;</mark>
                {"\n"}
                <span className="ln">14</span> location / {"{"}
                {"\n"}
                <span className="ln">15</span>   proxy_pass http://web:8080;
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const TUNNELS = [
  { name: "postgres", local: "5432", remote: "db.internal:5432" },
  { name: "grafana", local: "3000", remote: "127.0.0.1:3000" },
  { name: "redis", local: "6379", remote: "cache.internal:6379" },
];

function SceneTunnels() {
  const t = useElapsed(80);
  const redisOn = t > 3000;
  const mb = (t / 1000) * 3.7;
  return (
    <div className="sc-tun">
      <div className="tun-diagram">
        <div className="tun-node">
          <small>your machine</small>
          <b className="mono">localhost:5432</b>
        </div>
        <div className="tun-pipe">
          {[0, 1, 2, 3].map((i) => (
            <motion.i
              key={i}
              className="tun-packet"
              initial={{ left: "0%", opacity: 0 }}
              animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, delay: i * 0.4, repeat: Infinity, ease: "linear" }}
            />
          ))}
          {[0, 1].map((i) => (
            <motion.i
              key={`r${i}`}
              className="tun-packet back"
              initial={{ left: "100%", opacity: 0 }}
              animate={{ left: ["100%", "0%"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, delay: 0.2 + i * 0.8, repeat: Infinity, ease: "linear" }}
            />
          ))}
          <span className="tun-via">via prod-web-01 · ssh</span>
        </div>
        <div className="tun-node far">
          <small>private network</small>
          <b className="mono">db.internal:5432</b>
        </div>
      </div>
      <div className="tun-list">
        {TUNNELS.map((tn, i) => {
          const on = i < 2 || redisOn;
          return (
            <div key={tn.name} className={`tun-row ${on ? "on" : ""}`}>
              <span className="tun-name">{tn.name}</span>
              <span className="mono muted">
                L {tn.local} → {tn.remote}
              </span>
              <span className={`toggle ${on ? "on" : ""}`}>
                <motion.i layout transition={{ type: "spring", stiffness: 500, damping: 30 }} />
              </span>
            </div>
          );
        })}
      </div>
      <div className="tun-foot mono">
        ↓ {mb.toFixed(1)} MB · ↑ {(mb / 9).toFixed(1)} MB · {redisOn ? 3 : 2} forwards over 1 SSH connection
      </div>
    </div>
  );
}
