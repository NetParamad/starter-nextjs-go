import { ResetPasswordForm } from "@/components/forms/reset-password-form";

export const instant = false;
export const metadata = { title: "Reset password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : undefined;
  return (
    <div className="w-full max-w-md">
      <ResetPasswordForm token={token} />
    </div>
  );
}
