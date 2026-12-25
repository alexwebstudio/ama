import Image from "next/image";
import { site, type GroupId } from "@/content/site";

/** Фото группы на фоне карточки «Для кого» (главная и «Об академии»), снизу затемнение. Карточке нужен класс group-card. */
export function GroupPhoto({ group }: { group: GroupId }) {
  const photo = site.forWhom.photos[group];
  if (!photo) return null;
  return (
    <div className="group-card__photo">
      <div>
        <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 33vw, calc(100vw - 40px)" className="content-img object-cover" />
      </div>
    </div>
  );
}
