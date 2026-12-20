// next/image: фото из public/images берём готовыми WebP из public/_img (их делает scripts/build-images.mjs перед сборкой).
// В dev - оригинал (готовых файлов может не быть). Остальные адреса - как есть.
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/images/")) return src;
  const [file, query] = src.split("?");
  if (process.env.NODE_ENV === "development") return `${file}?${query ? `${query}&` : ""}w=${width}`;
  return `/_img${file.slice("/images".length)}-${width}.webp${query ? `?${query}` : ""}`;
}
