import type { CSSProperties } from "react";
import { ContactLink, LeadForm, MobileContactBar } from "@/components/site/contact-actions";
import { paletteTokens } from "@/lib/design/palettes";
import { resolveDesign } from "@/lib/design/seed";
import { formatPhone } from "@/lib/phone";
import type { SectionName } from "@/lib/schema/site";
import { verticalLabels, type SiteView } from "@/lib/site";

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="mb-9 max-w-2xl"><p className="mb-3 text-xs font-extrabold uppercase tracking-[.18em] text-[var(--site-accent)]">{eyebrow}</p><h2 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{title}</h2>{text && <p className="mt-4 leading-7 text-[var(--site-muted)]">{text}</p>}</div>;
}

function Header({ site, bold = false }: { site: SiteView; bold?: boolean }) {
  return <header className={`relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-5 md:px-8 ${bold ? "text-[var(--site-text)]" : "text-white"}`}>
    <a href="#top" className="max-w-[55%] truncate text-lg font-extrabold tracking-tight">{site.business.name}</a>
    <div className="flex items-center gap-4"><span className="hidden text-sm opacity-70 sm:block">{site.business.workHours || "Ежедневно"}</span><ContactLink site={site} source="call" className="whitespace-nowrap text-sm font-bold md:text-base">{formatPhone(site.business.phone)}</ContactLink></div>
  </header>;
}

function Hero({ site }: { site: SiteView }) {
  const hero = site.photos.find((photo) => photo.kind === "hero");
  const layout = resolveDesign(site.slug, site.design).layout;
  const service = site.services[0]?.title.toLocaleLowerCase("ru") || verticalLabels[site.vertical].toLocaleLowerCase("ru");
  if (layout === "bold") return <section className="border-b border-current/10"><Header site={site} bold /><div className="mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,.6fr)] md:px-8 md:pb-28 md:pt-20"><div><p className="mb-6 text-sm font-bold uppercase tracking-[.2em] text-[var(--site-accent)]">{verticalLabels[site.vertical]} · {site.business.city}</p><h1 className="max-w-4xl break-words text-[clamp(2.75rem,12vw,4.5rem)] font-black leading-[.96] tracking-[-.055em]">{site.services[0]?.title || verticalLabels[site.vertical]}<br /><span className="text-[var(--site-muted)]">без лишних ожиданий</span></h1><p className="mt-8 max-w-xl text-lg leading-8 text-[var(--site-muted)]">{site.business.name}. {service} в {site.business.city}. Выезд бесплатный, стоимость называем до начала работ.</p><div className="mt-9 flex flex-wrap gap-3"><ContactLink site={site} source="call" className="rounded-xl bg-[var(--site-accent)] px-6 py-4 font-bold text-[var(--site-bg)]">Вызвать мастера</ContactLink><a href="#services" className="rounded-xl border border-current/20 px-6 py-4 font-bold">Смотреть цены</a></div></div><div className="flex flex-col justify-end border-l-4 border-[var(--site-accent)] pl-6"><strong className="text-7xl font-black tracking-[-.07em] text-[var(--site-accent)] md:text-8xl">40</strong><span className="mt-2 text-xl font-bold">минут — и мастер<br />уже у вас</span><span className="mt-5 text-sm text-[var(--site-muted)]">{site.business.guarantee || "Гарантия на работы — 1 год"}</span></div></div></section>;
  if (layout === "minimal") return <section><div className="bg-[var(--site-text)] text-[var(--site-bg)]"><Header site={site} bold /></div><div className="mx-auto max-w-4xl px-5 py-20 text-center md:py-28"><p className="mb-6 text-sm font-bold uppercase tracking-[.2em] text-[var(--site-accent)]">{verticalLabels[site.vertical]} в {site.business.city}</p><h1 className="text-4xl font-bold leading-tight tracking-[-.04em] md:text-6xl">{site.services[0]?.title || verticalLabels[site.vertical]}<br />с понятной ценой</h1><p className="mx-auto mt-7 max-w-xl text-lg leading-8 text-[var(--site-muted)]">Приедем через 40 минут. До начала работ назовём точную стоимость — она не изменится в процессе.</p><div className="mt-9 flex flex-wrap justify-center gap-3"><ContactLink site={site} source="call" className="rounded-full bg-[var(--site-text)] px-7 py-4 font-bold text-[var(--site-bg)]">{formatPhone(site.business.phone)}</ContactLink><a href="#lead-form" className="rounded-full border border-current/20 px-7 py-4 font-bold">Оставить заявку</a></div></div></section>;
  return <section className="relative isolate overflow-hidden bg-[#101619] text-white">{hero ? <img src={hero.url} alt={hero.alt} className="absolute inset-0 -z-20 h-full w-full object-cover" /> : <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_75%_20%,hsl(var(--site-hue)_45%_28%),transparent_50%)]" />}<div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#081012]/95 via-[#081012]/75 to-[#081012]/20" /><Header site={site} /><div className="mx-auto flex min-h-[620px] max-w-7xl items-center px-5 pb-20 pt-14 md:px-8"><div className="max-w-3xl"><p className="mb-6 text-sm font-bold uppercase tracking-[.2em] text-[var(--site-accent)]">{verticalLabels[site.vertical]} · {site.business.city}</p><h1 className="text-5xl font-extrabold leading-[1.02] tracking-[-.045em] md:text-7xl">{site.services[0]?.title || verticalLabels[site.vertical]}<br />в {site.business.city}</h1><p className="mt-7 max-w-xl text-lg leading-8 text-white/70">На месте через 40 минут. Выезд бесплатный, {site.business.guarantee || "гарантия на работы — 1 год"}.</p><div className="mt-9 flex flex-wrap gap-3"><ContactLink site={site} source="call" className="rounded-xl bg-[var(--site-accent)] px-7 py-4 font-bold text-[#101817]">Позвонить мастеру</ContactLink><a href="#lead-form" className="rounded-xl border border-white/30 bg-white/5 px-7 py-4 font-bold backdrop-blur">Оставить заявку</a></div><div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70"><span>✓ Смета до начала работ</span><span>✓ Чисто после ремонта</span><span>✓ {site.business.workHours || "Работаем ежедневно"}</span></div></div></div></section>;
}

function Services({ site, layout }: { site: SiteView; layout: string }) {
  if (!site.services.length) return null;
  return <section id="services" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 md:px-8 md:py-24"><SectionHeading eyebrow="Что делаем" title={layout === "bold" ? "Услуги и цены — сразу" : "Работы, которые можно заказать"} text="Точную стоимость назовём после короткого уточнения. Дополнительные работы только после согласования." />{layout === "minimal" ? <div className="mx-auto max-w-4xl divide-y divide-current/10 border-y border-current/10">{site.services.map((service) => <details key={service.id} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4"><span className="line-clamp-2 text-lg font-bold">{service.title}</span><span className="whitespace-nowrap text-sm font-semibold text-[var(--site-accent)]">{service.priceFrom != null ? `от ${service.priceFrom.toLocaleString("ru")} ₽` : "Цена по запросу"}<span className="ml-4 inline-block transition group-open:rotate-45">+</span></span></summary><p className="max-w-2xl pt-4 leading-7 text-[var(--site-muted)]">{service.description}</p></details>)}</div> : <div className={layout === "classic" ? "grid gap-5 md:grid-cols-2 lg:grid-cols-3" : "divide-y divide-current/10"}>{site.services.map((service, index) => <article key={service.id} className={layout === "classic" ? "flex min-h-64 flex-col rounded-2xl border border-current/10 bg-[var(--site-surface)] p-6 shadow-sm" : "grid gap-3 py-6 md:grid-cols-[50px_1fr_auto] md:items-center"}>{layout === "bold" && <span className="text-sm font-bold text-[var(--site-muted)]">{String(index + 1).padStart(2, "0")}</span>}<div><div className="flex items-start gap-2"><h3 className="line-clamp-2 text-xl font-bold leading-snug">{service.title}</h3>{service.urgent && <span className="shrink-0 rounded-full bg-[var(--site-accent)]/10 px-2 py-1 text-[10px] font-bold uppercase text-[var(--site-accent)]">Срочно</span>}</div><p className="mt-3 leading-6 text-[var(--site-muted)]">{service.description}</p></div><p className={`mt-auto pt-5 font-extrabold text-[var(--site-accent)] ${layout === "bold" ? "whitespace-nowrap md:m-0 md:p-0 md:text-xl" : ""}`}>{service.priceFrom != null ? <>от {service.priceFrom.toLocaleString("ru")} ₽ <span className="text-xs font-normal text-[var(--site-muted)]">{service.unit}</span></> : "Стоимость после осмотра"}</p></article>)}</div>}</section>;
}

function Advantages({ site }: { site: SiteView }) {
  if (!site.advantages.length) return null;
  return <section className="bg-[var(--site-surface)]"><div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24"><SectionHeading eyebrow="Договорённости" title="Понятно ещё до выезда" /><div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">{site.advantages.map((advantage, index) => <article key={advantage.id} className="border-t-2 border-[var(--site-accent)] pt-5"><span className="text-xs font-bold text-[var(--site-muted)]">0{index + 1}</span><h3 className="mt-4 text-lg font-bold">{advantage.title}</h3><p className="mt-3 leading-6 text-[var(--site-muted)]">{advantage.text}</p></article>)}</div></div></section>;
}

function Prices({ site }: { site: SiteView }) {
  const priced = site.services.filter((service) => service.priceFrom != null).slice(0, 5);
  if (!priced.length) return null;
  return <section className="mx-auto max-w-7xl px-5 py-16 md:px-8"><SectionHeading eyebrow="Без сюрпризов" title="От чего складывается цена" /><div className="grid gap-10 md:grid-cols-2"><div className="space-y-4">{priced.map((service) => <div key={service.id} className="flex items-baseline justify-between gap-4 border-b border-dashed border-current/20 pb-3"><span className="line-clamp-1">{service.title}</span><strong className="whitespace-nowrap">от {service.priceFrom?.toLocaleString("ru")} ₽</strong></div>)}</div><p className="leading-7 text-[var(--site-muted)]">На цену влияют материалы, доступ к месту работы и срочность. Мастер осмотрит объект, назовёт итоговую сумму и только после вашего согласия начнёт работу. Выезд по {site.business.city} бесплатный.</p></div></section>;
}

function Works({ site }: { site: SiteView }) {
  if (!site.photos.length) return null;
  return <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24"><SectionHeading eyebrow="Наши работы" title="Фото с объектов" /><div className="grid auto-rows-[240px] gap-4 sm:grid-cols-2 lg:grid-cols-3">{site.photos.map((photo, index) => <img key={photo.id} src={photo.url} alt={photo.alt} className={`h-full w-full rounded-2xl object-cover ${index === 0 ? "sm:col-span-2" : ""}`} loading="lazy" />)}</div></section>;
}

function Reviews({ site, layout }: { site: SiteView; layout: string }) {
  if (!site.reviews.length) return null;
  if (layout === "minimal") return <section className="bg-[var(--site-surface)]"><div className="mx-auto max-w-3xl px-5 py-16 md:py-24"><SectionHeading eyebrow="Отзывы" title="Что говорят после работы" /><div className="space-y-10">{site.reviews.map((review) => <figure key={review.id}><blockquote className="text-xl leading-8">«{review.text}»</blockquote><figcaption className="mt-4 text-sm font-bold">{review.author} <span className="ml-2 font-normal text-[var(--site-muted)]">{review.date}{review.source ? ` · ${review.source}` : ""}</span></figcaption></figure>)}</div></div></section>;
  return <section className="bg-[var(--site-surface)]"><div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24"><SectionHeading eyebrow="Отзывы" title="Нас рекомендуют соседям" /><div className="flex snap-x gap-5 overflow-x-auto pb-5">{site.reviews.map((review) => <figure key={review.id} className="flex min-w-[85%] snap-start flex-col rounded-2xl border border-current/10 bg-[var(--site-bg)] p-6 sm:min-w-[46%] lg:min-w-[31%]"><div aria-label={`Оценка ${review.rating} из 5`} className="tracking-widest text-[var(--site-accent)]">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div><blockquote className="mt-5 flex-1 leading-7">«{review.text}»</blockquote><figcaption className="mt-6 border-t border-current/10 pt-4"><strong className="block">{review.author}</strong><span className="mt-1 block text-sm text-[var(--site-muted)]">{review.date}{review.source ? ` · ${review.source}` : ""}</span></figcaption></figure>)}</div></div></section>;
}

function Faq({ site }: { site: SiteView }) {
  if (!site.faq.length) return null;
  return <section className="mx-auto max-w-4xl px-5 py-16 md:py-24"><SectionHeading eyebrow="Вопросы" title="Спрашивают перед вызовом" /><div className="divide-y divide-current/10 border-y border-current/10">{site.faq.map((item, index) => <details key={`${index}-${item.question}`} className="group py-5"><summary className="flex cursor-pointer list-none justify-between gap-5 font-bold">{item.question}<span className="text-xl text-[var(--site-accent)] transition group-open:rotate-45">+</span></summary><p className="pt-4 leading-7 text-[var(--site-muted)]">{item.answer}</p></details>)}</div></section>;
}

function Cta({ site }: { site: SiteView }) {
  return <section className="px-5 py-10 md:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--site-accent)] p-8 text-[var(--site-bg)] md:flex-row md:items-center md:p-12"><div><h2 className="text-3xl font-extrabold tracking-tight">Нужен мастер сегодня?</h2><p className="mt-3 opacity-75">Позвоните — уточним проблему и скажем время приезда.</p></div><ContactLink site={site} source="call" className="whitespace-nowrap rounded-xl bg-[var(--site-bg)] px-6 py-4 text-lg font-extrabold text-[var(--site-text)]">{formatPhone(site.business.phone)}</ContactLink></div></section>;
}

function Contacts({ site }: { site: SiteView }) {
  return <footer id="contacts" className="bg-[#101817] pb-24 pt-16 text-white md:pb-8"><div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-8"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--site-accent)]">Контакты</p><h2 className="mt-4 text-3xl font-extrabold">{site.business.name}</h2><ContactLink site={site} source="call" className="mt-6 inline-block text-2xl font-bold">{formatPhone(site.business.phone)}</ContactLink><dl className="mt-8 space-y-4 text-sm text-white/65"><div><dt className="text-white/40">Город и районы</dt><dd className="mt-1">{[site.business.city, ...site.business.districts].join(" · ")}</dd></div>{site.business.address && <div><dt className="text-white/40">Адрес</dt><dd className="mt-1">{site.business.address}</dd></div>}<div><dt className="text-white/40">График</dt><dd className="mt-1">{site.business.workHours || "Ежедневно"}</dd></div>{site.business.legalName && <div><dt className="text-white/40">Исполнитель</dt><dd className="mt-1">{site.business.legalName}{site.business.inn ? ` · ИНН ${site.business.inn}` : ""}</dd></div>}</dl><div className="mt-7 flex gap-3"><ContactLink site={site} source="whatsapp" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-bold">WhatsApp</ContactLink><ContactLink site={site} source="telegram" className="rounded-lg border border-white/20 px-4 py-2.5 text-sm font-bold">Telegram</ContactLink></div></div><div id="lead-form" className="scroll-mt-6 rounded-2xl bg-white p-6 text-slate-900 md:p-8"><h3 className="mb-6 text-2xl font-extrabold">Опишите задачу</h3><LeadForm site={site} /></div><p className="text-xs text-white/35 md:col-span-2">© {site.business.name}. Информация на сайте не является публичной офертой.</p></div></footer>;
}

export function SiteRenderer({ site, preview = false }: { site: SiteView; preview?: boolean }) {
  const design = resolveDesign(site.slug, site.design);
  const palette = paletteTokens[design.palette];
  const style = {
    "--site-bg": palette.bg,
    "--site-surface": palette.surface,
    "--site-text": palette.text,
    "--site-muted": palette.muted,
    "--site-accent": `hsl(${design.accentHue} 65% 48%)`,
    "--site-hue": design.accentHue,
  } as CSSProperties;
  const components: Record<SectionName, React.ReactNode> = {
    services: <Services site={site} layout={design.layout} />,
    advantages: <Advantages site={site} />,
    prices: <Prices site={site} />,
    works: <Works site={site} />,
    reviews: <Reviews site={site} layout={design.layout} />,
    faq: <Faq site={site} />,
    cta: <Cta site={site} />,
  };
  const fontClass = design.fontPair === "rubik-golos" ? "font-rubik" : design.fontPair === "onest-pt" ? "font-onest" : "font-manrope";
  return <div id="top" style={style} className={`${fontClass} min-h-screen bg-[var(--site-bg)] text-[var(--site-text)] antialiased ${design.layout === "minimal" ? "bg-[#fafaf8] text-[#1c211e]" : ""}`}>
    {preview && <div className="bg-amber-300 px-4 py-2 text-center text-sm font-bold text-amber-950">Предпросмотр черновика · страница не индексируется</div>}
    <Hero site={site} />
    {design.sectionOrder.map((section) => <div key={section}>{components[section]}</div>)}
    <Contacts site={site} />
    {(design.layout === "bold" || site.services.length > 0) && <MobileContactBar site={site} />}
  </div>;
}
