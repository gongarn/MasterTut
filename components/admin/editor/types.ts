import type { SiteInput } from "@/lib/schema/site";

export type TabKey = "business" | "services" | "advantages" | "reviews" | "photos" | "seo" | "design";
export type FieldErrors = Record<string, string>;
export type RowKey = "services" | "advantages" | "reviews" | "photos";
export type RowOf<K extends RowKey> = SiteInput[K][number];

export type EditorSite = SiteInput & {
  id: string;
  status: string;
  createdAt?: string;
  updatedAt: string;
};
