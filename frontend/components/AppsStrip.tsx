import Link from "next/link";
import type { App } from "@/lib/types";
import { Icon, NanoTunnelMark } from "./Icon";
import { Reveal } from "./Reveal";

const PLATFORM_ICON: Record<string, string> = {
  linux: "linux",
  windows: "windows",
  macos: "macos",
  android: "android",
};

export function AppsStrip({ apps }: { apps: App[] }) {
  return (
    <div className="apps">
      {apps.map((app, i) =>
        app.status === "soon" ? (
          <Reveal key={app.slug} delay={i * 0.08} className="app-card is-soon" >
            <span className="app-icon soon" style={{ color: app.accent }}>
              <Icon name="soon" size={22} />
            </span>
            <h3>{app.name}</h3>
            <p>{app.tagline}</p>
            <span className="app-status">In the workshop</span>
          </Reveal>
        ) : (
          <Reveal key={app.slug} delay={i * 0.08} className="app-card is-live">
            <div className="app-card-top">
              <span className="app-icon">{app.icon === "nanotunnel" ? <NanoTunnelMark size={40} /> : <Icon name={app.icon} />}</span>
              <span className={`app-badge ${app.status}`}>
                {app.status === "beta" ? "Beta" : "Available"}
                {app.version ? ` · v${app.version}` : ""}
              </span>
            </div>
            <h3>{app.name}</h3>
            <p>{app.tagline}</p>
            <div className="app-platforms">
              {app.platforms.map((p) => (
                <span key={p} title={p}>
                  <Icon name={PLATFORM_ICON[p] ?? "devices"} size={16} />
                </span>
              ))}
            </div>
            <div className="app-links">
              <a href={app.slug === "nanotunnel" ? "#nanotunnel" : `/apps/${app.slug}`}>
                Explore <Icon name="arrow" size={14} />
              </a>
              <Link href={`/apps/${app.slug}`}>Details &amp; downloads</Link>
            </div>
          </Reveal>
        ),
      )}
    </div>
  );
}
