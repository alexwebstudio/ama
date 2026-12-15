import type { Metadata } from "next";
import { site } from "@/content/site";

type PageKey = keyof typeof site.pages;

/**
 * Метаданные страницы: title «Модельная Академия в Алматы | …», description, canonical,
 * Open Graph (превью в мессенджерах и соцсетях) и Twitter целиком - у страницы они заменяют то, что задано в layout.
 */
export function meta({ title, description, path, image, imageAlt }: { title: string; description?: string; path: string; image?: string; imageAlt?: string }): Metadata {
  const img = image ?? site.seo.ogImage;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: site.seo.locale,
      siteName: site.brand.name,
      url: path,
      title,
      description,
      images: [{ url: img, alt: imageAlt ?? title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [img] },
  };
}

/** Метаданные внутренней страницы из site.pages. */
export function pageMeta(key: PageKey, path: string): Metadata {
  const p = site.pages[key];
  return meta({ title: p.seoTitle, description: p.seoDescription, path, image: p.image, imageAlt: p.imageAlt });
}
