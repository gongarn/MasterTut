"use client";

import { useState } from "react";
import type { TrustDocInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Textarea } from "./fields";
import { uploadImage } from "./upload";

function DocImage({ siteId, id, value, error, onChange }: { siteId: string; id: string; value: string | null; error?: string; onChange: (url: string | null) => void }) {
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
    <Field label="Изображение документа" htmlFor={id} error={problem || error} hint="Необязательно: скан или фото допуска">
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="text-[10px] text-slate-400">Нет</span>}
        </div>
        <Input id={id} value={value ?? ""} onChange={(event) => onChange(event.target.value.trim() ? event.target.value : null)} placeholder="Ссылка или загрузка" maxLength={1000} />
        <label className="inline-flex shrink-0 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">
          {busy ? "…" : "Файл"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ""; }} />
        </label>
      </div>
    </Field>
  );
}

export function TrustDocsTab({
  siteId,
  items,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  siteId: string;
  items: TrustDocInput[];
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<TrustDocInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  return (
    <FormSection
      title="Допуски и документы"
      description="Договор, СРО, лицензии, сертификаты материалов. Карточки из этого списка видит клиент, который боится, что его кинут."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить документ
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Документов пока нет"
          description="Добавьте 2–3 документа: договор подряда, допуск СРО, сертификаты. Это предупреждение, публикацию оно не блокирует."
          actionLabel="Добавить документ"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Документ {index + 1}</p>
                <RowControls index={index} total={items.length} onMove={onMove} onRemove={onRemove} />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Название" htmlFor={`doc-title-${index}`} error={errors[`trustDocs.${index}.title`]}>
                  <Input id={`doc-title-${index}`} value={item.title} onChange={(event) => onChange(index, { title: event.target.value })} placeholder="Допуск СРО" maxLength={160} />
                </Field>
                <Field label="Пояснение" htmlFor={`doc-text-${index}`} error={errors[`trustDocs.${index}.text`]} hint="Номер допуска, срок действия">
                  <Textarea id={`doc-text-${index}`} value={item.text ?? ""} onChange={(event) => onChange(index, { text: event.target.value.trim() ? event.target.value : null })} maxLength={1200} />
                </Field>
                <div className="sm:col-span-2">
                  <DocImage siteId={siteId} id={`doc-image-${index}`} value={item.imageUrl} error={errors[`trustDocs.${index}.imageUrl`]} onChange={(imageUrl) => onChange(index, { imageUrl })} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </FormSection>
  );
}
