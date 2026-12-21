// Проверка платёжного контура в режиме mock по HTTP против локального сервера.
// Запуск: npm run dev (PAYMENTS_MODE=mock в .env.local), затем npm run test:payments
// Читает журналы разработки .data/events.log и .data/tg-dry-run.log (Telegram без токена пишет туда).
// Состояние заказов и заявок берёт из dev-роута /api/dev/test-db (в продакшене его нет: 404).
import { readFileSync, existsSync } from "node:fs";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";
const NOTIFY_FAILED = process.env.TELEGRAM_NOTIFY_FAILED === "true";
const EVENTS = ".data/events.log";
const TG = ".data/tg-dry-run.log";

const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const mark = () => ({ events: read(EVENTS).length, tg: read(TG).length });
const since = (m) => ({ events: read(EVENTS).slice(m.events), tg: read(TG).slice(m.tg) });
const count = (s, sub) => s.split(sub).length - 1;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let ipN = 0;
// у каждого сценария свой IP, чтобы rate limit не мешал
const newIp = () => `203.0.113.${(Date.now() % 200) + ++ipN}`;

async function call(method, path, { body, ip = newIp(), headers = {}, raw } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "content-type": "application/json", "x-forwarded-for": ip, ...headers },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, json, text };
}

const dbOrder = async (id) => (await call("GET", `/api/dev/test-db?order=${id}`)).json?.order;
const lastLead = async () => (await call("GET", `/api/dev/test-db?lead=last`)).json?.lead;
const apiStatus = async (id) => (await call("GET", `/api/payments/status?orderId=${id}`)).json?.status;

const child = { service: "trial", group: "kids", childAge: "8", name: "Алия", phone: "+7 707 123 45 67" };
const adult = { service: "month", group: "adults", name: "Дана", phone: "+7 701 555 44 33" };

async function createOrder(body = adult) {
  const r = await call("POST", "/api/payments/create", { body });
  if (r.status !== 200 || !r.json?.orderId) throw new Error(`create ${r.status} ${r.text}`);
  return r.json.orderId;
}

/** подпись от сервера (mock-sign) и отправка в callback; tamper - испортить подпись */
async function callback(orderId, status, { amount, tamper = false, reuse } = {}) {
  const signed = reuse ?? (await call("POST", "/api/payments/mock-sign", { body: { orderId, status, ...(amount ? { amount } : {}) } })).json;
  if (!signed?.ok) throw new Error(`mock-sign failed for ${orderId}`);
  let sig = signed.signature;
  if (tamper) sig = (sig[0] === "a" ? "b" : "a") + sig.slice(1);
  const r = await call("POST", "/api/payments/callback", { raw: signed.body, headers: { "x-mock-signature": sig } });
  return { ...r, signed };
}

const results = [];
async function check(name, fn) {
  try {
    const notes = await fn();
    results.push({ ok: true, name, notes });
    console.log(`✓ ${name}${notes ? `  (${notes})` : ""}`);
  } catch (e) {
    results.push({ ok: false, name, notes: e.message });
    console.log(`✗ ${name}  → ${e.message}`);
  }
}
const expect = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

console.log(`AMA: проверка оплаты (mock) против ${BASE}\n`);
const ping = await fetch(BASE + "/api/dev/test-db").catch(() => null);
if (!ping || ping.status === 404) {
  console.error("Нужен запущенный npm run dev с PAYMENTS_MODE=mock (dev-роут /api/dev/test-db недоступен).");
  process.exit(1);
}

let paidOrder;
let paidSigned;

await check("1. Консультация → лог «Консультация», leads.status = new", async () => {
  const m = mark();
  const r = await call("POST", "/api/leads", { body: { service: "consult", name: "Мадина", phone: "+7 705 111 22 33" } });
  expect(r.status === 200 && r.json?.ok, `ответ ${r.status}`);
  await wait(150);
  const lead = await lastLead();
  expect(lead?.type === "consult" && lead?.status === "new", `в БД ${JSON.stringify(lead)}`);
  const tg = since(m).tg;
  expect(count(tg, "🟡 Консультация") === 1, "нет сообщения «Консультация»");
  return `lead #${lead.id}, status=${lead.status}`;
});

await check("2. Заказ создан → pending, «Ожидает оплаты» есть, «Оплачено» нет", async () => {
  const m = mark();
  paidOrder = await createOrder(child);
  const o = await dbOrder(paidOrder);
  expect(o?.status === "pending", `status=${o?.status}`);
  const tg = since(m).tg;
  expect(tg.includes("⏳ Ожидает оплаты") && tg.includes(`#${paidOrder}`), "нет «Ожидает оплаты»");
  expect(!tg.includes("Родитель") && tg.includes("Возраст: 8"), "в сообщении нет возраста или остался родитель");
  expect(!tg.includes("✅ Оплачено"), "«Оплачено» ушло раньше оплаты");
  return `${paidOrder}, ${o.amount} ${o.currency}`;
});

await check("3. Успешная оплата в симуляторе → paid, «Оплачено» ровно 1 раз", async () => {
  const m = mark();
  const r = await callback(paidOrder, "paid");
  paidSigned = r.signed;
  expect(r.status === 200 && r.json?.result === "ok", `callback ${r.status} ${r.text}`);
  const o = await dbOrder(paidOrder);
  expect(o?.status === "paid" && o?.paid_at && o?.provider_payment_id, `status=${o?.status}`);
  const tg = since(m).tg;
  expect(count(tg, "✅ Оплачено") === 1, `«Оплачено» ${count(tg, "✅ Оплачено")} раз`);
  expect(tg.includes(`Платёж: ${o.provider_payment_id}`), "нет providerPaymentId в сообщении");
  return `provider_payment_id=${o.provider_payment_id}`;
});

await check("4. Повторный callback → paid, второго сообщения нет, ответ «успех»", async () => {
  const m = mark();
  const r1 = await callback(paidOrder, "paid", { reuse: paidSigned }); // то же тело ещё раз
  const r2 = await callback(paidOrder, "paid"); // новое тело с другим paymentId
  expect(r1.status === 200 && r1.json?.result === "duplicate", `повтор 1: ${r1.status} ${r1.text}`);
  expect(r2.status === 200 && r2.json?.result === "duplicate", `повтор 2: ${r2.status} ${r2.text}`);
  expect((await dbOrder(paidOrder))?.status === "paid", "статус изменился");
  expect(!since(m).tg.includes("✅ Оплачено"), "второе «Оплачено»");
  return "2 повтора → duplicate";
});

await check("5. Неверная подпись → статус не изменился, в логе отказ", async () => {
  const id = await createOrder();
  const m = mark();
  const r = await callback(id, "paid", { tamper: true });
  expect(r.status === 401, `ответ ${r.status}`);
  const noSig = await call("POST", "/api/payments/callback", { raw: r.signed.body });
  expect(noSig.status === 401, `без подписи ${noSig.status}`);
  expect((await dbOrder(id))?.status === "pending", "статус изменился");
  const ev = since(m).events;
  expect(ev.includes('"event":"callback_rejected"') && ev.includes('"reason":"bad_signature"'), "нет записи об отказе");
  expect(!ev.includes(r.signed.signature), "подпись попала в лог");
  return `${id}: 401, pending`;
});

await check("6. Другая сумма → статус не изменился, в логе SUSPICIOUS", async () => {
  const id = await createOrder();
  const o = await dbOrder(id);
  const m = mark();
  const r = await callback(id, "paid", { amount: o.amount - 1000 });
  expect(r.status === 409 && r.json?.result === "amount_mismatch", `ответ ${r.status} ${r.text}`);
  expect((await dbOrder(id))?.status === "pending", "статус изменился");
  const ev = since(m).events;
  expect(ev.includes('"event":"SUSPICIOUS"') && ev.includes(id), "нет SUSPICIOUS");
  return `${o.amount} против ${o.amount - 1000}`;
});

await check(`7. Отклонённый платёж → failed, «Не оплачено» ${NOTIFY_FAILED ? "есть" : "нет"} (TELEGRAM_NOTIFY_FAILED=${NOTIFY_FAILED})`, async () => {
  const id = await createOrder();
  const m = mark();
  const r = await callback(id, "failed");
  expect(r.status === 200, `ответ ${r.status} ${r.text}`);
  expect((await dbOrder(id))?.status === "failed", "не failed");
  const has = since(m).tg.includes("❌ Не оплачено");
  expect(has === NOTIFY_FAILED, `«Не оплачено» ${has ? "ушло" : "не ушло"}`);
  const late = await callback(id, "paid");
  expect(late.status === 409 && (await dbOrder(id))?.status === "failed", "оплата по failed-заказу прошла");
  return `${id}: failed, оплата после отказа отклонена (409)`;
});

await check("8. Возврат на результат без оплаты → «Ожидаем подтверждение оплаты», pending", async () => {
  const id = await createOrder();
  const page = await call("GET", `/pay/result/${id}`);
  expect(page.status === 200 && page.text.includes("Ожидаем подтверждение оплаты"), `страница ${page.status}`);
  expect(page.text.includes("noindex"), "нет noindex");
  expect((await apiStatus(id)) === "pending", "статус не pending");
  expect((await dbOrder(id))?.status === "pending", "в БД не pending");
  return id;
});

await check("9. Заказ старше 24 ч → expired, callback отклоняется", async () => {
  const id = await createOrder();
  await call("POST", "/api/dev/test-db", { body: { orderId: id, ageHours: 25 } });
  expect((await apiStatus(id)) === "expired", "не expired");
  const r = await callback(id, "paid");
  expect(r.status === 409 && r.json?.result === "expired", `callback ${r.status} ${r.text}`);
  expect((await dbOrder(id))?.status === "expired", "статус изменился");
  return `${id}: expired, callback 409`;
});

console.log("");

await check("Группы по афише: малыши с 4 лет, 3 года не берём, PRO 10-17, женская 45+ без возраста", async () => {
  const kid4 = await call("POST", "/api/payments/create", { body: { ...child, childAge: "4" } });
  expect(kid4.status === 200, `малыши+4: ${kid4.status} ${kid4.text}`);
  const kid3 = await call("POST", "/api/payments/create", { body: { ...child, childAge: "3" } });
  expect(kid3.status === 422 && kid3.json?.errors?.includes("childAge"), `малыши+3: ${kid3.status} ${kid3.text}`);
  const pro9 = await call("POST", "/api/payments/create", { body: { ...child, group: "pro", childAge: "9" } });
  expect(pro9.status === 422 && pro9.json?.errors?.includes("childAge"), `pro+9: ${pro9.status} ${pro9.text}`);
  const women = await call("POST", "/api/payments/create", { body: { ...adult, group: "women" } });
  expect(women.status === 200, `женская: ${women.status} ${women.text}`);
  const unknown = await call("POST", "/api/payments/create", { body: { ...adult, group: "seniors" } });
  expect(unknown.status === 422, `неизвестная группа: ${unknown.status}`);
  return "4 года → заказ, 3 года → 422, PRO+9 → 422, 45+ без возраста → заказ, чужая группа → 422";
});

await check("Возраст: дети + 14 лет → 422 childAge; подростки + 14 → заказ", async () => {
  const bad = await call("POST", "/api/payments/create", { body: { ...child, childAge: "14" } });
  expect(bad.status === 422 && bad.json?.errors?.includes("childAge"), `дети+14: ${bad.status} ${bad.text}`);
  const noAge = await call("POST", "/api/payments/create", { body: { ...child, childAge: "" } });
  expect(noAge.status === 422 && noAge.json?.errors?.includes("childAge"), `без возраста: ${noAge.status}`);
  const ok = await call("POST", "/api/payments/create", { body: { ...child, group: "teens", childAge: "14" } });
  expect(ok.status === 200, `подростки+14: ${ok.status}`);
  return "сервер отклонил 14 лет в детской группе";
});

await check("Цены: 3 месяца сразу 216 000, рассрочка 240 000, сумма с клиента игнорируется", async () => {
  const base = { service: "quarter", group: "adults", name: "Тест", phone: "+7 702 000 00 01", amount: 1, price: 1 };
  const full = await dbOrder(await createOrder({ ...base, payMode: "full" }));
  const inst = await dbOrder(await createOrder({ ...base, payMode: "installment" }));
  expect(full.amount === 216000 && full.pay_variant === "full", `сразу: ${full.amount}`);
  expect(inst.amount === 240000 && inst.pay_variant === "installment", `рассрочка: ${inst.amount}`);
  return `${full.amount} / ${inst.amount}`;
});

await check("Телефон и имя: не Казахстан и короткое имя → 422", async () => {
  const r1 = await call("POST", "/api/leads", { body: { service: "consult", name: "Ок", phone: "+7 495 123 45 67" } });
  const r2 = await call("POST", "/api/leads", { body: { service: "consult", name: "А", phone: "+7 707 123 45 67" } });
  const r3 = await call("POST", "/api/payments/create", { body: { ...adult, service: "consult" } });
  expect(r1.status === 422 && r1.json.errors.includes("phone"), `телефон ${r1.status}`);
  expect(r2.status === 422 && r2.json.errors.includes("name"), `имя ${r2.status}`);
  expect(r3.status === 422, `бесплатная услуга в оплате ${r3.status}`);
  return "phone, name, service";
});

await check("Honeypot company → «успех», ничего не сохранено", async () => {
  const before = await lastLead();
  const m = mark();
  const r = await call("POST", "/api/leads", { body: { service: "consult", name: "Бот", phone: "+7 707 000 00 00", company: "Spam LLC" } });
  const p = await call("POST", "/api/payments/create", { body: { ...adult, company: "Spam LLC" } });
  expect(r.status === 200 && r.json?.ok && p.status === 200 && p.json?.ok && !p.json?.orderId, "ответ не «успех»");
  const after = await lastLead();
  expect(after?.id === before?.id, "заявка сохранилась");
  expect(!since(m).tg, "ушло сообщение");
  return "200 ok, в БД и Telegram пусто";
});

await check("Rate limit: 6-я заявка и 6-й платёж с одного IP за 10 минут → 429", async () => {
  const ip = newIp();
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await call("POST", "/api/leads", { ip, body: { service: "consult", name: "", phone: "" } })).status);
  const pay = [];
  for (let i = 0; i < 6; i++) pay.push((await call("POST", "/api/payments/create", { ip, body: {} })).status);
  expect(codes.slice(0, 5).every((c) => c === 422) && codes[5] === 429, `заявки: ${codes.join(",")}`);
  expect(pay.slice(0, 5).every((c) => c === 422) && pay[5] === 429, `платежи: ${pay.join(",")}`);
  return `заявки ${codes.join(",")}; платежи ${pay.join(",")}`;
});

await check("Методы: GET на POST-роуты → 405, статус GET и POST", async () => {
  for (const p of ["/api/leads", "/api/payments/create", "/api/payments/callback", "/api/payments/mock-sign"]) {
    const r = await call("GET", p);
    expect(r.status === 405, `${p}: ${r.status}`);
  }
  const s = await call("POST", "/api/payments/status", { body: { orderId: paidOrder } });
  expect(s.json?.status === "paid" && !("lead" in s.json), "POST status");
  const unknown = await call("GET", "/api/payments/status?orderId=AMA-ZZZZZZZZ");
  expect(unknown.status === 404, `неизвестный заказ ${unknown.status}`);
  return "405 / 200 / 404";
});

await check("Симулятор /pay/mock/[orderId] открывается, cron без секрета → 401", async () => {
  const id = await createOrder();
  const page = await call("GET", `/pay/mock/${id}`);
  expect(page.status === 200 && page.text.includes("Оплатить успешно") && page.text.includes("Отклонить платёж"), `страница ${page.status}`);
  const cron = await call("GET", "/api/cron/tg-retry");
  expect(cron.status === 401, `cron ${cron.status}`);
  if (process.env.CRON_SECRET) {
    const ok = await call("GET", "/api/cron/tg-retry", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    expect(ok.status === 200 && ok.json?.ok, `cron с секретом ${ok.status}`);
  }
  return "200, cron 401 / 200";
});

await check("Логи без телефонов и имён", async () => {
  const ev = read(EVENTS);
  expect(!/\+?7\s?7\d{2}\s?\d{3}/.test(ev) && !ev.includes("Алия"), "в events.log есть персональные данные");
  return "events.log чистый";
});

const failed = results.filter((r) => !r.ok);
console.log(`\nИтого: ${results.length - failed.length}/${results.length} пройдено`);
process.exit(failed.length ? 1 : 0);
