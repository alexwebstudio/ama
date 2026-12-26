import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /pay/ не запрещаем: на этих страницах noindex, а запрещённую страницу робот не откроет и noindex не увидит
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${site.brand.url}/sitemap.xml`,
    host: site.brand.url,
  };
}
