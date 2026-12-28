export function createPrescriptionViews(context) {
  const { IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, hd, mkr } = context;

  function rx() {
    return `<div class="box"><h2>Prescription queue</h2><table><thead><tr><th>Rx</th><th>Patient</th><th>Medicine</th><th>Doctor</th><th>Stage</th><th></th></tr></thead><tbody>${RX.map(
      (r, i) => {
        const m = PM[r.sku],
          p = PT[r.pt];
        return `<tr><td>${r.id}</td><td>${esc(p.n)}<small style="display:block">Allergies: ${p.al.join(", ") || "none"}</small></td><td>${m.n} \u00d7${r.q}</td><td>${r.doc}</td><td><span class="c ${r.st == 3 ? "ok" : r.st == 2 ? "wn" : ""}">${RXF[r.st]}</span></td><td>${r.st < 3 ? `<button class="p" data-rxa="${i}">Mark ${RXF[r.st + 1]}</button>` : ""} ${r.st >= 1 && r.st < 3 ? `<button data-rxs="${i}">Take to till</button>` : ""}</td></tr>`;
      },
    ).join("") || '<tr><td colspan="6" class="mu">No prescriptions have been entered yet.</td></tr>'}</tbody></table></div>`;
  }

  return {
    rx: rx
  };
}
