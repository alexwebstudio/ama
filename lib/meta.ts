import type { Metadata } from "next";
import { site } from "@/content/site";

type PageKey = keyof typeof site.pages;

/** Метаданные внутренней страницы из site.pages. */
export function pageMeta(key: PageKey, path: string): Metadata {
  const p = site.pages[key];
  return {
    title: p.seoTitle,
    description: p.seoDescription,
    alternates: { canonical: path },
    openGraph: { title: p.seoTitle, description: p.seoDescription, url: path, images: [{ url: p.image }] },
  };
}
