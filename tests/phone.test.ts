import { describe, expect, it } from "vitest";
import { formatPhone, maskPhone, normalizePhone } from "@/lib/phone";

describe("normalizePhone", () => {
  it.each([
    "8 900 000-00-00",
    "+7 (900) 000 00 00",
    "79000000000",
    "89000000000",
    "9000000000",
    "+7-900-000-00-00",
  ])("normalizes %s to canonical E.164", (input) => {
    expect(normalizePhone(input)).toBe("+79000000000");
  });

  it.each(["12345", "abc", "", "+7 900 000 00 00 12", "9000000000 доб. 12"])("rejects %s", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("phone presentation", () => {
  it("formats a readable full phone for UI", () => {
    expect(formatPhone("+79000000000")).toBe("+7 900 000-00-00");
  });

  it("masks a phone only for logs", () => {
    expect(maskPhone("+79000000000")).toBe("+7900****0000");
  });
});
