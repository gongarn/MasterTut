import { describe, expect, it } from "vitest";
import { hashInt, resolveDesign, shuffleStable } from "@/lib/design/seed";

describe("design seed", () => {
  it("returns the same design on every call for one slug", () => {
    expect(hashInt("master:layout")).toBe(hashInt("master:layout"));
    expect(resolveDesign("remont-kvartir")).toEqual(resolveDesign("remont-kvartir"));
    expect(shuffleStable(["a", "b", "c", "d"], 42)).toEqual(shuffleStable(["a", "b", "c", "d"], 42));
  });

  it("produces at least three layouts, palettes and object grids across 50 slugs", () => {
    const designs = Array.from({ length: 50 }, (_, index) => resolveDesign(`site-${index}`));
    expect(new Set(designs.map((design) => design.layout)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(designs.map((design) => design.palette)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(designs.map((design) => design.projectsLayout)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(designs.map((design) => design.heroStyle)).size).toBeGreaterThanOrEqual(3);
  });

  it("keeps hero first, projects second and contacts last for every slug", () => {
    for (let index = 0; index < 50; index += 1) {
      const order = resolveDesign(`site-${index}`).sectionOrder;
      expect(order[0]).toBe("hero");
      expect(order[1]).toBe("projects");
      expect(order[order.length - 1]).toBe("contacts");
      expect(new Set(order).size).toBe(order.length);
    }
  });

  it("always uses the slider for the price layout", () => {
    const priceSlugs = Array.from({ length: 50 }, (_, index) => resolveDesign(`site-${index}`))
      .filter((design) => design.layout === "price");
    expect(priceSlugs.length).toBeGreaterThan(0);
    for (const design of priceSlugs) expect(design.projectsLayout).toBe("slider");
  });

  it("uses explicit overrides without changing other dimensions", () => {
    const original = resolveDesign("remont");
    const changed = resolveDesign("remont", { palette: "olive", projectsLayout: "masonry" });
    expect(changed.palette).toBe("olive");
    expect(changed.projectsLayout).toBe("masonry");
    expect(changed.layout).toBe(original.layout);
    expect(changed.fontPair).toBe(original.fontPair);
    expect(changed.heroStyle).toBe(original.heroStyle);
    expect(changed.sectionOrder).toEqual(original.sectionOrder);
  });

  it("applies a custom middle-section order between hero and contacts", () => {
    const design = resolveDesign("remont", { sectionOrder: ["faq", "services", "stages", "prices", "trust", "reviews", "cta"] });
    expect(design.sectionOrder.slice(0, 2)).toEqual(["hero", "projects"]);
    expect(design.sectionOrder.slice(2, 4)).toEqual(["faq", "services"]);
    expect(design.sectionOrder.at(-1)).toBe("contacts");
  });
});
