import type { SiteInput } from "@/lib/schema/site";

export type TabKey = "business" | "contract" | "projects" | "stages" | "trust" | "services" | "advantages" | "reviews" | "photos" | "seo" | "design";
export type FieldErrors = Record<string, string>;
export type RowKey = "services" | "advantages" | "reviews" | "photos" | "projects" | "stages" | "trustDocs";
export type RowOf<K extends RowKey> = SiteInput[K][number];

export type EditorSite = SiteInput & {
  id: string;
  status: string;
  createdAt?: string;
  updatedAt: string;
};
