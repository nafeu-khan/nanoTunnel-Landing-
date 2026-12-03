export type Platform = "linux" | "windows" | "macos" | "android" | "other";

export type Download = {
  file: string;
  platform: Platform;
  kind: string;
  label: string;
  arch: string | null;
  version: string | null;
  size: number;
  sizeLabel: string;
  sha256: string | null;
  updatedAt: string;
  downloads: number;
  url: string;
};

export type Feature = { title: string; body: string; icon: string };

export type App = {
  slug: string;
  name: string;
  status: "available" | "beta" | "soon";
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  version: string | null;
  platforms: string[];
  features: Feature[];
  links?: Record<string, string>;
  downloads: Download[];
};
