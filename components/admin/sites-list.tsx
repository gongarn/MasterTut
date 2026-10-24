"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CopySiteLink } from "./copy-site-link";
import { StatusBadge } from "./status-badge";
import { verticalLabel } from "./labels";
import { collectIssues, readApiJson, readSiteId } from "./api-client";

export type SiteRow = {
  id: string;
  slug: string;
  name: string;
  status: string;
  vertical: string;
  updatedAt: string;
  services: number;
  leads: number;
};

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function SitesList({ sites }: { sites: SiteRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function changeStatus(site: SiteRow) {
    if (busyId) return;
    setBusyId(site.id);
    setErrors((current) => ({ ...current, [site.id]: [] }));

    try {
      const action = site.status === "published" ? "unpublish" : "publish";
      const response = await fetch(`/api/admin/sites/${site.id}/${action}`, { method: "POST" });
      const body = await readApiJson(response);

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        const collected = collectIssues(body);
        setErrors((current) => ({ ...current, [site.id]: collected.messages }));
        return;
      }

      router.refresh();
    } catch {
      setErrors((current) => ({
        ...current,
        [site.id]: ["Не удалось связаться с сервером. Повторите попытку."],
      }));
    } finally {
      setBusyId(null);
    }
  }

  async function cloneSite(site: SiteRow) {
    if (busyId) return;
    setBusyId(site.id);
    setErrors((current) => ({ ...current, [site.id]: [] }));

    try {
      const response = await fetch(`/api/admin/sites/${site.id}/clone`, { method: "POST" });
      const body = await readApiJson(response);

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        const collected = collectIssues(body);
        setErrors((current) => ({ ...current, [site.id]: collected.messages }));
        return;
      }

      const clonedId = readSiteId(body);
      if (clonedId) {
        router.push(`/admin/sites/${clonedId}`);
      } else {
        router.refresh();
      }
    } catch {
      setErrors((current) => ({
        ...current,
        [site.id]: ["Не удалось связаться с сервером. Повторите попытку."],
      }));
    } finally {
      setBusyId(null);
    }
  }

  if (sites.length === 0) {
    return (
      <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-10 text-center">
        <p className="text-sm font-semibold text-slate-700">Сайтов пока нет</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
          Создайте первый сайт в форме на этой странице — он сразу откроется в редакторе.
        </p>
      </div>
    );
  }

  return (
    <ul className="mt-4 divide-y divide-slate-100">
      {sites.map((site) => {
        const busy = busyId === site.id;
        const rowErrors = errors[site.id] ?? [];
        return (
          <li key={site.id} className="py-4 first:pt-2 last:pb-0">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/sites/${site.id}`}
                    className="truncate text-base font-semibold text-slate-900 transition hover:text-teal-700"
                  >
                    {site.name}
                  </Link>
                  <StatusBadge status={site.status} />
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {verticalLabel(site.vertical)} · <span className="font-mono text-[13px]">/s/{site.slug}</span>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Услуг: {site.services} · Заявок: {site.leads} · Изменён {dateFormatter.format(new Date(site.updatedAt))}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/sites/${site.id}`} className="btn-secondary px-3 py-2 text-xs">
                  Открыть
                </Link>
                {site.status === "published" ? (
                  <>
                    <CopySiteLink slug={site.slug} />
                    <a
                    href={`/s/${site.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    На сайте
                    </a>
                  </>
                ) : null}
                <button
                  type="button"
                  onClick={() => void changeStatus(site)}
                  disabled={busy}
                  className={
                    site.status === "published"
                      ? "btn-danger px-3 py-2 text-xs"
                      : "btn-primary px-3 py-2 text-xs"
                  }
                >
                  {busy
                    ? "Подождите…"
                    : site.status === "published"
                      ? "Снять с публикации"
                      : "Опубликовать"}
                </button>
                <button
                  type="button"
                  onClick={() => void cloneSite(site)}
                  disabled={busy}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  Клонировать
                </button>
              </div>
            </div>

            {rowErrors.length > 0 ? (
              <div role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5">
                {rowErrors.map((message) => (
                  <p key={message} className="text-xs font-medium text-red-700">
                    {message}
                  </p>
                ))}
                <Link
                  href={`/admin/sites/${site.id}`}
                  className="mt-1 inline-flex text-xs font-semibold text-red-800 underline-offset-2 hover:underline"
                >
                  Открыть редактор и исправить
                </Link>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
