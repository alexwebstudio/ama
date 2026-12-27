import "server-only";
import { COLLECTION_ON, isRealPhoto, site } from "@/content/site";

/** превью Vercel и локальный запуск */
const preview = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

/**
 * Видна ли IQ Collection: пункт мобильного меню, всплывающая плашка, блок и попап на «Достижениях».
 * На основном домене решает настройка COLLECTION_ON (content/site.ts), на превью и локально видна всегда.
 */
export const showCollection = COLLECTION_ON || preview;

/** Образы для попапа: без фото - только на превью. Фото нет ни у одного - остаётся первый, с логотипом. */
export const collectionLooks = site.collection.looks.filter((look) => preview || isRealPhoto(look.image));
