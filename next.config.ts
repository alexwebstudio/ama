import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // встроенный Postgres для локальной разработки (lib/db.ts): не собирать в бандл и не тащить в продакшен
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingExcludes: { "*": ["node_modules/@electric-sql/**", ".data/**"] },
  // страниц программ нет (итерация 13): старые адреса открывают попап; удалённые в итерации 11 ведут на список
  async redirects() {
    const to = (slug: string, destination: string) => ({ source: `/programs/${slug}`, destination, statusCode: 301 as const });
    return [
      ...["defile", "photo-video", "acting"].map((slug) => to(slug, `/programs#${slug}`)),
      ...["style", "confidence", "management"].map((slug) => to(slug, "/programs")),
      // показ Fashion Week Bozjyra убран (итерация 16)
      { source: "/achievements/bozjyra", destination: "/achievements", statusCode: 301 as const },
      // страниц показов нет (итерация 20): показ открывается попапом на «Достижениях»
      { source: "/achievements/:id", destination: "/achievements#:id", statusCode: 301 as const },
      // один адрес сайта для поисковиков: www.amodeling.kz → amodeling.kz
      { source: "/:path*", has: [{ type: "host" as const, value: "www.amodeling.kz" }], destination: "https://amodeling.kz/:path*", statusCode: 301 as const },
    ];
  },
  // Фото по умолчанию - качество 75 (AVIF/WebP), 90 - для отдельных крупных фото.
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    // разрешаем ?v=… у локальных фото (сброс кэша при замене файлов)
    localPatterns: [{ pathname: "/images/**" }],
  },
};

export default nextConfig;
