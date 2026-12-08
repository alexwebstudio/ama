import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["", 1, "monthly"],
    ["/about", 0.8, "monthly"],
    ["/programs", 0.9, "monthly"],
    ...site.programs.map((p): [string, number, "monthly"] => [`/programs/${p.id}`, 0.7, "monthly"]),
    ["/teachers", 0.8, "monthly"],
    ["/achievements", 0.8, "monthly"],
    ...site.shows.map((x): [string, number, "monthly"] => [`/achievements/${x.id}`, 0.6, "monthly"]),
    ["/contacts", 0.8, "yearly"],
    ["/privacy", 0.2, "yearly"],
    ["/terms", 0.2, "yearly"],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({
    url: `${site.brand.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
