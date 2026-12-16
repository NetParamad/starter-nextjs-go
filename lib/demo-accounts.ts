import { getEnv } from "@/lib/env";

export type DemoAccount = {
  role: "owner" | "admin" | "member" | "viewer";
  name: string;
  email: string;
  password: string;
};

const demoProfiles: { role: DemoAccount["role"]; name: string; email: string }[] = [
  { role: "admin", name: "Admin", email: "admin@example.com" },
  { role: "member", name: "Member", email: "member@example.com" },
  { role: "viewer", name: "Viewer", email: "viewer@example.com" },
];

export function getDemoAccounts(): DemoAccount[] {
  const env = getEnv();
  return [
    {
      role: "owner",
      name: env.SEED_OWNER_NAME,
      email: env.SEED_OWNER_EMAIL.toLowerCase(),
      password: env.SEED_OWNER_PASSWORD,
    },
    ...demoProfiles.map((profile) => ({
      ...profile,
      password: env.SEED_DEMO_PASSWORD,
    })),
  ];
}

export function shouldShowDemoAccounts(): boolean {
  return process.env.NODE_ENV !== "production" || getEnv().SHOW_DEMO_ACCOUNTS;
}
