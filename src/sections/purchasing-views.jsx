export function createPurchasingViews(context) {
  const { fm, P, PO } = context;

  function buy() {
    const need = P.map((product) => ({
        product,
        quantity: Math.max(0, Math.ceil(product.use * 30 - product.st)),
      })).filter(({ quantity }) => quantity > 0);
    const suppliers = [...new Set(need.map(({ product }) => product.sup))];
    return (
      <>
        <div className="box dots">
          <h2>Suggested orders (30 days of cover)</h2>
          {suppliers.length ? (
            suppliers.map((supplier) => {
              const lines = need.filter(({ product }) => product.sup === supplier);
              const totalCost = lines.reduce(
                (sum, { product, quantity }) => sum + quantity * product.cost,
                0,
              );
              return (
                <div className="box" key={supplier}>
                  <div className="row" style={{ margin: 0 }}>
                    <b className="fl">{supplier}</b>
                    <b className="mono">{fm(totalCost)}</b>
                    <button className="p" data-po={supplier}>Place order</button>
                  </div>
                  <small>
                    {lines.map(({ product, quantity }) => `${product.n} ×${quantity}`).join(", ")}
                  </small>
                </div>
              );
            })
          ) : P.length ? (
            <p>Everything has 30 days of cover.</p>
          ) : (
            <>
              <p className="mu">Add products in Inventory to get replenishment suggestions.</p>
              <button data-pg="Inventory">Open inventory</button>
            </>
          )}
        </div>
        <div className="box">
          <h2>Orders</h2>
          {PO.map((order, index) => (
            <div className="setr" key={`${order.s}-${index}`}>
              <span>
                <b>PO-{200 + index}</b> {order.s} · {order.l.length} lines · {fm(order.v)}
              </span>
              <button disabled={order.r} data-rpo={index}>
                {order.r ? "Received" : "Mark received"}
              </button>
            </div>
          ))}
          {!PO.length && <p className="mu">No orders placed yet.</p>}
        </div>
      </>
    );
  }

  return {
    buy: buy
  };
}
