import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/sections/PageHero";
import { History, FounderSection, ForWhom, Space, Partners } from "@/components/sections/AboutBlocks";
import { Steps } from "@/components/sections/Steps";
import { Cta } from "@/components/sections/Contacts";

export const metadata = pageMeta("about", "/about");

export default function AboutPage() {
  const p = site.pages.about;
  const a = site.aboutPage;
  return (
    <>
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} />
      <History />
      <FounderSection />
      <Steps title={a.stepsTitle} steps={a.steps} tight />
      <ForWhom />
      <Space />
      <Partners />
      <Cta />
    </>
  );
}
