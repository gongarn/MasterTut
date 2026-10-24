import { describe, expect, it } from "vitest";
import { schemaOpeningHours } from "@/lib/seo";
import { templateText } from "@/lib/site";

 describe("SEO templates", () => {
  it("substitutes city and service in metadata", () => {
    expect(templateText("{service} в {city}", {
      vertical: "plumber",
      business: { name: "Мастер", city: "Москва", districts: [], phone: "+79000000000" },
      services: [{ title: "Замена смесителя", description: "", priceFrom: null, unit: null, urgent: false, sort: 0 }],
    })).toBe("замена смесителя в Москва");
  });

  it("converts Russian work hours to Schema.org syntax", () => {
    expect(schemaOpeningHours("Ежедневно с 08:00 до 22:00, аварийные вызовы круглосуточно")).toBe("Mo-Su 08:00-22:00");
  });
});
