import type { ProjectInput } from "@/lib/schema/site";
import type { SiteView } from "@/lib/site";

export function makeProject(index = 0, overrides: Partial<ProjectInput> = {}): ProjectInput {
  return {
    id: `project-${index + 1}`,
    title: `Объект ${index + 1}`,
    district: "Центр",
    areaM2: 60 + index,
    budgetFrom: 500000 + index * 10000,
    budgetTo: 700000 + index * 10000,
    durationDays: 30 + index,
    year: 2025,
    description: "Полный цикл работ под ключ.",
    coverUrl: `/uploads/site-1/cover-${index + 1}.webp`,
    beforeUrl: `/uploads/site-1/before-${index + 1}.webp`,
    afterUrl: `/uploads/site-1/after-${index + 1}.webp`,
    sort: index,
    photos: [{ id: `photo-${index + 1}`, url: `/uploads/site-1/photo-${index + 1}.webp`, alt: `Фото объекта ${index + 1}`, sort: 0 }],
    ...overrides,
  };
}

/** Minimal site that publishes cleanly: exactly two warnings (few objects, few reviews). */
export function makeSite(overrides: Partial<SiteView> = {}): SiteView {
  return {
    id: "site-1",
    slug: "remont",
    status: "published",
    vertical: "renovation",
    business: { name: "Ремонт", city: "Москва", districts: ["Центр"], phone: "+79000000001", workHours: "Пн–Сб, 09:00–19:00" },
    seo: { title: "Ремонт квартир в {city}", description: "Ремонт под ключ с договором", keywords: [] },
    design: {},
    faq: [],
    contract: { guaranteeYears: 3, guaranteeText: "3 года на работы", paymentTerms: "Оплата по этапам", workTerms: "По договору" },
    stats: { objectsDone: 164, yearsOnMarket: 9, teamSize: 14, districts: ["Центр", "Северный"] },
    services: [{ id: "service-1", title: "Ремонт под ключ", description: "Полный цикл", priceFrom: 40000, unit: "за м²", urgent: false, sort: 0 }],
    advantages: [],
    reviews: [],
    photos: [{ id: "photo-hero", url: "/uploads/site-1/hero.webp", alt: "Объект", kind: "hero", sort: 0 }],
    stages: [{ id: "stage-1", title: "Замер", description: "Выезд и смета", duration: "1 день", sort: 0 }],
    trustDocs: [{ id: "doc-1", title: "Допуск СРО", text: null, imageUrl: null, sort: 0 }],
    projects: [makeProject(0)],
    ...overrides,
  };
}
