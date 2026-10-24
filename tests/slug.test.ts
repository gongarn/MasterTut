import { describe, expect, it } from "vitest";
import { sanitizeSlugInput, slugify } from "@/lib/slug";

describe("slug normalization", () => {
  it("replaces underscores with a valid separator", () => {
    expect(sanitizeSlugInput("santehnik_07")).toBe("santehnik-07");
  });

  it("transliterates Russian names", () => {
    expect(slugify("Сантехник Юг")).toBe("santehnik-yug");
  });

  it("removes unsupported symbols and duplicate separators", () => {
    expect(slugify("  Мастер__07!!! ")).toBe("master-07");
  });

  it("keeps a trailing separator while the user is typing", () => {
    expect(sanitizeSlugInput("master-")).toBe("master-");
  });
});
