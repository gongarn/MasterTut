import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Вход в админ-панель — МастерТут" };
export const dynamic = "force-dynamic";

const benefits = [
  "Создание сайта за пару минут",
  "Редактор контента без технических знаний",
  "Заявки с сайтов в одном месте",
];

export default async function AdminLoginPage() {
  if (await isAuthenticated()) redirect("/admin");

  return (
    <main className="admin-shell flex min-h-screen items-center justify-center px-4 py-10 font-sans">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.12)] lg:grid-cols-[1.05fr_1fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0b2f2c] p-10 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-2xl" />
          <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-emerald-300/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-400 text-sm font-black text-[#062522]">
                МТ
              </span>
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-teal-200">МастерТут</span>
            </div>
            <h1 className="mt-12 max-w-sm text-3xl font-bold leading-tight tracking-tight">
              Сайты, которые приводят заявки
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              Единая панель для управления сайтами местных мастеров: контент, оформление, публикация и заявки.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-slate-300">
              {benefits.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-300" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-teal-200/50">© {new Date().getFullYear()} МастерТут</p>
        </section>

        <section className="flex flex-col justify-center p-7 sm:p-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0b2f2c] text-sm font-black text-teal-300">
              МТ
            </span>
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-slate-700">МастерТут</span>
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">Админ-панель</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Вход для администратора</h2>
          <p className="mt-2 text-sm text-slate-600">Введите пароль, чтобы управлять сайтами и заявками.</p>
          <LoginForm />
          <Link
            href="/"
            className="mt-8 inline-flex text-sm font-medium text-slate-500 transition hover:text-teal-700"
          >
            ← Вернуться на главную
          </Link>
        </section>
      </div>
    </main>
  );
}
