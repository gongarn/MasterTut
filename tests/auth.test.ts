import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieSet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({ set: cookieSet }),
}));

import { login, SESSION_COOKIE } from "@/lib/auth";

describe("admin login cookie", () => {
  beforeEach(() => {
    cookieSet.mockClear();
    process.env.ADMIN_PASSWORD = "admin";
    process.env.SESSION_SECRET = "test-secret-at-least-thirty-two-characters";
    delete process.env.COOKIE_SECURE;
  });

  it("allows an HTTP production login on localhost", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.APP_URL = "http://localhost:3000";
    expect(await login("admin")).toBe(true);
    expect(cookieSet).toHaveBeenCalledWith(SESSION_COOKIE, expect.any(String), expect.objectContaining({ httpOnly: true, secure: false }));
  });

  it("keeps Secure enabled for HTTPS production deployments", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.APP_URL = "https://sites.example.ru";
    expect(await login("admin")).toBe(true);
    expect(cookieSet).toHaveBeenCalledWith(SESSION_COOKIE, expect.any(String), expect.objectContaining({ httpOnly: true, secure: true }));
  });
});
