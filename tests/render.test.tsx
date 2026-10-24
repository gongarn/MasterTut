import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteRenderer } from "@/components/site/site-renderer";
import type { SiteView } from "@/lib/site";

const site: SiteView = {
  id: "site-1",
  slug: "test-master",
  status: "published",
  vertical: "plumber",
  business: { name: "Сантехник Илья", city: "Москва", districts: ["Центр"], phone: "+79000000000", workHours: "Ежедневно, 08:00–22:00" },
  seo: { title: "Сантехник", description: "Устранение протечек", keywords: [] },
  design: {},
  faq: [],
  services: [{ id: "service-1", title: "Устранение протечки", description: "Найдём место и заменим повреждённый участок", priceFrom: null, unit: null, urgent: false, sort: 0 }],
  advantages: [],
  reviews: [],
  photos: [],
};

afterEach(cleanup);

describe("public layouts", () => {
  it.each(["classic", "bold", "minimal"] as const)("renders %s with minimal data", (layout) => {
    const { container } = render(<SiteRenderer site={{ ...site, design: { layout } }} />);
    expect(screen.getAllByText("Сантехник Илья").length).toBeGreaterThan(0);
    expect(screen.getAllByText("+7 900 000-00-00").length).toBeGreaterThan(0);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });
});
