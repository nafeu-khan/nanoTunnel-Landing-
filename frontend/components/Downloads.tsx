"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { Download, Platform } from "@/lib/types";
import { Icon } from "./Icon";

const ORDER: Platform[] = ["linux", "windows", "macos", "android"];
const NAMES: Record<Platform, string> = {
  linux: "Linux",
  windows: "Windows",
  macos: "macOS",
  android: "Android",
  other: "Other",
};

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  if (/windows/i.test(ua)) return "windows";
  if (/mac os x|macintosh/i.test(ua) && !/iphone|ipad/i.test(ua)) return "macos";
  if (/linux|x11/i.test(ua)) return "linux";
  return "linux";
}

function Sha({ hash }: { hash: string | null }) {
  const [copied, setCopied] = useState(false);
  if (!hash) return <span className="sha muted">SHA-256 computing…</span>;
  return (
    <button
      className="sha"
      title={`SHA-256: ${hash}\nClick to copy`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(hash);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {
          /* clipboard blocked: the title still shows the hash */
        }
      }}
    >
      <Icon name={copied ? "check" : "copy"} size={13} />
      <span className="mono">{copied ? "copied" : `sha256 ${hash.slice(0, 12)}…`}</span>
    </button>
  );
}

export function Downloads({
  appName,
  platforms,
  downloads,
  online,
}: {
  appName: string;
  platforms: string[];
  downloads: Download[];
  online: boolean;
}) {
  const tabs = useMemo(() => {
    const set = new Set<Platform>([...(platforms as Platform[]), ...downloads.map((d) => d.platform)]);
    const list = ORDER.filter((p) => set.has(p));
    if (downloads.some((d) => d.platform === "other")) list.push("other");
    return list.length ? list : ORDER;
  }, [platforms, downloads]);

  const [active, setActive] = useState<Platform>(tabs[0]);
  const [detected, setDetected] = useState<Platform | null>(null);

  useEffect(() => {
    const p = detectPlatform();
    setDetected(p);
    if (tabs.includes(p)) setActive(p);
  }, [tabs]);

  const files = downloads.filter((d) => d.platform === active);
  const [primary, ...rest] = files;

  return (
    <div className="dl">
      <div className="dl-tabs" role="tablist" aria-label="Platform">
        {tabs.map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={p === active}
            className={`dl-tab ${p === active ? "is-active" : ""}`}
            onClick={() => setActive(p)}
          >
            {p === active && <motion.span layoutId="dl-pill" className="dl-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <Icon name={p === "other" ? "devices" : p} size={16} />
            <span>{NAMES[p]}</span>
            {detected === p && <span className="dl-yours">your device</span>}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          className="dl-panel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
        >
          {!online && (
            <p className="dl-empty">Downloads are temporarily unavailable. Please try again in a few minutes.</p>
          )}
          {online && !primary && (
            <div className="dl-empty">
              <b>
                {appName} for {NAMES[active]} is on the way.
              </b>
              <span>Installers will appear here as soon as they are published.</span>
            </div>
          )}
          {online && primary && (
            <>
              <div className="dl-primary">
                <div>
                  <div className="dl-primary-label">{primary.label}</div>
                  <div className="dl-meta mono">
                    {primary.version && <span>v{primary.version}</span>}
                    {primary.arch && <span>{primary.arch}</span>}
                    <span>{primary.sizeLabel}</span>
                  </div>
                  <Sha hash={primary.sha256} />
                </div>
                <a className="btn btn-primary btn-lg" href={primary.url} download>
                  <Icon name="download" size={18} />
                  Download for {NAMES[active]}
                </a>
              </div>
              {rest.length > 0 && (
                <ul className="dl-others">
                  {rest.map((d) => (
                    <li key={d.file}>
                      <div>
                        <span className="dl-other-label">{d.label}</span>
                        <span className="dl-meta mono">
                          {d.version && <span>v{d.version}</span>}
                          {d.arch && <span>{d.arch}</span>}
                          <span>{d.sizeLabel}</span>
                        </span>
                      </div>
                      <Sha hash={d.sha256} />
                      <a className="btn btn-ghost btn-sm" href={d.url} download>
                        <Icon name="download" size={14} /> Download
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
