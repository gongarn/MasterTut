import { PrismaClient, type Site } from "@prisma/client";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { hashInt } from "../lib/design/seed";
import { normalizePhone } from "../lib/phone";
import { siteInputSchema, type SiteInput } from "../lib/schema/site";
import { getVertical } from "../lib/verticals";
import { verticalConfigSchema } from "../lib/verticals/schema";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./mastertut.db";
}

const db = new PrismaClient();

type DemoProject = {
  title: string;
  district: string | null;
  areaM2: number | null;
  budgetFrom: number | null;
  budgetTo: number | null;
  durationDays: number | null;
  year: number | null;
  description: string;
  beforeAfter: "pair" | "before" | "none";
  gallery: number;
};

type DemoReview = {
  author: string;
  text: string;
  rating: number;
  date: string;
  source: string | null;
  project: number | null;
};

type Demo = {
  slug: string;
  vertical: SiteInput["vertical"];
  design: SiteInput["design"];
  business: SiteInput["business"];
  seo: SiteInput["seo"];
  contract: SiteInput["contract"];
  stats: SiteInput["stats"];
  trustDocs: { title: string; text: string }[];
  reviews: DemoReview[];
  projects: DemoProject[];
  extraServices?: { title: string; description: string; priceFrom?: number; unit?: string }[];
};

const demos: Demo[] = [
  {
    slug: "remont-kvartir",
    vertical: "renovation",
    design: {
      layout: "portfolio",
      palette: "graphite",
      projectsLayout: "grid",
      heroStyle: "photo",
      fontPair: "manrope-inter",
      accentHue: 168,
      sectionOrder: ["stages", "trust", "services", "prices", "reviews", "faq", "cta"],
    },
    business: {
      name: "Ремонт",
      legalName: "ООО «Демо Ремонт»",
      inn: "0000000000",
      city: "Москва",
      districts: ["Центр", "Северный", "Южный", "Западный", "Восточный", "Северо-Западный", "Юго-Западный"],
      phone: normalizePhone("+7 900 000-00-01") ?? "",
      whatsapp: normalizePhone("+7 900 000-00-01") ?? "",
      telegram: "@demo_remont",
      email: "demo-remont@example.com",
      address: "г. Москва, ул. Примерная, 1",
      workHours: "Пн–Сб, 09:00–19:00",
      yearsOnMarket: 9,
      guarantee: "3 года на все работы",
    },
    seo: {
      title: "Ремонт квартир под ключ в {city} — смета и договор | Ремонт",
      description: "Ремонт квартир под ключ в {city}: демонтаж, инженерия, чистовая отделка. Смета до начала работ, оплата по этапам, гарантия 3 года. Портфолио объектов с бюджетом и сроками.",
      keywords: ["ремонт квартир Москва", "ремонт под ключ", "капитальный ремонт", "отделка квартир", "ремонт с договором"],
    },
    contract: {
      guaranteeYears: 3,
      guaranteeText: "3 года на все виды работ и материалы. Косметические дефекты устраняем в течение 7 дней после обращения, конструктивные — по гарантийному акту.",
      paymentTerms: "Оплата по этапам после приёмки. Аванс не берём. Материалы закупаем по согласованной смете с чеками.",
      workTerms: "Сроки фиксируются в договоре. Просрочка по нашей вине — скидка 0,5% от сметы за каждый день.",
    },
    stats: {
      objectsDone: 164,
      yearsOnMarket: 9,
      teamSize: 14,
      districts: ["Центр", "Северный", "Южный", "Западный", "Восточный", "Северо-Западный", "Юго-Западный"],
    },
    extraServices: [
      { title: "Ремонт санузла под ключ", description: "Гидроизоляция, плитка, разводка, установка сантехники", priceFrom: 240000, unit: "за санузел" },
      { title: "Дизайн-проект квартиры", description: "Планировка, визуализация, ведомость материалов", priceFrom: 1200, unit: "за м²" },
    ],
    trustDocs: [
      { title: "Договор подряда", text: "Типовой договор с фиксированной сметой, сроками и гарантией. Присылаем до подписания." },
      { title: "Допуск СРО", text: "СРО-С-207-07122018, действует до 2027 года." },
      { title: "Сертификаты на материалы", text: "Сертификаты на смеси, краски и ламинат предоставляем по каждой поставке." },
    ],
    reviews: [
      { author: "Марина, Центр", text: "Делали ремонт трёшки за два месяца. Смета совпала с итогом до рубля, все чеки на материалы отдали. Каждый вечер присылали фото, что сделано за день.", rating: 5, date: "2025-08-14", source: "Яндекс Карты", project: 0 },
      { author: "Аслан, Центр", text: "Косметический ремонт двушки. Приехали на замер в день звонка, смету дали на следующий день. Работы шли без простоев.", rating: 5, date: "2025-06-02", source: "2ГИС", project: 1 },
      { author: "Ирина, Северный", text: "Кухню-гостиную переделывали полностью. Понравилось, что прораб на связи и не приходится выпрашивать отчёт.", rating: 5, date: "2025-09-21", source: "Авито", project: 3 },
      { author: "Тимур, Северо-Западный", text: "Сделали ремонт под сдачу в срок. Для аренды это главное — не затянули ни на день.", rating: 4, date: "2024-11-30", source: null, project: 4 },
      { author: "Оксана, Западный", text: "Сталинка сложная: стены кривые, коммуникации старые. Всё выровняли, старые трубы заменили полностью.", rating: 5, date: "2024-12-18", source: "Яндекс Карты", project: 2 },
    ],
    projects: [
      { title: "Ремонт трёшки в Центре под ключ", district: "Центр", areaM2: 78, budgetFrom: 1450000, budgetTo: 1720000, durationDays: 62, year: 2025, description: "Полный цикл: демонтаж, новая электрика и сантехника, выравнивание стен, укладка ламината и плитки. Перепланировка с объединением кухни и гостиной.", beforeAfter: "pair", gallery: 3 },
      { title: "Косметический ремонт двушки в Центре", district: "Центр", areaM2: 54, budgetFrom: 420000, budgetTo: 480000, durationDays: 24, year: 2025, description: "Покраска стен и потолков, замена напольного покрытия, новые двери и плинтусы. Без перепланировки.", beforeAfter: "before", gallery: 2 },
      { title: "Капитальный ремонт сталинки на Ленина", district: "Центр", areaM2: 96, budgetFrom: 2300000, budgetTo: 2650000, durationDays: 96, year: 2024, description: "Замена стояков, новая стяжка, выравнивание всех поверхностей, реставрация лепнины в двух комнатах.", beforeAfter: "pair", gallery: 3 },
      { title: "Ремонт кухни-гостиной в Северном", district: "Северный", areaM2: 32, budgetFrom: 610000, budgetTo: 720000, durationDays: 28, year: 2025, description: "Объединение кухни и гостиной, новая разводка, встроенная техника, подсветка по периметру.", beforeAfter: "pair", gallery: 2 },
      { title: "Ремонт квартиры под сдачу в Южном", district: "Южный", areaM2: 46, budgetFrom: 780000, budgetTo: 860000, durationDays: 35, year: 2024, description: "Недорогие, но износостойкие материалы: ламинат 32 класса, керамика, краска для стен. Ремонт под долгосрочную аренду.", beforeAfter: "none", gallery: 1 },
    ],
  },
  {
    slug: "natyazhnye-potolki",
    vertical: "ceiling",
    design: {
      layout: "price",
      palette: "workblue",
      projectsLayout: "slider",
      heroStyle: "price",
      fontPair: "rubik-golos",
      accentHue: 216,
      sectionOrder: ["prices", "services", "stages", "reviews", "trust", "faq", "cta"],
    },
    business: {
      name: "Потолок Про",
      legalName: "ИП Иванов Иван Иванович",
      inn: "000000000000",
      city: "Москва",
      districts: ["Центр", "Западный", "Северный", "Южный", "Восточный", "Северо-Западный"],
      phone: normalizePhone("+7 900 000-00-02") ?? "",
      whatsapp: normalizePhone("+7 900 000-00-02") ?? "",
      email: "demo-potolok@example.com",
      address: "г. Москва, ул. Примерная, 2",
      workHours: "Ежедневно, 09:00–20:00",
      yearsOnMarket: 7,
      guarantee: "12 лет на полотно",
    },
    seo: {
      title: "Натяжные потолки в {city} — от 400 ₽ за м² | Потолок Про",
      description: "Натяжные потолки в {city}: замер бесплатно, установка за 3–4 часа, гарантия 12 лет. Матовые, глянцевые, двухуровневые. Цены и объекты с фото.",
      keywords: ["натяжные потолки Москва", "потолки под ключ", "матовый потолок", "двухуровневый потолок", "установка потолка"],
    },
    contract: {
      guaranteeYears: 12,
      guaranteeText: "12 лет на полотно и монтаж. При провисании или расхождении шва перетягиваем за свой счёт.",
      paymentTerms: "Оплата после установки. Предоплату берём только на полотно нестандартного цвета.",
      workTerms: "Замер — в день обращения, установка — в течение 1–2 дней после раскроя.",
    },
    stats: {
      objectsDone: 980,
      yearsOnMarket: 7,
      teamSize: 5,
      districts: ["Центр", "Западный", "Северный", "Южный", "Восточный", "Северо-Западный"],
    },
    extraServices: [
      { title: "Парящий потолок с подсветкой", description: "Светодиодная лента, скрытый профиль, блок питания", priceFrom: 1100, unit: "за м²" },
      { title: "Установка светильников", description: "Точечные светильники с подключением и расключением", priceFrom: 450, unit: "за точку" },
    ],
    trustDocs: [
      { title: "Сертификаты на полотно", text: "Пожарный сертификат и гигиеническое заключение на плёнку ПВХ." },
      { title: "Гарантийный талон", text: "12 лет на полотно, 3 года на монтаж. Выдаём после установки." },
      { title: "Договор оказания услуг", text: "Фиксируем метраж, цену за м² и дату установки." },
    ],
    reviews: [
      { author: "Зарина, Западный", text: "Позвонила утром, вечером замерщик уже был. Через день поставили матовый потолок в двух комнатах. Пыли почти не было.", rating: 5, date: "2025-09-03", source: "Яндекс Карты", project: 0 },
      { author: "Керим, Центр", text: "Делали двухуровневый в гостиной с подсветкой. Смонтировали за один день, всё аккуратно.", rating: 5, date: "2025-07-19", source: "2ГИС", project: 1 },
      { author: "Дина, Восточный", text: "Цена за м² совпала с той, что назвали по телефону. Никаких доплат за углы и светильники не было.", rating: 5, date: "2025-05-28", source: null, project: 2 },
      { author: "Владелец кафе «Уют»", text: "120 квадратов с подсветкой сделали за ночь, чтобы не останавливать работу кафе. Утром открылись как обычно.", rating: 5, date: "2024-10-11", source: "Авито", project: 3 },
    ],
    projects: [
      { title: "Матовый потолок в новостройке на Западном", district: "Западный", areaM2: 62, budgetFrom: 32000, budgetTo: 38000, durationDays: 1, year: 2025, description: "Матовое полотно, скрытый багет, 12 точечных светильников. Одна комната и кухня.", beforeAfter: "pair", gallery: 2 },
      { title: "Двухуровневый потолок в гостиной", district: "Центр", areaM2: 45, budgetFrom: 86000, budgetTo: 97000, durationDays: 2, year: 2025, description: "Два уровня с подсветкой по периметру, скрытая гардина, вывод под люстру.", beforeAfter: "pair", gallery: 2 },
      { title: "Глянцевый потолок в детской", district: "Центр", areaM2: 18, budgetFrom: 11000, budgetTo: null, durationDays: 1, year: 2025, description: "Белый глянец, визуально поднимает потолок. Четыре светильника и люстра по центру.", beforeAfter: "none", gallery: 1 },
      { title: "Потолок с подсветкой в кафе «Уют»", district: "Центр", areaM2: 120, budgetFrom: 190000, budgetTo: 215000, durationDays: 2, year: 2024, description: "Ночной монтаж в действующем кафе: матовое полотно, 40 светильников, подсветка барной зоны.", beforeAfter: "pair", gallery: 3 },
      { title: "Замена полотна после затопления", district: "Южный", areaM2: 54, budgetFrom: 18000, budgetTo: null, durationDays: 1, year: 2024, description: "Сняли повреждённое полотно, просушили основание, поставили новое. Соседи оплатили по акту.", beforeAfter: "before", gallery: 1 },
    ],
  },
  {
    slug: "doma-pod-klyuch",
    vertical: "house",
    design: {
      layout: "trust",
      palette: "concrete",
      projectsLayout: "grid",
      heroStyle: "numbers",
      fontPair: "onest-pt",
      accentHue: 24,
      sectionOrder: ["trust", "stages", "services", "reviews", "prices", "faq", "cta"],
    },
    business: {
      name: "СтройДом",
      legalName: "ООО «Демо Строй»",
      inn: "0000000000",
      city: "Москва",
      districts: ["Восточный", "Северный", "Заречный", "Северо-Западный", "Юго-Западный", "Юго-Восточный"],
      phone: normalizePhone("+7 900 000-00-03") ?? "",
      whatsapp: normalizePhone("+7 900 000-00-03") ?? "",
      telegram: "@demo_stroydom",
      email: "demo-stroydom@example.com",
      address: "г. Москва, ул. Примерная, 3",
      workHours: "Пн–Пт, 08:00–18:00",
      yearsOnMarket: 11,
      guarantee: "7 лет на конструктив",
    },
    seo: {
      title: "Строительство домов под ключ в {city} — гарантия 7 лет | СтройДом",
      description: "Строим дома под ключ в {city} и окрестностях: газоблок, каркас, реконструкция фундамента. Проект, смета, договор подряда, допуск СРО. Портфолио сданных домов с бюджетами.",
      keywords: ["строительство домов Москва", "дом под ключ", "газоблок под ключ", "каркасный дом", "строительство с гарантией"],
    },
    contract: {
      guaranteeYears: 7,
      guaranteeText: "7 лет на конструктив, кровлю и фундамент. 3 года на инженерные системы. Гарантия прописана в договоре подряда.",
      paymentTerms: "Оплата по этапам после приёмки с актом. Аванс — только на материалы первой очереди.",
      workTerms: "Сроки фиксируются графиком работ в договоре. При задержке по нашей вине — компенсация 0,3% от стоимости этапа за день.",
    },
    stats: {
      objectsDone: 37,
      yearsOnMarket: 11,
      teamSize: 22,
      districts: ["Восточный", "Северный", "Заречный", "Северо-Западный", "Юго-Западный", "Юго-Восточный"],
    },
    extraServices: [
      { title: "Проектирование дома", description: "Архитектура, конструктив, инженерия; проект под строительство", priceFrom: 900, unit: "за м²" },
      { title: "Кровельные работы", description: "Стропильная система, металлочерепица, водосток", priceFrom: 1800, unit: "за м²" },
    ],
    trustDocs: [
      { title: "Допуск СРО", text: "СРО-С-204-11032016, действует до 2028 года." },
      { title: "Договор подряда", text: "С графиком работ, сметой и гарантийными обязательствами. Присылаем до подписания." },
      { title: "Проектная документация", text: "Раздел КР и архитектурные решения передаём заказчику в печатном виде." },
      { title: "Сертификаты на материалы", text: "Газоблок, кирпич, металлочерепица — сертификаты по каждой партии." },
    ],
    reviews: [
      { author: "Альберт, Восточный", text: "Дом 120 м² из газоблока построили за пять месяцев. График работ в договоре соблюдали, задержек не было. Смета не выросла.", rating: 5, date: "2024-10-05", source: "Яндекс Карты", project: 0 },
      { author: "Лариса, Заречный", text: "Каркасный дом для родителей. Понравилось, что на каждом этапе приглашали на приёмку и показывали скрытые работы.", rating: 5, date: "2025-06-14", source: "2ГИС", project: 1 },
      { author: "Мурат, Северный", text: "Дом с мансардой. Проект делали они же, учли уклон участка. За сезон закрыли контур.", rating: 5, date: "2023-11-22", source: null, project: 2 },
      { author: "Светлана, Северо-Западный", text: "Пристройку-веранду сделали быстро, за 40 дней. Дому 40 лет, аккуратно связали новое с фундаментом.", rating: 4, date: "2025-08-30", source: "Авито", project: 3 },
      { author: "Руслан, Юго-Западный", text: "Укрепляли фундамент старого дома. Работали по проекту усиления, всё объяснили и показали на чертежах.", rating: 5, date: "2024-07-08", source: null, project: 4 },
    ],
    projects: [
      { title: "Дом 120 м² из газоблока в Восточном", district: "Восточный", areaM2: 120, budgetFrom: 5400000, budgetTo: 6200000, durationDays: 160, year: 2024, description: "Ленточный фундамент, газоблок D500, армопояс, металлочерепица, черновая отделка и инженерия.", beforeAfter: "pair", gallery: 3 },
      { title: "Каркасный дом 78 м² в Заречном", district: "Заречный", areaM2: 78, budgetFrom: 2730000, budgetTo: 3100000, durationDays: 95, year: 2025, description: "Свайно-винтовой фундамент, каркас 150×50, утепление 200 мм, вентфасад, готовая чистовая отделка.", beforeAfter: "pair", gallery: 2 },
      { title: "Дом с мансардой 156 м² в Северном", district: "Северный", areaM2: 156, budgetFrom: 7800000, budgetTo: 8900000, durationDays: 210, year: 2023, description: "Два этажа с мансардой, монолитные перекрытия, тёплый пол по первому этажу, котельная.", beforeAfter: "none", gallery: 3 },
      { title: "Пристройка-веранда 24 м² в Северо-Западном", district: "Северо-Западный", areaM2: 24, budgetFrom: 780000, budgetTo: 920000, durationDays: 40, year: 2025, description: "Ленточный фундамент с привязкой к существующему, каркас, остекление, кровля в едином стиле с домом.", beforeAfter: "pair", gallery: 2 },
      { title: "Реконструкция фундамента дома 1980 года", district: "Юго-Западный", areaM2: 90, budgetFrom: 950000, budgetTo: 1150000, durationDays: 30, year: 2024, description: "Усиление ленточного фундамента с подкопкой, торкретирование, новая отмостка и дренаж.", beforeAfter: "before", gallery: 2 },
    ],
  },
];

/** Draws a deterministic placeholder image: no external assets, no font dependency. */
async function writeImage(siteId: string, key: string, hue: number): Promise<string> {
  const directory = path.join(process.cwd(), "public", "uploads", siteId);
  await mkdir(directory, { recursive: true });
  const filename = `${hashInt(`${siteId}:${key}`).toString(16).padStart(8, "0")}.webp`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 42% 40%)"/>
      <stop offset="1" stop-color="hsl(${(hue + 45) % 360} 28% 14%)"/>
    </linearGradient></defs>
    <rect width="1200" height="900" fill="url(#g)"/>
    <circle cx="${160 + ((hue * 7) % 700)}" cy="${200 + ((hue * 11) % 380)}" r="${180 + (hue % 120)}" fill="rgba(255,255,255,0.07)"/>
    <rect x="${90 + ((hue * 13) % 260)}" y="${470 + ((hue * 5) % 180)}" width="${300 + (hue % 200)}" height="220" rx="18" fill="rgba(255,255,255,0.08)"/>
    <rect x="-100" y="${700 + (hue % 90)}" width="1600" height="260" fill="rgba(0,0,0,0.18)" transform="rotate(-6 600 800)"/>
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 78 }).toFile(path.join(directory, filename));
  return `/uploads/${siteId}/${filename}`;
}

type BuiltDemo = {
  input: SiteInput;
  projects: Array<SiteInput["projects"][number] & { beforeUrl: string | null; afterUrl: string | null }>;
};

async function buildDemo(demo: Demo, siteId: string): Promise<BuiltDemo> {
  const config = verticalConfigSchema.parse(getVertical(demo.vertical));
  const images = new Map<string, string>();
  const baseHue = demo.design.accentHue ?? 200;
  async function image(key: string): Promise<string> {
    const cached = images.get(key);
    if (cached) return cached;
    const url = await writeImage(siteId, key, (baseHue + (hashInt(`${demo.slug}:${key}`) % 50) + 360) % 360);
    images.set(key, url);
    return url;
  }

  const services = [
    ...config.defaultServices.map((service, index) => ({
      title: service.title,
      description: service.description,
      priceFrom: service.priceFrom ?? null,
      unit: service.unit ?? null,
      urgent: false,
      sort: index,
    })),
    ...(demo.extraServices ?? []).map((service, index) => ({
      title: service.title,
      description: service.description,
      priceFrom: service.priceFrom ?? null,
      unit: service.unit ?? null,
      urgent: false,
      sort: config.defaultServices.length + index,
    })),
  ];

  const projects = [];
  for (const [index, project] of demo.projects.entries()) {
    const key = `project-${index + 1}`;
    const beforeAfter = project.beforeAfter === "none"
      ? { beforeUrl: null, afterUrl: null }
      : project.beforeAfter === "pair"
        ? { beforeUrl: await image(`${key}-before`), afterUrl: await image(`${key}-after`) }
        : { beforeUrl: await image(`${key}-before`), afterUrl: null };
    const photos = [];
    for (let photoIndex = 0; photoIndex < project.gallery; photoIndex += 1) {
      photos.push({
        url: await image(`${key}-gallery-${photoIndex + 1}`),
        alt: `${project.title} — фото ${photoIndex + 1}`,
        sort: photoIndex,
      });
    }
    projects.push({
      id: `${demo.slug}-prj-${String(index + 1).padStart(2, "0")}`,
      title: project.title,
      district: project.district,
      areaM2: project.areaM2,
      budgetFrom: project.budgetFrom,
      budgetTo: project.budgetTo,
      durationDays: project.durationDays,
      year: project.year,
      description: project.description,
      coverUrl: await image(`${key}-cover`),
      ...beforeAfter,
      sort: index,
      photos,
    });
  }

  const input = siteInputSchema.parse({
    slug: demo.slug,
    vertical: demo.vertical,
    business: demo.business,
    seo: demo.seo,
    design: demo.design,
    faq: config.faqTemplate.map((item) => ({ question: item.q, answer: item.a })),
    contract: demo.contract,
    stats: demo.stats,
    services,
    advantages: config.trustBlocks.map((block) => ({ title: block, text: "", icon: "check" })),
    reviews: demo.reviews.map((review) => ({
      author: review.author,
      text: review.text,
      rating: review.rating,
      date: review.date,
      source: review.source,
      projectId: review.project == null ? null : `${demo.slug}-prj-${String(review.project + 1).padStart(2, "0")}`,
    })),
    photos: [
      { url: await image("hero"), alt: `${demo.business.name} — объект`, kind: "hero", sort: 0 },
    ],
    projects,
    stages: config.defaultStages.map((stage, index) => ({
      title: stage.title,
      description: stage.description,
      duration: stage.duration ?? null,
      sort: index,
    })),
    trustDocs: demo.trustDocs.map((doc, index) => ({ title: doc.title, text: doc.text, imageUrl: null, sort: index })),
  });

  return { input, projects: input.projects };
}

async function upsertDemo(demo: Demo): Promise<{ site: Site; input: SiteInput }> {
  const stub = await db.site.upsert({
    where: { slug: demo.slug },
    update: {},
    create: {
      slug: demo.slug,
      status: "published",
      vertical: demo.vertical,
      business: JSON.stringify(demo.business),
      seo: JSON.stringify(demo.seo),
      design: JSON.stringify(demo.design),
      faq: "[]",
      contract: JSON.stringify(demo.contract),
      stats: JSON.stringify(demo.stats),
    },
  });

  const { input } = await buildDemo(demo, stub.id);

  const site = await db.$transaction(async (tx) => {
    await tx.review.deleteMany({ where: { siteId: stub.id } });
    await tx.service.deleteMany({ where: { siteId: stub.id } });
    await tx.advantage.deleteMany({ where: { siteId: stub.id } });
    await tx.photo.deleteMany({ where: { siteId: stub.id } });
    await tx.project.deleteMany({ where: { siteId: stub.id } });
    await tx.stage.deleteMany({ where: { siteId: stub.id } });
    await tx.trustDoc.deleteMany({ where: { siteId: stub.id } });

    const record = await tx.site.update({
      where: { id: stub.id },
      data: {
        status: "published",
        vertical: input.vertical,
        business: JSON.stringify(input.business),
        seo: JSON.stringify(input.seo),
        design: JSON.stringify(input.design),
        faq: JSON.stringify(input.faq),
        contract: JSON.stringify(input.contract),
        stats: JSON.stringify(input.stats),
      },
    });

    await tx.service.createMany({
      data: input.services.map((item, index) => ({
        id: `${input.slug}-svc-${String(index + 1).padStart(2, "0")}`,
        siteId: record.id,
        title: item.title,
        description: item.description,
        priceFrom: item.priceFrom,
        unit: item.unit,
        urgent: item.urgent,
        sort: item.sort,
      })),
    });

    await tx.advantage.createMany({
      data: input.advantages.map((item, index) => ({
        id: `${input.slug}-adv-${String(index + 1).padStart(2, "0")}`,
        siteId: record.id,
        title: item.title,
        text: item.text,
        icon: item.icon,
      })),
    });

    for (const [index, project] of input.projects.entries()) {
      await tx.project.create({
        data: {
          id: project.id ?? `${input.slug}-prj-${String(index + 1).padStart(2, "0")}`,
          siteId: record.id,
          title: project.title,
          district: project.district,
          areaM2: project.areaM2,
          budgetFrom: project.budgetFrom,
          budgetTo: project.budgetTo,
          durationDays: project.durationDays,
          year: project.year,
          description: project.description,
          coverUrl: project.coverUrl,
          beforeUrl: project.beforeUrl,
          afterUrl: project.afterUrl,
          sort: index,
          photos: {
            create: project.photos.map((photo, photoIndex) => ({
              url: photo.url,
              alt: photo.alt,
              sort: photoIndex,
            })),
          },
        },
      });
    }

    await tx.stage.createMany({
      data: input.stages.map((item, index) => ({
        id: `${input.slug}-stage-${String(index + 1).padStart(2, "0")}`,
        siteId: record.id,
        title: item.title,
        description: item.description,
        duration: item.duration,
        sort: index,
      })),
    });

    await tx.trustDoc.createMany({
      data: input.trustDocs.map((item, index) => ({
        id: `${input.slug}-doc-${String(index + 1).padStart(2, "0")}`,
        siteId: record.id,
        title: item.title,
        text: item.text,
        imageUrl: item.imageUrl,
        sort: index,
      })),
    });

    if (input.reviews.length > 0) {
      await tx.review.createMany({
        data: input.reviews.map((item, index) => ({
          id: `${input.slug}-rev-${String(index + 1).padStart(2, "0")}`,
          siteId: record.id,
          projectId: item.projectId,
          author: item.author,
          text: item.text,
          rating: item.rating,
          date: item.date,
          source: item.source,
        })),
      });
    }

    await tx.photo.createMany({
      data: input.photos.map((item, index) => ({
        id: `${input.slug}-photo-${String(index + 1).padStart(2, "0")}`,
        siteId: record.id,
        url: item.url,
        alt: item.alt,
        kind: item.kind,
        sort: index,
      })),
    });

    return record;
  });

  return { site, input };
}

async function main() {
  const baseUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const results: Array<{ site: Site; input: SiteInput }> = [];

  for (const demo of demos) {
    const result = await upsertDemo(demo);
    results.push(result);
    const { site, input } = result;
    console.log(
      `[seed] ${input.business.name} (${input.vertical}): объектов ${input.projects.length}, услуг ${input.services.length}, этапов ${input.stages.length}`,
    );
    console.log(`       сайт: ${baseUrl}/s/${site.slug}`);
    console.log(`       предпросмотр: ${baseUrl}/admin/sites/${site.id}/preview`);
  }

  console.log(`[seed] Готово: ${results.length} демо-сайта (${results.map(({ site }) => site.slug).join(", ")}). Повторный запуск не создаёт дубликаты.`);
}

main()
  .catch((error: unknown) => {
    console.error("[seed] Ошибка:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
