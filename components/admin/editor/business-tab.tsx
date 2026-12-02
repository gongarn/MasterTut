"use client";

import type { Business } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { Field, FormSection, Input, PhoneInput, TagInput, clampInt } from "./fields";

export function BusinessTab({
  value,
  errors,
  onChange,
}: {
  value: Business;
  errors: FieldErrors;
  onChange: (patch: Partial<Business>) => void;
}) {
  return (
    <>
      <FormSection title="Основное" description="Данные компании, которые увидят клиенты на сайте.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Название бизнеса" htmlFor="biz-name" error={errors["business.name"]} className="sm:col-span-2">
            <Input
              id="biz-name"
              value={value.name}
              onChange={(event) => onChange({ name: event.target.value })}
              placeholder="Например, Сантехника Петрова"
              maxLength={120}
            />
          </Field>
          <Field label="Юридическое название" htmlFor="biz-legal" hint="Необязательно" error={errors["business.legalName"]}>
            <Input
              id="biz-legal"
              value={value.legalName ?? ""}
              onChange={(event) => onChange({ legalName: event.target.value })}
              placeholder="ИП Петров И. И."
              maxLength={160}
            />
          </Field>
          <Field label="ИНН" htmlFor="biz-inn" hint="Необязательно" error={errors["business.inn"]}>
            <Input
              id="biz-inn"
              value={value.inn ?? ""}
              onChange={(event) => onChange({ inn: event.target.value })}
              placeholder="123456789012"
              maxLength={20}
            />
          </Field>
          <Field label="Гарантия" htmlFor="biz-guarantee" hint="Например: 2 года на работы" error={errors["business.guarantee"]} className="sm:col-span-2">
            <Input
              id="biz-guarantee"
              value={value.guarantee ?? ""}
              onChange={(event) => onChange({ guarantee: event.target.value })}
              maxLength={120}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Контакты" description="Телефон хранится в формате E.164 любой страны. Российские номера на сайте показываются группами, остальные — кодом страны и цифрами.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Телефон" htmlFor="biz-phone" error={errors["business.phone"]} hint="Например: +7 999 123-45-67 или +44 20 7946 0958">
            <PhoneInput
              id="biz-phone"
              value={value.phone}
              onChange={(phone) => onChange({ phone })}
              invalid={Boolean(errors["business.phone"])}
            />
          </Field>
          <Field label="WhatsApp" htmlFor="biz-whatsapp" error={errors["business.whatsapp"]} hint="Необязательно, тот же формат с кодом страны">
            <PhoneInput
              id="biz-whatsapp"
              value={value.whatsapp ?? ""}
              onChange={(whatsapp) => onChange({ whatsapp })}
              invalid={Boolean(errors["business.whatsapp"])}
            />
          </Field>
          <Field label="Telegram" htmlFor="biz-telegram" hint="Ссылка, @username или номер" error={errors["business.telegram"]}>
            <Input
              id="biz-telegram"
              value={value.telegram ?? ""}
              onChange={(event) => onChange({ telegram: event.target.value })}
              placeholder="@mastertut"
              maxLength={80}
            />
          </Field>
          <Field
            label="Telegram chat ID для заявок"
            htmlFor="biz-telegram-chat"
            hint="Необязательно. Числовой ID клиента или @канал. Клиент должен нажать Start у бота."
            error={errors["business.telegramChatId"]}
            className="sm:col-span-2"
          >
            <Input
              id="biz-telegram-chat"
              value={value.telegramChatId ?? ""}
              onChange={(event) => onChange({ telegramChatId: event.target.value })}
              placeholder="123456789 или @master_orders"
              maxLength={64}
            />
          </Field>
          <Field label="Email" htmlFor="biz-email" error={errors["business.email"]}>
            <Input
              id="biz-email"
              type="email"
              value={value.email ?? ""}
              onChange={(event) => onChange({ email: event.target.value })}
              placeholder="mail@example.ru"
              maxLength={160}
            />
          </Field>
          <Field label="Адрес" htmlFor="biz-address" error={errors["business.address"]} className="sm:col-span-2">
            <Input
              id="biz-address"
              value={value.address ?? ""}
              onChange={(event) => onChange({ address: event.target.value })}
              placeholder="Город, улица, дом"
              maxLength={200}
            />
          </Field>
          <Field label="Часы работы" htmlFor="biz-hours" error={errors["business.workHours"]}>
            <Input
              id="biz-hours"
              value={value.workHours ?? ""}
              onChange={(event) => onChange({ workHours: event.target.value })}
              placeholder="Ежедневно с 8:00 до 22:00"
              maxLength={100}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="География и опыт" description="Город и районы выезда помогают клиентам понять, работаете ли вы рядом.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Город" htmlFor="biz-city" error={errors["business.city"]} hint="Обязателен для публикации">
            <Input
              id="biz-city"
              value={value.city}
              onChange={(event) => onChange({ city: event.target.value })}
              placeholder="Москва"
              maxLength={80}
            />
          </Field>
          <Field label="Лет на рынке" htmlFor="biz-years" error={errors["business.yearsOnMarket"]}>
            <Input
              id="biz-years"
              type="number"
              min={0}
              max={100}
              value={value.yearsOnMarket ?? ""}
              onChange={(event) => onChange({ yearsOnMarket: clampInt(event.target.value, 0, 100) })}
              placeholder="8"
            />
          </Field>
          <Field
            label="Районы выезда"
            htmlFor="biz-districts"
            error={errors["business.districts"]}
            hint="Добавьте по одному. Не более 30 районов."
            className="sm:col-span-2"
          >
            <TagInput
              id="biz-districts"
              values={value.districts}
              onChange={(districts) => onChange({ districts })}
              placeholder="Например, Центральный район"
              max={30}
            />
          </Field>
        </div>
      </FormSection>
    </>
  );
}
