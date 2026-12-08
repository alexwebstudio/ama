import type { LeadInput } from "@/lib/lead";

/** Состояние формы записи: что интересует, группа, имя, телефон, способ оплаты (для «3 месяцев»). */
export type BookingState = LeadInput;

/** ключ sessionStorage: данные формы для «Попробовать снова» на странице результата оплаты */
export const BOOKING_STORAGE_KEY = "ama-booking";
