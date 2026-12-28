import assert from "node:assert/strict";
import test from "node:test";
import { createAppState } from "./appState.js";
import { createSaleRules } from "./saleRules.js";

function createRules(overrides = {}) {
  const data = createAppState();
  const products = [
    { id: "AMX", n: "Amoxicillin 500mg", p: 3500, st: 17, rx: true, cat: "Antibiotics", g: "Pack of 21" },
    { id: "IBU", n: "Ibuprofen 400mg", p: 1200, st: 6, rx: false, cat: "Pain", g: "Pack of 10" },
    { id: "AML", n: "Amlodipine 5mg", p: 2600, st: 22, rx: true, cat: "Heart", g: "Pack of 30" },
    { id: "PAR", n: "Paracetamol 500mg", p: 700, st: 120, rx: false, cat: "Pain", g: "Pack of 20" },
  ];
  data.P.push(...products);
  Object.assign(data.PM, Object.fromEntries(products.map((product) => [product.id, product])));
  data.CL.AMX = "Penicillin";
  data.INTX.push(["IBU", "AML", "Ibuprofen can raise blood pressure."]);
  data.PT.push(
    { n: "Patient One", al: ["Penicillin"], med: [] },
    { n: "Patient Two", al: [], med: ["Amlodipine 5mg daily"] },
  );
  const state = {
    cart: [],
    pat: null,
    ov: false,
    disc: 0,
    dc: false,
    pay: "Cash",
    tend: 0,
    msg: "",
    ...overrides,
  };
  const promotions = [];
  return {
    state,
    ...createSaleRules({ S: state, PM: data.PM, CL: data.CL, INTX: data.INTX, PT: data.PT, PROMO: promotions }),
  };
}

test("allergy conflicts block a basket unless a pharmacist override is active", () => {
  const rules = createRules({
    pat: 0,
    cart: [{ id: "AMX", q: 1 }],
  });

  assert.equal(rules.blocked(), true);
  assert.match(rules.alerts()[0].m, /allergic to Penicillin/);

  rules.state.ov = true;
  assert.equal(rules.blocked(), false);
});

test("interaction warnings are shown without blocking a sale", () => {
  const rules = createRules({
    pat: 1,
    cart: [{ id: "IBU", q: 1 }],
  });

  assert.equal(rules.blocked(), false);
  assert.match(rules.alerts()[0].m, /raise blood pressure/);
});

test("insufficient stock and unpaid cash prevent sale completion", () => {
  const rules = createRules({
    cart: [{ id: "PAR", q: 121 }],
    tend: 100000,
  });

  assert.equal(rules.blocked(), true);
  assert.equal(rules.canPay(), false);

  rules.state.cart = [{ id: "PAR", q: 1 }];
  rules.state.tend = 699;
  assert.equal(rules.canPay(), false);
  rules.state.tend = 700;
  assert.equal(rules.canPay(), true);
});

test("adding the same product increments its cart quantity", () => {
  const rules = createRules();

  rules.addToCart("PAR");
  rules.addToCart("PAR");

  assert.deepEqual(rules.state.cart, [{ id: "PAR", q: 2 }]);
  assert.equal(rules.state.msg, "");
});

test("a resumed basket retains its snapshotted effective unit price", () => {
  const rules = createRules({
    cart: [{ id: "PAR", q: 2, d: 10, priceSnapshot: 500 }],
  });

  assert.equal(rules.effectivePrice(rules.state.cart[0]), 500);
  assert.equal(rules.subtotal(), 1000);
});
