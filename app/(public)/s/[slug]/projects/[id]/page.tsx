import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteFontClass } from "../../fonts";
import { BeforeAfter } from "@/components/site/before-after";
import { ContactLink, LeadForm, MobileContactBar } from "@/components/site/contact-actions";
import { resolveDesign } from "@/lib/design/seed";
import { siteTheme } from "@/lib/design/theme";
import { formatPhone } from "@/lib/phone";
import { getPublishedSite } from "@/lib/public-site";
import { absoluteAssetUrl, siteUrl } from "@/lib/seo";
import { getVertical } from "@/lib/verticals";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; id: string }> }): Promise<Metadata> {
  const { slug, id } = await params;
  const site = await getPublishedSite(slug);
  const project = site?.projects.find((item) => item.id === id);
  if (!site || !project) return {};
  const image = project.coverUrl || project.afterUrl || project.beforeUrl || undefined;
  return {
    title: `${project.title} — ${site.business.name}`,
    description: project.description.slice(0, 320) || `${project.title}: объект в ${site.business.city}`,
    alternates: { canonical: `${siteUrl(slug)}/projects/${id}` },
    openGraph: { title: project.title, type: "article", images: image ? [{ url: absoluteAssetUrl(image) ?? image }] : undefined },
  };
}

function Fact({ label, value }: { label: string; value: string }) {
  return <div className="border-t border-[var(--site-line)] pt-3"><dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--site-muted)]">{label}</dt><dd className="mt-1 text-base font-bold">{value}</dd></div>;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const site = await getPublishedSite(slug);
  const project = site?.projects.find((item) => item.id === id);
  if (!site || !project) notFound();

  const design = resolveDesign(site.slug, site.design);
  const vertical = getVertical(site.vertical);
  const facts = [
    project.district ? { label: "Район", value: project.district } : null,
    project.areaM2 ? { label: "Площадь", value: `${project.areaM2.toLocaleString("ru")} м²` } : null,
    project.budgetFrom != null || project.budgetTo != null
      ? {
          label: "Бюджет",
          value: project.budgetFrom != null && project.budgetTo != null
            ? `${project.budgetFrom.toLocaleString("ru")} – ${project.budgetTo.toLocaleString("ru")} ₽`
            : project.budgetFrom != null ? `от ${project.budgetFrom.toLocaleString("ru")} ₽` : `до ${project.budgetTo?.toLocaleString("ru")} ₽`,
        }
      : null,
    project.durationDays ? { label: "Срок", value: `${project.durationDays} дн.` } : null,
    project.year ? { label: "Год сдачи", value: String(project.year) } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);
  const reviews = site.reviews.filter((review) => review.projectId === project.id);

  return (
    <div style={siteTheme(design)} className={`${siteFontClass(design.fontPair)} site-fonts min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] antialiased`}>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
        <Link href={`/s/${site.slug}`} className="text-sm font-bold text-[var(--site-muted)] transition hover:text-[var(--site-text)]">← {site.business.name}</Link>
        <ContactLink site={site} source="call" className="text-sm font-bold">{formatPhone(site.business.phone)}</ContactLink>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 md:px-8">
        <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[var(--site-accent)]">{vertical.label}{project.year ? ` · ${project.year}` : ""}</p>
        <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-.03em] md:text-5xl">{project.title}</h1>

        <div className="mt-8 overflow-hidden rounded-3xl">
          {project.coverUrl ? <img src={project.coverUrl} alt={project.title} className="h-full w-full object-cover" /> : <div className="flex aspect-[16/9] items-center justify-center bg-[linear-gradient(135deg,hsl(var(--site-hue)_42%_32%),hsl(var(--site-hue)_28%_18%))] text-4xl font-black text-white/85">{project.title.slice(0, 2).toUpperCase()}</div>}
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,.6fr)]">
          <div>
            {project.description && <p className="whitespace-pre-line text-lg leading-8 text-[var(--site-muted)]">{project.description}</p>}

            {project.beforeUrl || project.afterUrl ? (
              <section className="mt-10">
                <h2 className="text-xl font-extrabold">До и после</h2>
                <div className="mt-4">
                  <BeforeAfter before={project.beforeUrl} after={project.afterUrl} alt={project.title} className="aspect-[4/3]" />
                </div>
              </section>
            ) : null}

            {project.photos.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-extrabold">Фотографии объекта</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.photos.map((photo) => (
                    <img key={photo.id} src={photo.url} alt={photo.alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
                  ))}
                </div>
              </section>
            )}

            {reviews.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-extrabold">Отзыв по объекту</h2>
                {reviews.map((review) => (
                  <figure key={review.id} className="mt-4 rounded-2xl border border-[var(--site-line)] p-6">
                    <div aria-label={`Оценка ${review.rating} из 5`} className="tracking-widest text-[var(--site-accent)]">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                    <blockquote className="mt-4 leading-7">«{review.text}»</blockquote>
                    <figcaption className="mt-4 text-sm font-bold">{review.author}<span className="ml-2 font-normal text-[var(--site-muted)]">{review.date}</span></figcaption>
                  </figure>
                ))}
              </section>
            )}
          </div>

          <aside className="space-y-8">
            {facts.length > 0 && (
              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-[var(--site-line)] p-5">
                {facts.map((fact) => <Fact key={fact.label} label={fact.label} value={fact.value} />)}
              </dl>
            )}
            <div id="lead-form" className="rounded-2xl border border-[var(--site-line)] p-5">
              <h2 className="text-lg font-extrabold">Хотите так же?</h2>
              <p className="mb-4 mt-2 text-sm text-[var(--site-muted)]">Посчитаем смету по вашему объекту после замера.</p>
              <LeadForm site={site} compact />
            </div>
          </aside>
        </div>
      </main>
      <MobileContactBar site={site} />
    </div>
  );
}
