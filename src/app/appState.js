export function createAppState() {
  const P = [];
  const PM = {};
  const CL = {};
  const UP = {};
  const INTX = [];
  const KIND = {
    event: { n: "Health event", c: "#fbbf24", i: "pill", f: ["Reported", "Reviewed", "Resolved"] },
    lab: { n: "Lab test", c: "#a78bfa", i: "rep", f: ["Requested", "Processing", "Results ready"] },
    rx: { n: "Prescription", c: "#2dd4bf", i: "rx", f: ["Prescribed", "Accepted", "Dispensed"] },
  };
  const T = (monthDay) => `${new Date().getFullYear()}-${monthDay}`;
  const PT = [];
  const RX = [];
  const RXF = ["Received", "Checked", "Ready", "Collected"];
  const SALES = [];
  const PO = [];
  const S = {
    page: "Sales",
    pt: "Profile",
    pid: null,
    cat: "All",
    q: "",
    cart: [],
    pat: null,
    pay: "Cash",
    tend: 0,
    disc: 0,
    ov: false,
    rx: false,
    rec: null,
    fq: 0,
    open: new Set(),
    heldSales: [],
    heldOpen: false,
    heldSettingsOpen: false,
    suspendedSale: null,
    cashierSessions: {},
    helpOpen: true,
    helpPage: "Sales",
    helpSeen: new Set(["Sales"]),
    maxHeldSalesPerCashier: 2,
    settingsTab: "store",
    storeProfile: {
      name: "",
      license: "",
      phone: "",
      email: "",
      address: "",
    },
    branches: [],
    settingsMsg: "",
    branchMsg: "",
    msg: "",
    roleMsg: "",
    tillMsg: "",
    activities: [],
    liveActivityView: "overview",
    inventoryView: "operations",
    selectedProductId: null,
  };
  const NAV = [
    ["Sales", "sales"],
    ["Prescriptions", "rx"],
    ["Inventory", "inv"],
    ["Purchasing", "buy"],
    ["Patients", "pat"],
    ["Day close", "rep"],
    ["Cashiers", "pat"],
    ["Roles & Access", "key"],
    ["Live activity", "rep"],
    ["Settings", "settings"],
  ];
  const TOP = ["Sales", "Prescriptions", "Inventory", "Patients", "Day close"];
  const PROMO = [];
  const PF = { scope: "sale", per: "today" };
  const STF = [];
  const MOV = [];
  const TL = {};
  const TLG = (user) =>
    TL[user] ||
    (TL[user] = {
      cash: "",
      pos: [],
      transfer: "",
      hmo: [],
      done: false,
      active: false,
      reconciledAt: null,
      variance: null,
    });
  const msum = (amounts) => amounts.reduce((sum, amount) => sum + amount, 0);

  Object.assign(S, {
    user: null,
    out: false,
    um: false,
    pk: false,
    cdo: false,
    pq: "",
    dt: "my",
    psq: "",
    pid: null,
    dc: false,
    pf: "sale",
  });
  const ini2 = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  const PHD = {
    Sales: "Build, hold, resume and complete customer baskets at checkout.",
    Prescriptions: "Check, prepare and hand over prescriptions",
    Inventory: "What you hold, what is running out and what is about to expire",
    Purchasing: "Order from suppliers and receive deliveries",
    Patients: "Everyone you serve, their health and what they buy",
    "Day close": "Review each active cashier's recorded tenders, counted amounts and account status before closing the day.",
    Cashiers: "Review cashier activity, sales and account reconciliation.",
    "Roles & Access": "Manage staff roles, section access and permissions.",
    "Live activity": "See held baskets and important sales, stock and account events across the store.",
    "Settings": "Manage store identity, branch records, operational controls and administration.",
    "All products": "Browse every product record, including out-of-stock items, and open its stock and sales history.",
    "Product details": "Review a product's stock, price, initial receipt, stock movements and linked sales.",
    "Stock history": "Each stock addition or deduction with its reference and resulting balance.",
    "Cashier account": "Compare system tender totals with POS slips, transfers, HMO claims and the final cash count.",
  };
  const SECS = [
    "Sales",
    "Prescriptions",
    "Inventory",
    "Purchasing",
    "Patients",
    "Cashiers",
    "Day close",
    "Roles & Access",
    "Live activity",
    "Settings",
  ];
  const PG = [
    ["Selling", ["Give discounts", "Give discounts above 20%", "Override allergy warnings", "Hold or void sales"]],
    ["Stock", ["Add products", "Receive stock", "Write off stock", "Change prices"]],
    ["Money", ["Close cashier accounts", "Close the day", "See profit and costs"]],
    ["People", ["Add patients", "Edit health records", "Manage staff", "Manage roles"]],
    ["Administration", ["Manage store settings", "Manage branches"]],
  ];
  const ALLP = PG.flatMap((group) => group[1]);
  const makeRole = (name, sections, manageableSections, permissions) => ({
    n: name,
    see: new Set(sections),
    man: new Set(manageableSections),
    pm: new Set(permissions),
  });
  const RL = [
    makeRole("CEO", SECS, SECS, ALLP),
    makeRole(
      "Store manager",
      SECS.filter((section) => !["Roles & Access", "Live activity", "Settings"].includes(section)),
      SECS.filter((section) => !["Roles & Access", "Live activity", "Settings"].includes(section)),
      ALLP.filter((permission) => permission !== "Manage roles")
    ),
    makeRole(
      "Accountant",
      ["Inventory", "Purchasing", "Cashiers", "Day close"],
      ["Cashiers", "Day close"],
      ["Close cashier accounts", "See profit and costs"]
    ),
    makeRole(
      "Pharmacist",
      ["Sales", "Prescriptions", "Inventory", "Patients", "Day close"],
      ["Prescriptions", "Patients", "Day close"],
      ["Give discounts", "Override allergy warnings", "Add patients", "Edit health records"]
    ),
    makeRole(
      "Cashier",
      ["Sales", "Patients", "Day close"],
      ["Sales", "Day close"],
      ["Give discounts", "Hold or void sales", "Add patients"]
    ),
    makeRole(
      "Data entry",
      ["Inventory", "Purchasing", "Patients"],
      ["Inventory", "Purchasing"],
      ["Add products", "Receive stock", "Add patients"]
    ),
  ];
  const role = () => RL.find((item) => item.n === STF[S.user]?.r) || RL[0];
  const can = (permission) => role().pm.has(permission);
  const sees = (section) =>
    section === "Live activity"
      ? role().n === "CEO"
      : !SECS.includes(section) || role().see.has(section);
  const cu = () =>
    S.cv != null && (S.page === "Cashiers" || S.dt === "account") ? S.cv : S.user;
  const tv = (user) => {
    const till = TLG(user);
    return (
      (till.cash === "" ? 0 : +till.cash) +
      msum(till.pos.map((entry) => typeof entry === "number" ? entry : entry.amount)) +
      (Number(till.transfer) || 0) +
      msum(till.hmo.map((entry) => typeof entry === "number" ? entry : entry.amount)) -
      msum(SALES.filter((sale) => sale.by === user).map((sale) => sale.tot))
    );
  };
  const recordActivity = (type, message, details = {}) => {
    const member = STF[S.user];
    if (!member) return;
    S.activities.unshift({
      id: `ACT-${Date.now()}-${S.activities.length}`,
      type,
      message,
      staffId: S.user,
      staffName: member.n,
      role: member.r,
      timestamp: new Date().toISOString(),
      ...details,
    });
    S.activities = S.activities.slice(0, 200);
  };
  return {
    P,
    PM,
    CL,
    UP,
    INTX,
    KIND,
    T,
    PT,
    RX,
    RXF,
    SALES,
    PO,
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
    makeRole,
    recordActivity,
    role,
    can,
    sees,
    cu,
    tv,
  };
}
