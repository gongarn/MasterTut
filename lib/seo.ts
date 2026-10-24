export function schemaOpeningHours(workHours?: string): string {
  if (!workHours) return "Mo-Su 00:00-23:59";
  const times = [...workHours.matchAll(/(?:с\s*)?([01]?\d|2[0-3]):([0-5]\d)\s*(?:до|[-–—])\s*([01]?\d|2[0-3]):([0-5]\d)/gi)];
  if (times.length) return times.map((match) => `Mo-Su ${match[1].padStart(2, "0")}:${match[2]}-${match[3].padStart(2, "0")}:${match[4]}`).join(", ");
  if (/круглосуточ/i.test(workHours)) return "Mo-Su 00:00-23:59";
  return "Mo-Su 08:00-22:00";
}
