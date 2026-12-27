import "server-only";
import { COLLECTION_ON, COLLECTION_PLACEHOLDERS, isRealPhoto, site } from "@/content/site";

/** превью Vercel и локальный запуск */
const preview = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

/**
 * Видна ли IQ Collection: пункт мобильного меню, всплывающая плашка, блок и попап на «Достижениях».
 * На основном домене решает настройка COLLECTION_ON (content/site.ts), на превью и локально видна всегда.
 */
export const showCollection = COLLECTION_ON || preview;

/** Образы для попапа. Без фото - на превью всегда, на основном домене по настройке COLLECTION_PLACEHOLDERS (content/site.ts). */
export const collectionLooks = site.collection.looks.filter((look) => preview || COLLECTION_PLACEHOLDERS || isRealPhoto(look.image));
