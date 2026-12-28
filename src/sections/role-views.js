export function createRoleViews(context) {
  const { IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, hd, mkr } = context;

  function roles() {
    const tabs = `<div class='tabs'>${[
      ["roles", "Roles and permissions"],
      ["staff", "Staff"],
    ]
      .map(([k, l]) => `<button class='${S.rt == k ? "p" : ""}' data-rt='${k}'>${l}</button>`)
      .join("")}</div>`;
    const cm = can("Manage roles");
    if (S.rt == "staff")
      return (
        tabs +
        `<div class='box dots br'><h2>${STF.length ? "Add staff" : "Set up the first owner"}</h2>${!STF.length ? "<p class='mu'>Create the first staff profile to enable cashier attribution and staff-managed workflows.</p>" : ""}<div class='row'><input id='ns_n' placeholder='Full name' aria-label='Full name'><button class='p' data-a='sadd2' ${can("Manage staff") ? "" : "disabled"}>${STF.length ? "Add as Cashier" : "Create owner profile"}</button></div></div><div class='box'><h2>Staff and their roles</h2>${STF.map((s, i) => `<div class='setr' style='flex-wrap:wrap'><span><span class='av'>${s.i}</span> <b>${esc(s.n)}</b></span><span class='row' style='margin:0'>${RL.map((r) => `<button class='${s.r == r.n ? "p" : ""}' data-sr='${i}|${r.n}' ${can("Manage staff") && i != S.user ? "" : "disabled"}>${esc(r.n)}</button>`).join("")}</span></div>`).join("") || "<p class='mu'>No staff accounts yet.</p>"}${STF.length ? "<small>You cannot change your own role.</small>" : ""}</div>`
      );
    const r = RL[S.rr] || RL[0],
      lk = r.n == "CEO",
      use = STF.some((s) => s.r == r.n),
      sw = (on, a, l, dis) =>
        `<button class='sw ${on ? "on" : ""}' role='switch' aria-checked='${on}' aria-label='${esc(l)}' ${a} ${dis ? "disabled" : ""}></button>`;
    const heldLimit = role().n === "CEO"
      ? `<div class='box held-limit-setting'><div><h2>Held-sale limit</h2><small>Maximum held sales allowed per cashier. Default: 2.</small></div><div class='row'><input id='held-limit' type='number' min='1' step='1' value='${S.maxHeldSalesPerCashier}' aria-label='Maximum held sales per cashier'><button class='p' data-a='held-limit-save'>Save limit</button></div><small role='status'>${esc(S.roleMsg || "")}</small></div>`
      : "";
    return (
      tabs +
      heldLimit +
      `<div class='split3'><div class='box'><h2>Roles</h2>${RL.map((x, i) => `<button class='pt2 ${i == S.rr ? "p" : ""}' data-rsel='${i}'><span><b>${esc(x.n)}</b><small>${STF.filter((s) => s.r == x.n).length} people</small></span></button>`).join("")}<div class='row'><input id='nr_n' placeholder='New role name' aria-label='New role name'><button class='p' data-a='rnew' ${cm ? "" : "disabled"}>Create role</button></div></div><div class='box br'><h2>${esc(r.n)}</h2><small>${lk ? "The CEO role always has full access." : "Turn on what this role can see and manage. Managing includes seeing."}</small><div class='setr access-row access-header'><b>Sections</b><small>See</small><small>Manage</small></div>${SECS.map((s) => `<div class='setr access-row'><span>${s}</span>${sw(r.see.has(s), `data-rs='${s}|see'`, r.n + " can see " + s, lk || !cm || s === "Live activity")}${sw(r.man.has(s), `data-rs='${s}|man'`, r.n + " can manage " + s, lk || !cm || s === "Live activity")}</div>`).join("")}${PG.map(([g, l]) => `<div class='setr access-row access-group'><b>${g}</b></div>${l.map((p) => `<div class='setr access-row access-permission'><span>${p}</span>${sw(r.pm.has(p), `data-rpm='${p}'`, p, lk || !cm)}</div>`).join("")}`).join("")}${lk ? "" : `<div class='row'><button data-a='rdel' ${cm && !use ? "" : "disabled"}>Delete this role</button>${use ? "<small>Move its people to another role first.</small>" : ""}</div>`}</div></div>`
    );
  }

  return {
    roles: roles
  };
}
