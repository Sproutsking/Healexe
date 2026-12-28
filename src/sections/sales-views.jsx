import { Icon } from "../components/Icon.jsx";

export function createSalesViews(context) {
  const { fm, P, PM, CL, UP, INTX, PT, S, PROMO, PF, pm, ep, lsub, STF, ini2, can, tot, alerts, canPay, add } = context;

  function sg() {
    const query = S.q.trim().toLowerCase();
    if (!query) return [];
    return P.filter((product) =>
      (product.n + " " + product.g + " " + product.id + " " + product.cat)
        .toLowerCase()
        .includes(query),
    )
      .sort(
        (a, b) =>
          (b.st > 0) - (a.st > 0) ||
          (b.id.toLowerCase() === query || b.n.toLowerCase().startsWith(query)) -
            (a.id.toLowerCase() === query || a.n.toLowerCase().startsWith(query)),
      )
      .slice(0, 7);
  }

  function highlight(value, query) {
    const index = value.toLowerCase().indexOf(query);
    if (index < 0) return value;
    return (
      <>
        {value.slice(0, index)}
        <mark>{value.slice(index, index + query.length)}</mark>
        {value.slice(index + query.length)}
      </>
    );
  }

  function sgH() {
    const query = S.q.trim().toLowerCase();
    if (!query || !S.sgo) return null;
    const results = sg();
    if (!results.length) {
      return (
        <>
          <div className="sgf">No product matches "{S.q}".</div>
          <button data-a="pk" style={{ width: "100%" }}>Browse all products</button>
        </>
      );
    }

    return (
      <>
        {results.map((product, index) => (
          <button
            className={`sgi ${index === S.sx ? "on" : ""}`}
            role="option"
            aria-selected={index === S.sx}
            data-sga={product.id}
            disabled={product.st < 1}
            key={product.id}
          >
            <span className="pill" style={{ "--cc": product.c }}><Icon name="pill" /></span>
            <span>
              <b>
                {highlight(product.n, query)}
                {product.rx && <> <span className="c cr">Rx</span></>}
              </b>
              <small>
                {highlight(product.id, query)} · {highlight(product.g, query)} · {highlight(product.cat, query)}
              </small>
            </span>
            <span style={{ textAlign: "right" }}>
              <b className="mono">{fm(product.p * (1 - pm(product) / 100))}</b>
              <small className={product.st < 1 ? "cr" : product.st / product.use < 5 ? "wn" : ""}>
                {product.st < 1 ? "Out of stock" : `${product.st} in stock`}
              </small>
            </span>
          </button>
        ))}
        <div className="sgf">↑ ↓ to move · Enter to add · Esc to close</div>
      </>
    );
  }

  function cdH() {
    const categories = ["All", ...new Set(P.map((product) => product.cat))];
    return (
      <div className="category-picker" style={{ position: "relative" }}>
        <button data-a="cdo" aria-expanded={S.cdo}>Category: {S.cat} ▾</button>
        {S.cdo && (
          <div
            className="box"
            style={{ position: "absolute", zIndex: 5, top: 44, left: 0, width: 220, margin: 0, padding: 6 }}
          >
            {categories.map((category) => (
              <button
                data-cat={category}
                className={`pt2 ${S.cat === category ? "p" : ""}`}
                style={{ margin: "2px 0" }}
                key={category}
              >
                {category}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  function plr() {
    const query = S.pq.trim().toLowerCase();
    if (!query) return null;
    const matches = PT.map((patient, index) => [patient, index])
      .filter(([patient]) =>
        (patient.n + patient.id + patient.email + patient.ph).toLowerCase().includes(query),
      )
      .slice(0, 4);
    return (
      <>
        {matches.map(([patient, index]) => (
          <button className="pt2" data-pl={index} key={patient.id}>
            <span>
              <b>{patient.n}</b>
              <small>{patient.id} · {patient.ph} · {patient.email}</small>
            </span>
          </button>
        ))}
        <button data-a="npq" style={{ width: "100%" }}>
          + Register "{S.pq}" as a new patient
        </button>
      </>
    );
  }

  function row2(line) {
    const product = PM[line.id];
    return (
      <div className="ir" key={line.id}>
        <span className="pill" style={{ "--cc": product.c }}><Icon name="pill" /></span>
        <div>
          <b>{product.n}</b> {product.rx && <span className="c cr">Rx</span>}
          <small style={{ display: "block" }}>
            {ep(line) < product.p && <><s>{fm(product.p)}</s>{" "}</>}
            {fm(ep(line))} each ·{" "}
            <input
              className="ld"
              data-ld={line.id}
              defaultValue={line.d || ""}
              placeholder="%"
              aria-label="Item discount percent"
            />{" "}
            off
          </small>
        </div>
        <div className="qty">
          <button data-q={`${line.id}|-1`} aria-label="Less">−</button>
          <b>{line.q}</b>
          <button data-q={`${line.id}|1`} aria-label="More">+</button>
          <b className="mono" style={{ minWidth: 84, textAlign: "right" }}>
            {fm(ep(line) * line.q)}
          </b>
        </div>
      </div>
    );
  }

  function sales2() {
    const warnings = alerts();
    const total = tot();
    const patient = S.pat != null ? PT[S.pat] : null;
    const last = S.cart.at(-1);
    const suggested = last && UP[last.id] && !S.cart.some((line) => line.id === UP[last.id])
      ? PM[UP[last.id]]
      : null;
    const heldCount = S.heldSales.filter((sale) => sale.cashierId === S.user).length;
    const itemDiscount = Boolean(S.disc);
    const paymentModes = ["Cash", "Transfer", "POS", "HMO"];

    return (
      <div className="pos2">
        <div className="box items br">
          <div className="row" style={{ marginTop: 0 }}>
            <button className="p" data-a="pk"><Icon name="pill" /> Add products</button>
            <div style={{ flex: 1, minWidth: 140, position: "relative" }}>
              <input
                id="q"
                defaultValue={S.q}
                placeholder="Search by name, code or category, or scan a barcode"
                aria-label="Search products"
                autoComplete="off"
                role="combobox"
                aria-expanded={!!S.q.trim()}
                aria-controls="sg"
                style={{ width: "100%" }}
              />
              <div id="sg" className="sg" role="listbox">{sgH()}</div>
            </div>
            <button
              data-a="hold"
              disabled={!can("Hold or void sales")}
              title={`${heldCount} of ${S.maxHeldSalesPerCashier} held sales`}
            >
              Hold sale
            </button>
          </div>
          <div className="il">
            {S.cart.length
              ? S.cart.map(row2)
              : <p className="mu" style={{ padding: 30, textAlign: "center" }}>
                  No items yet. Tap Add products or scan a code.
                </p>}
          </div>
        </div>
        <div className="box rc2">
          {patient ? (
            <div className="row" style={{ marginTop: 0 }}>
              <span className="av">{ini2(patient.n)}</span>
              <span className="fl">
                <b>{patient.n}</b>
                <small style={{ display: "block" }}>
                  {patient.id} · allergies: {patient.al.join(", ") || "none"}
                </small>
              </span>
              <button data-sp="-1" aria-label="Remove patient">✕</button>
              <button data-a="pm">Discounts</button>
            </div>
          ) : (
            <>
              <div className="row" style={{ marginTop: 0, flexWrap: "nowrap" }}>
                <input
                  id="pl"
                  defaultValue={S.pq}
                  placeholder="Find patient: name, ID, phone or email"
                  aria-label="Find patient"
                  style={{ flex: 1, minWidth: 0 }}
                />
                <button data-a="pm">Discounts</button>
              </div>
              <div id="plr">{plr()}</div>
            </>
          )}
          {warnings.map((warning, index) => (
            <div className={`al ${warning.b ? "" : "w"}`} key={`${warning.m}-${index}`}>
              {warning.b ? "⛔" : "⚠️"} {warning.m}
            </div>
          ))}
          {warnings.some((warning) => warning.al) && (
            <label className="row">
              <input type="checkbox" data-a="ov" defaultChecked={S.ov} />
              Pharmacist override, checked with the prescriber
            </label>
          )}
          {suggested && (
            <button
              data-add={suggested.id}
              style={{ width: "100%", textAlign: "left", margin: "6px 0" }}
            >
              Pairs well: add {suggested.n} for {fm(suggested.p)}
            </button>
          )}
          <div className="tl">
            <div>
              <small>
                Subtotal {fm(lsub())}
                {lsub() > total ? ` · saving ${fm(lsub() - total)}` : ""}
              </small>
              <div className="tot">{fm(total)}</div>
              <div className="row" style={{ margin: "6px 0 0" }}>
                {itemDiscount && <button data-disc="0">{S.disc}% off sale ✕</button>}
              </div>
            </div>
            <div className="pm3">
              <button className={S.pay === "Cash" ? "p" : ""} data-pay="Cash">Cash</button>
              <button className={S.pay === "POS" ? "p" : ""} data-pay="POS">POS</button>
              <button
                className={`modeb ${["Transfer", "HMO"].includes(S.pay) ? "p" : ""}`}
                data-a="mm"
                aria-label="More payment modes"
              >
                {["Transfer", "HMO"].includes(S.pay) ? S.pay : "More"} ▾
              </button>
            </div>
            <div className="pay">
              {paymentModes.map((payment) => (
                <button className={S.pay === payment ? "p" : ""} data-pay={payment} key={payment}>
                  {payment}
                </button>
              ))}
            </div>
          </div>
          <div className={`row cashr ${S.pay === "Cash" ? "" : "nocash"}`}>
            {S.pay === "Cash" && (
              <>
                <input id="tn" type="number" defaultValue={S.tend || ""} placeholder="Cash received" aria-label="Cash received" />
                <button data-tend={total}>Exact</button>
                <div className={`chg ${S.tend <= 0 ? "" : S.tend >= total ? "ok" : "due"}`} id="chgbox">
                  <small id="chgl">{S.tend > 0 && S.tend < total ? "Still to pay" : "Change"}</small>
                  <b id="chg">{fm(S.tend > 0 && S.tend < total ? total - S.tend : Math.max(0, S.tend - total))}</b>
                </div>
              </>
            )}
            <button className="p" id="cb" data-a="pay" disabled={!canPay()}>
              {S.dc ? "Day closed" : `Complete sale${S.cart.length ? ` ${fm(total)}` : ""}`}
            </button>
          </div>
          <div className="held-launch-row">
            <button className="held-launch" data-a="held-open" disabled={!heldCount}>
              <span className="held-launch-count">{heldCount}</span>
              <span>Holding {heldCount}</span>
              <small>Open held sales</small>
            </button>
            <small role="status">{S.msg}</small>
          </div>
        </div>
      </div>
    );
  }

  function heldSalesDialog() {
    const holds = S.heldSales
      .filter((sale) => sale.cashierId === S.user)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return (
      <div className="veil held-sales-veil">
        <section className="held-sales-dialog" role="dialog" aria-modal="true" aria-labelledby="held-sales-title">
          <header className="held-sales-header">
            <div>
              <span className="eyebrow">SALES ON HOLD</span>
              <h2 id="held-sales-title">Held sales <span className="c">{holds.length}</span></h2>
              <small>Choose a basket to continue. Your current sale will be kept aside automatically.</small>
            </div>
            <button data-a="held-close" aria-label="Close held sales">Close</button>
          </header>
          <div className="held-sales-grid">
            {holds.length ? holds.map((sale, index) => (
              <article className="held-sale-card" key={sale.id}>
                <div className="held-card-top">
                  <span className="held-card-index">HOLD {String(index + 1).padStart(2, "0")}</span>
                  <span className="c">
                    {new Date(sale.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="held-card-patient">
                  <b>{sale.patientName || "Walk-in customer"}</b>
                  <small>{sale.cart.length} {sale.cart.length === 1 ? "item" : "items"} · {sale.cashierName}</small>
                </div>
                <div className="held-card-items">
                  {sale.cart.map((line) => (
                    <div key={line.id}>
                      <span>{PM[line.id]?.n || line.id} <small>×{line.q}</small></span>
                      <b>{fm((line.price ?? PM[line.id]?.p ?? 0) * line.q)}</b>
                    </div>
                  ))}
                </div>
                <div className="held-card-total"><span>Total</span><b>{fm(sale.total)}</b></div>
                <button className="p held-resume-button" data-a="held-resume" data-hold-id={sale.id}>
                  Resume this sale
                </button>
              </article>
            )) : (
              <div className="held-sales-empty">
                <div className="held-empty-icon">↗</div>
                <h3>No held sales yet</h3>
                <p>Use “Hold sale” in checkout to set a basket aside.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  function sales() {
    const products = P.filter(
      (product) =>
        (S.cat === "All" || product.cat === S.cat) &&
        (product.n + product.g + product.id).toLowerCase().includes(S.q.toLowerCase()),
    );
    const categories = ["All", ...new Set(P.map((product) => product.cat))];
    const warnings = alerts();
    const total = tot();
    const patient = S.pat != null ? PT[S.pat] : null;
    const change = Math.max(0, S.tend - total);
    const last = S.cart.at(-1);
    const suggested = last && UP[last.id] && !S.cart.some((line) => line.id === UP[last.id])
      ? PM[UP[last.id]]
      : null;

    return (
      <div className="pos">
        <div className="box dots">
          <div className="scan">
            <input
              id="q"
              defaultValue={S.q}
              placeholder="Scan a barcode or search. F2 to focus, Enter adds an exact code."
              aria-label="Search products"
            />
            <button data-a="clr">Clear</button>
          </div>
          <div className="cats">
            {categories.map((category) => (
              <button className={S.cat === category ? "p" : ""} data-cat={category} key={category}>
                {category}
              </button>
            ))}
          </div>
          <div className="grid" id="grid">{gridH(products)}</div>
        </div>
        <div className="box rc br">
          <div className="hd">
            <div className="row" style={{ margin: 0 }}>
              <b className="fl">Current sale</b>
              <button data-a="hold">Hold sale</button>
            </div>
            <div className="row" style={{ margin: "8px 0 0" }}>
              {PT.map((item, index) => (
                <button className={S.pat === index ? "p" : ""} data-sp={index} key={item.id}>
                  {item.n.split(" ")[0]}
                </button>
              ))}
              <button data-sp="-1">Walk-in</button>
            </div>
            {patient
              ? <small>{patient.n} · {patient.age} · allergies: {patient.al.join(", ") || "none"}</small>
              : <small>Walk-in customer</small>}
          </div>
          {S.cart.length
            ? S.cart.map((line) => {
                const product = PM[line.id];
                return (
                  <div className="ln" key={line.id}>
                    <div>
                      <b>{product.n}</b> {product.rx && <span className="c cr">Rx</span>}
                      <small>
                        {ep(line) < product.p && <><s>{fm(product.p)}</s>{" "}</>}
                        {fm(ep(line))} each ·{" "}
                        <input className="ld" data-ld={line.id} defaultValue={line.d || ""} placeholder="%" aria-label="Line discount percent" />{" "}
                        off
                      </small>
                    </div>
                    <div className="qty">
                      <button data-q={`${line.id}|-1`} aria-label="Less">−</button>
                      <b>{line.q}</b>
                      <button data-q={`${line.id}|1`} aria-label="More">+</button>
                      <b className="mono" style={{ minWidth: 74, textAlign: "right" }}>
                        {fm(ep(line) * line.q)}
                      </b>
                    </div>
                  </div>
                );
              })
            : <p className="mu" style={{ padding: 16 }}>Your checkout is empty. Tap a product or scan a code.</p>}
          <div style={{ padding: "0 12px" }}>
            {warnings.map((warning, index) => (
              <div className={`al ${warning.b ? "" : "w"}`} key={`${warning.m}-${index}`}>
                {warning.b ? "⛔" : "⚠️"} {warning.m}
              </div>
            ))}
            {warnings.some((warning) => warning.al) && (
              <label className="row">
                <input type="checkbox" data-a="ov" defaultChecked={S.ov} />
                Pharmacist override, I have checked this with the prescriber
              </label>
            )}
            {suggested && (
              <button data-add={suggested.id} style={{ width: "100%", margin: "6px 0", textAlign: "left" }}>
                Pairs well: add {suggested.n} for {fm(suggested.p)}
              </button>
            )}
          </div>
          <div className="ft">
            <div className="tl">
              <div>
                <div className="row" style={{ margin: 0 }}>
                  <input id="od" type="number" min="0" max="100" placeholder="%" aria-label="Whole sale discount percent" style={{ width: 68 }} />
                  <button className="p" data-a="od" aria-label="Apply discount">+</button>
                  {S.disc ? <button data-disc="0">{S.disc}% off ✕</button> : null}
                  <button data-a="pm">Promotions</button>
                </div>
                <small>
                  Subtotal {fm(lsub())}
                  {lsub() > total ? ` · you save ${fm(lsub() - total)}` : ""}
                </small>
                <div className="tot">{fm(total)}</div>
              </div>
              <div className="pay">
                {["Cash", "Transfer", "POS", "HMO"].map((payment) => (
                  <button className={S.pay === payment ? "p" : ""} data-pay={payment} key={payment}>
                    {payment}
                  </button>
                ))}
              </div>
            </div>
            {S.pay === "Cash" && (
              <>
                <div className="row">
                  {[total, 5000, 10000, 20000].map((amount) => (
                    <button data-tend={amount} key={amount}>
                      {amount === total ? "Exact" : fm(amount)}
                    </button>
                  ))}
                </div>
                <small>
                  Tendered {fm(S.tend)} · Change <b className={change ? "ok" : ""}>{fm(change)}</b>
                </small>
              </>
            )}
            <button
              className="p"
              data-a="pay"
              disabled={!canPay()}
              style={{ width: "100%", marginTop: 10, padding: 14, fontSize: 15 }}
            >
              Complete sale {S.cart.length ? fm(total) : ""}
            </button>
            <small>{S.msg}</small>
          </div>
        </div>
      </div>
    );
  }

  function gridH(products) {
    if (!products.length) {
      return P.length ? (
        <p className="mu">Nothing matches. Try a code or a different category.</p>
      ) : (
        <div className="empty-catalog">
          <p className="mu">No products in the catalogue yet.</p>
          <button data-a="inventory-open">Add your first product</button>
        </div>
      );
    }
    return products.map((product) => (
      <button
        className="pc"
        data-add={product.id}
        disabled={product.st < 1}
        style={{ "--cc": product.c }}
        key={product.id}
      >
        {product.rx && <span className="rxb">Rx</span>}
        <span className="pill"><Icon name="pill" /></span>
        <b>{product.n}</b>
        <small>{product.g}</small>
        <div className="bar" title={`Stock ${product.st}`}>
          <i
            style={{
              width: `${Math.min(100, (product.st / product.use / 30) * 100)}%`,
              background: product.st / product.use < 5 ? "var(--cr)" : "var(--ok)",
            }}
          />
        </div>
        <span className="pr">
          {pm(product) ? (
            <>
              <s>{fm(product.p)}</s> {fm(product.p * (1 - pm(product) / 100))}
              {" "}<span className="c wn">-{pm(product)}%</span>
            </>
          ) : fm(product.p)}
        </span>
      </button>
    ));
  }

  return { sg, sgH, cdH, plr, row2, sales2, heldSalesDialog, sales, gridH };
}
