"use client";

import { useEffect, useRef, useState } from "react";

export function CopySiteLink({ slug, className = "btn-secondary px-3 py-2 text-xs" }: { slug: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const url = `${window.location.origin}/s/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setError(false);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const succeeded = document.execCommand("copy");
      input.remove();
      setCopied(succeeded);
      setError(!succeeded);
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCopied(false);
      setError(false);
    }, 2500);
  }

  return <button type="button" onClick={() => void copy()} className={className} title={`Скопировать ссылку /s/${slug} для клиента`} aria-live="polite">
    {copied ? "Ссылка скопирована ✓" : error ? "Не удалось скопировать" : "Скопировать ссылку"}
  </button>;
}
