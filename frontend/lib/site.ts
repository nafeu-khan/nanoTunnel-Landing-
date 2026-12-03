import { connection } from "next/server";

export type Site = {
  name: string;
  tagline: string;
  description: string;
  url: string;
  contactEmail: string;
  githubUrl: string;
};

/**
 * Site identity comes from the environment at request time (not build time),
 * so the brand name can be changed in .env and a restart, without a rebuild.
 */
export async function getSite(): Promise<Site> {
  await connection();
  const env = process.env;
  const name = env.SITE_NAME?.trim() || "nanoApps";
  return {
    name,
    tagline: env.SITE_TAGLINE?.trim() || "Small tools for people who run servers.",
    description:
      env.SITE_DESCRIPTION?.trim() ||
      `${name} builds fast, local-first apps for engineers who manage infrastructure. First up: nanoTunnel.`,
    url: env.SITE_URL?.trim() || "http://localhost:3000",
    contactEmail: env.CONTACT_EMAIL?.trim() || "",
    githubUrl: env.GITHUB_URL?.trim() || "",
  };
}
