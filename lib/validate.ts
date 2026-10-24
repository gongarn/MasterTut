import { normalizePhone } from "@/lib/phone";
import type { SiteInput } from "@/lib/schema/site";

export function validatePublication(site: Pick<SiteInput, "business" | "seo" | "services">): string[] {
  const errors: string[] = [];
  if (!normalizePhone(site.business.phone)) errors.push("Укажите корректный телефон перед публикацией");
  if (!site.business.city.trim()) errors.push("Укажите город перед публикацией");
  if (site.services.length === 0) errors.push("Добавьте хотя бы одну услугу перед публикацией");
  if (!site.seo.title.trim()) errors.push("Заполните SEO title перед публикацией");
  if (!site.seo.description.trim()) errors.push("Заполните SEO description перед публикацией");
  return errors;
}
