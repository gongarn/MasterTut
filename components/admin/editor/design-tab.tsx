"use client";

import { resolveDesign } from "@/lib/design/seed";
import type { DesignOverride, SectionName } from "@/lib/schema/site";
import { fontPairOptions, heroStyleOptions, layoutOptions, paletteOptions, projectsLayoutOptions, sectionLabels } from "../labels";
import type { FieldErrors } from "./types";
import { Field, FormSection, Input, Select, cx, clampInt } from "./fields";

export function DesignTab({
  slug,
  value,
  errors,
  onChange,
}: {
  slug: string;
  value: DesignOverride;
  errors: FieldErrors;
  onChange: (patch: Partial<DesignOverride>) => void;
}) {
  const resolved = resolveDesign(slug, value);
  const middle = resolved.sectionOrder.filter((section): section is SectionName => section !== "hero" && section !== "projects" && section !== "contacts");
  const order: SectionName[] = value.sectionOrder ?? middle;

  function moveSection(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ sectionOrder: next });
  }

  return (
    <>
      <FormSection
        title="Оформление"
        description="Если оставить «Авто», стиль подберётся по адресу сайта. Можно зафиксировать понравившийся вариант."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Макет" htmlFor="design-layout" error={errors["design.layout"]}>
            <Select
              id="design-layout"
              value={value.layout ?? ""}
              onChange={(event) =>
                onChange({ layout: (event.target.value || undefined) as DesignOverride["layout"] })
              }
            >
              <option value="">Авто (по slug)</option>
              {layoutOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Палитра" htmlFor="design-palette" error={errors["design.palette"]}>
            <Select
              id="design-palette"
              value={value.palette ?? ""}
              onChange={(event) =>
                onChange({ palette: (event.target.value || undefined) as DesignOverride["palette"] })
              }
            >
              <option value="">Авто (по slug)</option>
              {paletteOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Шрифтовая пара" htmlFor="design-fonts" error={errors["design.fontPair"]}>
            <Select
              id="design-fonts"
              value={value.fontPair ?? ""}
              onChange={(event) =>
                onChange({ fontPair: (event.target.value || undefined) as DesignOverride["fontPair"] })
              }
            >
              <option value="">Авто (по slug)</option>
              {fontPairOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Акцентный оттенок"
            htmlFor="design-hue"
            error={errors["design.accentHue"]}
            hint={`0–359. Сейчас: ${resolved.accentHue}°`}
          >
            <div className="flex items-center gap-3">
              <Input
                id="design-hue"
                type="number"
                min={0}
                max={359}
                value={value.accentHue ?? ""}
                onChange={(event) => onChange({ accentHue: clampInt(event.target.value, 0, 359) })}
                placeholder="Авто"
              />
              <span
                aria-hidden
                className="h-9 w-9 shrink-0 rounded-lg border border-slate-200"
                style={{ backgroundColor: `hsl(${resolved.accentHue} 65% 42%)` }}
              />
            </div>
          </Field>
        </div>
        <p className="mt-4 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
          Значения «Авто» подбираются детерминированно по адресу сайта. Изменение макета или палитры сразу видно в предпросмотре.
        </p>
      </FormSection>

      <FormSection title="Портфолио и первый экран" description="Макет объектов и акцент первого экрана. Тоже подбираются автоматически, но можно зафиксировать.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Сетка объектов" htmlFor="design-projects-layout" error={errors["design.projectsLayout"]}>
            <Select
              id="design-projects-layout"
              value={value.projectsLayout ?? ""}
              onChange={(event) => onChange({ projectsLayout: (event.target.value || undefined) as DesignOverride["projectsLayout"] })}
            >
              <option value="">Авто (по slug)</option>
              {projectsLayoutOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Первый экран" htmlFor="design-hero-style" error={errors["design.heroStyle"]}>
            <Select
              id="design-hero-style"
              value={value.heroStyle ?? ""}
              onChange={(event) => onChange({ heroStyle: (event.target.value || undefined) as DesignOverride["heroStyle"] })}
            >
              <option value="">Авто (по slug)</option>
              {heroStyleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <p className="mt-4 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
          Макет «Цена» всегда показывает объекты слайдером — это часть раскладки.
        </p>
      </FormSection>

      <FormSection
        title="Порядок секций"
        description="Перемещайте блоки сайта стрелками. Каждая секция должна присутствовать ровно один раз."
        action={
          value.sectionOrder ? (
            <button
              type="button"
              onClick={() => onChange({ sectionOrder: undefined })}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              Вернуть авто
            </button>
          ) : (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              Автоматически
            </span>
          )
        }
      >
        <ol className="space-y-2">
          {order.map((section, index) => (
            <li
              key={section}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5"
            >
              <span className="flex items-center gap-3 text-sm text-slate-700">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-slate-100 text-[11px] font-semibold text-slate-500">
                  {index + 1}
                </span>
                {sectionLabels[section]}
              </span>
              <span className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveSection(index, -1)}
                  disabled={index === 0}
                  aria-label={`Поднять секцию «${sectionLabels[section]}»`}
                  className={cx(
                    "grid h-7 w-7 place-items-center rounded-md border border-slate-300 text-sm text-slate-600 transition hover:bg-slate-50",
                    index === 0 && "opacity-40",
                  )}
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(index, 1)}
                  disabled={index === order.length - 1}
                  aria-label={`Опустить секцию «${sectionLabels[section]}»`}
                  className={cx(
                    "grid h-7 w-7 place-items-center rounded-md border border-slate-300 text-sm text-slate-600 transition hover:bg-slate-50",
                    index === order.length - 1 && "opacity-40",
                  )}
                >
                  ↓
                </button>
              </span>
            </li>
          ))}
        </ol>
        {errors["design.sectionOrder"] ? (
          <p className="mt-2 text-xs font-medium text-red-600">{errors["design.sectionOrder"]}</p>
        ) : null}
      </FormSection>
    </>
  );
}
