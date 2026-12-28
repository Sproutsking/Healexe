# Healexer product direction

**Status:** Engineering baseline for handoff and review
**Updated:** 2026-12-28
**Scope:** Product vision, proposed architecture, security direction, and staged delivery plan

This document records the direction established so far. It distinguishes decisions the product owner has made from engineering recommendations that still need validation. It is a working product and engineering brief, not a security certification, legal opinion, or claim that the proposed system is already implemented.

## 1. Product vision

Healexer is intended to become a fast, dependable, and carefully designed retail-operations platform for pharmacies and medical-laboratory retail workflows. The initial product focus is pharmacy retail for stores in Abuja, Nigeria. Laboratory workflows can follow as a distinct product area once the pharmacy workflows are reliable; they should not delay a useful pharmacy release.

The product should combine a premium, efficient interface with dependable business behavior. Sales, stock movements, patient-linked sales history, prescriptions, purchasing, cashier reconciliation, staff access, and administration must work as coherent workflows—not just as attractive screens.

Product principles:

- Preserve and improve the restored React experience; do not replace it with empty placeholder screens.
- Start with no invented live store records. Role definitions and other application rules may be configuration; test fixtures belong only in tests.
- Keep transactions fast on the store network, even when internet connectivity is unavailable.
- Make offline state, pending synchronization, errors, and recovery visible to staff.
- Minimize data transferred and stored on workstations. Avoid unnecessary images, video, polling, and full-database downloads.
- Treat patient, medicine, inventory, and financial information as sensitive.
- Prefer a modular application with clear boundaries over an unnecessary microservice fleet.

## 2. Working product and deployment decisions

These are the current direction, subject to the open decisions in section 9:

1. **One branch first.** Design the first operational release around one pharmacy branch. Multi-branch support is a later expansion, not a reason to complicate the first usable release.
2. **Use a computer the store already owns.** A new appliance or mini PC is not a requirement. The selected host computer must remain on and connected to the store network for other workstations to use the hub.
3. **Do not replace the store's operating system.** Linux installation and disk replacement are out of scope for the normal store setup. Windows is the proposed first host target, subject to confirming the pilot stores' actual computer fleet and supported Windows versions.
4. **One local hub owns branch operations.** All workstations use the same branch hub. The hub is the operational authority for local sales, inventory, and patient-history changes.
5. **Internet failure is supported; hub failure is not yet high availability.** If internet is unavailable while the hub, local network, and power remain available, approved workflows should continue. If the hub computer itself fails, workstations cannot use its database until the hub is restored. Backups and recovery are required; automatic failover is not in the first release.
6. **Installation requires local approval.** A signed installer runs on the chosen store computer. The owner or authorized installer approves the operating-system permission prompt. Healexer must not silently bypass OS approval or wipe the computer.

## 3. Proposed system architecture

```text
Store workstations and tills
  React app in a browser
       │ encrypted connection over the store LAN
       ▼
Branch hub on the store's existing host computer
  Healexer API, business rules, local authentication, sync worker
       │ local-only database connection
       ▼
  Local PostgreSQL database
       │ outbound encrypted sync when internet is available
       ▼
Supabase cloud
  CEO account/control plane, provisioning, cloud data, backup,
  remote status, and reporting
```

### Store hub

The hub is a separate backend program, not code running inside React. It validates each request, authenticates the staff member, enforces permissions, applies business rules, and reads or writes PostgreSQL. The browser must never connect directly to PostgreSQL.

The hub and PostgreSQL are installed as automatically starting Windows services on a supported host. PostgreSQL starts before the hub; the hub checks database readiness and recovers or reports failure explicitly. The hub should start without a staff member logging into Windows. The host must not sleep while serving the branch.

The hub serves the store UI and API from a stable local address, so workstations do not need a per-store React build or database configuration. Device pairing and the local HTTPS/address-discovery design must be finalized before production installation.

### Local and cloud data ownership

The local hub is the one writer for a branch's operational transactions. The cloud is not a second independent writer for the same branch sales or stock. Cloud-originated branch changes should be delivered to the hub as commands and acknowledged when applied.

Synchronization should use an application-level transactional outbox/inbox:

- A completed sale, its lines and tenders, the stock movements it causes, and any patient-history entry are committed atomically on the hub.
- The same local transaction records a uniquely identified sync event.
- The hub sends pending events to a trusted cloud endpoint in batches. Retries are idempotent; an event is not applied twice.
- Acknowledgements and sync cursors are persisted. Failed events remain visible and retryable; they are not silently discarded.
- Cloud changes that affect branch state are queued for the hub and applied once, with a recorded acknowledgement.
- Do not copy PostgreSQL data files between local and cloud databases or assume that having PostgreSQL at both ends provides conflict-free synchronization.

This ownership rule avoids two disconnected writers racing over a branch's stock and sales. It does not provide hub failover: that is a separate later capability.

### Efficient data use

No media-heavy data is required for the core retail workflows. Send only changed records/events, batch requests, compress transfer payloads, and use bounded retries with backoff. Avoid frequent polling and repeated full-catalog synchronization. The hub can serve local reads without an internet round trip. Actual bandwidth and latency targets should be measured with pilot data rather than guessed.

## 4. Proposed technology stack

The following is the recommended starting stack, not a claim that the services are already built:

| Area | Proposed choice | Reason / boundary |
| --- | --- | --- |
| Store interface | Existing React 19 and Vite app | Preserve the restored UI; add an API-backed service layer rather than replacing the screens. |
| Hub API | Node.js LTS with Fastify | Fits the existing JavaScript ecosystem; provides a small modular HTTP service with request schemas and testable routes. |
| Hub database | PostgreSQL installed locally on the host | Supports concurrent store workstations and transactional workflows. It is managed by the installer; stores do not configure it. |
| Hub database client | `pg` | Hub-only connection pool; never included in or called directly by React. |
| Cloud platform | Supabase Auth, PostgreSQL, Edge Functions, and Row Level Security | Cloud CEO identity, store/server enrollment, scoped cloud APIs, cloud data, and remote status. Supabase is not itself the local offline hub. |
| Sync | Healexer-owned outbox/inbox protocol | Makes ownership, idempotency, ordering, retry, and offline behavior explicit. Supabase Realtime may notify the CEO UI; it is not the transaction ledger. |
| Windows installation | Signed installer plus Windows services | Exact packaging technology is to be selected after validating the supported Windows target. The installer manages both the hub and PostgreSQL. |
| Shared API contracts | Versioned JSON schemas/contracts | Keep browser and hub request/response shapes consistent without allowing the client to enforce server security. |

The root project currently contains the React/Vite application. Fastify and `pg` have been added as dependencies in preparation, but no hub server, database schema, service integration, Supabase integration, or installer has been implemented yet. Keep the existing JavaScript frontend unless a concrete need justifies a migration.

## 5. First-release workflow scope

The first meaningful end-to-end slice should be:

1. Find an existing patient, or create one when permitted.
2. Create a sale with product and price validation.
3. Check stock and apply the sale atomically.
4. Record the sale in the patient's purchase history when linked.
5. Return a receipt/result to the UI without waiting for cloud connectivity.
6. Sync the transaction when internet returns, with no duplicate sale after retries.
7. Show whether the transaction is local, pending sync, or synced.

This slice establishes the most important data and reliability properties before broad API work. Subsequent domain work can add purchasing, prescriptions, cashier/day-close workflows, settings, staff, and roles while retaining the restored screens.

Offline dispensing and other workflows with additional medicine controls need explicit policy and regulatory review. They must not become allowed automatically merely because the store is offline.

## 6. Security baseline

Security is a layered engineering responsibility shared by Healexer software, the Windows host, cloud configuration, and store operations. A protected folder alone does not secure patient or financial data.

### Host and database

- Install PostgreSQL under its own non-interactive Windows service identity.
- Restrict the PostgreSQL data directory with Windows ACLs to the database service and authorized system administrators.
- Keep PostgreSQL bound to local access only. Store workstations access only the hub API.
- Give the hub a dedicated, least-privilege database role. Use a separate migration/maintenance identity; never run normal application requests as a PostgreSQL superuser.
- Store connection secrets in protected host configuration/credential storage, not in React, source control, logs, or a shared installer secret.
- Use full-disk encryption on supported hosts and separately encrypt backups. PostgreSQL files are not automatically encrypted at rest.
- Configure the host firewall to allow only the required hub port from the store's private network.
- Use encrypted workstation-to-hub and hub-to-cloud connections.

### Identity, authorization, and audit

- Every staff member has an individual account; no shared cashier identity.
- Enforce role, permission, tenant, and branch checks in the hub and in Supabase RLS. Never trust a client-supplied role, user ID, or branch ID as authorization.
- Use MFA/passkeys or equivalent strong protection for CEO and high-impact administrative accounts; require re-authentication/approval for sensitive operations where appropriate.
- Previously enrolled staff need an explicit offline authentication policy. Permission changes and revocations cannot reach a disconnected hub until it reconnects; set and communicate a bounded offline credential/authorization policy.
- Record important sales, stock, dispensing, staff, and configuration actions with actor, branch, device, and time. Keep transaction history append-oriented and make corrections traceable.
- Redact credentials and unnecessary patient data from logs.

### Enrollment, updates, and recovery

- Use one-time, short-lived installation claims. Each hub generates or receives its own unique device identity; do not distribute one long-lived secret to all stores.
- The hub makes outbound cloud connections. Do not require public inbound access or router port forwarding.
- Sign installers and updates. Verify the downloaded package before installation and preserve an update recovery path.
- Create encrypted backups and test restoration. A successful backup job without a successful restore test is not a proven recovery plan.
- Report installation health clearly: service state, database readiness, disk-encryption state, backup status, and cloud-sync status.

No system can honestly promise to be “unhackable.” Before real patient data is used, security claims must be supported by threat modeling, code and configuration review, dependency/vulnerability management, restore drills, and independent penetration testing. Nigerian privacy and pharmacy-regulatory advisers must review NDPA/NDPC obligations, data residency/cross-border transfers, and pharmacy recordkeeping requirements.

## 7. Installation and startup experience

The store setup should be guided but transparent:

1. The CEO creates the cloud organization/store and starts a pending server installation.
2. Supabase validates the CEO and issues a short-lived, one-use claim.
3. An authorized person runs the signed Windows installer on the existing store host and accepts the operating-system elevation prompt.
4. The installer checks prerequisites, installs/configures PostgreSQL and the hub, applies migrations, sets service identities and ACLs, configures local firewall access, and registers the hub over an outbound encrypted connection.
5. The installer verifies the hub is ready, displays any unmet security prerequisites, and offers the local app address/QR for pairing workstations.
6. On every host boot, Windows starts PostgreSQL and then Healexer automatically, before staff sign in. The hub checks health, restarts/reports failures, and resumes pending cloud sync when connectivity returns.

The installer must not silently wipe a disk, replace Windows, bypass UAC, or collect the owner's administrator password. Full-disk imaging may be a technician's optional pre-install precaution, not a normal prerequisite for installing Healexer.

## 8. Delivery plan and acceptance gates

### Phase 0 — Product and architecture baseline

- Review this direction document with the owner.
- Confirm the first supported Windows versions and expected number of simultaneous tills.
- Set explicit offline permissions, stale-data rules, and credential-expiry behavior.
- Confirm Supabase region/data-processing requirements and the initial authentication model.
- Produce a focused threat model and API/data ownership decisions.

**Gate:** unresolved decisions affecting schema, auth, installation, or patient-data handling are documented and approved before implementing them.

### Phase 1 — Hub foundation

- Add a standalone hub process without changing the restored React screens.
- Validate configuration explicitly; keep secrets out of logs.
- Add liveness/readiness endpoints and PostgreSQL connectivity.
- Add graceful shutdown, structured redacted logs, and focused tests.
- Establish database migration conventions and local development setup.

**Gate:** tests prove readiness fails safely when PostgreSQL is unavailable; health responses reveal no database credentials or internal errors.

### Phase 2 — Identity, schema, and first transaction API

- Define organization/store/branch, staff, role, product, patient, sale, sale-line, tender, stock-movement, audit, and sync-event models as required by the first workflow.
- Enforce database constraints, idempotency, validation, permissions, and transactional sale/stock/patient-history behavior in the hub.
- Keep role templates as configuration, but create no runtime sample users or store data.

**Gate:** integration tests verify atomicity, insufficient-stock prevention, duplicate-request handling, and access isolation.

### Phase 3 — React service integration

- Introduce a small frontend service boundary for identity, products, patients, sales, inventory, and sync status.
- Replace in-memory persistence incrementally; retain existing workflows and empty states.
- Add clear loading, disconnected, pending-sync, conflict, and failure states.

**Gate:** a browser workflow operates through the hub API and survives a page reload without depending on seeded in-memory records.

### Phase 4 — Supabase provisioning and synchronization

- Add CEO cloud authentication and store setup.
- Add secure hub claim/enrollment and per-hub identity.
- Implement retry-safe upload/download, acknowledgements, cursors, schema versioning, and recovery behavior.
- Restrict cloud tenant/branch access with tested RLS and server-side validation.

**Gate:** disconnect/reconnect, duplicate retries, reordered events, and rejected events are tested; no event is silently lost or applied twice.

### Phase 5 — Windows installation and automatic startup

- Select the supported Windows baseline and installer technology.
- Install PostgreSQL and the hub as restricted Windows services with startup dependencies and recovery behavior.
- Set data-directory ACLs, host firewall rules, protected configuration, health reporting, and encrypted backup configuration.
- Test installation, upgrade, uninstall/repair, reboot, and recovery on clean supported machines.

**Gate:** after a reboot and before user login, the hub becomes available on the store LAN without manual commands; PostgreSQL is not LAN-accessible.

### Phase 6 — Pilot and production readiness

- Pilot with synthetic or properly authorized test data before production patient data.
- Test multiple tills, local-network loss, internet loss/recovery, hub crash, power loss, disk-full conditions, backup restore, and update rollback.
- Conduct independent security testing and complete privacy/regulatory review.
- Publish support, incident, retention, and recovery procedures.

**Gate:** do not market the system as production-ready for patient data until security, recovery, privacy, and operational acceptance criteria are met.

## 9. Decisions still requiring owner input

These points must be settled before the affected implementation:

1. The actual Windows versions/editions and hardware commonly used by the first pilot pharmacies.
2. Expected simultaneous tills and the minimum acceptable host-computer capacity.
3. Which operations may be performed offline, and whether offline authorization is time-limited.
4. Offline rules for prescriptions and medicines requiring additional controls.
5. Whether all branch patient history is stored on the local hub, and what patient data may be cached on a workstation (default recommendation: keep it on the hub and return only requested records).
6. The owner/staff authentication design that works both online and offline, including how credentials are provisioned and revoked.
7. Supabase region, data-processing terms, backup retention, and cross-border data-transfer requirements.
8. Local HTTPS certificate and device-pairing approach for browser workstations.

## 10. Current repository status and next handoff

- The restored React UI and its workflows are present.
- Runtime store collections start empty; records entered in the current UI are not yet persisted to a backend.
- There is no hub API, PostgreSQL schema, Supabase integration, Windows service, or installer yet.
- Fastify and `pg` dependencies have been added as the proposed hub foundation; they are not yet wired into the app.
- The next engineering task is **Phase 0 review and decision capture**, followed by the Phase 1 hub foundation. Do not rewrite the existing screens or create a store database schema before the relevant decisions in section 9 are resolved.

## 11. Frontend handoff and readiness gates

The current frontend is a working, in-memory workflow prototype and a valid
baseline for backend integration. It is not a production client for real store
data. The owner has deferred a full conversion of the generated-markup screens
to native React components; that conversion is not a prerequisite for starting
the hub foundation. Preserve the existing screens and behavior unless the owner
asks to resume that conversion.

### Current implementation facts

- The app starts with empty operational collections. Changes are lost on reload.
- There is no API client, persistent browser cache, authentication, server-side
  authorization, service worker, offline queue, or sync indicator.
- Work-area rendering still uses generated HTML strings through
  `dangerouslySetInnerHTML`; current formatting helpers escape dynamic values,
  but every value from a future API must be reviewed at the rendering boundary.
  Never treat client-side role visibility or HTML escaping as authorization.
- The app requests its display fonts from Google Fonts. The UI has system
  fallbacks, but the external font request is not required for operation and
  should not be made a prerequisite for store-LAN use. Decide whether to bundle
  licensed font assets or use local system fonts before production.
- The repository has unit/workflow tests and a Vite production build. These do
  not replace browser-level accessibility, multi-device, or end-to-end testing.

### Frontend-to-hub integration gates

Before connecting real records, implement and test the following as part of the
React service-integration phase:

1. Keep rendering and business actions behind a small frontend service boundary;
   the browser must call the hub API and must never connect to PostgreSQL or
   Supabase directly.
2. Define versioned request/response contracts with explicit validation and
   stable error shapes. Handle timeouts, cancellation, stale responses, empty
   results, and retryable versus non-retryable failures visibly.
3. Add explicit hub connection and synchronization states: connected,
   internet unavailable/local work available, pending sync, sync error, and
   hub unavailable. Do not label a locally accepted transaction as cloud-synced.
4. Preserve transaction UX on reload only after the backend owns persistence.
   Do not add a browser queue that can independently write sales or stock and
   conflict with the hub.
5. Before rendering API-controlled text in generated markup, audit every
   interpolation for context-appropriate escaping; test malicious-looking
   strings as inert text. Prefer structured responses and avoid logging patient
   data.
6. Add browser tests for the first end-to-end sale workflow, keyboard operation,
   focus/dialog behavior, responsive layouts, and disconnected/reconnected
   states. Keep unit tests for pricing and workflow rules.
7. Measure production build size and screen/action latency on agreed pilot
   hardware and a representative catalog. Establish performance budgets from
   those measurements rather than claiming speed based only on bundle size.

### Next Copilot sequence

1. Read this document and the repository `README.md`; run `npm test` and
   `npm run build` before changing code.
2. Resolve the owner decisions in section 9 that block the intended work. Do
   not choose offline dispensing rules, offline credential expiry, data region,
   supported Windows baseline, or local TLS/pairing behavior by assumption.
3. Implement Phase 1 hub readiness and database connectivity without replacing
   the current frontend workflows. Keep PostgreSQL accessible only to the hub.
4. Implement one transactional vertical slice, then connect it through the
   frontend service boundary with visible loading, failure, and sync status.
5. Run the tests/build and the relevant integration/browser checks; update this
   handoff with what is implemented, decisions made, and remaining blockers.
