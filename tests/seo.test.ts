import { describe, expect, it } from "vitest";
import { openGraphImage, schemaOpeningHours, structuredData } from "@/lib/seo";
import { templateText } from "@/lib/site";
import { makeSite } from "./fixture";

describe("SEO templates", () => {
  it("substitutes city and service in metadata", () => {
    expect(templateText("{service} в {city}", {
      vertical: "renovation",
      business: { name: "Мастер", city: "Москва", districts: [], phone: "+79000000000" },
      services: [{ title: "Замена смесителя", description: "", priceFrom: null, unit: null, urgent: false, sort: 0 }],
    })).toBe("замена смесителя в Москва");
  });

  it("converts Russian work hours to Schema.org syntax", () => {
    expect(schemaOpeningHours("Ежедневно с 08:00 до 22:00, аварийные вызовы круглосуточно")).toBe("Mo-Su 08:00-22:00");
  });
});

describe("schema.org markup", () => {
  it("uses the vertical schema type and serves services to the city and districts", () => {
    const nodes = structuredData(makeSite());
    const business = nodes[0];
    expect(business["@type"]).toBe("GeneralContractor");
    const services = nodes.filter((node) => node["@type"] === "Service");
    expect(services).toHaveLength(1);
    expect(services[0].areaServed).toEqual([
      { "@type": "City", name: "Москва" },
      { "@type": "City", name: "Центр" },
      { "@type": "City", name: "Северный" },
    ]);
  });

  it("never publishes self-assessed aggregate ratings", () => {
    const markup = JSON.stringify(structuredData(makeSite()));
    expect(markup).not.toContain("AggregateRating");
  });

  it("adds FAQPage only when the FAQ is filled", () => {
    expect(structuredData(makeSite()).some((node) => node["@type"] === "FAQPage")).toBe(false);
    const withFaq = structuredData(makeSite({ faq: [{ question: "Сколько длится ремонт?", answer: "От 30 дней" }] }));
    expect(withFaq.some((node) => node["@type"] === "FAQPage")).toBe(true);
  });

  it("falls back to the first object cover for og:image", () => {
    expect(openGraphImage(makeSite())).toBe("/uploads/site-1/cover-1.webp");
    expect(openGraphImage(makeSite({ seo: { ...makeSite().seo, ogImage: "/uploads/og.webp" } }))).toBe("/uploads/og.webp");
  });
});
