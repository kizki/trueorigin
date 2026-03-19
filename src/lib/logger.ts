type LogLevel = "debug" | "info" | "warn" | "error";

type LogMeta = Record<string, unknown>;

function shouldLogDebug() {
  return process.env.NODE_ENV !== "production";
}

export function log(level: LogLevel, message: string, meta: LogMeta = {}) {
  const payload = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...meta,
  };

  // In prod, keep logs lean: info/warn/error only
  if (process.env.NODE_ENV === "production" && level === "debug") return;
  if (level === "debug" && !shouldLogDebug()) return;

  const fn =
    level === "error"
      ? console.error
      : level === "warn"
      ? console.warn
      : console.log;

  fn(JSON.stringify(payload));
}
