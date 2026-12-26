import Image from "next/image";
import { site } from "@/content/site";

/** Первые 4 образа в ряд для карточки коллекции на «Достижениях», на мобайле два. */
export function LookPhotos({ className, sizes }: { className: string; sizes: string }) {
  return (
    <span className={className}>
      {site.collection.looks.slice(0, 4).map((look, i) => (
        <span key={i} className={`relative bg-surface ${i > 1 ? "max-md:hidden" : ""}`}>
          <Image src={look.image} alt="" fill sizes={sizes} className="content-img object-cover object-top" />
        </span>
      ))}
    </span>
  );
}
