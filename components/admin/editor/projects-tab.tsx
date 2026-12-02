"use client";

import { useState } from "react";
import type { ProjectInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Textarea, cx, clampInt } from "./fields";
import { uploadImage } from "./upload";

function ImageSlot({
  id,
  label,
  siteId,
  value,
  error,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  siteId: string;
  value: string | null;
  error?: string;
  hint?: string;
  onChange: (url: string | null) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function pick(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    setProblem("");
    const result = await uploadImage(siteId, file);
    setBusy(false);
    if ("error" in result) {
      setProblem(result.error);
      return;
    }
    onChange(result.url);
  }

  return (
    <div className="min-w-0">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="flex items-start gap-3">
        <div className="grid h-[64px] w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="px-2 text-center text-[10px] text-slate-400">Нет фото</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <Input id={id} value={value ?? ""} onChange={(event) => onChange(event.target.value.trim() ? event.target.value : null)} placeholder="Загрузите файл или вставьте ссылку" maxLength={1000} />
          <div className="flex flex-wrap items-center gap-2">
            <label className={cx("inline-flex cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50", busy && "pointer-events-none opacity-55")}>
              {busy ? "Загружаем…" : "Загрузить файл"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={busy}
                onChange={(event) => {
                  void pick(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            {value ? (
              <button type="button" onClick={() => onChange(null)} className="text-[11px] font-semibold text-slate-500 hover:text-red-600">Очистить</button>
            ) : null}
          </div>
        </div>
      </div>
      {problem ? <p className="mt-1.5 text-xs font-medium text-red-600">{problem}</p> : error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function ProjectsTab({
  siteId,
  items,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  siteId: string;
  items: ProjectInput[];
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<ProjectInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  return (
    <FormSection
      title="Объекты"
      description="Главный блок сайта: сданные объекты с фото, площадью, бюджетом и сроком. Для публикации нужен хотя бы один объект с обложкой."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить объект
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Объектов пока нет"
          description="Добавьте первый объект: название, обложку, район, площадь и бюджет. Объект — главное доказательство опыта подрядчика."
          actionLabel="Добавить объект"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-5">
          {items.map((item, index) => (
            <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Объект {index + 1}</p>
                <RowControls index={index} total={items.length} onMove={onMove} onRemove={onRemove} />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Название" htmlFor={`project-title-${index}`} error={errors[`projects.${index}.title`]} className="sm:col-span-2">
                  <Input id={`project-title-${index}`} value={item.title} onChange={(event) => onChange(index, { title: event.target.value })} placeholder="Ремонт трёшки в Центре" maxLength={180} />
                </Field>

                <Field label="Район" htmlFor={`project-district-${index}`} error={errors[`projects.${index}.district`]}>
                  <Input id={`project-district-${index}`} value={item.district ?? ""} onChange={(event) => onChange(index, { district: event.target.value.trim() ? event.target.value : null })} placeholder="Центр" maxLength={80} />
                </Field>
                <Field label="Площадь, м²" htmlFor={`project-area-${index}`} error={errors[`projects.${index}.areaM2`]}>
                  <Input id={`project-area-${index}`} type="number" min={0} value={item.areaM2 ?? ""} onChange={(event) => onChange(index, { areaM2: clampInt(event.target.value, 0, 1000000) ?? null })} placeholder="62" />
                </Field>
                <Field label="Бюджет от, ₽" htmlFor={`project-budget-from-${index}`} error={errors[`projects.${index}.budgetFrom`]}>
                  <Input id={`project-budget-from-${index}`} type="number" min={0} value={item.budgetFrom ?? ""} onChange={(event) => onChange(index, { budgetFrom: clampInt(event.target.value, 0, 100000000) ?? null })} placeholder="700000" />
                </Field>
                <Field label="Бюджет до, ₽" htmlFor={`project-budget-to-${index}`} error={errors[`projects.${index}.budgetTo`]} hint="Можно оставить пустым">
                  <Input id={`project-budget-to-${index}`} type="number" min={0} value={item.budgetTo ?? ""} onChange={(event) => onChange(index, { budgetTo: clampInt(event.target.value, 0, 100000000) ?? null })} placeholder="900000" />
                </Field>
                <Field label="Срок, дней" htmlFor={`project-duration-${index}`} error={errors[`projects.${index}.durationDays`]}>
                  <Input id={`project-duration-${index}`} type="number" min={0} value={item.durationDays ?? ""} onChange={(event) => onChange(index, { durationDays: clampInt(event.target.value, 0, 3650) ?? null })} placeholder="45" />
                </Field>
                <Field label="Год сдачи" htmlFor={`project-year-${index}`} error={errors[`projects.${index}.year`]}>
                  <Input id={`project-year-${index}`} type="number" min={1980} max={2100} value={item.year ?? ""} onChange={(event) => onChange(index, { year: clampInt(event.target.value, 1980, 2100) ?? null })} placeholder="2025" />
                </Field>

                <Field label="Описание" htmlFor={`project-desc-${index}`} error={errors[`projects.${index}.description`]} className="sm:col-span-2" hint="Что сделали, какие материалы, что было сложного">
                  <Textarea id={`project-desc-${index}`} value={item.description} onChange={(event) => onChange(index, { description: event.target.value })} maxLength={3000} />
                </Field>

                <ImageSlot
                  id={`project-cover-${index}`}
                  label="Обложка"
                  siteId={siteId}
                  value={item.coverUrl}
                  error={errors[`projects.${index}.coverUrl`]}
                  hint="Без обложки объект не пройдёт проверку публикации."
                  onChange={(coverUrl) => onChange(index, { coverUrl: coverUrl ?? "" })}
                />
                <ImageSlot
                  id={`project-before-${index}`}
                  label="Фото «до»"
                  siteId={siteId}
                  value={item.beforeUrl}
                  error={errors[`projects.${index}.beforeUrl`]}
                  onChange={(beforeUrl) => onChange(index, { beforeUrl })}
                />
                <ImageSlot
                  id={`project-after-${index}`}
                  label="Фото «после»"
                  siteId={siteId}
                  value={item.afterUrl}
                  error={errors[`projects.${index}.afterUrl`]}
                  hint="Пара «до/после» показывает слайдер сравнения."
                  onChange={(afterUrl) => onChange(index, { afterUrl })}
                />
              </div>

              <div className="mt-5 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Галерея объекта</p>
                  <button
                    type="button"
                    onClick={() => onChange(index, { photos: [...item.photos, { url: "", alt: item.title || "Фото объекта", sort: item.photos.length }] })}
                    className="btn-secondary px-2.5 py-1.5 text-[11px]"
                  >
                    + Фото
                  </button>
                </div>
                {item.photos.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">Обложки достаточно, галерея — по желанию.</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {item.photos.map((photo, photoIndex) => (
                      <div key={`${photo.id ?? "new"}-${photoIndex}`} className="rounded-lg border border-slate-200 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-slate-500">Фото {photoIndex + 1}</span>
                          <button
                            type="button"
                            onClick={() => onChange(index, { photos: item.photos.filter((_, rowIndex) => rowIndex !== photoIndex) })}
                            className="text-[11px] font-semibold text-red-600 hover:text-red-700"
                          >
                            Удалить
                          </button>
                        </div>
                        <div className="mt-2 grid gap-3 sm:grid-cols-2">
                          <ImageSlot
                            id={`project-photo-url-${index}-${photoIndex}`}
                            label="Изображение"
                            siteId={siteId}
                            value={photo.url}
                            error={errors[`projects.${index}.photos.${photoIndex}.url`]}
                            onChange={(url) => onChange(index, { photos: item.photos.map((row, rowIndex) => rowIndex === photoIndex ? { ...row, url: url ?? "" } : row) })}
                          />
                          <Field label="Описание (alt)" htmlFor={`project-photo-alt-${index}-${photoIndex}`} error={errors[`projects.${index}.photos.${photoIndex}.alt`]}>
                            <Input
                              id={`project-photo-alt-${index}-${photoIndex}`}
                              value={photo.alt}
                              onChange={(event) => onChange(index, { photos: item.photos.map((row, rowIndex) => rowIndex === photoIndex ? { ...row, alt: event.target.value } : row) })}
                              maxLength={240}
                            />
                          </Field>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </FormSection>
  );
}
