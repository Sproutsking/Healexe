import { createAppViews } from "../sections/appViews.js";
import { createAppState } from "./appState.js";
import { bindAppEvents } from "./appEvents.js";
import { createSaleRules } from "./saleRules.js";
import { iconPaths as IC, renderIcon as ic } from "../components/iconMarkup.js";
import { escapeHtml as esc, formatMoney as fm } from "../utils/format.js";

export function mountApp(onRender) {
  let views;
  let fitFrame = 0;
  const appState = createAppState();
  const { P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO } = appState;
  const {
    S,
    NAV,
    TOP,
    PROMO,
    PF,
    STF,
    MOV,
    TLG,
    msum,
    ini2,
    PHD,
    SECS,
    PG,
    ALLP,
    RL,
    makeRole: mkr,
    role,
    can,
    sees,
    cu,
    tv,
    recordActivity,
  } = appState;
  const recordStockMovement = (product, type, quantity, reference) => {
    MOV.unshift({
      id: `STK-${Date.now()}-${MOV.length}`,
      productId: product.id,
      type,
      quantity,
      balance: product.st,
      reference,
      timestamp: new Date().toISOString(),
    });
  };
  const hl = (s, q) => {
    const i = s.toLowerCase().indexOf(q);
    return i < 0
      ? esc(s)
      : esc(s.slice(0, i)) +
          "<mark>" +
          esc(s.slice(i, i + q.length)) +
          "</mark>" +
          esc(s.slice(i + q.length));
  };
  function sgd() {
    draw();
  }
  function chgd() {
    const d = S.tend - tot(),
      b = document.getElementById("chg"),
      l = document.getElementById("chgl"),
      x = document.getElementById("chgbox");
    if (!b) return;
    b.textContent = fm(Math.abs(d));
    l.textContent = S.tend > 0 && d < 0 ? "Still to pay" : "Change";
    x.className = "chg " + (S.tend <= 0 ? "" : d >= 0 ? "ok" : "due");
  }
  function fit() {
    const n = document.querySelector("nav");
    if (!n) return;
    const bs = [...n.querySelectorAll("button[data-pg]")],
      mo = n.querySelector("[data-a=more]");
    bs.forEach((b) => (b.hidden = false));
    let i = bs.length;
    while (i > 0 && mo.getBoundingClientRect().right > n.getBoundingClientRect().right + 0.5)
      bs[--i].hidden = true;
  }
  const {
    promotionPercent: pm,
    effectivePrice: ep,
    lineSubtotal: lsub,
    subtotal: sub,
    total: tot,
    alerts,
    blocked,
    canPay,
    addToCart: add,
  } = createSaleRules({ S, PM, CL, INTX, PT, PROMO });
  const days = (m) => m.st / m.use;
  const dt = (i) =>
    new Date(i).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  views = createAppViews({ IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, mkr, recordActivity, recordStockMovement });
  function draw() {
    if (!sees(S.page)) S.page = "Sales";
    const focusedElementId = document.activeElement?.id || "";
    const focusId = S.focusAfterRender || focusedElementId || (S.fq ? "q" : "");
    const activePage = {
      Sales: views.sales2,
      Prescriptions: views.rx,
      Inventory: views.inv2,
      Purchasing: views.buy,
      Patients: views.pats2,
      "Day close": views.dayc2,
      Cashiers: views.cashiers,
      "Roles & Access": views.roles,
      "Live activity": views.liveActivity,
      Settings: views.settings,
    }[S.page];
    const overlay =
      (S.out ? views.loginH() : "") +
      (S.mm ? views.modeH() : "") +
      (S.pk ? views.pickH() : "") +
      (S.menu ? views.menuH() : "") +
      (S.pm ? views.promoH() : "") +
      (S.heldOpen ? views.heldSalesDialog() : "") +
      (S.heldSettingsOpen ? views.heldSettingsH() : "") +
      (S.helpOpen ? views.helpH() : "") +
      (S.rec
        ? `<div class="veil" data-a="x"><div class="paper"><b>HEALEXER</b><br>${S.rec.id} \u00b7 ${S.rec.t}<hr>${S.rec.l.map(([i, q, u]) => `<div><span>${PM[i].n.slice(0, 20)} \u00d7${q}</span><span>${fm((u || PM[i].p) * q)}</span></div>`).join("")}<hr><div><b>TOTAL</b><b>${fm(S.rec.tot)}</b></div><div><span>Paid by</span><span>${S.rec.pay}</span></div><hr><small style="color:#555">Counselling given by the pharmacist. Keep out of reach of children.</small><p><button class="p" data-a="x" style="width:100%">New sale</button></p></div></div>`
        : "");
    onRender({
      header: views.head(),
      page: views.ph() + activePage(),
      overlay,
      activeSection: S.page,
      inventoryView: S.inventoryView,
      focusId,
      prescriptionData: {
        prescriptions: RX,
        patients: PT,
        products: PM,
        stages: RXF,
      },
    });
    window.cancelAnimationFrame(fitFrame);
    fitFrame = window.requestAnimationFrame(fit);
    S.fq = 0;
    S.focusAfterRender = "";
  }
  const cleanupEvents = bindAppEvents({ S, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, NAV, TOP, PROMO, PF, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, mkr, role, can, sees, cu, tv, pm, ep, lsub, sub, tot, alerts, blocked, canPay, add, views, draw, fit, chgd, sgd, recordActivity, recordStockMovement });


  draw();
  return () => {
    window.cancelAnimationFrame(fitFrame);
    cleanupEvents();
  };
}
