const LOG_LEVELS = new Set(["fatal", "error", "warn", "info", "debug", "trace", "silent"]);

export function readHubConfig(env = process.env) {
  const databaseUrl = env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to start the Healexe hub.");
  }

  let parsedDatabaseUrl;
  try {
    parsedDatabaseUrl = new URL(databaseUrl);
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.");
  }
  if (
    !["postgres:", "postgresql:"].includes(parsedDatabaseUrl.protocol) ||
    !parsedDatabaseUrl.hostname
  ) {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.");
  }

  const host = env.HUB_HOST === undefined ? "127.0.0.1" : env.HUB_HOST.trim();
  if (!host) throw new Error("HUB_HOST must not be empty.");

  const port = env.HUB_PORT === undefined ? 3001 : Number(env.HUB_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("HUB_PORT must be an integer between 1 and 65535.");
  }

  const logLevel = env.HUB_LOG_LEVEL ?? "info";
  if (!LOG_LEVELS.has(logLevel)) {
    throw new Error("HUB_LOG_LEVEL must be a supported log level.");
  }

  return { databaseUrl, host, port, logLevel };
}
