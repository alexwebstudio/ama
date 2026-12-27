import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "@fontsource/unbounded/latin-500.css";
import "./globals.css";
import { site } from "@/content/site";
import { meta } from "@/lib/meta";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { BookingProvider } from "@/components/booking/BookingProvider";
import { kaspiPayLink } from "@/lib/payments/mode";
import { ProgramPopupProvider } from "@/components/programs/ProgramPopupProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Metrika } from "@/components/seo/Metrika";
import { CollectionToast } from "@/components/collection/CollectionToast";
import { showCollection } from "@/lib/collection";

// Гарнитуры: Oswald (заголовки, меню, кнопки, подписи) - @font-face в globals.css, файлы в public/fonts/oswald.
// Логотип - картинка (components/ui/Logo). Manrope - текст, формы и цифры (200). Unbounded - подпись alexwebstudio.
const manropeCyr = localFont({
  src: "../public/fonts/Manrope-Variable-Cyrillic.woff2",
  variable: "--font-manrope-cyr",
  display: "swap",
  weight: "200 800",
  fallback: [],
  adjustFontFallback: false,
});
const manropeLat = localFont({
  src: "../public/fonts/Manrope-Variable-Latin.woff2",
  variable: "--font-manrope-lat",
  display: "swap",
  weight: "200 800",
  fallback: ["Arial", "sans-serif"],
});
const manropeExt = localFont({
  src: "../public/fonts/Manrope-Variable-LatinExt.woff2",
  variable: "--font-manrope-ext",
  display: "swap",
  weight: "200 800",
  fallback: [],
  adjustFontFallback: false,
  preload: false,
});

const fontVars = [manropeCyr, manropeLat, manropeExt].map((f) => f.variable).join(" ");

// коды подтверждения Google Search Console и Яндекс Вебмастера - из env (Vercel), без них тегов нет
const verification: Metadata["verification"] = {
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
  ...(process.env.YANDEX_VERIFICATION ? { yandex: process.env.YANDEX_VERIFICATION } : {}),
};

const homeMeta = meta({ title: site.seo.title, description: site.seo.description, path: "/" });
export const metadata: Metadata = {
  ...homeMeta,
  metadataBase: new URL(site.brand.url),
  applicationName: site.brand.name,
  openGraph: { ...homeMeta.openGraph, images: [{ url: site.seo.ogImage, width: 1200, height: 630, alt: site.brand.name }] },
  verification,
};

export const viewport: Viewport = {
  themeColor: site.seo.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const c = site.contacts;
const org = {
  "@type": ["EducationalOrganization", "LocalBusiness"],
  "@id": `${site.brand.url}/#organization`,
  name: site.brand.name,
  alternateName: site.brand.short,
  description: site.brand.description,
  url: site.brand.url,
  image: `${site.brand.url}${site.seo.ogImage}`,
  email: c.email,
  telephone: c.phones.map((p) => p.value),
  priceRange: site.seo.priceRange,
  address: {
    "@type": "PostalAddress",
    streetAddress: c.streetAddress,
    addressLocality: site.brand.city,
    addressCountry: "KZ",
  },
  geo: { "@type": "GeoCoordinates", latitude: c.coords.lat, longitude: c.coords.lng },
  sameAs: [c.instagram.url],
};
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    org,
    { "@type": "WebSite", "@id": `${site.brand.url}/#website`, name: site.brand.name, url: site.brand.url, inLanguage: "ru", publisher: { "@id": `${site.brand.url}/#organization` } },
  ],
};

// До гидрации: класс js-wait (только десктоп с мышью), чтобы элементы с эффектами не мигали до gsap.set().
// На телефоне контент видим сразу, даже если JS опоздал.
const preScript = `(function(){try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&matchMedia("(min-width: 768px) and (pointer: fine)").matches){document.documentElement.classList.add("js-wait")}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preScript }} />
        <link rel="preload" href="/fonts/oswald/oswald-cyrillic-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/oswald/oswald-latin-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {site.ui.skipToContent}
        </a>
        <SmoothScroll>
          <BookingProvider payLink={kaspiPayLink()}>
            <ProgramPopupProvider>
              <Header collection={showCollection} />
              <main id="main">{children}</main>
              <Footer />
              {showCollection && <CollectionToast />}
            </ProgramPopupProvider>
          </BookingProvider>
        </SmoothScroll>
        <Metrika id={site.seo.metrikaId} host={new URL(site.brand.url).hostname} />
      </body>
    </html>
  );
}
