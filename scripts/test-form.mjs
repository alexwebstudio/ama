// Проверка формы записи: попап «Записаться» и форма на странице, на 1440 и 390.
// Запуск: npm run dev (PAYMENTS_MODE=mock), затем npm run test:form. Адрес: BASE=http://localhost:3000 (по умолчанию).
// Браузер - установленный Chrome или Edge (playwright-core, без скачивания браузеров). Выбор: BROWSER=chrome|msedge.
import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://localhost:3000";
const CHANNEL = process.env.BROWSER ?? "chrome";
const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
];
const PLACES = ["popup", "inline"];

let ipN = Math.floor(Math.random() * 200);
const results = [];
const log = (ok, name, detail = "") => {
  results.push({ ok, name });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

/** Открыть форму: попап - кнопка «Записаться» в шапке; на странице - блок #booking
 * (десктоп - на главной; мобайл - на /contacts: на главной там карточка с кнопкой вместо формы). */
async function openForm(page, place) {
  // у каждого сценария свой IP: сервер пропускает 5 заявок и 5 оплат с одного IP за 10 минут
  ipN = (ipN % 250) + 1;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${ipN}` });
  const onContacts = place !== "popup" && page.viewportSize().width < 768;
  await page.goto(BASE + (onContacts ? "/contacts" : "/"), { waitUntil: "networkidle" });
  if (place === "popup") {
    await page.locator("header").getByRole("button", { name: /Записаться/ }).click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    return dialog;
  }
  const section = page.locator("#booking");
  await section.scrollIntoViewIfNeeded();
  return section;
}

/** age - для платных услуг с детской группой (малыши, PRO, подростки): тогда поля «Имя ребёнка», «Возраст», «Телефон родителя». */
async function fill(form, { service, group, age, name = "Тест Форма", phone = "7011234567" }) {
  await form.getByRole("radio", { name: service, exact: true }).click();
  if (group) await form.getByRole("radio", { name: group, exact: true }).click();
  const child = age !== undefined;
  if (await form.getByLabel("Имя родителя").count()) throw new Error("поле «Имя родителя» должно быть убрано");
  if (child) await form.getByLabel("Возраст", { exact: true }).fill(age);
  await form.getByLabel(child ? "Имя ребёнка" : "Ваше имя", { exact: true }).fill(name);
  if (phone) await form.getByLabel(child ? "Телефон родителя" : "Телефон", { exact: true }).fill(phone);
}

const submitBtn = (form) => form.getByRole("button", { name: /Отправить заявку|Перейти к оплате/ });
const isApi = (path) => (r) => new URL(r.url()).pathname === path;

async function freeLead(page, place, vp, service, tag) {
  const name = `${vp.name} ${place}: ${service}`;
  try {
    const form = await openForm(page, place);
    await fill(form, { service });
    const [res] = await Promise.all([page.waitForResponse(isApi("/api/leads")), submitBtn(form).click()]);
    const json = await res.json();
    await form.getByText("Заявка принята, свяжемся в рабочее время").waitFor({ timeout: 5000 });
    log(res.ok() && json.ok, name, `/api/leads ${res.status()} → «Заявка принята», в Telegram/лог: ${tag}`);
  } catch (e) {
    log(false, name, e.message.split("\n")[0]);
  }
}

async function trialPaid(page, place, vp) {
  const name = `${vp.name} ${place}: пробное + дети (имя и возраст) → /pay/mock → «Оплата прошла»`;
  try {
    const form = await openForm(page, place);
    await fill(form, { service: "Пробное занятие", group: "10:30 · Малыши", age: "8" });
    const label = await submitBtn(form).innerText();
    const [res] = await Promise.all([page.waitForResponse(isApi("/api/payments/create")), submitBtn(form).click()]);
    await page.waitForURL(/\/pay\/mock\//);
    const orderId = new URL(page.url()).pathname.split("/").pop();
    const [cb] = await Promise.all([
      page.waitForResponse(isApi("/api/payments/callback")),
      page.getByRole("button", { name: /Оплатить успешно/ }).click(),
    ]);
    // симулятор сразу уходит на /pay/result/[orderId]
    await page.waitForURL(/\/pay\/result\//);
    await page.getByRole("heading", { level: 1, name: /Оплата прошла/i }).waitFor({ timeout: 8000 });
    const title = await page.locator("h1").innerText();
    log(
      res.ok() && cb.ok() && /оплата прошла/i.test(title),
      name,
      `кнопка «${label.replace(/\s+/g, " ").trim()}», заказ ${orderId}, callback ${cb.status()}, «${title.trim()}»`,
    );
  } catch (e) {
    log(false, name, e.message.split("\n")[0]);
  }
}

async function quarterAmounts(page, place, vp) {
  const name = `${vp.name} ${place}: 3 месяца - 216 000 сразу / 240 000 в рассрочку`;
  try {
    const form = await openForm(page, place);
    await fill(form, { service: "Абонемент на 3 месяца", group: "13:30 · Подростки", age: "14" });
    const full = (await submitBtn(form).innerText()).replace(/\s+/g, " ");
    await form.getByRole("radio", { name: /Рассрочка Kaspi/ }).click();
    const inst = (await submitBtn(form).innerText()).replace(/\s+/g, " ");
    await Promise.all([page.waitForURL(/\/pay\/mock\//), submitBtn(form).click()]);
    const mock = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    const ok = /216 000/.test(full) && /240 000/.test(inst) && /240 000/.test(mock);
    log(ok, name, `сразу: «${full.trim()}», рассрочка: «${inst.trim()}», на оплате: ${/240 000/.test(mock) ? "240 000 ₸" : "?"}`);
  } catch (e) {
    log(false, name, e.message.split("\n")[0]);
  }
}

async function ageHint(page, place, vp) {
  const name = `${vp.name} ${place}: дети + 14 лет → подсказка, «Выбрать» ставит подростков`;
  try {
    const form = await openForm(page, place);
    await fill(form, { service: "Пробное занятие", group: "10:30 · Малыши", age: "14" });
    await form.getByText("Для 14 лет подойдёт подростковая группа").waitFor({ timeout: 3000 });
    await form.getByRole("button", { name: "Выбрать" }).click();
    const teens = await form.getByRole("radio", { name: "13:30 · Подростки", exact: true }).getAttribute("aria-checked");
    const [res] = await Promise.all([page.waitForResponse(isApi("/api/payments/create")), submitBtn(form).click()]);
    await page.waitForURL(/\/pay\/mock\//);
    log(teens === "true" && res.ok(), name, `подростки выбраны: ${teens}, заказ ${res.status()}`);
  } catch (e) {
    log(false, name, e.message.split("\n")[0]);
  }
}

async function emptyPhone(page, place, vp) {
  const name = `${vp.name} ${place}: пустой телефон → ошибка, без отправки`;
  try {
    const form = await openForm(page, place);
    await fill(form, { service: "Бесплатная консультация", phone: "" });
    let sent = false;
    const onReq = (r) => {
      if (r.url().includes("/api/")) sent = true;
    };
    page.on("request", onReq);
    await submitBtn(form).click();
    await form.getByText("Введите номер полностью").waitFor({ timeout: 3000 });
    await page.waitForTimeout(500);
    page.off("request", onReq);
    log(!sent, name, sent ? "запрос ушёл" : "ошибка под полем, запроса нет");
  } catch (e) {
    log(false, name, e.message.split("\n")[0]);
  }
}

const browser = await chromium.launch({ channel: CHANNEL, headless: true });
try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      reducedMotion: "reduce",
      isMobile: vp.width < 768,
      hasTouch: vp.width < 768,
    });
    const page = await context.newPage();
    // ошибка в коде страницы - тоже провал (так нашлась поломка попапа)
    page.on("pageerror", (e) => log(false, `${vp.name}: ошибка на странице`, e.message));
    for (const place of PLACES) {
      await freeLead(page, place, vp, "Бесплатная консультация", "🟡 Консультация");
      await freeLead(page, place, vp, "Сотрудничество", "🤝 Сотрудничество");
      await trialPaid(page, place, vp);
      await quarterAmounts(page, place, vp);
      await ageHint(page, place, vp);
      await emptyPhone(page, place, vp);
    }
    await context.close();
  }
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} проверок прошли`);
process.exit(failed ? 1 : 0);
