import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/sections/PageHero";
import { Contacts } from "@/components/sections/Contacts";
import { BookingSection } from "@/components/sections/BookingSection";

export const metadata = pageMeta("contacts", "/contacts");

export default function ContactsPage() {
  const p = site.pages.contacts;
  return (
    <>
      <PageHero title={p.title} image={p.image} imageAlt={p.imageAlt} imagePosition={p.imagePosition} />
      <Contacts showTitle={false} />
      <BookingSection defaultService="consult" />
    </>
  );
}
