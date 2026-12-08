"use client";

import { useState } from "react";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";

const t = site.payment.mock;

/**
 * «Оплатить успешно» / «Отклонить платёж»: сервер собирает и подписывает тело (mock-sign),
 * браузер отправляет его в тот же /api/payments/callback, что и платёжный сервис, и уходит на страницу результата.
 */
export function MockButtons({ orderId }: { orderId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const send = async (status: "paid" | "failed") => {
    setBusy(true);
    setError(false);
    try {
      const signRes = await fetch("/api/payments/mock-sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      const signed = (await signRes.json()) as { ok?: boolean; body?: string; signature?: string };
      if (!signed.ok || !signed.body || !signed.signature) throw new Error("sign");
      await fetch("/api/payments/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Mock-Signature": signed.signature },
        body: signed.body,
      });
      window.location.assign(`/pay/result/${orderId}`);
    } catch {
      setError(true);
      setBusy(false);
    }
  };
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:justify-center sm:gap-6">
        <Button variant="outline" arrow={false} disabled={busy} onClick={() => send("failed")}>
          {t.decline}
        </Button>
        <Button disabled={busy} onClick={() => send("paid")}>
          {busy ? t.sending : t.pay}
        </Button>
      </div>
      {error && (
        <p role="alert" className="t-small text-ink-soft">
          {t.error}
        </p>
      )}
    </div>
  );
}
