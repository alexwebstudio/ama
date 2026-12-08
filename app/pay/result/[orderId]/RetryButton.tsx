"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useBooking } from "@/components/booking/BookingProvider";
import { BOOKING_STORAGE_KEY, type BookingState } from "@/components/booking/types";

/** «Попробовать снова»: открывает форму с данными прошлой попытки (sessionStorage). */
export function RetryButton({ children }: { children: ReactNode }) {
  const { open } = useBooking();
  const retry = () => {
    let restore: BookingState | undefined;
    try {
      const raw = sessionStorage.getItem(BOOKING_STORAGE_KEY);
      if (raw) restore = JSON.parse(raw) as BookingState; // проверяется в BookingForm (normalize)
    } catch {}
    open(restore ? { restore } : { service: "trial" });
  };
  return <Button onClick={retry}>{children}</Button>;
}
