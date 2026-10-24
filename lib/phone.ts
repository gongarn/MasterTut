export function normalizePhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (/[a-zA-Zа-яА-ЯёЁ]/.test(trimmed) || /(?:доб\.?|добавоч|ext\.?)/i.test(trimmed)) return null;
  if ((trimmed.match(/\+/g) || []).length > 1 || (trimmed.includes("+") && !trimmed.startsWith("+"))) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 11 && ["7", "8"].includes(digits[0])) return `+7${digits.slice(1)}`;
  if (digits.length === 10) return `+7${digits}`;
  return null;
}

export function formatPhone(e164: string): string {
  const canonical = normalizePhone(e164);
  if (!canonical) return e164;
  const d = canonical.slice(2);
  return `+7 ${d.slice(0, 3)} ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}`;
}

export function maskPhone(e164: string): string {
  const canonical = normalizePhone(e164);
  return canonical ? `${canonical.slice(0, 5)}****${canonical.slice(-4)}` : "[invalid phone]";
}
