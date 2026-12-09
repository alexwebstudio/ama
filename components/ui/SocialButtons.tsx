import { site } from "@/content/site";

const ICON = { width: 18, height: 18, viewBox: "0 0 24 24", "aria-hidden": true, focusable: false } as const;

function InstagramIcon() {
  return (
    <svg {...ICON} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function WhatsappIcon() {
  return (
    <svg {...ICON} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.42z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg {...ICON} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

/**
 * Instagram / WhatsApp / Почта пилюлями. Три в ряд по центру, а когда в контейнер не влезают
 * (уже 500px) - одной колонкой во всю ширину. Ссылки берутся из site.contacts.
 */
export function SocialButtons({ className = "", compact = false, align = "center" }: { className?: string; compact?: boolean; align?: "center" | "start" }) {
  const c = site.contacts;
  const t = site.social;
  const items = [
    { href: c.instagram.url, label: t.instagram, icon: <InstagramIcon />, ext: true },
    { href: c.whatsapp.url, label: t.whatsapp, icon: <WhatsappIcon />, ext: true },
    { href: `mailto:${c.email}`, label: t.email, icon: <MailIcon />, ext: false },
  ];
  if (compact) {
    // подвал: круглые миниатюры только с иконкой, подпись в aria-label
    return (
      <ul aria-label={t.label} className={`flex items-center gap-3 ${className}`}>
        {items.map((it) => (
          <li key={it.label}>
            <a href={it.href} aria-label={it.label} title={it.label} {...(it.ext ? { target: "_blank", rel: "noopener" } : {})} className="social-btn social-btn--icon">
              {it.icon}
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className={`@container w-full ${className}`}>
      <ul aria-label={t.label} className={`grid grid-cols-1 gap-3 @min-[500px]:flex ${align === "start" ? "@min-[500px]:justify-start" : "@min-[500px]:justify-center"}`}>
        {items.map((it) => (
          <li key={it.label}>
            <a
              href={it.href}
              {...(it.ext ? { target: "_blank", rel: "noopener" } : {})}
              className="social-btn"
            >
              {it.icon}
              <span>{it.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
