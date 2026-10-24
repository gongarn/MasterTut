import Link from "next/link";

export default function Home() {
  return <main className="flex min-h-screen items-center justify-center bg-[#101817] p-6 text-white"><div className="max-w-xl"><p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-teal-300">МастерТут</p><h1 className="text-4xl font-bold tracking-tight">Рабочие сайты для местных мастеров</h1><p className="mt-5 text-slate-300">Управление сайтами, публикация и заявки — в одной панели.</p><Link href="/admin" className="mt-8 inline-flex rounded-lg bg-teal-400 px-5 py-3 font-semibold text-slate-950">Открыть админку</Link></div></main>;
}
