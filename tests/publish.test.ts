import { describe, expect, it } from "vitest";
import type { SiteView } from "@/lib/site";
import { validatePublication } from "@/lib/validate";
import { makeProject, makeSite } from "./fixture";

const messages = (site: SiteView) => validatePublication(site).blockers.map((issue) => issue.message);

describe("publication validation", () => {
  it.each([
    [{ business: { ...makeSite().business, city: "" } }, "Укажите город перед публикацией"],
    [{ business: { ...makeSite().business, phone: "123" } }, "Укажите корректный телефон перед публикацией"],
    [{ services: [] }, "Добавьте хотя бы одну услугу перед публикацией"],
    [{ projects: [] }, "Добавьте хотя бы один объект с обложкой перед публикацией"],
    [{ projects: [makeProject(0, { coverUrl: "" })] }, "Добавьте хотя бы один объект с обложкой перед публикацией"],
    [{ seo: { ...makeSite().seo, title: "" } }, "Заполните SEO title перед публикацией"],
    [{ seo: { ...makeSite().seo, description: "" } }, "Заполните SEO description перед публикацией"],
  ])("blocks publication and names the field", (patch, message) => {
    expect(messages({ ...makeSite(), ...patch })).toContain(message);
  });

  it("blocks publication until an object with a cover exists", () => {
    expect(messages(makeSite({ projects: [makeProject(0, { coverUrl: "   " })] }))).toEqual(["Добавьте хотя бы один объект с обложкой перед публикацией"]);
  });

  it("lets a site with one object and no reviews through with two warnings", () => {
    const result = validatePublication(makeSite());
    expect(result.blockers).toEqual([]);
    expect(result.warnings).toEqual([
      "Меньше трёх объектов — портфолио выглядит неубедительно",
      "Меньше трёх отзывов — добавьте отзывы клиентов",
    ]);
  });

  it("reports weak content as warnings without blocking", () => {
    const result = validatePublication(makeSite({ stages: [], trustDocs: [], photos: [], projects: [makeProject(0, { beforeUrl: null, afterUrl: null })] }));
    expect(result.blockers).toEqual([]);
    expect(result.warnings).toEqual([
      "Меньше трёх объектов — портфолио выглядит неубедительно",
      "Меньше трёх отзывов — добавьте отзывы клиентов",
      "Нет ни одного этапа работ",
      "Нет ни одного документа в блоке «Допуски»",
      "Ни у одного объекта нет пары фото «до/после»",
      "У главного экрана нет фото",
    ]);
  });

  it("accepts a fully filled site without warnings", () => {
    const projects = [0, 1, 2].map((index) => makeProject(index));
    const reviews = [0, 1, 2].map((index) => ({ id: `review-${index + 1}`, author: `Клиент ${index + 1}`, text: "Всё сделали в срок", rating: 5, date: "2025-05-01", source: null, projectId: null }));
    const result = validatePublication(makeSite({ projects, reviews }));
    expect(result).toEqual({ blockers: [], warnings: [] });
  });
});
