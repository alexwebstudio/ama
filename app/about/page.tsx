import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { History, FounderSection, ForWhom, Space, Partners } from "@/components/sections/AboutBlocks";
import { Cta } from "@/components/sections/Contacts";

export const metadata = pageMeta("about", "/about");

export default function AboutPage() {
  const p = site.pages.about;
  return (
    <>
      <Breadcrumbs items={[[site.pages.about.title, "/about"]]} />
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} />
      <History />
      <FounderSection />
      <ForWhom />
      <Space />
      <Partners />
      <Cta />
    </>
  );
}
