import Image from "next/image";
import { site } from "@/content/site";

/** Первые 4 образа в ряд для плашки на главной и карточки на «Достижениях» (mobileTwo: на мобайле два). */
export function LookPhotos({ className, sizes, mobileTwo = false }: { className: string; sizes: string; mobileTwo?: boolean }) {
  return (
    <span className={className}>
      {site.collection.looks.slice(0, 4).map((look, i) => (
        <span key={i} className={`relative bg-surface ${mobileTwo && i > 1 ? "max-md:hidden" : ""}`}>
          <Image src={look.image} alt="" fill sizes={sizes} className="content-img object-cover object-top" />
        </span>
      ))}
    </span>
  );
}
