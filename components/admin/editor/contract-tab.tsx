"use client";

import type { Contract, Stats } from "@/lib/schema/site";
import type { FieldErrors } from "./types";
import { Field, FormSection, Input, TagInput, Textarea, clampInt } from "./fields";

export function ContractTab({
  contract,
  stats,
  errors,
  onContractChange,
  onStatsChange,
}: {
  contract: Contract;
  stats: Stats;
  errors: FieldErrors;
  onContractChange: (patch: Partial<Contract>) => void;
  onStatsChange: (patch: Partial<Stats>) => void;
}) {
  return (
    <>
      <FormSection
        title="Гарантии и договор"
        description="Что именно закреплено на бумаге. Эти пункты выводятся блоком «Гарантии и договор»."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Гарантия, лет" htmlFor="contract-years" error={errors["contract.guaranteeYears"]}>
            <Input
              id="contract-years"
              type="number"
              min={0}
              max={50}
              value={contract.guaranteeYears}
              onChange={(event) => onContractChange({ guaranteeYears: clampInt(event.target.value, 0, 50) ?? 0 })}
            />
          </Field>
          <Field label="Что покрывает гарантия" htmlFor="contract-text" error={errors["contract.guaranteeText"]} className="sm:col-span-2">
            <Textarea
              id="contract-text"
              value={contract.guaranteeText}
              onChange={(event) => onContractChange({ guaranteeText: event.target.value })}
              placeholder="3 года на все работы и материалы. Косметические дефекты устраняем в течение недели."
              maxLength={1200}
            />
          </Field>
          <Field label="Условия оплаты" htmlFor="contract-payment" error={errors["contract.paymentTerms"]} className="sm:col-span-3">
            <Textarea
              id="contract-payment"
              value={contract.paymentTerms}
              onChange={(event) => onContractChange({ paymentTerms: event.target.value })}
              placeholder="Оплата по этапам после приёмки. Аванс не берём."
              maxLength={600}
            />
          </Field>
          <Field label="Сроки работ" htmlFor="contract-terms" error={errors["contract.workTerms"]} className="sm:col-span-3">
            <Textarea
              id="contract-terms"
              value={contract.workTerms}
              onChange={(event) => onContractChange({ workTerms: event.target.value })}
              placeholder="Сроки фиксируются в договоре. Просрочка по нашей вине — скидка 0,5% в день."
              maxLength={600}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Цифры" description="Счётчики на сайте: объекты, опыт, бригада и районы работы. Нулевые значения не показываются.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Объектов сдано" htmlFor="stats-objects" error={errors["stats.objectsDone"]}>
            <Input id="stats-objects" type="number" min={0} value={stats.objectsDone} onChange={(event) => onStatsChange({ objectsDone: clampInt(event.target.value, 0, 100000) ?? 0 })} />
          </Field>
          <Field label="Лет на рынке" htmlFor="stats-years" error={errors["stats.yearsOnMarket"]}>
            <Input id="stats-years" type="number" min={0} max={100} value={stats.yearsOnMarket} onChange={(event) => onStatsChange({ yearsOnMarket: clampInt(event.target.value, 0, 100) ?? 0 })} />
          </Field>
          <Field label="Человек в бригаде" htmlFor="stats-team" error={errors["stats.teamSize"]}>
            <Input id="stats-team" type="number" min={0} max={1000} value={stats.teamSize} onChange={(event) => onStatsChange({ teamSize: clampInt(event.target.value, 0, 1000) ?? 0 })} />
          </Field>
          <Field label="Районы работы" htmlFor="stats-districts" error={errors["stats.districts"]} className="sm:col-span-3" hint="Через запятую. Используются в разметке schema.org как areaServed">
            <TagInput id="stats-districts" values={stats.districts} onChange={(districts) => onStatsChange({ districts })} placeholder="Центр, Северный, Южный" max={30} />
          </Field>
        </div>
      </FormSection>
    </>
  );
}
