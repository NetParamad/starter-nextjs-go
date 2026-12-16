import { describe, expect, it } from "vitest";
import { hoursAgo, isExpired } from "@/lib/time";

describe("time helpers", () => {
  it("detects expired dates", () => {
    const now = new Date("2026-01-01T12:00:00Z").getTime();
    expect(isExpired(new Date("2026-01-01T11:59:59Z"), now)).toBe(true);
    expect(isExpired(new Date("2026-01-01T12:00:01Z"), now)).toBe(false);
  });

  it("subtracts hours from a reference time", () => {
    const now = new Date("2026-01-01T12:00:00Z").getTime();
    expect(hoursAgo(24, now).toISOString()).toBe("2025-12-31T12:00:00.000Z");
  });
});
