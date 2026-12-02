import { templateText, type SiteView } from "@/lib/site";
import { getVertical } from "@/lib/verticals";

export function schemaOpeningHours(workHours?: string): string {
  if (!workHours) return "Mo-Su 00:00-23:59";
  const times = [...workHours.matchAll(/(?:с\s*)?([01]?\d|2[0-3]):([0-5]\d)\s*(?:до|[-–—])\s*([01]?\d|2[0-3]):([0-5]\d)/gi)];
  if (times.length) return times.map((match) => `Mo-Su ${match[1].padStart(2, "0")}:${match[2]}-${match[3].padStart(2, "0")}:${match[4]}`).join(", ");
  if (/круглосуточ/i.test(workHours)) return "Mo-Su 00:00-23:59";
  return "Mo-Su 08:00-22:00";
}

export function siteUrl(slug: string): string {
  return `${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}/s/${slug}`;
}

export function absoluteAssetUrl(pathOrUrl?: string): string | undefined {
  if (!pathOrUrl) return undefined;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

export function openGraphImage(site: SiteView): string | undefined {
  if (site.seo.ogImage) return site.seo.ogImage;
  return site.projects.find((project) => project.coverUrl.trim())?.coverUrl || undefined;
}

function servedAreas(site: SiteView): string[] {
  const districts = site.stats.districts.length ? site.stats.districts : site.business.districts;
  return [site.business.city, ...districts].filter((name) => name.trim().length > 0);
}

/** schema.org JSON-LD nodes for a published site: business, its services and the FAQ. */
export function structuredData(site: SiteView): Record<string, unknown>[] {
  const config = getVertical(site.vertical);
  const url = siteUrl(site.slug);
  const businessId = `${url}#business`;
  const areaServed = servedAreas(site).map((name) => ({ "@type": "City", name }));

  const business = {
    "@context": "https://schema.org",
    "@type": config.schemaType,
    "@id": businessId,
    name: site.business.name,
    legalName: site.business.legalName || undefined,
    telephone: site.business.phone,
    email: site.business.email || undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.business.city,
      streetAddress: site.business.address || site.business.city,
      addressCountry: "RU",
    },
    areaServed,
    openingHours: schemaOpeningHours(site.business.workHours),
    url,
    priceRange: site.services.find((service) => service.priceFrom != null)?.priceFrom
      ? `от ${site.services.find((service) => service.priceFrom != null)?.priceFrom} ₽`
      : "₽₽",
    description: templateText(site.seo.description, site),
    image: absoluteAssetUrl(openGraphImage(site)),
    review: site.reviews.map((review) => ({
      "@type": "Review",
      reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 },
      author: { "@type": "Person", name: review.author },
      reviewBody: review.text,
      datePublished: review.date,
    })),
  };

  const services = site.services.map((service) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description || undefined,
    serviceType: service.title,
    provider: { "@id": businessId },
    areaServed,
    offers: service.priceFrom == null ? undefined : {
      "@type": "Offer",
      price: service.priceFrom,
      priceCurrency: "RUB",
      availability: "https://schema.org/InStock",
      url,
    },
  }));

  const faq = site.faq.length
    ? [{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: site.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
      }]
    : [];

  return [business, ...services, ...faq];
}
