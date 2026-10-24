import { statusLabel } from "./labels";

export function StatusBadge({ status }: { status: string }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        published
          ? "bg-teal-50 text-teal-800 ring-1 ring-teal-200"
          : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${published ? "bg-teal-600" : "bg-amber-500"}`} />
      {statusLabel(status)}
    </span>
  );
}
