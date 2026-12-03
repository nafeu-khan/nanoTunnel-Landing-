"use client";

import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Measured against OpenSSH 9 (see nanotunnel/README.md, "How monitoring stays cheap"). */
const WAKEUPS = [
  { label: "Dashboard visible", value: 100, note: "≈100" },
  { label: "In background", value: 12, note: "≈12" },
  { label: "Minimized", value: 0, note: "0" },
];

function Count({ to, start }: { to: number; start: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    const c = animate(0, to, { duration: 1.4, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [start, to]);
  return <>{n}</>;
}

export function LightStats() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });

  return (
    <div className="light" ref={ref}>
      <div className="light-stats">
        <div className="stat">
          <b>
            <Count to={1} start={seen} />
          </b>
          <span>process on the server for the whole session: the SFTP server it already has</span>
        </div>
        <div className="stat">
          <b>
            <Count to={0} start={seen} />
          </b>
          <span>agents, daemons or packages to install on your servers</span>
        </div>
        <div className="stat">
          <b className="stat-small">2s · 15s · 0</b>
          <span>adaptive polling: visible, in background, minimized</span>
        </div>
      </div>

      <div className="wakeups">
        <div className="wakeups-head">
          <span>Server wakeups per 30 s</span>
          <span className="muted">measured against OpenSSH 9</span>
        </div>
        {WAKEUPS.map((w, i) => (
          <div className="wake-row" key={w.label}>
            <span className="wake-label">{w.label}</span>
            <span className="wake-track">
              <motion.span
                className="wake-bar"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: seen ? Math.max(w.value / 100, 0.004) : 0 }}
                transition={{ duration: 1.1, delay: 0.2 + i * 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
            <span className="wake-val mono">{w.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
