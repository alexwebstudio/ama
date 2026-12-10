// Логотип из логобука заказчика (public/brand/logo-source.pdf) → файлы в public/brand и иконки в app/.
// Запуск: node scripts/logo-cutout.mjs <папка с PNG страниц логобука, отрендеренных в 3000px>
//   p01.png - вертикальный, цвет на белом;  p04.png - вертикальный, белый на синем;
//   p05.png - горизонтальный, цвет на белом; p07.png - горизонтальный, белый на синем.
// Прозрачность берём со страниц «белый на синем»: alpha = насколько пиксель светлее фона. Так край чистый,
// без белого ореола. Светлая версия - цвет --ink (#EDE8DF). Цвета оригинала (золото + синий) снимаем
// со страниц на белом с той же маской и сохраняем в logo-original.png.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) {
  console.error("Укажите папку с отрендеренными страницами логобука");
  process.exit(1);
}
const OUT = "public/brand";
const INK = [0xed, 0xe8, 0xdf];
const BG = [0x12, 0x11, 0x10];
fs.mkdirSync(OUT, { recursive: true });

async function raw(file) {
  const { data, info } = await sharp(path.join(src, file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** маска из «белый логотип на однотонном фоне»: 0..1 */
async function maskFrom(file) {
  const { data, w, h } = await raw(file);
  const bg = [data[0], data[1], data[2]];
  const a = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    let m = 0;
    for (let c = 0; c < 3; c++) m = Math.max(m, (data[i * 3 + c] - bg[c]) / (255 - bg[c]));
    a[i] = m < 0.02 ? 0 : Math.min(1, m);
  }
  return { a, w, h };
}

function bbox({ a, w, h }) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (a[y * w + x] > 0.05) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  const pad = 6;
  return { left: Math.max(0, x0 - pad), top: Math.max(0, y0 - pad), width: Math.min(w, x1 + pad) - Math.max(0, x0 - pad), height: Math.min(h, y1 + pad) - Math.max(0, y0 - pad) };
}

/** RGBA: светлая версия или цвета оригинала (снятые с белого фона) */
async function rgba(mask, box, colorFile) {
  const { a, w } = mask;
  const out = Buffer.alloc(box.width * box.height * 4);
  const col = colorFile ? (await raw(colorFile)).data : null;
  for (let y = 0; y < box.height; y++)
    for (let x = 0; x < box.width; x++) {
      const si = (y + box.top) * w + (x + box.left);
      const di = (y * box.width + x) * 4;
      const al = a[si];
      for (let c = 0; c < 3; c++) {
        if (!col) out[di + c] = INK[c];
        else {
          // на белом: px = fg*a + 255*(1-a) → fg = (px - 255*(1-a)) / a
          const px = col[si * 3 + c];
          out[di + c] = al > 0.04 ? Math.max(0, Math.min(255, Math.round((px - 255 * (1 - al)) / al))) : 0;
        }
      }
      out[di + 3] = Math.round(al * 255);
    }
  return sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } });
}

async function save(img, file, height) {
  const buf = await img.png().toBuffer();
  await sharp(buf).resize({ height, kernel: "lanczos3" }).png({ compressionLevel: 9, palette: false }).toFile(path.join(OUT, file));
  const m = await sharp(path.join(OUT, file)).metadata();
  console.log(file, `${m.width}x${m.height}`);
}

/** SVG через potrace по маске; возвращает долю совпадения с растром (IoU) */
async function vectorize(mask, box, file) {
  let potrace;
  try {
    potrace = (await import("potrace")).default;
  } catch {
    console.log("potrace не установлен, SVG пропущен");
    return null;
  }
  const { a, w } = mask;
  const bw = Buffer.alloc(box.width * box.height);
  for (let y = 0; y < box.height; y++) for (let x = 0; x < box.width; x++) bw[y * box.width + x] = 255 - Math.round(a[(y + box.top) * w + x + box.left] * 255);
  const png = await sharp(bw, { raw: { width: box.width, height: box.height, channels: 1 } }).png().toBuffer();
  const svg = await new Promise((res, rej) =>
    potrace.trace(png, { threshold: 128, turdSize: 4, optTolerance: 0.2, color: "#EDE8DF", background: "transparent" }, (e, s) => (e ? rej(e) : res(s))),
  );
  // проверка: растр SVG против маски
  const r1 = await sharp(Buffer.from(svg)).resize(box.width, box.height).removeAlpha().greyscale().raw().toBuffer();
  const lum = (v) => v > 60; // на прозрачном фоне чёрный = пусто, светлый = лого
  let inter = 0, uni = 0;
  for (let i = 0; i < box.width * box.height; i++) {
    const m = 255 - bw[i] > 128;
    const s = lum(r1[i]);
    if (m && s) inter++;
    if (m || s) uni++;
  }
  const iou = inter / uni;
  fs.writeFileSync(path.join(OUT, file), svg.replace(/<svg /, `<svg role="img" aria-label="American Modeling Academy" `));
  console.log(file, `IoU ${iou.toFixed(4)}`, `${Math.round(svg.length / 1024)} KB`);
  return iou;
}

const stacked = await maskFrom("p04.png");
const sBox = bbox(stacked);
const horiz = await maskFrom("p07.png");
const hBox = bbox(horiz);

// вертикальный (подвал, 404, оплата): @3x по самому крупному месту - подвал 120px
await save(await rgba(stacked, sBox), "logo.png", 360);
await save(await rgba(stacked, sBox), "logo@1x.png", 120);
await save(await rgba(stacked, sBox, "p01.png"), "logo-original.png", 360);
// горизонтальный (шапка, меню, hero): @3x по hero 48px
await save(await rgba(horiz, hBox), "logo-h.png", 144);
await save(await rgba(horiz, hBox), "logo-h@1x.png", 48);
await save(await rgba(horiz, hBox, "p05.png"), "logo-h-original.png", 144);

await vectorize(stacked, sBox, "logo.svg");
await vectorize(horiz, hBox, "logo-h.svg");

// знак (крыло) для иконок: верхняя часть вертикального логотипа до первой строки текста
{
  const { a, w } = stacked;
  // крыло с завитком без текста: текст справа от завитка в нижней трети знака
  const am = Float32Array.from(a);
  for (let y = 0; y < sBox.height; y++)
    for (let x = 0; x < sBox.width; x++)
      if (x > sBox.width * 0.205 && y > sBox.height * 0.645) am[(y + sBox.top) * w + x + sBox.left] = 0;
  const mark = await rgba({ a: am, w }, sBox);
  const markPng = await mark.png().toBuffer();
  const trimmed = await sharp(markPng).trim({ threshold: 1 }).toBuffer();
  const icon = async (size, pad, bg) => {
    const inner = Math.round(size * (1 - pad * 2));
    const m = await sharp(trimmed).resize({ width: inner, height: inner, fit: "inside" }).toBuffer();
    return sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{ input: m, gravity: "center" }]).png();
  };
  const bg = { r: BG[0], g: BG[1], b: BG[2], alpha: 1 };
  await (await icon(512, 0.14, bg)).toFile("app/icon.png");
  await (await icon(180, 0.16, bg)).toFile("app/apple-icon.png");
  // favicon.ico: PNG 32 и 48 внутри ICO
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map(async (s) => (await icon(s, 0.08, bg)).toBuffer()));
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(sizes[i], e);
    header.writeUInt8(sizes[i], e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(p.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += p.length;
  });
  fs.writeFileSync("app/favicon.ico", Buffer.concat([header, ...pngs]));
  console.log("app/icon.png 512, app/apple-icon.png 180, app/favicon.ico 16/32/48");
}

// og.jpg 1200×630: вертикальный логотип по центру на --bg
{
  const logo = await (await rgba(stacked, sBox)).png().toBuffer();
  const l = await sharp(logo).resize({ height: 380 }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: { r: BG[0], g: BG[1], b: BG[2] } } })
    .composite([{ input: l, gravity: "center" }])
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path.join(OUT, "og.jpg"));
  console.log("og.jpg 1200x630");
}
