import { describe, expect, it } from "vitest";
import { hashInt, resolveDesign, shuffleStable } from "@/lib/design/seed";

 describe("design seed", () => {
  it("returns the same design on every call for one slug", () => {
    expect(hashInt("master:layout")).toBe(hashInt("master:layout"));
    expect(resolveDesign("santehnik")).toEqual(resolveDesign("santehnik"));
    expect(shuffleStable(["a", "b", "c", "d"], 42)).toEqual(shuffleStable(["a", "b", "c", "d"], 42));
  });

  it("produces at least three layouts and palettes across 50 slugs", () => {
    const designs = Array.from({ length: 50 }, (_, index) => resolveDesign(`master-${index}`));
    expect(new Set(designs.map((design) => design.layout)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(designs.map((design) => design.palette)).size).toBeGreaterThanOrEqual(3);
  });

  it("uses explicit overrides without changing other dimensions", () => {
    const original = resolveDesign("my-master");
    const changed = resolveDesign("my-master", { palette: "olive" });
    expect(changed.palette).toBe("olive");
    expect(changed.layout).toBe(original.layout);
    expect(changed.fontPair).toBe(original.fontPair);
    expect(changed.sectionOrder).toEqual(original.sectionOrder);
  });
});
