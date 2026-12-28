export function createSaleRules({ S, PM, CL, INTX, PT, PROMO }) {
  const promotionPercent = (product) =>
    PROMO.filter(
      (promotion) =>
        promotion.exp > Date.now() &&
        (promotion.scope === "all" ||
          (promotion.scope === "cat" && promotion.target === product.cat) ||
          (promotion.scope === "item" && promotion.target === product.id))
    ).reduce((highest, promotion) => Math.max(highest, promotion.pct), 0);
  const effectivePrice = (line) => {
    const product = PM[line.id];
    return line.priceSnapshot ??
      product.p * (1 - Math.max(line.d || 0, promotionPercent(product)) / 100);
  };
  const lineSubtotal = () => S.cart.reduce((sum, line) => sum + PM[line.id].p * line.q, 0);
  const subtotal = () => S.cart.reduce((sum, line) => sum + effectivePrice(line) * line.q, 0);
  const total = () => Math.round(subtotal() * (1 - S.disc / 100));

  function alerts() {
    const messages = [];
    const patient = S.pat != null ? PT[S.pat] : null;
    const productIds = S.cart.map((line) => line.id);

    S.cart.forEach((line) => {
      const product = PM[line.id];
      if (patient && CL[line.id] && patient.al.includes(CL[line.id])) {
        messages.push({
          b: 1,
          m: `${patient.n} is allergic to ${CL[line.id]}. ${product.n} is blocked.`,
          al: 1,
        });
      }
      if (product.rx && patient == null) {
        messages.push({ b: 1, m: `${product.n} needs a prescription. Attach the patient.` });
      }
    });

    INTX.forEach(([firstId, secondId, message]) => {
      if (
        productIds.includes(firstId) &&
        (productIds.includes(secondId) ||
          (patient && patient.med.some((medicine) => medicine.startsWith(PM[secondId].n.split(" ")[0]))))
      ) {
        messages.push({ b: 0, m: message });
      }
    });

    if (S.cart.some((line) => PM[line.id].st < line.q)) {
      messages.push({ b: 1, m: "Not enough stock for one line." });
    }

    return messages;
  }

  const blocked = () => alerts().some((alert) => alert.b && !(alert.al && S.ov));
  const canPay = () =>
    !S.dc &&
    S.cart.length > 0 &&
    !blocked() &&
    (S.pay !== "Cash" || S.tend >= total());

  function addToCart(id) {
    const line = S.cart.find((item) => item.id === id);
    if (line) line.q += 1;
    else S.cart.push({ id, q: 1 });
    S.msg = "";
  }

  return {
    promotionPercent,
    effectivePrice,
    lineSubtotal,
    subtotal,
    total,
    alerts,
    blocked,
    canPay,
    addToCart,
  };
}
