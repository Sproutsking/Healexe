export function createPurchasingViews(context) {
  const { IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, hd, mkr } = context;

  function buy() {
    const need = P.map((m) => ({ m, q: Math.max(0, Math.ceil(m.use * 30 - m.st)) })).filter(
        (x) => x.q > 0,
      ),
      sups = [...new Set(need.map((x) => x.m.sup))];
    return `<div class="box dots"><h2>Suggested orders (30 days of cover)</h2>${
      sups
        .map((s) => {
          const l = need.filter((x) => x.m.sup == s);
          return `<div class="box"><div class="row" style="margin:0"><b class="fl">${s}</b><b class="mono">${fm(l.reduce((a, x) => a + x.q * x.m.cost, 0))}</b><button class="p" data-po="${s}">Place order</button></div><small>${l.map((x) => x.m.n + " \u00d7" + x.q).join(", ")}</small></div>`;
        })
        .join("") || (P.length
          ? "<p>Everything has 30 days of cover.</p>"
          : `<p class='mu'>Add products in Inventory to get replenishment suggestions.</p><button data-pg='Inventory'>Open inventory</button>`)
    }</div><div class="box"><h2>Orders</h2>${PO.map((o, i) => `<div class="setr"><span><b>PO-${200 + i}</b> ${o.s} \u00b7 ${o.l.length} lines \u00b7 ${fm(o.v)}</span><button ${o.r ? "disabled" : ""} data-rpo="${i}">${o.r ? "Received" : "Mark received"}</button></div>`).join("") || '<p class="mu">No orders placed yet.</p>'}</div>`;
  }

  return {
    buy: buy
  };
}
