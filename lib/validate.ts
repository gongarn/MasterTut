import { normalizePhone } from "@/lib/phone";
import type { SiteInput } from "@/lib/schema/site";

export type PublicationIssue = { path: string; message: string };
export type PublicationCheck = { blockers: PublicationIssue[]; warnings: string[] };

type PublicationSource = Pick<SiteInput, "business" | "seo" | "services" | "projects" | "stages" | "trustDocs" | "reviews" | "photos">;

/** Blockers stop publication; warnings only inform the admin. */
export function validatePublication(site: PublicationSource): PublicationCheck {
  const blockers: PublicationIssue[] = [];
  if (!site.business.city.trim()) blockers.push({ path: "business.city", message: "Укажите город перед публикацией" });
  if (!normalizePhone(site.business.phone)) blockers.push({ path: "business.phone", message: "Укажите корректный телефон перед публикацией" });
  if (site.services.length === 0) blockers.push({ path: "services", message: "Добавьте хотя бы одну услугу перед публикацией" });
  if (!site.projects.some((project) => project.coverUrl.trim())) {
    blockers.push({ path: "projects", message: "Добавьте хотя бы один объект с обложкой перед публикацией" });
  }
  if (!site.seo.title.trim()) blockers.push({ path: "seo.title", message: "Заполните SEO title перед публикацией" });
  if (!site.seo.description.trim()) blockers.push({ path: "seo.description", message: "Заполните SEO description перед публикацией" });

  const warnings: string[] = [];
  if (site.projects.length < 3) warnings.push("Меньше трёх объектов — портфолио выглядит неубедительно");
  if (site.reviews.length < 3) warnings.push("Меньше трёх отзывов — добавьте отзывы клиентов");
  if (site.stages.length === 0) warnings.push("Нет ни одного этапа работ");
  if (site.trustDocs.length === 0) warnings.push("Нет ни одного документа в блоке «Допуски»");
  if (!site.projects.some((project) => project.beforeUrl && project.afterUrl)) {
    warnings.push("Ни у одного объекта нет пары фото «до/после»");
  }
  if (!site.photos.some((photo) => photo.kind === "hero")) warnings.push("У главного экрана нет фото");

  return { blockers, warnings };
}
