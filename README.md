# Healexe

Healexe is a retail-operations frontend for pharmacy workflows, with medical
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
[docs/PRODUCT_DIRECTION.md](./docs/PRODUCT_DIRECTION.md). The standalone hub
foundation is implemented; its business API, database schema, cloud integration,
and installer remain planned work.

The same document includes the frontend's current limits, backend-integration
acceptance gates, and a step-by-step handoff. The owner has reprioritized a full
native React conversion before further hub integration. Preserve the current UI
display and workflows exactly during that code-structure conversion.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run focused checks with
`npm test`.

## Hub foundation

The standalone Fastify hub is an early development foundation. It requires a
PostgreSQL connection URL in `DATABASE_URL` and starts with:

```sh
npm run hub
```

By default the hub listens on `127.0.0.1:3001`. `HUB_HOST`, `HUB_PORT`, and
`HUB_LOG_LEVEL` can be set explicitly for local development. The health
endpoints are `GET /health/live` and `GET /health/ready`; readiness returns
`503` when PostgreSQL cannot be reached. This foundation has no business API,
authentication, database schema, or LAN/TLS deployment and is not ready for
real store data.

## Project map

```text
src/
  app/
    App.jsx                 App composition
    AppShell.jsx            React shell and work-area routing
    HealexeApp.jsx          React lifecycle and view state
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
server/
  index.js                  Standalone hub entry point
  app.js                    Health routes and lifecycle
  config.js                 Validated hub configuration
  migrations/               Migration conventions; no schema yet
```

The first owner profile can be entered in Roles & Access to enable staff-based
workflows. Role visibility in this frontend is not server-side authorization.
Authentication, permission enforcement, audit persistence, and data isolation
must be implemented by services before production use.
