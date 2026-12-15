import { site } from "@/content/site";

/** Разметка schema.org для поисковиков (JSON-LD). «<» экранируется, чтобы текст не закрыл тег script. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Хлебные крошки: Главная → … (последний пункт - текущая страница). */
export function Breadcrumbs({ items }: { items: [name: string, path: string][] }) {
  const all: [string, string][] = [[site.navHome.label, "/"], ...items];
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: all.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.brand.url}${path === "/" ? "" : path}` })),
      }}
    />
  );
}
