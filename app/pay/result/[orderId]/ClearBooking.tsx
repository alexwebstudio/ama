"use client";

import { useEffect } from "react";
import { BOOKING_STORAGE_KEY } from "@/components/booking/types";

/** После успешной оплаты сохранённые данные формы больше не нужны. */
export function ClearBooking() {
  useEffect(() => {
    try {
      sessionStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch {}
  }, []);
  return null;
}
