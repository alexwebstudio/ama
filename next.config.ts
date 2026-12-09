import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // встроенный Postgres для локальной разработки (lib/db.ts): не собирать в бандл и не тащить в продакшен
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingExcludes: { "*": ["node_modules/@electric-sql/**", ".data/**"] },
  // Фото по умолчанию - качество 75 (AVIF/WebP), 90 - для отдельных крупных фото.
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    // разрешаем ?v=… у локальных фото (сброс кэша при замене файлов)
    localPatterns: [{ pathname: "/images/**" }],
  },
};

export default nextConfig;
