import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const [{ auth }, { getEnv }, { db }, schema] = await Promise.all([
    import("../lib/auth"),
    import("../lib/env"),
    import("../lib/db"),
    import("../lib/db/schema"),
  ]);
  const { eq } = await import("drizzle-orm");
  const env = getEnv();
  const ctx = await auth.$context;

  const existing = await ctx.internalAdapter.findUserByEmail(
    env.SEED_OWNER_EMAIL.toLowerCase(),
  );
  let user = existing?.user;

  if (!user) {
    const hashedPassword = await ctx.password.hash(env.SEED_OWNER_PASSWORD);
    user = await ctx.internalAdapter.createUser(
      {
        name: env.SEED_OWNER_NAME,
        email: env.SEED_OWNER_EMAIL.toLowerCase(),
        emailVerified: true,
      },
      { method: "email-password" },
    );
    await ctx.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: hashedPassword,
    });
    console.log(`Created owner ${user.email} (${user.id})`);
  } else {
    console.log(`Owner ${user.email} already exists (${user.id})`);
  }

  const existingOrg = await db
    .select({ id: schema.organization.id })
    .from(schema.organization)
    .where(eq(schema.organization.slug, env.SEED_ORGANIZATION_SLUG))
    .limit(1);

  if (existingOrg.length > 0) {
    console.log(
      `Organization ${env.SEED_ORGANIZATION_SLUG} already exists (${existingOrg[0].id})`,
    );
    return;
  }

  const created = await auth.api.createOrganization({
    body: {
      name: env.SEED_ORGANIZATION_NAME,
      slug: env.SEED_ORGANIZATION_SLUG,
      userId: user.id,
    },
  });
  console.log(
    `Created organization ${env.SEED_ORGANIZATION_NAME} (${created?.id ?? "unknown"})`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
