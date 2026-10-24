import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exists = await db.site.findFirst({ where: { slug, status: "published" }, select: { id: true } });
  if (!exists) return new Response("Not found", { status: 404 });
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return new Response(`User-agent: *\nAllow: /s/${slug}\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${base}/s/${slug}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
