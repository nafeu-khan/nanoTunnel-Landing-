import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Downloads } from "@/components/Downloads";
import { Features } from "@/components/Features";
import { Icon, NanoTunnelMark } from "@/components/Icon";
import { getApp, getApps } from "@/lib/api";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const app = await getApp(slug);
  if (!app) return { title: "Not found" };
  return { title: app.status === "soon" ? "Coming soon" : app.name, description: app.tagline };
}

export default async function AppPage({ params }: Props) {
  const { slug } = await params;
  const { apps, online } = await getApps();
  const app = apps.find((a) => a.slug === slug);
  if (!app) notFound();

  return (
    <main className="app-page">
      <header className="app-hero">
        <Link href="/#apps" className="back">
          ← All apps
        </Link>
        <span className="app-hero-icon" style={{ color: app.accent }}>
          {app.icon === "nanotunnel" ? <NanoTunnelMark size={64} /> : <Icon name={app.icon} size={40} />}
        </span>
        <h1>{app.name}</h1>
        <p className="hero-sub">{app.tagline}</p>
        {app.description && <p className="app-desc">{app.description}</p>}
        {app.slug === "nanotunnel" && (
          <Link href="/#nanotunnel" className="btn btn-ghost">
            Watch the tour <Icon name="arrow" size={14} />
          </Link>
        )}
      </header>

      {app.status === "soon" ? (
        <section className="section">
          <div className="dl-empty">
            <b>This app is still in the workshop.</b>
            <span>Check back soon.</span>
          </div>
        </section>
      ) : (
        <>
          <section className="section" id="download">
            <Downloads appName={app.name} platforms={app.platforms} downloads={app.downloads} online={online} />
          </section>
          {app.features.length > 0 && (
            <section className="section">
              <header className="section-head">
                <span className="eyebrow">Features</span>
                <h2>What {app.name} does.</h2>
              </header>
              <Features features={app.features} />
            </section>
          )}
        </>
      )}
    </main>
  );
}
