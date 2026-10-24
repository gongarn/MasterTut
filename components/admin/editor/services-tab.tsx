"use client";

import type { ServiceInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Textarea, Toggle, clampInt } from "./fields";

export function ServicesTab({
  items,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  items: ServiceInput[];
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<ServiceInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  return (
    <FormSection
      title="Услуги"
      description="Список услуг с ценами. Хотя бы одна услуга нужна для публикации сайта."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить услугу
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Услуг пока нет"
          description="Добавьте первую услугу: название, описание и цену. Она сразу появится на сайте."
          actionLabel="Добавить услугу"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Услуга {index + 1}
                </p>
                <RowControls
                  index={index}
                  total={items.length}
                  onMove={onMove}
                  onRemove={onRemove}
                  disabled={items.length === 1 && index === 0}
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Название" htmlFor={`service-title-${index}`} error={errors[`services.${index}.title`]} className="sm:col-span-2">
                  <Input
                    id={`service-title-${index}`}
                    value={item.title}
                    onChange={(event) => onChange(index, { title: event.target.value })}
                    placeholder="Замена смесителя"
                    maxLength={180}
                  />
                </Field>
                <Field label="Описание" htmlFor={`service-desc-${index}`} error={errors[`services.${index}.description`]} className="sm:col-span-2">
                  <Textarea
                    id={`service-desc-${index}`}
                    value={item.description}
                    onChange={(event) => onChange(index, { description: event.target.value })}
                    placeholder="Что входит в услугу, сроки и особенности"
                    maxLength={1200}
                  />
                </Field>
                <Field label="Цена от, ₽" htmlFor={`service-price-${index}`} error={errors[`services.${index}.priceFrom`]} hint="Оставьте пустым, если цена договорная">
                  <Input
                    id={`service-price-${index}`}
                    type="number"
                    min={0}
                    value={item.priceFrom ?? ""}
                    onChange={(event) => onChange(index, { priceFrom: clampInt(event.target.value, 0, 100000000) ?? null })}
                    placeholder="1500"
                  />
                </Field>
                <Field label="Единица" htmlFor={`service-unit-${index}`} error={errors[`services.${index}.unit`]} hint="Например: м², час, выезд">
                  <Input
                    id={`service-unit-${index}`}
                    value={item.unit ?? ""}
                    onChange={(event) => onChange(index, { unit: event.target.value.trim() ? event.target.value : null })}
                    placeholder="выезд"
                    maxLength={50}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Toggle
                    checked={item.urgent}
                    onChange={(urgent) => onChange(index, { urgent })}
                    label="Срочная услуга"
                    hint="Покажем отметку «Срочно» — для вызовов в течение часа."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </FormSection>
  );
}
