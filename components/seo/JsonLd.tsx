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

/** Программы обучения (тексты попапов программ): список Course - главная и «Программы». */
export function ProgramsLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: site.programsSection.title,
        itemListElement: site.programs.map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Course",
            name: x.title,
            description: x.about.join(" "),
            url: `${site.brand.url}/programs#${x.id}`,
            inLanguage: "ru",
            provider: { "@id": `${site.brand.url}/#organization`, "@type": "EducationalOrganization", name: site.brand.name, url: site.brand.url },
          },
        })),
      }}
    />
  );
}

/** Показы (тексты попапов показов): список - главная и «Достижения». */
export function ShowsLd() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: site.showsSection.title,
        itemListElement: site.shows.map((x, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "CreativeWork",
            name: x.title,
            description: x.about,
            url: `${site.brand.url}/achievements#${x.id}`,
            ...(x.place ? { locationCreated: { "@type": "Place", name: x.place } } : {}),
            creator: { "@id": `${site.brand.url}/#organization` },
          },
        })),
      }}
    />
  );
}
