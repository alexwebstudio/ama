-- Схема БД сайта AMA (Neon Postgres). Повторный запуск безопасен: npm run db:migrate
-- Персональные данные (имя, телефон) лежат только в jsonb-полях lead / data и в логи не пишутся.

-- Заказы на оплату (пробное, 1 месяц, 3 месяца). Статус меняет только callback платёжного сервиса.
CREATE TABLE IF NOT EXISTS orders (
  order_id            text PRIMARY KEY,
  service_id          text NOT NULL CHECK (service_id IN ('trial', 'month', 'quarter')),
  pay_variant         text CHECK (pay_variant IN ('full', 'installment')),
  amount              integer NOT NULL CHECK (amount > 0),
  currency            text NOT NULL DEFAULT 'KZT',
  status              text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired')),
  -- имя ученика, телефон, группа, имя родителя, возраст
  lead                jsonb NOT NULL,
  created_at          timestamptz NOT NULL DEFAULT now(),
  paid_at             timestamptz,
  provider_payment_id text,
  -- тело callback без секретов и подписи
  raw_callback        jsonb,
  -- сообщение в Telegram для текущего статуса доставлено (false - повторит /api/cron/tg-retry)
  tg_sent             boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS orders_tg_unsent_idx ON orders (created_at) WHERE tg_sent = false;
CREATE INDEX IF NOT EXISTS orders_pending_idx ON orders (created_at) WHERE status = 'pending';

-- Бесплатные заявки: консультация и сотрудничество.
CREATE TABLE IF NOT EXISTS leads (
  id         bigserial PRIMARY KEY,
  type       text NOT NULL CHECK (type IN ('consult', 'partner')),
  status     text NOT NULL DEFAULT 'new',
  data       jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  tg_sent    boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS leads_tg_unsent_idx ON leads (created_at) WHERE tg_sent = false;

-- Rate limit по IP (ключ - хэш IP, сам адрес не храним). Окно фиксированное.
CREATE TABLE IF NOT EXISTS rate_limits (
  key          text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  count        integer NOT NULL
);
