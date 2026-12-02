"use client";

import type { ReviewInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Select, Textarea } from "./fields";

const ratingLabels: Record<number, string> = {
  1: "1 — плохо",
  2: "2 — так себе",
  3: "3 — нормально",
  4: "4 — хорошо",
  5: "5 — отлично",
};

export function ReviewsTab({
  items,
  projects,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  items: ReviewInput[];
  projects: Array<{ id: string; title: string }>;
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<ReviewInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  return (
    <FormSection
      title="Отзывы"
      description="Реальные отзывы клиентов. Не добавляйте вымышленные — доверие важнее количества."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить отзыв
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Отзывов пока нет"
          description="Добавьте отзыв клиента: автора, текст, оценку и дату. Блок появится на сайте."
          actionLabel="Добавить отзыв"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Отзыв {index + 1}
                </p>
                <RowControls index={index} total={items.length} onMove={onMove} onRemove={onRemove} />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Автор" htmlFor={`review-author-${index}`} error={errors[`reviews.${index}.author`]}>
                  <Input
                    id={`review-author-${index}`}
                    value={item.author}
                    onChange={(event) => onChange(index, { author: event.target.value })}
                    placeholder="Анна, Центральный район"
                    maxLength={120}
                  />
                </Field>
                <Field label="Оценка" htmlFor={`review-rating-${index}`} error={errors[`reviews.${index}.rating`]}>
                  <Select
                    id={`review-rating-${index}`}
                    value={String(item.rating)}
                    onChange={(event) => onChange(index, { rating: Number(event.target.value) })}
                  >
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <option key={rating} value={rating}>
                        {ratingLabels[rating]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Дата" htmlFor={`review-date-${index}`} error={errors[`reviews.${index}.date`]} hint="Например: 2026-03-14 или «март 2026»">
                  <Input
                    id={`review-date-${index}`}
                    value={item.date}
                    onChange={(event) => onChange(index, { date: event.target.value })}
                    placeholder="2026-03-14"
                    maxLength={30}
                  />
                </Field>
                <Field label="Источник" htmlFor={`review-source-${index}`} error={errors[`reviews.${index}.source`]} hint="Необязательно: Яндекс, Авито, 2ГИС">
                  <Input
                    id={`review-source-${index}`}
                    value={item.source ?? ""}
                    onChange={(event) => onChange(index, { source: event.target.value.trim() ? event.target.value : null })}
                    placeholder="Яндекс Карты"
                    maxLength={80}
                  />
                </Field>
                <Field
                  label="Объект"
                  htmlFor={`review-project-${index}`}
                  error={errors[`reviews.${index}.projectId`]}
                  hint={projects.length === 0 ? "Сначала сохраните хотя бы один объект" : "Необязательно: привязать отзыв к объекту"}
                  className="sm:col-span-2"
                >
                  <Select
                    id={`review-project-${index}`}
                    value={item.projectId ?? ""}
                    onChange={(event) => onChange(index, { projectId: event.target.value || null })}
                    disabled={projects.length === 0}
                  >
                    <option value="">Без привязки</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title || "Объект без названия"}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Текст отзыва" htmlFor={`review-text-${index}`} error={errors[`reviews.${index}.text`]} className="sm:col-span-2">
                  <Textarea
                    id={`review-text-${index}`}
                    value={item.text}
                    onChange={(event) => onChange(index, { text: event.target.value })}
                    placeholder="Что сделали, как прошла работа, что понравилось клиенту"
                    maxLength={1800}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </FormSection>
  );
}
