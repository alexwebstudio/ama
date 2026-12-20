// Свои размеры фото вместо оптимизации Vercel (лимит бесплатного тарифа: при превышении Vercel отдаёт 402 и фото не грузятся).
// Перед `next build` (npm prebuild) из public/images/** делаются WebP нужных ширин в public/_img/** - обычные статические файлы.
// Ширины те же, что в next.config (images.deviceSizes + imageSizes). Уже готовые и не изменившиеся файлы пропускаются.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { IMAGE_WIDTHS, IMAGE_QUALITY } from "../lib/image-sizes.mjs";

const SRC = "public/images";
const OUT = "public/_img";
const files = fs.readdirSync(SRC, { recursive: true }).map((f) => String(f).replace(/\\/g, "/")).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
let made = 0;
const t0 = Date.now();
for (const rel of files) {
  const src = path.join(SRC, rel);
  const mtime = fs.statSync(src).mtimeMs;
  const meta = await sharp(src).metadata();
  for (const w of IMAGE_WIDTHS) {
    const out = path.join(OUT, `${rel}-${w}.webp`);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= mtime) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    // меньше оригинала не увеличиваем: файл нужной ширины - просто оригинал в WebP
    await sharp(src).rotate().resize({ width: Math.min(w, meta.width ?? w), withoutEnlargement: true }).webp({ quality: IMAGE_QUALITY }).toFile(out);
    made++;
  }
}
console.log(`images: ${files.length} фото × ${IMAGE_WIDTHS.length} ширин, новых файлов ${made}, ${((Date.now() - t0) / 1000).toFixed(1)} с`);
