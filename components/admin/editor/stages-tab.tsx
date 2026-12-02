"use client";

import type { StageInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Textarea } from "./fields";

export function StagesTab({
  items,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  items: StageInput[];
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<StageInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  return (
    <FormSection
      title="Этапы работ"
      description="Таймлайн проекта: что происходит на каждом шаге и сколько это занимает. Порядок этапов — порядок на сайте."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить этап
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Этапы не заполнены"
          description="Покажите, как идёт работа: замер, черновые работы, чистовая отделка, приёмка. Это снимает половину страхов клиента."
          actionLabel="Добавить этап"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Этап {index + 1}</p>
                <RowControls index={index} total={items.length} onMove={onMove} onRemove={onRemove} />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Название" htmlFor={`stage-title-${index}`} error={errors[`stages.${index}.title`]}>
                  <Input id={`stage-title-${index}`} value={item.title} onChange={(event) => onChange(index, { title: event.target.value })} placeholder="Замер и смета" maxLength={160} />
                </Field>
                <Field label="Длительность" htmlFor={`stage-duration-${index}`} error={errors[`stages.${index}.duration`]} hint="Например: 2 дня">
                  <Input id={`stage-duration-${index}`} value={item.duration ?? ""} onChange={(event) => onChange(index, { duration: event.target.value.trim() ? event.target.value : null })} placeholder="2 дня" maxLength={80} />
                </Field>
                <Field label="Описание" htmlFor={`stage-desc-${index}`} error={errors[`stages.${index}.description`]} className="sm:col-span-2">
                  <Textarea id={`stage-desc-${index}`} value={item.description} onChange={(event) => onChange(index, { description: event.target.value })} maxLength={1200} />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </FormSection>
  );
}
