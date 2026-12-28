export function createHeaderView(context) {
  const { ic, S, NAV, TOP, sees, STF } = context;

  function head() {
    const activeStaff = STF[S.user];
    const staffLabel = activeStaff?.n || "Store setup";
    return `<span class="hex" title="Pharmacy">${ic("pill")}</span><nav aria-label="Sections">${NAV.filter(
      (x) => TOP.includes(x[0]) && sees(x[0]),
    )
      .map(
        ([n, i]) =>
          `<button data-pg="${n}" data-tip="${n}" aria-label="${n}" ${S.page == n ? 'aria-current="page"' : ""}>${ic(i)}<span>${n}</span></button>`,
      )
      .join(
        "",
      )}<button data-a="more" data-tip="More" aria-label="More sections">${ic("menu")}<span>More</span></button></nav><div class="who"><button class="ub" data-a="um" aria-expanded="${S.um}"><span class="av">${activeStaff?.i || "•"}</span><span class="nm">${staffLabel}</span></button>${S.um ? `<div class="um box"><b>${staffLabel}</b>${activeStaff ? `<small>Active till ${S.user + 1}</small><button class="role-pill" data-a="role" ${sees("Roles & Access") ? "" : "disabled"}>Role: ${activeStaff.r}</button><button data-a="lo">Switch staff</button><button class="p" data-a="es">End session</button>` : `<small>No staff accounts are set up.</small><button class="p" data-a="setup-staff">Set up the first staff account</button>`}</div>` : ""}</div>`;
  }

  return {
    head: head
  };
}
