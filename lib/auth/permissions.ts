import { createAccessControl } from "better-auth/plugins/access";

export const statement = {
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  audit: ["read"],
  settings: ["update"],
} as const;

export const ac = createAccessControl(statement);

export const ownerRole = ac.newRole({
  organization: ["update", "delete"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  audit: ["read"],
  settings: ["update"],
});

export const adminRole = ac.newRole({
  organization: ["update"],
  member: ["create", "update", "delete"],
  invitation: ["create", "cancel"],
  audit: ["read"],
  settings: ["update"],
});

export const memberRole = ac.newRole({
  audit: ["read"],
});

export const viewerRole = ac.newRole({
  audit: ["read"],
});

export const roles = {
  owner: ownerRole,
  admin: adminRole,
  member: memberRole,
  viewer: viewerRole,
};

export type AppRole = keyof typeof roles;

export const roleLabels: Record<AppRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

export function isAppRole(value: string): value is AppRole {
  return value in roles;
}

export type Permission = `${keyof typeof statement}:${string}`;

const roleMatrix: Record<AppRole, readonly Permission[]> = {
  owner: [
    "organization:update",
    "organization:delete",
    "member:create",
    "member:update",
    "member:delete",
    "invitation:create",
    "invitation:cancel",
    "audit:read",
    "settings:update",
  ],
  admin: [
    "organization:update",
    "member:create",
    "member:update",
    "member:delete",
    "invitation:create",
    "invitation:cancel",
    "audit:read",
    "settings:update",
  ],
  member: ["audit:read"],
  viewer: ["audit:read"],
};

export function can(role: string, permission: Permission): boolean {
  if (!isAppRole(role)) return false;
  return roleMatrix[role].includes(permission);
}
