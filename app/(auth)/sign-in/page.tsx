import { redirect } from "next/navigation";
import { SignInForm } from "@/components/forms/sign-in-form";
import { auth } from "@/lib/auth";
import { isOidcEnabled } from "@/lib/env";
import { headers } from "next/headers";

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
    <SignInForm
      oidcEnabled={isOidcEnabled()}
      nextPath={next}
      resetSuccess={params.reset === "1"}
      oidcError={params.error === "oidc"}
    />
  );
}
