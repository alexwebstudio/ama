import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { Breadcrumbs, ShowsLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { Publications, Reach, ShowGalleries } from "@/components/sections/Publications";
import { Gallery } from "@/components/sections/Gallery";
import { Cta } from "@/components/sections/Contacts";
import { ShowPopups } from "@/components/shows/ShowPopups";
import { Collection } from "@/components/sections/Collection";
import { CollectionPopup } from "@/components/collection/CollectionPopup";
import { collectionLooks, showCollection } from "@/lib/collection";

export const metadata = pageMeta("achievements", "/achievements");

export default function AchievementsPage() {
  const p = site.pages.achievements;
  return (
    <>
      <Breadcrumbs items={[[site.pages.achievements.title, "/achievements"]]} />
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} imagePositionMobile={p.imagePositionMobile} />
      <ShowGalleries />
      {showCollection && <Collection />}
      <Publications />
      <Reach />
      <Gallery />
      <Cta />
      <ShowPopups />
      {showCollection && <CollectionPopup looks={collectionLooks} />}
      <ShowsLd />
    </>
  );
}
