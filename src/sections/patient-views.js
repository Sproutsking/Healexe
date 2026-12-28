export function createPatientViews(context) {
  const { IC, ic, fm, esc, hl, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, S, NAV, TOP, PROMO, PF, pm, ep, lsub, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, role, can, sees, cu, tv, sub, tot, alerts, blocked, canPay, add, days, dt, hd, mkr } = context;

  function plH(L) {
    return (
      L.map(
        ([p, i]) =>
          `<button class='pt2' data-pid='${i}'><span class='av'>${ini2(p.n)}</span><span><b>${esc(p.n)}</b><small>${p.id} \u00b7 ${esc(p.age)} \u00b7 ${esc(p.ph)} \u00b7 ${esc(p.email)}</small></span><span class='c'>${p.al.length ? "\u26d4 " + esc(p.al.join(", ")) : "No allergies"}</span></button>`,
      ).join("") || `<p class="mu">${PT.length ? "No patient matches." : "No patient records yet."}</p>`
    );
  }

  function pats2() {
    if (S.pid == null) {
      const q = S.psq.toLowerCase();
      return `<div class='box dots br'><h2>Patients</h2><input id='ps' value='${esc(S.psq)}' placeholder='Search by name, ID, phone or email' aria-label='Search patients' style='width:100%'><div class='row'><input id='np_n' placeholder='Full name' aria-label='Full name'><input id='np_a' placeholder='Age and sex, e.g. 34 F' aria-label='Age and sex'><input id='np_p' placeholder='Phone' aria-label='Phone'><input id='np_e' placeholder='Email' aria-label='Email'><button class='p' data-a='npadd'>Add patient</button></div></div><div class='box' id='pls'>${plH(PT.map((p, i) => [p, i]).filter(([p]) => (p.n + p.id + p.email + p.ph).toLowerCase().includes(q)))}</div>`;
    }
    return pat();
  }

  function purch() {
    const p = PT[S.pid];
    return `<div class='box'><h2>Everything ${esc(p.n)} has bought</h2><small>Kept apart from the medical history.</small>${p.buys.map((s) => `<div class='setr'><span><b>${s.id}</b> ${s.t} \u00b7 ${s.pay}<small style='display:block'>${s.l.map(([i, q]) => PM[i].n + " \u00d7" + q).join(", ")}</small></span><b class='mono'>${fm(s.tot)}</b></div>`).join("") || '<p class="mu">No purchases recorded yet.</p>'}</div>`;
  }

  function hcard(r, all, d) {
    const k = KIND[r.k],
      kids = all.filter((x) => x.by == r.id),
      o = S.open.has(r.id);
    return `<div class="hc" style="--c:${k.c};margin-left:${d ? 18 : 0}px"><button class="hh" data-ho="${r.id}" aria-expanded="${o}"><span class="hex2">${ic(k.i)}</span><span><small>${k.n} \u00b7 ${dt(r.s[0][1])}</small><b>${esc(r.t)}</b><em>${esc(r.res)}</em></span></button>${o ? `<ol class="trk">${k.f.map((f, i) => `<li class="${i < r.s.length ? "on" : ""}"><i></i>${f}</li>`).join("")}</ol>${r.s.map((s) => `<p class="nt"><time>${s[0]}, ${dt(s[1])}</time>${s[2] ? esc(s[2]) : ""}</p>`).join("")}${k.f[r.s.length] ? `<button class="p" data-hadv="${r.id}">Mark: ${k.f[r.s.length]}</button>` : ""}` : ""}${r.why ? `<p class="why">${esc(r.why)}</p>` : ""}${kids.map((c) => hcard(c, all, 1)).join("")}</div>`;
  }

  function pat() {
    const p = PT[S.pid],
      tabs = ["Profile", "Health", "Purchases", "Settings"];
    let b = "";
    if (S.pt == "Profile")
      b = `<div class="split"><div class="box br"><h2>${esc(p.n)}</h2><p>${p.age} \u00b7 blood group ${p.blood}<br>${p.ph}<br><small>Emergency contact: ${esc(p.em)}</small></p><h2>Allergies</h2>${p.al.map((a) => `<span class="tag">\u26d4 ${esc(a)}</span>`).join("") || "<small>None recorded</small>"}<div class="row"><input id="nal" placeholder="Add an allergy" aria-label="New allergy"><button class="p" data-a="aal">Add</button></div><small>Allergies set here are checked at the till.</small></div><div class="box"><h2>Conditions</h2>${p.co.map((a) => `<span class="tag ok2">${esc(a)}</span>`).join("") || "<small>None recorded</small>"}<h2 style="margin-top:12px">Current medicines</h2>${p.med.map((a) => `<p style="margin:4px 0">${ic("pill")} ${esc(a)}</p>`).join("") || "<small>None recorded</small>"}<div class="row"><button class="p" data-a="sell">Start a sale for ${esc(p.n.split(" ")[0])}</button></div></div></div>`;
    else if (S.pt == "Health") {
      const keeps = p.h.filter((r) => r.keep),
        roots = p.h.filter((r) => !p.h.some((x) => x.id == r.by));
      b = `${keeps.map((r) => `<div class="keep"><b>Keep in mind: ${esc(r.t)}</b><br>${esc(r.keep)}</div>`).join("")}<div class="row"><input id="ne" placeholder="Record a health event, e.g. Headache for two days" style="flex:1" aria-label="New health event"><button class="p" data-a="aev">Add event</button></div>${roots.map((r) => hcard(r, p.h, 0)).join("") || '<p class="mu">No health history yet. Add the first event above.</p>'}`;
    } else if (S.pt == "Purchases") b = purch();
    else
      b = `<div class="box"><h2>Consent and reminders</h2>${Object.entries(p.cons)
        .map(
          ([k, v]) =>
            `<div class="setr toggle-row"><span>${k}</span><button class="sw ${v ? "on" : ""}" role="switch" aria-checked="${!!v}" aria-label="${k}" data-cons="${k}"></button></div>`,
        )
        .join(
          "",
        )}<small>Health history is only shown to the pharmacist when sharing is on.</small></div>`;
    return `<div class="tabs"><button data-a="pback">\u2190 Patients</button>${tabs.map((t) => `<button class="${S.pt == t ? "p" : ""}" data-pt="${t}">${t}</button>`).join("")}</div>${b}`;
  }

  return {
    plH: plH,
    pats2: pats2,
    purch: purch,
    hcard: hcard,
    pat: pat
  };
}
