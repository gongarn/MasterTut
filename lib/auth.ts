import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const SESSION_COOKIE = "mastertut_session";
const maxAge = 60 * 60 * 8;

function secret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is required");
  return "local-development-secret-change-me";
}

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === "production" ? "" : "admin");
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionToken(): string {
  const expires = String(Date.now() + maxAge * 1000);
  return `${expires}.${sign(expires)}`;
}

export function validSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expires, signature, extra] = token.split(".");
  if (!expires || !signature || extra || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(sign(expires));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return validSessionToken(store.get(SESSION_COOKIE)?.value);
}

export function requestIsAuthenticated(request: NextRequest): boolean {
  return validSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

function shouldUseSecureCookie(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return process.env.APP_URL?.startsWith("https://") ?? false;
}

export async function login(password: string): Promise<boolean> {
  const actual = Buffer.from(password);
  const expected = Buffer.from(adminPassword());
  if (!expected.length || actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge,
  });
  return true;
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
