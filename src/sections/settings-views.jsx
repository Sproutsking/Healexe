export function createSettingsViews(context) {
  const { S, role, can, sees, STF } = context;

  const settingsTabs = [
    ["store", "Store profile"],
    ["branches", "Branches"],
    ["operations", "Operations"],
    ["security", "Access & security"],
  ];

  function storeProfile() {
    const profile = S.storeDraft || S.storeProfile;
    const mayManage = can("Manage store settings");
    return (
      <div className="management-grid">
        <section className="box management-panel">
          <div className="management-panel-heading">
            <div><span className="eyebrow">IDENTITY</span><h3>Store profile</h3></div>
            <span className="c">Store-wide</span>
          </div>
          <div className="settings-form-grid">
            <label className="settings-field settings-field-wide">
              <span>Trading name</span>
              <input id="store-name" defaultValue={profile.name} placeholder="Enter the store name" disabled={!mayManage} />
            </label>
            <label className="settings-field">
              <span>License or registration number</span>
              <input id="store-license" defaultValue={profile.license} placeholder="Not recorded" disabled={!mayManage} />
            </label>
            <label className="settings-field">
              <span>Contact phone</span>
              <input id="store-phone" defaultValue={profile.phone} type="tel" placeholder="Not recorded" disabled={!mayManage} />
            </label>
            <label className="settings-field">
              <span>Contact email</span>
              <input id="store-email" defaultValue={profile.email} type="email" placeholder="Not recorded" disabled={!mayManage} />
            </label>
            <label className="settings-field settings-field-wide">
              <span>Business address</span>
              <input id="store-address" defaultValue={profile.address} placeholder="Not recorded" disabled={!mayManage} />
            </label>
          </div>
          <div className="management-panel-footer">
            <small role="status">{S.settingsMsg || "Changes are held in this browser session only."}</small>
            <button className="p" data-a="store-settings-save" disabled={!mayManage}>
              Save store profile
            </button>
          </div>
        </section>
        <aside className="box management-panel management-facts">
          <span className="eyebrow">OPERATING CONTEXT</span>
          <h3>Store defaults</h3>
          <div className="management-fact"><span>Currency</span><b>NGN · ₦</b></div>
          <div className="management-fact"><span>Timezone</span><b>Africa/Lagos</b></div>
          <div className="management-fact"><span>Branches listed</span><b>{S.branches.length}</b></div>
          <p className="settings-note">
            Currency and timezone are workspace defaults; transactions are not yet partitioned by branch.
          </p>
        </aside>
      </div>
    );
  }

  function branchDirectory() {
    const draft = S.branchDraft || { name: "", location: "", code: "" };
    const mayManage = can("Manage branches");
    return (
      <div className="management-grid branches-layout">
        <section className="box management-panel">
          <div className="management-panel-heading">
            <div><span className="eyebrow">LOCATION DIRECTORY</span><h3>Branches</h3></div>
            <span className="c">{S.branches.length} locations</span>
          </div>
          <div className="branch-list">
            {S.branches.length ? S.branches.map((branch) => (
              <article className="branch-card" key={branch.id}>
                <div className="branch-mark" aria-hidden="true">{branch.code.slice(0, 2)}</div>
                <div className="branch-card-details">
                  <div className="branch-name-line">
                    <b>{branch.name}</b>
                    <span className={`c ${branch.status === "Primary location" ? "ok" : "wn"}`}>
                      {branch.status}
                    </span>
                  </div>
                  <small>{branch.id} · {branch.code} · {branch.location}</small>
                </div>
              </article>
            )) : <p className="mu">No branches configured yet.</p>}
          </div>
          <div className="settings-note branch-disclaimer">
            Branch records remain in this session; stock, sales, staff and checkout stations are not yet partitioned by location.
          </div>
        </section>
        <section className="box management-panel">
          <div className="management-panel-heading">
            <div><span className="eyebrow">GROWTH</span><h3>Add a branch</h3></div>
            <span className="c">Setup planned</span>
          </div>
          <div className="settings-form-grid">
            <label className="settings-field settings-field-wide">
              <span>Branch name</span>
              <input id="branch-name" defaultValue={draft.name} placeholder="e.g. Ikeja outlet" disabled={!mayManage} />
            </label>
            <label className="settings-field">
              <span>City or area</span>
              <input id="branch-location" defaultValue={draft.location} placeholder="e.g. Ikeja, Lagos" disabled={!mayManage} />
            </label>
            <label className="settings-field">
              <span>Branch code <small>Optional</small></span>
              <input id="branch-code" defaultValue={draft.code} placeholder="Generated if blank" maxLength="12" disabled={!mayManage} />
            </label>
          </div>
          <div className="management-panel-footer">
            <small role="status">{S.branchMsg || "New locations are added as planned branches."}</small>
            <button className="p" data-a="branch-add" disabled={!mayManage}>Add branch</button>
          </div>
        </section>
      </div>
    );
  }

  function operations() {
    const heldCount = S.heldSales.length;
    const isCEO = role().n === "CEO";
    return (
      <div className="management-grid">
        <section className="box management-panel operation-policy-card">
          <div className="management-panel-heading">
            <div><span className="eyebrow">CHECKOUT POLICY</span><h3>Held sales</h3></div>
            <span className="c ok">Active</span>
          </div>
          <p>
            Keep an unfinished basket aside while a cashier serves another customer. Limits apply per cashier across their active session.
          </p>
          <div className="held-policy-stats">
            <div><small>Limit per cashier</small><b>{S.maxHeldSalesPerCashier}</b></div>
            <div><small>Currently held</small><b>{heldCount}</b></div>
            <div><small>Team members</small><b>{STF.length}</b></div>
          </div>
          <div className="management-panel-footer">
            <small>{isCEO ? "Only the CEO can change this limit." : "Contact the CEO to change the held-sale limit."}</small>
            <button className="p" data-a="held-settings-open" disabled={!isCEO}>Configure held sales</button>
          </div>
        </section>
        <section className="box management-panel">
          <div className="management-panel-heading">
            <div><span className="eyebrow">TENDER METHODS</span><h3>Checkout methods</h3></div>
            <span className="c">Configured methods</span>
          </div>
          <div className="method-list">
            {["Cash", "POS", "Transfer", "HMO"].map((method, index) => (
              <div className="method-row" key={method}>
                <span className="method-index">0{index + 1}</span>
                <b>{method}</b>
                <span className="c ok">Available</span>
              </div>
            ))}
          </div>
          <p className="settings-note">
            Payment integrations, branch-specific policies and tender reconciliation services are not connected yet.
          </p>
        </section>
      </div>
    );
  }

  function security() {
    return (
      <div className="management-grid">
        <section className="box management-panel security-overview">
          <div className="management-panel-heading">
            <div><span className="eyebrow">GOVERNANCE</span><h3>Access & security</h3></div>
            <span className="c wn">Interface-only controls</span>
          </div>
          <p>
            Roles & Access controls which areas and actions are shown in this interface. They are not server-side authorization.
          </p>
          <div className="security-action-list">
            <button data-pg="Roles & Access">
              <span><b>Roles & Access</b><small>Staff roles, section visibility and permissions</small></span>
              <span aria-hidden="true">→</span>
            </button>
            {sees("Live activity") && (
              <button data-pg="Live activity">
                <span><b>Live activity</b><small>Review in-session events across this store</small></span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </section>
        <aside className="box management-panel">
          <span className="eyebrow">NOT CONNECTED</span>
          <h3>Production safeguards</h3>
          <ul className="security-checklist">
            <li><span className="status-dot" />Server-side sign-in and role enforcement</li>
            <li><span className="status-dot" />Persistent, tamper-resistant audit history</li>
            <li><span className="status-dot" />Branch-level data isolation and access</li>
            <li><span className="status-dot" />Managed session expiry and device policy</li>
          </ul>
          <p className="settings-note">
            These controls must be implemented by backend services before real patient, inventory or financial data is used.
          </p>
        </aside>
      </div>
    );
  }

  function settings() {
    const tab = settingsTabs.some(([id]) => id === S.settingsTab) ? S.settingsTab : "store";
    const content = {
      store: storeProfile,
      branches: branchDirectory,
      operations,
      security,
    }[tab]();
    return (
      <div className="management-page">
        <div className="management-heading">
          <div>
            <span className="eyebrow">STORE CONTROL PLANE</span>
            <h2>Settings & administration</h2>
            <p>Manage this store's identity, locations and operating policies.</p>
          </div>
          <span className="c wn">Session-only · resets on reload</span>
        </div>
        <div className="tabs management-tabs">
          {settingsTabs.map(([id, label]) => (
            <button className={tab === id ? "p" : ""} data-setting-tab={id} key={id}>
              {label}
            </button>
          ))}
        </div>
        {content}
      </div>
    );
  }

  function heldSettingsH() {
    if (role().n !== "CEO") return null;
    return (
      <div className="veil settings-modal-veil">
        <section className="box held-settings-dialog" role="dialog" aria-modal="true" aria-labelledby="held-settings-title">
          <div className="settings-modal-heading">
            <div><span className="eyebrow">CHECKOUT POLICY</span><h2 id="held-settings-title">Held-sale settings</h2></div>
            <button data-a="held-settings-close" aria-label="Close held-sale settings">×</button>
          </div>
          <p>Set how many unfinished baskets each cashier can keep aside at one time.</p>
          <label className="settings-field held-limit-field">
            <span>Maximum held sales per cashier</span>
            <input id="held-limit" type="number" min="1" step="1" defaultValue={S.maxHeldSalesPerCashier} aria-label="Maximum held sales per cashier" />
          </label>
          <div className="held-settings-summary">
            <div><small>Current team-held baskets</small><b>{S.heldSales.length}</b></div>
            <div><small>Default starting limit</small><b>2</b></div>
          </div>
          <div className="settings-note">
            A cashier must resume or complete a held sale before exceeding this limit. This setting stays in the current session until service wiring is connected.
          </div>
          <div className="held-settings-footer">
            <small role="status">{S.roleMsg || ""}</small>
            <button data-a="held-settings-close">Close</button>
            <button className="p" data-a="held-limit-save">Save limit</button>
          </div>
        </section>
      </div>
    );
  }

  return { settings, heldSettingsH };
}
