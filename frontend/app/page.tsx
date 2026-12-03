import { AppDemo } from "@/components/AppDemo";
import { AppsStrip } from "@/components/AppsStrip";
import { Downloads } from "@/components/Downloads";
import { Features } from "@/components/Features";
import { Hero } from "@/components/Hero";
import { NanoTunnelMark } from "@/components/Icon";
import { LightStats } from "@/components/LightStats";
import { Reveal } from "@/components/Reveal";
import { getApps } from "@/lib/api";
import { FALLBACK_APPS } from "@/lib/fallback";
import { getSite } from "@/lib/site";

export default async function Home() {
  const [site, { apps, online }] = await Promise.all([getSite(), getApps()]);
  const nt = apps.find((a) => a.slug === "nanotunnel") ?? FALLBACK_APPS[0];
  const features = nt.features.length ? nt.features : FALLBACK_APPS[0].features;

  return (
    <main>
      <Hero
        siteName={site.name}
        tagline={site.tagline}
        description={site.description}
        featured={{ name: nt.name, version: nt.version, hasDownloads: nt.downloads.length > 0 }}
      />

      <section className="section" id="apps">
        <Reveal as="header" className="section-head">
          <span className="eyebrow">01 · The apps</span>
          <h2>One studio, a growing toolbox.</h2>
          <p>
            Every {site.name} app is local-first, light on the machines it touches, and does one job very well.
            nanoTunnel is the first. More are on the way.
          </p>
        </Reveal>
        <AppsStrip apps={apps} />
      </section>

      <section className="section section-nt" id="nanotunnel">
        <Reveal as="header" className="section-head center">
          <span className="nt-title">
            <NanoTunnelMark size={44} />
            <span>nanoTunnel</span>
          </span>
          <h2>Your servers, one tunnel away.</h2>
          <p>{nt.tagline}</p>
        </Reveal>
        <AppDemo />
      </section>

      <section className="section" id="light">
        <Reveal as="header" className="section-head">
          <span className="eyebrow">02 · Built to be invisible</span>
          <h2>Monitoring that doesn&apos;t become the load.</h2>
          <p>
            No agent, no daemon, no <code>ps</code> or <code>top</code> on a timer. nanoTunnel reads raw kernel counters
            through the SSH connection you already have and does the math on your machine.
          </p>
        </Reveal>
        <LightStats />
      </section>

      <section className="section" id="features">
        <Reveal as="header" className="section-head">
          <span className="eyebrow">03 · Everything in one window</span>
          <h2>What nanoTunnel does.</h2>
        </Reveal>
        <Features features={features} />
      </section>

      <section className="section" id="download">
        <Reveal as="header" className="section-head center">
          <span className="eyebrow">04 · Download</span>
          <h2>
            Get {nt.name}
            {nt.version ? ` ${nt.version}` : ""}.
          </h2>
          <p>Pick your platform. Every installer is listed with its SHA-256 checksum.</p>
        </Reveal>
        <Reveal>
          <Downloads appName={nt.name} platforms={nt.platforms} downloads={nt.downloads} online={online} />
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="cta-band">
          <div>
            <span className="eyebrow">What&apos;s next</span>
            <h2>More apps are coming.</h2>
            <p>
              nanoTunnel is the first {site.name} app. The next ones follow the same rules: fast, local-first, and
              light on your machines.
            </p>
          </div>
          <a href="#download" className="btn btn-primary btn-lg">
            Start with nanoTunnel
          </a>
        </Reveal>
      </section>
    </main>
  );
}
