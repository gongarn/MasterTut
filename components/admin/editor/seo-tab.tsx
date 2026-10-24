"use client";

import type { FaqItem, Seo } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { EmptyState, Field, FormSection, Input, TagInput, Textarea } from "./fields";

export function SeoTab({
  value,
  faq,
  errors,
  onChange,
  onFaqChange,
  onFaqAdd,
  onFaqRemove,
}: {
  value: Seo;
  faq: FaqItem[];
  errors: FieldErrors;
  onChange: (patch: Partial<Seo>) => void;
  onFaqChange: (index: number, patch: Partial<FaqItem>) => void;
  onFaqAdd: () => void;
  onFaqRemove: (index: number) => void;
}) {
  return (
    <>
      <FormSection title="SEO и соцсети" description="Как сайт выглядит в поиске и при отправке ссылки в мессенджере.">
        <div className="grid gap-4">
          <Field
            label="SEO title"
            htmlFor="seo-title"
            error={errors["seo.title"]}
            hint={`${value.title.length} / 180 символов. Обязателен для публикации.`}
          >
            <Input
              id="seo-title"
              value={value.title}
              onChange={(event) => onChange({ title: event.target.value })}
              placeholder="Сантехник в Москве — вызов за 30 минут"
              maxLength={180}
            />
          </Field>
          <Field
            label="SEO description"
            htmlFor="seo-description"
            error={errors["seo.description"]}
            hint={`${value.description.length} / 320 символов. Обязателен для публикации.`}
          >
            <Textarea
              id="seo-description"
              value={value.description}
              onChange={(event) => onChange({ description: event.target.value })}
              placeholder="Коротко опишите услуги, город и преимущества. Этот текст показывается в результатах поиска."
              maxLength={320}
            />
          </Field>
          <Field
            label="Ключевые слова"
            htmlFor="seo-keywords"
            error={errors["seo.keywords"]}
            hint="Добавьте фразы по одной. Не более 30."
          >
            <TagInput
              id="seo-keywords"
              values={value.keywords}
              onChange={(keywords) => onChange({ keywords })}
              placeholder="сантехник москва"
              max={30}
            />
          </Field>
          <Field label="Изображение для соцсетей (og:image)" htmlFor="seo-og" error={errors["seo.ogImage"]} hint="Ссылка на картинку или адрес загруженного файла">
            <Input
              id="seo-og"
              value={value.ogImage ?? ""}
              onChange={(event) => onChange({ ogImage: event.target.value })}
              placeholder="/uploads/site-id/photo.webp"
              maxLength={1000}
            />
          </Field>
          <Field label="ID Яндекс.Метрики" htmlFor="seo-metrika" error={errors["seo.metrikaId"]} hint="Только цифры. Необязательно.">
            <Input
              id="seo-metrika"
              value={value.metrikaId ?? ""}
              onChange={(event) => onChange({ metrikaId: event.target.value.replace(/\D/g, "") })}
              placeholder="12345678"
              inputMode="numeric"
              maxLength={20}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Вопросы и ответы"
        description="Блок FAQ на сайте: частые вопросы клиентов и короткие ответы."
        action={
          <button type="button" onClick={onFaqAdd} className="btn-secondary px-3.5 py-2 text-xs">
            + Добавить вопрос
          </button>
        }
      >
        {faq.length === 0 ? (
          <EmptyState
            title="Вопросов пока нет"
            description="Добавьте 3–5 частых вопросов: выезд, оплата, гарантия. Это помогает клиентам решиться."
            actionLabel="Добавить вопрос"
            onAction={onFaqAdd}
          />
        ) : (
          <div className="space-y-3">
            {faq.map((item, index) => (
              <div key={`${index}-${item.question.slice(0, 12)}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Вопрос {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => onFaqRemove(index)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                  >
                    Удалить
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  <Field label="Вопрос" htmlFor={`faq-question-${index}`} error={errors[`faq.${index}.question`]}>
                    <Input
                      id={`faq-question-${index}`}
                      value={item.question}
                      onChange={(event) => onFaqChange(index, { question: event.target.value })}
                      placeholder="Сколько стоит выезд мастера?"
                      maxLength={200}
                    />
                  </Field>
                  <Field label="Ответ" htmlFor={`faq-answer-${index}`} error={errors[`faq.${index}.answer`]}>
                    <Textarea
                      id={`faq-answer-${index}`}
                      value={item.answer}
                      onChange={(event) => onFaqChange(index, { answer: event.target.value })}
                      placeholder="Выезд и диагностика бесплатны при заказе работ."
                      maxLength={1500}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </FormSection>
    </>
  );
}
