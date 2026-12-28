import assert from "node:assert/strict";
import test from "node:test";
import { createHubServer } from "./app.js";

test("liveness does not depend on PostgreSQL", async () => {
  const pool = {
    query: async () => {
      throw new Error("The database must not be queried for liveness.");
    },
    end: async () => {},
  };
  const app = createHubServer({ pool, logLevel: "silent" });

  try {
    const response = await app.inject("/health/live");
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: "ok" });
  } finally {
    await app.close();
  }
});

test("readiness reports PostgreSQL availability", async () => {
  let query;
  const pool = {
    query: async (statement) => {
      query = statement;
    },
    end: async () => {},
  };
  const app = createHubServer({ pool, logLevel: "silent" });

  try {
    const response = await app.inject("/health/ready");
    assert.equal(query, "SELECT 1");
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), {
      status: "ready",
      dependencies: { database: "ready" },
    });
  } finally {
    await app.close();
  }
});

test("readiness fails safely when PostgreSQL is unavailable", async () => {
  const pool = {
    query: async () => {
      throw new Error("postgres://user:do-not-leak@db.internal/healexe");
    },
    end: async () => {},
  };
  const app = createHubServer({ pool, logLevel: "silent" });

  try {
    const response = await app.inject("/health/ready");
    assert.equal(response.statusCode, 503);
    assert.deepEqual(response.json(), {
      status: "not_ready",
      dependencies: { database: "unavailable" },
    });
    assert.equal(response.body.includes("do-not-leak"), false);
    assert.equal(response.body.includes("db.internal"), false);
  } finally {
    await app.close();
  }
});

test("closing the hub closes its PostgreSQL pool", async () => {
  let poolClosed = false;
  const app = createHubServer({
    pool: {
      query: async () => {},
      end: async () => {
        poolClosed = true;
      },
    },
    logLevel: "silent",
  });

  await app.close();
  assert.equal(poolClosed, true);
});
