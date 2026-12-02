"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sanitizeSlugInput, slugify } from "@/lib/slug";
import type { Business, Contract, DesignOverride, FaqItem, Seo, SiteInput, Stats, Vertical } from "@/lib/schema/site";
import { validatePublication } from "@/lib/validate";
import { CopySiteLink } from "@/components/admin/copy-site-link";
import { StatusBadge } from "@/components/admin/status-badge";
import { verticalLabel, verticalOptions } from "@/components/admin/labels";
import { collectIssues, readApiJson, type ApiErrorBody } from "@/components/admin/api-client";
import type { EditorSite, FieldErrors, RowKey, TabKey } from "./editor/types";
import { cx } from "./editor/fields";
import { BusinessTab } from "./editor/business-tab";
import { ServicesTab } from "./editor/services-tab";
import { AdvantagesTab } from "./editor/advantages-tab";
import { ReviewsTab } from "./editor/reviews-tab";
import { PhotosTab } from "./editor/photos-tab";
import { SeoTab } from "./editor/seo-tab";
import { DesignTab } from "./editor/design-tab";
import { ProjectsTab } from "./editor/projects-tab";
import { StagesTab } from "./editor/stages-tab";
import { TrustDocsTab } from "./editor/trust-docs-tab";
import { ContractTab } from "./editor/contract-tab";

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: "business", label: "Бизнес" },
  { key: "projects", label: "Объекты" },
  { key: "stages", label: "Этапы" },
  { key: "trust", label: "Допуски" },
  { key: "contract", label: "Гарантии" },
  { key: "services", label: "Услуги" },
  { key: "advantages", label: "Преимущества" },
  { key: "reviews", label: "Отзывы" },
  { key: "photos", label: "Фотографии" },
  { key: "seo", label: "SEO" },
  { key: "design", label: "Дизайн" },
];

function siteInputFrom(site: EditorSite): SiteInput {
  return {
    slug: site.slug,
    vertical: site.vertical,
    business: site.business,
    seo: site.seo,
    design: site.design,
    faq: site.faq,
    contract: site.contract,
    stats: site.stats,
    services: site.services,
    advantages: site.advantages,
    reviews: site.reviews,
    photos: site.photos,
    projects: site.projects,
    stages: site.stages,
    trustDocs: site.trustDocs,
  };
}

function normalizeForm(value: SiteInput): SiteInput {
  return {
    ...value,
    services: value.services.map((item, index) => ({ ...item, sort: index })),
    photos: value.photos.map((item, index) => ({ ...item, sort: index })),
    projects: value.projects.map((item, index) => ({ ...item, sort: index })),
    stages: value.stages.map((item, index) => ({ ...item, sort: index })),
    trustDocs: value.trustDocs.map((item, index) => ({ ...item, sort: index })),
  };
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

type Problem = { title: string; messages: string[] };

export function SiteEditor({ site }: { site: EditorSite }) {
  const router = useRouter();
  const [form, setForm] = useState<SiteInput>(() => siteInputFrom(site));
  const [baseline, setBaseline] = useState(() => JSON.stringify(siteInputFrom(site)));
  const [status, setStatus] = useState(site.status);
  const [tab, setTab] = useState<TabKey>("business");
  const [saving, setSaving] = useState(false);
  const [problems, setProblems] = useState<Problem | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [flash, setFlash] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const dirty = JSON.stringify(form) !== baseline;

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function applyFailure(response: Response, body: ApiErrorBody, title: string): boolean {
    if (response.status === 401) {
      window.location.href = "/admin/login";
      return false;
    }
    const collected = collectIssues(body);
    setProblems({
      title,
      messages: collected.messages.length > 0 ? collected.messages : ["Повторите попытку позже."],
    });
    setErrors(collected.fields);
    setFlash(null);
    return false;
  }

  async function requestStatus(action: "publish" | "unpublish", failureTitle: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/admin/sites/${site.id}/${action}`, { method: "POST" });
      const body = await readApiJson(response);
      if (!response.ok) return applyFailure(response, body, failureTitle);

      setStatus(action === "publish" ? "published" : "draft");
      setProblems(null);
      setErrors({});
      setFlash({
        kind: "ok",
        text: action === "publish" ? "Сайт опубликован и доступен клиентам." : "Сайт снят с публикации.",
      });
      router.refresh();
      return true;
    } catch {
      setProblems({
        title: "Ошибка сети",
        messages: ["Не удалось связаться с сервером. Проверьте соединение и повторите."],
      });
      setFlash(null);
      return false;
    }
  }

  async function persist(mode: "save" | "publish") {
    if (saving) return;
    setProblems(null);
    setFlash(null);

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug) || form.slug.length < 2 || form.slug.length > 80) {
      const message = "Адрес сайта: строчные латинские буквы, цифры и дефисы, от 2 до 80 символов.";
      setErrors({ slug: message });
      setProblems({ title: "Проверьте адрес сайта", messages: [message] });
      return;
    }

    if (mode === "publish" && !dirty) {
      setSaving(true);
      await requestStatus("publish", "Опубликовать не удалось");
      setSaving(false);
      return;
    }

    setSaving(true);
    const payload = normalizeForm(form);

    try {
      const response = await fetch(`/api/admin/sites/${site.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await readApiJson(response);

      if (!response.ok) {
        applyFailure(response, body, "Не удалось сохранить изменения");
        return;
      }

      setForm(payload);
      setBaseline(JSON.stringify(payload));
      setErrors({});

      if (mode === "publish") {
        const published = await requestStatus("publish", "Сайт сохранён, но опубликовать не удалось");
        if (!published) return;
      } else {
        setFlash({ kind: "ok", text: "Изменения сохранены." });
        router.refresh();
      }
    } catch {
      setProblems({
        title: "Ошибка сети",
        messages: ["Не удалось связаться с сервером. Проверьте соединение и повторите."],
      });
    } finally {
      setSaving(false);
    }
  }

  async function unpublish() {
    if (saving) return;
    setSaving(true);
    setProblems(null);
    setFlash(null);
    await requestStatus("unpublish", "Не удалось снять сайт с публикации");
    setSaving(false);
  }

  function update<K extends keyof SiteInput>(key: K, value: SiteInput[K]) {
    setForm((current) => ({ ...current, [key]: value }) as SiteInput);
  }

  function updateRow<K extends RowKey>(key: K, index: number, patch: Partial<SiteInput[K][number]>) {
    setForm((current) => {
      const rows = current[key] as Array<SiteInput[RowKey][number]>;
      const next = rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row));
      return { ...current, [key]: next } as SiteInput;
    });
  }

  function addRow(key: RowKey) {
    setForm((current) => {
      if (key === "services") {
        return {
          ...current,
          services: [
            ...current.services,
            { title: "", description: "", priceFrom: null, unit: null, urgent: false, sort: current.services.length },
          ],
        };
      }
      if (key === "advantages") {
        return {
          ...current,
          advantages: [...current.advantages, { title: "", text: "", icon: "check" }],
        };
      }
      if (key === "reviews") {
        return {
          ...current,
          reviews: [
            ...current.reviews,
            { author: "", text: "", rating: 5, date: todayIso(), source: null, projectId: null },
          ],
        };
      }
      if (key === "projects") {
        return {
          ...current,
          projects: [
            ...current.projects,
            { title: "", district: null, areaM2: null, budgetFrom: null, budgetTo: null, durationDays: null, year: null, description: "", coverUrl: "", beforeUrl: null, afterUrl: null, sort: current.projects.length, photos: [] },
          ],
        };
      }
      if (key === "stages") {
        return {
          ...current,
          stages: [...current.stages, { title: "", description: "", duration: null, sort: current.stages.length }],
        };
      }
      if (key === "trustDocs") {
        return {
          ...current,
          trustDocs: [...current.trustDocs, { title: "", text: null, imageUrl: null, sort: current.trustDocs.length }],
        };
      }
      return {
        ...current,
        photos: [
          ...current.photos,
          { url: "", alt: "", kind: "work", sort: current.photos.length },
        ],
      };
    });
  }

  function removeRow(key: RowKey, index: number) {
    setForm((current) => {
      const rows = current[key] as Array<SiteInput[RowKey][number]>;
      return { ...current, [key]: rows.filter((_, rowIndex) => rowIndex !== index) } as SiteInput;
    });
  }

  function moveRow(key: RowKey, index: number, delta: number) {
    setForm((current) => {
      const rows = current[key] as Array<SiteInput[RowKey][number]>;
      const target = index + delta;
      if (target < 0 || target >= rows.length) return current;
      const next = [...rows];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, [key]: next } as SiteInput;
    });
  }

  function faqChange(index: number, patch: Partial<FaqItem>) {
    updateRowList("faq", index, patch);
  }

  function updateRowList<K extends "faq">(key: K, index: number, patch: Partial<SiteInput[K][number]>) {
    setForm((current) => {
      const rows = current[key] as Array<SiteInput[K][number]>;
      const next = rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row));
      return { ...current, [key]: next } as SiteInput;
    });
  }

  const tabCount: Partial<Record<TabKey, number>> = {
    projects: form.projects.length,
    stages: form.stages.length,
    trust: form.trustDocs.length,
    services: form.services.length,
    advantages: form.advantages.length,
    reviews: form.reviews.length,
    photos: form.photos.length,
  };
  const publication = validatePublication(form);
  const verticalValue = verticalOptions.some((option) => option.value === form.vertical) ? form.vertical : verticalOptions[0].value;

  return (
    <div>
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0">
          <Link href="/admin" className="text-sm font-medium text-teal-700 transition hover:text-teal-800">
            ← Все сайты
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 truncate text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {form.business.name || "Сайт без названия"}
            </h1>
            <StatusBadge status={status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {verticalLabel(form.vertical)} ·{" "}
            <span className="font-mono text-[13px]">{form.slug ? `/s/${form.slug}` : "slug не задан"}</span>
            <span className="mt-1 block text-xs text-slate-400">Изменения сохраняйте отдельно: опубликованный сайт обновится после «Сохранить». Готовую ссылку можно скопировать и передать клиенту.</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === "published" && !dirty ? <CopySiteLink slug={form.slug} className="btn-secondary" /> : null}
          <Link
            href={`/admin/sites/${site.id}/preview`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
            title="Предпросмотр сохранённой версии сайта"
          >
            Предпросмотр
          </Link>
          <button type="button" onClick={() => void persist("save")} disabled={saving || !dirty} className="btn-secondary">
            {saving ? "Сохраняем…" : "Сохранить"}
          </button>
          {status === "published" ? (
            <button type="button" onClick={() => void unpublish()} disabled={saving} className="btn-danger">
              Снять с публикации
            </button>
          ) : (
            <button type="button" onClick={() => void persist("publish")} disabled={saving} className="btn-primary">
              Опубликовать
            </button>
          )}
        </div>
      </div>

      {flash ? (
        <div
          role="status"
          className={cx(
            "mt-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3",
            flash.kind === "ok" ? "border-teal-200 bg-teal-50 text-teal-900" : "border-red-200 bg-red-50 text-red-800",
          )}
        >
          <p className="text-sm font-medium">{flash.text}</p>
          <button
            type="button"
            onClick={() => setFlash(null)}
            aria-label="Закрыть уведомление"
            className="text-sm leading-none opacity-60 transition hover:opacity-100"
          >
            ×
          </button>
        </div>
      ) : null}

      {problems ? (
        <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-semibold text-red-800">{problems.title}</p>
          <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-xs text-red-700">
            {problems.messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {publication.warnings.length > 0 || publication.blockers.length > 0 ? (
        <div role="note" aria-label="Готовность к публикации" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-900">
            {publication.blockers.length > 0
              ? "Публикация заблокирована, пока не исправлено"
              : "Сайт можно публиковать, но наполнение слабое"}
          </p>
          <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-xs text-amber-800">
            {publication.blockers.map((issue) => (
              <li key={issue.message} className="font-semibold">{issue.message}</li>
            ))}
            {publication.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="admin-card mt-6 overflow-hidden">
        <div className="grid gap-4 border-b border-slate-200 px-5 py-4 sm:grid-cols-2 sm:px-6">
          <div>
            <label htmlFor="site-slug" className="field-label">
              Адрес сайта (slug)
            </label>
            <input
              id="site-slug"
              value={form.slug}
              onChange={(event) => update("slug", sanitizeSlugInput(event.target.value))}
              onBlur={() => update("slug", slugify(form.slug))}
              className={cx("field-input font-mono text-[13px]", errors["slug"] && "border-red-300")}
              maxLength={80}
            />
            {errors["slug"] ? (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors["slug"]}</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">Строчные латинские буквы, цифры и дефисы.</p>
            )}
          </div>
          <div>
            <label htmlFor="site-vertical" className="field-label">
              Направление
            </label>
            <select
              id="site-vertical"
              value={verticalValue}
              onChange={(event) => update("vertical", event.target.value as Vertical)}
              className="field-input"
            >
              {verticalOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              {dirty ? "Есть несохранённые изменения." : "Все изменения сохранены."}
            </p>
          </div>
        </div>

        <div className="border-b border-slate-200 px-2 sm:px-4">
          <nav className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Разделы редактора">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                id={`tab-${item.key}`}
                aria-selected={tab === item.key}
                aria-controls={`panel-${item.key}`}
                onClick={() => setTab(item.key)}
                className={cx(
                  "flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-sm font-medium transition",
                  tab === item.key
                    ? "border-teal-600 text-teal-800"
                    : "border-transparent text-slate-500 hover:text-slate-800",
                )}
              >
                {item.label}
                {tabCount[item.key] !== undefined ? (
                  <span
                    className={cx(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      tab === item.key ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500",
                    )}
                  >
                    {tabCount[item.key]}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} key={tab}>
          {tab === "business" ? (
            <BusinessTab
              value={form.business}
              errors={errors}
              onChange={(patch: Partial<Business>) => update("business", { ...form.business, ...patch })}
            />
          ) : null}

          {tab === "projects" ? (
            <ProjectsTab
              siteId={site.id}
              items={form.projects}
              errors={errors}
              onChange={(index, patch) => updateRow("projects", index, patch)}
              onAdd={() => addRow("projects")}
              onRemove={(index) => removeRow("projects", index)}
              onMove={(index, delta) => moveRow("projects", index, delta)}
            />
          ) : null}

          {tab === "stages" ? (
            <StagesTab
              items={form.stages}
              errors={errors}
              onChange={(index, patch) => updateRow("stages", index, patch)}
              onAdd={() => addRow("stages")}
              onRemove={(index) => removeRow("stages", index)}
              onMove={(index, delta) => moveRow("stages", index, delta)}
            />
          ) : null}

          {tab === "trust" ? (
            <TrustDocsTab
              siteId={site.id}
              items={form.trustDocs}
              errors={errors}
              onChange={(index, patch) => updateRow("trustDocs", index, patch)}
              onAdd={() => addRow("trustDocs")}
              onRemove={(index) => removeRow("trustDocs", index)}
              onMove={(index, delta) => moveRow("trustDocs", index, delta)}
            />
          ) : null}

          {tab === "contract" ? (
            <ContractTab
              contract={form.contract}
              stats={form.stats}
              errors={errors}
              onContractChange={(patch: Partial<Contract>) => update("contract", { ...form.contract, ...patch })}
              onStatsChange={(patch: Partial<Stats>) => update("stats", { ...form.stats, ...patch })}
            />
          ) : null}

          {tab === "services" ? (
            <ServicesTab
              items={form.services}
              errors={errors}
              onChange={(index, patch) => updateRow("services", index, patch)}
              onAdd={() => addRow("services")}
              onRemove={(index) => removeRow("services", index)}
              onMove={(index, delta) => moveRow("services", index, delta)}
            />
          ) : null}

          {tab === "advantages" ? (
            <AdvantagesTab
              items={form.advantages}
              errors={errors}
              onChange={(index, patch) => updateRow("advantages", index, patch)}
              onAdd={() => addRow("advantages")}
              onRemove={(index) => removeRow("advantages", index)}
              onMove={(index, delta) => moveRow("advantages", index, delta)}
            />
          ) : null}

          {tab === "reviews" ? (
            <ReviewsTab
              items={form.reviews}
              projects={form.projects.flatMap((project) => (project.id ? [{ id: project.id, title: project.title }] : []))}
              errors={errors}
              onChange={(index, patch) => updateRow("reviews", index, patch)}
              onAdd={() => addRow("reviews")}
              onRemove={(index) => removeRow("reviews", index)}
              onMove={(index, delta) => moveRow("reviews", index, delta)}
            />
          ) : null}

          {tab === "photos" ? (
            <PhotosTab
              siteId={site.id}
              items={form.photos}
              errors={errors}
              onChange={(index, patch) => updateRow("photos", index, patch)}
              onAdd={() => addRow("photos")}
              onRemove={(index) => removeRow("photos", index)}
              onMove={(index, delta) => moveRow("photos", index, delta)}
            />
          ) : null}

          {tab === "seo" ? (
            <SeoTab
              value={form.seo}
              faq={form.faq}
              errors={errors}
              onChange={(patch: Partial<Seo>) => update("seo", { ...form.seo, ...patch })}
              onFaqChange={faqChange}
              onFaqAdd={() => update("faq", [...form.faq, { question: "", answer: "" }])}
              onFaqRemove={(index) => update("faq", form.faq.filter((_, itemIndex) => itemIndex !== index))}
            />
          ) : null}

          {tab === "design" ? (
            <DesignTab
              slug={form.slug}
              value={form.design}
              errors={errors}
              onChange={(patch: Partial<DesignOverride>) => update("design", { ...form.design, ...patch })}
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium text-slate-600">
              {dirty ? "Не забудьте сохранить изменения." : "Все изменения сохранены."}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">Предпросмотр показывает последнюю сохранённую версию.</p>
          </div>
          <button
            type="button"
            onClick={() => void persist("save")}
            disabled={saving || !dirty}
            className="btn-primary"
          >
            {saving ? "Сохраняем…" : "Сохранить изменения"}
          </button>
        </div>
      </div>
    </div>
  );
}
