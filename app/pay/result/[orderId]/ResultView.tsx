"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { SocialButtons } from "@/components/ui/SocialButtons";
import { StatusScreen } from "@/components/ui/StatusScreen";
import type { OrderStatus } from "@/lib/payments/orders";
import { ClearBooking } from "./ClearBooking";
import { RetryButton } from "./RetryButton";

const POLL_MS = 3000;
const POLL_LIMIT_MS = 2 * 60 * 1000;

/** pending: опрос статуса каждые 3 с до 2 минут; paid: успех + соцсети; failed / expired: «Попробовать снова». */
export function ResultView({ orderId, initial }: { orderId: string; initial: OrderStatus }) {
  const t = site.payment.result;
  const [status, setStatus] = useState<OrderStatus>(initial);
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (status !== "pending") return;
    const started = Date.now();
    let stopped = false;
    let timer = 0;
    const tick = async () => {
      if (stopped) return;
      if (Date.now() - started >= POLL_LIMIT_MS) {
        setLate(true);
        return;
      }
      try {
        const res = await fetch(`/api/payments/status?orderId=${encodeURIComponent(orderId)}`, { cache: "no-store" });
        const data = (await res.json()) as { ok?: boolean; status?: OrderStatus };
        if (!stopped && data.ok && data.status && data.status !== "pending") {
          setStatus(data.status);
          return;
        }
      } catch {
        // сеть пропала - пробуем на следующем шаге
      }
      if (!stopped) timer = window.setTimeout(tick, POLL_MS);
    };
    timer = window.setTimeout(tick, POLL_MS);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [orderId, status]);

  if (status === "paid") {
    return (
      <StatusScreen logo key="paid" title={t.paid.title} text={t.paid.text}>
        <ClearBooking />
        <div className="flex w-full max-w-[560px] flex-col items-center gap-8">
          <SocialButtons />
          <Button href="/">{t.paid.button}</Button>
        </div>
      </StatusScreen>
    );
  }

  if (status === "failed" || status === "expired") {
    const x = status === "expired" ? t.expired : t.failed;
    return (
      <StatusScreen logo key="failed" title={x.title} text={x.text}>
        <Button href="/" variant="outline" arrow={false}>
          {t.failed.home}
        </Button>
        <RetryButton>{t.failed.retry}</RetryButton>
      </StatusScreen>
    );
  }

  return (
    <StatusScreen logo key="pending" title={t.pending.title} text={late ? t.pending.late : t.pending.text}>
      <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
        {!late && <span aria-hidden="true" className="pay-wait" />}
        <span className="t-small font-num text-ink-soft">{t.order(orderId)}</span>
      </div>
    </StatusScreen>
  );
}
