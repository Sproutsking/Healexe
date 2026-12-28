export function createDialogViews(context) {
  const { IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, hd, mkr, cdH, gridH } = context;

  function menuH() {
    const sections = NAV.filter((section) => sees(section[0]));
    return `<div class="veil section-menu-veil"><section class="box br section-menu-dialog" role="dialog" aria-modal="true" aria-labelledby="section-menu-title"><div class="section-menu-header"><div><span class="eyebrow">WORKSPACES</span><h2 id="section-menu-title">Navigate</h2></div><button class="section-menu-close" data-a="xm" aria-label="Close navigation">×</button></div><div class="section-menu-grid">${sections.map(([name, icon]) => `<button class="section-menu-card ${S.page === name ? "current" : ""}" data-pg="${esc(name)}" aria-current="${S.page === name ? "page" : "false"}"><span class="section-menu-icon">${ic(icon)}</span><span class="section-menu-name">${esc(name)}</span></button>`).join("")}</div><div class="section-menu-footer"><button data-a="th">${ic("sun")}<span>Switch theme</span></button></div></section></div>`;
  }

  function promoH() {
    const act = PROMO.filter((p) => p.exp > Date.now()),
      cats = [...new Set(P.map((x) => x.cat))],
      sc = PF.scope,
      pro = ["cat", "prod", "all"].includes(sc);
    return `<div class='veil' data-a='xp'><div class='box br' style='width:min(580px,100%);margin:0;max-height:90vh'><h2>Discounts</h2><small>Choose what the discount applies to.</small><div class='row'>${[
      ["item", "One item"],
      ["sale", "This whole sale"],
      ["cat", "A category"],
      ["prod", "One product"],
      ["all", "Whole store"],
    ]
      .map(([k, l]) => `<button class='${sc == k ? "p" : ""}' data-ps='${k}'>${l}</button>`)
      .join(
        "",
      )}</div><div class='row'>${sc == "item" ? `<select id='dl' aria-label='Item'>${S.cart.map((x) => `<option value='${x.id}'>${PM[x.id].n}</option>`).join("") || '<option value="">Add items first</option>'}</select>` : ""}${sc == "cat" || sc == "prod" ? `<select id='ptg' aria-label='Applies to'>${(sc == "cat" ? cats.map((c) => [c, c]) : P.map((m) => [m.id, m.n])).map(([v, l]) => `<option value='${v}'>${l}</option>`).join("")}</select>` : ""}<input id='ppct' type='number' min='1' max='90' placeholder='% off' aria-label='Percent off' style='width:90px'>${
      pro
        ? [
            ["today", "Today only"],
            ["week", "7 days"],
            ["always", "Until stopped"],
          ]
            .map(
              ([k, l]) => `<button class='${PF.per == k ? "p" : ""}' data-pp='${k}'>${l}</button>`,
            )
            .join("")
        : ""
    }<button class='p' data-a='dapp'>Apply</button></div><small>${sc == "item" ? "Cuts the price of one line in this sale." : sc == "sale" ? "Takes a percentage off the total of this sale." : "Runs automatically at every till for the period you choose."}</small><h2 style='margin-top:12px'>Running now</h2>${act.map((p) => `<div class='setr'><span><b>${p.pct}% off</b> ${esc(p.label)}<small style='display:block'>${p.per}</small></span><button data-pstop='${PROMO.indexOf(p)}'>Stop</button></div>`).join("") || "<small>No store promotions running.</small>"}<div class='row'><button data-a='xp'>Close</button></div></div></div>`;
  }

  function loginH() {
    return `<div class='veil'><div class='box br' style='width:min(420px,100%);margin:0'><h2>Who is working?</h2><small>Your sale and till stay exactly as you left them.</small>${STF.map((s, i) => `<button class='pt2' data-login='${i}'><span class='av'>${s.i}</span><span><b>${s.n}</b><small>${s.r}</small></span></button>`).join("")}</div></div>`;
  }

  function helpH() {
    const title = S.helpPage || S.page;
    const description = PHD[title] ||
      "Review the product record, current stock position, and the linked movement and sales history.";
    return `<div class='veil help-veil'><section class='box help-dialog' role='dialog' aria-modal='true' aria-labelledby='section-help-title'><button class='help-close' data-a='help-close' aria-label='Close section description'>×</button><span class='eyebrow'>SECTION GUIDE</span><h2 id='section-help-title'>${esc(title)}</h2><p>${esc(description)}</p><button class='p' data-a='help-close'>Got it</button></section></div>`;
  }

  function modeH() {
    return `<div class='veil' data-a='xmm'><div class='box br' style='width:min(420px,100%);margin:0'><h2>How is the customer paying?</h2><div class='grid' style='grid-template-columns:1fr 1fr'>${[
      ["Cash", "Notes and coins"],
      ["Transfer", "Bank transfer"],
      ["POS", "Card machine"],
      ["HMO", "Insurance"],
    ]
      .map(
        ([p, d]) =>
          `<button class='pc ${S.pay == p ? "p" : ""}' data-pay='${p}' style='min-height:92px'><b>${p}</b><small>${d}</small></button>`,
      )
      .join("")}</div></div></div>`;
  }

  function pickH() {
    const L = P.filter(
      (x) =>
        (S.cat == "All" || x.cat == S.cat) &&
        (x.n + x.g + x.id).toLowerCase().includes(S.q.toLowerCase()),
    );
    return `<div class='veil' data-a='xk'><div class='box br' style='width:min(980px,100%);margin:0;max-height:92vh;overflow:auto'><div class='row' style='margin-top:0'>${cdH()}<input id='q3' value='${esc(S.q)}' placeholder='Search products' aria-label='Search products' style='flex:1;min-width:140px'><button class='p' data-a='xk'>Done</button></div><small>Tap a product to add it. Tap again for more. Scroll for the rest.</small><div class='grid' id='grid' style='margin-top:8px'>${gridH(L)}</div></div></div>`;
  }

  function ph() {
    return "";
    if (!PHD[S.page] || (S.page == "Patients" && S.pid != null)) return "";
    const n = NAV.find((x) => x[0] == S.page);
    return `<div class='ph'><span class='hexf'>${ic(n[1])}</span><div><h1>${S.page}</h1><small>${PHD[S.page]}</small></div></div>`;
  }
  return {
    menuH: menuH,
    promoH: promoH,
    loginH: loginH,
    helpH: helpH,
    modeH: modeH,
    pickH: pickH,
    ph: ph
  };
}
