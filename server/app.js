import Fastify from "fastify";

const LOG_REDACTIONS = {
  paths: [
    "req.headers.authorization",
    "req.headers.cookie",
    "req.headers.x-hub-claim",
    "req.body.password",
    "req.body.token",
    "req.body.secret",
  ],
  censor: "[REDACTED]",
};

export function createHubServer({ pool, logLevel = "info" }) {
  if (!pool || typeof pool.query !== "function" || typeof pool.end !== "function") {
    throw new TypeError("A PostgreSQL pool with query and end methods is required.");
  }

  const app = Fastify({
    logger: {
      level: logLevel,
      redact: LOG_REDACTIONS,
    },
  });

  app.get("/health/live", async () => ({ status: "ok" }));

  app.get("/health/ready", async (request, reply) => {
    try {
      await pool.query("SELECT 1");
    } catch (error) {
      request.log.warn(
        { databaseErrorCode: error?.code },
        "Database readiness check failed",
      );
      return reply.code(503).send({
        status: "not_ready",
        dependencies: { database: "unavailable" },
      });
    }

    return {
      status: "ready",
      dependencies: { database: "ready" },
    };
  });

  app.addHook("onClose", async () => {
    await pool.end();
  });

  return app;
}
