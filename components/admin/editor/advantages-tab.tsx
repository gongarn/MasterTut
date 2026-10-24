"use client";

import type { AdvantageInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Select, Textarea } from "./fields";

const iconOptions = [
  { value: "check", label: "Галочка" },
  { value: "clock", label: "Часы" },
  { value: "shield", label: "Щит / гарантия" },
  { value: "ruble", label: "Рубль / цена" },
  { value: "wrench", label: "Инструмент" },
  { value: "truck", label: "Доставка" },
  { value: "star", label: "Звезда" },
  { value: "home", label: "Дом" },
  { value: "sparkles", label: "Чистота" },
  { value: "team", label: "Команда" },
];

export function AdvantagesTab({
  items,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  items: AdvantageInput[];
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<AdvantageInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  return (
    <FormSection
      title="Преимущества"
      description="Короткие аргументы в пользу вашей компании: опыт, гарантия, скорость."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить преимущество
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Преимуществ пока нет"
          description="Расскажите, почему клиенту стоит выбрать вас. Например: «Приезжаем за 30 минут»."
          actionLabel="Добавить преимущество"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Преимущество {index + 1}
                </p>
                <RowControls index={index} total={items.length} onMove={onMove} onRemove={onRemove} />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
                <Field label="Заголовок" htmlFor={`adv-title-${index}`} error={errors[`advantages.${index}.title`]}>
                  <Input
                    id={`adv-title-${index}`}
                    value={item.title}
                    onChange={(event) => onChange(index, { title: event.target.value })}
                    placeholder="Выезд за 30 минут"
                    maxLength={160}
                  />
                </Field>
                <Field label="Иконка" htmlFor={`adv-icon-${index}`} error={errors[`advantages.${index}.icon`]}>
                  <Select
                    id={`adv-icon-${index}`}
                    value={item.icon}
                    onChange={(event) => onChange(index, { icon: event.target.value })}
                  >
                    {iconOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                    {iconOptions.every((option) => option.value !== item.icon) ? (
                      <option value={item.icon}>{item.icon}</option>
                    ) : null}
                  </Select>
                </Field>
                <Field label="Описание" htmlFor={`adv-text-${index}`} error={errors[`advantages.${index}.text`]} className="sm:col-span-2">
                  <Textarea
                    id={`adv-text-${index}`}
                    value={item.text}
                    onChange={(event) => onChange(index, { text: event.target.value })}
                    placeholder="Одно-два предложения, которые раскрывают преимущество"
                    maxLength={800}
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
