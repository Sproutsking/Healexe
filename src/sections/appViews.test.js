import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { createAppState } from "../app/appState.js";
import { createSaleRules } from "../app/saleRules.js";
import { formatMoney as fm } from "../utils/format.js";
import { createServer } from "vite";
import { renderToStaticMarkup } from "react-dom/server";

let createAppViews;
let vite;

before(async () => {
  vite = await createServer({
    configFile: "./vite.config.js",
    server: { middlewareMode: true },
    appType: "custom",
  });
  ({ createAppViews } = await vite.ssrLoadModule("/src/sections/appViews.js"));
});

after(async () => {
  await vite.close();
});

function createViews() {
  const state = createAppState();
  const saleRules = createSaleRules({
    S: state.S,
    PM: state.PM,
    CL: state.CL,
    INTX: state.INTX,
    PT: state.PT,
    PROMO: state.PROMO,
  });
  const {
    promotionPercent: pm,
    effectivePrice: ep,
    lineSubtotal: lsub,
    subtotal: sub,
    total: tot,
    ...remainingSaleRules
  } = saleRules;
  return {
    state,
    views: createAppViews({
      ...state,
      ...remainingSaleRules,
      pm,
      ep,
      lsub,
      sub,
      tot,
      mkr: state.makeRole,
      fm,
      days: (product) => product.st / product.use,
      dt: (date) => new Date(date).toLocaleDateString("en-GB"),
    }),
  };
}

const html = (node) => renderToStaticMarkup(node);

test("each work area renders its view template", () => {
  const { views } = createViews();
  const screenNames = ["sales2", "rx", "inv2", "buy", "pats2", "dayc2", "cashiers", "roles"];

  for (const screenName of screenNames) {
    assert.match(html(views[screenName]()), /<div|<table|<section/);
  }
});

test("patient profile tabs render health, purchase and consent content", () => {
  const { views, state } = createViews();
  state.STF.push({ n: "Test owner", r: "CEO", i: "TO" });
  state.S.user = 0;
  state.PT.push({
    id: "PT-TEST",
    n: "Test Patient",
    age: "34 F",
    ph: "000",
    email: "test@example.invalid",
    blood: "—",
    em: "—",
    al: [],
    co: [],
    med: [],
    h: [],
    cons: { "Share health history with the pharmacist": 0 },
    buys: [],
  });
  state.S.pid = 0;
  for (const tab of ["Profile", "Health", "Purchases", "Settings"]) {
    state.S.pt = tab;
    assert.match(html(views.pats2()), /<div|<button/);
  }
  assert.match(html(views.pats2()), /class="setr toggle-row"/);
});

test("role permission switches render in aligned access columns", () => {
  const { views, state } = createViews();
  state.S.rr = 2;

  const markup = html(views.roles());

  assert.match(markup, /class="setr access-row access-header"/);
  assert.match(markup, /class="setr access-row access-permission"/);
  assert.match(markup, /class="setr access-row"/);
  assert.match(markup, /class="tabs role-tabs"[^]*data-a="held-settings-open"/);
  assert.match(markup, /class="split3 role-editor-layout"/);
  assert.match(markup, /class="box br role-permission-panel"/);
  assert.doesNotMatch(markup, /held-limit-setting|Maximum held sales allowed per cashier/);
  assert.match(html(views.heldSettingsH()), /role="dialog"/);
});

test("all product and account dialogs render without breaking later section navigation", () => {
  const { views, state } = createViews();

  assert.match(html(views.pickH()), /Add products|Tap a product to add it/);
  assert.doesNotMatch(html(views.pickH()), /Paracetamol/);
  assert.match(html(views.menuH()), /class="section-menu-grid"/);
  assert.match(html(views.menuH()), /class="section-menu-icon"/);
  assert.match(html(views.menuH()), /data-pg="Inventory"/);
  assert.doesNotMatch(html(views.menuH()), /Choose a section|section-menu-copy|section-menu-arrow|<small/);
  assert.match(html(views.promoH()), /Discounts/);
  assert.match(html(views.modeH()), /How is the customer paying/);
  assert.match(html(views.helpH()), /SECTION GUIDE/);

  state.S.pk = true;
  assert.doesNotThrow(() => html(views.pickH()));
  state.S.page = "Inventory";
  assert.match(html(views.inv2()), /Stock control/);
});

test("all work areas render with empty live data", () => {
  const { views, state } = createViews();

  state.S.pid = null;
  assert.doesNotThrow(() => html(views.sales2()));
  assert.doesNotThrow(() => html(views.rx()));
  assert.doesNotThrow(() => html(views.inv2()));
  assert.doesNotThrow(() => html(views.buy()));
  assert.doesNotThrow(() => html(views.pats2()));
  assert.doesNotThrow(() => html(views.dayc2()));
  assert.doesNotThrow(() => html(views.cashiers()));
  assert.doesNotThrow(() => html(views.roles()));
  assert.doesNotThrow(() => html(views.settings()));
});
