import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createSiteSchema, siteInputSchema, verticalSlugs } from "@/lib/schema/site";
import { normalizeVertical, verticals } from "@/lib/verticals";
import { verticalConfigSchema } from "@/lib/verticals/schema";

const sharedModules = ["index.ts", "types.ts", "schema.ts"];

describe("contractor verticals", () => {
  it("registers exactly eight verticals", () => {
    expect(verticalSlugs).toHaveLength(8);
    expect(Object.keys(verticals)).toEqual(verticalSlugs);
  });

  it.each(Object.entries(verticals))("%s is valid data", (slug, config) => {
    expect(config.slug).toBe(slug);
    expect(verticalConfigSchema.safeParse(config).success).toBe(true);
  });

  it.each(Object.entries(verticals))("%s defines at least three hero templates and services", (_slug, config) => {
    expect(config.heroTemplates.length).toBeGreaterThanOrEqual(3);
    expect(config.defaultServices.length).toBeGreaterThanOrEqual(3);
    expect(config.defaultStages.length).toBeGreaterThanOrEqual(3);
    expect(config.trustBlocks.length).toBeGreaterThanOrEqual(3);
    expect(config.faqTemplate.length).toBeGreaterThanOrEqual(2);
    expect(config.heroTemplates.some((template) => template.includes("{city}") && template.includes("{service}"))).toBe(true);
  });

  it("accepts every registered vertical in the site schema", () => {
    expect(verticalSlugs.every((slug) => verticalConfigSchema.safeParse(verticals[slug]).success)).toBe(true);
  });

  it("needs only one new file plus the registry entry to add a vertical", () => {
    const files = readdirSync(path.join(process.cwd(), "lib", "verticals"))
      .filter((file) => file.endsWith(".ts") && !sharedModules.includes(file));
    expect(files).toHaveLength(Object.keys(verticals).length);
    for (const file of files) {
      const slug = file.replace(/\.ts$/, "");
      expect(verticals[slug]?.slug).toBe(slug);
    }
  });
});

describe("legacy vertical input", () => {
  it("maps T-001 verticals to the contractor ones", () => {
    expect(normalizeVertical("plumber")).toBe("plumbing_system");
    expect(normalizeVertical("electrician")).toBe("plumbing_system");
    expect(normalizeVertical("moving")).toBe("house");
    expect(normalizeVertical("renovation")).toBe("renovation");
  });

  it("accepts a mapped legacy vertical when creating a site", () => {
    const parsed = createSiteSchema.safeParse({ name: "Камилла Компания", slug: "kamilla-kompaniya", vertical: normalizeVertical("plumber") });
    expect(parsed.success).toBe(true);
    expect(parsed.success && parsed.data.vertical).toBe("plumbing_system");
  });

  it("rejects an unknown vertical with a Russian message", () => {
    const parsed = createSiteSchema.safeParse({ name: "Камилла Компания", slug: "kamilla-kompaniya", vertical: "podryadchik" });
    expect(parsed.success).toBe(false);
    expect(parsed.success ? "" : parsed.error.issues[0].message).toBe("Выберите направление из списка");
    const siteParsed = siteInputSchema.shape.vertical.safeParse("podryadchik");
    expect(siteParsed.success).toBe(false);
  });
});
