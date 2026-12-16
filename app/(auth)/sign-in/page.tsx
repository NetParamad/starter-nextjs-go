import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { auth } from "@/lib/auth";
import { getDemoAccounts, shouldShowDemoAccounts } from "@/lib/demo-accounts";
import { isOidcEnabled } from "@/lib/env";

export const instant = false;
export const metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <div className="w-full max-w-sm md:max-w-4xl">
      <LoginForm
        oidcEnabled={isOidcEnabled()}
        nextPath={next}
        resetSuccess={params.reset === "1"}
        oidcError={params.error === "oidc"}
        demoAccounts={shouldShowDemoAccounts() ? getDemoAccounts() : undefined}
      />
    </div>
  );
}
