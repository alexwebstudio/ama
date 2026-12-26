import "server-only";
import { COLLECTION_ON, site } from "@/content/site";

/**
 * Видна ли «Наша коллекция»: всплывающая плашка, блок и попап на «Достижениях».
 * На основном домене решает настройка COLLECTION_ON (content/site.ts), на превью Vercel и локально видна всегда.
 */
export const showCollection =
  site.collection.looks.length > 0 && (COLLECTION_ON || process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development");
