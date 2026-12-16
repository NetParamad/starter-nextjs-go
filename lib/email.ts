import nodemailer from "nodemailer";
import { getEnv } from "@/lib/env";
import { log } from "@/lib/logger";

function getTransport() {
  const env = getEnv();
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });
}

async function sendMail(message: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  const env = getEnv();
  try {
    await getTransport().sendMail({
      from: env.SMTP_FROM,
      ...message,
    });
  } catch (error) {
    log("error", "Failed to send email", {
      to: message.to,
      subject: message.subject,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

export async function sendOrganizationInvitationEmail(input: {
  to: string;
  inviterName: string;
  organizationName: string;
  role: string;
  link: string;
}) {
  const subject = `You're invited to ${input.organizationName}`;
  const text = `${input.inviterName} invited you to join ${input.organizationName} as ${input.role}. Accept the invitation: ${input.link}`;
  await sendMail({
    to: input.to,
    subject,
    text,
    html: `<p>${escapeHtml(input.inviterName)} invited you to join <strong>${escapeHtml(input.organizationName)}</strong> as ${escapeHtml(input.role)}.</p><p><a href="${escapeHtml(input.link)}">Accept invitation</a></p>`,
  });
}

export async function sendPasswordResetEmail(input: {
  to: string;
  name: string;
  link: string;
}) {
  const subject = "Reset your password";
  const text = `Hi ${input.name}, reset your password: ${input.link}`;
  await sendMail({
    to: input.to,
    subject,
    text,
    html: `<p>Hi ${escapeHtml(input.name)},</p><p>Use the link below to reset your password. It expires in one hour.</p><p><a href="${escapeHtml(input.link)}">Reset password</a></p>`,
  });
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
