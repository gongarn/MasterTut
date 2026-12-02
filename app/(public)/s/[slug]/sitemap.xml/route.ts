import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await db.site.findFirst({
    where: { slug, status: "published" },
    select: { updatedAt: true, projects: { select: { id: true }, orderBy: { sort: "asc" } } },
  });
  if (!site) return new Response("Not found", { status: 404 });
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const lastmod = site.updatedAt.toISOString();
  const projectUrls = site.projects
    .map((project) => `<url><loc>${base}/s/${slug}/projects/${project.id}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`)
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}/s/${slug}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>${projectUrls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
