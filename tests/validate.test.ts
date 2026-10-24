import { describe, expect, it } from "vitest";
import { validatePublication } from "@/lib/validate";
import type { SiteInput } from "@/lib/schema/site";

const valid: Pick<SiteInput, "business" | "seo" | "services"> = {
  business: { name: "Мастер", city: "Москва", districts: [], phone: "+79000000000" },
  seo: { title: "Сантехник в Москве", description: "Приедем через 40 минут", keywords: [] },
  services: [{ title: "Устранение протечки", description: "", priceFrom: 1000, unit: null, urgent: false, sort: 0 }],
};

describe("publication validation", () => {
  it.each([
    [{ business: { ...valid.business, phone: "" } }, "Укажите корректный телефон перед публикацией"],
    [{ business: { ...valid.business, city: "" } }, "Укажите город перед публикацией"],
    [{ services: [] }, "Добавьте хотя бы одну услугу перед публикацией"],
    [{ seo: { ...valid.seo, title: "" } }, "Заполните SEO title перед публикацией"],
  ])("rejects incomplete publication with a specific error", (patch, error) => {
    expect(validatePublication({ ...valid, ...patch })).toContain(error);
  });

  it("accepts complete publication data", () => {
    expect(validatePublication(valid)).toEqual([]);
  });
});
