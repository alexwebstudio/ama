// Оптимизация исходников фото: всё, что шире/выше 2500px, ужимается до 2400px по длинной стороне, JPEG q85 (mozjpeg).
// Запуск: node scripts/optimize-images.mjs [папка=public/images]. Файлы меньше порога не трогаются.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.argv[2] ?? "public/images";
const LIMIT = 2500;
const TARGET = 2400;

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
let changed = 0;
for (const file of walk(root).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
  const meta = await sharp(file).metadata();
  if (Math.max(meta.width ?? 0, meta.height ?? 0) <= LIMIT) continue;
  const before = fs.statSync(file).size;
  const out = file.replace(/\.(png|webp)$/i, ".jpg");
  const buf = await sharp(file).rotate().resize({ width: TARGET, height: TARGET, fit: "inside" }).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  fs.writeFileSync(out, buf);
  if (out !== file) fs.unlinkSync(file);
  changed++;
  console.log(`${path.relative(root, file)}: ${meta.width}x${meta.height} ${Math.round(before / 1024)}KB -> ${Math.round(buf.length / 1024)}KB`);
}
console.log(changed ? `готово: ${changed} файл(ов)` : "все исходники уже не больше 2500px");
