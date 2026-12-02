const LETTERS = /[a-zA-Zа-яА-ЯёЁ]/;
const EXTENSION = /(?:доб\.?|добавоч|ext\.?)/i;

/**
 * Приводит ввод к E.164 (`+` и 8–15 цифр).
 * Российские номера понимает в привычной записи: `8 900…`, `+7 900…`, 10 цифр без кода страны.
 * Остальные страны принимает по коду: `+44 20 7946 0958` → `+442079460958`.
 */
export function normalizePhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || LETTERS.test(trimmed) || EXTENSION.test(trimmed)) return null;

  const plusCount = (trimmed.match(/\+/g) ?? []).length;
  if (plusCount > 1 || (plusCount === 1 && !trimmed.startsWith("+"))) return null;
  const hasPlus = trimmed.startsWith("+");

  const digits = trimmed.replace(/\D/g, "");
  if ((digits[0] === "7" || (!hasPlus && digits[0] === "8")) && digits.length === 11) {
    return `+7${digits.slice(1)}`;
  }
  if (!hasPlus && digits.length === 10) return `+7${digits}`;

  if (digits.length < 8 || digits.length > 15 || digits[0] === "0" || digits[0] === "7") return null;
  // Одиннадцать цифр с восьмёрки — это российский номер без «+», а не код страны (8xx короче).
  if (digits[0] === "8" && digits.length === 11) return null;
  return `+${digits}`;
}

/** В UI российский номер показываем с группами, остальные — каноническим E.164. */
export function formatPhone(e164: string): string {
  const canonical = normalizePhone(e164);
  if (!canonical) return e164;
  if (canonical.length === 12 && canonical.startsWith("+7")) {
    const digits = canonical.slice(2);
    return `+7 ${digits.slice(0, 3)} ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
  }
  return canonical;
}

/** Только для логов: оставляет код страны и последние цифры. */
export function maskPhone(e164: string): string {
  const canonical = normalizePhone(e164);
  if (!canonical) return "[invalid phone]";
  const head = canonical.slice(0, Math.min(5, canonical.length - 6));
  return `${head}****${canonical.slice(-4)}`;
}
