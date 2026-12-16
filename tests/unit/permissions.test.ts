import { describe, expect, it } from "vitest";
import { can } from "@/lib/auth/permissions";

describe("role permissions", () => {
  it("allows owner to do every supported action", () => {
    expect(can("owner", "organization:delete")).toBe(true);
    expect(can("owner", "organization:update")).toBe(true);
    expect(can("owner", "member:update")).toBe(true);
    expect(can("owner", "invitation:create")).toBe(true);
    expect(can("owner", "audit:read")).toBe(true);
    expect(can("owner", "settings:update")).toBe(true);
  });

  it("prevents admin from deleting an organization", () => {
    expect(can("admin", "organization:delete")).toBe(false);
    expect(can("admin", "member:create")).toBe(true);
    expect(can("admin", "settings:update")).toBe(true);
  });

  it("limits members and viewers to read-only audit access", () => {
    for (const role of ["member", "viewer"]) {
      expect(can(role, "audit:read")).toBe(true);
      expect(can(role, "member:create")).toBe(false);
      expect(can(role, "member:update")).toBe(false);
      expect(can(role, "invitation:create")).toBe(false);
      expect(can(role, "organization:update")).toBe(false);
      expect(can(role, "organization:delete")).toBe(false);
      expect(can(role, "settings:update")).toBe(false);
    }
  });

  it("denies unknown roles", () => {
    expect(can("superuser", "audit:read")).toBe(false);
  });
});
