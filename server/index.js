import pg from "pg";
import { createHubServer } from "./app.js";
import { readHubConfig } from "./config.js";

const config = readHubConfig();
const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  application_name: "healexe-hub",
});
const app = createHubServer({ pool, logLevel: config.logLevel });

try {
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  app.log.error({ errorCode: error?.code }, "Healexe hub failed to start");
  try {
    await pool.end();
  } catch (closeError) {
    app.log.error({ errorCode: closeError?.code }, "PostgreSQL pool shutdown failed");
  }
  process.exitCode = 1;
}

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  app.log.info({ signal }, "Stopping Healexe hub");

  try {
    await app.close();
  } catch (error) {
    app.log.error({ errorCode: error?.code }, "Healexe hub shutdown failed");
    process.exitCode = 1;
  }
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
