import { NextRequest, NextResponse } from "next/server";
import type { ZodError } from "zod";
import { requestIsAuthenticated } from "@/lib/auth";

export type ApiIssue = { path?: string; message: string };

export function authenticated(request: NextRequest): boolean {
  return requestIsAuthenticated(request);
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
}

export function issuesFrom(error: ZodError): ApiIssue[] {
  return error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
}

export function invalid(error: ZodError, title = "Проверьте заполнение полей"): NextResponse {
  return NextResponse.json({ error: title, issues: issuesFrom(error) }, { status: 400 });
}

export function fail(message: string, status = 400, issues?: ApiIssue[]): NextResponse {
  return NextResponse.json(issues && issues.length > 0 ? { error: message, issues } : { error: message }, {
    status,
  });
}

export function isUniqueError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export async function readBody(request: NextRequest): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
