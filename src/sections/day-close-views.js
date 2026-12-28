export function createDayCloseViews(context) {
  const { fm, esc, P, PM, SALES, S, STF, TLG, msum, can, cu, days } = context;
  const amount = (entry) => Number(typeof entry === "number" ? entry : entry.amount) || 0;
  const sumEntries = (entries) => msum(entries.map(amount));
  const activeAccounts = () =>
    STF.map((_, index) => index).filter(
      (index) => TLG(index).active || SALES.some((sale) => sale.by === index),
    );
  const systemTender = (user, method) =>
    msum(SALES.filter((sale) => sale.by === user && sale.pay === method).map((sale) => sale.tot));
  const enteredTender = (till, method) => {
    if (method === "Cash") return Number(till.cash) || 0;
    if (method === "POS") return sumEntries(till.pos);
    if (method === "Transfer") return Number(till.transfer) || 0;
    return sumEntries(till.hmo);
  };

  function dayc() {
    const byPayment = {};
    SALES.forEach((sale) => (byPayment[sale.pay] = (byPayment[sale.pay] || 0) + sale.tot));
    const total = SALES.reduce((sum, sale) => sum + sale.tot, 0);
    const cash = byPayment.Cash || 0;
    const grossProfit = SALES.reduce(
      (sum, sale) =>
        sum + sale.l.reduce((lineTotal, [id, quantity, unitPrice]) => {
          const product = PM[id];
          return lineTotal + quantity * ((unitPrice || product.p) - product.cost);
        }, 0),
      0,
    );
    const discounts = SALES.reduce((sum, sale) => sum + (sale.sv || 0), 0);
    const productCounts = {};
    SALES.forEach((sale) => sale.l.forEach(([id, quantity]) => {
      productCounts[id] = (productCounts[id] || 0) + quantity;
    }));
    const top = Object.entries(productCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = top[0]?.[1] || 1;
    const lowStock = P.filter((product) => days(product) < 5);
    const expiring = P.filter((product) => product.exp <= "2027-06");
    const difference = S.cnt == null ? null : S.cnt - cash;
    return `<div class='k'><div><small>Sales today</small><div class='big'>${fm(total)}</div></div><div><small>Transactions</small><div class='big'>${SALES.length}</div></div><div><small>Gross profit</small><div class='big ok'>${fm(grossProfit)}</div></div><div><small>Discounts given</small><div class='big wn'>${fm(discounts)}</div></div></div><div class='split'><div class='box br'><h2>Close the till</h2><small>Money taken today, by how it was paid.</small>${Object.entries(byPayment).map(([method, value]) => `<div class='setr'><span>${esc(method)}</span><b class='mono'>${fm(value)}</b></div>`).join("")}<div class='box dots' style='margin:10px 0 0'><b>Cash that should be in the drawer: ${fm(cash)}</b><div class='row'><input id='cc' type='number' placeholder='Cash you counted' aria-label='Cash counted' value='${S.cnt == null ? "" : S.cnt}'><button class='p' data-a='cnt'>Check</button></div>${difference == null ? "" : `<b class='${difference === 0 ? "ok" : "cr"}'>${difference === 0 ? "The drawer balances." : (difference > 0 ? "Over by " : "Short by ") + fm(Math.abs(difference))}</b>`}</div></div><div class='box'><h2>Best sellers today</h2>${top.map(([id, quantity]) => `<p>${esc(PM[id].n)}<span class='mono' style='float:right'>×${quantity}</span></p><div class='bar'><i style='width:${(quantity / max) * 100}%;background:var(--ac)'></i></div>`).join("")}<h2 style='margin-top:14px'>Prepare for tomorrow</h2><div class='row'><button data-pg='Inventory'>${lowStock.length} under 5 days of stock</button><button data-pg='Inventory'>${expiring.length} expiring by Jun 2027</button></div></div></div>`;
  }

  function mm(system, entered) {
    const remaining = [...entered];
    const missing = [];
    system.forEach((value) => {
      const index = remaining.indexOf(value);
      if (index < 0) missing.push(value);
      else remaining.splice(index, 1);
    });
    return { miss: missing, extra: remaining };
  }

  function accountDetail(user) {
    const till = TLG(user);
    const sales = SALES.filter((sale) => sale.by === user);
    const canClose = user === S.user || can("Close cashier accounts");
    const disabled = till.done || !canClose ? "disabled" : "";
    const methodCards = ["POS", "Transfer", "HMO", "Cash"].map((method) => {
      const expected = systemTender(user, method);
      const counted = enteredTender(till, method);
      const hasCount = method === "Cash"
        ? till.cash !== ""
        : method === "POS"
          ? till.pos.length > 0
          : method === "Transfer"
            ? till.transfer !== ""
            : till.hmo.length > 0;
      const difference = counted - expected;
      return `<div class='reconcile-stat'><small>${method} · system</small><b>${fm(expected)}</b><small>${method} · entered</small><b>${hasCount ? fm(counted) : "Not entered"}</b><span class='c ${hasCount ? difference === 0 ? "ok" : "cr" : "wn"}'>${hasCount ? difference === 0 ? "Balanced" : (difference > 0 ? "Over " : "Short ") + fm(Math.abs(difference)) : "Awaiting count"}</span></div>`;
    }).join("");
    const posEntries = till.pos.map((entry, index) => `<div class='pos-slip-card'><span class='pos-slip-mark'>POS</span><div class='fl'><b>${fm(amount(entry))}</b>${entry.reference ? `<small>${esc(entry.reference)}</small>` : ""}</div>${till.done || !canClose ? "" : `<button data-pos-remove='${index}' aria-label='Remove POS entry'>×</button>`}</div>`).join("");
    const hmoEntries = till.hmo.map((entry, index) => `<div class='hmo-claim-card'><span class='hmo-claim-mark'>HMO</span><div class='fl'><b>${fm(amount(entry))}</b><small>${esc(entry.reference || "Claim")}</small></div>${till.done || !canClose ? "" : `<button data-hmo-remove='${index}' aria-label='Remove HMO claim'>×</button>`}</div>`).join("");
    return `<div class='row'><button data-a='cback'>← End of day</button><span class='c ${till.done ? "ok" : "wn"}'>${till.done ? "Account attended" : "Account open"}</span></div><div class='box br account-heading'><div><span class='eyebrow'>CASHIER ACCOUNT</span><h2>${esc(STF[user].n)}</h2><small>${esc(STF[user].r)} · ${sales.length} sales · ${fm(msum(sales.map((sale) => sale.tot)))}</small></div>${till.done ? `<span class='c ok'>Closed ${till.reconciledAt ? new Date(till.reconciledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</span>` : ""}</div><div class='reconcile-grid'>${methodCards}</div><div class='split account-close-layout'><div class='account-close-inputs'><div class='box account-entry-box'><div class='account-box-heading'><div><h2>POS totals</h2></div><span class='c'>Expected ${fm(systemTender(user, "POS"))}</span></div><div class='entry-controls'><input id='pos-amount' type='number' min='0.01' step='0.01' placeholder='Amount' aria-label='POS amount' ${disabled}><input id='pos-reference' placeholder='Reference (optional)' aria-label='POS reference' ${disabled}><button data-a='pos-add' ${disabled}>Add</button></div>${posEntries ? `<div class='pos-slip-list'>${posEntries}</div>` : ""}</div><div class='box account-entry-box'><div class='account-box-heading'><div><h2>Transfers</h2></div><span class='c'>Expected ${fm(systemTender(user, "Transfer"))}</span></div><input id='transfer-total' type='number' min='0' step='0.01' value='${esc(till.transfer)}' placeholder='Transfer total' aria-label='Transfer total' ${disabled}></div><div class='box account-entry-box'><div class='account-box-heading'><div><h2>HMO claims</h2></div><span class='c'>Expected ${fm(systemTender(user, "HMO"))}</span></div><div class='entry-controls'><input id='hmo-amount' type='number' min='0.01' step='0.01' placeholder='Amount' aria-label='HMO amount' ${disabled}><input id='hmo-reference' placeholder='Claim reference' aria-label='HMO claim reference' ${disabled}><button data-a='hmo-add' ${disabled}>Add</button></div>${hmoEntries ? `<div class='hmo-claim-list'>${hmoEntries}</div>` : ""}</div><div class='box account-entry-box cash-count-box'><div class='account-box-heading'><div><h2>Cash count</h2></div><span class='c'>Expected ${fm(systemTender(user, "Cash"))}</span></div><input id='cc' type='number' min='0' step='0.01' value='${esc(till.cash)}' placeholder='Enter cash total' aria-label='Cash counted' ${disabled}></div></div><div class='box account-sales-box'><h2>Sales recorded by the system</h2>${sales.map((sale) => `<article class='account-sale-row'><div><b>${esc(sale.id)}</b><small>${esc(sale.t)} · ${esc(sale.pay)} · ${sale.l.map(([id, quantity]) => `${esc(PM[id]?.n || id)} ×${quantity}`).join(", ")}</small></div><b class='mono'>${fm(sale.tot)}</b></article>`).join("") || `<p class='mu'>No sales recorded on this account yet.</p>`}</div><div class='row account-close-action'><button class='p' data-a='till-close' ${disabled}>${till.done ? "Account attended" : "Close this account"}</button>${S.tillMsg ? `<small class='cr' role='status'>${esc(S.tillMsg)}</small>` : ""}</div>`;
  }

  function adm() {
    const accounts = activeAccounts();
    const allAttended = accounts.length > 0 && accounts.every((user) => TLG(user).done);
    const expected = msum(SALES.map((sale) => sale.tot));
    const counted = msum(accounts.map((user) => {
      const till = TLG(user);
      return enteredTender(till, "Cash") + enteredTender(till, "POS") +
        enteredTender(till, "Transfer") + enteredTender(till, "HMO");
    }));
    return `<div class='box br'><div class='row'><div class='fl'><h2>End of day <button class='help-info-button' data-a='help-open' data-help-page='Day close' aria-label='About end of day'>i</button></h2></div><span class='c'>${accounts.filter((user) => TLG(user).done).length}/${accounts.length} attended</span></div><div class='cashier-account-list'>${accounts.map((user) => {
      const till = TLG(user);
      const sales = SALES.filter((sale) => sale.by === user);
      const byMethod = ["Cash", "POS", "Transfer", "HMO"].map((method) => `<span>${method} <b>${fm(systemTender(user, method))}</b></span>`).join("");
      return `<button class='cashier-account-row' data-cvw='${user}'><span class='av'>${esc(STF[user].i)}</span><span class='cashier-account-name'><b>${esc(STF[user].n)}</b><small>${sales.length} sales · ${fm(msum(sales.map((sale) => sale.tot)))}</small><span class='cashier-tenders'>${byMethod}</span></span><span class='c ${till.done ? "ok" : "wn"}'>${till.done ? "Attended" : "Review account"}</span></button>`;
    }).join("") || `<p class='mu'>No active cashier accounts have recorded activity today.</p>`}</div><div class='row day-close-summary'><b>System ${fm(expected)} · counted ${fm(counted)} · difference ${fm(counted - expected)}</b><button class='p' data-a='cday' ${allAttended && can("Close the day") && !S.dc ? "" : "disabled"}>${S.dc ? "Day closed" : "Close the day"}</button></div><small>${!accounts.length ? "Add a staff account before closing the day." : !can("Close the day") ? "Only the CEO or an authorized role can close the day." : S.dc ? "This trading day is closed." : allAttended ? "All active cashier accounts have been attended." : "Review every active cashier account."}</small></div>`;
  }

  function dayc2() {
    if (S.dt === "account" && S.cv != null) return accountDetail(S.cv);
    if (S.dt === "all") return `<div class='tabs'><button data-dt='my'>My till</button><button class='p' data-dt='all'>End of day</button></div>${adm()}`;
    const user = cu();
    if (user == null || !STF[user]) {
      return `<div class='box br'><span class='eyebrow'>CASHIER OPERATIONS</span><h2>No staff accounts yet</h2><p class='mu'>Create the first owner profile before starting cashier sessions or reconciliation.</p><button class='p' data-a='setup-staff'>Set up staff</button></div>`;
    }
    const till = TLG(user);
    const mine = SALES.filter((sale) => sale.by === user);
    const total = msum(mine.map((sale) => sale.tot));
    return `<div class='tabs'><button class='p' data-dt='my'>My till</button>${can("Close the day") || can("Close cashier accounts") ? `<button data-dt='all'>End of day</button>` : ""}</div><div class='k'><div><small>${esc(STF[user].n)}</small><div class='big'>${fm(total)}</div><small>${mine.length} sales</small></div><div><small>Status</small><div class='big ${till.done ? "ok" : "wn"}' style='font-size:20px'>${till.done ? "Attended" : "Open"}</div></div></div><div class='box'><h2>My account</h2><button class='p' data-cvw='${user}'>Review and close my account</button></div>`;
  }

  function cashiers() {
    if (S.cv != null) return accountDetail(S.cv);
    const accounts = activeAccounts();
    return `<div class='k'><div><small>Active accounts</small><div class='big'>${accounts.length}</div></div><div><small>Sales today</small><div class='big'>${fm(msum(SALES.map((sale) => sale.tot)))}</div></div><div><small>Accounts attended</small><div class='big ok'>${accounts.filter((user) => TLG(user).done).length}</div></div></div><div class='box'><h2>Active cashier accounts <button class='help-info-button' data-a='help-open' data-help-page='Cashiers' aria-label='About cashier accounts'>i</button></h2>${accounts.map((user) => {
      const till = TLG(user);
      const sales = SALES.filter((sale) => sale.by === user);
      return `<button class='cashier-account-row' data-cvw='${user}'><span class='av'>${esc(STF[user].i)}</span><span class='cashier-account-name'><b>${esc(STF[user].n)}</b><small>${esc(STF[user].r)} · ${sales.length} sales · ${fm(msum(sales.map((sale) => sale.tot)))}</small></span><span class='c ${till.done ? "ok" : "wn"}'>${till.done ? "Attended" : "Open"}</span></button>`;
    }).join("") || `<p class='mu'>No accounts are active yet.</p>`}</div>`;
  }

  function rep() {
    const total = msum(SALES.map((sale) => sale.tot));
    const productTotals = {};
    SALES.forEach((sale) => sale.l.forEach(([id, quantity]) => {
      productTotals[id] = (productTotals[id] || 0) + quantity * PM[id].p;
    }));
    const top = Object.entries(productTotals).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const max = top[0]?.[1] || 1;
    const grossProfit = SALES.reduce(
      (sum, sale) => sum + sale.l.reduce((lineTotal, [id, quantity, unitPrice]) =>
        lineTotal + quantity * ((unitPrice || PM[id].p) - PM[id].cost), 0),
      0,
    );
    return `<div class="k"><div><small>Sales today</small><div class="big">${fm(total)}</div></div><div><small>Transactions</small><div class="big">${SALES.length}</div></div><div><small>Average basket</small><div class="big">${fm(total / Math.max(1, SALES.length))}</div></div><div><small>Gross profit</small><div class="big ok">${fm(grossProfit)}</div></div></div><div class="split"><div class="box"><h2>Top sellers</h2>${top.map(([id, value]) => `<p>${esc(PM[id].n)}<span class="mono" style="float:right">${fm(value)}</span></p><div class="bar"><i style="width:${(value / max) * 100}%;background:var(--ac)"></i></div>`).join("")}</div><div class="box"><h2>Sales log</h2>${SALES.map((sale) => `<div class="setr"><span><b>${esc(sale.id)}</b> ${esc(sale.t)} · ${esc(sale.pay)}</span><b class="mono">${fm(sale.tot)}</b></div>`).join("")}</div></div>`;
  }

  return { dayc, mm, adm, dayc2, cashiers, rep };
}
