import assert from "node:assert/strict";
import test from "node:test";
import { createAppState } from "./appState.js";

test("fresh state has no seeded store records and starts in owner setup mode", () => {
  const state = createAppState();

  assert.equal(state.S.page, "Sales");
  assert.equal(state.S.user, null);
  assert.equal(state.role().n, "CEO");
  assert.equal(state.can("Close the day"), true);
  assert.deepEqual(state.P, []);
  assert.deepEqual(state.PT, []);
  assert.deepEqual(state.RX, []);
  assert.deepEqual(state.SALES, []);
  assert.deepEqual(state.PO, []);
  assert.deepEqual(state.STF, []);
  assert.deepEqual(state.S.branches, []);
  assert.deepEqual(state.S.activities, []);
});

test("each app state keeps independent setup, till and promotion data", () => {
  const first = createAppState();
  const second = createAppState();

  first.STF.push({ n: "Cashier One", r: "Cashier", i: "CO" });
  first.S.user = 0;
  first.S.page = "Inventory";
  first.PROMO.push({ pct: 10 });
  first.TLG(0).cash = "120";

  assert.equal(second.S.page, "Sales");
  assert.equal(second.S.user, null);
  assert.deepEqual(second.PROMO, []);
  assert.equal(second.TLG(0).cash, "");
});

test("held-sale limits default to two and live activity is CEO-only", () => {
  const state = createAppState();

  assert.equal(state.S.maxHeldSalesPerCashier, 2);
  assert.equal(state.sees("Live activity"), true);

  state.STF.push({ n: "Cashier One", r: "Cashier", i: "CO" });
  state.S.user = 0;
  assert.equal(state.sees("Live activity"), false);
  assert.equal(state.TLG(0).active, false);
});

test("till reconciliation stores separate POS, transfer and HMO entries", () => {
  const { TLG } = createAppState();
  const till = TLG(1);

  till.pos.push({ amount: 1250, reference: "POS-1" });
  till.transfer = "4200";
  till.hmo.push({ amount: 900, reference: "CLM-1" });

  assert.deepEqual(till.pos, [{ amount: 1250, reference: "POS-1" }]);
  assert.equal(till.transfer, "4200");
  assert.deepEqual(till.hmo, [{ amount: 900, reference: "CLM-1" }]);
});
