import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["", 1, "monthly"],
    ["/about", 0.8, "monthly"],
    ["/programs", 0.9, "monthly"],
    ["/teachers", 0.8, "monthly"],
    ["/achievements", 0.8, "monthly"],
    ["/contacts", 0.8, "yearly"],
    // политика, соглашение и 404 не индексируются (noindex) - в карте сайта их нет
  ];
  return pages.map(([path, priority, changeFrequency]) => ({
    url: `${site.brand.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
