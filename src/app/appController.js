import { createElement, Fragment } from "react";
import { createAppViews } from "../sections/appViews.js";
import { createAppState } from "./appState.js";
import { createAppEventHandlers } from "./appEvents.js";
import { createSaleRules } from "./saleRules.js";
import { formatMoney as fm } from "../utils/format.js";

export function mountApp(onRender, rootRef) {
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
  function sgd() {
    draw();
  }
  function fit() {
    const n = rootRef.current?.querySelector("nav");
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
  views = createAppViews({ fm, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, mkr, recordActivity, recordStockMovement });
  function draw() {
    if (!sees(S.page)) S.page = "Sales";
    const focusedElementId = rootRef.current?.ownerDocument.activeElement?.id || "";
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
    const overlay = createElement(
      Fragment,
      null,
      S.out && views.loginH(),
      S.mm && views.modeH(),
      S.pk && views.pickH(),
      S.menu && views.menuH(),
      S.pm && views.promoH(),
      S.heldOpen && views.heldSalesDialog(),
      S.heldSettingsOpen && views.heldSettingsH(),
      S.helpOpen && views.helpH(),
      S.rec && views.receiptH(S.rec),
    );
    onRender({
      header: views.head(),
      page: createElement(Fragment, null, views.ph(), activePage()),
      overlay,
      activeSection: S.page,
      inventoryView: S.inventoryView,
      focusId,
      events,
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
  const events = createAppEventHandlers({ S, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, NAV, TOP, PROMO, PF, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, mkr, role, can, sees, cu, tv, pm, ep, lsub, sub, tot, alerts, blocked, canPay, add, views, draw, fit, sgd, rootRef, recordActivity, recordStockMovement });

  window.addEventListener("resize", fit);
  draw();
  return () => {
    window.cancelAnimationFrame(fitFrame);
    window.removeEventListener("resize", fit);
  };
}
