import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { groupById, serviceById, site } from "@/content/site";
import { formatTenge } from "@/lib/format";
import { isMock } from "@/lib/payments";
import { findOrder } from "@/lib/payments/orders";
import { Button } from "@/components/ui/Button";
import { StatusScreen } from "@/components/ui/StatusScreen";
import { MockButtons } from "./MockButtons";

export const metadata: Metadata = { title: site.payment.mock.title, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ orderId: string }> };

/** Симулятор оплаты: только PAYMENTS_MODE=mock, в live - 404. Кнопки идут через тот же callback с подписью. */
export default async function PayMock({ params }: Props) {
  if (!isMock()) notFound();
  const { orderId } = await params;
  const order = await findOrder(orderId);
  if (!order) notFound();
  const t = site.payment.mock;
  const group = groupById(order.lead.group);
  const rows: [string, string][] = [
    [t.order, `#${order.orderId}`],
    [t.service, serviceById(order.serviceId)?.title ?? ""],
    [t.group, group ? `${group.title} (${group.ages})` : ""],
    [t.amount, formatTenge(order.amount)],
  ];
  return (
    <StatusScreen title={t.title} text={t.text}>
      <div className="flex w-full max-w-[420px] flex-col items-center gap-8">
        <dl className="t-body flex w-full flex-col gap-2 rounded-card bg-surface p-6">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-8 text-left">
              <dt className="text-ink-soft">{k}</dt>
              <dd className={k === t.amount ? "font-num" : ""}>{v}</dd>
            </div>
          ))}
        </dl>
        {order.status === "pending" ? (
          <MockButtons orderId={order.orderId} />
        ) : (
          <>
            <p className="t-body text-ink-soft">{t.closed}</p>
            <Button href={`/pay/result/${order.orderId}`}>{t.toResult}</Button>
          </>
        )}
      </div>
    </StatusScreen>
  );
}
