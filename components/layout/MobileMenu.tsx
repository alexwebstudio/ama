"use client";

import { Arrow } from "@/components/ui/Arrow";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { HoverFill } from "@/components/ui/HoverFill";
import { SocialButtons } from "@/components/ui/SocialButtons";
import { useLenis, scrollToTarget } from "@/components/motion/SmoothScroll";
import { useBooking } from "@/components/booking/BookingProvider";
import { navHref, navItems } from "./Header";

/** Содержимое мобильной стеклянной панели (<1024): ссылки, запись, телефоны и соцсети. */
export function MobileMenuPanel({ onClose }: { onClose: () => void }) {
  const lenis = useLenis();
  const pathname = usePathname();
  const { open } = useBooking();
  const c = site.contacts;

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = navHref(href, pathname);
    if (!target.startsWith("#")) return onClose(); // переход на другую страницу
    e.preventDefault();
    onClose();
    lenis?.start();
    requestAnimationFrame(() => scrollToTarget(lenis, target));
  };

  return (
    <div
      id="mobile-menu"
      data-lenis-prevent=""
      className="no-scrollbar relative flex h-[calc(100%-96px)] flex-col overflow-y-auto px-5 pb-5 lg:hidden"
    >
      <nav aria-label={site.ui.menu}>
        <ul className="flex flex-col">
          {navItems(pathname).map((item) => (
            <li key={item.href} data-menu-item="" className="border-b border-line">
              <Link
                href={navHref(item.href, pathname)}
                onClick={(e) => go(e, item.href)}
                aria-current={pathname === item.href ? "page" : undefined}
                // не на главной пунктов на один больше («Главная»): строка чуть ниже, чтобы телефоны и соцсети остались в панели
                className={`hover-fill-host t-menu flex ${pathname === "/" ? "h-[clamp(40px,6.4svh,52px)]" : "h-[clamp(40px,6.4svh,47px)]"} items-center justify-between`}
              >
                <HoverFill>{item.label}</HoverFill>
                <span aria-hidden="true" className="text-ink-soft">
                  <Arrow dir="right" size={16} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ul className="mt-[clamp(14px,2.8svh,24px)] flex flex-col gap-2.5" data-menu-item="">
        {c.phones.map((p) => (
          <li key={p.href} className="flex items-baseline justify-between gap-4">
            <span className="t-label text-ink-soft">{p.label}</span>
            <a href={p.href} className="font-num t-lead whitespace-nowrap">
              {p.value}
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-[clamp(14px,2.8svh,24px)]" data-menu-item="">
        <Button
          className="w-full"
          onClick={() => {
            onClose();
            open({ service: "trial" });
          }}
        >
          {site.ui.signUpTrial}
        </Button>
        <SocialButtons compact className="mt-3 justify-center" />
      </div>
    </div>
  );
}
