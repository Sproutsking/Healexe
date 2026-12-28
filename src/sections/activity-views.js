export function createActivityViews(context) {
  const { esc, fm, S, STF, TLG, role } = context;

  function liveActivity() {
    if (role().n !== "CEO") {
      return "<div class='box'><h2>Access restricted</h2><p>Live activity is available to the CEO role only.</p></div>";
    }
    const holds = [...S.heldSales].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const activeUsers = STF.map((member, index) => ({ member, index }))
      .filter(({ index }) => TLG(index).active || S.activities.some((event) => event.staffId === index));
    const formatEvent = (event) => `<article class="activity-row"><span class="activity-dot ${esc(event.type)}"></span><div class="fl"><b>${esc(event.message)}</b><small>${esc(event.staffName)} · ${esc(event.role)} · ${new Date(event.timestamp).toLocaleString()}</small></div><span class="c">${esc(event.type)}</span></article>`;
    const header = (title) => `<div class="live-section-heading"><button data-live-view="overview">← Live activity</button><h2>${title}</h2></div>`;

    if (S.liveActivityView === "events") {
      return `${header("Store event stream")}<div class="box live-event-box">${S.activities.map(formatEvent).join("") || "<p class='mu'>No activity recorded yet.</p>"}</div>`;
    }
    if (S.liveActivityView === "held") {
      return `${header("Held sales")}<div class="live-held-sales-list">${holds.map((sale) => `<article class="live-held-card"><div class="live-held-card-head"><span class="held-card-index">${esc(sale.cashierName)}</span><span class="c">${new Date(sale.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div><b class="live-held-customer">${esc(sale.patientName || "Walk-in customer")}</b><small>${sale.cart.length} ${sale.cart.length === 1 ? "item" : "items"}</small><div class="held-card-items">${sale.cart.map((line) => `<div><span>${esc(context.PM[line.id]?.n || line.id)} <small>×${line.q}</small></span><b>${fm((line.price ?? context.PM[line.id]?.p ?? 0) * line.q)}</b></div>`).join("")}</div><div class="held-card-total"><span>Total</span><b>${fm(sale.total)}</b></div></article>`).join("") || `<div class="box live-empty-state"><h3>No held sales right now</h3><p>Held baskets from active cashier sessions will appear here.</p></div>`}</div>`;
    }
    if (S.liveActivityView === "accounts") {
      return `${header("Active accounts")}<div class="live-account-list">${activeUsers.map(({ member, index }) => {
        const events = S.activities.filter((event) => event.staffId === index);
        const userHolds = holds.filter((sale) => sale.cashierId === index);
        const lastEvent = events[0];
        return `<article class="live-account-card"><div class="live-account-header"><span class="av">${esc(member.i)}</span><div class="fl"><b>${esc(member.n)}</b><small>${esc(member.r)} · ${events.length} recorded events</small></div><span class="c ok">Active</span></div><div class="live-account-stats"><span>Sales today <b>${events.filter((event) => event.type === "sale").length}</b></span><span>Held sales <b>${userHolds.length}</b></span><span>Last activity <b>${lastEvent ? new Date(lastEvent.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</b></span></div>${events.slice(0, 3).map(formatEvent).join("")}</article>`;
      }).join("") || `<div class="box live-empty-state"><h3>No active accounts yet</h3><p>Account activity will appear here as staff work.</p></div>`}</div>`;
    }

    return `<div class="box br live-overview"><div class="row"><div class="fl live-activity-title"><h2>Live activity <button class="help-info-button" data-a="help-open" data-help-page="Live activity" aria-label="About live activity">i</button></h2></div><span class="c ok">CEO view</span></div><div class="live-activity-metrics"><button class="live-activity-metric" data-live-view="events"><small>Events today</small><div class="big">${S.activities.length}</div><span class="live-metric-hint">View event stream <span aria-hidden="true">→</span></span></button><button class="live-activity-metric" data-live-view="held"><small>Held sales</small><div class="big">${holds.length}</div><span class="live-metric-hint">View held sales <span aria-hidden="true">→</span></span></button><button class="live-activity-metric" data-live-view="accounts"><small>Active accounts</small><div class="big">${activeUsers.length}</div><span class="live-metric-hint">View accounts <span aria-hidden="true">→</span></span></button></div></div><div class="box live-event-box"><div class="live-event-heading"><h2>Recent events</h2><button data-live-view="events">View all <span aria-hidden="true">→</span></button></div>${S.activities.slice(0, 6).map(formatEvent).join("") || "<p class='mu'>No activity recorded yet.</p>"}</div>`;
  }

  return { liveActivity };
}
