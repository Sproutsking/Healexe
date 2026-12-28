export function createSalesViews(context) {
  const { IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, hd, mkr } = context;

  function sg() {
    const q = S.q.trim().toLowerCase();
    if (!q) return [];
    return P.filter((m) => (m.n + " " + m.g + " " + m.id + " " + m.cat).toLowerCase().includes(q))
      .sort(
        (a, b) =>
          (b.st > 0) - (a.st > 0) ||
          (b.id.toLowerCase() == q || b.n.toLowerCase().startsWith(q)) -
            (a.id.toLowerCase() == q || a.n.toLowerCase().startsWith(q)),
      )
      .slice(0, 7);
  }

  function sgH() {
    const q = S.q.trim().toLowerCase();
    if (!q || !S.sgo) return "";
    const L = sg();
    if (!L.length)
      return `<div class='sgf'>No product matches "${esc(S.q)}".</div><button data-a='pk' style='width:100%'>Browse all products</button>`;
    return (
      L.map(
        (m, i) =>
          `<button class='sgi ${i == S.sx ? "on" : ""}' role='option' aria-selected='${i == S.sx}' data-sga='${m.id}' ${m.st < 1 ? "disabled" : ""}><span class='pill' style='--cc:${m.c}'>${ic("pill")}</span><span><b>${hl(m.n, q)}</b>${m.rx ? " <span class='c cr'>Rx</span>" : ""}<small>${hl(m.id, q)} \u00b7 ${hl(m.g, q)} \u00b7 ${hl(m.cat, q)}</small></span><span style='text-align:right'><b class='mono'>${fm(m.p * (1 - pm(m) / 100))}</b><small class='${m.st < 1 ? "cr" : m.st / m.use < 5 ? "wn" : ""}'>${m.st < 1 ? "Out of stock" : m.st + " in stock"}</small></span></button>`,
      ).join("") +
      `<div class='sgf'>\u2191 \u2193 to move \u00b7 Enter to add \u00b7 Esc to close</div>`
    );
  }

  function cdH() {
    return `<div class='category-picker' style='position:relative'><button data-a='cdo' aria-expanded='${S.cdo}'>Category: ${S.cat} \u25be</button>${S.cdo ? `<div class='box' style='position:absolute;z-index:5;top:44px;left:0;width:220px;margin:0;padding:6px'>${["All", ...new Set(P.map((x) => x.cat))].map((c) => `<button data-cat='${c}' class='pt2 ${S.cat == c ? "p" : ""}' style='margin:2px 0'>${c}</button>`).join("")}</div>` : ""}</div>`;
  }
  S.sx = 0;

  function plr() {
    const q = S.pq.trim().toLowerCase();
    if (!q) return "";
    return (
      PT.map((p, i) => [p, i])
        .filter(([p]) => (p.n + p.id + p.email + p.ph).toLowerCase().includes(q))
        .slice(0, 4)
        .map(
          ([p, i]) =>
            `<button class='pt2' data-pl='${i}'><span><b>${esc(p.n)}</b><small>${p.id} \u00b7 ${esc(p.ph)} \u00b7 ${esc(p.email)}</small></span></button>`,
        )
        .join("") +
      `<button data-a='npq' style='width:100%'>+ Register "${esc(S.pq)}" as a new patient</button>`
    );
  }

  function row2(x) {
    const m = PM[x.id];
    return `<div class='ir'><span class='pill' style='--cc:${m.c}'>${ic("pill")}</span><div><b>${m.n}</b> ${m.rx ? "<span class='c cr'>Rx</span>" : ""}<small style='display:block'>${ep(x) < m.p ? `<s>${fm(m.p)}</s> ` : ""}${fm(ep(x))} each \u00b7 <input class='ld' data-ld='${x.id}' value='${x.d || ""}' placeholder='%' aria-label='Item discount percent'> off</small></div><div class='qty'><button data-q='${x.id}|-1' aria-label='Less'>\u2212</button><b>${x.q}</b><button data-q='${x.id}|1' aria-label='More'>+</button><b class='mono' style='min-width:84px;text-align:right'>${fm(ep(x) * x.q)}</b></div></div>`;
  }

  function sales2() {
    const A = alerts(),
      t = tot(),
      pp = S.pat != null ? PT[S.pat] : null,
      ch = Math.max(0, S.tend - t),
      last = S.cart.at(-1),
      up = last && UP[last.id] && !S.cart.some((x) => x.id == UP[last.id]) ? PM[UP[last.id]] : null;
    const heldCount = S.heldSales.filter((sale) => sale.cashierId === S.user).length;
    return `<div class='pos2'><div class='box items br'><div class='row' style='margin-top:0'><button class='p' data-a='pk'>${ic("pill")} Add products</button><div style='flex:1;min-width:140px;position:relative'><input id='q' value='${esc(S.q)}' placeholder='Search by name, code or category, or scan a barcode' aria-label='Search products' autocomplete='off' role='combobox' aria-expanded='${!!S.q.trim()}' aria-controls='sg' style='width:100%'><div id='sg' class='sg' role='listbox'>${sgH()}</div></div><button data-a='hold' ${can("Hold or void sales") ? "" : "disabled"} title='${heldCount} of ${S.maxHeldSalesPerCashier} held sales'>Hold sale</button></div><div class='il'>${S.cart.map(row2).join("") || "<p class='mu' style='padding:30px;text-align:center'>No items yet. Tap Add products or scan a code.</p>"}</div></div>
<div class='box rc2'>${pp ? `<div class='row' style='margin-top:0'><span class='av'>${ini2(pp.n)}</span><span class='fl'><b>${esc(pp.n)}</b><small style='display:block'>${pp.id} \u00b7 allergies: ${pp.al.join(", ") || "none"}</small></span><button data-sp='-1' aria-label='Remove patient'>\u2715</button><button data-a='pm'>Discounts</button></div>` : `<div class='row' style='margin-top:0;flex-wrap:nowrap'><input id='pl' value='${esc(S.pq)}' placeholder='Find patient: name, ID, phone or email' aria-label='Find patient' style='flex:1;min-width:0'><button data-a='pm'>Discounts</button></div><div id='plr'>${plr()}</div>`}
${A.map((a) => `<div class='al ${a.b ? "" : "w"}'>${a.b ? "\u26d4" : "\u26a0\ufe0f"} ${esc(a.m)}</div>`).join("")}${A.some((a) => a.al) ? `<label class='row'><input type='checkbox' data-a='ov' ${S.ov ? "checked" : ""}> Pharmacist override, checked with the prescriber</label>` : ""}${up ? `<button data-add='${up.id}' style='width:100%;text-align:left;margin:6px 0'>Pairs well: add ${up.n} for ${fm(up.p)}</button>` : ""}
<div class='tl'><div><small>Subtotal ${fm(lsub())}${lsub() > t ? " \u00b7 saving " + fm(lsub() - t) : ""}</small><div class='tot'>${fm(t)}</div><div class='row' style='margin:6px 0 0'>${S.disc ? `<button data-disc='0'>${S.disc}% off sale \u2715</button>` : ""}</div></div><div class='pm3'><button class='${S.pay == "Cash" ? "p" : ""}' data-pay='Cash'>Cash</button><button class='${S.pay == "POS" ? "p" : ""}' data-pay='POS'>POS</button><button class='modeb ${["Transfer", "HMO"].includes(S.pay) ? "p" : ""}' data-a='mm' aria-label='More payment modes'>${["Transfer", "HMO"].includes(S.pay) ? S.pay : "More"} \u25be</button></div><div class='pay'>${["Cash", "Transfer", "POS", "HMO"].map((p) => `<button class='${S.pay == p ? "p" : ""}' data-pay='${p}'>${p}</button>`).join("")}</div></div><div class='row cashr ${S.pay == "Cash" ? "" : "nocash"}'>${S.pay == "Cash" ? `<input id='tn' type='number' value='${S.tend || ""}' placeholder='Cash received' aria-label='Cash received'><button data-tend='${t}'>Exact</button><div id='chgbox' class='chg ${S.tend <= 0 ? "" : S.tend >= t ? "ok" : "due"}'><small id='chgl'>${S.tend > 0 && S.tend < t ? "Still to pay" : "Change"}</small><b id='chg'>${fm(S.tend > 0 && S.tend < t ? t - S.tend : Math.max(0, S.tend - t))}</b></div>` : ""}<button class='p' id='cb' data-a='pay' ${canPay() ? "" : "disabled"}>${S.dc ? "Day closed" : "Complete sale" + (S.cart.length ? " " + fm(t) : "")}</button></div><div class='held-launch-row'><button class='held-launch' data-a='held-open' ${heldCount ? "" : "disabled"}><span class='held-launch-count'>${heldCount}</span><span>Holding ${heldCount}</span><small>Open held sales</small></button><small role="status">${esc(S.msg)}</small></div></div></div>`;
  }

  function heldSalesDialog() {
    const holds = S.heldSales
      .filter((sale) => sale.cashierId === S.user)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return `<div class="veil held-sales-veil"><section class="held-sales-dialog" role="dialog" aria-modal="true" aria-labelledby="held-sales-title"><header class="held-sales-header"><div><span class="eyebrow">SALES ON HOLD</span><h2 id="held-sales-title">Held sales <span class="c">${holds.length}</span></h2><small>Choose a basket to continue. Your current sale will be kept aside automatically.</small></div><button data-a="held-close" aria-label="Close held sales">Close</button></header><div class="held-sales-grid">${holds.map((sale, index) => `<article class="held-sale-card"><div class="held-card-top"><span class="held-card-index">HOLD ${String(index + 1).padStart(2, "0")}</span><span class="c">${new Date(sale.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div><div class="held-card-patient"><b>${esc(sale.patientName || "Walk-in customer")}</b><small>${sale.cart.length} ${sale.cart.length === 1 ? "item" : "items"} · ${esc(sale.cashierName)}</small></div><div class="held-card-items">${sale.cart.map((line) => `<div><span>${esc(PM[line.id]?.n || line.id)} <small>×${line.q}</small></span><b>${fm((line.price ?? PM[line.id]?.p ?? 0) * line.q)}</b></div>`).join("")}</div><div class="held-card-total"><span>Total</span><b>${fm(sale.total)}</b></div><button class="p held-resume-button" data-a="held-resume" data-hold-id="${esc(sale.id)}">Resume this sale</button></article>`).join("") || `<div class="held-sales-empty"><div class="held-empty-icon">↗</div><h3>No held sales yet</h3><p>Use “Hold sale” in checkout to set a basket aside.</p></div>`}</div></section></div>`;
  }

  function sales() {
    const L = P.filter(
        (x) =>
          (S.cat == "All" || x.cat == S.cat) &&
          (x.n + x.g + x.id).toLowerCase().includes(S.q.toLowerCase()),
      ),
      cats = ["All", ...new Set(P.map((x) => x.cat))],
      A = alerts(),
      t = tot(),
      ch = Math.max(0, S.tend - t),
      pp = S.pat != null ? PT[S.pat] : null,
      last = S.cart.at(-1),
      up = last && UP[last.id] && !S.cart.some((x) => x.id == UP[last.id]) ? PM[UP[last.id]] : null;
    return `<div class="pos"><div class="box dots"><div class="scan"><input id="q" value="${esc(S.q)}" placeholder="Scan a barcode or search. F2 to focus, Enter adds an exact code." aria-label="Search products"><button data-a="clr">Clear</button></div><div class="cats">${cats.map((c) => `<button class="${S.cat == c ? "p" : ""}" data-cat="${c}">${c}</button>`).join("")}</div><div class="grid" id="grid">${gridH(L)}</div></div>
<div class="box rc br"><div class="hd"><div class="row" style="margin:0"><b class="fl">Current sale</b><button data-a="hold">Hold sale</button></div><div class="row" style="margin:8px 0 0">${PT.map((p, i) => `<button class="${S.pat == i ? "p" : ""}" data-sp="${i}">${esc(p.n.split(" ")[0])}</button>`).join("")}<button data-sp="-1">Walk-in</button></div>${pp ? `<small>${esc(pp.n)} \u00b7 ${esc(pp.age)} \u00b7 allergies: ${pp.al.join(", ") || "none"}</small>` : "<small>Walk-in customer</small>"}</div>
${
  S.cart
    .map((x) => {
      const m = PM[x.id];
      return `<div class="ln"><div><b>${m.n}</b>${m.rx ? ' <span class="c cr">Rx</span>' : ""}<small>${ep(x) < m.p ? `<s>${fm(m.p)}</s> ` : ""}${fm(ep(x))} each \u00b7 <input class="ld" data-ld="${x.id}" value="${x.d || ""}" placeholder="%" aria-label="Line discount percent"> off</small></div><div class="qty"><button data-q="${x.id}|-1" aria-label="Less">\u2212</button><b>${x.q}</b><button data-q="${x.id}|1" aria-label="More">+</button><b class="mono" style="min-width:74px;text-align:right">${fm(ep(x) * x.q)}</b></div></div>`;
    })
    .join("") ||
  '<p class="mu" style="padding:16px">The till is empty. Tap a product or scan a code.</p>'
}
<div style="padding:0 12px">${A.map((a) => `<div class="al ${a.b ? "" : "w"}">${a.b ? "\u26d4" : "\u26a0\ufe0f"} ${esc(a.m)}</div>`).join("")}${A.some((a) => a.al) ? `<label class="row"><input type="checkbox" data-a="ov" ${S.ov ? "checked" : ""}> Pharmacist override, I have checked this with the prescriber</label>` : ""}${up ? `<button data-add="${up.id}" style="width:100%;margin:6px 0;text-align:left">Pairs well: add ${up.n} for ${fm(up.p)}</button>` : ""}</div>
<div class="ft"><div class="tl"><div><div class="row" style="margin:0"><input id="od" type="number" min="0" max="100" placeholder="%" aria-label="Whole sale discount percent" style="width:68px"><button class="p" data-a="od" aria-label="Apply discount">+</button>${S.disc ? `<button data-disc="0">${S.disc}% off \u2715</button>` : ""}<button data-a="pm">Promotions</button></div><small>Subtotal ${fm(lsub())}${lsub() > t ? " \u00b7 you save " + fm(lsub() - t) : ""}</small><div class="tot">${fm(t)}</div></div><div class="pay">${["Cash", "Transfer", "POS", "HMO"].map((p) => `<button class="${S.pay == p ? "p" : ""}" data-pay="${p}">${p}</button>`).join("")}</div></div>
${S.pay == "Cash" ? `<div class="row">${[t, 5000, 10000, 20000].map((v) => `<button data-tend="${v}">${v == t ? "Exact" : fm(v)}</button>`).join("")}</div><small>Tendered ${fm(S.tend)} \u00b7 Change <b class="${ch ? "ok" : ""}">${fm(ch)}</b></small>` : ""}
<button class="p" data-a="pay" ${canPay() ? "" : "disabled"} style="width:100%;margin-top:10px;padding:14px;font-size:15px">Complete sale ${S.cart.length ? fm(t) : ""}</button><small>${esc(S.msg)}</small></div></div></div>`;
  }

  function gridH(L) {
    return (
      L.map(
        (m) =>
          `<button class="pc" data-add="${m.id}" ${m.st < 1 ? "disabled" : ""} style="--cc:${m.c}">${m.rx ? '<span class="rxb">Rx</span>' : ""}<span class="pill">${ic("pill")}</span><b>${m.n}</b><small>${m.g}</small><div class="bar" title="Stock ${m.st}"><i style="width:${Math.min(100, (m.st / m.use / 30) * 100)}%;background:${m.st / m.use < 5 ? "var(--cr)" : "var(--ok)"}"></i></div><span class="pr">${pm(m) ? `<s>${fm(m.p)}</s> ${fm(m.p * (1 - pm(m) / 100))} <span class="c wn">-${pm(m)}%</span>` : fm(m.p)}</span></button>`,
      ).join("") || (P.length
        ? '<p class="mu">Nothing matches. Try a code or a different category.</p>'
        : `<div class="empty-catalog"><p class="mu">No products in the catalogue yet.</p><button data-a="inventory-open">Add your first product</button></div>`)
    );
  }

  return {
    sg: sg,
    sgH: sgH,
    cdH: cdH,
    plr: plr,
    row2: row2,
    sales2: sales2,
    heldSalesDialog,
    sales: sales,
    gridH: gridH
  };
}
