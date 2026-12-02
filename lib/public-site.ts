import { db } from "@/lib/db";
import { siteInclude, toSiteView, type SiteView } from "@/lib/site";

export async function getPublishedSite(slug: string): Promise<SiteView | null> {
  const record = await db.site.findUnique({ where: { slug }, include: siteInclude });
  if (!record || record.status !== "published") return null;
  return toSiteView(record);
}
