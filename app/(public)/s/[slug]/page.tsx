import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { siteFontClass } from "./fonts";
import { SiteRenderer } from "@/components/site/site-renderer";
import { resolveDesign } from "@/lib/design/seed";
import { getPublishedSite } from "@/lib/public-site";
import { absoluteAssetUrl, openGraphImage, siteUrl, structuredData } from "@/lib/seo";
import { templateText } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) return {};
  const image = openGraphImage(site);
  return {
    title: templateText(site.seo.title, site),
    description: templateText(site.seo.description, site),
    keywords: site.seo.keywords,
    alternates: { canonical: siteUrl(slug) },
    openGraph: {
      title: templateText(site.seo.title, site),
      description: templateText(site.seo.description, site),
      url: siteUrl(slug),
      locale: "ru_RU",
      type: "website",
      images: image ? [{ url: absoluteAssetUrl(image) ?? image }] : undefined,
    },
  };
}

export default async function PublicSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  const design = resolveDesign(site.slug, site.design);
  return (
    <div className={`${siteFontClass(design.fontPair)} site-fonts`}>
      <SiteRenderer site={site} />
      {structuredData(site).map((node, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(node).replace(/</g, "\\u003c") }}
        />
      ))}
      {site.seo.metrikaId && <>
        <Script id="metrika" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${Number(site.seo.metrikaId)},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true});` }} />
        <noscript><div><img src={`https://mc.yandex.ru/watch/${Number(site.seo.metrikaId)}`} style={{ position: "absolute", left: "-9999px" }} alt="" /></div></noscript>
      </>}
    </div>
  );
}
