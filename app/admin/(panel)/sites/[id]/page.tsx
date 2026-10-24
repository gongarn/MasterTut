import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { siteInclude, toSiteView } from "@/lib/site";
import { LeadsTable, type LeadView } from "@/components/admin/leads-table";
import { SiteEditor } from "@/components/admin/site-editor";

export const metadata: Metadata = { title: "Редактор сайта — админка МастерТут" };
export const dynamic = "force-dynamic";

export default async function SiteEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const record = await db.site.findUnique({ where: { id }, include: siteInclude });
  if (!record) notFound();

  const view = toSiteView(record);
  const [leads, leadTotal] = await Promise.all([
    db.lead.findMany({
      where: { siteId: id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    db.lead.count({ where: { siteId: id } }),
  ]);

  const leadRows: LeadView[] = leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    message: lead.message,
    source: lead.source,
    createdAt: lead.createdAt.toISOString(),
  }));

  return (
    <div className="admin-container">
      <SiteEditor
        site={{
          ...view,
          createdAt: record.createdAt.toISOString(),
          updatedAt: record.updatedAt.toISOString(),
        }}
      />

      <section id="leads" className="admin-card mt-8 scroll-mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Заявки с этого сайта</h2>
            <p className="mt-1 text-sm text-slate-500">Последние 50 обращений, полученных через формы сайта.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            Всего: {leadTotal}
          </span>
        </div>
        <LeadsTable
          leads={leadRows}
          emptyTitle="Заявок с этого сайта пока нет"
          emptyText="Опубликуйте сайт и поделитесь ссылкой — заявки появятся здесь автоматически."
        />
      </section>
    </div>
  );
}
