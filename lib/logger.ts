type LogLevel = "info" | "warn" | "error";

type LogFields = Record<string, unknown>;

export function log(level: LogLevel, message: string, fields: LogFields = {}) {
  const entry = {
    level,
    time: new Date().toISOString(),
    message,
    ...fields,
  };

  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export function getRequestMeta(headers: Headers) {
  return {
    requestId: headers.get("x-request-id") ?? undefined,
    ipAddress:
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      headers.get("x-real-ip") ??
      null,
    userAgent: headers.get("user-agent") ?? null,
  };
}
