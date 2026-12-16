import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const [{ auth }, { getEnv }, { db }, schema, { getDemoAccounts }] =
    await Promise.all([
      import("../lib/auth"),
      import("../lib/env"),
      import("../lib/db"),
      import("../lib/db/schema"),
      import("../lib/demo-accounts"),
    ]);
  const { and, eq } = await import("drizzle-orm");
  const env = getEnv();
  const ctx = await auth.$context;
  const accounts = getDemoAccounts();

  const users = new Map<string, { id: string; email: string; name: string }>();

  for (const account of accounts) {
    const email = account.email.toLowerCase();
    const existing = await ctx.internalAdapter.findUserByEmail(email);
    let user = existing?.user;

    if (!user) {
      const hashedPassword = await ctx.password.hash(account.password);
      user = await ctx.internalAdapter.createUser(
        {
          name: account.name,
          email,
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
      console.log(`Created ${account.role} ${user.email} (${user.id})`);
    } else {
      console.log(`${account.role} ${user.email} already exists (${user.id})`);
    }

    users.set(account.role, { id: user.id, email: user.email, name: user.name });
  }

  let orgId: string;
  const existingOrg = await db
    .select({ id: schema.organization.id })
    .from(schema.organization)
    .where(eq(schema.organization.slug, env.SEED_ORGANIZATION_SLUG))
    .limit(1);

  if (existingOrg.length > 0) {
    orgId = existingOrg[0].id;
    console.log(
      `Organization ${env.SEED_ORGANIZATION_SLUG} already exists (${orgId})`,
    );
  } else {
    const owner = users.get("owner");
    if (!owner) throw new Error("Owner account was not created");
    const created = await auth.api.createOrganization({
      body: {
        name: env.SEED_ORGANIZATION_NAME,
        slug: env.SEED_ORGANIZATION_SLUG,
        userId: owner.id,
      },
    });
    orgId = created?.id ?? "";
    if (!orgId) throw new Error("Organization was not created");
    console.log(
      `Created organization ${env.SEED_ORGANIZATION_NAME} (${orgId})`,
    );
  }

  for (const account of accounts) {
    const user = users.get(account.role);
    if (!user) continue;

    const existingMember = await db
      .select({ id: schema.member.id, role: schema.member.role })
      .from(schema.member)
      .where(
        and(
          eq(schema.member.organizationId, orgId),
          eq(schema.member.userId, user.id),
        ),
      )
      .limit(1);

    if (existingMember.length > 0) {
      if (existingMember[0].role !== account.role) {
        await db
          .update(schema.member)
          .set({ role: account.role })
          .where(eq(schema.member.id, existingMember[0].id));
        console.log(
          `Updated ${user.email} role to ${account.role} in ${env.SEED_ORGANIZATION_SLUG}`,
        );
      } else {
        console.log(
          `${user.email} already has role ${account.role} in ${env.SEED_ORGANIZATION_SLUG}`,
        );
      }
      continue;
    }

    await db.insert(schema.member).values({
      id: crypto.randomUUID(),
      organizationId: orgId,
      userId: user.id,
      role: account.role,
      createdAt: new Date(),
    });
    console.log(`Added ${user.email} as ${account.role} to ${env.SEED_ORGANIZATION_SLUG}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
