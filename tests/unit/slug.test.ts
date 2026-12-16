import { describe, expect, it } from "vitest";
import { slugify } from "@/lib/slug";

describe("slugify", () => {
  it("normalizes spaces and punctuation", () => {
    expect(slugify("  Acme Inc! ")).toBe("acme-inc");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("--Hello, World--")).toBe("hello-world");
  });

  it("caps long values at 48 characters", () => {
    expect(slugify("a".repeat(80)).length).toBe(48);
  });
});
