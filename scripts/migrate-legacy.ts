/**
 * Приводит сайты эпохи T-001 к схеме T-002: вертикали и design-JSON,
 * которые новый код не может распарсить. Такие сайты снимаются с публикации,
 * чтобы вместо 500 на витрине была честная 404, а в админке осталась возможность дозаполнить.
 *
 *   pnpm legacy:migrate            — применить
 *   pnpm legacy:migrate --dry-run  — только показать план
 */
import { PrismaClient } from "@prisma/client";
import { contractSchema, designOverrideSchema, statsSchema, verticalSlugs, type DesignOverride } from "../lib/schema/site";
import { normalizeVertical } from "../lib/verticals";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./mastertut.db";
}

const db = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

const fallbackVertical = "renovation";

function parseJsonSafe(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Оставляет только известные новому коду поля дизайна; неизвестные (classic/bold/minimal) отбрасывает. */
function cleanDesign(raw: string): { design: DesignOverride; changed: boolean } {
  const parsed = parseJsonSafe(raw);
  if (parsed === null || typeof parsed !== "object") return { design: {}, changed: true };
  const result = designOverrideSchema.safeParse(parsed);
  if (result.success) return { design: result.data, changed: false };
  const known = designOverrideSchema.partial().safeParse(parsed);
  return { design: known.success ? { ...known.data, sectionOrder: undefined } : {}, changed: true };
}

function validJson(raw: string, schema: typeof contractSchema | typeof statsSchema): string {
  const parsed = parseJsonSafe(raw);
  return parsed !== null && schema.safeParse(parsed).success ? raw : "{}";
}

async function main() {
  const sites = await db.site.findMany({
    select: { id: true, slug: true, status: true, vertical: true, design: true, contract: true, stats: true },
    orderBy: { createdAt: "asc" },
  });

  const knownVerticals = new Set<string>(verticalSlugs);
  const rows: string[] = [];
  let touched = 0;

  for (const site of sites) {
    const candidate = knownVerticals.has(site.vertical) ? site.vertical : normalizeVertical(site.vertical);
    const vertical = knownVerticals.has(candidate) ? candidate : fallbackVertical;
    const { design, changed } = cleanDesign(site.design);
    const contract = validJson(site.contract, contractSchema);
    const stats = validJson(site.stats, statsSchema);
    const needsUpdate =
      vertical !== site.vertical || changed || contract !== site.contract || stats !== site.stats;

    if (!needsUpdate) continue;

    touched += 1;
    const note = site.status === "published" ? "published → draft" : site.status;
    rows.push(
      `${site.slug}: vertical ${site.vertical} → ${vertical}; design ${changed ? "очищен" : "без изменений"}; ${note}`,
    );

    if (dryRun) continue;
    await db.site.update({
      where: { id: site.id },
      data: {
        vertical,
        design: JSON.stringify(design),
        contract,
        stats,
        status: site.status === "published" ? "draft" : site.status,
      },
    });
  }

  if (rows.length === 0) {
    console.log("[legacy] Нечего мигрировать: все сайты уже в схеме T-002.");
    return;
  }

  for (const row of rows) console.log(`[legacy] ${row}`);
  console.log(
    dryRun
      ? `[legacy] --dry-run: записано 0 из ${touched}, изменения не применялись.`
      : `[legacy] Обновлено сайтов: ${touched}. Они в черновиках: откройте в админке, добавьте объект с обложкой и опубликуйте заново.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("[legacy] Ошибка:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
