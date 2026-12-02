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

  it.each([
    ["+44 20 7946 0958", "+442079460958"],
    ["+1 (202) 555-0143", "+12025550143"],
    ["+995 555 123 456", "+995555123456"],
    ["+971 50 123 4567", "+971501234567"],
    ["+49 30 12345678", "+493012345678"],
    ["+86 138 0013 8000", "+8613800138000"],
    ["+380 44 123 4567", "+380441234567"],
  ])("normalizes international %s to %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    "12345",
    "abc",
    "",
    "+7 900 000 00 00 12",
    "9000000000 доб. 12",
    "+0 123 456 78",
    "+8 900 000 00 00",
    "1234567",
    "+1 234 567 890 123 456",
  ])("rejects %s", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("phone presentation", () => {
  it("formats a readable full phone for UI", () => {
    expect(formatPhone("+79000000000")).toBe("+7 900 000-00-00");
  });

  it("keeps international numbers in canonical E.164 for UI", () => {
    expect(formatPhone("+44 20 7946 0958")).toBe("+442079460958");
    expect(formatPhone("+995 555 123 456")).toBe("+995555123456");
  });

  it("masks a phone only for logs", () => {
    expect(maskPhone("+79000000000")).toBe("+7900****0000");
    expect(maskPhone("+442079460958")).toBe("+4420****0958");
    expect(maskPhone("+12025550143")).toBe("+1202****0143");
  });
});
