"use client";

import { useState, type FormEvent } from "react";
import { formatPhone, normalizePhone } from "@/lib/phone";
import type { SiteView } from "@/lib/site";

type ContactSource = "call" | "whatsapp" | "telegram";

function contactHref(site: SiteView, source: ContactSource): string {
  if (source === "call") return `tel:${site.business.phone}`;
  if (source === "whatsapp") return `https://wa.me/${(site.business.whatsapp || site.business.phone).replace(/\D/g, "")}`;
  return `https://t.me/${(site.business.telegram || "").replace(/^@/, "")}`;
}

export function ContactLink({ site, source, className = "", children }: { site: SiteView; source: ContactSource; className?: string; children: React.ReactNode }) {
  if (source === "telegram" && !site.business.telegram) return null;
  const track = () => {
    const body = JSON.stringify({ slug: site.slug, name: `Клик ${source}`, phone: site.business.phone, message: "Переход по контактной кнопке", source });
    void fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => undefined);
  };
  return <a href={contactHref(site, source)} target={source === "call" ? undefined : "_blank"} rel="noreferrer" className={className} onClick={track}>{children}</a>;
}

export function MobileContactBar({ site }: { site: SiteView }) {
  return <nav aria-label="Быстрые контакты" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-black/10 bg-white/95 p-3 shadow-2xl backdrop-blur md:hidden">
    <ContactLink site={site} source="call" className="flex flex-1 items-center justify-center rounded-xl bg-[var(--site-accent)] px-3 py-3 text-sm font-bold text-[var(--site-bg)]">Позвонить</ContactLink>
    <ContactLink site={site} source="whatsapp" className="flex flex-1 items-center justify-center rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold text-slate-900">WhatsApp</ContactLink>
    <ContactLink site={site} source="telegram" className="flex flex-1 items-center justify-center rounded-xl border border-slate-300 px-3 py-3 text-sm font-bold text-slate-900">Telegram</ContactLink>
  </nav>;
}

export function LeadForm({ site, compact = false }: { site: SiteView; compact?: boolean }) {
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Не удалось отправить заявку");
      setStatus("success");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Ошибка соединения. Позвоните нам.");
      setStatus("error");
    }
  }

  if (status === "success") return <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950"><strong className="block text-lg">Заявка отправлена</strong><p className="mt-2 text-sm">Перезвоним по номеру {formatPhone(phone)} и уточним детали.</p></div>;

  return <form onSubmit={submit} className={compact ? "space-y-3" : "grid gap-4 md:grid-cols-2"}>
    <input type="hidden" name="slug" value={site.slug} />
    <input type="hidden" name="source" value="form" />
    <div className="absolute -left-[10000px]" aria-hidden="true"><label>Компания<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="block"><span className="mb-1.5 block text-sm font-semibold">Ваше имя</span><input className="w-full rounded-xl border border-current/20 bg-[var(--site-surface)] px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--site-accent)]" name="name" minLength={2} maxLength={100} required placeholder="Как к вам обращаться" /></label>
    <label className="block"><span className="mb-1.5 block text-sm font-semibold">Телефон</span><input className="w-full rounded-xl border border-current/20 bg-[var(--site-surface)] px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--site-accent)]" name="phone" type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(normalizePhone(event.target.value) ? formatPhone(event.target.value) : event.target.value)} placeholder="+7 900 000-00-00" /></label>
    <label className="block md:col-span-2"><span className="mb-1.5 block text-sm font-semibold">Что нужно сделать</span><select className="w-full rounded-xl border border-current/20 bg-[var(--site-surface)] px-4 py-3" name="serviceId" defaultValue=""><option value="">Выберите услугу (необязательно)</option>{site.services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</select></label>
    <label className="block md:col-span-2"><span className="mb-1.5 block text-sm font-semibold">Комментарий</span><textarea className="min-h-24 w-full rounded-xl border border-current/20 bg-[var(--site-surface)] px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--site-accent)]" name="message" maxLength={1000} placeholder="Адрес, удобное время, детали проблемы" /></label>
    {error && <p role="alert" className="text-sm font-semibold text-red-600 md:col-span-2">{error}</p>}
    <button disabled={status === "sending"} className="rounded-xl bg-[var(--site-accent)] px-6 py-3.5 font-bold text-[var(--site-bg)] transition hover:brightness-110 md:col-span-2" type="submit">{status === "sending" ? "Отправляем…" : "Оставить заявку"}</button>
    <p className="text-xs text-[var(--site-muted)] md:col-span-2">Нажимая кнопку, вы соглашаетесь на обработку данных для ответа на заявку.</p>
  </form>;
}
