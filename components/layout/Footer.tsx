"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { HoverFill } from "@/components/ui/HoverFill";
import { BookButton } from "@/components/ui/Button";
import { SocialButtons } from "@/components/ui/SocialButtons";
import { Logo } from "@/components/ui/Logo";
import { useLenis, scrollToTarget } from "@/components/motion/SmoothScroll";
import { navHref } from "./Header";

function FLink({ href, children }: { href: string; children: React.ReactNode }) {
  const ext = /^https?:/.test(href);
  if (ext || href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} className="hover-fill-host self-center md:self-start" {...(ext ? { target: "_blank", rel: "noopener" } : {})}>
        <HoverFill>{children}</HoverFill>
      </a>
    );
  }
  return (
    <Link href={href} className="hover-fill-host self-center md:self-start">
      <HoverFill>{children}</HoverFill>
    </Link>
  );
}

export function Footer() {
  const lenis = useLenis();
  const pathname = usePathname();
  const c = site.contacts;
  const f = site.footer;

  return (
    <footer id="footer" className="overflow-x-clip border-t border-line bg-bg pt-20 text-ink lg:pt-[120px]">
      <div className="container-x">
        {/* мобайл: все колонки и тексты по центру; с 768px - слева, как было */}
        <div className="grid-x footer-text relative z-[1] gap-y-10 text-center md:text-left">
          {/* полное название академии (бренд-шрифт, как подпись в hero) и под ним описание */}
          <div className="col-span-4 md:col-span-8 lg:col-start-1 lg:col-end-5">
            {/* логотип вместо текста; само изображение не перехватывает клики */}
            {/* мобайл - вертикальный логотип; с 768px - как в шапке (горизонтальный), 96 / 72px */}
            <Logo variant="stacked" className="pointer-events-none mx-auto h-24 md:hidden" />
            <Logo variant="header" className="pointer-events-none hidden h-[72px] md:block" />
            <p className="mx-auto mt-3 max-w-[34ch] text-on-dark-soft md:mx-0">{f.text}</p>
          </div>

          <nav aria-label={site.ui.menu} className="col-span-4 md:col-span-2 lg:col-start-5 lg:col-end-8">
            <ul className="t-nav footer-nav flex flex-col items-center gap-4 md:items-start">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <FLink href={navHref(item.href, pathname)}>{item.label}</FLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-4 flex flex-col items-center gap-3 md:col-span-3 md:items-start lg:col-start-8 lg:col-end-10">
            {c.phones.map((p) => (
              <FLink key={p.href} href={p.href}>
                <span className="font-num footer-phone">{p.value}</span>
              </FLink>
            ))}
            <span className="text-on-dark-soft">{c.address}</span>
          </div>

          <div className="col-span-4 flex flex-col items-center gap-3 md:col-span-3 md:items-start lg:col-start-10 lg:col-end-13">
            {/* только в подвале: соцсети иконками без текста, над кнопкой записи */}
            <SocialButtons compact />
            <BookButton service="trial" className="btn-main mt-2 md:w-auto">
              {site.ui.signUp}
            </BookButton>
          </div>
        </div>


        <div className="footer-bottom relative z-[1] mt-16 flex flex-col items-center gap-3 border-t border-line pt-6 pb-8 text-center text-on-dark-soft md:items-start md:text-left lg:flex-row lg:items-center lg:justify-between">
          <span>{f.copyright}</span>
          <Link href={f.privacy.href} className="hover-fill-host self-center md:self-start lg:self-auto">
            <HoverFill>{f.privacy.label}</HoverFill>
          </Link>
          <Link href={f.terms.href} className="hover-fill-host self-center md:self-start lg:self-auto">
            <HoverFill>{f.terms.label}</HoverFill>
          </Link>
          <span>
            {f.creditPrefix}
            <a
              href={f.credit.url}
              target="_blank"
              rel="noopener"
              className="hover-fill-host font-credit footer-credit lowercase tracking-normal text-on-dark"
              style={{ fontWeight: 500 }}
            >
              <HoverFill>{f.credit.label}</HoverFill>
            </a>
          </span>
          <button type="button" className="hover-fill-host self-center md:self-start lg:self-auto" onClick={() => scrollToTarget(lenis, 0)}>
            <HoverFill>{site.ui.toTop}</HoverFill>
          </button>
        </div>
      </div>
    </footer>
  );
}
