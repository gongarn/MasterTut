import type { Metadata } from "next";
import Link from "next/link";
import { telegramConfigured } from "@/lib/telegram";
import { db } from "@/lib/db";
import { businessSchema, parseJson } from "@/lib/schema/site";
import { CreateSiteForm } from "@/components/admin/create-site-form";
import { LeadsTable, type LeadView } from "@/components/admin/leads-table";
import { SitesList, type SiteRow } from "@/components/admin/sites-list";

export const metadata: Metadata = { title: "Сайты — админка МастерТут" };
export const dynamic = "force-dynamic";

function businessName(raw: string, fallback: string): string {
  try {
    return parseJson(raw, businessSchema).name || fallback;
  } catch {
    return fallback;
  }
}

export default async function AdminDashboardPage() {
  const [sites, leads, leadTotal] = await Promise.all([
    db.site.findMany({
      include: { _count: { select: { services: true, leads: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    db.lead.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { site: { select: { id: true, slug: true, business: true } } },
    }),
    db.lead.count(),
  ]);

  const siteRows: SiteRow[] = sites.map((site) => ({
    id: site.id,
    slug: site.slug,
    name: businessName(site.business, site.slug),
    status: site.status,
    vertical: site.vertical,
    updatedAt: site.updatedAt.toISOString(),
    services: site._count.services,
    leads: site._count.leads,
  }));

  const leadRows: LeadView[] = leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    message: lead.message,
    source: lead.source,
    createdAt: lead.createdAt.toISOString(),
    siteId: lead.site.id,
    siteSlug: lead.site.slug,
    siteName: businessName(lead.site.business, lead.site.slug),
  }));

  const published = siteRows.filter((site) => site.status === "published").length;
  const drafts = siteRows.length - published;
  const telegramReady = telegramConfigured() && Boolean(process.env.TELEGRAM_WEBHOOK_SECRET?.trim());

  const stats = [
    { label: "Всего сайтов", value: siteRows.length, hint: drafts > 0 ? `${drafts} в черновиках` : "Все опубликованы" },
    { label: "Опубликовано", value: published, hint: "Доступны клиентам" },
    { label: "Заявок", value: leadTotal, hint: "Со всех сайтов" },
  ];

  return (
    <div className="admin-container">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">МастерТут / админка</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Сайты мастеров</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Создавайте сайты, управляйте контентом и публикацией. Заявки со всех сайтов собираются внизу страницы.
          </p>
        </div>
        <Link href="/" className="btn-secondary self-start">
          На главную
        </Link>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="admin-card px-5 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
            <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
          </div>
        ))}
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="admin-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">Все сайты</h2>
              <p className="mt-1 text-sm text-slate-500">Откройте сайт, чтобы отредактировать контент и опубликовать изменения.</p>
            </div>
          </div>
          <SitesList sites={siteRows} />
        </section>

        <aside className="order-first space-y-6 xl:order-none">
          <CreateSiteForm />
          <section className="admin-card p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-900">Заявки в Telegram</h2>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${telegramReady ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                {telegramReady ? "Подключено" : "Не настроено"}
              </span>
            </div>
            {telegramReady ? (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Отправьте боту <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">/start</code> — он покажет Chat ID. Укажите его в настройках сайта на вкладке «Бизнес». Без ID сайта заявки идут в общий <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">TELEGRAM_CHAT_ID</code>.
              </p>
            ) : (
              <div className="mt-3 text-sm leading-6 text-slate-600">
                <p>Добавьте в <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">.env.production</code> токен и секрет webhook:</p>
                <code className="mt-2 block break-all rounded-lg bg-slate-950 px-3 py-2 text-[11px] text-slate-100">TELEGRAM_BOT_TOKEN=123456:ABC...<br />TELEGRAM_WEBHOOK_SECRET=...</code>
                <p className="mt-2">После перезапуска отправьте боту <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">/start</code> — он выдаст Chat ID.</p>
              </div>
            )}
          </section>
          <section className="admin-card p-5">
            <h2 className="text-sm font-semibold text-slate-900">Порядок работы</h2>
            <ol className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-50 text-[11px] font-bold text-teal-800">1</span>
                Заполните бизнес, услуги и SEO.
              </li>
              <li className="flex gap-3">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-50 text-[11px] font-bold text-teal-800">2</span>
                Проверьте сайт в предпросмотре.
              </li>
              <li className="flex gap-3">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-50 text-[11px] font-bold text-teal-800">3</span>
                Нажмите «Опубликовать» — заявки начнут поступать.
              </li>
            </ol>
          </section>
        </aside>
      </div>

      <section id="leads" className="admin-card mt-8 scroll-mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Последние заявки</h2>
            <p className="mt-1 text-sm text-slate-500">Показаны 20 последних обращений со всех сайтов.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Всего: {leadTotal}
          </span>
        </div>
        <LeadsTable leads={leadRows} showSite />
      </section>
    </div>
  );
}
