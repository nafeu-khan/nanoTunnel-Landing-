"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * An endless fly-through of arches (the nanoTunnel mark), with packets riding
 * the floor rails out of the vanishing point. Rings loop with pure CSS
 * (cheap, compositor-only); labels enter with motion.
 */
const RINGS = 9;
const VP = { x: 300, y: 300 }; // vanishing point

function Arch({ w, h }: { w: number; h: number }) {
  // arch footprint centred on the vanishing point, floor at +h/2
  const top = VP.y - h / 2 + w;
  const floor = VP.y + h / 2;
  return (
    <path
      d={`M ${VP.x - w} ${floor} V ${top} A ${w} ${w} 0 0 1 ${VP.x + w} ${top} V ${floor}`}
      fill="none"
      vectorEffect="non-scaling-stroke"
    />
  );
}

const CHIPS = [
  { text: "ssh · one connection", x: "4%", y: "16%", tone: "cyan" },
  { text: "/proc over sftp · 0 processes", x: "52%", y: "6%", tone: "lime" },
  { text: "L 5432 → db.internal:5432", x: "58%", y: "78%", tone: "violet" },
  { text: "~/.nanotunnel · removable", x: "0%", y: "70%", tone: "amber" },
] as const;

export function TunnelVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="tunnel" aria-hidden="true">
      <svg viewBox="0 0 600 600" className="tunnel-svg">
        <defs>
          <radialGradient id="tv-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#a3e635" stopOpacity=".9" />
            <stop offset=".25" stopColor="#38bdf8" stopOpacity=".35" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tv-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity=".45" />
          </linearGradient>
        </defs>

        <circle cx={VP.x} cy={VP.y} r="150" fill="url(#tv-glow)" className="tunnel-core" />

        {/* floor rails from the vanishing point to the viewer */}
        <g stroke="url(#tv-floor)" strokeWidth="1">
          {[-1, -0.45, 0, 0.45, 1].map((k) => (
            <line key={k} x1={VP.x} y1={VP.y} x2={VP.x + k * 238} y2={600 + 40} />
          ))}
        </g>

        {/* rings are scaled about the vanishing point (transform-origin in CSS) */}
        <g>
          {Array.from({ length: RINGS }, (_, i) => (
            <g
              key={i}
              className="tunnel-ring"
              style={{ animationDelay: `${(-i * 7) / RINGS}s`, ["--i" as string]: i }}
            >
              <Arch w={210} h={600} />
              {/* packets ride on alternate rings along the rails */}
              {i % 3 === 0 && <circle className="packet lime" cx={VP.x - 94} cy={VP.y + 300} r="5" />}
              {i % 3 === 1 && <circle className="packet cyan" cx={VP.x + 94} cy={VP.y + 300} r="5" />}
              {i % 4 === 2 && <circle className="packet violet" cx={VP.x} cy={VP.y + 300} r="4" />}
            </g>
          ))}
        </g>

        <circle cx={VP.x} cy={VP.y} r="5" fill="#ecfccb" className="tunnel-dot" />
      </svg>

      {CHIPS.map((c, i) => (
        <motion.span
          key={c.text}
          className={`float-chip tone-${c.tone}`}
          style={{ left: c.x, top: c.y }}
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={
            reduce
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: [0, -6, 0] }
          }
          transition={{
            opacity: { delay: 0.9 + i * 0.25, duration: 0.6 },
            scale: { delay: 0.9 + i * 0.25, duration: 0.6 },
            y: reduce
              ? { delay: 0.9 + i * 0.25 }
              : { delay: 1.5 + i * 0.25, duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <i />
          {c.text}
        </motion.span>
      ))}
    </div>
  );
}
