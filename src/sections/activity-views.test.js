import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { createServer } from "vite";
import { renderToStaticMarkup } from "react-dom/server";

let createActivityViews;
let vite;

before(async () => {
  vite = await createServer({
    configFile: "./vite.config.js",
    server: { middlewareMode: true },
    appType: "custom",
  });
  ({ createActivityViews } = await vite.ssrLoadModule("/src/sections/activity-views.jsx"));
});

after(async () => {
  await vite.close();
});

test("CEO live activity metrics open in-section detail views with back navigation", () => {
  const S = {
    heldSales: [
      {
        id: "H-1",
        cashierName: "Cashier One",
        patientName: "Patient One",
        createdAt: "2026-12-27T10:00:00.000Z",
        cart: [{ id: "MED", q: 2, price: 250 }],
        total: 500,
      },
    ],
    liveActivityView: "overview",
    activities: [
      {
        id: "ACT-1",
        type: "sale",
        message: "Completed S-1",
        staffId: 0,
        staffName: "Cashier One",
        role: "Cashier",
        timestamp: "2026-12-27T10:00:00.000Z",
      },
    ],
  };
  const views = createActivityViews({
    S,
    STF: [{ n: "Cashier One", i: "CO", r: "Cashier" }],
    TLG: () => ({ active: true }),
    PM: { MED: { n: "Medicine" } },
    role: () => ({ n: "CEO" }),
    esc: (value) => String(value),
    fm: (value) => `₦${value}`,
  });

  const page = renderToStaticMarkup(views.liveActivity());
  assert.match(page, /data-live-view="events"/);
  assert.match(page, /data-live-view="held"/);
  assert.match(page, /data-live-view="accounts"/);
  assert.match(page, /class="activity-row"[\s\S]*class="c">sale<\/span>/);
  assert.match(page, /Recent events/);

  S.liveActivityView = "held";
  const heldSales = renderToStaticMarkup(views.liveActivity());
  assert.match(heldSales, /data-live-view="overview">← Live activity/);
  assert.match(heldSales, /Patient One/);
  assert.match(heldSales, /Medicine/);
  assert.match(heldSales, /₦500/);
  assert.doesNotMatch(heldSales, /class="veil/);

  S.liveActivityView = "accounts";
  const accounts = renderToStaticMarkup(views.liveActivity());
  assert.match(accounts, /Cashier One/);
  assert.match(accounts, /Sales today/);

  S.liveActivityView = "events";
  assert.match(renderToStaticMarkup(views.liveActivity()), /Completed S-1/);
});
