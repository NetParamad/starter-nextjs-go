import { expect, test } from "@playwright/test";
import { Client } from "pg";

const ownerEmail = process.env.SEED_OWNER_EMAIL ?? "owner@example.com";
const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? "ChangeMe123!";
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgres://postgres:postgres@localhost:5432/starter";

test("owner signs in, selects organization, invites viewer, and audit logs events", async ({
  browser,
}) => {
  const ownerContext = await browser.newContext();
  const ownerPage = await ownerContext.newPage();

  await ownerPage.goto("/");
  await expect(ownerPage).toHaveURL(/\/sign-in/);

  await ownerPage.getByLabel("Email").fill(ownerEmail);
  await ownerPage.getByLabel("Password").fill(ownerPassword);
  await ownerPage.getByRole("button", { name: "Sign in" }).click();

  await expect(ownerPage).toHaveURL(/\/onboarding/);
  await ownerPage
    .locator('[data-organization-slug="acme"]')
    .getByRole("button", { name: "Open" })
    .click();

  await expect(ownerPage).toHaveURL(/\/dashboard/);
  await expect(ownerPage.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(ownerPage.getByText("Overview for Acme Inc.")).toBeVisible();

  await ownerPage.getByRole("link", { name: /Members/ }).click();
  await expect(ownerPage).toHaveURL(/\/members/);

  const inviteEmail = `viewer+${Date.now()}@example.com`;
  await ownerPage.getByLabel("Email address").fill(inviteEmail);
  await ownerPage
    .getByRole("combobox", { name: "Role", exact: true })
    .click();
  await ownerPage.getByRole("option", { name: "Viewer" }).click();
  await ownerPage.getByRole("button", { name: "Send invitation" }).click();
  await expect(ownerPage.getByText(`Invitation sent to ${inviteEmail}.`)).toBeVisible();

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  const inviteResult = await client.query(
    "select id from invitation where email = $1 order by created_at desc limit 1",
    [inviteEmail],
  );
  const invitationId = inviteResult.rows[0]?.id as string | undefined;
  expect(invitationId).toBeTruthy();

  const invitedContext = await browser.newContext();
  const invitedPage = await invitedContext.newPage();
  await invitedPage.goto(`/accept-invitation/${invitationId}`);
  await invitedPage.getByLabel("Full name").fill("Viewer User");
  await invitedPage.getByLabel("Password", { exact: true }).fill("ViewerPass123!");
  await invitedPage.getByLabel("Confirm password").fill("ViewerPass123!");
  await invitedPage.getByRole("button", { name: "Create account and join" }).click();

  await expect(invitedPage).toHaveURL(/\/dashboard/);
  await expect(invitedPage.getByText("Overview for Acme Inc.")).toBeVisible();

  await invitedPage.getByRole("link", { name: /Settings/ }).click();
  await invitedPage.getByRole("tab", { name: "Organization" }).click();
  await expect(invitedPage.getByText("Read-only access")).toBeVisible();

  await ownerPage.getByRole("link", { name: /Audit/ }).click();
  await expect(ownerPage).toHaveURL(/\/audit/);
  await expect(ownerPage.getByText("invitation.created").first()).toBeVisible();
  await expect(ownerPage.getByText("invitation.accepted").first()).toBeVisible();

  const userResult = await client.query(
    'select id from "user" where email = $1 limit 1',
    [inviteEmail],
  );
  const invitedUserId = userResult.rows[0]?.id as string;
  expect(invitedUserId).toBeTruthy();

  await invitedContext.clearCookies();
  await invitedPage.goto("/forgot-password");
  await invitedPage.getByLabel("Email").fill(inviteEmail);
  await invitedPage.getByRole("button", { name: "Send reset link" }).click();
  await expect(invitedPage.getByText("Check your inbox")).toBeVisible();

  const tokenResult = await client.query(
    "select identifier from verification where value = $1 order by created_at desc limit 1",
    [invitedUserId],
  );
  const identifier = tokenResult.rows[0]?.identifier as string | undefined;
  expect(identifier).toMatch(/^reset-password:/);
  const resetToken = identifier!.slice("reset-password:".length);

  await invitedPage.goto(`/reset-password?token=${encodeURIComponent(resetToken)}`);
  await invitedPage.getByLabel("New password").fill("ViewerPass456!");
  await invitedPage.getByLabel("Confirm password").fill("ViewerPass456!");
  await invitedPage.getByRole("button", { name: "Reset password" }).click();
  await expect(invitedPage).toHaveURL(/\/sign-in\?reset=1/);
  await expect(
    invitedPage.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();

  await invitedPage.getByLabel("Email").fill(inviteEmail);
  await invitedPage.getByLabel("Password").fill("ViewerPass456!");
  await invitedPage.getByRole("button", { name: "Sign in" }).click();
  await expect(invitedPage).toHaveURL(/\/onboarding/);
  await invitedPage
    .locator('[data-organization-slug="acme"]')
    .getByRole("button", { name: "Open" })
    .click();
  await expect(invitedPage).toHaveURL(/\/dashboard/);

  await client.end();
  await invitedContext.close();
  await ownerContext.close();
});

test("owner can create a new organization", async ({ page }) => {
  const slug = `test-org-${Date.now()}`;
  const name = `Test Org ${Date.now()}`;

  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(ownerEmail);
  await page.getByLabel("Password").fill(ownerPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/onboarding/);

  await page.getByLabel("Organization name").fill(name);
  await page.getByLabel("Slug").fill(slug);
  await page.getByRole("button", { name: "Create organization" }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText(`Overview for ${name}.`)).toBeVisible();
});

test("anonymous users are redirected away from protected pages", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in/);
});
