import { typographDeep } from "@/lib/format";
// Единственный источник контента сайта American Modeling Academy.
// Тексты, цены, группы, фото - только здесь. В компонентах русских строк нет.
// Фото пока из прототипа (public/images/*): реальные фото AMA заказчик пришлёт позже -
// меняются только пути ниже (или файлы с теми же именами + поднять IMG_VERSION).

import { MONTH_PRICE, QUARTER_DISCOUNT, QUARTER_FULL, QUARTER_PRICE, TRIAL_PRICE } from "./prices";

export type NavItem = { label: string; href: string };
export type Stat = { value: string; label: string; text: string };
export type TitledText = { title: string; text: string };

export type ProgramId = "defile" | "photo-video" | "acting" | "style" | "confidence" | "management";
export type TeacherId = "besmertnova" | "titova" | "kaznacheeva" | "tilaeva" | "sapozhnikova" | "shum" | "gubashev";
export type ServiceId = "consult" | "trial" | "month" | "quarter" | "partner";
export type GroupId = "kids" | "women" | "pro" | "teens" | "adults";
export type ContactMethod = "whatsapp" | "telegram" | "call";
export type PayMode = "full" | "installment";

export type Program = {
  /** он же slug страницы /programs/[id] */
  id: ProgramId;
  num: string;
  title: string;
  /** подпись капсом из презентации: «пластика, походка, осанка» */
  caption: string;
  /** «О программе» - 2 абзаца */
  about: [string, string];
  /** «Чему научится» - 6 пунктов */
  learn: string[];
  /** «Как проходит занятие» - 4 шага */
  lesson: Step[];
  /** «Результат» - 3-4 пункта */
  results: string[];
  /** преподаватели направления */
  teacherIds: TeacherId[];
  image: string;
  imageAlt: string;
  imagePosition: string;
  /** фон за заголовком на странице программы (если нет - фото карточки) */
  heroImage?: string;
  heroImagePosition?: string;
  /** второе фото - в блоке «О программе» */
  aboutImage: string;
  aboutImageAlt: string;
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
  /** нужны поля «Имя родителя» и «Возраст ребёнка» */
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
  place: string;
  /** три фото для композиции на главной */
  images: [string, string, string];
  /** фон обложки страницы показа (без лиц) */
  heroImage?: string;
  /** 4-8 фото для галереи показа на /achievements */
  gallery: string[];
};
export type Publication = { title: string; caption: string; image: string };
export type Partner = { name: string; /** картинка карточки (пришлёт заказчик), пока PH - «Здесь будет фото»; name - только для alt */ logo?: string };
export type GalleryItem = { src: string; alt: string };
export type ReachCard = { value: string; label: string };
export type Reason = { title: string; text: string; image: string; alt: string };
export type ContactCard = { id: "address" | "sales" | "director" | "instagram" | "email" | "hours"; label: string };
export type PhotoCard = { title: string; text: string; image: string; alt: string; imagePosition?: string };
export type PriceCard = {
  serviceId: ServiceId;
  title: string;
  subtitle: string;
  items: string[];
  dark?: boolean;
  priceNote?: string;
};
/** textShort - короткий текст для мобайла (если задан) */
export type Step = { num: string; title: string; text: string; textShort?: string };
export type Review = { text: string; name: string; rating: number };
export type FaqItem = { q: string; a: string };
export type AgeCard = { groupId: GroupId; title: string; ages: string; items: string[] };

/** Версия фото: поднимайте при замене файлов с теми же именами - браузер и Next не покажут старый кэш. */
const IMG_VERSION = "4";
const img = (path: string) => `/images/${path}?v=${IMG_VERSION}`;
/** Заглушка «Здесь будет фото»: всё, для чего нет фото от академии. Список нужных фото - docs/photos.md */
const PH = img("placeholder.jpg");
/**
 * Заглушки «Здесь будет фото» показываются на своих местах, пока заказчик не пришлёт фото (что собрать - docs/photos.md).
 * false - слоты без фото скрываются: карточка становится текстовой, сетка перестраивается без дыр.
 */
export const SHOW_PLACEHOLDERS = true;
/** Настоящее фото (не заглушка): для превью в соцсетях (openGraph). */
export const isRealPhoto = (src?: string | null): src is string => !!src && src !== PH;
/** Показывать ли картинку в слоте: настоящее фото или заглушка, если SHOW_PLACEHOLDERS. */
export const hasPhoto = (src?: string | null): src is string => !!src && (SHOW_PLACEHOLDERS || src !== PH);

// цены - из content/prices.ts (тот же файл читает сервер), здесь только для показа

const siteRaw = {
  brand: {
    name: "American Modeling Academy",
    /** лого в шапке и favicon - бренд-шрифтом (Inter Tight, как лого LUMEN) */
    short: "AMA",
    city: "Алматы",
    description:
      "American Modeling Academy, модельная академия в Алматы. Обучаем детей с 3 лет, подростков и взрослых: дефиле, фотопозирование и портфолио, актёрское мастерство, макияж и стиль.",
    url: "https://ama.kz",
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
    breadcrumbs: "Хлебные крошки",
    mapHint: "Нажмите, чтобы двигать карту",
    openIn2gis: "Маршрут",
    mapTitle: "Карта: как добраться до академии",
    starsLabel: (n: number) => `Оценка ${n} из 5`,
    perMonth: "/ месяц",
    allPrograms: "Все программы",
    allTeam: "Вся команда",
    aboutMore: "Подробнее об академии",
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

  hero: {
    /** H1 = название академии, как в презентации. Строки: мобайл 3, десктоп 2 (см. Hero.tsx) */
    title: "American Modeling Academy",
    text: "Модельная академия в Алматы. Обучаем детей с 3 лет, подростков и взрослых.",
    primary: "Записаться",
    secondary: "Программы",
    /** строка доверия под кнопками */
    facts: [
      { value: "С 3 лет", label: "до 45+" },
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
    paragraphs: [
      "American Modeling Academy, одна из крупнейших модельных академий Казахстана. Мы в центре Алматы, в ТД «ЦУМ» на 6 этаже: светлые залы с панорамными окнами и своя фотостудия. Учим всех, от малышей с 3 лет до женской группы 45+.",
      "На занятиях ставим дефиле и осанку, учим фотопозированию и собираем портфолио, занимаемся актёрским мастерством, макияжем и стилем. Ведут топ-модели, Miss Eurasia и Mrs. Eurasia, главный визажист Visa Fashion Week и актёр кино. Группы собраны по возрасту, поэтому каждый занимается с ровесниками.",
      "Результат видно уже через несколько месяцев: ровная осанка, уверенная походка и спокойствие перед камерой. Ученики выходят на подиум на показах в Казахстане и за рубежом, а многие остаются в профессии.",
    ],
    /** мобайл: короткая версия из двух абзацев (сокращены абзацы полного текста) */
    paragraphsShort: [
      "American Modeling Academy, одна из крупнейших модельных академий Казахстана. Учим всех, от малышей с 3 лет до женской группы 45+.",
      "На занятиях ставим дефиле и осанку, учим фотопозированию и собираем портфолио, занимаемся актёрским мастерством, макияжем и стилем.",
    ],
    image: img("ama/group-kids-studio.jpg"),
    imageAlt: "Зал академии: свет и пространство для съёмок",
    imagePosition: "50% 52%",
    /** 4 преимущества сеткой 2×2 (десктоп 4 в ряд), без крупных цифр */
    advantages: [
      { title: "Топовые преподаватели", text: "Топ-модели, Miss Eurasia, Mrs. Eurasia, главный визажист Visa Fashion Week, актёр кино" },
      { title: "Одна из крупнейших", text: "Модельная академия Казахстана по числу учеников" },
      { title: "С 3 лет и до 45+", text: "Группы для малышей, подростков, взрослых и женская группа" },
      { title: "Выход на подиум", text: "Показы в Казахстане и за рубежом" },
    ],
    cta: "Подробнее об академии",
  },

  /** «Для кого»: 3 возрастные группы, кнопка открывает форму с выбранной группой */
  forWhom: {
    title: "Для кого",
    cta: "Записаться",
    cards: [
      { group: "kids", title: "Малыши 3,5-9", lines: ["Осанка, походка и уверенность в игровой форме.", "Первые фотосессии и выходы на сцену."] },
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
      about: [
        "Дефиле лежит в основе модельного обучения. Ставим походку на каблуках и без, учим держать осанку и чувствовать своё тело.",
        "Разбираем подиумные развороты, паузы и позы для показов и кастингов. Ученики репетируют на подиуме академии и готовятся к отборам на настоящие показы.",
      ],
      learn: [
        "ровная осанка и лёгкая походка",
        "проходы по подиуму, развороты и остановки",
        "базовые позы для показов и кастингов",
        "пластика и работа с одеждой",
        "уверенный шаг на каблуках",
        "выход к публике без зажима",
      ],
      lesson: [
        { num: "01", title: "Разминка", text: "Растяжка и упражнения на осанку и баланс." },
        { num: "02", title: "Техника", text: "Отрабатываем шаг, постановку стоп и положение рук." },
        { num: "03", title: "Подиум", text: "Проходы, развороты и паузы под музыку." },
        { num: "04", title: "Разбор", text: "Преподаватель разбирает выход каждого ученика." },
      ],
      results: [
        "Ровная осанка в жизни, а не только на подиуме",
        "Уверенный проход под музыку",
        "Готовность к кастингам и отборам на показы",
      ],
      teacherIds: ["titova", "tilaeva", "sapozhnikova"],
      image: PH,
      imageAlt: "Ученица в костюме позирует со стулом",
      imagePosition: "50% 35%",
      heroImage: img("ama/hall-windows-1.jpg"),
      heroImagePosition: "50% 50%",
      aboutImage: PH,
      aboutImageAlt: "Светлый зал для занятий дефиле",
    },
    {
      id: "photo-video",
      num: "02",
      title: "Фото и видео",
      caption: "Умение работать с камерой",
      about: [
        "Регулярные съёмки в фотостудии академии. Учимся находить свет, менять позу между кадрами и держаться естественно перед камерой.",
        "Отдельно работаем с видео: короткие ролики, бэкстейдж, подача в кадре. По итогам курса у ученика собирается портфолио.",
      ],
      learn: [
        "позирование в портрете и в полный рост",
        "смена позы между кадрами",
        "работа со светом и ракурсом",
        "взгляд и мимика в камеру",
        "поведение на видео и в коротких роликах",
        "портфолио со съёмок академии",
      ],
      lesson: [
        { num: "01", title: "Задача", text: "Разбираем образ и референсы к съёмке." },
        { num: "02", title: "Свет", text: "Знакомимся со студийным светом и ракурсами." },
        { num: "03", title: "Съёмка", text: "Позируем перед камерой фотографа." },
        { num: "04", title: "Отбор", text: "Вместе выбираем лучшие кадры для портфолио." },
      ],
      results: [
        "Свобода и естественность перед камерой",
        "Портфолио из съёмок академии",
        "Понимание, как работать с фотографом",
      ],
      teacherIds: ["shum"],
      image: PH,
      imageAlt: "Съёмка на белом фоне в фотостудии",
      imagePosition: "50% 40%",
      heroImage: img("ama/hall-studio-3.jpg"),
      heroImagePosition: "50% 50%",
      aboutImage: PH,
      aboutImageAlt: "Фотограф снимает модель в студии",
    },
    {
      id: "acting",
      num: "03",
      title: "Актёрское мастерство",
      caption: "Эмоциональность и подача",
      about: [
        "Занятия в игровой форме: этюды, импровизация, работа с голосом и эмоцией. Они помогают раскрепоститься и держаться живо в кадре и на сцене.",
        "Актёрские навыки нужны модели в видео, рекламе и на показах, там, где важна не только поза, но и состояние.",
      ],
      learn: [
        "выражать эмоции лицом и телом",
        "импровизация и работа в паре",
        "голос, дикция и подача текста",
        "сценическое движение",
        "игра на камеру в рекламе и видео",
        "свобода на сцене и в кадре",
      ],
      lesson: [
        { num: "01", title: "Разогрев", text: "Упражнения на внимание, голос и дыхание." },
        { num: "02", title: "Этюды", text: "Короткие сцены на заданную эмоцию." },
        { num: "03", title: "Импровизация", text: "Работа в парах и группах без подготовки." },
        { num: "04", title: "Показ", text: "Ученики показывают этюд, разбираем подачу." },
      ],
      results: [
        "Живая эмоция в кадре и на сцене",
        "Чёткая речь и уверенный голос",
        "Выступления без зажима и страха",
      ],
      teacherIds: ["gubashev"],
      image: PH,
      imageAlt: "Этюд в движении: двое в танце",
      imagePosition: "50% 30%",
      heroImage: img("ama/hall-windows-2.jpg"),
      heroImagePosition: "50% 50%",
      aboutImage: PH,
      aboutImageAlt: "Сцена у панорамного окна",
    },
    {
      id: "style",
      num: "04",
      title: "Fashion-дизайн и стиль",
      caption: "Создание образа",
      about: [
        "Разбираемся в силуэтах, цвете и фактурах, рисуем скетчи и собираем образы для съёмок и показов.",
        "Осваиваем основы макияжа для камеры и подиума с fashion makeup artist, главным визажистом Visa Fashion Week Алматы.",
      ],
      learn: [
        "цвет, силуэт и сочетание фактур",
        "подбор образа под себя и задачу",
        "fashion-скетчи и мудборды",
        "образ для съёмки и показа",
        "основы макияжа для камеры",
        "уход за собой перед выходом",
      ],
      lesson: [
        { num: "01", title: "Тема", text: "Разбираем тренд, силуэт или сочетание цветов." },
        { num: "02", title: "Референсы", text: "Собираем мудборд и примеры образов." },
        { num: "03", title: "Практика", text: "Скетч, образ или макияж своими руками." },
        { num: "04", title: "Обсуждение", text: "Разбираем работы и что можно улучшить." },
      ],
      results: [
        "Собственный стиль и вкус",
        "Умение собрать образ под съёмку",
        "Базовый макияж для камеры и сцены",
      ],
      teacherIds: ["kaznacheeva"],
      image: PH,
      imageAlt: "Модель в чёрном образе на студийной съёмке",
      imagePosition: "50% 35%",
      heroImage: img("ama/hall-studio-4.jpg"),
      heroImagePosition: "50% 50%",
      aboutImage: PH,
      aboutImageAlt: "Детали образа на съёмке",
    },
    {
      id: "confidence",
      num: "05",
      title: "Психология уверенности",
      caption: "Проработка внутренней опоры",
      about: [
        "Работаем с волнением, самооценкой и умением говорить о себе. Ученики учатся выходить к публике без страха и поддерживать себя.",
        "Занятия проходят без сравнений, с вниманием к каждому. Уверенность, которую ученик получает здесь, остаётся с ним и вне подиума.",
      ],
      learn: [
        "справляться с волнением перед выходом",
        "здоровая самооценка и вера в свои силы",
        "умение говорить о себе",
        "навыки общения в группе",
        "публичные выступления без страха",
        "мотивация и внутренняя дисциплина",
      ],
      lesson: [
        { num: "01", title: "Настрой", text: "Короткое упражнение на внимание к себе." },
        { num: "02", title: "Тема", text: "Разбираем ситуацию: выход, кастинг, отказ." },
        { num: "03", title: "Практика", text: "Упражнения и ролевые игры в группе." },
        { num: "04", title: "Итог", text: "Каждый отмечает свой шаг вперёд." },
      ],
      results: [
        "Спокойствие перед выходом на сцену",
        "Здоровая самооценка",
        "Умение уверенно говорить о себе",
      ],
      teacherIds: ["besmertnova"],
      image: PH,
      imageAlt: "Ученица в свободной позе на белом фоне",
      imagePosition: "50% 30%",
      heroImage: img("ama/hall-windows-1.jpg"),
      heroImagePosition: "50% 50%",
      aboutImage: PH,
      aboutImageAlt: "Зал с панорамными окнами",
    },
    {
      id: "management",
      num: "06",
      title: "Fashion-менеджмент и продюсирование",
      caption: "Работа с брендами, самопрезентация",
      about: [
        "Как устроена индустрия: агентства, кастинги, контракты и работа с брендами. Учимся презентовать себя и вести соцсети как модель.",
        "Направление ведёт основатель академии, продюсер международных fashion-показов. Ученики видят изнутри, как готовится показ и как попасть в проект.",
      ],
      learn: [
        "как проходят кастинги и отборы",
        "самопрезентация и визитка модели",
        "работа с брендами и агентствами",
        "личный бренд в соцсетях",
        "как готовится fashion-показ",
        "этика и правила индустрии",
      ],
      lesson: [
        { num: "01", title: "Кейс", text: "Разбираем реальный показ, кастинг или съёмку." },
        { num: "02", title: "Инструменты", text: "Портфолио, визитка, соцсети модели." },
        { num: "03", title: "Практика", text: "Самопрезентация перед группой." },
        { num: "04", title: "Обратная связь", text: "Разбор и план следующих шагов." },
      ],
      results: [
        "Понимание, как устроена fashion-индустрия",
        "Готовая самопрезентация и визитка модели",
        "План развития личного бренда",
      ],
      teacherIds: ["besmertnova"],
      image: PH,
      imageAlt: "Модель в образе на съёмке для бренда",
      imagePosition: "50% 45%",
      heroImage: img("ama/hall-studio-1.jpg"),
      heroImagePosition: "50% 50%",
      aboutImage: PH,
      aboutImageAlt: "Съёмка для бренда в студии",
    },
  ] satisfies Program[],

  showsSection: { title: "Наши ученики на международных подиумах" },
  shows: [
    // TODO: фото с показов - от заказчика (пока кадры из прототипа)
    {
      id: "dubai", num: "01", title: "Dubai Fashion Factor", place: "Дубай", heroImage: img("ama/show-runway-adult.jpg"), images: [img("ama/show-dff-kid.jpg"), img("ama/show-runway-kid-trench.jpg"), PH],       gallery: [img("ama/show-dff-kid.jpg"), img("ama/show-runway-kid-trench.jpg"), img("ama/vogue-fashion-factor.jpg")],
    },
    {
      id: "turkiye", num: "02", title: "Türkiye Fashion Week", place: "Стамбул", images: [PH, PH, PH],       gallery: [PH, PH, PH, PH],
    },
    {
      id: "kfd", num: "03", title: "Kazakhstan Fashion Day", place: "Алматы", images: [PH, PH, PH],       gallery: [PH, PH, PH, PH, PH, PH, PH, PH],
    },
    {
      id: "bozjyra", num: "04", title: "Fashion Week Bozjyra", place: "Мангистау", images: [PH, PH, PH],       gallery: [PH, PH, PH, PH],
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
      role: "Преподаватель дефиле и этикета",
      facts: ["Miss Eurasia 2023, Miss Kazakhstan 2022", "Топ-модель, опыт 9 лет"],
      image: img("ama/team-tilaeva.jpg"),
      imagePosition: "50% 18%",
    },
    {
      id: "sapozhnikova",
      name: "Сапожникова Ангелина",
      role: "Преподаватель дефиле",
      facts: ["Ведущая модель Алматы", "Сотрудничество с Dior, Louis Vuitton, MRZ", "Международный опыт работы"],
      image: PH,
      imagePosition: "50% 30%",
    },
    {
      id: "shum",
      name: "Шум Тамара",
      role: "Преподаватель фотопозирования",
      facts: ["Профессиональный фотограф, 6 лет опыта", "Обучение моделей"],
      image: PH,
      imagePosition: "50% 30%",
    },
    {
      id: "gubashev",
      name: "Еркен Губашев",
      role: "Преподаватель актёрского мастерства",
      facts: ["Более 40 работ в кино и сериалах", "Актёр театра «Артишок», сценарист и продюсер"],
      image: PH,
      imagePosition: "50% 30%",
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
        title: "С 3 лет и до 45+",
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
    // слайд 5 презентации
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
    { id: "kids", time: "10:30", title: "Малыши", ages: "3,5-9 лет", minAge: 3, maxAge: 9, parent: true, days: "// TODO: уточнить дни у заказчика" },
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
    { q: "С какого возраста можно заниматься?", a: "С 3 лет. Группы: малыши 3,5-9, подростки 10-17 и PRO, взрослые 18+, женская группа 45+." },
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
      { id: "hours", label: "Часы работы" },
    ] satisfies ContactCard[],
    call: "Позвонить",
    directorName: "Айнур Бессмертнова",
    route: "Маршрут",
    address: "Алматы, ТД «ЦУМ», пр. Абылай хана, 62, 6 этаж",
    streetAddress: "пр. Абылай хана, 62, ТД «ЦУМ», 6 этаж",
    // TODO: часы работы уточнить у заказчика
    hours: "Уточняйте по телефону",
    phones: [
      { label: "Отдел продаж", value: "+7 708 962 76 16", href: "tel:+77089627616" },
      { label: "Руководитель", value: "+7 777 122 28 49", href: "tel:+77771222849" },
    ],
    /** основной телефон - для JSON-LD и мобильного меню */
    phone: "+7 708 962 76 16",
    phoneHref: "tel:+77089627616",
    whatsapp: { label: "WhatsApp", url: "https://wa.me/77089627616" },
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
      seoTitle: "Об академии | American Modeling Academy, Алматы",
      seoDescription:
        "American Modeling Academy, одна из крупнейших модельных академий Казахстана. Основатель Айнур Бессмертнова. Подход к обучению, группы с 3 лет до 45+.",
      image: img("ama/hall-studio-4.jpg"),
      imageAlt: "Фотостудия академии со светом",
      imagePosition: "50% 50%",
    },
    programs: {
      title: "Программы обучения",
      seoTitle: "Программы обучения | American Modeling Academy",
      seoDescription:
        "Дефиле и позинг, фото и видео, актёрское мастерство, fashion-дизайн и стиль, психология уверенности, fashion-менеджмент. Стоимость и запись на пробное.",
      image: img("ama/hall-studio-1.jpg"),
      imageAlt: "Фотостудия академии",
      imagePosition: "50% 50%",
    },
    teachers: {
      title: "Команда профессионалов",
      seoTitle: "Преподаватели | American Modeling Academy",
      seoDescription:
        "Преподаватели академии: топ-модели, Miss Eurasia, Mrs. Eurasia, главный визажист Visa Fashion Week, фотограф и актёр кино.",
      image: img("ama/hall-windows-2.jpg"),
      imageAlt: "Зал академии с панорамными окнами",
      imagePosition: "50% 50%",
    },
    achievements: {
      title: "Достижения и показы",
      seoTitle: "Достижения и показы | American Modeling Academy",
      seoDescription:
        "Ученики академии на Dubai Fashion Factor, Türkiye Fashion Week, Kazakhstan Fashion Day и Fashion Week Bozjyra. Публикации и фотогалерея.",
      image: img("ama/hall-studio-3.jpg"),
      imageAlt: "Студия академии со светом",
      imagePosition: "50% 50%",
    },
    contacts: {
      title: "Контакты",
      seoTitle: "Контакты | American Modeling Academy, ТД «ЦУМ», Алматы",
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
      "American Modeling Academy готовит моделей и помогает детям с 3 лет, подросткам и взрослым поверить в себя. Сегодня это одна из крупнейших модельных академий Казахстана по числу учеников.",
      "Основатель академии Айнур Бессмертнова: дизайнер и креативный директор бренда IQ Collection by Besmertnova, продюсер международных fashion-показов.",
      "Наши ученики выходят на подиумы Dubai Fashion Factor, Türkiye Fashion Week, Kazakhstan Fashion Day и попадают в fashion-журналы.",
    ],
    /** мобайл: короткие абзацы без повторов (основатель, показы, залы и адрес есть в блоках ниже) */
    historyShort: [
      "Одна из крупнейших модельных академий Казахстана по числу учеников. Учим всех, от малышей с 3 лет до женской группы 45+.",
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
    stepsTitle: "Подход к обучению",
    steps: [
      { num: "01", title: "Диагностика", text: "Знакомимся, определяем уровень и цели. Подбираем программу: дефиле и позинг, фото и видео, актёрское мастерство, fashion-дизайн и стиль, психология уверенности.", textShort: "Знакомимся, определяем уровень и цели. Подбираем программу." },
      { num: "02", title: "Группа по возрасту", text: "Занятия с ровесниками: малыши с 3 лет, подростки, PRO, взрослые и женская группа 45+. Многоуровневое обучение: программа растёт вместе с учеником.", textShort: "Занятия с ровесниками. Программа растёт вместе с учеником." },
      { num: "03", title: "Практика", text: "Съёмки, дефиле, сцена. Ребёнок привыкает к камере и уверенно держится в кадре, получает навыки публичных выступлений: уверенная речь, сцена без страха.", textShort: "Съёмки, дефиле, сцена. Ребёнок привыкает к камере и уверенно держится в кадре." },
      { num: "04", title: "Показы", text: "Отборы и выход на подиум: Dubai Fashion Factor, Türkiye Fashion Week, Kazakhstan Fashion Day, Fashion Week Bozjyra. Ученики попадают в fashion-журналы." },
    ] satisfies Step[],
    forWhomTitle: "Для кого",
    forWhom: [
      {
        groupId: "kids",
        title: "Дети",
        ages: "3,5-9 лет",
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
    // картинки партнёров: заменить PH на img("partners/<файл>") - файлы в public/images/partners/
    partners: [
      { name: "Kazakhstan Fashion Day", logo: PH },
      { name: "Fashion Factor", logo: PH },
      { name: "Emirates Fashion Week", logo: PH },
      { name: "Türkiye Fashion Week", logo: PH },
      { name: "Kids Corp", logo: PH },
      { name: "Andres Model Agency", logo: PH },
      { name: "Monro Models", logo: PH },
      { name: "Cambridge Academy", logo: PH },
      { name: "Infinity Fashion Week", logo: PH },
      { name: "Tamos Education", logo: PH },
      { name: "KFW", logo: PH },
      { name: "Queen Almaty", logo: PH },
      { name: "Almaty Fashion Air", logo: PH },
      { name: "Fashion Week Bozjyra", logo: PH },
      { name: "Miss Qazaqstan", logo: PH },
      { name: "Ticketon", logo: PH },
      { name: "Yaya Children", logo: PH },
      // TODO: 18-й партнёр - уточнить у заказчика (в списке из презентации 17 названий)
    ] as Partner[],
  },

  programsPage: {
    more: "Подробнее",
    aboutTitle: "О программе",
    learnTitle: "Чему научится",
    lessonTitle: "Как проходит занятие",
    forWhomTitle: "Для кого",
    resultTitle: "Результат",
    teacherTitle: "Преподаватель направления",
    teachersTitle: "Преподаватели направления",
    priceTitle: "Стоимость",
    priceLabel: "Входит в абонемент",
    otherTitle: "Другие программы",
    seoTitle: (title: string) => `${title} | программа American Modeling Academy`,
    seoDescription: (title: string, caption: string) =>
      `${title}: ${caption.toLowerCase()}. Группы с 3 лет: малыши, подростки, PRO, взрослые и женская группа 45+. ТД «ЦУМ», Алматы. Пробное занятие онлайн.`,
  },

  teachersPage: {},

  /** страница одного показа: /achievements/[id] */
  showPage: {
    galleryTitle: "Фото с показа",
    otherTitle: "Другие показы",
    seoTitle: (title: string) => `${title} | Достижения American Modeling Academy`,
    seoDescription: (title: string, place: string) =>
      `Ученики American Modeling Academy на ${title} (${place}): фото с показа.`,
  },

  achievementsPage: {
    showsTitle: "Показы",
    publicationsTitle: "Публикации",
    publications: [
      { title: "Vogue Brasil × Fashion Factor", caption: "Обложка, октябрь 2024", image: img("ama/vogue-fashion-factor.jpg") },
      // TODO: две публикации - названия и фото от заказчика
      { title: "Fashion-журнал", caption: "Публикация уточняется", image: PH },
      { title: "Fashion-журнал", caption: "Публикация уточняется", image: PH },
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
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: img("ama/show-paris-runway.jpg"), alt: "Выход модели академии на показе в Париже" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
      { src: PH, alt: "Здесь будет фото" },
    ] satisfies GalleryItem[],
  },

  cta: {
    title: "Запишитесь на пробное занятие",
    text: "Познакомьтесь с академией, преподавателем и группой по возрасту. Оплата онлайн через Kaspi.",
    button: "Записаться",
  },

  notFound: {
    code: "404",
    title: "Такой страницы нет",
    home: "На главную",
    signUp: "Записаться",
    seoTitle: "Страница не найдена | American Modeling Academy",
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
      service: "Что вас интересует?",
      group: "Группа",
      parentName: "Имя родителя",
      childAge: "Возраст ребёнка",
      name: "Имя",
      /** «Имя» превращается в «Имя ученика», когда есть поля родителя */
      studentName: "Имя ученика",
      phone: "Телефон",
      /** подсказка при возрасте не по группе: «Для 14 лет подойдёт подростковая группа» */
      ageHint: (age: number, years: string, group: string) => `Для ${age} ${years} подойдёт ${group}`,
      ageTooYoung: (min: number) => `Принимаем детей с ${min} лет`,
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
      sending: "Отправляем…",
      redirecting: "Переходим к оплате…",
      agreePrefix: "Нажимая кнопку, вы соглашаетесь с ",
      agreeLink: "политикой конфиденциальности",
      errors: {
        group: "Выберите группу",
        parentName: "Введите имя родителя, не меньше 2 символов",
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
      seoTitle: "Статус оплаты | American Modeling Academy",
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
      testPrefix: "🧪 ТЕСТ (mock) · ",
      service: "Услуга",
      payVariant: "Оплата",
      group: "Группа",
      student: "Ученик",
      name: "Имя",
      parent: "Родитель",
      age: "Возраст",
      phone: "Телефон",
      amount: "Сумма",
      order: "Заказ",
      paymentId: "Платёж",
      time: "Время",
    },
  },

  footer: {
    text: "Модельная академия в Алматы. Дефиле, позинг, фото и видео, актёрское мастерство для детей, подростков и взрослых.",
    copyright: "© American Modeling Academy, 2026",
    privacy: { label: "Политика конфиденциальности", href: "/privacy" },
    terms: { label: "Пользовательское соглашение", href: "/terms" },
    creditPrefix: "Разработано в ",
    credit: { label: "alexwebstudio", url: "https://www.alexwebstudio.ru/" },
  },

  privacy: {
    title: "Политика конфиденциальности",
    seoTitle: "Политика конфиденциальности | American Modeling Academy",
    // TODO: юридические реквизиты (ИП/ТОО, БИН) - от заказчика; текст согласовать с юристом
    sections: [
      {
        title: "1. Общие положения",
        text: "Политика описывает, какие персональные данные собирает сайт ama.kz (American Modeling Academy, далее «Академия») и как они используются. Обработка ведётся в соответствии с Законом Республики Казахстан «О персональных данных и их защите».",
      },
      {
        title: "2. Какие данные мы получаем",
        text: "Имя и возраст ученика, имя родителя, номер телефона, выбранный способ связи, комментарий или сообщение из форм на сайте, а также данные о выбранной услуге и группе.",
      },
      {
        title: "3. Зачем",
        text: "Чтобы связаться с вами, записать на консультацию, пробное занятие или обучение, подобрать группу по возрасту и подтвердить оплату. Мы не используем данные для рассылок без вашего согласия.",
      },
      {
        title: "4. Оплата",
        text: "Оплата проходит на стороне Kaspi.kz. Сайт не получает и не хранит данные банковских карт, только статус оплаты и номер заказа.",
      },
      {
        title: "5. Передача третьим лицам",
        text: "Заявки передаются сотрудникам Академии через мессенджер Telegram. Другим лицам данные не передаются, кроме случаев, предусмотренных законодательством Республики Казахстан.",
      },
      {
        title: "6. Хранение и удаление",
        text: "Данные хранятся не дольше, чем нужно для целей выше. Чтобы уточнить, изменить или удалить свои данные, напишите на american.modeling.academy.kz@gmail.com.",
      },
    ],
    back: "На главную",
  },

  terms: {
    title: "Пользовательское соглашение",
    seoTitle: "Пользовательское соглашение | American Modeling Academy",
    // TODO: условия возврата, переноса занятий и реквизиты - согласовать с заказчиком
    sections: [
      {
        title: "1. Предмет",
        text: "Соглашение регулирует использование сайта ama.kz и запись на услуги American Modeling Academy (далее «Академия»): консультацию, пробное занятие и абонементы на обучение.",
      },
      {
        title: "2. Запись и оплата",
        text: "Запись оформляется через форму на сайте. Платные услуги оплачиваются онлайн через Kaspi Pay. Услуга считается оплаченной после подтверждения платежа платёжным сервисом.",
      },
      {
        title: "3. Цены",
        text: "Стоимость услуг указана на сайте в тенге. При полной оплате абонемента на 3 месяца действует скидка 10 %. Академия вправе менять цены; уже оплаченные услуги оказываются по цене на момент оплаты.",
      },
      {
        title: "4. Расписание",
        text: "Занятия проходят в группах по возрасту. Расписание группы Академия сообщает после записи и может согласовывать изменения с учениками заранее.",
      },
      {
        title: "5. Возврат и перенос",
        text: "Условия возврата и переноса занятий сообщает администратор Академии при подтверждении записи.",
      },
      {
        title: "6. Персональные данные",
        text: "Отправляя форму, вы соглашаетесь с Политикой конфиденциальности сайта.",
      },
    ],
    back: "На главную",
  },

  seo: {
    title: "American Modeling Academy, модельная академия в Алматы",
    description:
      "Модельная академия в Алматы: обучение с 3 лет до 45+. Дефиле, фотопозирование и портфолио, актёрское мастерство, макияж и стиль. Пробное занятие онлайн. ТД ЦУМ.",
    ogImage: "/brand/og.jpg",
    locale: "ru_RU",
    themeColor: "#121110",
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
export const showHref = (id: string) => `/achievements/${id}`;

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
