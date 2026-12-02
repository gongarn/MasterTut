import Link from "next/link";
import { ContactLink, LeadForm, MobileContactBar } from "@/components/site/contact-actions";
import { hashInt, pick, resolveDesign, type ResolvedDesign } from "@/lib/design/seed";
import { siteTheme } from "@/lib/design/theme";
import { formatPhone } from "@/lib/phone";
import type { PageSection } from "@/lib/design/seed";
import type { ProjectInput, SectionName } from "@/lib/schema/site";
import { getVertical, type VerticalConfig } from "@/lib/verticals";
import { templateText, type SiteView } from "@/lib/site";

function money(value: number): string {
  return `${value.toLocaleString("ru")} ₽`;
}

function initials(title: string): string {
  const letters = title.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toLocaleUpperCase("ru") ?? "");
  return letters.join("") || "—";
}

function budgetLabel(project: ProjectInput): string | null {
  if (project.budgetFrom != null && project.budgetTo != null) return `${money(project.budgetFrom)} – ${money(project.budgetTo)}`;
  if (project.budgetFrom != null) return `от ${money(project.budgetFrom)}`;
  if (project.budgetTo != null) return `до ${money(project.budgetTo)}`;
  return null;
}

function projectFacts(project: ProjectInput): string[] {
  const facts: string[] = [];
  if (project.district) facts.push(project.district);
  if (project.areaM2) facts.push(`${project.areaM2.toLocaleString("ru")} м²`);
  if (project.durationDays) facts.push(`${project.durationDays} дн.`);
  if (project.year) facts.push(String(project.year));
  return facts;
}

function SectionHeading({ eyebrow, title, text, design }: { eyebrow: string; title: string; text?: string; design: ResolvedDesign }) {
  return (
    <div className={`mb-9 ${design.layout === "trust" ? "max-w-3xl" : "max-w-2xl"}`}>
      <p className={`mb-3 text-xs font-extrabold uppercase tracking-[.18em] text-[var(--site-accent)] ${design.layout === "trust" ? "border-l-2 border-[var(--site-accent)] pl-3" : ""}`}>{eyebrow}</p>
      <h2 className={`text-3xl font-extrabold leading-tight tracking-tight md:text-4xl ${design.layout === "price" ? "tabular-nums" : ""}`}>{title}</h2>
      {text && <p className="mt-4 leading-7 text-[var(--site-muted)]">{text}</p>}
    </div>
  );
}

function Header({ site }: { site: SiteView }) {
  return (
    <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-5 md:px-8">
      <a href="#top" className="max-w-[55%] truncate text-lg font-extrabold tracking-tight">{site.business.name}</a>
      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-[var(--site-muted)] sm:block">{site.business.workHours || "Ежедневно"}</span>
        <ContactLink site={site} source="call" className="whitespace-nowrap text-sm font-bold md:text-base">{formatPhone(site.business.phone)}</ContactLink>
      </div>
    </header>
  );
}

function StatsBlock({ site, design, className = "" }: { site: SiteView; design: ResolvedDesign; className?: string }) {
  const rows = [
    { value: site.stats.objectsDone, label: "объектов сдано" },
    { value: site.stats.yearsOnMarket || site.business.yearsOnMarket || 0, label: "лет на рынке" },
    { value: site.stats.teamSize, label: "человек в бригаде" },
    { value: site.stats.districts.length, label: "районов работы" },
  ].filter((row) => row.value > 0);
  if (rows.length === 0) return null;
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-5 ${design.layout === "portfolio" ? "sm:grid-cols-4" : "sm:grid-cols-4"} ${className}`}>
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="text-3xl font-black tracking-tight tabular-nums text-[var(--site-accent)]">{row.value.toLocaleString("ru")}</dt>
          <dd className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--site-muted)]">{row.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function PriceTable({ site, design, limit }: { site: SiteView; design: ResolvedDesign; limit?: number }) {
  const vertical = getVertical(site.vertical);
  const rows = site.services.filter((service) => service.priceFrom != null).slice(0, limit ?? site.services.length);
  if (rows.length === 0) return null;
  return (
    <div className={`overflow-hidden rounded-2xl border border-[var(--site-line)] ${design.layout === "price" ? "bg-[var(--site-surface)] shadow-xl shadow-black/5" : ""}`}>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Вилка цен на услуги</caption>
        <thead className="bg-[var(--site-surface)] text-[11px] uppercase tracking-[.14em] text-[var(--site-muted)]">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">Работа</th>
            <th scope="col" className="px-4 py-3 text-right font-bold">Цена от</th>
            <th scope="col" className="hidden px-4 py-3 font-bold sm:table-cell">Единица</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--site-line)]">
          {rows.map((service) => (
            <tr key={service.id}>
              <th scope="row" className="px-4 py-3 font-semibold">{service.title}</th>
              <td className="whitespace-nowrap px-4 py-3 text-right font-bold tabular-nums">{money(service.priceFrom ?? 0)}</td>
              <td className="hidden px-4 py-3 text-[var(--site-muted)] sm:table-cell">{service.unit ?? vertical.priceUnit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-[var(--site-line)] px-4 py-3 text-xs text-[var(--site-muted)]">Точная стоимость — после замера. Смета фиксируется в договоре.</p>
    </div>
  );
}

function CtaButton({ design, label = "Рассчитать смету" }: { design: ResolvedDesign; label?: string }) {
  return (
    <a
      href="#lead-form"
      className={`inline-flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-bold transition hover:brightness-110 ${design.layout === "portfolio" ? "bg-[var(--site-accent)] text-[#0F1215]" : "bg-[var(--site-accent)] text-white"}`}
    >
      {label}
    </a>
  );
}

function Hero({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  const vertical: VerticalConfig = getVertical(site.vertical);
  const headline = templateText(pick(vertical.heroTemplates, hashInt(`${site.slug}:hero`)), site);
  const heroPhoto = site.photos.find((photo) => photo.kind === "hero")?.url ?? site.projects.find((project) => project.coverUrl)?.coverUrl ?? "";
  const leadProject = site.projects[0];
  const subtitle = `${site.business.name} · ${vertical.label}${site.business.city ? ` в ${site.business.city}` : ""}`;

  if (design.layout === "portfolio") {
    return (
      <section id="top" className="relative isolate overflow-hidden">
        {heroPhoto && design.heroStyle === "photo" ? <img src={heroPhoto} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" /> : <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_70%_10%,hsl(var(--site-hue)_55%_26%),transparent_55%)]" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[var(--site-bg)] via-[var(--site-bg)]/85 to-[var(--site-bg)]/40" />
        <Header site={site} />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] md:items-end md:px-8 md:pb-20 md:pt-16">
          <div>
            <p className="mb-5 text-xs font-extrabold uppercase tracking-[.24em] text-[var(--site-accent)]">{vertical.label}{site.business.city ? ` · ${site.business.city}` : ""}</p>
            <h1 className="text-[clamp(2.5rem,6vw,4.25rem)] font-black leading-[1.02] tracking-[-.045em]">{headline}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--site-muted)]">{subtitle}. Смета до начала работ, договор и поэтапная приёмка.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <CtaButton design={design} />
              <ContactLink site={site} source="call" className="inline-flex items-center rounded-xl border border-[var(--site-line)] px-6 py-3.5 text-sm font-bold">{formatPhone(site.business.phone)}</ContactLink>
            </div>
          </div>
          <div className="space-y-6">
            {design.heroStyle === "numbers" ? (
              <StatsBlock site={site} design={design} />
            ) : design.heroStyle === "price" ? (
              <PriceTable site={site} design={design} limit={3} />
            ) : leadProject ? (
              <a href={`#projects`} className="group block overflow-hidden rounded-2xl border border-[var(--site-line)] bg-[var(--site-surface)]/70 backdrop-blur">
                <div className="aspect-[4/3] overflow-hidden">
                  {leadProject.coverUrl ? <img src={leadProject.coverUrl} alt={leadProject.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <ProjectPlaceholder project={leadProject} />}
                </div>
                <div className="p-4">
                  <p className="text-sm font-bold">{leadProject.title}</p>
                  <p className="mt-1 text-xs text-[var(--site-muted)]">{projectFacts(leadProject).join(" · ") || "Объект сдан"}</p>
                </div>
              </a>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (design.layout === "trust") {
    return (
      <section id="top" className="border-b border-[var(--site-line)] bg-[var(--site-surface)]">
        <Header site={site} />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:px-8 md:pb-20 md:pt-12">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--site-line)] px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-[var(--site-accent)]">{vertical.label}</p>
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-.04em]">{headline}</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--site-muted)]">{subtitle}. Работаем по договору: смета, этапы, гарантия и документы — до начала работ.</p>
            <dl className="mt-8 grid gap-3 sm:grid-cols-2">
              {vertical.trustBlocks.slice(0, 4).map((block) => (
                <div key={block} className="flex items-start gap-2 text-sm font-semibold">
                  <span aria-hidden="true" className="mt-0.5 text-[var(--site-accent)]">✓</span>
                  {block}
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <CtaButton design={design} label="Запросить смету" />
              <ContactLink site={site} source="call" className="inline-flex items-center rounded-xl border border-[var(--site-line)] px-6 py-3.5 text-sm font-bold">{formatPhone(site.business.phone)}</ContactLink>
            </div>
          </div>
          <div className="space-y-5">
            {design.heroStyle === "numbers" ? <StatsBlock site={site} design={design} /> : null}
            {design.heroStyle === "price" ? <PriceTable site={site} design={design} limit={3} /> : null}
            {leadProject && (
              <div className="overflow-hidden rounded-2xl border border-[var(--site-line)]">
                <div className="aspect-[16/10] overflow-hidden">
                  {leadProject.coverUrl ? <img src={leadProject.coverUrl} alt={leadProject.title} className="h-full w-full object-cover" /> : <ProjectPlaceholder project={leadProject} />}
                </div>
                <p className="px-4 py-3 text-xs text-[var(--site-muted)]">Последний объект: <span className="font-bold text-[var(--site-text)]">{leadProject.title}</span></p>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="top" className="border-b border-[var(--site-line)] bg-[var(--site-surface)]">
      <Header site={site} />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-8 md:grid-cols-2 md:px-8 md:pb-16 md:pt-12">
        <div>
          <p className="mb-4 text-xs font-extrabold uppercase tracking-[.2em] text-[var(--site-accent)]">Вилка цен · {vertical.label}</p>
          <h1 className="text-[clamp(2.25rem,4.6vw,3.5rem)] font-black leading-[1.04] tracking-[-.04em]">{headline}</h1>
          <p className="mt-5 max-w-lg leading-8 text-[var(--site-muted)]">{subtitle}. Ниже — стартовые цены по видам работ. Итог фиксируем после замера.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <CtaButton design={design} />
            <ContactLink site={site} source="call" className="inline-flex items-center rounded-xl border border-[var(--site-line)] px-6 py-3.5 text-sm font-bold">{formatPhone(site.business.phone)}</ContactLink>
          </div>
          {design.heroStyle === "numbers" ? <StatsBlock site={site} design={design} className="mt-8" /> : null}
        </div>
        <div className="space-y-4">
          <PriceTable site={site} design={design} limit={5} />
          {leadProject && (
            <a href="#projects" className="group flex items-center gap-4 rounded-2xl border border-[var(--site-line)] p-3 transition hover:border-[var(--site-accent)]">
              <span className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                {leadProject.coverUrl ? <img src={leadProject.coverUrl} alt={leadProject.title} className="h-full w-full object-cover" /> : <ProjectPlaceholder project={leadProject} />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{leadProject.title}</span>
                <span className="mt-0.5 block text-xs text-[var(--site-muted)]">{projectFacts(leadProject).join(" · ") || "Объект сдан"}</span>
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function ProjectPlaceholder({ project }: { project: ProjectInput }) {
  return (
    <div data-testid="project-placeholder" aria-label={`Нет фото объекта «${project.title}»`} className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,hsl(var(--site-hue)_42%_32%),hsl(var(--site-hue)_28%_18%))] text-3xl font-black tracking-tight text-white/85">
      {initials(project.title)}
    </div>
  );
}

function ProjectCard({ site, project, design, preview }: { site: SiteView; project: ProjectInput; design: ResolvedDesign; preview: boolean }) {
  const budget = budgetLabel(project);
  const href = `/s/${site.slug}/projects/${project.id}`;
  return (
    <article className={`group overflow-hidden rounded-2xl border border-[var(--site-line)] bg-[var(--site-surface)] ${design.layout === "portfolio" ? "shadow-2xl shadow-black/20" : ""}`}>
      <div className={`overflow-hidden ${design.projectsLayout === "slider" ? "aspect-[4/3]" : design.layout === "portfolio" ? "aspect-[16/11]" : "aspect-[4/3]"}`}>
        {project.coverUrl ? (
          <img src={project.coverUrl} alt={project.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <ProjectPlaceholder project={project} />
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold leading-snug">{project.title}</h3>
        {projectFacts(project).length > 0 && <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[var(--site-muted)]">{projectFacts(project).join(" · ")}</p>}
        {project.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--site-muted)]">{project.description}</p>}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--site-line)] pt-3">
          <span className="text-sm font-bold tabular-nums">{budget ?? "Бюджет по смете"}</span>
          {preview ? (
            <span className="text-xs font-semibold text-[var(--site-muted)]">Смотреть объект</span>
          ) : (
            <Link href={href} className="text-xs font-bold uppercase tracking-wider text-[var(--site-accent)] underline-offset-4 hover:underline">Смотреть объект</Link>
          )}
        </div>
      </div>
    </article>
  );
}

function Projects({ site, design, preview }: { site: SiteView; design: ResolvedDesign; preview: boolean }) {
  if (site.projects.length === 0) return null;
  const heading = design.layout === "price"
    ? { eyebrow: "Портфолио", title: "Объекты и их бюджеты", text: "Каждый объект — с площадью, сроком и стоимостью. Фото и детали открываются на отдельной странице." }
    : design.layout === "trust"
      ? { eyebrow: "Портфолио", title: "Объекты, которые можно проверить", text: "Адреса и контакты заказчиков передаём по запросу. Фото и параметры объектов — без прикрас." }
      : { eyebrow: "Объекты", title: "Сданные объекты", text: "Смотрите, что и за какие деньги мы уже сделали." };

  const card = (project: ProjectInput) => <ProjectCard key={project.id} site={site} project={project} design={design} preview={preview} />;

  return (
    <section id="projects" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 md:px-8 md:py-24">
      <SectionHeading {...heading} design={design} />
      {design.projectsLayout === "slider" ? (
        <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0">
          {site.projects.map((project) => (
            <div key={project.id} className="w-[86%] shrink-0 snap-start sm:w-[52%] lg:w-[36%]">{card(project)}</div>
          ))}
        </div>
      ) : design.projectsLayout === "masonry" ? (
        <div className={`columns-1 gap-5 sm:columns-2 ${design.layout === "trust" ? "lg:columns-3" : ""}`}>
          {site.projects.map((project) => <div key={project.id} className="mb-5 break-inside-avoid">{card(project)}</div>)}
        </div>
      ) : (
        <div className={`grid gap-6 ${design.layout === "portfolio" ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {site.projects.map(card)}
        </div>
      )}
    </section>
  );
}

function Stages({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  if (site.stages.length === 0) return null;
  return (
    <section id="stages" className="bg-[var(--site-surface)]">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <SectionHeading eyebrow="Этапы работ" title="Как проходит проект" text="Каждый этап закрываем актом. Оплата — за принятый этап, а не вперёд." design={design} />
        <ol className="relative space-y-8 border-l border-[var(--site-line)] pl-6 md:pl-8">
          {site.stages.map((stage, index) => (
            <li key={stage.id} className="relative">
              <span className="absolute -left-[calc(1.5rem+5px)] top-1 flex h-3 w-3 items-center justify-center rounded-full bg-[var(--site-accent)] md:-left-[calc(2rem+5px)]" aria-hidden="true" />
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-xs font-black tabular-nums text-[var(--site-accent)]">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="text-lg font-bold">{stage.title}</h3>
                {stage.duration && <span className="rounded-full border border-[var(--site-line)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--site-muted)]">{stage.duration}</span>}
              </div>
              {stage.description && <p className="mt-2 max-w-2xl leading-7 text-[var(--site-muted)]">{stage.description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Guarantees({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  const { contract } = site;
  const items = [
    contract.guaranteeYears > 0 ? { title: `Гарантия ${contract.guaranteeYears} ${contract.guaranteeYears === 1 ? "год" : contract.guaranteeYears < 5 ? "года" : "лет"}`, text: contract.guaranteeText } : contract.guaranteeText ? { title: "Гарантия", text: contract.guaranteeText } : null,
    contract.paymentTerms ? { title: "Оплата", text: contract.paymentTerms } : null,
    contract.workTerms ? { title: "Сроки работ", text: contract.workTerms } : null,
  ].filter((item): item is { title: string; text: string } => item !== null);
  const advantages = site.advantages.filter((advantage) => advantage.title.trim());
  if (items.length === 0 && advantages.length === 0) return null;

  return (
    <section id="guarantees" className={`${design.layout === "trust" ? "bg-[var(--site-surface)]" : ""}`}>
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <SectionHeading eyebrow="Гарантии и договор" title="Что закреплено на бумаге" text="Договор подряда, фиксированная смета и гарантия — не обещания, а пункты, которые можно прочитать до начала работ." design={design} />
        <div className="grid gap-4 md:grid-cols-3">
          {items.map((item) => (
            <article key={item.title} className="rounded-2xl border border-[var(--site-line)] bg-[var(--site-surface)] p-6">
              <h3 className="text-base font-extrabold">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--site-muted)]">{item.text}</p>
            </article>
          ))}
        </div>
        {advantages.length > 0 && (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {advantages.map((advantage) => (
              <li key={advantage.id} className="flex items-start gap-3 rounded-xl border border-[var(--site-line)] px-4 py-3 text-sm font-semibold">
                <span aria-hidden="true" className="text-[var(--site-accent)]">✓</span>
                <span>{advantage.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function TrustDocs({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  if (site.trustDocs.length === 0) return null;
  return (
    <section id="docs" className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:pb-24">
      <SectionHeading eyebrow="Допуски и документы" title="Проверьте нас до подписания" text="Копии документов показываем при встрече, номера можно проверить в реестрах." design={design} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {site.trustDocs.map((doc) => (
          <article key={doc.id} className="flex gap-4 rounded-2xl border border-[var(--site-line)] bg-[var(--site-surface)] p-5">
            {doc.imageUrl && <img src={doc.imageUrl} alt={doc.title} loading="lazy" className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold">{doc.title}</h3>
              {doc.text && <p className="mt-2 text-sm leading-6 text-[var(--site-muted)]">{doc.text}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Services({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  if (site.services.length === 0) return null;
  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 md:px-8 md:py-24">
      <SectionHeading eyebrow="Что делаем" title="Виды работ" text="Полный цикл или отдельные работы. Объём и цена фиксируются в смете." design={design} />
      <div className={`grid gap-4 ${design.layout === "trust" ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
        {site.services.map((service) => (
          <article key={service.id} className="rounded-2xl border border-[var(--site-line)] p-5">
            <h3 className="text-base font-bold">{service.title}</h3>
            {service.description && <p className="mt-2 text-sm leading-6 text-[var(--site-muted)]">{service.description}</p>}
            {service.priceFrom != null && <p className="mt-3 text-sm font-bold tabular-nums">от {money(service.priceFrom)}{service.unit ? ` ${service.unit}` : ""}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

function Prices({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  const hasPrices = site.services.some((service) => service.priceFrom != null);
  if (!hasPrices) return null;
  return (
    <section id="prices" className="bg-[var(--site-surface)]">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <SectionHeading eyebrow="Вилка цен" title="Сколько стоит" text="Стартовые цены по видам работ. Точная стоимость — после замера и согласования сметы." design={design} />
        <PriceTable site={site} design={design} />
        {design.layout === "price" && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CtaButton design={design} />
            <span className="text-sm text-[var(--site-muted)]">Замер и расчёт — бесплатно.</span>
          </div>
        )}
      </div>
    </section>
  );
}

function Reviews({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  if (site.reviews.length === 0) return null;
  const projectTitle = (projectId: string | null) => (projectId ? site.projects.find((project) => project.id === projectId)?.title : undefined);
  return (
    <section id="reviews" className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <SectionHeading eyebrow="Отзывы" title="Что говорят заказчики" design={design} />
      <div className="flex snap-x gap-5 overflow-x-auto pb-5">
        {site.reviews.map((review) => (
          <figure key={review.id} className="flex min-w-[85%] snap-start flex-col rounded-2xl border border-[var(--site-line)] bg-[var(--site-surface)] p-6 sm:min-w-[46%] lg:min-w-[31%]">
            <div aria-label={`Оценка ${review.rating} из 5`} className="tracking-widest text-[var(--site-accent)]">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
            <blockquote className="mt-4 flex-1 leading-7">«{review.text}»</blockquote>
            <figcaption className="mt-5 border-t border-[var(--site-line)] pt-4 text-sm">
              <strong className="block">{review.author}</strong>
              <span className="mt-1 block text-[var(--site-muted)]">
                {review.date}{review.source ? ` · ${review.source}` : ""}{projectTitle(review.projectId) ? ` · ${projectTitle(review.projectId)}` : ""}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Faq({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  if (site.faq.length === 0) return null;
  return (
    <section id="faq" className={`${design.layout === "trust" ? "bg-[var(--site-surface)]" : ""}`}>
      <div className="mx-auto max-w-4xl px-5 py-16 md:py-24">
        <SectionHeading eyebrow="Вопросы" title="Спрашивают до договора" design={design} />
        <div className="divide-y divide-[var(--site-line)] border-y border-[var(--site-line)]">
          {site.faq.map((item, index) => (
            <details key={`${index}-${item.question}`} className="group py-5">
              <summary className="flex cursor-pointer list-none justify-between gap-5 font-bold">{item.question}<span className="text-xl text-[var(--site-accent)] transition group-open:rotate-45">+</span></summary>
              <p className="pt-4 leading-7 text-[var(--site-muted)]">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta({ site, design }: { site: SiteView; design: ResolvedDesign }) {
  return (
    <section className="px-5 py-10 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--site-accent)] p-8 md:flex-row md:items-center md:p-12">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Обсудим ваш объект?</h2>
          <p className="mt-3 text-white/85">Приедем на замер, посчитаем смету и предложим сроки. Без обязательств.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a href="#lead-form" className={`whitespace-nowrap rounded-xl px-6 py-4 text-sm font-extrabold ${design.layout === "portfolio" ? "bg-[#0F1215] text-white" : "bg-white text-[#0B1B2B]"}`}>Рассчитать смету</a>
          <ContactLink site={site} source="call" className="whitespace-nowrap rounded-xl border border-white/60 px-6 py-4 text-sm font-extrabold text-white">{formatPhone(site.business.phone)}</ContactLink>
        </div>
      </div>
    </section>
  );
}

function Contacts({ site }: { site: SiteView }) {
  return (
    <footer id="contacts" className="border-t border-[var(--site-line)] bg-[var(--site-surface)] pb-24 pt-16 md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--site-accent)]">Контакты</p>
          <h2 className="mt-4 text-3xl font-extrabold">{site.business.name}</h2>
          <ContactLink site={site} source="call" className="mt-6 inline-block text-2xl font-bold">{formatPhone(site.business.phone)}</ContactLink>
          <dl className="mt-8 space-y-4 text-sm text-[var(--site-muted)]">
            <div><dt className="text-xs uppercase tracking-wider opacity-70">Город и районы</dt><dd className="mt-1 text-[var(--site-text)]">{[site.business.city, ...(site.stats.districts.length ? site.stats.districts : site.business.districts)].filter(Boolean).join(" · ")}</dd></div>
            {site.business.address && <div><dt className="text-xs uppercase tracking-wider opacity-70">Адрес</dt><dd className="mt-1 text-[var(--site-text)]">{site.business.address}</dd></div>}
            {site.business.legalName && <div><dt className="text-xs uppercase tracking-wider opacity-70">Юридическое лицо</dt><dd className="mt-1 text-[var(--site-text)]">{site.business.legalName}{site.business.inn ? ` · ИНН ${site.business.inn}` : ""}</dd></div>}
            {site.business.workHours && <div><dt className="text-xs uppercase tracking-wider opacity-70">Часы работы</dt><dd className="mt-1 text-[var(--site-text)]">{site.business.workHours}</dd></div>}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <ContactLink site={site} source="whatsapp" className="rounded-lg border border-[var(--site-line)] px-4 py-2 text-sm font-semibold">WhatsApp</ContactLink>
            <ContactLink site={site} source="telegram" className="rounded-lg border border-[var(--site-line)] px-4 py-2 text-sm font-semibold">Telegram</ContactLink>
            {site.business.email && <a href={`mailto:${site.business.email}`} className="rounded-lg border border-[var(--site-line)] px-4 py-2 text-sm font-semibold">{site.business.email}</a>}
          </div>
        </div>
        <div id="lead-form" className="scroll-mt-6 rounded-2xl border border-[var(--site-line)] p-6">
          <h3 className="text-xl font-extrabold">Оставить заявку</h3>
          <p className="mb-5 mt-2 text-sm text-[var(--site-muted)]">Перезвоним, уточним задачу и договоримся о замере.</p>
          <LeadForm site={site} compact />
        </div>
      </div>
    </footer>
  );
}

const middleSections: Record<SectionName, (props: { site: SiteView; design: ResolvedDesign }) => React.ReactNode> = {
  services: (props) => <Services {...props} />,
  stages: (props) => <Stages {...props} />,
  prices: (props) => <Prices {...props} />,
  trust: (props) => (
    <>
      <Guarantees {...props} />
      <TrustDocs {...props} />
    </>
  ),
  reviews: (props) => <Reviews {...props} />,
  faq: (props) => <Faq {...props} />,
  cta: (props) => <Cta {...props} />,
};

function sectionFor(section: PageSection, site: SiteView, design: ResolvedDesign, preview: boolean): React.ReactNode {
  if (section === "hero") return <Hero key="hero" site={site} design={design} />;
  if (section === "projects") return <Projects key="projects" site={site} design={design} preview={preview} />;
  if (section === "contacts") return <Contacts key="contacts" site={site} />;
  return <div key={section}>{middleSections[section]({ site, design })}</div>;
}

export function SiteRenderer({ site, preview = false }: { site: SiteView; preview?: boolean }) {
  const design = resolveDesign(site.slug, site.design);
  const fontClass = design.fontPair === "rubik-golos" ? "font-rubik" : design.fontPair === "onest-pt" ? "font-onest" : "font-manrope";
  return (
    <div id="site-root" style={siteTheme(design)} className={`${fontClass} min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] antialiased`}>
      {preview && <div className="bg-amber-300 px-4 py-2 text-center text-sm font-bold text-amber-950">Предпросмотр черновика · страница не индексируется</div>}
      {design.sectionOrder.map((section) => sectionFor(section, site, design, preview))}
      <MobileContactBar site={site} />
    </div>
  );
}
