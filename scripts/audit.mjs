// Полный обход сайта: каждая страница × каждое устройство.
// Запуск: npm run dev (PAYMENTS_MODE=mock), затем npm run audit. Адрес: BASE=http://localhost:3000.
// Фильтры: ONLY_DEVICE=iphone-se, ONLY_PAGE=home. Браузер - установленный Chrome (playwright-core).
// Результат: audit/<device>/<page>.png (во всю высоту), audit/<device>/_popup.png, _menu.png, _lightbox.png,
// audit/report.json и сводка в консоли. Папка audit/ в git не попадает (.gitignore).
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = path.resolve("audit");
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 3);

const DEVICES = [
  { id: "iphone-se", width: 375, height: 667, mobile: true },
  { id: "iphone-15-pro-max", width: 430, height: 932, mobile: true },
  { id: "pixel-7", width: 412, height: 915, mobile: true },
  { id: "android-360", width: 360, height: 780, mobile: true },
  { id: "ipad-mini", width: 768, height: 1024, mobile: true },
  { id: "ipad-pro", width: 1024, height: 1366, mobile: true },
  { id: "laptop", width: 1280, height: 800, mobile: false },
  { id: "desktop", width: 1440, height: 900, mobile: false },
  { id: "large", width: 1920, height: 1080, mobile: false },
].filter((d) => !process.env.ONLY_DEVICE || process.env.ONLY_DEVICE.split(",").includes(d.id));

// ───────── заказы для /pay/result во всех статусах (dev + mock) ─────────
let ipN = 0;
const ip = () => `198.18.${Math.floor(Math.random() * 250)}.${(ipN++ % 250) + 1}`;
async function api(method, p, body, headers = {}) {
  const r = await fetch(BASE + p, { method, headers: { "content-type": "application/json", "x-forwarded-for": ip(), ...headers }, body: typeof body === "string" ? body : body && JSON.stringify(body) });
  return r.json().catch(() => null);
}
async function order(status) {
  const o = await api("POST", "/api/payments/create", { service: "month", group: "adults", name: "Аудит Тест", phone: "+7 701 555 44 33", payMode: "full", company: "" });
  if (!o?.orderId) throw new Error("не создать заказ (нужен npm run dev c PAYMENTS_MODE=mock)");
  if (status === "paid" || status === "failed") {
    const s = await api("POST", "/api/payments/mock-sign", { orderId: o.orderId, status });
    await api("POST", "/api/payments/callback", s.body, { "x-mock-signature": s.signature });
  }
  if (status === "expired") await api("POST", "/api/dev/test-db", { orderId: o.orderId, ageHours: 25 });
  return o.orderId;
}

// dev-сервер (есть /api/dev/test-db): часть предупреждений консоли бывает только в dev
const DEV = await fetch(BASE + "/api/dev/test-db").then((r) => r.status !== 404, () => false);
const orders = { pending: await order("pending"), paid: await order("paid"), failed: await order("failed"), expired: await order("expired") };

const PAGES = [
  ["home", "/"],
  ["about", "/about"],
  ["programs", "/programs"],
  ...["defile", "photo-video", "acting", "style", "confidence", "management"].map((s) => [`program-${s}`, `/programs/${s}`]),
  ["teachers", "/teachers"],
  ["achievements", "/achievements"],
  ...["dubai", "turkiye", "kfd", "bozjyra"].map((s) => [`show-${s}`, `/achievements/${s}`]),
  ["contacts", "/contacts"],
  ["privacy", "/privacy"],
  ["terms", "/terms"],
  ["404", "/no-such-page"],
  ["pay-mock", `/pay/mock/${orders.pending}`],
  ...Object.entries(orders).map(([s, id]) => [`pay-result-${s}`, `/pay/result/${id}`]),
].filter(([id]) => !process.env.ONLY_PAGE || process.env.ONLY_PAGE.split(",").includes(id));

// ───────── проверки на странице ─────────
const HIDE_DEV = `nextjs-portal, [data-nextjs-toast], [data-next-badge-root] { display: none !important; }`;

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    await new Promise((r) => setTimeout(r, 900));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 500));
  });
}

function inspect({ mobile, touch }) {
  const vw = document.documentElement.clientWidth;
  const out = { hScroll: document.documentElement.scrollWidth > vw + 1 ? `${document.documentElement.scrollWidth} > ${vw}` : null, overflow: [], smallText: [], hangingWords: [], smallTargets: [], emptyLinks: [], brokenImages: [], repeatedPhotos: [], links: [] };
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const clipped = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/(hidden|clip|auto|scroll)/.test(s.overflowX) || /(hidden|clip)/.test(s.overflow)) return true;
      if (s.position === "fixed") return true;
    }
    return false;
  };
  const label = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${String(el.className?.baseVal ?? el.className).trim().split(/\s+/).slice(0, 3).join(".")} «${(el.innerText || el.getAttribute("aria-label") || el.getAttribute("alt") || "").trim().slice(0, 40)}»`;

  for (const el of document.querySelectorAll("body *")) {
    if (el.closest("nextjs-portal, [aria-hidden='true'], .sr-only, svg")) continue;
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !clipped(el) && out.overflow.length < 8) out.overflow.push(`${label(el)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
  }
  if (mobile) {
    const seen = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent.trim();
      const el = n.parentElement;
      // подписи строки доверия в hero - 12px по ТЗ (итерация 6, п. 1.2)
      if (!t || !el || el.closest("nextjs-portal, .sr-only, [aria-hidden='true'], script, style, noscript, .hero-trust__label") || !visible(el)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      const key = `${fs}px «${t.slice(0, 30)}»`;
      if (fs < 13 && !seen.has(key) && out.smallText.length < 10) (seen.add(key), out.smallText.push(key));
      // висячие предлоги: после короткого слова должен быть неразрывный пробел (lib/format.ts typograph)
      const m = t.match(/(?:^|s)(в|во|с|со|к|о|у|и|а|но|на|по|за|из|от|до|для|не) (?=S)/iu);
      if (m && out.hangingWords.length < 10) out.hangingWords.push(`«${t.slice(Math.max(0, m.index - 15), m.index + 20)}»`);
    }
  }
  if (touch) {
    for (const el of document.querySelectorAll("button, [role='button'], a.btn, a.social-btn, input:not([type=hidden]), select, textarea, header a, [role='radio']")) {
      if (el.closest("nextjs-portal, [aria-hidden='true']") || !visible(el)) continue;
      const r = el.getBoundingClientRect();
      // .hit / .btn-link: невидимая зона нажатия ::after (+12px сверху и снизу)
      const extra = el.matches(".hit, .btn-link") ? 24 : 0;
      if (r.height + extra < 44 - 0.5 && out.smallTargets.length < 10) out.smallTargets.push(`${label(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  for (const a of document.querySelectorAll("a")) {
    const h = a.getAttribute("href");
    if (!h || h === "#") out.emptyLinks.push(label(a));
    else if (h.startsWith("/") && !h.startsWith("//")) out.links.push(h.split("#")[0] || "/");
  }
  const photos = new Map();
  for (const img of document.querySelectorAll("img")) {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("loading") !== "lazy") out.brokenImages.push(img.getAttribute("src"));
    const src = decodeURIComponent(img.currentSrc || img.src).match(/\/images\/([^?&]+)/)?.[1];
    if (!src || src.includes("placeholder") || !visible(img)) continue;
    photos.set(src, (photos.get(src) ?? 0) + 1);
  }
  out.repeatedPhotos = [...photos].filter(([, n]) => n > 1).map(([s, n]) => `${s} ×${n}`);
  out.links = [...new Set(out.links)];
  return out;
}

// ───────── прогон ─────────
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.BROWSER ?? "chrome" });
const report = [];
const allLinks = new Set();

async function run(device, [pid, url]) {
  const ctx = await browser.newContext({ viewport: { width: device.width, height: device.height }, isMobile: device.mobile && device.width < 768, hasTouch: device.mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const res = { device: device.id, page: pid, url, console: [], failed: [] };
  page.on("console", (m) => {
    if (!["error", "warning"].includes(m.type())) return;
    const t = m.text();
    if (/Fast Refresh|\[HMR\]|Download the React DevTools|LCP\)|was detected as the Largest Contentful Paint/.test(t)) return;
    // только dev: CSS со шрифтами подключается скриптом после load, и preload считается «не использованным»
    if (DEV && /was preloaded using link preload but not used/.test(t)) return;
    res.console.push(`${m.type()}: ${t.slice(0, 200)}`);
  });
  page.on("pageerror", (e) => res.console.push(`pageerror: ${e.message.slice(0, 200)}`));
  page.on("response", (r) => {
    const u = r.url();
    if (r.status() >= 400 && !u.includes("/no-such-page") && !u.includes("__nextjs")) res.failed.push(`${r.status()} ${u.replace(BASE, "")}`);
  });
  try {
    const r = await page.goto(BASE + url, { waitUntil: "networkidle", timeout: 60000 });
    res.status = r?.status();
    await page.addStyleTag({ content: HIDE_DEV });
    await page.waitForTimeout(1200);
    await scrollThrough(page);
    Object.assign(res, await page.evaluate(inspect, { mobile: device.width < 768, touch: device.mobile }));
    res.links.forEach((l) => allLinks.add(l));
    const dir = path.join(OUT, device.id);
    fs.mkdirSync(dir, { recursive: true });
    await fullShot(page, path.join(dir, `${pid}.png`));
    if (pid === "home") await extras(page, device, dir, res);
  } catch (e) {
    res.error = e.message.slice(0, 200);
  }
  await ctx.close();
  report.push(res);
  const issues = ["hScroll", "overflow", "smallText", "hangingWords", "smallTargets", "emptyLinks", "brokenImages", "repeatedPhotos", "console", "failed"].filter((k) => (Array.isArray(res[k]) ? res[k].length : res[k]));
  console.log(`${issues.length || res.error ? "!!" : "ok"}  ${device.id.padEnd(18)} ${pid.padEnd(22)} ${res.status ?? "-"} ${res.error ?? issues.join(", ")}`);
}

/** Скрин во всю высоту. Chrome не рисует больше 16384px за раз (ниже повторяется начало), поэтому длинные страницы - кусками по 8000px и склейка. */
async function fullShot(page, file) {
  const { w, h } = await page.evaluate(() => ({ w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
  if (h <= 15000) return page.screenshot({ path: file, fullPage: true });
  const parts = [];
  for (let y = 0; y < h; y += 8000) {
    const ch = Math.min(8000, h - y);
    parts.push({ input: await page.screenshot({ fullPage: true, clip: { x: 0, y, width: w, height: ch } }), top: y, left: 0 });
  }
  await sharp({ create: { width: w, height: h, channels: 3, background: "#121110" } }).composite(parts).png().toFile(file);
}

/** Попап «Записаться», мобильное меню, лайтбокс галереи - экраном */
async function extras(page, device, dir, res) {
  const header = page.locator("header");
  await header.getByRole("button", { name: /Записаться/ }).first().click().catch(() => {});
  const dialog = page.getByRole("dialog");
  if (await dialog.waitFor({ timeout: 6000 }).then(() => true, () => false)) {
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(dir, "_popup.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
  } else res.console.push("extras: попап не открылся");
  const burger = header.getByRole("button", { name: "Меню" });
  if (await burger.isVisible().catch(() => false)) {
    await burger.click();
    await page.waitForTimeout(1000);
    const lock = await page.evaluate(() => getComputedStyle(document.documentElement).overflow + "/" + getComputedStyle(document.body).overflow);
    if (!/hidden/.test(lock)) res.console.push(`extras: скролл под меню не заблокирован (${lock})`);
    await page.screenshot({ path: path.join(dir, "_menu.png") });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
  }
  await page.goto(BASE + "/achievements", { waitUntil: "networkidle" });
  await page.addStyleTag({ content: HIDE_DEV });
  const item = page.locator("[data-gallery-item]").first();
  await item.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await item.click().catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(dir, "_lightbox.png") });
}

const queue = DEVICES.flatMap((d) => PAGES.map((p) => [d, p]));
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) {
      const [d, p] = queue.shift();
      await run(d, p);
    }
  }),
);

// внутренние ссылки отвечают 200
const badLinks = [];
for (const l of allLinks) {
  const r = await fetch(BASE + l, { redirect: "follow" }).catch(() => null);
  if (!r || r.status !== 200) badLinks.push(`${r?.status ?? "ERR"} ${l}`);
}
await browser.close();

report.sort((a, b) => (a.device + a.page).localeCompare(b.device + b.page));
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify({ base: BASE, orders, badLinks, links: [...allLinks].sort(), report }, null, 1));
const dirty = report.filter((r) => r.error || r.hScroll || ["overflow", "smallText", "hangingWords", "smallTargets", "emptyLinks", "brokenImages", "repeatedPhotos", "console", "failed"].some((k) => r[k]?.length));
console.log(`\n${report.length} прогонов, с замечаниями: ${dirty.length}; внутренних ссылок: ${allLinks.size}, битых: ${badLinks.length}`);
badLinks.forEach((l) => console.log("  битая ссылка:", l));
console.log(`Скриншоты и report.json: ${OUT}`);
process.exit(dirty.length || badLinks.length ? 1 : 0);
