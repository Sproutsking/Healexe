import assert from "node:assert/strict";
import React from "react";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("the app shell mounts every section and renders prescription actions", async () => {
  const vite = await createServer({
    configFile: "./vite.config.js",
    server: { middlewareMode: true },
    appType: "custom",
  });

  try {
    const { AppShell } = await vite.ssrLoadModule("/src/app/AppShell.jsx");
    const sections = [
      "Sales",
      "Prescriptions",
      "Inventory",
      "Purchasing",
      "Patients",
      "Cashiers",
      "Day close",
      "Roles & Access",
      "Live activity",
      "Settings",
    ];

    for (const section of sections) {
      const view = {
        activeSection: section,
        inventoryView: section === "Inventory" ? "operations" : undefined,
        header: React.createElement("nav", null, "Navigation"),
        page: React.createElement("div", { "data-route": section }, "section content"),
        overlay: "",
      };
      if (section === "Prescriptions") {
        view.prescriptionData = {
          prescriptions: [{ id: "RX-1", pt: 0, sku: "MED", q: 1, doc: "Dr Test", st: 1 }],
          patients: [{ n: "Patient Test", al: [] }],
          products: { MED: { n: "Medicine Test" } },
          stages: ["Received", "Checked", "Ready", "Collected"],
        };
      }

      const html = renderToStaticMarkup(React.createElement(AppShell, { view }));
      if (section === "Inventory") {
        assert.match(html, /<main id="app" class="inventory-operations-page">/);
      } else if (section === "Sales") {
        assert.match(html, /<main id="app" class="sales-page">/);
      } else if (section === "Roles & Access") {
        assert.match(html, /<main id="app" class="roles-page">/);
      } else {
        assert.match(html, /<main id="app">/);
      }
      if (section === "Prescriptions") {
        assert.match(html, /Prescription queue/);
        assert.match(html, /class="prescription-actions"/);
        assert.match(html, /data-rxa="0"/);
        assert.match(html, /data-rxs="0"/);
      } else {
        const escapedSection = section.replaceAll("&", "&amp;");
        assert.ok(html.includes(`data-route="${escapedSection}"`), `${section} section was not mounted`);
      }
    }
  } finally {
    await vite.close();
  }
});
