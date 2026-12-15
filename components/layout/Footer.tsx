"use client";

import { Arrow } from "@/components/ui/Arrow";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { nbHyphen } from "@/lib/format";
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
            {/* мобайл - вертикальный логотип 96px; с 768px - как в шапке (горизонтальный) 120px. Целиком, без обрезки */}
            {/* логотип поднят на 15px отрицательным отступом сверху (не transform): над ним только поле подвала */}
            {/* тот же горизонтальный логотип, что на десктопе: мобайл 100px (≈306px в ширину, влезает в 360), с 768px - 120px */}
            {/* логотип - ссылка на главную */}
            <Link href="/" aria-label={site.ui.homeLabel} className="mx-auto -mt-[15px] block w-fit md:mx-0">
              <Logo variant="header" className="block h-[100px] w-auto object-contain md:h-[120px]" />
            </Link>
            {/* мобайл: каждая строка по центру, колонка 306px = ширина логотипа (все строки ровно в две), одним текстом без отступов; с 768px - слева, столбиком */}
            <ul className="footer-about mx-auto mt-8 flex max-w-[306px] flex-col text-on-dark-soft md:mx-0 md:w-fit md:max-w-none">
              {f.lines.map((l) => (
                <li key={l.emoji} className="[text-wrap:balance] md:flex md:items-start md:gap-2">
                  <span aria-hidden="true" className="footer-emoji max-md:mr-1.5">
                    {l.emoji}
                  </span>
                  <span className="[text-wrap:balance]">{nbHyphen(l.text)}</span>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label={site.ui.menu} className="col-span-4 md:col-span-2 lg:col-start-5 lg:col-end-7">
            <ul className="t-nav footer-nav flex flex-col items-center gap-4 md:items-start">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <FLink href={navHref(item.href, pathname)}>{item.label}</FLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-4 flex flex-col items-center gap-3 md:col-span-3 md:items-start lg:col-start-7 lg:col-end-9">
            {c.phones.map((p) => (
              <FLink key={p.href} href={p.href}>
                <span className="font-num footer-phone">{p.value}</span>
              </FLink>
            ))}
            <span className="text-on-dark-soft">{c.address}</span>
          </div>

          {/* мобайл и планшет: соцсети иконками над кнопкой записи */}
          <div className="col-span-4 flex flex-col items-center gap-3 md:col-span-3 md:items-start lg:hidden">
            <SocialButtons compact />
            <BookButton service="trial" className="btn-main mt-2 md:w-auto">
              {site.ui.signUp}
            </BookButton>
          </div>
          {/* десктоп: кол. 9-12, столбиком на всю ширину колонки, правый край = край контейнера (как «Наверх»);
              pl-6 + межколоночный 24px = 48px от контактов */}
          <div className="hidden flex-col gap-3 lg:col-start-9 lg:col-end-13 lg:flex lg:pl-6">
            <SocialButtons align="start" />
            <BookButton service="trial" className="w-full">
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
          <button type="button" className="hover-fill-host inline-flex items-center self-center whitespace-nowrap md:self-start lg:self-auto" onClick={() => scrollToTarget(lenis, 0)}>
            <HoverFill>{site.ui.toTop}</HoverFill>
            <Arrow dir="up" className="ml-2" />
          </button>
        </div>
      </div>
    </footer>
  );
}
