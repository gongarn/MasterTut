"use client";

import { useState } from "react";
import type { PhotoInput } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, RowControls, Select, cx } from "./fields";
import { collectIssues, readApiJson } from "../api-client";

const kindOptions = [
  { value: "hero", label: "Главное фото" },
  { value: "work", label: "Работа" },
  { value: "master", label: "Мастер" },
];

const maxSize = 5 * 1024 * 1024;
const allowedTypes: Record<string, true> = {
  "image/jpeg": true,
  "image/png": true,
  "image/webp": true,
};

export function PhotosTab({
  siteId,
  items,
  errors,
  onChange,
  onAdd,
  onRemove,
  onMove,
}: {
  siteId: string;
  items: PhotoInput[];
  errors: FieldErrors;
  onChange: (index: number, patch: Partial<PhotoInput>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
}) {
  const [uploading, setUploading] = useState<number | null>(null);
  const [uploadErrors, setUploadErrors] = useState<Record<number, string>>({});

  async function upload(index: number, file: File | undefined) {
    if (!file || uploading !== null) return;

    if (!allowedTypes[file.type]) {
      setUploadErrors((current) => ({ ...current, [index]: "Поддерживаются только JPG, PNG и WebP." }));
      return;
    }
    if (file.size > maxSize) {
      setUploadErrors((current) => ({ ...current, [index]: "Файл больше 5 МБ. Сожмите изображение и повторите." }));
      return;
    }

    setUploading(index);
    setUploadErrors((current) => ({ ...current, [index]: "" }));

    try {
      const formData = new FormData();
      formData.set("siteId", siteId);
      formData.set("file", file);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const body = await readApiJson(response);

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        const collected = collectIssues(body);
        setUploadErrors((current) => ({
          ...current,
          [index]: collected.messages[0] ?? "Не удалось загрузить изображение.",
        }));
        return;
      }

      const url = typeof body.url === "string" ? body.url : "";
      if (!url) {
        setUploadErrors((current) => ({ ...current, [index]: "Сервер не вернул адрес изображения." }));
        return;
      }
      onChange(index, { url });
    } catch {
      setUploadErrors((current) => ({
        ...current,
        [index]: "Не удалось связаться с сервером. Повторите попытку.",
      }));
    } finally {
      setUploading(null);
    }
  }

  return (
    <FormSection
      title="Фотографии"
      description="Чтобы заменить изображение, нажмите «Загрузить файл» в его карточке. JPG/PNG/WebP до 5 МБ конвертируются в WebP с максимальной стороной 1600 px. После замены сохраните сайт."
      action={
        <button type="button" onClick={onAdd} className="btn-primary px-3.5 py-2 text-xs">
          + Добавить фото
        </button>
      }
    >
      {items.length === 0 ? (
        <EmptyState
          title="Фотографий пока нет"
          description="Добавьте хотя бы одно фото работы. Изображение до 5 МБ в формате JPG, PNG или WebP."
          actionLabel="Добавить фото"
          onAction={onAdd}
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => {
            const isUploading = uploading === index;
            const uploadError = uploadErrors[index];
            return (
              <div key={`${item.id ?? "new"}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Фото {index + 1}
                  </p>
                  <RowControls
                    index={index}
                    total={items.length}
                    onMove={onMove}
                    onRemove={onRemove}
                    disabled={isUploading}
                  />
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[112px_minmax(0,1fr)]">
                  <div className="flex h-[84px] w-28 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {item.url ? (
                      <img src={item.url} alt={item.alt || "Фотография"} className="h-full w-full object-cover" />
                    ) : (
                      <span className="px-2 text-center text-[11px] text-slate-400">Нет изображения</span>
                    )}
                  </div>

                  <div className="space-y-4">
                    <Field label="Адрес изображения" htmlFor={`photo-url-${index}`} error={errors[`photos.${index}.url`]}>
                      <Input
                        id={`photo-url-${index}`}
                        value={item.url}
                        onChange={(event) => onChange(index, { url: event.target.value })}
                        placeholder="Загрузите файл или вставьте ссылку"
                        maxLength={1000}
                      />
                    </Field>

                    <div className="flex flex-wrap items-center gap-3">
                      <label
                        className={cx(
                          "inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50",
                          isUploading && "pointer-events-none opacity-55",
                        )}
                      >
                        {isUploading ? "Загружаем…" : "Загрузить файл"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(event) => {
                            void upload(index, event.target.files?.[0]);
                            event.target.value = "";
                          }}
                        />
                      </label>
                      <p className="text-xs text-slate-500">JPG, PNG или WebP · до 5 МБ</p>
                    </div>

                    {uploadError ? <p className="text-xs font-medium text-red-600">{uploadError}</p> : null}
                  </div>

                  <Field label="Описание (alt)" htmlFor={`photo-alt-${index}`} error={errors[`photos.${index}.alt`]} className="sm:col-span-2">
                    <Input
                      id={`photo-alt-${index}`}
                      value={item.alt}
                      onChange={(event) => onChange(index, { alt: event.target.value })}
                      placeholder="Например: монтаж смесителя в ванной"
                      maxLength={240}
                    />
                  </Field>

                  <Field label="Тип фотографии" htmlFor={`photo-kind-${index}`} error={errors[`photos.${index}.kind`]} className="sm:col-span-2 sm:max-w-xs">
                    <Select
                      id={`photo-kind-${index}`}
                      value={item.kind}
                      onChange={(event) => onChange(index, { kind: event.target.value as PhotoInput["kind"] })}
                    >
                      {kindOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </FormSection>
  );
}
