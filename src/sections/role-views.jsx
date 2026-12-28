export function createRoleViews(context) {
  const { S, STF, SECS, PG, RL, role, can } = context;

  function roles() {
    const tabs = (
      <div className="tabs role-tabs">
        {[
          ["roles", "Roles and permissions"],
          ["staff", "Staff"],
        ].map(([id, label]) => (
          <button className={S.rt === id ? "p" : ""} data-rt={id} key={id}>{label}</button>
        ))}
        {role().n === "CEO" && (
          <button className="held-settings-trigger" data-a="held-settings-open">
            Held-sale settings
          </button>
        )}
      </div>
    );
    const canManage = can("Manage roles");

    if (S.rt === "staff") {
      return (
        <div className="role-workspace role-staff-workspace">
          {tabs}
          <div className="role-staff-content">
            <div className="box dots br">
              <h2>{STF.length ? "Add staff" : "Set up the first owner"}</h2>
              {!STF.length && (
                <p className="mu">
                  Create the first staff profile to enable cashier attribution and staff-managed workflows.
                </p>
              )}
              <div className="row">
                <input id="ns_n" placeholder="Full name" aria-label="Full name" />
                <button className="p" data-a="sadd2" disabled={!can("Manage staff")}>
                  {STF.length ? "Add as Cashier" : "Create owner profile"}
                </button>
              </div>
            </div>
            <div className="box">
              <h2>Staff and their roles</h2>
              {STF.map((staff, index) => (
                <div className="setr" style={{ flexWrap: "wrap" }} key={staff.n}>
                  <span><span className="av">{staff.i}</span> <b>{staff.n}</b></span>
                  <span className="row" style={{ margin: 0 }}>
                    {RL.map((item) => (
                      <button
                        className={staff.r === item.n ? "p" : ""}
                        data-sr={`${index}|${item.n}`}
                        disabled={!can("Manage staff") || index === S.user}
                        key={item.n}
                      >
                        {item.n}
                      </button>
                    ))}
                  </span>
                </div>
              ))}
              {!STF.length && <p className="mu">No staff accounts yet.</p>}
              {!!STF.length && <small>You cannot change your own role.</small>}
            </div>
          </div>
        </div>
      );
    }

    const selectedRole = RL[S.rr] || RL[0];
    const isOwnerRole = selectedRole.n === "CEO";
    const isInUse = STF.some((staff) => staff.r === selectedRole.n);
    const permissionSwitch = (checked, type, value, label, disabled) => (
      <button
        className={`sw ${checked ? "on" : ""}`}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        {...(type === "section"
          ? { "data-rs": value }
          : { "data-rpm": value })}
        disabled={disabled}
      />
    );

    return (
      <div className="role-workspace">
        {tabs}
        <div className="split3 role-editor-layout">
          <div className="box role-list-panel">
            <h2>Roles</h2>
            {RL.map((item, index) => (
              <button
                className={`pt2 ${index === S.rr ? "p" : ""}`}
                data-rsel={index}
                key={item.n}
              >
                <span>
                  <b>{item.n}</b>
                  <small>{STF.filter((staff) => staff.r === item.n).length} people</small>
                </span>
              </button>
            ))}
            <div className="row">
              <input id="nr_n" placeholder="New role name" aria-label="New role name" />
              <button className="p" data-a="rnew" disabled={!canManage}>Create role</button>
            </div>
          </div>
          <div className="box br role-permission-panel">
            <h2>{selectedRole.n}</h2>
            <small>
              {isOwnerRole
                ? "The CEO role always has full access."
                : "Turn on what this role can see and manage. Managing includes seeing."}
            </small>
            <div className="setr access-row access-header">
              <b>Sections</b><small>See</small><small>Manage</small>
            </div>
            {SECS.map((section) => (
              <div className="setr access-row" key={section}>
                <span>{section}</span>
                {permissionSwitch(
                  selectedRole.see.has(section),
                  "section",
                  `${section}|see`,
                  `${selectedRole.n} can see ${section}`,
                  isOwnerRole || !canManage || section === "Live activity",
                )}
                {permissionSwitch(
                  selectedRole.man.has(section),
                  "section",
                  `${section}|man`,
                  `${selectedRole.n} can manage ${section}`,
                  isOwnerRole || !canManage || section === "Live activity",
                )}
              </div>
            ))}
            {PG.map(([group, permissions]) => (
              <div key={group}>
                <div className="setr access-row access-group"><b>{group}</b></div>
                {permissions.map((permission) => (
                  <div className="setr access-row access-permission" key={permission}>
                    <span>{permission}</span>
                    {permissionSwitch(
                      selectedRole.pm.has(permission),
                      "permission",
                      permission,
                      permission,
                      isOwnerRole || !canManage,
                    )}
                  </div>
                ))}
              </div>
            ))}
            {!isOwnerRole && (
              <div className="row">
                <button data-a="rdel" disabled={!canManage || isInUse}>
                  Delete this role
                </button>
                {isInUse && <small>Move its people to another role first.</small>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return { roles };
}
