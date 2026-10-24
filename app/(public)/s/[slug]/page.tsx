import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { Manrope, Inter, Rubik, Golos_Text, Onest, PT_Sans } from "next/font/google";
import { SiteRenderer } from "@/components/site/site-renderer";
import { db } from "@/lib/db";
import { resolveDesign } from "@/lib/design/seed";
import { schemaOpeningHours } from "@/lib/seo";
import { siteInclude, templateText, toSiteView } from "@/lib/site";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-body" });
const rubik = Rubik({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const golos = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-body" });
const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-heading" });
const ptSans = PT_Sans({ subsets: ["latin", "cyrillic"], weight: ["400", "700"], variable: "--font-body" });

export const dynamic = "force-dynamic";

async function getPublishedSite(slug: string) {
  const record = await db.site.findUnique({ where: { slug }, include: siteInclude });
  if (!record || record.status !== "published") return null;
  return toSiteView(record);
}

function siteUrl(slug: string): string {
  return `${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}/s/${slug}`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) return {};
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
      images: site.seo.ogImage ? [{ url: site.seo.ogImage }] : undefined,
    },
  };
}

export default async function PublicSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  const design = resolveDesign(site.slug, site.design);
  const font = design.fontPair === "rubik-golos" ? `${rubik.variable} ${golos.variable}` : design.fontPair === "onest-pt" ? `${onest.variable} ${ptSans.variable}` : `${manrope.variable} ${inter.variable}`;
  const types = { plumber: "Plumber", electrician: "Electrician", renovation: "HousePainter", ceiling: "HomeAndConstructionBusiness", moving: "MovingCompany" } as const;
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": types[site.vertical],
    "@id": `${siteUrl(site.slug)}#business`,
    name: site.business.name,
    legalName: site.business.legalName,
    telephone: site.business.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.business.city,
      streetAddress: site.business.address || site.business.city,
      addressCountry: "RU",
    },
    areaServed: [site.business.city, ...site.business.districts].map((name) => ({ "@type": "City", name })),
    openingHours: schemaOpeningHours(site.business.workHours),
    url: siteUrl(site.slug),
    priceRange: "₽₽",
    description: templateText(site.seo.description, site),
    image: site.seo.ogImage,
  };
  const faq = site.faq.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: site.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  } : null;
  return <div className={`${font} site-fonts`}>
    <SiteRenderer site={site} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c") }} />
    {faq && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />}
    {site.seo.metrikaId && <>
      <Script id="metrika" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${Number(site.seo.metrikaId)},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true});` }} />
      <noscript><div><img src={`https://mc.yandex.ru/watch/${Number(site.seo.metrikaId)}`} style={{ position: "absolute", left: "-9999px" }} alt="" /></div></noscript>
    </>}
  </div>;
}
