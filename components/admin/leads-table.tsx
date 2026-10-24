import { formatPhone } from "@/lib/phone";

const sourceLabels: Record<string, string> = {
  form: "Форма на сайте",
  phone: "Звонок",
  call: "Звонок",
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  email: "Email",
};

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export type LeadView = {
  id: string;
  name: string;
  phone: string;
  message: string;
  source: string;
  createdAt: string;
  siteName?: string;
  siteSlug?: string;
  siteId?: string;
};

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export function LeadsTable({
  leads,
  emptyTitle = "Заявок пока нет",
  emptyText = "Как только клиент оставит заявку на сайте, она появится здесь.",
  showSite = false,
}: {
  leads: LeadView[];
  emptyTitle?: string;
  emptyText?: string;
  showSite?: boolean;
}) {
  if (leads.length === 0) {
    return (
      <div className="px-5 py-10 text-center sm:px-6">
        <p className="text-sm font-semibold text-slate-700">{emptyTitle}</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-y border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-[0.12em] text-slate-500">
            <th scope="col" className="px-5 py-3 font-semibold sm:px-6">
              Клиент
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Телефон
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Сообщение
            </th>
            {showSite ? (
              <th scope="col" className="px-4 py-3 font-semibold">
                Сайт
              </th>
            ) : null}
            <th scope="col" className="px-5 py-3 text-right font-semibold sm:px-6">
              Получена
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {leads.map((lead) => (
            <tr key={lead.id} className="align-top transition hover:bg-slate-50/60">
              <td className="px-5 py-4 sm:px-6">
                <p className="font-semibold text-slate-900">{lead.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{sourceLabels[lead.source] ?? lead.source}</p>
              </td>
              <td className="whitespace-nowrap px-4 py-4">
                <a href={`tel:${lead.phone}`} className="font-medium text-teal-800 hover:underline">
                  {formatPhone(lead.phone)}
                </a>
              </td>
              <td className="max-w-md px-4 py-4 text-slate-600">
                <p className="line-clamp-3 whitespace-pre-line break-words">
                  {lead.message.trim() || "Без комментария"}
                </p>
              </td>
              {showSite ? (
                <td className="px-4 py-4">
                  {lead.siteId ? (
                    <a
                      href={`/admin/sites/${lead.siteId}`}
                      className="font-medium text-slate-700 hover:text-teal-700 hover:underline"
                    >
                      {lead.siteName || lead.siteSlug || "Сайт"}
                    </a>
                  ) : (
                    <span className="text-slate-500">{lead.siteName || "—"}</span>
                  )}
                  {lead.siteSlug ? <p className="mt-0.5 text-xs text-slate-400">/{lead.siteSlug}</p> : null}
                </td>
              ) : null}
              <td className="whitespace-nowrap px-5 py-4 text-right text-xs text-slate-500 sm:px-6">
                {formatDate(lead.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
