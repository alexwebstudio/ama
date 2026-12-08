import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/sections/PageHero";
import { Publications, Reach, ShowGalleries } from "@/components/sections/Publications";
import { Gallery } from "@/components/sections/Gallery";
import { Cta } from "@/components/sections/Contacts";

export const metadata = pageMeta("achievements", "/achievements");

export default function AchievementsPage() {
  const p = site.pages.achievements;
  return (
    <>
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} />
      <ShowGalleries />
      <Publications />
      <Reach />
      <Gallery />
      <Cta />
    </>
  );
}
