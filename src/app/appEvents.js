export function bindAppEvents(context) {
  const eventController = new AbortController();
  const { signal } = eventController;
  const { S, P, PM, CL, UP, INTX, KIND, T, PT, RX, RXF, SALES, PO, NAV, TOP, PROMO, PF, STF, MOV, TLG, msum, ini2, PHD, SECS, PG, ALLP, RL, mkr, role, can, sees, cu, tv, pm, ep, lsub, sub, tot, alerts, blocked, canPay, add, views, draw, fit, chgd, sgd, recordActivity, recordStockMovement } = context;
  const copySale = (sale) =>
    sale
      ? {
          ...sale,
          cart: sale.cart.map((line) => ({ ...line })),
        }
      : null;
  const saveCashierSession = (user) => {
    S.cashierSessions[user] = {
      cart: S.cart.map((line) => ({ ...line })),
      patientId: S.pat,
      payment: S.pay,
      tendered: S.tend,
      discount: S.disc,
      override: S.ov,
      suspendedSale: copySale(S.suspendedSale),
    };
  };
  const restoreCashierSession = (user) => {
    const session = S.cashierSessions[user];
    S.cart = session?.cart.map((line) => ({ ...line })) || [];
    S.pat = session?.patientId ?? null;
    S.pay = session?.payment || "Cash";
    S.tend = session?.tendered || 0;
    S.disc = session?.discount || 0;
    S.ov = session?.override || false;
    S.suspendedSale = copySale(session?.suspendedSale);
    S.msg = "";
  };
  window.addEventListener("resize", fit, { signal });

  document.addEventListener("input", (e) => {
    const id = e.target.id;
    if (id === "q") {
      S.sgo = true;
      S.sx = 0;
      sgd();
    }
    if (id === "product-search") {
      S.inventoryQuery = e.target.value;
      draw();
    }
    const storeFields = {
      "store-name": "name",
      "store-license": "license",
      "store-phone": "phone",
      "store-email": "email",
      "store-address": "address",
    };
    if (storeFields[id]) {
      S.storeDraft = { ...(S.storeDraft || S.storeProfile), [storeFields[id]]: e.target.value };
    }
    const branchFields = {
      "branch-name": "name",
      "branch-location": "location",
      "branch-code": "code",
    };
    if (branchFields[id]) {
      S.branchDraft = { ...(S.branchDraft || { name: "", location: "", code: "" }), [branchFields[id]]: e.target.value };
    }
    if (id === "q3") {
      S.q = e.target.value;
      const grid = document.getElementById("grid");
      if (grid) {
        grid.innerHTML = views.gridH(
          P.filter(
            (product) =>
              (S.cat === "All" || product.cat === S.cat) &&
              (product.n + product.g + product.id).toLowerCase().includes(S.q.toLowerCase())
          )
        );
      }
    }
    if (id === "pl") {
      S.pq = e.target.value;
      document.getElementById("plr").innerHTML = views.plr();
    }
    if (id === "ps") {
      S.psq = e.target.value;
      const query = S.psq.toLowerCase();
      document.getElementById("pls").innerHTML = views.plH(
        PT.map((patient, index) => [patient, index]).filter(([patient]) =>
          (patient.n + patient.id + patient.email + patient.ph).toLowerCase().includes(query)
        )
      );
    }
    if (id === "tn") {
      S.tend = +e.target.value;
      chgd();
      document.getElementById("cb").disabled = !canPay();
    }
  }, { signal });
  document.addEventListener("focusin", (e) => {
    if (e.target.id === "q" && S.q.trim() && !S.sgo) {
      S.sgo = true;
      sgd();
    }
  }, { signal });
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("veil")) {
      S.um = false;
      S.cdo = false;
      S.sgo = false;
      S.menu = false;
      S.mm = false;
      S.pk = false;
      S.pm = false;
      S.heldOpen = false;
      S.helpOpen = false;
      S.heldSettingsOpen = false;
      S.out = false;
      if (S.rec) {
        S.rec = null;
        S.fq = 1;
      }
      draw();
      e.stopImmediatePropagation();
      return;
    }
    let changed = false;
    if (S.um && !e.target.closest(".who")) {
      S.um = false;
      changed = true;
    }
    if (S.cdo && !e.target.closest(".category-picker")) {
      S.cdo = false;
      changed = true;
    }
    if (S.sgo && !e.target.closest("#q,#sg")) {
      S.sgo = false;
      changed = true;
    }
    if (changed) {
      const hasAction = e.target.closest(
        "[data-pg],[data-a],[data-cat],[data-add],[data-q],[data-sp],[data-pay],[data-disc],[data-tend],[data-dt],[data-cvw],[data-inv-view],[data-invopen],[data-invtab]",
      );
      if (!hasAction) queueMicrotask(draw);
    }
  }, { signal });
  document.addEventListener("change", (e) => {
    if (e.target.id === "cc") {
      TLG(cu()).cash = e.target.value;
    }
    if (e.target.id === "transfer-total") {
      TLG(cu()).transfer = e.target.value;
    }
  }, { signal });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const id = e.target.id;
    if (id === "pos-reference" || id === "hmo-reference") {
      e.preventDefault();
      document.getElementById(id === "pos-reference" ? "pos-amount" : "hmo-amount")?.focus();
    } else if (id === "pos-amount" || id === "hmo-amount") {
      e.preventDefault();
      if (!e.target.value.trim()) {
        document.getElementById(id === "pos-amount" ? "transfer-total" : "cc")?.focus();
      } else {
        document.querySelector(`[data-a="${id === "pos-amount" ? "pos-add" : "hmo-add"}"]`)?.click();
      }
    } else if (id === "transfer-total") {
      e.preventDefault();
      e.target.dispatchEvent(new Event("change", { bubbles: true }));
      document.getElementById("hmo-reference")?.focus();
    } else if (id === "cc" && S.dt === "account") {
      e.preventDefault();
      e.target.dispatchEvent(new Event("change", { bubbles: true }));
      document.querySelector("[data-a='till-close']")?.focus();
    }
  }, { signal });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      S.um = false;
      S.cdo = false;
      S.sgo = false;
      S.menu = false;
      S.mm = false;
      S.pk = false;
      S.pm = false;
      S.heldOpen = false;
      S.heldSettingsOpen = false;
      S.helpOpen = false;
      S.out = false;
      if (e.target.id === "q") {
        S.q = "";
        S.sx = 0;
      }
      if (S.rec) {
        S.rec = null;
        S.fq = 1;
      }
      draw();
      return;
    }
    if (e.target.id !== "q") return;
    const results = views.sg();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      S.sx = (S.sx + (e.key === "ArrowDown" ? 1 : results.length - 1)) % Math.max(1, results.length);
      sgd();
    } else if (e.key === "Enter" && S.q.trim() && !PM[S.q.trim().toUpperCase()]) {
      if (results.length) {
        add(results[S.sx || 0].id);
        S.q = "";
        S.sx = 0;
        S.fq = 1;
        draw();
      } else {
        S.pk = true;
        draw();
      }
    }
  }, { signal });

  document.addEventListener("change", (e) => {
    const i = e.target.dataset && e.target.dataset.ld;
    if (i) {
      const l = S.cart.find((x) => x.id == i);
      l.d = Math.min(100, Math.max(0, +e.target.value || 0));
      delete l.priceSnapshot;
      draw();
    }
  }, { signal });
  document.addEventListener("input", (e) => {
    if (e.target.id == "q") {
      S.q = e.target.value;
      const g = document.getElementById("grid");
      if (g)
        g.innerHTML = views.gridH(
          P.filter(
            (x) =>
              (S.cat == "All" || x.cat == S.cat) &&
              (x.n + x.g + x.id).toLowerCase().includes(S.q.toLowerCase()),
          ),
        );
    }
  }, { signal });
  document.addEventListener("keydown", (e) => {
    if (e.key == "F2") {
      e.preventDefault();
      S.page = "Sales";
      S.fq = 1;
      draw();
    }
    if (e.target.id == "q" && e.key == "Enter") {
      const m = PM[S.q.trim().toUpperCase()];
      if (m && m.st > 0) {
        add(m.id);
        S.q = "";
        S.fq = 1;
        draw();
      }
    }
  }, { signal });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(
      "[data-pg],[data-a],[data-cat],[data-add],[data-q],[data-sp],[data-pay],[data-disc],[data-tend],[data-rcv],[data-po],[data-rpo],[data-rxa],[data-rxs],[data-pid],[data-pt],[data-ho],[data-hadv],[data-cons],[data-ps],[data-pp],[data-pstop],[data-login],[data-pl],[data-dt],[data-rm],[data-sga],[data-rsel],[data-rs],[data-rpm],[data-rt],[data-sr],[data-cvw],[data-hold-id],[data-inv-view],[data-invopen],[data-invtab],[data-setting-tab],[data-pos-remove],[data-hmo-remove]",
    );
    if (!b) return;
    const d = b.dataset,
      p = PT[S.pid];
    if (d.a === "help-close") S.helpOpen = false;
    if (d.a === "help-open") {
      S.helpPage = d.helpPage || S.page;
      S.helpOpen = true;
    }
    if (d.a === "setup-staff") {
      S.page = "Roles & Access";
      S.rt = "staff";
      S.um = false;
    }
    if (d.a === "inventory-open") {
      S.page = "Inventory";
      S.inventoryView = "operations";
      S.selectedProductId = null;
      S.pk = false;
    }
    if (d.pg) {
      S.page = d.pg;
    }
    if (d.settingTab) S.settingsTab = d.settingTab;
    if (d.invView) {
      S.inventoryView = d.invView;
      S.selectedProductId = null;
    }
    if (d.invopen) {
      S.selectedProductId = d.invopen;
      S.inventoryView = "product";
    }
    if (d.invtab) S.productTab = d.invtab;
    if (d.a == "th") {
      const r = document.documentElement;
      r.dataset.theme = r.dataset.theme == "light" ? "dark" : "light";
    }
    if (d.cat) S.cat = d.cat;
    if (d.add) {
      add(d.add);
      S.fq = 1;
    }
    if (d.q) {
      const [i, n] = d.q.split("|"),
        l = S.cart.find((x) => x.id == i);
      l.q += +n;
      if (l.q < 1) S.cart = S.cart.filter((x) => x != l);
    }
    if (d.sp !== undefined) {
      S.pat = +d.sp < 0 ? null : +d.sp;
      S.ov = false;
    }
    if (d.pay) {
      S.pay = d.pay;
    }
    if (d.disc) S.disc = +d.disc;
    if (d.disc === "0") S.disc = 0;
    if (d.tend) S.tend = +d.tend;
    if (d.a == "ov") S.ov = b.checked;
    if (d.a == "clr") {
      S.q = "";
      S.cat = "All";
    }
    if (d.a == "hold") {
      const heldCount = S.heldSales.filter((sale) => sale.cashierId === S.user).length;
      if (S.user == null || !STF[S.user]) {
        S.msg = "Set up a staff account before holding a sale.";
        S.page = "Roles & Access";
        S.rt = "staff";
      } else if (!can("Hold or void sales")) {
        S.msg = "You do not have permission to hold sales.";
      } else if (!S.cart.length) {
        S.msg = "Add items to the sale before holding it.";
      } else if (heldCount >= S.maxHeldSalesPerCashier) {
        S.msg = `Your held-sale limit is ${S.maxHeldSalesPerCashier}. Resume or complete a held sale first.`;
      } else {
        const heldSale = {
          id: `H-${Date.now()}-${S.heldSales.length}`,
          cashierId: S.user,
          cashierName: STF[S.user].n,
          patientId: S.pat,
          patientName: S.pat == null ? "" : PT[S.pat].n,
          cart: S.cart.map((line) => ({
            id: line.id,
            q: line.q,
            discount: line.d || 0,
            price: ep(line),
          })),
          total: tot(),
          discount: S.disc,
          payment: S.pay,
          tendered: S.tend,
          createdAt: new Date().toISOString(),
        };
        S.heldSales.unshift(heldSale);
        TLG(S.user).active = true;
        recordActivity("held sale", `Held sale for ${heldSale.patientName || "walk-in customer"}`, {
          heldSaleId: heldSale.id,
          total: heldSale.total,
        });
        const toRestore = S.suspendedSale;
        S.suspendedSale = null;
        S.cart = [];
        S.pat = null;
        S.pay = "Cash";
        S.tend = 0;
        S.disc = 0;
        if (toRestore) {
          S.cart = toRestore.cart;
          S.pat = toRestore.patientId;
          S.pay = toRestore.payment;
          S.tend = toRestore.tendered;
          S.disc = toRestore.discount;
          S.msg = "Your previous sale is back in checkout.";
        } else {
          S.msg = "Sale held. You can continue with another customer.";
        }
      }
    }
    if (d.a == "held-open") S.heldOpen = true;
    if (d.a == "held-close") S.heldOpen = false;
    if (d.a == "held-resume") {
      const holdIndex = S.heldSales.findIndex(
        (sale) => sale.id === d.holdId && sale.cashierId === S.user,
      );
      if (holdIndex < 0) {
        S.msg = "That held sale is no longer available.";
      } else if (S.suspendedSale) {
        S.msg = "Finish or hold the sale in checkout before resuming another held sale.";
      } else {
        const [heldSale] = S.heldSales.splice(holdIndex, 1);
        if (S.cart.length) {
          S.suspendedSale = {
            cart: S.cart.map((line) => ({ ...line })),
            patientId: S.pat,
            payment: S.pay,
            tendered: S.tend,
            discount: S.disc,
          };
        }
        S.cart = heldSale.cart.map((line) => ({
          id: line.id,
          q: line.q,
          d: line.discount,
          priceSnapshot: line.price,
        }));
        S.pat = heldSale.patientId;
        S.pay = heldSale.payment;
        S.tend = heldSale.tendered;
        S.disc = heldSale.discount;
        S.heldOpen = false;
        S.msg = "Held sale resumed.";
        recordActivity("sale resumed", `Resumed held sale for ${heldSale.patientName || "walk-in customer"}`, {
          heldSaleId: heldSale.id,
          total: heldSale.total,
        });
      }
    }
    if (d.a == "held-limit-save") {
      const nextLimit = Number(document.getElementById("held-limit")?.value);
      if (role().n !== "CEO") {
        S.roleMsg = "Only the CEO can change the held-sale limit.";
      } else if (!Number.isSafeInteger(nextLimit) || nextLimit < 1) {
        S.roleMsg = "Enter a whole-number limit of at least 1.";
      } else {
        S.maxHeldSalesPerCashier = nextLimit;
        S.roleMsg = `Each cashier can now hold up to ${nextLimit} ${nextLimit === 1 ? "sale" : "sales"}.`;
        recordActivity("settings", `Changed the held-sale limit to ${nextLimit} per cashier`, {
          heldSaleLimit: nextLimit,
        });
      }
    }
    if (d.a == "pay" && canPay() && !STF[S.user]) {
      S.msg = "Set up a staff account before recording a sale.";
      S.page = "Roles & Access";
      S.rt = "staff";
    }
    if (d.a == "pay" && canPay() && STF[S.user]) {
      const l = S.cart.map((x) => [x.id, x.q, ep(x)]);
      const saleTotal = tot();
      const saleId = "S-" + (1001 + SALES.length);
      l.forEach(([i, q]) => {
        PM[i].st -= q;
        recordStockMovement(PM[i], "Sale", -q, saleId);
      });
      S.rec = {
        id: saleId,
        t: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        l,
        tot: saleTotal,
        sv: lsub() - saleTotal,
        pay: S.pay,
        by: S.user,
        pt: S.pat,
      };
      SALES.push(S.rec);
      if (S.pat != null) PT[S.pat].buys.unshift(S.rec);
      TLG(S.user).active = true;
      if (TLG(S.user).done) {
        TLG(S.user).done = false;
        TLG(S.user).reconciledAt = null;
        TLG(S.user).variance = null;
        recordActivity("account reopen", `Reopened ${STF[S.user].n}'s account after a new sale`);
      }
      recordActivity("sale", `Completed ${saleId} for ${fm(saleTotal)}`, {
        saleId,
        total: saleTotal,
        payment: S.pay,
      });
      const toRestore = S.suspendedSale;
      S.suspendedSale = null;
      S.cart = [];
      S.pat = null;
      S.tend = 0;
      S.disc = 0;
      S.ov = false;
      if (toRestore) {
        S.cart = toRestore.cart;
        S.pat = toRestore.patientId;
        S.pay = toRestore.payment;
        S.tend = toRestore.tendered;
        S.disc = toRestore.discount;
        S.msg = "Your previous sale is back in checkout.";
      }
    }
    if (d.cat) S.cdo = false;
    if (d.a == "cdo") S.cdo = !S.cdo;
    if (d.a == "pk") S.pk = true;
    if (d.a == "xk" && (e.target == b || b.tagName == "BUTTON")) S.pk = false;
    if (d.a == "um") S.um = !S.um;
    if (d.a == "held-settings-open") S.heldSettingsOpen = true;
    if (d.a == "held-settings-close") S.heldSettingsOpen = false;
    if (d.a == "store-settings-save" && can("Manage store settings")) {
      const profile = S.storeDraft || S.storeProfile;
      if (!profile.name.trim()) {
        S.settingsMsg = "Enter a trading name before saving.";
      } else {
        S.storeProfile = { ...profile, name: profile.name.trim() };
        S.storeDraft = null;
        S.settingsMsg = "Store profile saved for this session. Persistence will be added with the service.";
      }
    }
    if (d.a == "branch-add" && can("Manage branches")) {
      const draft = S.branchDraft || { name: "", location: "", code: "" };
      const name = draft.name.trim();
      const location = draft.location.trim();
      if (!name || !location) {
        S.branchMsg = "Enter a branch name and city or area.";
      } else {
        const code = (draft.code.trim() || name.replace(/[^a-z0-9]/gi, "").slice(0, 8)).toUpperCase();
        S.branches.push({
          id: `BR-${String(S.branches.length + 1).padStart(3, "0")}`,
          code,
          name,
          location,
          status: S.branches.length ? "Active" : "Primary location",
        });
        S.branchDraft = { name: "", location: "", code: "" };
        S.branchMsg = `${name} added for this session.`;
      }
    }
    if (d.a == "role" && sees("Roles & Access")) {
      S.rr = Math.max(0, RL.findIndex((item) => item.n === STF[S.user]?.r));
      S.rt = "roles";
      S.page = "Roles & Access";
      S.um = false;
    }
    if (d.a == "lo") {
      S.out = true;
      S.um = false;
    }
    if (d.login !== undefined) {
      const nextUser = +d.login;
      if (nextUser !== S.user) {
        saveCashierSession(S.user);
        S.user = nextUser;
        restoreCashierSession(S.user);
      }
      S.cv = null;
      S.dt = "my";
      S.out = false;
      if (STF[S.user].r === "Cashier") TLG(S.user).active = true;
      recordActivity("session", `${STF[S.user].n} started a work session`);
    }
    if (d.a == "es") {
      S.um = false;
      S.page = "Day close";
      S.dt = "my";
    }
    if (d.pl !== undefined) {
      S.pat = +d.pl;
      S.pq = "";
      S.ov = false;
    }
    if (d.a == "npq") {
      const n = S.pq.trim();
      PT.push({
        n,
        age: "\u2014",
        ph: "\u2014",
        blood: "\u2014",
        al: [],
        co: [],
        med: [],
        em: "\u2014",
        cons: {
          "Share my health history with the pharmacist": 0,
          "Text me when a refill is due": 0,
          "Send offers and health tips": 0,
          "Allow family to collect for me": 0,
        },
        h: [],
        id: "PT-" + (1001 + PT.length),
        email: "\u2014",
        buys: [],
      });
      S.pat = PT.length - 1;
      S.pq = "";
    }
    if (d.a == "pback") S.pid = null;
    if (d.dt) S.dt = d.dt;
    if (d.a == "npadd") {
      const n = np_n.value.trim();
      if (n) {
        PT.push({
          n,
          age: np_a.value.trim() || "\u2014",
          ph: np_p.value.trim() || "\u2014",
          blood: "\u2014",
          al: [],
          co: [],
          med: [],
          em: "\u2014",
          cons: {
            "Share my health history with the pharmacist": 0,
            "Text me when a refill is due": 0,
            "Send offers and health tips": 0,
            "Allow family to collect for me": 0,
          },
          h: [],
          id: "PT-" + (1001 + PT.length),
          email: np_e.value.trim() || "\u2014",
          buys: [],
        });
        S.pid = PT.length - 1;
        S.pt = "Profile";
      }
    }
    if (d.a == "dapp") {
      const v = Math.min(90, +ppct.value),
        sc = PF.scope;
      if (v > 0) {
        if (sc == "sale") S.disc = v;
        else if (sc == "item") {
          const dl = document.getElementById("dl"),
            l = dl && S.cart.find((x) => x.id == dl.value);
          if (l) l.d = v;
        } else {
          const t = document.getElementById("ptg"),
            tg = t ? t.value : "",
            e2 = new Date();
          if (PF.per == "today") e2.setHours(23, 59, 59, 999);
          else if (PF.per == "week") e2.setDate(e2.getDate() + 7);
          PROMO.push({
            scope: sc == "prod" ? "item" : sc,
            target: tg,
            pct: v,
            exp: PF.per == "always" ? Infinity : e2.getTime(),
            label: sc == "all" ? "on the whole store" : sc == "cat" ? "on " + tg : "on " + PM[tg].n,
            per:
              PF.per == "today" ? "Today only" : PF.per == "week" ? "For 7 days" : "Until stopped",
          });
        }
        S.pm = false;
      }
    }
    if (d.a == "pos-add") {
      const till = TLG(cu());
      const value = Number(document.getElementById("pos-amount")?.value);
      const reference = document.getElementById("pos-reference")?.value.trim() || "";
      if (till.done) S.tillMsg = "This account has already been attended.";
      else if (value > 0 && Number.isFinite(value)) {
        till.pos.push({ amount: value, reference });
        S.tillMsg = "";
      } else S.tillMsg = "Enter a valid POS slip amount greater than 0.";
    }
    if (d.posRemove !== undefined) {
      const till = TLG(cu());
      if (!till.done && (cu() === S.user || can("Close cashier accounts"))) {
        till.pos.splice(Number(d.posRemove), 1);
        S.tillMsg = "";
      }
    }
    if (d.a == "hmo-add") {
      const till = TLG(cu());
      const value = Number(document.getElementById("hmo-amount")?.value);
      const reference = document.getElementById("hmo-reference")?.value.trim() || "";
      if (till.done) S.tillMsg = "This account has already been attended.";
      else if (value > 0 && Number.isFinite(value)) {
        till.hmo.push({ amount: value, reference });
        S.tillMsg = "";
      } else S.tillMsg = "Enter a valid HMO claim amount greater than 0.";
    }
    if (d.hmoRemove !== undefined) {
      const till = TLG(cu());
      if (!till.done && (cu() === S.user || can("Close cashier accounts"))) {
        till.hmo.splice(Number(d.hmoRemove), 1);
        S.tillMsg = "";
      }
    }
    if (d.a == "till-close") {
      const user = cu();
      const till = TLG(user);
      const authorized = user === S.user || can("Close cashier accounts");
      const amounts = [
        Number(till.cash),
        Number(till.transfer || 0),
        ...till.pos.map((entry) => Number(entry.amount)),
        ...till.hmo.map((entry) => Number(entry.amount)),
      ];
      if (!authorized) S.tillMsg = "You do not have permission to close this account.";
      else if (till.done) S.tillMsg = "This cashier account is already attended.";
      else if (till.cash === "" || !Number.isFinite(Number(till.cash)) || Number(till.cash) < 0) {
        S.tillMsg = "Enter the cash counted, including 0 if no cash was collected.";
      } else if (amounts.some((value) => !Number.isFinite(value) || value < 0)) {
        S.tillMsg = "Check the entered cash, POS, transfer and HMO amounts.";
      } else {
        till.done = true;
        till.reconciledAt = new Date().toISOString();
        till.variance = Object.fromEntries(
          ["Cash", "POS", "Transfer", "HMO"].map((method) => {
            const expected = SALES
              .filter((sale) => sale.by === user && sale.pay === method)
              .reduce((sum, sale) => sum + sale.tot, 0);
            const counted = method === "Cash"
              ? Number(till.cash)
              : method === "POS"
                ? till.pos.reduce((sum, entry) => sum + Number(entry.amount), 0)
                : method === "Transfer"
                  ? Number(till.transfer) || 0
                  : till.hmo.reduce((sum, entry) => sum + Number(entry.amount), 0);
            return [method, counted - expected];
          }),
        );
        const netVariance = Object.values(till.variance).reduce((sum, value) => sum + value, 0);
        S.tillMsg = "Account attended. Review any tender variance with the cashier.";
        recordActivity("account close", `Attended ${STF[user].n}'s account · variance ${fm(netVariance)}`, {
          cashierId: user,
          variance: till.variance,
        });
      }
    }
    if (d.a == "cday" && can("Close the day")) {
      const active = STF.map((_, index) => index).filter(
        (index) => TLG(index).active || SALES.some((sale) => sale.by === index),
      );
      if (active.every((index) => TLG(index).done)) {
        S.dc = true;
        recordActivity("day close", "Closed the trading day", { cashierCount: active.length });
      } else {
        S.tillMsg = "Attend every active cashier account before closing the day.";
      }
    }
    if (d.a == "wo") {
      const q = +w_q.value,
        m = PM[w_p.value];
      if (Number.isSafeInteger(q) && q > 0 && q <= m.st) {
        m.st -= q;
        recordStockMovement(m, "Write-off", -q, w_r.value);
        recordActivity("inventory", `Wrote off ${q} of ${m.n} (${w_r.value})`, {
          productId: m.id,
          quantity: -q,
        });
      }
    }
    if (d.rsel !== undefined) S.rr = +d.rsel;
    if (d.rt) S.rt = d.rt;
    if (d.a == "cback") {
      S.cv = null;
      S.dt = S.page === "Day close" ? "all" : "my";
      S.tillMsg = "";
    }
    if (d.cvw !== undefined) {
      S.cv = +d.cvw;
      S.dt = "my";
    }
    if (d.pg) S.cv = null;
    if (d.rs && can("Manage roles") && !d.rs.startsWith("Live activity|")) {
      const [s, k] = d.rs.split("|"),
        r = RL[S.rr],
        a = k == "see" ? r.see : r.man;
      if (a.has(s)) {
        a.delete(s);
        if (k == "see") r.man.delete(s);
      } else {
        a.add(s);
        if (k == "man") r.see.add(s);
      }
    }
    if (d.rpm && can("Manage roles")) {
      const r = RL[S.rr];
      r.pm.has(d.rpm) ? r.pm.delete(d.rpm) : r.pm.add(d.rpm);
    }
    if (d.a == "rnew" && can("Manage roles")) {
      const n = nr_n.value.trim();
      if (n && !RL.some((r) => r.n == n)) {
        const c = RL.find((r) => r.n == "Cashier");
        RL.push(mkr(n, [...c.see], [...c.man], [...c.pm]));
        S.rr = RL.length - 1;
      }
    }
    if (d.a == "rdel" && can("Manage roles")) {
      const r = RL[S.rr];
      if (r.n != "CEO" && !STF.some((s) => s.r == r.n)) {
        RL.splice(S.rr, 1);
        S.rr = 0;
      }
    }
    if (d.sr && can("Manage staff")) {
      const [i, n] = d.sr.split("|");
      STF[+i].r = n;
    }
    if (d.a == "sadd2" && can("Manage staff")) {
      const n = document.getElementById("ns_n")?.value.trim() || "";
      if (n) {
        const isFirstStaff = STF.length === 0;
        STF.push({ n, r: isFirstStaff ? "CEO" : "Cashier", i: ini2(n) });
        if (isFirstStaff) {
          S.user = 0;
          S.rr = 0;
          TLG(0).active = true;
          recordActivity("setup", "Created the first owner profile");
        }
      }
    }
    if (d.a == "mm") S.mm = true;
    if (d.a == "xmm" && (e.target == b || b.tagName == "BUTTON")) S.mm = false;
    if (d.pay) S.mm = false;
    if (d.sga) {
      add(d.sga);
      S.q = "";
      S.sx = 0;
      S.sgo = false;
      S.fq = 1;
    }
    if (d.a == "more") S.menu = true;
    if (d.a == "xm" && (e.target == b || b.tagName == "BUTTON")) S.menu = false;
    if (d.pg) S.menu = false;
    if (d.a == "pm") S.pm = true;
    if (d.a == "xp" && (e.target == b || b.tagName == "BUTTON")) S.pm = false;
    if (d.ps) PF.scope = d.ps;
    if (d.pp) PF.per = d.pp;
    if (d.pstop !== undefined) PROMO.splice(+d.pstop, 1);
    if (d.a == "od") {
      const v = +od.value;
      if (v > 0) S.disc = Math.min(100, v);
    }
    if (d.a == "padd") {
      const v = Math.min(90, +ppct.value);
      if (v > 0) {
        const t = document.getElementById("ptg"),
          tg = t ? t.value : "",
          e2 = new Date();
        if (PF.per == "today") e2.setHours(23, 59, 59, 999);
        else if (PF.per == "week") e2.setDate(e2.getDate() + 7);
        PROMO.push({
          scope: PF.scope,
          target: tg,
          pct: v,
          exp: PF.per == "always" ? Infinity : e2.getTime(),
          label:
            PF.scope == "all"
              ? "on the whole store"
              : PF.scope == "cat"
                ? "on " + tg
                : "on " + PM[tg].n,
          per: PF.per == "today" ? "Today only" : PF.per == "week" ? "For 7 days" : "Until stopped",
        });
      }
    }
    if (d.a == "cnt") {
      const v = document.getElementById("cc").value;
      S.cnt = v === "" ? null : +v;
    }
    if (d.a == "addp") {
      const id = a_id.value.trim().toUpperCase();
      if (!id || !a_n.value.trim() || !(+a_p.value > 0))
        S.imsg = "Enter a code, a name and a price.";
      else if (PM[id]) S.imsg = "That code is already used.";
      else {
        const o = {
          id,
          n: a_n.value.trim(),
          g: a_g.value.trim() || "Pack",
          cat: a_c.value.trim() || "General",
          p: +a_p.value,
          cost: +a_k.value || 0,
          st: +a_s.value || 0,
          rx: a_r.checked ? 1 : 0,
          c: "#5eead4",
          use: +a_u.value || 1,
          exp: a_e.value || "2028-01",
          sup: a_v.value.trim() || "Unassigned",
          createdAt: new Date().toISOString(),
        };
        P.push(o);
        PM[id] = o;
        recordStockMovement(o, "Initial stock", o.st, "Product created");
        recordActivity("inventory", `Added product ${o.n} with ${o.st} opening units`, {
          productId: o.id,
          quantity: o.st,
        });
        S.imsg = "Added " + o.n + ".";
      }
    }
    if (d.a == "rcvq") {
      const q = +r_q.value;
      if (Number.isSafeInteger(q) && q > 0) {
        const m = PM[r_p.value];
        m.st += q;
        if (r_e.value && r_e.value < m.exp) m.exp = r_e.value;
        S.imsg = "Received " + q + " of " + m.n + ".";
        recordStockMovement(m, "Stock receipt", q, "Manual receipt");
        recordActivity("inventory", `Received ${q} of ${m.n}`, { productId: m.id, quantity: q });
      } else S.imsg = "Enter a quantity.";
    }
    if (d.a == "x") {
      if (e.target == b || b.tagName == "BUTTON") {
        S.rec = null;
        S.fq = 1;
      } else return;
    }
    if (d.po) {
      const l = P.filter((m) => m.sup == d.po && Math.ceil(m.use * 30 - m.st) > 0).map((m) => [
        m.id,
        Math.ceil(m.use * 30 - m.st),
      ]);
      PO.unshift({ s: d.po, l, v: l.reduce((a, [i, q]) => a + q * PM[i].cost, 0), r: 0 });
      recordActivity("purchase order", `Created a suggested order for ${d.po}`, {
        supplier: d.po,
        lineCount: l.length,
      });
    }
    if (d.rpo !== undefined) {
      const o = PO[d.rpo];
      o.r = 1;
      o.l.forEach(([i, q]) => {
        PM[i].st += q;
        recordStockMovement(PM[i], "Purchase receipt", q, `Supplier order · ${o.s}`);
      });
      recordActivity("purchase receipt", `Received a supplier order from ${o.s}`, {
        supplier: o.s,
        lineCount: o.l.length,
      });
    }
    if (d.rxa !== undefined) RX[d.rxa].st++;
    if (d.rxs !== undefined) {
      const r = RX[d.rxs];
      S.cart = [{ id: r.sku, q: r.q }];
      S.pat = r.pt;
      S.page = "Sales";
    }
    if (d.pid !== undefined) {
      S.pid = +d.pid;
      S.open = new Set();
    }
    if (d.pt) S.pt = d.pt;
    if (d.ho) {
      S.open.has(d.ho) ? S.open.delete(d.ho) : S.open.add(d.ho);
    }
    if (d.hadv) {
      const r = p.h.find((x) => x.id == d.hadv),
        f = KIND[r.k].f;
      r.s.push([f[r.s.length], new Date().toISOString()]);
      r.res = f[r.s.length - 1];
    }
    if (d.cons) p.cons[d.cons] = p.cons[d.cons] ? 0 : 1;
    if (d.a == "aal") {
      const v = nal.value.trim();
      if (v) p.al.push(v);
    }
    if (d.a == "aev") {
      const v = ne.value.trim();
      if (v) {
        const id = "n" + Date.now();
        p.h.push({
          id,
          k: "event",
          t: v,
          res: "Reported",
          s: [["Reported", new Date().toISOString()]],
        });
        S.open.add(id);
      }
    }
    if (d.a == "sell") {
      S.pat = S.pid;
      S.page = "Sales";
    }
    draw();
  }, { signal });

  return () => eventController.abort();
}
