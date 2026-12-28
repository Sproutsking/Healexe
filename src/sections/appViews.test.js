import assert from "node:assert/strict";
import test from "node:test";
import { createAppState } from "../app/appState.js";
import { createSaleRules } from "../app/saleRules.js";
import { createAppViews } from "./appViews.js";
import { renderIcon as ic } from "../components/iconMarkup.js";
import { escapeHtml as esc, formatMoney as fm } from "../utils/format.js";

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
  const hl = (value, query) => {
    const index = value.toLowerCase().indexOf(query);
    if (index < 0) return esc(value);
    return `${esc(value.slice(0, index))}<mark>${esc(value.slice(index, index + query.length))}</mark>${esc(value.slice(index + query.length))}`;
  };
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
      IC: {},
      ic,
      fm,
      esc,
      hl,
      days: (product) => product.st / product.use,
      dt: (date) => new Date(date).toLocaleDateString("en-GB"),
      hd: { innerHTML: "" },
    }),
  };
}

test("each work area renders its view template", () => {
  const { views } = createViews();
  const screenNames = ["sales2", "rx", "inv2", "buy", "pats2", "dayc2", "cashiers", "roles"];

  for (const screenName of screenNames) {
    assert.match(views[screenName](), /<div|<table|<section/);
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
    assert.match(views.pats2(), /<div|<button/);
  }
  assert.match(views.pats2(), /class="setr toggle-row"/);
});

test("role permission switches render in aligned access columns", () => {
  const { views, state } = createViews();
  state.S.rr = 2;

  const markup = views.roles();
  assert.match(markup, /class='setr access-row access-header'/);
  assert.match(markup, /class='setr access-row access-permission'/);
  assert.match(markup, /class='setr access-row'/);
  assert.match(markup, /class='tabs role-tabs'[^]*data-a='held-settings-open'/);
  assert.match(markup, /class='split3 role-editor-layout'/);
  assert.match(markup, /class='box br role-permission-panel'/);
  assert.doesNotMatch(markup, /held-limit-setting|Maximum held sales allowed per cashier/);
  assert.match(views.heldSettingsH(), /role="dialog"/);
});

test("all product and account dialogs render without breaking later section navigation", () => {
  const { views, state } = createViews();

  assert.match(views.pickH(), /Add products|Tap a product to add it/);
  assert.doesNotMatch(views.pickH(), /Paracetamol/);
  assert.match(views.menuH(), /class="section-menu-grid"/);
  assert.match(views.menuH(), /class="section-menu-icon"/);
  assert.match(views.menuH(), /data-pg="Inventory"/);
  assert.doesNotMatch(views.menuH(), /Choose a section|section-menu-copy|section-menu-arrow|<small/);
  assert.match(views.promoH(), /Discounts/);
  assert.match(views.modeH(), /How is the customer paying/);
  assert.match(views.helpH(), /SECTION GUIDE/);

  state.S.pk = true;
  assert.doesNotThrow(() => views.pickH());
  state.S.page = "Inventory";
  assert.match(views.inv2(), /Stock control/);
});

test("all work areas render with empty live data", () => {
  const { views, state } = createViews();

  state.S.pid = null;
  assert.doesNotThrow(() => views.sales2());
  assert.doesNotThrow(() => views.rx());
  assert.doesNotThrow(() => views.inv2());
  assert.doesNotThrow(() => views.buy());
  assert.doesNotThrow(() => views.pats2());
  assert.doesNotThrow(() => views.dayc2());
  assert.doesNotThrow(() => views.cashiers());
  assert.doesNotThrow(() => views.roles());
  assert.doesNotThrow(() => views.settings());
});
