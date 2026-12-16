"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { writeAuditEvent } from "@/lib/audit";
import { auth } from "@/lib/auth";
import { getAppUrl, isOidcEnabled } from "@/lib/env";
import { getRequestMeta, log } from "@/lib/logger";

const signInSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const emailSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

const resetSchema = z
  .object({
    token: z.string().min(1, "Reset token is missing"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export async function signInAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const requestHeaders = await headers();
  const meta = getRequestMeta(requestHeaders);
  const email = parsed.data.email.trim().toLowerCase();

  try {
    await auth.api.signInEmail({
      body: { email, password: parsed.data.password },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Sign in failed", {
      email,
      error: error instanceof Error ? error.message : String(error),
    });
    await writeAuditEvent({
      action: "auth.sign_in_failed",
      targetType: "email",
      metadata: { email },
      ...meta,
    });
    return { error: "Invalid email or password" };
  }

  const nextPath = String(formData.get("next") ?? "");
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/dashboard";
  redirect(safeNext);
}

export async function signOutAction() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (session) {
    await writeAuditEvent({
      actorId: session.user.id,
      action: "auth.signed_out",
      targetType: "session",
      targetId: session.session.id,
      ...getRequestMeta(requestHeaders),
    });
    await auth.api.signOut({ headers: requestHeaders });
  }
  redirect("/sign-in");
}

export async function requestPasswordResetAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid email" };
  }

  const requestHeaders = await headers();
  const email = parsed.data.email.trim().toLowerCase();

  await writeAuditEvent({
    action: "auth.password_reset.requested",
    targetType: "email",
    metadata: { email },
    ...getRequestMeta(requestHeaders),
  });

  try {
    await auth.api.requestPasswordReset({
      body: {
        email,
        redirectTo: `${getAppUrl()}/reset-password`,
      },
      headers: requestHeaders,
    });
  } catch (error) {
    log("error", "Password reset request failed", {
      email,
      error: error instanceof Error ? error.message : String(error),
    });
  }

  return {
    success:
      "If an account exists for that email, a password reset link has been sent.",
  };
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    await auth.api.resetPassword({
      body: {
        token: parsed.data.token,
        newPassword: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (error) {
    log("warn", "Password reset failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "This reset link is invalid or has expired." };
  }

  return { success: "Password updated. You can sign in with your new password." };
}

export async function signInOidcAction() {
  if (!isOidcEnabled()) {
    redirect("/sign-in?error=oidc_unavailable");
  }

  const requestHeaders = await headers();
  const result = await auth.api.signInSocial({
    body: {
      provider: "oidc",
      callbackURL: "/dashboard",
      errorCallbackURL: "/sign-in?error=oidc",
    },
    headers: requestHeaders,
  });

  if (result.url) {
    redirect(result.url);
  }
  redirect("/sign-in?error=oidc");
}
