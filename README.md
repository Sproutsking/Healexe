# Healexer

Healexer is a retail-operations frontend for pharmacy workflows, with medical
laboratory retail as a planned product area. The current screens and
interactions start without seeded staff, products, patients, prescriptions,
sales, purchase orders, or branches.

Records entered through the interface are held in browser memory for the
current session only. No backend, authentication, or durable persistence is
connected yet; connect those services before using real patient, inventory, or
financial data.

## Product and technical direction

The product vision, proposed offline hub architecture, security baseline,
installation model, open decisions, and phased delivery plan are documented in
[docs/PRODUCT_DIRECTION.md](./docs/PRODUCT_DIRECTION.md). The hub and installer
described there are planned work; they are not implemented yet.

The same document includes the frontend's current limits, backend-integration
acceptance gates, and a step-by-step handoff for the next Copilot. The current
HTML-rendering approach is intentionally unchanged; a full native React
conversion is deferred and is not required before starting the hub foundation.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run focused checks with
`npm test`.

## Project map

```text
src/
  app/
    App.jsx                 App composition
    AppShell.jsx            React shell and work-area routing
    HealexerApp.jsx         React lifecycle and view state
    appController.js        Session state and page updates
    appEvents.js            Delegated work-area interactions
    appState.js             Empty runtime state and permission templates
    saleRules.js            Basket pricing and patient-safety checks
  components/
    MarkupSection.jsx       React boundary for composed work-area markup
    iconMarkup.js           Shared SVG icon markup
  sections/
    SalesSection.jsx
    PrescriptionsSection.jsx
    InventorySection.jsx
    PurchasingSection.jsx
    PatientsSection.jsx
    CashiersSection.jsx
    DayCloseSection.jsx
    RolesAccessSection.jsx
    SettingsSection.jsx
    *-views.js              Markup renderers grouped by work area
    appViews.js             Composes screen and dialog renderers
  styles.css                Design system and responsive layout
  utils/
    format.js               Currency and HTML escaping
```

The first owner profile can be entered in Roles & Access to enable staff-based
workflows. Role visibility in this frontend is not server-side authorization.
Authentication, permission enforcement, audit persistence, and data isolation
must be implemented by services before production use.
