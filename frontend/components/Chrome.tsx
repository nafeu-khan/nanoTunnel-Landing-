import Link from "next/link";
import type { Site } from "@/lib/site";
import { Icon } from "./Icon";

/** Site-name logo: a monogram from the first letter, so it works for any name. */
function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="logo" aria-label={`${name} home`}>
      <span className="logo-mark">{name.trim().charAt(0).toUpperCase() || "•"}</span>
      <span className="logo-name">{name}</span>
    </Link>
  );
}

export function Nav({ site }: { site: Site }) {
  return (
    <header className="nav">
      <div className="nav-inner">
        <Logo name={site.name} />
        <nav className="nav-links" aria-label="Main">
          <Link href="/#apps">Apps</Link>
          <Link href="/#nanotunnel">nanoTunnel</Link>
          <Link href="/#features">Features</Link>
          <Link href="/#download">Download</Link>
        </nav>
        <Link href="/#download" className="btn btn-primary btn-sm nav-cta">
          <Icon name="download" size={14} /> Get nanoTunnel
        </Link>
      </div>
    </header>
  );
}

export function Footer({ site }: { site: Site }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo name={site.name} />
          <p>{site.tagline}</p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>Apps</h4>
            <Link href="/#nanotunnel">nanoTunnel</Link>
            <Link href="/apps/nanotunnel">Downloads</Link>
            <span className="muted">More coming soon</span>
          </div>
          {(site.contactEmail || site.githubUrl) && (
            <div>
              <h4>Contact</h4>
              {site.contactEmail && (
                <a href={`mailto:${site.contactEmail}`}>
                  <Icon name="mail" size={14} /> {site.contactEmail}
                </a>
              )}
              {site.githubUrl && (
                <a href={site.githubUrl} rel="noopener noreferrer" target="_blank">
                  <Icon name="github" size={14} /> GitHub
                </a>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="footer-base">
        © {year} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
