import { Icon } from "../components/Icon.jsx";

export function createDialogViews(context) {
  const { fm, P, PM, S, NAV, TOP, PROMO, PF, STF, PHD, can, sees, cdH, gridH } = context;

  function menuH() {
    const sections = NAV.filter((section) => sees(section[0]));
    return (
      <div className="veil section-menu-veil">
        <section className="box br section-menu-dialog" role="dialog" aria-modal="true" aria-labelledby="section-menu-title">
          <div className="section-menu-header">
            <div><span className="eyebrow">WORKSPACES</span><h2 id="section-menu-title">Navigate</h2></div>
            <button className="section-menu-close" data-a="xm" aria-label="Close navigation">×</button>
          </div>
          <div className="section-menu-grid">
            {sections.map(([name, icon]) => (
              <button
                className={`section-menu-card ${S.page === name ? "current" : ""}`}
                data-pg={name}
                aria-current={S.page === name ? "page" : "false"}
                key={name}
              >
                <span className="section-menu-icon"><Icon name={icon} /></span>
                <span className="section-menu-name">{name}</span>
              </button>
            ))}
          </div>
          <div className="section-menu-footer">
            <button data-a="th"><Icon name="sun" /><span>Switch theme</span></button>
          </div>
        </section>
      </div>
    );
  }

  function promoH() {
    const activePromotions = PROMO.filter((promotion) => promotion.exp > Date.now());
    const categories = [...new Set(P.map((product) => product.cat))];
    const scope = PF.scope;
    const productScope = ["cat", "prod", "all"].includes(scope);
    const scopes = [
      ["item", "One item"],
      ["sale", "This whole sale"],
      ["cat", "A category"],
      ["prod", "One product"],
      ["all", "Whole store"],
    ];
    const periods = [
      ["today", "Today only"],
      ["week", "7 days"],
      ["always", "Until stopped"],
    ];
    const applicableProducts = scope === "cat"
      ? categories.map((category) => [category, category])
      : P.map((product) => [product.id, product.n]);

    return (
      <div className="veil" data-a="xp">
        <div className="box br" style={{ width: "min(580px,100%)", margin: 0, maxHeight: "90vh" }}>
          <h2>Discounts</h2>
          <small>Choose what the discount applies to.</small>
          <div className="row">
            {scopes.map(([id, label]) => (
              <button className={scope === id ? "p" : ""} data-ps={id} key={id}>{label}</button>
            ))}
          </div>
          <div className="row">
            {scope === "item" && (
              <select id="dl" aria-label="Item">
                {S.cart.length
                  ? S.cart.map((line) => (
                      <option value={line.id} key={line.id}>{PM[line.id].n}</option>
                    ))
                  : <option value="">Add items first</option>}
              </select>
            )}
            {(scope === "cat" || scope === "prod") && (
              <select id="ptg" aria-label="Applies to">
                {applicableProducts.map(([value, label]) => (
                  <option value={value} key={value}>{label}</option>
                ))}
              </select>
            )}
            <input id="ppct" type="number" min="1" max="90" placeholder="% off" aria-label="Percent off" style={{ width: 90 }} />
            {productScope && periods.map(([id, label]) => (
              <button className={PF.per === id ? "p" : ""} data-pp={id} key={id}>{label}</button>
            ))}
            <button className="p" data-a="dapp">Apply</button>
          </div>
          <small>
            {scope === "item"
              ? "Cuts the price of one line in this sale."
              : scope === "sale"
                ? "Takes a percentage off the total of this sale."
                : "Runs automatically at every checkout for the period you choose."}
          </small>
          <h2 style={{ marginTop: 12 }}>Running now</h2>
          {activePromotions.length ? activePromotions.map((promotion, index) => (
            <div className="setr" key={`${promotion.label}-${index}`}>
              <span>
                <b>{promotion.pct}% off</b> {promotion.label}
                <small style={{ display: "block" }}>{promotion.per}</small>
              </span>
              <button data-pstop={PROMO.indexOf(promotion)}>Stop</button>
            </div>
          )) : <small>No store promotions running.</small>}
          <div className="row"><button data-a="xp">Close</button></div>
        </div>
      </div>
    );
  }

  function loginH() {
    return (
      <div className="veil">
        <div className="box br" style={{ width: "min(420px,100%)", margin: 0 }}>
          <h2>Who is working?</h2>
          <small>Your sale stays exactly as you left it.</small>
          {STF.map((staff, index) => (
            <button className="pt2" data-login={index} key={staff.n}>
              <span className="av">{staff.i}</span>
              <span><b>{staff.n}</b><small>{staff.r}</small></span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  function helpH() {
    const title = S.helpPage || S.page;
    const description = PHD[title] ||
      "Review the product record, current stock position, and the linked movement and sales history.";
    return (
      <div className="veil help-veil">
        <section className="box help-dialog" role="dialog" aria-modal="true" aria-labelledby="section-help-title">
          <button className="help-close" data-a="help-close" aria-label="Close section description">×</button>
          <span className="eyebrow">SECTION GUIDE</span>
          <h2 id="section-help-title">{title}</h2>
          <p>{description}</p>
          <button className="p" data-a="help-close">Got it</button>
        </section>
      </div>
    );
  }

  function modeH() {
    const modes = [
      ["Cash", "Notes and coins"],
      ["Transfer", "Bank transfer"],
      ["POS", "Card machine"],
      ["HMO", "Insurance"],
    ];
    return (
      <div className="veil" data-a="xmm">
        <div className="box br" style={{ width: "min(420px,100%)", margin: 0 }}>
          <h2>How is the customer paying?</h2>
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
            {modes.map(([payment, description]) => (
              <button
                className={`pc ${S.pay === payment ? "p" : ""}`}
                data-pay={payment}
                style={{ minHeight: 92 }}
                key={payment}
              >
                <b>{payment}</b><small>{description}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function pickH() {
    const products = P.filter(
      (product) =>
        (S.cat === "All" || product.cat === S.cat) &&
        (product.n + product.g + product.id).toLowerCase().includes(S.q.toLowerCase()),
    );
    return (
      <div className="veil" data-a="xk">
        <div className="box br" style={{ width: "min(980px,100%)", margin: 0, maxHeight: "92vh", overflow: "auto" }}>
          <div className="row" style={{ marginTop: 0 }}>
            {cdH()}
            <input
              id="q3"
              defaultValue={S.q}
              placeholder="Search products"
              aria-label="Search products"
              style={{ flex: 1, minWidth: 140 }}
            />
            <button className="p" data-a="xk">Done</button>
          </div>
          <small>Tap a product to add it. Tap again for more. Scroll for the rest.</small>
          <div className="grid" id="grid" style={{ marginTop: 8 }}>{gridH(products)}</div>
        </div>
      </div>
    );
  }

  function receiptH(receipt) {
    return (
      <div className="veil" data-a="x">
        <div className="paper">
          <b>HEALEXE</b><br />{receipt.id} · {receipt.t}<hr />
          {receipt.l.map(([id, quantity, unitPrice], index) => (
            <div key={`${id}-${index}`}>
              <span>{PM[id].n.slice(0, 20)} ×{quantity}</span>
              <span>{fm((unitPrice || PM[id].p) * quantity)}</span>
            </div>
          ))}
          <hr />
          <div><b>TOTAL</b><b>{fm(receipt.tot)}</b></div>
          <div><span>Paid by</span><span>{receipt.pay}</span></div>
          <hr />
          <small style={{ color: "#555" }}>
            Counselling given by the pharmacist. Keep out of reach of children.
          </small>
          <p><button className="p" data-a="x" style={{ width: "100%" }}>New sale</button></p>
        </div>
      </div>
    );
  }

  function ph() {
    return null;
  }

  return { menuH, promoH, loginH, helpH, modeH, pickH, receiptH, ph };
}
