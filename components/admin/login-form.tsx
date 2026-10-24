"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";

const initialState: LoginState = { error: "" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label htmlFor="password" className="field-label">
          Пароль администратора
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="field-input"
          placeholder="Введите пароль"
        />
      </div>

      {state.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full py-3" disabled={pending}>
        {pending ? "Проверяем…" : "Войти"}
      </button>

      <p className="text-xs leading-relaxed text-slate-500">
        Доступ только для сотрудников. Пароль задаётся переменной окружения{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">ADMIN_PASSWORD</code>.
      </p>
    </form>
  );
}
