import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteRenderer } from "@/components/site/site-renderer";
import { isAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteInclude, toSiteView } from "@/lib/site";

export const metadata: Metadata = {
  title: "Предпросмотр сайта — МастерТут",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function SitePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) redirect("/admin/login");

  const { id } = await params;
  const record = await db.site.findUnique({ where: { id }, include: siteInclude });
  if (!record) notFound();

  return (
    <>
      <SiteRenderer site={toSiteView(record)} preview />
      <div className="fixed bottom-20 left-5 z-50 md:bottom-5">
        <Link
          href={`/admin/sites/${id}`}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur transition hover:border-slate-300 hover:text-teal-800"
        >
          ← Вернуться в редактор
        </Link>
      </div>
    </>
  );
}
