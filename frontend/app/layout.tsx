import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { Footer, Nav } from "@/components/Chrome";
import { getSite } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(site.url);
  } catch {
    metadataBase = undefined;
  }
  return {
    metadataBase,
    title: { default: `${site.name}: ${site.tagline}`, template: `%s · ${site.name}` },
    description: site.description,
    applicationName: site.name,
    openGraph: { type: "website", siteName: site.name, title: site.name, description: site.description },
    twitter: { card: "summary", title: site.name, description: site.description },
  };
}

export const viewport: Viewport = { themeColor: "#06080d", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <div className="bg-grid" aria-hidden="true" />
        <Nav site={site} />
        {children}
        <Footer site={site} />
      </body>
    </html>
  );
}
