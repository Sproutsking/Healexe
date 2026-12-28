import assert from "node:assert/strict";
import test from "node:test";
import { readHubConfig } from "./config.js";

test("hub configuration uses a loopback default and accepts PostgreSQL URLs", () => {
  assert.deepEqual(
    readHubConfig({ DATABASE_URL: "postgresql://healexe@localhost/healexe" }),
    {
      databaseUrl: "postgresql://healexe@localhost/healexe",
      host: "127.0.0.1",
      port: 3001,
      logLevel: "info",
    },
  );
});

test("hub configuration rejects missing or invalid database URLs without echoing them", () => {
  assert.throws(
    () => readHubConfig({}),
    { message: "DATABASE_URL is required to start the Healexe hub." },
  );

  const invalidDatabaseUrl = "https://user:private-secret@example.test/db";
  assert.throws(
    () => readHubConfig({ DATABASE_URL: invalidDatabaseUrl }),
    (error) => {
      assert.equal(error.message, "DATABASE_URL must be a valid PostgreSQL connection URL.");
      assert.equal(error.message.includes("private-secret"), false);
      return true;
    },
  );
});

test("hub configuration rejects invalid host, port, and log level values", () => {
  const databaseEnv = { DATABASE_URL: "postgres://localhost/healexe" };
  assert.throws(
    () => readHubConfig({ ...databaseEnv, HUB_HOST: "   " }),
    { message: "HUB_HOST must not be empty." },
  );
  assert.throws(
    () => readHubConfig({ ...databaseEnv, HUB_PORT: "70000" }),
    { message: "HUB_PORT must be an integer between 1 and 65535." },
  );
  assert.throws(
    () => readHubConfig({ ...databaseEnv, HUB_LOG_LEVEL: "verbose" }),
    { message: "HUB_LOG_LEVEL must be a supported log level." },
  );
});
