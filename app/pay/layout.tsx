import type { Metadata } from "next";

// служебные страницы оплаты - без индексации
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
