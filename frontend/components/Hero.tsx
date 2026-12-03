"use client";

import { motion, useReducedMotion } from "motion/react";
import { Icon } from "./Icon";
import { TunnelVisual } from "./TunnelVisual";

export function Hero({
  siteName,
  tagline,
  description,
  featured,
}: {
  siteName: string;
  tagline: string;
  description: string;
  featured: { name: string; version: string | null; hasDownloads: boolean };
}) {
  const reduce = useReducedMotion();
  const words = tagline.split(" ");
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <section className="hero">
      <div className="hero-copy">
        <motion.a
          href="#nanotunnel"
          className="pill"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="pill-dot" />
          <span>
            New from {siteName}: <b>{featured.name}</b>
            {featured.version ? ` ${featured.version}` : ""}
          </span>
          <Icon name="arrow" size={14} />
        </motion.a>

        <h1 className="hero-title">
          {words.map((w, i) => (
            <span className="word-mask" key={i}>
              <motion.span
                className="word"
                initial={reduce ? { opacity: 0 } : { y: "110%" }}
                animate={reduce ? { opacity: 1 } : { y: "0%" }}
                transition={{ duration: 0.8, delay: 0.15 + i * 0.07, ease }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 + words.length * 0.05, ease }}
        >
          {description}
        </motion.p>

        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.65 + words.length * 0.05, ease }}
        >
          <a className="btn btn-primary" href="#nanotunnel">
            Meet {featured.name}
            <Icon name="arrow" size={16} />
          </a>
          <a className="btn btn-ghost" href="#download">
            <Icon name="download" size={16} />
            {featured.hasDownloads ? "Download" : "Get notified"}
          </a>
        </motion.div>

        <motion.ul
          className="hero-facts"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
        >
          <li>Local-first</li>
          <li>No server agents</li>
          <li>Linux · Windows · macOS · Android</li>
        </motion.ul>
      </div>

      <motion.div
        className="hero-visual"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.2, ease }}
      >
        <TunnelVisual />
      </motion.div>
    </section>
  );
}
