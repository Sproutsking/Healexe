export function createActivityViews(context) {
  const { fm, S, STF, TLG, role } = context;

  function liveActivity() {
    if (role().n !== "CEO") {
      return (
        <div className="box">
          <h2>Access restricted</h2>
          <p>Live activity is available to the CEO role only.</p>
        </div>
      );
    }

    const holds = [...S.heldSales].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const activeUsers = STF.map((member, index) => ({ member, index }))
      .filter(({ index }) => TLG(index).active || S.activities.some((event) => event.staffId === index));
    const formatEvent = (event) => (
      <article className="activity-row" key={event.id}>
        <span className={`activity-dot ${event.type}`} />
        <div className="fl">
          <b>{event.message}</b>
          <small>
            {event.staffName} · {event.role} · {new Date(event.timestamp).toLocaleString()}
          </small>
        </div>
        <span className="c">{event.type}</span>
      </article>
    );
    const header = (title) => (
      <div className="live-section-heading">
        <button data-live-view="overview">← Live activity</button>
        <h2>{title}</h2>
      </div>
    );

    if (S.liveActivityView === "events") {
      return (
        <>
          {header("Store event stream")}
          <div className="box live-event-box">
            {S.activities.length
              ? S.activities.map(formatEvent)
              : <p className="mu">No activity recorded yet.</p>}
          </div>
        </>
      );
    }

    if (S.liveActivityView === "held") {
      return (
        <>
          {header("Held sales")}
          <div className="live-held-sales-list">
            {holds.length ? holds.map((sale) => (
              <article className="live-held-card" key={sale.id}>
                <div className="live-held-card-head">
                  <span className="held-card-index">{sale.cashierName}</span>
                  <span className="c">
                    {new Date(sale.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <b className="live-held-customer">{sale.patientName || "Walk-in customer"}</b>
                <small>{sale.cart.length} {sale.cart.length === 1 ? "item" : "items"}</small>
                <div className="held-card-items">
                  {sale.cart.map((line) => (
                    <div key={line.id}>
                      <span>
                        {context.PM[line.id]?.n || line.id} <small>×{line.q}</small>
                      </span>
                      <b>{fm((line.price ?? context.PM[line.id]?.p ?? 0) * line.q)}</b>
                    </div>
                  ))}
                </div>
                <div className="held-card-total"><span>Total</span><b>{fm(sale.total)}</b></div>
              </article>
            )) : (
              <div className="box live-empty-state">
                <h3>No held sales right now</h3>
                <p>Held baskets from active cashier sessions will appear here.</p>
              </div>
            )}
          </div>
        </>
      );
    }

    if (S.liveActivityView === "accounts") {
      return (
        <>
          {header("Active accounts")}
          <div className="live-account-list">
            {activeUsers.length ? activeUsers.map(({ member, index }) => {
              const events = S.activities.filter((event) => event.staffId === index);
              const userHolds = holds.filter((sale) => sale.cashierId === index);
              const lastEvent = events[0];
              return (
                <article className="live-account-card" key={index}>
                  <div className="live-account-header">
                    <span className="av">{member.i}</span>
                    <div className="fl">
                      <b>{member.n}</b>
                      <small>{member.r} · {events.length} recorded events</small>
                    </div>
                    <span className="c ok">Active</span>
                  </div>
                  <div className="live-account-stats">
                    <span>Sales today <b>{events.filter((event) => event.type === "sale").length}</b></span>
                    <span>Held sales <b>{userHolds.length}</b></span>
                    <span>
                      Last activity{" "}
                      <b>
                        {lastEvent
                          ? new Date(lastEvent.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </b>
                    </span>
                  </div>
                  {events.slice(0, 3).map(formatEvent)}
                </article>
              );
            }) : (
              <div className="box live-empty-state">
                <h3>No active accounts yet</h3>
                <p>Account activity will appear here as staff work.</p>
              </div>
            )}
          </div>
        </>
      );
    }

    return (
      <>
        <div className="box br live-overview">
          <div className="row">
            <div className="fl live-activity-title">
              <h2>
                Live activity{" "}
                <button
                  className="help-info-button"
                  data-a="help-open"
                  data-help-page="Live activity"
                  aria-label="About live activity"
                >
                  i
                </button>
              </h2>
            </div>
            <span className="c ok">CEO view</span>
          </div>
          <div className="live-activity-metrics">
            <button className="live-activity-metric" data-live-view="events">
              <small>Events today</small>
              <div className="big">{S.activities.length}</div>
              <span className="live-metric-hint">View event stream <span aria-hidden="true">→</span></span>
            </button>
            <button className="live-activity-metric" data-live-view="held">
              <small>Held sales</small>
              <div className="big">{holds.length}</div>
              <span className="live-metric-hint">View held sales <span aria-hidden="true">→</span></span>
            </button>
            <button className="live-activity-metric" data-live-view="accounts">
              <small>Active accounts</small>
              <div className="big">{activeUsers.length}</div>
              <span className="live-metric-hint">View accounts <span aria-hidden="true">→</span></span>
            </button>
          </div>
        </div>
        <div className="box live-event-box">
          <div className="live-event-heading">
            <h2>Recent events</h2>
            <button data-live-view="events">View all <span aria-hidden="true">→</span></button>
          </div>
          {S.activities.length
            ? S.activities.slice(0, 6).map(formatEvent)
            : <p className="mu">No activity recorded yet.</p>}
        </div>
      </>
    );
  }

  return { liveActivity };
}
