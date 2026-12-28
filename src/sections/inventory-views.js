export function createInventoryViews(context) {
  const { fm, esc, P, PM, S, SALES, MOV, days, STF } = context;

  const stockMovementRows = (movements) =>
    movements.map((movement) => {
      const product = PM[movement.productId];
      const date = new Date(movement.timestamp);
      const quantity = Number(movement.quantity) || 0;
      return `<article class='stock-history-row'><span class='stock-history-mark ${quantity < 0 ? "out" : "in"}'>${quantity < 0 ? "−" : "+"}</span><div class='fl'><b>${esc(movement.type)}</b><small>${esc(product?.n || movement.productId)} · ${esc(movement.reference || "No reference")} · ${date.toLocaleString()}</small></div><span class='stock-history-qty ${quantity < 0 ? "cr" : "ok"}'>${quantity > 0 ? "+" : ""}${quantity}</span><small>Balance ${movement.balance}</small></article>`;
    }).join("") || `<p class='mu'>No stock movement history is available.</p>`;

  function productCatalog() {
    const query = (S.inventoryQuery || "").trim().toLowerCase();
    const products = P.filter((product) =>
      `${product.id} ${product.n} ${product.cat} ${product.g}`.toLowerCase().includes(query),
    ).sort((a, b) => a.n.localeCompare(b.n));
    const emptyMessage = P.length
      ? "<p class='mu'>No products match your search.</p>"
      : `<div class='empty-catalog'><p class='mu'>No products in the catalogue yet.</p><button class='p' data-inv-view='operations'>Add your first product</button></div>`;
    return `<div class='row inventory-heading'><button data-inv-view='operations'>← Inventory</button><div class='fl'><h2>All products</h2><button class='help-info-button' data-a='help-open' data-help-page='All products' aria-label='About all products'>i</button></div><span class='c'>${P.length} products</span></div><div class='box'><div class='row'><input id='product-search' value='${esc(S.inventoryQuery || "")}' placeholder='Search product name, code or category' aria-label='Search all products' style='flex:1;min-width:200px'><span class='c'>${products.length} shown</span></div><div class='product-catalog'>${products.map((product) => `<article class='product-catalog-card'><span class='pill' style='--cc:${product.c}'>${product.id.slice(0, 3)}</span><div class='fl'><b>${esc(product.n)}</b><small>${esc(product.id)} · ${esc(product.cat)} · ${esc(product.g)}</small><span class='c ${product.st > 0 ? "ok" : "cr"}'>${product.st > 0 ? `${product.st} in stock` : "Out of stock"}</span></div><button class='product-more' data-invopen='${esc(product.id)}' aria-label='Open details for ${esc(product.n)}'>···</button></article>`).join("") || emptyMessage}</div></div>`;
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
    const firstEntry = movements.find((movement) => movement.type === "Opening balance" || movement.type === "Initial stock");
    const tab = S.productTab || "overview";
    const tabs = `<div class='tabs'>${[["overview", "Overview"], ["stock", "Stock history"], ["sales", "Sales history"]].map(([id, label]) => `<button class='${tab === id ? "p" : ""}' data-invtab='${id}'>${label}</button>`).join("")}</div>`;
    const overview = `<div class='k'><div><small>On hand</small><div class='big ${product.st > 0 ? "ok" : "cr"}'>${product.st}</div></div><div><small>Price</small><div class='big'>${fm(product.p)}</div></div><div><small>Stock cost</small><div class='big'>${fm(product.st * product.cost)}</div></div><div><small>First stock entry</small><div class='big' style='font-size:17px'>${firstEntry ? new Date(firstEntry.timestamp).toLocaleDateString() : "Not recorded"}</div></div></div><div class='split'><div class='box'><h2>Product details</h2><div class='setr'><span>Product code</span><b>${esc(product.id)}</b></div><div class='setr'><span>Category</span><b>${esc(product.cat)}</b></div><div class='setr'><span>Pack / unit</span><b>${esc(product.g)}</b></div><div class='setr'><span>Supplier</span><b>${esc(product.sup)}</b></div><div class='setr'><span>Expiry</span><b>${esc(product.exp)}</b></div></div><div class='box'><h2>Recent stock changes</h2>${stockMovementRows(movements.slice(0, 4))}</div></div>`;
    const stockHistory = `<div class='box'><h2>Stock movement history <button class='help-info-button' data-a='help-open' data-help-page='Stock history' aria-label='About stock history'>i</button></h2>${stockMovementRows(movements)}</div>`;
    const salesHistory = `<div class='box'><h2>Sales history</h2>${sales.map((sale) => {
      const item = sale.l.find(([id]) => id === product.id);
      return `<article class='account-sale-row'><div><b>${esc(sale.id)}</b><small>${esc(sale.t)} · ${esc(sale.pay)} · ${item[1]} sold · ${esc(STF[sale.by]?.n || "Unknown cashier")}</small></div><b class='mono'>${fm((item[2] || product.p) * item[1])}</b></article>`;
    }).join("") || `<p class='mu'>This product has not appeared on a completed sale.</p>`}</div>`;
    return `<div class='row inventory-heading'><button data-inv-view='catalogue'>← All products</button><div class='fl'><h2>${esc(product.n)}</h2><button class='help-info-button' data-a='help-open' data-help-page='Product details' aria-label='About product details'>i</button></div><span class='c ${product.st > 0 ? "ok" : "cr"}'>${product.st > 0 ? `${product.st} on hand` : "Out of stock"}</span></div>${tabs}${tab === "stock" ? stockHistory : tab === "sales" ? salesHistory : overview}`;
  }

  function inv2() {
    if (S.inventoryView === "catalogue") return productCatalog();
    if (S.inventoryView === "product") return productDetail();
    const lowStock = P.filter((product) => days(product) < 5).length;
    const expiredSoon = P.filter((product) => product.exp <= "2027-06").length;
    const productOptions = [...P].sort((a, b) => a.n.localeCompare(b.n)).map((product) => `<option value='${esc(product.id)}'>${esc(product.n)}${product.st <= 0 ? " · out of stock" : ""}</option>`).join("");
    return `<div class='box br inventory-intro'><div class='inventory-title'><span class='eyebrow'>INVENTORY OPERATIONS</span><h2>Stock control <button class='help-info-button' data-a='help-open' data-help-page='Inventory' aria-label='About inventory'>i</button></h2></div><button class='p' data-inv-view='catalogue'>Browse all products <span class='c'>${P.length}</span></button></div><div class='k'><div><small>Total products</small><div class='big'>${P.length}</div></div><div><small>Out of stock</small><div class='big cr'>${P.filter((product) => product.st <= 0).length}</div></div><div><small>Under 5 days</small><div class='big wn'>${lowStock}</div></div><div><small>Expiring by Jun 2027</small><div class='big wn'>${expiredSoon}</div></div><div><small>Stock value at cost</small><div class='big'>${fm(P.reduce((sum, product) => sum + product.st * product.cost, 0))}</div></div></div><div class='split inventory-operations'><div class='inventory-left-column'><div class='box dots'><h2>Add a product</h2><div class='row'><input id='a_id' placeholder='Code, e.g. CPR' aria-label='Code'><input id='a_n' placeholder='Product name' aria-label='Product name' style='flex:1;min-width:160px'><input id='a_g' placeholder='Pack, e.g. 30 tablets' aria-label='Pack'><input id='a_c' placeholder='Category' aria-label='Category' list='cl'></div><div class='row'><input id='a_p' type='number' min='0.01' placeholder='Price' aria-label='Price' style='width:100px'><input id='a_k' type='number' min='0' placeholder='Cost' aria-label='Cost' style='width:100px'><input id='a_s' type='number' min='0' step='1' placeholder='Opening stock' aria-label='Opening stock' style='width:130px'><input id='a_u' type='number' min='0.01' placeholder='Sold per day' aria-label='Sold per day' style='width:120px'><input id='a_e' type='month' aria-label='Expiry'><input id='a_v' placeholder='Supplier' aria-label='Supplier'><label><input type='checkbox' id='a_r'> Prescription only</label><button class='p' data-a='addp'>Add product</button></div><small role='status'>${esc(S.imsg || "")}</small><datalist id='cl'>${[...new Set(P.map((product) => product.cat))].map((category) => `<option>${esc(category)}</option>`).join("")}</datalist></div><div class='box'><h2>Receive stock</h2><div class='row'><select id='r_p' aria-label='Product'>${productOptions}</select><input id='r_q' type='number' min='1' step='1' placeholder='Quantity' aria-label='Quantity' style='width:110px'><input id='r_e' type='month' aria-label='New expiry'><button class='p' data-a='rcvq'>Receive</button></div></div><div class='box'><h2>Write off stock</h2><div class='row'><select id='w_p' aria-label='Product'>${productOptions}</select><input id='w_q' type='number' min='1' step='1' placeholder='Quantity' aria-label='Quantity' style='width:110px'><select id='w_r' aria-label='Reason'><option>Expired</option><option>Damaged</option><option>Lost</option></select><button class='p' data-a='wo'>Write off</button></div></div></div><div class='box inventory-history-column'><h2>Recent stock movements</h2>${stockMovementRows(MOV.slice(0, 10))}</div></div>`;
  }

  return { inv2 };
}
