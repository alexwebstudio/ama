import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/content/site";
import { findOrder } from "@/lib/payments/orders";
import { ResultView } from "./ResultView";

export const metadata: Metadata = { title: site.payment.result.seoTitle, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ orderId: string }> };

/** Результат оплаты: только читает статус заказа (возврат покупателя статус не меняет). */
export default async function PayResult({ params }: Props) {
  const { orderId } = await params;
  const order = await findOrder(orderId);
  if (!order) notFound();
  return <ResultView orderId={order.orderId} initial={order.status} />;
}
