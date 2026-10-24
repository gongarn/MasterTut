"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";

const items = [
  { href: "/admin", label: "Сайты", anchor: "" },
  { href: "/admin#leads", label: "Заявки", anchor: "#leads" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#0b2f2c] text-slate-200 lg:sticky lg:top-0 lg:h-screen lg:w-64">
      <div className="flex items-center justify-between gap-4 px-5 py-5 lg:px-6">
        <Link href="/admin" className="flex min-w-0 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-400 text-sm font-black text-[#062522]">
            МТ
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-wide">МастерТут</span>
            <span className="block truncate text-[11px] uppercase tracking-[0.18em] text-teal-300/70">
              Панель управления
            </span>
          </span>
        </Link>
        <form action={logoutAction} className="lg:hidden">
          <button
            type="submit"
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Выйти
          </button>
        </form>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-2 lg:flex-col lg:gap-1.5 lg:px-3 lg:pb-0">
        {items.map((item) => {
          const active = pathname === "/admin" || pathname.startsWith("/admin/sites");
          const isSites = item.anchor === "";
          const highlight = isSites ? active : false;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                highlight
                  ? "bg-teal-400/15 text-white ring-1 ring-inset ring-teal-300/30"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${highlight ? "bg-teal-300" : "bg-slate-500"}`}
                aria-hidden
              />
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-slate-500" aria-hidden />
          На главную
        </Link>
      </nav>

      <div className="mt-auto hidden border-t border-white/10 p-4 lg:block">
        <p className="px-2 text-[11px] uppercase tracking-[0.16em] text-teal-200/50">Сессия</p>
        <p className="px-2 pb-3 pt-1 text-xs text-slate-400">Администратор</p>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-left text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            Выйти из панели
          </button>
        </form>
      </div>
    </aside>
  );
}
