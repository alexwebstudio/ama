import { typographDeep } from "@/lib/format";
// Единственный источник контента сайта American Modeling Academy.
// Тексты, цены, группы, фото - только здесь. В компонентах русских строк нет.
// Фото пока из прототипа (public/images/*): реальные фото AMA заказчик пришлёт позже -
// меняются только пути ниже (или файлы с теми же именами + поднять IMG_VERSION).

import { MONTH_PRICE, QUARTER_DISCOUNT, QUARTER_FULL, QUARTER_PRICE, TRIAL_PRICE } from "./prices";

export type NavItem = { label: string; href: string };
export type Stat = { value: string; label: string; text: string };
export type TitledText = { title: string; text: string };

export type ProgramId = "defile" | "photo-video" | "acting";
export type TeacherId = "besmertnova" | "titova" | "kaznacheeva" | "tilaeva" | "sapozhnikova" | "shum" | "gubashev";
export type ServiceId = "consult" | "trial" | "month" | "quarter" | "partner";
export type GroupId = "kids" | "women" | "pro" | "teens" | "adults";
export type ContactMethod = "whatsapp" | "telegram" | "call";
export type PayMode = "full" | "installment";

export type Program = {
  /** он же якорь попапа: /programs#[id] и /#[id] */
  id: ProgramId;
  num: string;
  title: string;
  /** подпись капсом из презентации: «пластика, походка, осанка» */
  caption: string;
  /** описание в попапе на мобайле - 2-3 фразы */
  short: string;
  /** описание в попапе с 768px - 2 абзаца */
  about: [string, string];
  /** «Чему научится» - 4 пункта */
  learn: string[];
  /** «Результат» - 3 пункта (попап с 768px) */
  results: string[];
  /** преподаватели направления */
  teacherIds: TeacherId[];
  image: string;
  imageAlt: string;
  imagePosition: string;
  /** ролик на карточке вместо фото (image - заставка, пока ролик не загружен) */
  video?: string;
  /** галерея в попапе; position - кадр на мобайле (с 768px фото 2:3 видно целиком); video - ролик на всю рамку, src - его заставка */
  gallery: { src: string; alt: string; position?: string; video?: string }[];
};

export type Service = {
  id: ServiceId;
  title: string;
  subtitle: string;
  /** цена к оплате (для «3 месяцев» - при полной оплате) */
  price: number;
  /** цена без скидки (для «3 месяцев» - в рассрочку) */
  fullPrice?: number;
  /** скидка в % при полной оплате */
  discount?: number;
  badge?: string;
  paid: boolean;
  image: string;
  imagePosition?: string;
};

export type Group = {
  id: GroupId;
  title: string;
  ages: string;
  minAge: number;
  maxAge: number;
  /** время занятия по афише академии */
  time: string;
  /** детская группа: в форме поле «Возраст», «Имя ребёнка» и «Телефон родителя» */
  parent: boolean;
  /** // TODO: уточнить дни у заказчика (на афише только время) */
  days?: string;
};

export type Teacher = {
  id: TeacherId;
  name: string;
  role: string;
  /** 2-3 строки достижений из презентации */
  facts: string[];
  image: string;
  imagePosition?: string;
};

export type Show = {
  id: string;
  num: string;
  title: string;
  /** город или страна; нет в материалах - не показывается */
  place?: string;
  /** до трёх фото для карточки; пусто - фото ещё нет (текстовая карточка, без заглушек) */
  images: string[];
  /** фон обложки страницы показа (без лиц) */
  heroImage?: string;
  /** 4-8 фото для галереи показа на /achievements */
  gallery: string[];
  /** своё кадрирование фото в галерее попапа (src → object-position); по умолчанию "50% 25%" */
  galleryPosition?: Record<string, string>;
  /** кадрирование фото мобильной карточки показа (4:3); по умолчанию "50% 20%" */
  cardPosition?: string;
  /** то же для карточки 3:4 с 768px; по умолчанию середина */
  cardPositionWide?: string;
  /** текст в попапе показа на главной */
  about: string;
};
/** Вкладки образа с подробностями, по порядку */
export type LookTab = "material" | "sewing" | "care";
/** Образ коллекции. Вкладка "" - не показывается; price: null - «Цена по запросу»; message: "" - общий текст для WhatsApp.
    logo: true - первый образ с логотипом: без цены, поля вокруг картинки */
export type Look = { image: string; title: string; text: string; price: number | null; message: string; logo?: true } & Record<LookTab, string>;
export type Publication = { title: string; caption: string; image: string };
export type Partner = { name: string; /** картинка карточки (пришлёт заказчик), пока PH - «Здесь будет фото»; name - только для alt */ logo?: string };
export type GalleryItem = { src: string; alt: string };
export type ReachCard = { value: string; label: string };
export type Reason = { title: string; text: string; image: string; alt: string };
export type ContactCard = { id: "address" | "sales" | "director" | "executive" | "instagram" | "email" | "hours"; label: string };
export type PhotoCard = { title: string; text: string; image: string; alt: string; imagePosition?: string };
export type PriceCard = {
  serviceId: ServiceId;
  title: string;
  subtitle: string;
  items: string[];
  dark?: boolean;
  priceNote?: string;
};
export type Review = { text: string; name: string; rating: number };
export type FaqItem = { q: string; a: string };
export type AgeCard = { groupId: GroupId; title: string; ages: string; items: string[] };

/** Версия фото: поднимайте при замене файлов с теми же именами - браузер и Next не покажут старый кэш. */
const IMG_VERSION = "4";
const img = (path: string) => `/images/${path}?v=${IMG_VERSION}`;
/** Заглушка «Здесь будет фото»: всё, для чего нет фото от академии. Список нужных фото - docs/photos.md */
const PH = img("placeholder.jpg");
/** Логотип IQ Collection, фон прозрачный */
const IQ_LOGO = "/brand/iq-collection.svg";
/** Заголовок вкладки (title) всех страниц: «Модельная Академия в Алматы | Главная» */
export const SEO_BRAND = "Модельная Академия в Алматы";
const seoT = (page: string) => `${SEO_BRAND} | ${page}`;
/**
 * Заглушки «Здесь будет фото» показываются на своих местах, пока заказчик не пришлёт фото (что собрать - docs/photos.md).
 * false - слоты без фото скрываются: карточка становится текстовой, сетка перестраивается без дыр.
 */
export const SHOW_PLACEHOLDERS = true;
/** Настоящее фото (не заглушка): для превью в соцсетях (openGraph). */
export const isRealPhoto = (src?: string | null): src is string => !!src && src !== PH;
/** Показывать ли картинку в слоте: настоящее фото или заглушка, если SHOW_PLACEHOLDERS. */
export const hasPhoto = (src?: string | null): src is string => !!src && (SHOW_PLACEHOLDERS || src !== PH);

/**
 * IQ Collection на основном сайте: true - показывать, false - нет.
 * На превью Vercel и локально она видна всегда (lib/collection.ts).
 */
export const COLLECTION_ON = true;
/** Образы IQ Collection без фото на основном сайте: true - показывать с заглушкой, false - только образы с фото. */
export const COLLECTION_PLACEHOLDERS = true;

// цены - из content/prices.ts (тот же файл читает сервер), здесь только для показа

const siteRaw = {
  brand: {
    name: "American Modeling Academy",
    /** лого в шапке и favicon - картинкой (components/ui/Logo) */
    short: "AMA",
    city: "Алматы",
    description:
      "American Modeling Academy, модельная академия в Алматы. Обучаем детей с 4 лет, подростков и взрослых: дефиле, фотопозирование и портфолио, актёрское мастерство, макияж и стиль.",
    url: "https://amodeling.kz",
  },

  ui: {
    signUp: "Записаться",
    signUpTrial: "Записаться",
    menu: "Меню",
    close: "Закрыть",
    toTop: "Наверх",
    skipToContent: "Перейти к содержанию",
    homeLabel: "American Modeling Academy, на главную",
    home: "Главная",
    toHome: "На главную",
    breadcrumbs: "Хлебные крошки",
    mapHint: "Нажмите, чтобы двигать карту",
    openIn2gis: "Маршрут",
    mapTitle: "Карта: как добраться до академии",
    starsLabel: (n: number) => `Оценка ${n} из 5`,
    perMonth: "/ месяц",
    allPrograms: "Все программы",
    allTeam: "Вся команда",
    allAchievements: "Все достижения",
    programsShort: "Программы",
    freeConsult: "Бесплатная консультация",
    installment: "Рассрочка от Kaspi",
    prev: "Предыдущее фото",
    next: "Следующее фото",
    closeGallery: "Закрыть галерею",
    openPhoto: (n: number) => `Открыть фото ${n}`,
    photoOf: (n: number, total: number) => `${n} / ${total}`,
  },

  nav: [
    { label: "Об академии", href: "/about" },
    { label: "Программы", href: "/programs" },
    { label: "Преподаватели", href: "/teachers" },
    { label: "Достижения", href: "/achievements" },
    { label: "Цены", href: "/#prices" },
    { label: "Контакты", href: "/contacts" },
  ] satisfies NavItem[],
  /** первый пункт меню на всех страницах, кроме главной: вернуться на главную */
  navHome: { label: "Главная", href: "/" } satisfies NavItem,

  hero: {
    /** H1 = название академии, как в презентации. Строки: мобайл 3, десктоп 2 (см. Hero.tsx) */
    title: "American Modeling Academy",
    /** строка под названием, шрифт заголовков блоков */
    tagline: "Топ-модельная академия Казахстана",
    text: "Обучаем детей с 4 лет, подростков и взрослых.",
    primary: "Записаться на пробный урок",
    secondary: "Программы",
    /** строка доверия под кнопками */
    facts: [
      { value: "С 4 лет", label: "до 45+" },
      { value: "Топ", label: "преподаватели" },
      { value: "200+ млн", label: "просмотров" },
    ],
    // ч/б коллаж из лиц учеников, 960×1280, снизу уходит в чёрный
    image: img("hero-kids.jpg"),
    imageAlt: "Ученики академии: коллаж из чёрно-белых портретов",
    imagePosition: "50% 30%",
    imagePositionMobile: "55% 30%",
  },

  about: {
    /** слоган с афиши академии */
    title: "Открой в себе модель",
    /** два коротких абзаца на всех экранах */
    paragraphs: [
      "American Modeling Academy, одна из крупнейших модельных академий Казахстана. Учим всех, от малышей с 4 лет до женской группы 45+.",
      "На занятиях ставим дефиле и осанку, учим фотопозированию и собираем портфолио, занимаемся актёрским мастерством, макияжем и стилем.",
    ],
    image: img("ama/group-kids-studio.jpg"),
    imageAlt: "Зал академии: свет и пространство для съёмок",
    imagePosition: "50% 52%",
    /** 4 преимущества сеткой 2×2 (десктоп 4 в ряд), без крупных цифр */
    advantages: [
      { title: "Топовые преподаватели", text: "Топ-модели, Miss Eurasia, Mrs. Eurasia, главный визажист Visa Fashion Week, актёр кино" },
      { title: "Одна из крупнейших", text: "Модельная академия Казахстана по числу учеников" },
      { title: "С 4 лет и до 45+", text: "Группы для малышей, подростков, взрослых и женская группа" },
      { title: "Выход на подиум", text: "Показы в Казахстане и за рубежом" },
    ],
    /**
     * Мобайл (до 768px): вместо фото и преимуществ - 4 карточки-ссылки сеткой 2×2.
     * Картинки: золотые иконки на фоне карточки (сгенерированы, нарезаны из одного набора).
     */
    // 4 фото-карточки и широкая «Команда» (одна общая картинка с 4 преподавателями, собрана по образцу заказчицы)
    tiles: [
      { title: "Fashion Week", text: "Показы за рубежом", href: "/achievements", image: img("ama/tile-fashion-week-2.jpg"), imageAlt: "Юная модель в чёрном образе и тёмных очках на подиуме", imagePosition: "50% 8%" },
      { title: "Программы", text: "Дефиле, фото и видео, актёрское", href: "/programs", image: img("ama/tile-programs-2.jpg"), imageAlt: "Портрет модели в чёрном жакете и золотых серьгах", imagePosition: "50% 6%" },
      { title: "Расписание", text: "Группы по возрасту", href: "/#schedule", image: img("ama/tile-schedule-2.jpg"), imageAlt: "Модели в чёрном стоят в ряд на занятии", imagePosition: "50% 22%" },
      { title: "Цены", text: "Пробное, месяц и 3 месяца", href: "/#prices", image: img("ama/tile-prices-2.jpg"), imageAlt: "Чёрная ткань с золотой вышивкой AMA", imagePosition: "50% 45%" },
    ],
    teamTile: {
      title: "Команда",
      text: "Топ-преподаватели фэшн-индустрии",
      href: "/teachers",
      image: img("ama/team-tile-3.jpg"),
      imageAlt: "Преподаватели академии: Титова Ольга, Тилаева Дильназ, Сапожникова Ангелина, Казначеева Назугум",
    },
    cta: "Подробнее об академии",
  },

  /** «Для кого»: 3 возрастные группы, кнопка открывает форму с выбранной группой */
  forWhom: {
    title: "Для кого",
    cta: "Записаться",
    /** фото на фоне карточек (иллюстрации), общие для главной и «Об академии» */
    photos: {
      kids: { src: img("ama/for-whom-kids-3.jpg"), alt: "Девочка в чёрном платье и мальчик в чёрном костюме" },
      teens: { src: img("ama/for-whom-teens-3.jpg"), alt: "Девушка в чёрном платье и юноша в чёрном костюме" },
      adults: { src: img("ama/for-whom-adults-3.jpg"), alt: "Две женщины разного возраста в чёрном" },
    } as Partial<Record<GroupId, { src: string; alt: string }>>,
    cards: [
      { group: "kids", title: "Малыши 4-9", lines: ["Осанка, походка и уверенность в игровой форме.", "Первые фотосессии и выходы на сцену."] },
      { group: "teens", title: "Подростки 10-17 и PRO", lines: ["Дефиле, фотопозирование и работа с камерой.", "Портфолио и показы. Для продвинутых группа PRO."] },
      { group: "adults", title: "Взрослые 18+ и 45+", lines: ["Подиум, фото, стиль и самопрезентация.", "Отдельная женская группа 45+."] },
    ] satisfies { group: GroupId; title: string; lines: [string, string] }[],
  },

  programsSection: { title: "Программы академии" },
  programs: [
    {
      id: "defile",
      num: "01",
      title: "Дефиле и позинг",
      caption: "Пластика, походка, осанка",
      short: "Ставим походку на каблуках и без, учим держать осанку и чувствовать своё тело. Разбираем развороты, паузы и позы для показов и кастингов. Репетируем на подиуме академии.",
      about: [
        "Дефиле лежит в основе модельного обучения. Ставим походку на каблуках и без, учим держать осанку и чувствовать своё тело.",
        "Разбираем подиумные развороты, паузы и позы для показов и кастингов. Ученики репетируют на подиуме академии и готовятся к отборам на настоящие показы.",
      ],
      learn: [
        "ровная осанка и лёгкая походка",
        "проходы по подиуму, развороты и остановки",
        "базовые позы для показов и кастингов",
        "пластика и работа с одеждой",
      ],
      results: [
        "Ровная осанка в жизни, а не только на подиуме",
        "Уверенный проход под музыку",
        "Готовность к кастингам и отборам на показы",
      ],
      teacherIds: ["titova", "tilaeva", "sapozhnikova"],
      // видео с уроков от заказчика (вырезки по 10 с)
      image: img("ama/video/defile-1.jpg"),
      imageAlt: "Преподаватель и две ученицы на уроке дефиле",
      imagePosition: "50% 38%",
      video: "/video/defile-card.mp4",
      gallery: [
        { src: img("ama/video/defile-1.jpg"), alt: "Преподаватель показывает проход двум ученицам", position: "50% 58%", video: "/video/defile-1.mp4" },
        { src: img("ama/video/defile-2.jpg"), alt: "Ученицы тренируют осанку с палками на линии", position: "50% 50%", video: "/video/defile-2.mp4" },
        { src: img("ama/video/defile-3.jpg"), alt: "Проходы учениц на камеру", position: "50% 15%", video: "/video/defile-3.mp4" },
      ],
    },
    {
      id: "photo-video",
      num: "02",
      title: "Фото и видео",
      caption: "Умение работать с камерой",
      short: "Регулярные съёмки в фотостудии академии. Учимся находить свет, менять позу между кадрами и держаться естественно перед камерой. По итогам курса собирается портфолио.",
      about: [
        "Регулярные съёмки в фотостудии академии. Учимся находить свет, менять позу между кадрами и держаться естественно перед камерой.",
        "Отдельно работаем с видео: короткие ролики, бэкстейдж, подача в кадре. По итогам курса у ученика собирается портфолио.",
      ],
      learn: [
        "позирование в портрете и в полный рост",
        "смена позы между кадрами",
        "работа со светом и ракурсом",
        "взгляд и мимика в камеру",
      ],
      results: [
        "Свобода и естественность перед камерой",
        "Портфолио из съёмок академии",
        "Понимание, как работать с фотографом",
      ],
      teacherIds: ["shum"],
      // карточка - ролик со съёмки; фото с урока фотопозирования (фотограф Тамара Шум): порядок от заказчика
      image: img("ama/video/photo-2.jpg"),
      imageAlt: "Ученица в чёрном костюме позирует на съёмке в студии",
      imagePosition: "50% 32%",
      video: "/video/photo-2-card.mp4",
      gallery: [
        { src: img("ama/video/photo-2.jpg"), alt: "Ученица в чёрном костюме позирует у стула", position: "50% 28%", video: "/video/photo-2.mp4" },
        { src: img("ama/video/photo-1.jpg"), alt: "Съёмка ученицы в белой юбке, за камерой фотограф", position: "50% 45%", video: "/video/photo-1.mp4" },
        { src: img("ama/video/photo-3.jpg"), alt: "Маленькая ученица на съёмке в студии", position: "50% 50%", video: "/video/photo-3.mp4" },
        { src: img("ama/photo-red-fabric.jpg"), alt: "Ученица в красном платье на уроке фотопозирования, за ней летит красная ткань", position: "50% 35%" },
        { src: img("ama/photo-black-gloves.jpg"), alt: "Модель в чёрном платье и кружевных перчатках на стуле", position: "50% 25%" },
        { src: img("ama/photo-boy-stool.jpg"), alt: "Ученик в кожаном плаще и кепке на высоком стуле", position: "50% 35%" },
        { src: img("ama/photo-pink-fabric.jpg"), alt: "Ученица в розовом с летящей розовой тканью", position: "50% 40%" },
        { src: img("ama/photo-girl-tweed.jpg"), alt: "Маленькая ученица в твидовом костюме позирует на полу", position: "50% 45%" },
        { src: img("ama/photo-woman-black.jpg"), alt: "Ученица взрослой группы в чёрном костюме", position: "50% 30%" },
        { src: img("ama/photo-boy-cap.jpg"), alt: "Ученик в кепке, портрет сидя", position: "50% 35%" },
      ],
    },
    {
      id: "acting",
      num: "03",
      title: "Актёрское мастерство",
      caption: "Эмоциональность и подача",
      short: "Занятия в игровой форме: этюды, импровизация, работа с голосом и эмоцией. Они помогают раскрепоститься и держаться живо в кадре и на сцене.",
      about: [
        "Занятия в игровой форме: этюды, импровизация, работа с голосом и эмоцией. Они помогают раскрепоститься и держаться живо в кадре и на сцене.",
        "Актёрские навыки нужны модели в видео, рекламе и на показах, там, где важна не только поза, но и состояние.",
      ],
      learn: [
        "выражать эмоции лицом и телом",
        "импровизация и работа в паре",
        "голос, дикция и подача текста",
        "сценическое движение",
      ],
      results: [
        "Живая эмоция в кадре и на сцене",
        "Чёткая речь и уверенный голос",
        "Выступления без зажима и страха",
      ],
      teacherIds: ["gubashev"],
      // видео с уроков от заказчика (вырезки по 10 с)
      image: img("ama/video/acting-1.jpg"),
      imageAlt: "Этюд на уроке актёрского мастерства: ученицы обнимаются",
      imagePosition: "50% 46%",
      video: "/video/acting-card.mp4",
      gallery: [
        { src: img("ama/video/acting-1.jpg"), alt: "Этюд двух учениц на эмоции", position: "50% 70%", video: "/video/acting-1.mp4" },
        { src: img("ama/video/acting-2.jpg"), alt: "Парное упражнение, рядом преподаватель", position: "50% 50%", video: "/video/acting-2.mp4" },
        { src: img("ama/video/acting-3.jpg"), alt: "Две ученицы играют этюд сидя", position: "50% 10%", video: "/video/acting-3.mp4" },
      ],
    },
  ] satisfies Program[],

  showsSection: { title: "Наши ученики на международных подиумах" },
  shows: [
    // TODO: фото с показов - от заказчика (пока кадры из прототипа)
    {
      id: "dubai", num: "01", title: "Dubai Fashion Factor", place: "Дубай", heroImage: img("ama/show-runway-adult.jpg"), images: [img("ama/show-dff-kid.jpg"), img("ama/show-runway-kid-trench.jpg"), PH],       gallery: [img("ama/show-dff-kid.jpg"), img("ama/show-runway-kid-trench.jpg"), img("ama/vogue-fashion-factor.jpg")],
      about: "Ученики American Modeling Academy на подиуме Dubai Fashion Factor в Дубае.",
    },
    {
      id: "turkiye", num: "02", title: "Türkiye Fashion Week", place: "Стамбул", images: [img("ama/show-runway-adult.jpg")], gallery: [img("ama/show-runway-adult.jpg")],
      about: "Ученики American Modeling Academy на подиуме Türkiye Fashion Week в Стамбуле.",
    },
    {
      id: "kfd", num: "03", title: "Kazakhstan Fashion Day", place: "Алматы",
      images: [img("ama/show-kfd-1.jpg"), img("ama/show-kfd-3.jpg"), img("ama/show-kfd-2.jpg")],
      gallery: [1, 2, 3, 4, 5, 6].map((n) => img(`ama/show-kfd-${n}.jpg`)),
      cardPosition: "50% 65%",
      // вертикальные кадры: модель в нижней половине, сверху потолок с прожекторами - кадрируем по модели
      galleryPosition: Object.fromEntries(([[1, "50% 85%"], [2, "50% 80%"], [3, "50% 78%"], [4, "50% 78%"], [5, "50% 100%"], [6, "50% 100%"]] as const).map(([n, p]) => [img(`ama/show-kfd-${n}.jpg`), p])),
      about: "Ученики American Modeling Academy на подиуме Kazakhstan Fashion Day в Алматы.",
    },
    {
      id: "paris", num: "04", title: "Paris Fashion Week", place: "Франция", images: [img("ama/show-paris-2.jpg")],
      gallery: ["show-paris-2", "show-paris-runway", "show-paris-3", "show-paris-4", "show-paris-5"].map((f) => img(`ama/${f}.jpg`)),
      about: "Ученики American Modeling Academy на показе в Париже.",
    },
    {
      id: "milan", num: "05", title: "Milan Fashion Week", place: "Италия", images: [img("ama/show-milan-2.jpg")],
      gallery: [2, 1, 3].map((n) => img(`ama/show-milan-${n}.jpg`)),
      // головы у верхнего края кадра - держим верх
      cardPosition: "50% 0%",
      cardPositionWide: "50% 0%",
      galleryPosition: Object.fromEntries([1, 2, 3].map((n) => [img(`ama/show-milan-${n}.jpg`), "50% 0%"])),
      about: "Ученики American Modeling Academy на показе в Милане.",
    },
    {
      // TODO: город уточнить у заказчика (в материалах его нет)
      id: "eurasian", num: "06", title: "Eurasian Fashion Week",
      images: [img("ama/show-efw-1.jpg"), img("ama/show-efw-2.jpg")],
      gallery: [1, 2, 3, 4].map((n) => img(`ama/show-efw-${n}.jpg`)),
      cardPosition: "50% 33%",
      about: "Ученики American Modeling Academy на подиуме Eurasian Fashion Week.",
    },
  ] satisfies Show[],

  teachersSection: { title: "Команда профессионалов", teamTitle: "Преподаватели" },
  founder: {
    id: "besmertnova",
    label: "Основатель и руководитель",
    name: "Бессмертнова Айнур Кажигалиевна",
    /** для карточек преподавателей направления */
    shortName: "Бессмертнова Айнур",
    roles: [
      "Основатель и руководитель American Modeling Academy",
      "Дизайнер и креативный директор бренда IQ Collection by Besmertnova",
      "Продюсер международных fashion-показов за рубежом",
    ],
    text: "Айнур строит обучение так, как устроена настоящая fashion-индустрия: подиум, камера, работа с брендами. Ей важно, чтобы ученик не только красиво двигался, но и чувствовал внутреннюю опору. Многие ученики академии выходят на международные показы, которые она продюсирует.",
    motto: "Личность, стоящая за успехом",
    image: img("ama/founder-ainur.jpg"),
    imageAlt: "Айнур Бессмертнова, основатель академии",
    imagePosition: "50% 22%",
  },
  teachers: [
    {
      id: "titova",
      name: "Титова Ольга",
      role: "Преподаватель дефиле",
      facts: ["Топ-модель Казахстана, опыт 20 лет", "Mrs. Eurasia 2026 (Афины, Греция)", "Международная модель, постановщик fashion-показов"],
      image: img("ama/team-titova.jpg"),
      imagePosition: "50% 20%",
    },
    {
      id: "kaznacheeva",
      name: "Казначеева Назугум",
      role: "Fashion makeup artist",
      facts: ["Главный визажист Visa Fashion Week Алматы", "Макияж для показов и fashion-съёмок"],
      image: img("ama/team-kaznacheeva.jpg"),
      imagePosition: "50% 25%",
    },
    {
      id: "tilaeva",
      name: "Тилаева Дильназ",
      role: "Преподаватель дефиле",
      facts: ["Miss Kazakhstan 2026", "Miss Universe Kazakhstan 2027", "Miss Earth runner-up 2023", "Miss Earth Kazakhstan 2022", "1st vice Miss Almaty 2022"],
      image: img("ama/team-tilaeva.jpg"),
      imagePosition: "50% 18%",
    },
    {
      id: "sapozhnikova",
      name: "Сапожникова Ангелина",
      role: "Преподаватель дефиле",
      facts: ["Ведущая модель Алматы", "Сотрудничество с Dior, Louis Vuitton, MRZ", "Международный опыт работы"],
      image: img("ama/team-demina.jpg"),
      imagePosition: "50% 0%",
    },
    {
      id: "shum",
      name: "Шум Тамара",
      role: "Преподаватель фотопозирования",
      facts: ["Профессиональный фотограф, 6 лет опыта", "Обучение моделей"],
      image: img("ama/team-shum.jpg"),
      imagePosition: "50% 35%",
    },
    {
      id: "gubashev",
      name: "Еркен Губашев",
      role: "Преподаватель актёрского мастерства",
      facts: ["Более 40 работ в кино и сериалах", "Актёр театра «Артишок», сценарист и продюсер"],
      image: img("ama/team-gubashev.jpg"),
      imagePosition: "50% 10%",
    },
  ] satisfies Teacher[],

  whySection: {
    title: "Почему выбирают нас",
    reasons: [
      {
        title: "Одна из крупнейших",
        text: "Одна из крупнейших модельных академий Казахстана по числу учеников. Свои залы и фотостудия в ТД «ЦУМ» в центре Алматы.",
        image: PH,
        alt: "Студийный свет в зале академии",
      },
      {
        title: "Выход на подиум",
        text: "Десятки показов в Казахстане и за рубежом: Dubai Fashion Factor, Türkiye Fashion Week, Kazakhstan Fashion Day. Ученики попадают в fashion-журналы.",
        image: PH,
        alt: "Ученица академии на съёмке",
      },
      {
        title: "Топовые преподаватели",
        text: "Топ-модели, Miss Eurasia, Mrs. Eurasia, главный визажист Visa Fashion Week, актёр кино и театра.",
        image: PH,
        alt: "Фотограф и модель на съёмке",
      },
      {
        title: "С 4 лет и до 45+",
        text: "Группы для малышей, подростков, взрослых и женская группа. Программа растёт вместе с учеником: от осанки и походки до работы с брендами.",
        image: PH,
        alt: "Зал с панорамными окнами",
      },
      {
        title: "PR и медиа-поддержка",
        text: "Более 200 млн просмотров в соцсетях академии. Помогаем ученикам с портфолио, съёмками и продвижением.",
        image: PH,
        alt: "Кадр со съёмки академии",
      },
    ] satisfies Reason[],
    benefitsTitle: "Ваш ребёнок получает",
    // слайд 5 презентации; на главной показываем первые 4 пункта
    benefits: [
      "Уверенность в себе и свободу самовыражения",
      "Красивую и здоровую осанку, уверенную подачу себя",
      "Опыт фото- и видеосъёмок: ребёнок привыкает к камере и уверенно держится в кадре",
      "Навыки публичных выступлений: уверенная речь, сцена без страха",
      "Навыки общения и умение говорить без страха",
      "Самостоятельное и гибкое мышление",
      "Мотивацию к развитию и внутреннюю дисциплину",
      "Здоровую самооценку и веру в свои силы",
    ],
  },

  pricesSection: { title: "Стоимость обучения" },
  prices: [
    {
      serviceId: "trial",
      title: "Пробное занятие",
      subtitle: "Познакомьтесь с академией",
      items: ["одно занятие в группе по возрасту", "знакомство с преподавателем", "рекомендации по программе"],
      dark: true,
    },
    {
      serviceId: "month",
      title: "1 месяц",
      subtitle: "Абонемент на обучение",
      items: [
        "все направления программы",
        "занятия в группе по возрасту",
        "фото- и видеосъёмки",
        "участие в отборах на показы",
      ],
      priceNote: "/ месяц",
    },
    {
      serviceId: "quarter",
      title: "3 месяца",
      subtitle: "При полной оплате",
      items: [
        "всё из абонемента на месяц",
        `экономия ${formatNum(QUARTER_FULL - QUARTER_PRICE)} ₸ при полной оплате`,
        "можно в рассрочку Kaspi",
      ],
    },
  ] satisfies PriceCard[],

  services: [
    {
      id: "consult",
      title: "Бесплатная консультация",
      subtitle: "Ответим на вопросы и подберём группу",
      price: 0,
      badge: "Бесплатно",
      paid: false,
      image: PH,
      imagePosition: "50% 52%",
    },
    {
      id: "trial",
      title: "Пробное занятие",
      subtitle: "Одно занятие в группе",
      price: TRIAL_PRICE,
      paid: true,
      image: PH,
      imagePosition: "50% 30%",
    },
    {
      id: "month",
      title: "1 месяц",
      subtitle: "Абонемент",
      price: MONTH_PRICE,
      paid: true,
      image: PH,
      imagePosition: "50% 35%",
    },
    {
      id: "quarter",
      title: "3 месяца",
      subtitle: `Абонемент, −${QUARTER_DISCOUNT}% при полной оплате`,
      price: QUARTER_PRICE,
      fullPrice: QUARTER_FULL,
      discount: QUARTER_DISCOUNT,
      badge: `Выгодно −${QUARTER_DISCOUNT}%`,
      paid: true,
      image: PH,
      imagePosition: "50% 30%",
    },
    {
      id: "partner",
      title: "Сотрудничество",
      subtitle: "Показы, съёмки и совместные проекты",
      price: 0,
      paid: false,
      image: PH,
      imagePosition: "50% 45%",
    },
  ] satisfies Service[],

  /** расписание групп по афише академии (docs/refs-7/client/01-raspisanie-grupp.jpg) */
  groups: [
    { id: "kids", time: "10:30", title: "Малыши", ages: "4-9 лет", minAge: 4, maxAge: 9, parent: true, days: "// TODO: уточнить дни у заказчика" },
    { id: "women", time: "11:30", title: "Женская группа", ages: "45+", minAge: 45, maxAge: 99, parent: false, days: "// TODO: уточнить дни у заказчика" },
    { id: "pro", time: "12:30", title: "PRO / Advanced", ages: "подростки, продвинутый уровень", minAge: 10, maxAge: 17, parent: true, days: "// TODO: уточнить дни у заказчика" },
    { id: "teens", time: "13:30", title: "Подростки", ages: "10-17 лет", minAge: 10, maxAge: 17, parent: true, days: "// TODO: уточнить дни у заказчика" },
    { id: "adults", time: "14:30", title: "Взрослые модели", ages: "18+", minAge: 18, maxAge: 99, parent: false, days: "// TODO: уточнить дни у заказчика" },
  ] satisfies Group[],

  /** блок «Расписание групп» (главная после «Для кого», /programs перед ценами) */
  schedule: {
    title: "Расписание групп",
    /** направления с афиши */
    directions: [
      { id: "defile", label: "Дефиле" },
      { id: "photo", label: "Фотопозирование и портфолио" },
      { id: "acting", label: "Актёрское мастерство" },
      { id: "style", label: "Макияж и стиль" },
    ],
    cta: "Записаться",
    cardLabel: (time: string, title: string) => `Записаться: ${time}, ${title}`,
  },

  reviewsSection: { title: "Отзывы" },
  // Реальные отзывы учеников и родителей (сокращены без изменения смысла).
  reviews: [
    {
      name: "Родитель ученицы",
      rating: 5,
      text: "Школа оставляет исключительно положительные впечатления. Высокий уровень преподавания и уважительное отношение к ученикам. Дочь занимается с удовольствием.",
    },
    {
      name: "Родитель ученицы",
      rating: 5,
      text: "Красивая и современная школа, удобная локация, своя парковка, светлый зал и уютная зона ожидания. Дочь любит дефиле, фотопозирование и урок макияжа.",
    },
    {
      name: "Мама двоих учеников",
      rating: 5,
      text: "Дети ходят третий месяц и не пропустили ни одного занятия. Учатся держать осанку, уверенно ходить, позировать. Актёрское мастерство в игровой форме.",
    },
    {
      name: "Мама Айданы",
      rating: 5,
      text: "Атмосфера лёгкая, всё красиво и профессионально. На дефиле учат ходить ровно и уверенно. Преподаватели добрые и всё спокойно объясняют.",
    },
    { name: "Ученица", rating: 5, text: "Мне очень нравится моя академия, хожу уже 2 месяца. Классные учителя, всё на высшем уровне." },
    { name: "Родитель", rating: 5, text: "Уютное место, ходим первый месяц, ребёнку нравится. Спасибо учителям за их труд." },
    { name: "Ученица", rating: 4, text: "Занятие понравилось, отличный преподаватель Дильназ." },
    { name: "Посетитель", rating: 5, text: "Очень хорошее отношение к людям, приветливые." },
    { name: "Родитель", rating: 5, text: "Каждые выходные новые темы и приглашённые педагоги. Всем родителям советую." },
  ] satisfies Review[],

  faqSection: { title: "Частые вопросы" },
  faq: [
    { q: "С какого возраста можно заниматься?", a: "С 4 лет. Группы: малыши 4-9, подростки 10-17 и PRO, взрослые 18+, женская группа 45+." },
    { q: "Нужен ли опыт или модельная внешность?", a: "Нет. Мы учим с нуля, а главное на старте: желание." },
    {
      q: "Как проходят занятия?",
      a: "В группах по возрасту, в залах академии в ТД «ЦУМ». Время каждой группы есть в расписании на сайте, дни занятий подскажем при записи.",
    },
    {
      q: "Можно ли сначала прийти на пробное?",
      a: "Да, запишитесь на пробное занятие на сайте и оплатите онлайн через Kaspi.",
    },
    { q: "Есть ли рассрочка?", a: "Да, через Kaspi. При полной оплате за 3 месяца скидка 10 %." },
    {
      q: "Помогаете ли попасть на показы?",
      a: "Да, ученики выходят на показы в Казахстане и за рубежом, мы сопровождаем их на всех этапах.",
    },
  ] satisfies FaqItem[],

  contacts: {
    title: "Контакты",
    text: "Запишитесь на пробное занятие онлайн или позвоните, поможем выбрать группу.",
    cards: [
      { id: "address", label: "Адрес" },
      { id: "sales", label: "Отдел продаж" },
      { id: "director", label: "Руководитель" },
      { id: "executive", label: "Исполнительный директор" },
      { id: "hours", label: "Часы работы" },
    ] satisfies ContactCard[],
    call: "Позвонить",
    directorName: "Айнур Бессмертнова",
    route: "Маршрут",
    /** кнопка под контактами на главной */
    all: "Все контакты",
    address: "Алматы, ТД «ЦУМ», пр. Абылай хана, 62, 6 этаж",
    streetAddress: "пр. Абылай хана, 62, ТД «ЦУМ», 6 этаж",
    hours: { days: "Суббота и воскресенье", time: "с 10:30 до 14:30" },
    phones: [
      { label: "Отдел продаж", value: "+7 708 962 76 16", href: "tel:+77089627616" },
      { label: "Руководитель", value: "+7 777 122 28 49", href: "tel:+77771222849" },
    ],
    /** исполнительный директор: карточка в «Контактах» и номер в подвале. Заявки и WhatsApp на этот номер не идут */
    executive: { label: "Исполнительный директор", text: "По всем вопросам", value: "+7 705 205 64 44", href: "tel:+77052056444" },
    /** основной телефон - для JSON-LD и мобильного меню */
    phone: "+7 708 962 76 16",
    phoneHref: "tel:+77089627616",
    whatsapp: { label: "WhatsApp", url: "https://wa.me/77089627616" },
    /** WhatsApp руководителя (Айнур Бессмертнова) */
    whatsappDirector: "https://wa.me/77771222849",
    instagram: { label: "@american_modeling_academy_kz", name: "Instagram", url: "https://www.instagram.com/american_modeling_academy_kz/" },
    email: "american.modeling.academy.kz@gmail.com",
    gis2Url: "https://2gis.kz/almaty/geo/76.94142%2C43.26218",
    // ТД «ЦУМ», Алматы - точка из OpenStreetMap (пр. Абылай хана, 62)
    coords: { lat: 43.26218, lng: 76.94142 },
    mapZoom: 17,
  },

  /** блок записи на странице (главная перед подвалом, /contacts под картой): слева текст, справа та же пошаговая форма */
  bookingSection: {
    title: "Запишитесь на пробное",
    text: "Подберём группу по возрасту и перезвоним в течение 15 минут.",
    whatsapp: "Написать в WhatsApp",
    instagram: "Instagram",
  },

  /** кнопки-пилюли Instagram / WhatsApp / Почта (подвал, контакты, меню, у формы, страница оплаты) */
  social: {
    label: "Мы на связи",
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    email: "Почта",
  },

  /* ───────── Внутренние страницы ───────── */

  pages: {
    about: {
      title: "Об академии",
      seoTitle: seoT("Об академии"),
      seoDescription:
        "American Modeling Academy, одна из крупнейших модельных академий Казахстана. Основатель Айнур Бессмертнова. Группы с 4 лет до 45+.",
      image: img("ama/hall-studio-4.jpg"),
      imageAlt: "Фотостудия академии со светом",
      imagePosition: "50% 50%",
    },
    programs: {
      title: "Программы обучения",
      seoTitle: seoT("Программы"),
      seoDescription:
        "Программы модельной академии в Алматы: дефиле и позинг, фото и видео, актёрское мастерство. Группы с 4 лет до 45+, стоимость и запись на пробное занятие.",
      image: img("ama/hero-programs.jpg"),
      imageAlt: "Ученики академии позируют группой",
      imagePosition: "82% 40%",
      imageMobile: { image: img("ama/hero-programs-mobile.jpg"), maxWidth: 767, position: "50% 0%" },
    },
    teachers: {
      title: "Команда профессионалов",
      seoTitle: seoT("Преподаватели"),
      seoDescription:
        "Преподаватели академии: топ-модели, Miss Eurasia, Mrs. Eurasia, главный визажист Visa Fashion Week, фотограф и актёр кино.",
      image: img("ama/hero-teachers.jpg"),
      imageAlt: "Преподаватели академии: Титова Ольга, Тилаева Дильназ, Сапожникова Ангелина, Казначеева Назугум",
      imagePosition: "100% 0%",
      imageMobile: { image: img("ama/hero-teachers-mobile.jpg"), maxWidth: 1023, position: "50% 0%" },
    },
    achievements: {
      title: "Достижения и показы",
      seoTitle: seoT("Достижения"),
      seoDescription:
        "Ученики академии на Dubai Fashion Factor, Türkiye Fashion Week, Kazakhstan Fashion Day, на показах в Париже и Милане. Публикации и фотогалерея.",
      // Eurasian Fashion Week, кадр из папки заказчицы, которого нет ниже на странице
      image: img("ama/hero-achievements.jpg"),
      imageAlt: "Модель в красном тренче на подиуме Eurasian Fashion Week",
      imagePosition: "50% 9%",
      imagePositionMobile: "50% 0%",
    },
    contacts: {
      title: "Контакты",
      seoTitle: seoT("Контакты"),
      seoDescription:
        "Адрес: Алматы, ТД «ЦУМ», пр. Абылай хана, 62, 6 этаж. Телефоны, Instagram, карта и форма обратной связи.",
      image: img("ama/hall-windows-1.jpg"),
      imageAlt: "Зал академии с панорамными окнами",
      imagePosition: "50% 55%",
    },
  },

  aboutPage: {
    historyTitle: "История и опыт",
    history: [
      "American Modeling Academy готовит моделей и помогает детям с 4 лет, подросткам и взрослым поверить в себя. Сегодня это одна из крупнейших модельных академий Казахстана по числу учеников.",
      "Основатель академии Айнур Бессмертнова: дизайнер и креативный директор бренда IQ Collection by Besmertnova, продюсер международных fashion-показов.",
      "Наши ученики выходят на подиумы Dubai Fashion Factor, Türkiye Fashion Week, Kazakhstan Fashion Day и попадают в fashion-журналы.",
    ],
    /** мобайл: короткие абзацы без повторов (основатель, показы, залы и адрес есть в блоках ниже) */
    historyShort: [
      "Одна из крупнейших модельных академий Казахстана по числу учеников. Учим всех, от малышей с 4 лет до женской группы 45+.",
      "Ставим дефиле и осанку, учим фотопозированию и собираем портфолио, занимаемся актёрским мастерством, макияжем и стилем.",
      "Ведут топ-модели, Miss Eurasia и Mrs. Eurasia, главный визажист Visa Fashion Week и актёр кино.",
      "Результат видно уже через несколько месяцев: ровная осанка, уверенная походка и спокойствие перед камерой.",
    ],
    /** мобайл: текст об основателе на /about, двумя короткими абзацами */
    founderShort: [
      "Айнур строит обучение так, как устроена настоящая fashion-индустрия: подиум, камера, работа с брендами.",
      "Ей важно, чтобы ученик не только красиво двигался, но и чувствовал внутреннюю опору.",
    ],
    historyImage: img("ama/hall-studio-2.jpg"),
    historyImageAlt: "Фотостудия академии: свет и циклорама",
    forWhomTitle: "Для кого",
    forWhom: [
      {
        groupId: "kids",
        title: "Дети",
        ages: "4-9 лет",
        items: ["уверенность и свобода самовыражения", "красивая осанка и пластика", "первый опыт съёмок и выступлений"],
      },
      {
        groupId: "teens",
        title: "Подростки",
        ages: "10-17 лет и PRO",
        items: ["здоровая самооценка и вера в себя", "публичные выступления без страха", "портфолио и отборы на показы"],
      },
      {
        groupId: "adults",
        title: "Взрослые",
        ages: "18+ и женская 45+",
        items: ["уверенная походка и осанка", "работа с камерой и личный бренд", "выход на подиум и fashion-проекты"],
      },
    ] satisfies AgeCard[],
    spaceTitle: "Пространство",
    space: [
      {
        title: "В самом сердце Алматы",
        text: "ТД «ЦУМ», Арбат.",
        image: img("ama/hall-windows-2.jpg"),
        alt: "Зал академии с видом на город",
        imagePosition: "50% 50%",
      },
      {
        title: "Профессионально оборудованное пространство",
        text: "Просторные залы для занятий и съёмок.",
        image: img("ama/hall-studio-1.jpg"),
        alt: "Студийный свет и софтбоксы",
      },
      {
        title: "Панорамные окна",
        text: "Естественный свет весь день.",
        image: img("ama/hall-windows-1.jpg"),
        alt: "Зал с панорамными окнами",
      },
      {
        title: "Всё для развития моделей",
        text: "Обучение, практика и съёмки в одном месте.",
        image: img("ama/hall-studio-3.jpg"),
        alt: "Фотограф снимает модель в студии",
      },
    ] satisfies PhotoCard[],
    partnersTitle: "Партнёры",
    // картинки партнёров: круглые аватарки из Instagram (public/images/partners/)
    partners: [
      { name: "Kazakhstan Fashion Day", logo: img("partners/kazakhstan-fashion-day.png") },
      // иконка от заказчика (без названия партнёра); name - только для alt
      { name: "Партнёры академии", logo: img("partners/community.png") },
      { name: "Fashion Factor", logo: img("partners/fashion-factor.png") },
      { name: "Emirates Fashion Week", logo: img("partners/emirates-fashion-week.png") },
      { name: "Türkiye Fashion Week", logo: img("partners/turkiye-fashion-week.png") },
      { name: "Kids Corp", logo: img("partners/kids-corp.png") },
      { name: "Andres Model Agency", logo: img("partners/andres-model-agency.png") },
      { name: "Monro Models", logo: img("partners/monro-models.png") },
      { name: "Cambridge Academy", logo: img("partners/cambridge-academy.png") },
      { name: "Infinity Fashion Week", logo: img("partners/infinity-fashion-week.png") },
      { name: "Tamos Education", logo: img("partners/tamos-education.png") },
      { name: "KFW", logo: img("partners/kfw.png") },
      { name: "Queen Almaty", logo: img("partners/queen-almaty.png") },
      { name: "Almaty Fashion Air", logo: img("partners/almaty-fashion-air.png") },
      { name: "Fashion Week Bozjyra", logo: img("partners/fashion-week-bozjyra.png") },
      { name: "Miss Qazaqstan", logo: img("partners/miss-qazaqstan.png") },
      { name: "Ticketon", logo: img("partners/ticketon.png") },
      { name: "Yaya Children", logo: img("partners/yaya-children.png") },
      { name: "Eurasian Fashion Week", logo: img("partners/eurasian-fashion-week.png") },
      { name: "New Generation School", logo: img("partners/new-generation-school.png") },
      // TODO: 18-й партнёр - уточнить у заказчика (в списке из презентации 17 названий)
    ] as Partner[],
  },

  /** карточки программ и попап программы */
  programsPage: {
    more: "Подробнее",
    learnTitle: "Чему научится",
    resultTitle: "Результат",
    forWhomTitle: "Для кого",
    /** плашки под названием программы, по возрасту */
    groupChips: ["Малыши 4-9", "Подростки 10-17", "PRO", "Взрослые 18+", "Женская 45+"],
    teacherTitle: "Кто ведёт",
    /** с 768px, под ценой абонемента */
    trialPrice: (price: string) => `Пробное занятие: ${price}`,
    gallery: (title: string) => `Фото программы «${title}»`,
    openPhoto: (n: number, total: number) => `Фото ${n} из ${total}`,
    openVideo: (n: number, total: number) => `Видео ${n} из ${total}`,
  },

  teachersPage: {},

  /** страница одного показа: /achievements/[id] */
  /** попап показа на главной (дизайн как у попапа программы) */
  showPopup: {
    // TODO: тексты о показах от заказчика
    text: "Подготовка к показу и выход на подиум - часть обучения в академии.",
    otherTitle: "Другие показы",
    gallery: (title: string) => `Фото с показа «${title}»`,
    trialLabel: "пробное занятие",
  },

  /**
   * IQ Collection: пункт мобильного меню, всплывающая плашка, блок и попап на «Достижениях». Показывать или нет - COLLECTION_ON выше.
   * Новый образ: фото положить в public/images/ama (в списке - image: img("ama/look-1.jpg")) и добавить запись в looks, код не трогать.
   * Порядок в списке = порядок в попапе. Первым стоит логотип, с него попап всегда открывается.
   * Образы без фото видны только на превью и локально.
   */
  collection: {
    /** якорь попапа: /achievements#collection */
    id: "collection",
    title: "IQ Collection",
    caption: "Коллекция одежды академии",
    logo: IQ_LOGO,
    /** добавляется к описанию логотипа, когда есть что листать */
    hint: "Листайте, чтобы посмотреть образы",
    href: "/achievements#collection",
    /** номер WhatsApp всех кнопок коллекции, только цифры (сейчас руководитель, Айнур) */
    whatsapp: "77771222849",
    /** общий текст, если у образа не заполнен свой (message) */
    message: (title: string) => `Здравствуйте! Понравился образ "${title}" из вашей коллекции. Хочу рассмотреть его, подскажите подробнее`,
    cta: "Написать в WhatsApp",
    noPrice: "Цена по запросу",
    thumbsLabel: "Все образы",
    prev: "Предыдущий образ",
    next: "Следующий образ",
    tabs: { material: "Материал", sewing: "Пошив и размеры", care: "Уход" } as Record<LookTab, string>,
    /** всплывающая плашка: один раз за визит */
    toast: {
      /** через сколько секунд после захода на сайт */
      delaySeconds: 15,
      title: "IQ Collection",
      text: "Хотите посмотреть образы академии?",
      cta: "Смотреть коллекцию",
    },
    looks: [
      {
        image: IQ_LOGO, title: "IQ Collection", text: "Коллекция одежды American Modeling Academy", logo: true,
        material: "", sewing: "", care: "",
        price: null, message: "Здравствуйте! Хочу узнать подробнее про IQ Collection",
      },
      {
        image: PH, title: "Образ 1", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 2", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 3", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 4", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 5", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 6", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 7", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 8", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 9", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
      {
        image: PH, title: "Образ 10", text: "Описание образа",
        material: "Текст добавим позже", sewing: "Текст добавим позже", care: "Текст добавим позже",
        price: null, message: "",
      },
    ] as Look[],
  },
  achievementsPage: {
    showsTitle: "Показы",
    publicationsTitle: "Публикации",
    publications: [
      { title: "Vogue Brasil × Fashion Factor", caption: "Обложка, октябрь 2024", image: img("ama/vogue-fashion-factor.jpg") },
      { title: "ELLE", caption: "Показ IQ Collection by Besmertnova", image: img("ama/elle-iq-besmertnova.jpg") },
      { title: "ELLE", caption: "Показ IQ Collection by Besmertnova", image: img("ama/elle-iq-besmertnova-2.jpg") },
      { title: "Getty Images", caption: "Показ By Besmertnova Collection", image: img("ama/getty-besmertnova-collection.jpg") },
    ] satisfies Publication[],
    reachTitle: "Охваты",
    // TODO: скриншоты статистики Instagram/TikTok - от заказчика (пока кадры из прототипа)
    reach: [
      { value: "Более 200 млн", label: "просмотров в соцсетях академии" },
    ] satisfies ReachCard[],
    reachNote: "Instagram и TikTok академии",
    // скриншоты статистики (как до итерации 6): мобайл - первый большой, два маленьких; десктоп - 3 в ряд
    reachImages: [
      { src: img("ama/reach-videos.jpg"), alt: "Статистика просмотров роликов академии", position: "50% 50%" },
      { src: img("ama/reach-views.jpg"), alt: "Статистика просмотров Instagram академии", position: "50% 0%" },
      { src: img("ama/reach-interactions.jpg"), alt: "Статистика взаимодействий Instagram академии", position: "50% 0%" },
    ],
    galleryTitle: "Фотогалерея",
    gallery: [
      // фото с уроков фотопозирования (фотограф Юлия Mettyeva), по 2 из 5 галерей; соседние - разные ученицы
      { src: img("ama/gallery-posing-01.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-03.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-05.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-07.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-09.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-02.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-04.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-06.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-08.jpg"), alt: "Ученица академии на фотосессии" },
      { src: img("ama/gallery-posing-10.jpg"), alt: "Ученица академии на фотосессии" },
    ] satisfies GalleryItem[],
  },

  cta: {
    title: "Запишитесь на пробное занятие",
    text: "Познакомьтесь с академией, преподавателем и группой по возрасту. Оплата онлайн через Kaspi.",
    button: "Записаться",
  },

  notFound: {
    code: "404",
    title: "Этот подиум ещё не построен",
    text: "Похоже, страница ушла с показа раньше времени. Вернитесь на главную, там всё самое интересное.",
    home: "На главную",
    signUp: "Записаться",
    seoTitle: seoT("Страница не найдена"),
  },

  /* ───────── Форма записи ───────── */
  booking: {
    title: "Запись в академию",
    close: "Закрыть",
    confirmClose: "Закрыть запись? Введённые данные не сохранятся.",
    /** подписи чипов «Что вас интересует?» */
    serviceLabels: {
      consult: "Бесплатная консультация",
      trial: "Пробное занятие",
      month: "Абонемент на месяц",
      quarter: "Абонемент на 3 месяца",
      partner: "Сотрудничество",
    } satisfies Record<ServiceId, string>,
    /** подписи чипов группы */
    /** подписи чипов группы: время и название */
    groupLabel: (g: { time: string; title: string }) => `${g.time} · ${g.title}`,
    form: {
      /** строка над формой, если её открыли из попапа программы */
      program: "Программа",
      service: "Что вас интересует?",
      group: "Группа",
      name: "Ваше имя",
      phone: "Телефон",
      /** детские группы: имя и возраст в одной строке, телефон - родителя */
      childName: "Имя ребёнка",
      childAge: "Возраст",
      parentPhone: "Телефон родителя",
      /** подсказка при возрасте не по группе: «Для 14 лет подойдёт подростковая группа» */
      ageHint: (age: number, years: string, group: string) => `Для ${age} ${years} подойдёт ${group}`,
      ageTooYoung: (min: number) => `Принимаем детей с ${min}+ лет`,
      ageChoose: "Выбрать",
      yearOne: "года",
      yearMany: "лет",
      /** группа в подсказке (именительный падеж, строчными) */
      groupInHint: { kids: "группа малышей", women: "женская группа", pro: "группа PRO", teens: "подростковая группа", adults: "взрослая группа" } satisfies Record<GroupId, string>,
      payMode: "Способ оплаты",
      payFull: "Сразу",
      payInstallment: "Рассрочка Kaspi",
      phonePlaceholder: "+7 (___) ___-__-__",
      submitLead: "Отправить заявку",
      submitPay: (amount: string) => `Перейти к оплате · ${amount}`,
      /** оплата по ссылке Kaspi (PAYMENTS_MODE=kaspi_link): сумму человек вводит сам в Kaspi */
      kaspi: {
        total: "К оплате",
        hint: (amount: string) => `Нажмите кнопку, откроется Kaspi. Введите там сумму ${amount}`,
        button: "Оплатить в Kaspi",
        /** после нажатия: заявка у менеджера, Kaspi открыт в новой вкладке */
        doneTitle: "Заявка у менеджера",
        doneText: (amount: string) => `Оплатите ${amount} в Kaspi. Если приложение не открылось, нажмите кнопку ещё раз.`,
      },
      sending: "Отправляем…",
      redirecting: "Переходим к оплате…",
      agreePrefix: "Нажимая кнопку, вы соглашаетесь с ",
      agreeLink: "политикой конфиденциальности",
      errors: {
        group: "Выберите группу",
        childAge: "Укажите возраст ребёнка числом",
        name: "Введите имя, не меньше 2 символов",
        phone: "Введите номер полностью",
        /** 11 цифр, но не мобильный Казахстана */
        phoneKz: "Нужен номер Казахстана: +7 7XX XXX XX XX",
      },
      sendError: "Не удалось отправить. Попробуйте ещё раз или позвоните нам.",
      rateLimited: "Слишком много заявок подряд. Попробуйте через 10 минут или позвоните нам.",
    },
    done: {
      title: "Спасибо!",
      text: "Заявка принята, свяжемся в рабочее время",
      close: "Закрыть",
      again: "Новая заявка",
    },
  },

  /* ───────── Оплата ───────── */
  /** оплата: симулятор /pay/mock, страница результата /pay/result, сообщения в Telegram */
  payment: {
    result: {
      seoTitle: seoT("Статус оплаты"),
      order: (id: string) => `Заказ #${id}`,
      pending: {
        title: "Ожидаем подтверждение оплаты",
        text: "Обычно это занимает несколько секунд. Страница обновится сама.",
        late: "Если вы оплатили, мы уже получили заявку и перезвоним.",
      },
      paid: {
        title: "Оплата прошла",
        text: "Мы свяжемся, чтобы подтвердить группу и время.",
        button: "На главную",
      },
      failed: {
        title: "Оплата не прошла",
        text: "Деньги не списаны. Попробуйте ещё раз или напишите нам, поможем записаться.",
        retry: "Попробовать снова",
        home: "На главную",
      },
      expired: {
        title: "Оплата не прошла",
        text: "Время на оплату заказа истекло. Оформите запись ещё раз, это займёт минуту.",
      },
    },
    mock: {
      title: "Тестовая оплата",
      text: "Режим проверки: настоящие деньги не списываются. После подключения Kaspi здесь будет страница Kaspi.",
      order: "Заказ",
      service: "Услуга",
      group: "Группа",
      amount: "Сумма",
      pay: "Оплатить успешно",
      decline: "Отклонить платёж",
      sending: "Отправляем…",
      error: "Не получилось отправить ответ. Попробуйте ещё раз.",
      closed: "Заказ уже обработан.",
      toResult: "К статусу заказа",
    },
    payVariant: { full: "сразу", installment: "рассрочка Kaspi" },
    /** сообщения в Telegram: только текст, без разметки */
    tg: {
      consult: "🟡 Консультация",
      partner: "🤝 Сотрудничество",
      pending: "⏳ Ожидает оплаты",
      paid: "✅ Оплачено",
      failed: "❌ Не оплачено",
      /** режим kaspi_link: человек ушёл платить по ссылке Kaspi, сайт оплату не видит */
      kaspiLink: "💳 Ушёл оплачивать в Kaspi (проверьте поступление)",
      testPrefix: "🧪 ТЕСТ (mock) · ",
      service: "Услуга",
      program: "Программа",
      payVariant: "Оплата",
      group: "Группа",
      student: "Ученик",
      name: "Имя",
      age: "Возраст",
      phone: "Телефон",
      amount: "Сумма",
      order: "Заказ",
      paymentId: "Платёж",
      time: "Время",
    },
  },

  footer: {
    /** описание под логотипом: 4 строки */
    copyright: "© American Modeling Academy, 2026",
    privacy: { label: "Политика конфиденциальности", href: "/privacy" },
    terms: { label: "Пользовательское соглашение", href: "/terms" },
    creditPrefix: "Разработано в ",
    credit: { label: "alexwebstudio", url: "https://www.alexwebstudio.ru/" },
  },

  privacy: {
    title: "Политика конфиденциальности",
    seoTitle: seoT("Политика конфиденциальности"),
    seoDescription: "Политика конфиденциальности American Modeling Academy: какие данные собирает сайт amodeling.kz, зачем и как они защищены.",
    // текст от заказчика: «Политика конфиденциальности», редакция 1.0 (декабрь 2026)
    edition: "Редакция 1.0",
    sections: [
      {
        title: "1. Общие положения",
        text: [
          "Настоящая политика определяет порядок обработки персональных данных при использовании сайта https://amodeling.kz. Собственником и (или) оператором персональных данных является Индивидуальный предприниматель «American Modeling Academy Kazakhstan» (Бессмертнова Айнур Кажигалиевна, ИИН 901018401846).",
          "Политика применяется к посетителям сайта, заявителям, заказчикам услуг и законным представителям несовершеннолетних. Она подготовлена с учётом Закона Республики Казахстан «О персональных данных и их защите» и Правил сбора, обработки персональных данных. До отправки формы ознакомьтесь с политикой и текстом отдельного согласия.",
        ],
      },
      {
        title: "2. Какие данные могут обрабатываться",
        text: [
          "При обращении или записи могут обрабатываться имя и фамилия заявителя, телефон, электронная почта, содержание обращения и выбранная услуга. Если запись оформляется для ребёнка, могут потребоваться его имя, возраст и сведения о законном представителе в объёме, необходимом для записи.",
          "При оформлении и оплате заказа могут обрабатываться сведения о заказе, сумме, статусе и идентификаторе платежа, а также данные, необходимые для оформления предусмотренных законом документов. Платёжные реквизиты вводятся на стороне соответствующего платёжного сервиса, если используется его форма.",
          "При посещении сайта могут обрабатываться технические сведения, включая IP-адрес, сведения о браузере, устройстве, времени обращения и файлы cookies, если они используются. Цели и сроки использования необязательных cookies должны сообщаться отдельно до их включения.",
          "ИИН, копии удостоверений личности, фотографии и биометрические данные не требуются для обычной заявки. Если отдельная услуга по закону требует дополнительных данных, заявителю сообщаются цель и основание их обработки. Публикация фотографий и видео ребёнка требует отдельного согласия законного представителя.",
        ],
      },
      {
        title: "3. Цели и основания обработки",
        text: [
          "Данные используются для ответа на обращения, организации записи, заключения и исполнения договора, учёта платежей, рассмотрения претензий и исполнения обязанностей по законодательству Республики Казахстан.",
          "Сбор и обработка осуществляются с согласия субъекта или его законного представителя либо в случаях, прямо предусмотренных законодательством. Согласие на рекламные сообщения запрашивается отдельно. Отказ от рекламы не препятствует записи.",
        ],
      },
      {
        title: "4. Несовершеннолетние",
        text: [
          "Запись ребёнка и предоставление его персональных данных осуществляет родитель или иной законный представитель в пределах своих полномочий. Представитель сообщает достоверные сведения и предоставляет согласие от своего имени и от имени ребёнка, когда это необходимо.",
          "Согласие на участие в занятиях не означает согласия на публикацию изображения, рекламное использование материалов или передачу данных для иных целей. Для таких действий оформляется отдельное согласие.",
        ],
      },
      {
        title: "5. Передача данных",
        text: [
          "Данные могут передаваться лицам, участвующим в исполнении заказа, включая платёжного провайдера и привлечённых поставщиков услуг, в необходимом объёме при наличии законного основания и с соблюдением условий предоставленного согласия. Сведения также предоставляются государственным органам в случаях, установленных законом.",
          "При использовании зарубежных сервисов возможна трансграничная передача. До такой передачи оператор проверяет выполнение требований статьи 16 Закона и получает согласие, когда оно необходимо. Распространение данных в открытых источниках допускается только на предусмотренном законом основании, в том числе с отдельного согласия субъекта или его представителя.",
        ],
      },
      {
        title: "6. Хранение и прекращение обработки",
        text: [
          "Хранение персональных данных осуществляется в базе, находящейся на территории Республики Казахстан, в соответствии с требованиями законодательства. Срок хранения определяется достижением целей обработки, если иной срок не установлен законодательством. После достижения целей данные удаляются или обезличиваются, если закон не требует их дальнейшего хранения.",
          "Оператор принимает необходимые организационные и правовые меры для защиты данных и ограничивает доступ к ним лицами, которым он необходим для выполнения обязанностей.",
        ],
      },
      {
        title: "7. Права и обращения",
        text: [
          "Субъект или его законный представитель вправе получать сведения об обработке, требовать уточнения данных, а в предусмотренных законом случаях их блокирования, удаления или прекращения обработки. Согласие можно отозвать способом, позволяющим подтвердить обращение, с учётом ограничений, установленных законом.",
          "Направьте обращение по почтовому адресу ниже или свяжитесь по телефону для согласования способа подачи. Для предотвращения выдачи данных посторонним оператор вправе запросить сведения, необходимые для подтверждения личности и полномочий представителя. Ответ предоставляется в порядке и сроки, установленные законодательством. Решение оператора можно обжаловать в уполномоченный орган или суд.",
        ],
      },
      {
        title: "8. Cookies и изменения политики",
        text: [
          "Если сайт использует необязательные аналитические или рекламные cookies, выбор пользователя запрашивается отдельно. Пользователь может изменить выбор и управлять cookies через настройки браузера. Отключение необходимых cookies может повлиять на работу отдельных функций.",
          "Актуальная редакция размещается на сайте. При изменении целей или условий обработки оператор уведомляет пользователей и получает новое согласие, если оно требуется законом.",
        ],
      },
      {
        title: "9. Контакты оператора",
        text: [
          "Индивидуальный предприниматель «American Modeling Academy Kazakhstan» (Бессмертнова Айнур Кажигалиевна, ИИН 901018401846).",
          "Адрес для корреспонденции: Республика Казахстан, г. Алматы, ул. Желтоксан, д. 155, кв. 53. Телефон: +7 777 122 28 49.",
        ],
      },
    ],
    back: "На главную",
  },

  terms: {
    title: "Пользовательское соглашение",
    seoTitle: seoT("Пользовательское соглашение"),
    seoDescription: "Пользовательское соглашение American Modeling Academy: правила использования сайта amodeling.kz, записи и оплаты занятий.",
    // текст от заказчика: «Пользовательское соглашение», редакция 1.0 (декабрь 2026)
    edition: "Редакция 1.0",
    sections: [
      {
        title: "1. Общие положения",
        text: [
          "Настоящее пользовательское соглашение регулирует использование сайта https://amodeling.kz (далее «Сайт»), владельцем которого является Индивидуальный предприниматель «American Modeling Academy Kazakhstan» (Бессмертнова Айнур Кажигалиевна, ИИН 901018401846).",
          "Сайт предоставляет информацию об академии и услугах, позволяет направлять заявки и при наличии соответствующей функции оформлять запись или оплату. Перед оформлением заказа пользователь знакомится с условиями конкретной услуги. При наличии отдельного договора его условия применяются к соответствующей услуге.",
        ],
      },
      {
        title: "2. Использование сайта",
        text: [
          "Пользователь вправе просматривать материалы сайта и направлять обращения. При оформлении заявки пользователь сообщает достоверные сведения и не передаёт данные других лиц без законных оснований.",
          "Если заявка касается несовершеннолетнего, её оформляет родитель или иной законный представитель, обладающий необходимыми полномочиями. Он отвечает за достоверность предоставленных сведений.",
        ],
      },
      {
        title: "3. Запись и оплата",
        text: [
          "До подтверждения заказа пользователю должны быть доступны сведения об услуге, её стоимости в тенге, составе, сроках, порядке оказания, оплаты, отмены и возврата. При наличии дополнительных условий они сообщаются до оплаты.",
          "Отправка заявки сама по себе не означает заключения договора или подтверждения места, если при оформлении прямо не указано иное. При оплате порядок заключения договора и момент подтверждения заказа определяются условиями конкретной услуги, доведёнными до пользователя до оплаты.",
          "Оплата производится доступным на странице заказа способом. Платёжный сервис обрабатывает платёжные данные по своим условиям. При ошибке оплаты или отсутствии подтверждения пользователь может обратиться в академию по указанным ниже контактам.",
          "Пользователь вправе отказаться от услуги и заявить требование о возврате в случаях и порядке, предусмотренных законодательством Республики Казахстан и договором. Условия отмены не могут ограничивать обязательные права потребителя. Для обращения укажите сведения о заказе и платеже.",
        ],
      },
      {
        title: "4. Персональные данные",
        text: [
          "Порядок обработки данных изложен в политике конфиденциальности. Для обработки данных в случаях, когда требуется согласие, оно запрашивается отдельно. Использование сайта само по себе не является согласием на рекламную рассылку или публикацию изображений.",
        ],
      },
      {
        title: "5. Материалы сайта",
        text: [
          "Тексты, изображения, логотипы и иные материалы могут охраняться законодательством об интеллектуальной собственности. Использование материалов допускается с разрешения правообладателя или в случаях, предусмотренных законом. Права на материалы третьих лиц принадлежат их правообладателям.",
        ],
      },
      {
        title: "6. Права и обязанности сторон",
        text: [
          "Пользователь обязуется соблюдать законодательство и не использовать сайт для нарушения прав других лиц. Академия предоставляет информацию об услугах и рассматривает обращения пользователей в соответствии с законодательством.",
          "Доступность сайта может временно изменяться из-за технических работ или обстоятельств вне контроля академии. Это положение не освобождает стороны от ответственности, установленной законодательством.",
        ],
      },
      {
        title: "7. Претензии и разрешение споров",
        text: [
          "Потребитель вправе направить претензию по адресу для корреспонденции. В случаях, предусмотренных законом, при несогласии с требованиями академия направляет мотивированный письменный ответ в течение десяти календарных дней со дня получения претензии.",
          "К отношениям сторон применяется законодательство Республики Казахстан. Пользователь вправе обратиться в уполномоченный орган или суд в порядке, установленном законом. Настоящее соглашение не ограничивает право потребителя на защиту своих прав.",
        ],
      },
      {
        title: "8. Изменения и контакты",
        text: [
          "Актуальная редакция соглашения размещается на сайте. Изменения не отменяют обязательств по ранее заключённым договорам. Вопросы по сайту и заказам можно направить по следующим контактам.",
          "Индивидуальный предприниматель «American Modeling Academy Kazakhstan» (Бессмертнова Айнур Кажигалиевна, ИИН 901018401846).",
          "Адрес для корреспонденции: Республика Казахстан, г. Алматы, ул. Желтоксан, д. 155, кв. 53. Телефон: +7 777 122 28 49.",
        ],
      },
    ],
    back: "На главную",
  },

  seo: {
    title: seoT("Главная"),
    description:
      "Модельная академия в Алматы: модельная школа для детей с 4 лет, подростков и взрослых. Курсы моделей: дефиле, фото, актёрское мастерство. Пробное занятие.",
    ogImage: "/brand/og.jpg",
    locale: "ru_RU",
    themeColor: "#121110",
    /** номер счётчика Яндекс Метрики (components/seo/Metrika.tsx) */
    metrikaId: 115846109,
    priceRange: `${formatNum(TRIAL_PRICE)}-${formatNum(QUARTER_FULL)} ₸`,
  },

  bookingEmptyImage: PH,
};

/** Весь текст сайта: неразрывные пробелы после коротких предлогов и союзов (lib/format.ts). */
export const site = typographDeep(siteRaw);


function formatNum(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function serviceById(id: ServiceId | null | undefined): Service | undefined {
  return site.services.find((s) => s.id === id);
}

export function groupById(id: GroupId | null | undefined): Group | undefined {
  return site.groups.find((g) => g.id === id);
}

/** Группа, в диапазон которой попадает возраст. */
/** Основатель или преподаватель по id - для блока «Преподаватель направления». */
export function teacherById(id: TeacherId): { name: string; role: string; image: string; imagePosition?: string } | undefined {
  const f = site.founder;
  if (id === f.id) return { name: f.shortName, role: f.label, image: f.image, imagePosition: f.imagePosition };
  return site.teachers.find((t) => t.id === id);
}

export function showById(id: string): Show | undefined {
  return site.shows.find((s) => s.id === id);
}

/** адрес страницы показа */
/** Показ открывается попапом на «Достижениях» (отдельных страниц показов нет, итерация 20). */
export const showHref = (id: string) => `/achievements#${id}`;

export function programById(id: string): Program | undefined {
  return site.programs.find((p) => p.id === id);
}

/** Группа для подсказки по возрасту: сначала основные (малыши, подростки, взрослые), PRO и женская - по выбору. */
export function groupForAge(age: number): Group | undefined {
  const order: GroupId[] = ["kids", "teens", "adults", "pro", "women"];
  return order.map((id) => groupById(id)!).find((g) => age >= g.minAge && age <= g.maxAge);
}

/** Сумма к оплате - одна функция и для формы, и для сервера (сервер клиенту не доверяет). */
export function priceFor(serviceId: ServiceId | null | undefined, payMode: PayMode = "full"): number {
  const s = serviceById(serviceId);
  if (!s) return 0;
  if (s.fullPrice && payMode === "installment") return s.fullPrice;
  return s.price;
}

export type Site = typeof site;
