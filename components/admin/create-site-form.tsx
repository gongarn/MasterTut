"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Vertical } from "@/lib/schema/site";
import { sanitizeSlugInput, slugify } from "@/lib/slug";
import { verticalOptions } from "./labels";
import { collectIssues, readApiJson, readSiteId } from "./api-client";

export function CreateSiteForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [vertical, setVertical] = useState<Vertical>("renovation");
  // Если вкладка пережила деплой, в состоянии может остаться вертикаль, которой больше нет в списке:
  // <select> показал бы первый пункт, а на сервер ушло бы старое значение.
  const verticalValue = verticalOptions.some((option) => option.value === vertical) ? vertical : verticalOptions[0].value;
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});

  function changeName(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessages([]);
    setFields({});

    try {
      const response = await fetch("/api/admin/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), slug: slug.trim(), vertical: verticalValue }),
      });
      const body = await readApiJson(response);

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        const collected = collectIssues(body);
        setMessages(collected.messages);
        setFields(collected.fields);
        return;
      }

      const siteId = readSiteId(body);
      if (siteId) {
        router.push(`/admin/sites/${siteId}`);
      } else {
        router.refresh();
      }
    } catch {
      setMessages(["Не удалось связаться с сервером. Проверьте соединение и повторите."]);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="admin-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Новый сайт</h2>
          <p className="mt-1 text-sm text-slate-500">Укажите название, адрес и направление — редактор откроется сразу.</p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="new-site-name" className="field-label">
            Название бизнеса
          </label>
          <input
            id="new-site-name"
            value={name}
            onChange={(event) => changeName(event.target.value)}
            className={`field-input ${fields.name ? "border-red-300" : ""}`}
            placeholder="Например, Сантехника Петрова"
            maxLength={120}
            required
          />
          {fields.name ? <p className="mt-1.5 text-xs font-medium text-red-600">{fields.name}</p> : null}
        </div>

        <div>
          <label htmlFor="new-site-slug" className="field-label">
            Адрес сайта (slug)
          </label>
          <input
            id="new-site-slug"
            value={slug}
            onChange={(event) => {
              setSlug(sanitizeSlugInput(event.target.value));
              setSlugTouched(true);
            }}
            className={`field-input font-mono text-[13px] ${fields.slug ? "border-red-300" : ""}`}
            placeholder="santehnika-petrova"
            minLength={2}
            maxLength={80}
            required
          />
          {fields.slug ? (
            <p className="mt-1.5 text-xs font-medium text-red-600">{fields.slug}</p>
          ) : (
            <p className="mt-1.5 text-xs text-slate-500">Только строчные латинские буквы, цифры и дефисы. Русские буквы и подчёркивания заменяются автоматически.</p>
          )}
        </div>

        <div>
          <label htmlFor="new-site-vertical" className="field-label">
            Направление
          </label>
          <select
            id="new-site-vertical"
            value={verticalValue}
            onChange={(event) => setVertical(event.target.value as Vertical)}
            className="field-input"
          >
            {verticalOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {messages.length > 0 ? (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5">
            {messages.map((message) => (
              <p key={message} className="text-xs font-medium text-red-700">
                {message}
              </p>
            ))}
          </div>
        ) : null}

        <button type="submit" className="btn-primary w-full" disabled={pending || !name.trim() || slug.trim().length < 2}>
          {pending ? "Создаём сайт…" : "Создать сайт"}
        </button>
      </form>
    </section>
  );
}
