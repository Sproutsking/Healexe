export function createDayCloseViews(context) {
  const { fm, P, PM, SALES, S, STF, TLG, msum, can, cu, days } = context;
  const amount = (entry) => Number(typeof entry === "number" ? entry : entry.amount) || 0;
  const sumEntries = (entries) => msum(entries.map(amount));
  const activeAccounts = () =>
    STF.map((_, index) => index).filter(
      (index) => TLG(index).active || SALES.some((sale) => sale.by === index),
    );
  const systemTender = (user, method) =>
    msum(SALES.filter((sale) => sale.by === user && sale.pay === method).map((sale) => sale.tot));
  const enteredTender = (account, method) => {
    if (method === "Cash") return Number(account.cash) || 0;
    if (method === "POS") return sumEntries(account.pos);
    if (method === "Transfer") return Number(account.transfer) || 0;
    return sumEntries(account.hmo);
  };

  function dayc() {
    const byPayment = {};
    SALES.forEach((sale) => {
      byPayment[sale.pay] = (byPayment[sale.pay] || 0) + sale.tot;
    });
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

    return (
      <>
        <div className="k">
          <div><small>Sales today</small><div className="big">{fm(total)}</div></div>
          <div><small>Transactions</small><div className="big">{SALES.length}</div></div>
          <div><small>Gross profit</small><div className="big ok">{fm(grossProfit)}</div></div>
          <div><small>Discounts given</small><div className="big wn">{fm(discounts)}</div></div>
        </div>
        <div className="split">
          <div className="box br">
            <h2>End-of-day reconciliation</h2>
            <small>Money taken today, by how it was paid.</small>
            {Object.entries(byPayment).map(([method, value]) => (
              <div className="setr" key={method}>
                <span>{method}</span><b className="mono">{fm(value)}</b>
              </div>
            ))}
            <div className="box dots" style={{ margin: "10px 0 0" }}>
              <b>Cash that should be in the drawer: {fm(cash)}</b>
              <div className="row">
                <input
                  id="cc"
                  type="number"
                  placeholder="Cash you counted"
                  aria-label="Cash counted"
                  defaultValue={S.cnt == null ? "" : S.cnt}
                />
                <button className="p" data-a="cnt">Check</button>
              </div>
              {difference != null && (
                <b className={difference === 0 ? "ok" : "cr"}>
                  {difference === 0
                    ? "The drawer balances."
                    : `${difference > 0 ? "Over by " : "Short by "}${fm(Math.abs(difference))}`}
                </b>
              )}
            </div>
          </div>
          <div className="box">
            <h2>Best sellers today</h2>
            {top.map(([id, quantity]) => (
              <div key={id}>
                <p>{PM[id].n}<span className="mono" style={{ float: "right" }}>×{quantity}</span></p>
                <div className="bar">
                  <i style={{ width: `${(quantity / max) * 100}%`, background: "var(--ac)" }} />
                </div>
              </div>
            ))}
            <h2 style={{ marginTop: 14 }}>Prepare for tomorrow</h2>
            <div className="row">
              <button data-pg="Inventory">{lowStock.length} under 5 days of stock</button>
              <button data-pg="Inventory">{expiring.length} expiring by Jun 2027</button>
            </div>
          </div>
        </div>
      </>
    );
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
    const account = TLG(user);
    const sales = SALES.filter((sale) => sale.by === user);
    const canClose = user === S.user || can("Close cashier accounts");
    const isDisabled = account.done || !canClose;
    const methods = ["POS", "Transfer", "HMO", "Cash"];
    const methodCards = methods.map((method) => {
      const expected = systemTender(user, method);
      const counted = enteredTender(account, method);
      const hasCount = method === "Cash"
        ? account.cash !== ""
        : method === "POS"
          ? account.pos.length > 0
          : method === "Transfer"
            ? account.transfer !== ""
            : account.hmo.length > 0;
      const difference = counted - expected;
      const status = !hasCount
        ? "Awaiting count"
        : difference === 0
          ? "Balanced"
          : `${difference > 0 ? "Over " : "Short "}${fm(Math.abs(difference))}`;
      const statusClass = hasCount ? (difference === 0 ? "ok" : "cr") : "wn";
      return (
        <div className="reconcile-stat" key={method}>
          <small>{method} · system</small>
          <b>{fm(expected)}</b>
          <small>{method} · entered</small>
          <b>{hasCount ? fm(counted) : "Not entered"}</b>
          <span className={`c ${statusClass}`}>{status}</span>
        </div>
      );
    });
    const posEntries = account.pos.map((entry, index) => (
      <div className="pos-slip-card" key={`${entry.reference}-${index}`}>
        <span className="pos-slip-mark">POS</span>
        <div className="fl">
          <b>{fm(amount(entry))}</b>
          {entry.reference && <small>{entry.reference}</small>}
        </div>
        {!account.done && canClose && (
          <button data-pos-remove={index} aria-label="Remove POS entry">×</button>
        )}
      </div>
    ));
    const hmoEntries = account.hmo.map((entry, index) => (
      <div className="hmo-claim-card" key={`${entry.reference}-${index}`}>
        <span className="hmo-claim-mark">HMO</span>
        <div className="fl">
          <b>{fm(amount(entry))}</b>
          <small>{entry.reference || "Claim"}</small>
        </div>
        {!account.done && canClose && (
          <button data-hmo-remove={index} aria-label="Remove HMO claim">×</button>
        )}
      </div>
    ));

    return (
      <>
        <div className="row">
          <button data-a="cback">← End of day</button>
          <span className={`c ${account.done ? "ok" : "wn"}`}>
            {account.done ? "Account attended" : "Account open"}
          </span>
        </div>
        <div className="box br account-heading">
          <div>
            <span className="eyebrow">CASHIER ACCOUNT</span>
            <h2>{STF[user].n}</h2>
            <small>{STF[user].r} · {sales.length} sales · {fm(msum(sales.map((sale) => sale.tot)))}</small>
          </div>
          {account.done && (
            <span className="c ok">
              Closed {account.reconciledAt
                ? new Date(account.reconciledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : ""}
            </span>
          )}
        </div>
        <div className="reconcile-grid">{methodCards}</div>
        <div className="split account-close-layout">
          <div className="account-close-inputs">
            <div className="box account-entry-box">
              <div className="account-box-heading">
                <div><h2>POS totals</h2></div>
                <span className="c">Expected {fm(systemTender(user, "POS"))}</span>
              </div>
              <div className="entry-controls">
                <input id="pos-amount" type="number" min="0.01" step="0.01" placeholder="Amount" aria-label="POS amount" disabled={isDisabled} />
                <input id="pos-reference" placeholder="Reference (optional)" aria-label="POS reference" disabled={isDisabled} />
                <button data-a="pos-add" disabled={isDisabled}>Add</button>
              </div>
              {!!posEntries.length && <div className="pos-slip-list">{posEntries}</div>}
            </div>
            <div className="box account-entry-box">
              <div className="account-box-heading">
                <div><h2>Transfers</h2></div>
                <span className="c">Expected {fm(systemTender(user, "Transfer"))}</span>
              </div>
              <input
                id="transfer-total"
                type="number"
                min="0"
                step="0.01"
                defaultValue={account.transfer}
                placeholder="Transfer total"
                aria-label="Transfer total"
                disabled={isDisabled}
              />
            </div>
            <div className="box account-entry-box">
              <div className="account-box-heading">
                <div><h2>HMO claims</h2></div>
                <span className="c">Expected {fm(systemTender(user, "HMO"))}</span>
              </div>
              <div className="entry-controls">
                <input id="hmo-amount" type="number" min="0.01" step="0.01" placeholder="Amount" aria-label="HMO amount" disabled={isDisabled} />
                <input id="hmo-reference" placeholder="Claim reference" aria-label="HMO reference" disabled={isDisabled} />
                <button data-a="hmo-add" disabled={isDisabled}>Add</button>
              </div>
              {!!hmoEntries.length && <div className="hmo-claim-list">{hmoEntries}</div>}
            </div>
            <div className="box account-entry-box cash-count-box">
              <div className="account-box-heading">
                <div><h2>Cash count</h2></div>
                <span className="c">Expected {fm(systemTender(user, "Cash"))}</span>
              </div>
              <input
                id="cc"
                type="number"
                min="0"
                step="0.01"
                defaultValue={account.cash}
                placeholder="Enter cash total"
                aria-label="Cash counted"
                disabled={isDisabled}
              />
            </div>
          </div>
          <div className="box account-sales-box">
            <h2>Sales recorded by the system</h2>
            {sales.length ? sales.map((sale) => (
              <article className="account-sale-row" key={sale.id}>
                <div>
                  <b>{sale.id}</b>
                  <small>
                    {sale.t} · {sale.pay} · {sale.l.map(([id, quantity]) =>
                      `${PM[id]?.n || id} ×${quantity}`).join(", ")}
                  </small>
                </div>
                <b className="mono">{fm(sale.tot)}</b>
              </article>
            )) : <p className="mu">No sales recorded on this account yet.</p>}
          </div>
        </div>
        <div className="row account-close-action">
          <button className="p" data-a="till-close" disabled={isDisabled}>
            {account.done ? "Account attended" : "Close this account"}
          </button>
          {S.tillMsg && <small className="cr" role="status">{S.tillMsg}</small>}
        </div>
      </>
    );
  }

  function adm() {
    const accounts = activeAccounts();
    const allAttended = accounts.length > 0 && accounts.every((user) => TLG(user).done);
    const expected = msum(SALES.map((sale) => sale.tot));
    const counted = msum(accounts.map((user) => {
      const account = TLG(user);
      return enteredTender(account, "Cash") + enteredTender(account, "POS") +
        enteredTender(account, "Transfer") + enteredTender(account, "HMO");
    }));
    return (
      <div className="box br">
        <div className="row">
          <div className="fl">
            <h2>
              End of day{" "}
              <button
                className="help-info-button"
                data-a="help-open"
                data-help-page="Day close"
                aria-label="About end of day"
              >
                i
              </button>
            </h2>
          </div>
          <span className="c">
            {accounts.filter((user) => TLG(user).done).length}/{accounts.length} attended
          </span>
        </div>
        <div className="cashier-account-list">
          {accounts.map((user) => {
            const account = TLG(user);
            const sales = SALES.filter((sale) => sale.by === user);
            return (
              <button className="cashier-account-row" data-cvw={user} key={user}>
                <span className="av">{STF[user].i}</span>
                <span className="cashier-account-name">
                  <b>{STF[user].n}</b>
                  <small>{sales.length} sales · {fm(msum(sales.map((sale) => sale.tot)))}</small>
                  <span className="cashier-tenders">
                    {["Cash", "POS", "Transfer", "HMO"].map((method) => (
                      <span key={method}>{method} <b>{fm(systemTender(user, method))}</b></span>
                    ))}
                  </span>
                </span>
                <span className={`c ${account.done ? "ok" : "wn"}`}>
                  {account.done ? "Attended" : "Review account"}
                </span>
              </button>
            );
          })}
          {!accounts.length && (
            <p className="mu">No active cashier accounts have recorded activity today.</p>
          )}
        </div>
        <div className="row day-close-summary">
          <b>System {fm(expected)} · counted {fm(counted)} · difference {fm(counted - expected)}</b>
          <button
            className="p"
            data-a="cday"
            disabled={!(allAttended && can("Close the day") && !S.dc)}
          >
            {S.dc ? "Day closed" : "Close the day"}
          </button>
        </div>
        <small>
          {!accounts.length
            ? "Add a staff account before closing the day."
            : !can("Close the day")
              ? "Only the CEO or an authorized role can close the day."
              : S.dc
                ? "This trading day is closed."
                : allAttended
                  ? "All active cashier accounts have been attended."
                  : "Review every active cashier account."}
        </small>
      </div>
    );
  }

  function dayc2() {
    if (S.dt === "account" && S.cv != null) return accountDetail(S.cv);
    if (S.dt === "all") {
      return (
        <>
          <div className="tabs">
            <button data-dt="my">My cashier account</button>
            <button className="p" data-dt="all">End of day</button>
          </div>
          {adm()}
        </>
      );
    }

    const user = cu();
    if (user == null || !STF[user]) {
      return (
        <div className="box br">
          <span className="eyebrow">CASHIER OPERATIONS</span>
          <h2>No staff accounts yet</h2>
          <p className="mu">Create the first owner profile before starting cashier sessions or reconciliation.</p>
          <button className="p" data-a="setup-staff">Set up staff</button>
        </div>
      );
    }
    const account = TLG(user);
    const mine = SALES.filter((sale) => sale.by === user);
    const total = msum(mine.map((sale) => sale.tot));
    return (
      <>
        <div className="tabs">
          <button className="p" data-dt="my">My cashier account</button>
          {(can("Close the day") || can("Close cashier accounts")) && (
            <button data-dt="all">End of day</button>
          )}
        </div>
        <div className="k">
          <div><small>{STF[user].n}</small><div className="big">{fm(total)}</div><small>{mine.length} sales</small></div>
          <div>
            <small>Status</small>
            <div className={`big ${account.done ? "ok" : "wn"}`} style={{ fontSize: 20 }}>
              {account.done ? "Attended" : "Open"}
            </div>
          </div>
        </div>
        <div className="box">
          <h2>My account</h2>
          <button className="p" data-cvw={user}>Review and close my account</button>
        </div>
      </>
    );
  }

  function cashiers() {
    if (S.cv != null) return accountDetail(S.cv);
    const accounts = activeAccounts();
    return (
      <>
        <div className="k">
          <div><small>Active accounts</small><div className="big">{accounts.length}</div></div>
          <div><small>Sales today</small><div className="big">{fm(msum(SALES.map((sale) => sale.tot)))}</div></div>
          <div><small>Accounts attended</small><div className="big ok">{accounts.filter((user) => TLG(user).done).length}</div></div>
        </div>
        <div className="box">
          <h2>
            Active cashier accounts{" "}
            <button
              className="help-info-button"
              data-a="help-open"
              data-help-page="Cashiers"
              aria-label="About cashier accounts"
            >
              i
            </button>
          </h2>
          {accounts.map((user) => {
            const account = TLG(user);
            const sales = SALES.filter((sale) => sale.by === user);
            return (
              <button className="cashier-account-row" data-cvw={user} key={user}>
                <span className="av">{STF[user].i}</span>
                <span className="cashier-account-name">
                  <b>{STF[user].n}</b>
                  <small>{STF[user].r} · {sales.length} sales · {fm(msum(sales.map((sale) => sale.tot)))}</small>
                </span>
                <span className={`c ${account.done ? "ok" : "wn"}`}>
                  {account.done ? "Attended" : "Open"}
                </span>
              </button>
            );
          })}
          {!accounts.length && <p className="mu">No accounts are active yet.</p>}
        </div>
      </>
    );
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
      (sum, sale) =>
        sum + sale.l.reduce((lineTotal, [id, quantity, unitPrice]) =>
          lineTotal + quantity * ((unitPrice || PM[id].p) - PM[id].cost), 0),
      0,
    );
    return (
      <>
        <div className="k">
          <div><small>Sales today</small><div className="big">{fm(total)}</div></div>
          <div><small>Transactions</small><div className="big">{SALES.length}</div></div>
          <div><small>Average basket</small><div className="big">{fm(total / Math.max(1, SALES.length))}</div></div>
          <div><small>Gross profit</small><div className="big ok">{fm(grossProfit)}</div></div>
        </div>
        <div className="split">
          <div className="box">
            <h2>Top sellers</h2>
            {top.map(([id, value]) => (
              <div key={id}>
                <p>{PM[id].n}<span className="mono" style={{ float: "right" }}>{fm(value)}</span></p>
                <div className="bar">
                  <i style={{ width: `${(value / max) * 100}%`, background: "var(--ac)" }} />
                </div>
              </div>
            ))}
          </div>
          <div className="box">
            <h2>Sales log</h2>
            {SALES.map((sale) => (
              <div className="setr" key={sale.id}>
                <span><b>{sale.id}</b> {sale.t} · {sale.pay}</span>
                <b className="mono">{fm(sale.tot)}</b>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  return { dayc, mm, adm, dayc2, cashiers, rep };
}
