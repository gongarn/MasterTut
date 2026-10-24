export type ApiIssue = { path?: string; message: string };
export type ApiErrorBody = { error?: string; issues?: ApiIssue[] } & Record<string, unknown>;

export async function readApiJson(response: Response): Promise<ApiErrorBody> {
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return {};
  }
}

export function readSiteId(body: ApiErrorBody): string | null {
  const site = body.site;
  if (site && typeof site === "object" && "id" in site && typeof site.id === "string" && site.id) {
    return site.id;
  }
  return null;
}

export function collectIssues(body: ApiErrorBody | null | undefined): {
  messages: string[];
  fields: Record<string, string>;
} {
  const messages: string[] = [];
  const fields: Record<string, string> = {};
  for (const issue of body?.issues ?? []) {
    const message = typeof issue?.message === "string" ? issue.message : "";
    if (!message) continue;
    if (issue.path) {
      fields[issue.path] ??= message;
      messages.push(message);
    } else {
      messages.push(message);
    }
  }
  if (messages.length === 0 && body?.error) messages.push(body.error);
  return { messages: Array.from(new Set(messages)), fields };
}
