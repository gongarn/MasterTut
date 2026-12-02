"use client";

import { useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { formatPhone, normalizePhone } from "@/lib/phone";

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("min-w-0", className)}>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx("field-input", className)} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx("field-input min-h-[92px] resize-y leading-relaxed", className)} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cx("field-input", className)}>
      {children}
    </select>
  );
}

export function FormSection({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("border-t border-slate-100 px-5 py-6 first:border-t-0 sm:px-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
          {description ? <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className="btn-primary mt-4 px-3.5 py-2">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function RowControls({
  index,
  total,
  onMove,
  onRemove,
  disabled,
}: {
  index: number;
  total: number;
  onMove: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onMove(index, -1)}
        disabled={disabled || index === 0}
        aria-label="Поднять выше"
        title="Поднять выше"
        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-300 bg-white text-sm text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 disabled:opacity-40"
      >
        ↑
      </button>
      <button
        type="button"
        onClick={() => onMove(index, 1)}
        disabled={disabled || index === total - 1}
        aria-label="Опустить ниже"
        title="Опустить ниже"
        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-300 bg-white text-sm text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 disabled:opacity-40"
      >
        ↓
      </button>
      <button
        type="button"
        onClick={() => onRemove(index)}
        disabled={disabled}
        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-40"
      >
        Удалить
      </button>
    </div>
  );
}

export function TagInput({
  id,
  values,
  onChange,
  placeholder,
  max,
  error,
}: {
  id?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  max?: number;
  error?: string;
}) {
  const [draft, setDraft] = useState("");

  function add(raw: string) {
    const parts = raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    const next = [...values];
    for (const part of parts) {
      const value = part.slice(0, 80);
      if (!next.includes(value) && (max === undefined || next.length < max)) next.push(value);
    }
    onChange(next);
    setDraft("");
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-300 bg-white p-2 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 py-1 pl-2 pr-1 text-xs font-medium text-slate-700"
          >
            {value}
            <button
              type="button"
              onClick={() => onChange(values.filter((item) => item !== value))}
              aria-label={`Удалить «${value}»`}
              className="grid h-4 w-4 place-items-center rounded text-slate-500 transition hover:bg-slate-300 hover:text-slate-800"
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              add(draft);
            }
          }}
          onBlur={() => add(draft)}
          placeholder={values.length === 0 ? placeholder : "Ещё…"}
          className="min-w-[140px] flex-1 border-0 bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-slate-400"
        />
      </div>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Enter или запятая — добавить</p>
        <button
          type="button"
          onClick={() => add(draft)}
          disabled={!draft.trim() || (max !== undefined && values.length >= max)}
          className="text-xs font-semibold text-teal-700 transition hover:text-teal-800 disabled:opacity-40"
        >
          Добавить
        </button>
      </div>
      {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-teal-600"
      />
      <span>
        <span className="block text-sm font-medium text-slate-700">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-slate-500">{hint}</span> : null}
      </span>
    </label>
  );
}

export function PhoneInput({
  id,
  value,
  onChange,
  invalid,
  placeholder = "+7 999 123-45-67 или +44 20 7946 0958",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");

  return (
    <input
      id={id}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      maxLength={30}
      value={focused ? draft : value ? formatPhone(value) : ""}
      placeholder={placeholder}
      onFocus={() => {
        setDraft(value ? formatPhone(value) : "");
        setFocused(true);
      }}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(event.target.value);
      }}
      onBlur={() => {
        const normalized = normalizePhone(draft);
        onChange(normalized ?? draft.trim());
        setFocused(false);
      }}
      className={cx("field-input", invalid && "border-red-300 focus:border-red-500 focus:ring-red-100")}
    />
  );
}

export function clampInt(raw: string, min: number, max: number): number | undefined {
  if (!raw.trim()) return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return undefined;
  return Math.min(max, Math.max(min, Math.trunc(parsed)));
}
