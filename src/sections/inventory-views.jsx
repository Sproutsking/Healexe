export function createInventoryViews(context) {
  const { fm, P, PM, S, SALES, MOV, days, STF } = context;

  const stockMovementRows = (movements) =>
    movements.length ? (
      movements.map((movement) => {
        const product = PM[movement.productId];
        const date = new Date(movement.timestamp);
        const quantity = Number(movement.quantity) || 0;
        return (
          <article className="stock-history-row" key={movement.id}>
            <span className={`stock-history-mark ${quantity < 0 ? "out" : "in"}`}>
              {quantity < 0 ? "−" : "+"}
            </span>
            <div className="fl">
              <b>{movement.type}</b>
              <small>
                {product?.n || movement.productId} · {movement.reference || "No reference"} ·{" "}
                {date.toLocaleString()}
              </small>
            </div>
            <span className={`stock-history-qty ${quantity < 0 ? "cr" : "ok"}`}>
              {quantity > 0 ? "+" : ""}
              {quantity}
            </span>
            <small>Balance {movement.balance}</small>
          </article>
        );
      })
    ) : (
      <p className="mu">No stock movement history is available.</p>
    );

  function productCatalog() {
    const query = (S.inventoryQuery || "").trim().toLowerCase();
    const products = P.filter((product) =>
      `${product.id} ${product.n} ${product.cat} ${product.g}`.toLowerCase().includes(query),
    ).sort((a, b) => a.n.localeCompare(b.n));
    const emptyMessage = P.length ? (
      <p className="mu">No products match your search.</p>
    ) : (
      <div className="empty-catalog">
        <p className="mu">No products in the catalogue yet.</p>
        <button className="p" data-inv-view="operations">Add your first product</button>
      </div>
    );

    return (
      <>
        <div className="row inventory-heading">
          <button data-inv-view="operations">← Inventory</button>
          <div className="fl">
            <h2>All products</h2>
            <button
              className="help-info-button"
              data-a="help-open"
              data-help-page="All products"
              aria-label="About all products"
            >
              i
            </button>
          </div>
          <span className="c">{P.length} products</span>
        </div>
        <div className="box">
          <div className="row">
            <input
              id="product-search"
              defaultValue={S.inventoryQuery || ""}
              placeholder="Search product name, code or category"
              aria-label="Search all products"
              style={{ flex: 1, minWidth: 200 }}
            />
            <span className="c">{products.length} shown</span>
          </div>
          <div className="product-catalog">
            {products.length ? products.map((product) => (
              <article className="product-catalog-card" key={product.id}>
                <span className="pill" style={{ "--cc": product.c }}>{product.id.slice(0, 3)}</span>
                <div className="fl">
                  <b>{product.n}</b>
                  <small>{product.id} · {product.cat} · {product.g}</small>
                  <span className={`c ${product.st > 0 ? "ok" : "cr"}`}>
                    {product.st > 0 ? `${product.st} in stock` : "Out of stock"}
                  </span>
                </div>
                <button
                  className="product-more"
                  data-invopen={product.id}
                  aria-label={`Open details for ${product.n}`}
                >
                  ···
                </button>
              </article>
            )) : emptyMessage}
          </div>
        </div>
      </>
    );
  }

  function productDetail() {
    const product = PM[S.selectedProductId];
    if (!product) {
      S.inventoryView = "catalogue";
      S.selectedProductId = null;
      return productCatalog();
    }

    const movements = MOV.filter((movement) => movement.productId === product.id)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    const sales = SALES.filter((sale) => sale.l.some(([id]) => id === product.id));
    const firstEntry = movements.find(
      (movement) => movement.type === "Opening balance" || movement.type === "Initial stock",
    );
    const tab = S.productTab || "overview";
    const tabs = (
      <div className="tabs">
        {[
          ["overview", "Overview"],
          ["stock", "Stock history"],
          ["sales", "Sales history"],
        ].map(([id, label]) => (
          <button className={tab === id ? "p" : ""} data-invtab={id} key={id}>{label}</button>
        ))}
      </div>
    );
    const overview = (
      <>
        <div className="k">
          <div><small>On hand</small><div className={`big ${product.st > 0 ? "ok" : "cr"}`}>{product.st}</div></div>
          <div><small>Price</small><div className="big">{fm(product.p)}</div></div>
          <div><small>Stock cost</small><div className="big">{fm(product.st * product.cost)}</div></div>
          <div>
            <small>First stock entry</small>
            <div className="big" style={{ fontSize: 17 }}>
              {firstEntry ? new Date(firstEntry.timestamp).toLocaleDateString() : "Not recorded"}
            </div>
          </div>
        </div>
        <div className="split">
          <div className="box">
            <h2>Product details</h2>
            <div className="setr"><span>Product code</span><b>{product.id}</b></div>
            <div className="setr"><span>Category</span><b>{product.cat}</b></div>
            <div className="setr"><span>Pack / unit</span><b>{product.g}</b></div>
            <div className="setr"><span>Supplier</span><b>{product.sup}</b></div>
            <div className="setr"><span>Expiry</span><b>{product.exp}</b></div>
          </div>
          <div className="box">
            <h2>Recent stock changes</h2>
            {stockMovementRows(movements.slice(0, 4))}
          </div>
        </div>
      </>
    );
    const stockHistory = (
      <div className="box">
        <h2>
          Stock movement history{" "}
          <button
            className="help-info-button"
            data-a="help-open"
            data-help-page="Stock history"
            aria-label="About stock history"
          >
            i
          </button>
        </h2>
        {stockMovementRows(movements)}
      </div>
    );
    const salesHistory = (
      <div className="box">
        <h2>Sales history</h2>
        {sales.length ? sales.map((sale) => {
          const item = sale.l.find(([id]) => id === product.id);
          return (
            <article className="account-sale-row" key={sale.id}>
              <div>
                <b>{sale.id}</b>
                <small>
                  {sale.t} · {sale.pay} · {item[1]} sold · {STF[sale.by]?.n || "Unknown cashier"}
                </small>
              </div>
              <b className="mono">{fm((item[2] || product.p) * item[1])}</b>
            </article>
          );
        }) : <p className="mu">This product has not appeared on a completed sale.</p>}
      </div>
    );

    return (
      <>
        <div className="row inventory-heading">
          <button data-inv-view="catalogue">← All products</button>
          <div className="fl">
            <h2>{product.n}</h2>
            <button
              className="help-info-button"
              data-a="help-open"
              data-help-page="Product details"
              aria-label="About product details"
            >
              i
            </button>
          </div>
          <span className={`c ${product.st > 0 ? "ok" : "cr"}`}>
            {product.st > 0 ? `${product.st} on hand` : "Out of stock"}
          </span>
        </div>
        {tabs}
        {tab === "stock" ? stockHistory : tab === "sales" ? salesHistory : overview}
      </>
    );
  }

  function inv2() {
    if (S.inventoryView === "catalogue") return productCatalog();
    if (S.inventoryView === "product") return productDetail();

    const lowStock = P.filter((product) => days(product) < 5).length;
    const expiredSoon = P.filter((product) => product.exp <= "2027-06").length;
    const productsByName = [...P].sort((a, b) => a.n.localeCompare(b.n));
    const productOptions = productsByName.map((product) => (
      <option value={product.id} key={product.id}>
        {product.n}{product.st <= 0 ? " · out of stock" : ""}
      </option>
    ));

    return (
      <>
        <div className="box br inventory-intro">
          <div className="inventory-title">
            <span className="eyebrow">INVENTORY OPERATIONS</span>
            <h2>
              Stock control{" "}
              <button
                className="help-info-button"
                data-a="help-open"
                data-help-page="Inventory"
                aria-label="About inventory"
              >
                i
              </button>
            </h2>
          </div>
          <button className="p" data-inv-view="catalogue">
            Browse all products <span className="c">{P.length}</span>
          </button>
        </div>
        <div className="k">
          <div><small>Total products</small><div className="big">{P.length}</div></div>
          <div><small>Out of stock</small><div className="big cr">{P.filter((product) => product.st <= 0).length}</div></div>
          <div><small>Under 5 days</small><div className="big wn">{lowStock}</div></div>
          <div><small>Expiring by Jun 2027</small><div className="big wn">{expiredSoon}</div></div>
          <div><small>Stock value at cost</small><div className="big">{fm(P.reduce((sum, product) => sum + product.st * product.cost, 0))}</div></div>
        </div>
        <div className="split inventory-operations">
          <div className="inventory-left-column">
            <div className="box dots">
              <h2>Add a product</h2>
              <div className="row">
                <input id="a_id" placeholder="Code, e.g. CPR" aria-label="Code" />
                <input id="a_n" placeholder="Product name" aria-label="Product name" style={{ flex: 1, minWidth: 160 }} />
                <input id="a_g" placeholder="Pack, e.g. 30 tablets" aria-label="Pack" />
                <input id="a_c" placeholder="Category" aria-label="Category" list="cl" />
              </div>
              <div className="row">
                <input id="a_p" type="number" min="0.01" placeholder="Price" aria-label="Price" style={{ width: 100 }} />
                <input id="a_k" type="number" min="0" placeholder="Cost" aria-label="Cost" style={{ width: 100 }} />
                <input id="a_s" type="number" min="0" step="1" placeholder="Opening stock" aria-label="Opening stock" style={{ width: 130 }} />
                <input id="a_u" type="number" min="0.01" placeholder="Sold per day" aria-label="Sold per day" style={{ width: 120 }} />
                <input id="a_e" type="month" aria-label="Expiry" />
                <input id="a_v" placeholder="Supplier" aria-label="Supplier" />
                <label><input type="checkbox" id="a_r" /> Prescription only</label>
                <button className="p" data-a="addp">Add product</button>
              </div>
              <small role="status">{S.imsg || ""}</small>
              <datalist id="cl">
                {[...new Set(P.map((product) => product.cat))].map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </datalist>
            </div>
            <div className="box">
              <h2>Receive stock</h2>
              <div className="row">
                <select id="r_p" aria-label="Product">{productOptions}</select>
                <input id="r_q" type="number" min="1" step="1" placeholder="Quantity" aria-label="Quantity" style={{ width: 110 }} />
                <input id="r_e" type="month" aria-label="New expiry" />
                <button className="p" data-a="rcvq">Receive</button>
              </div>
            </div>
            <div className="box">
              <h2>Write off stock</h2>
              <div className="row">
                <select id="w_p" aria-label="Product">{productOptions}</select>
                <input id="w_q" type="number" min="1" step="1" placeholder="Quantity" aria-label="Quantity" style={{ width: 110 }} />
                <select id="w_r" aria-label="Reason">
                  <option>Expired</option><option>Damaged</option><option>Lost</option>
                </select>
                <button className="p" data-a="wo">Write off</button>
              </div>
            </div>
          </div>
          <div className="box inventory-history-column">
            <h2>Recent stock movements</h2>
            {stockMovementRows(MOV.slice(0, 10))}
          </div>
        </div>
      </>
    );
  }

  return { inv2 };
}
