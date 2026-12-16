/* Inventory: stock levels per warehouse, stock movements, purchase orders. */
(function () {
  const { screens, drawers, icon, fmt, fmt0, toast } = App;

  // [name, sku, cost, main, sharjah, reserved, reorderLevel]
  const ITEMS = [
    ['A4 copy paper, 80gsm (5 reams)', 'PAP-A4-80', 58, 340, 72, 40, 100],
    ['Office chair, ergonomic mesh', 'CHR-ERG-01', 290, 30, 6, 4, 10],
    ['Toner cartridge, black', 'TON-BK-26', 130, 8, 0, 2, 20],
    ['Filing cabinet, 4 drawer', 'CAB-4D', 520, 10, 4, 0, 4],
    ['Desk lamp, LED', 'LMP-LED-2', 45, 0, 0, 0, 15],
    ['Stapler, heavy duty', 'STP-HD-1', 22, 40, 15, 0, 10],
    ['Whiteboard 120×90 cm', 'WB-12090', 160, 3, 0, 1, 5]
  ];
  let wh = 'all';

  screens.inventory = {
    title: 'Stock levels',
    render: () => `
    <div class="head"><div><h1>Stock levels</h1><div class="sub">2 warehouses · updated automatically when you invoice or receive goods</div></div>
      <div class="actions"><a class="btn" href="#stock-moves">Stock movements</a><button class="btn" data-drawer="transfer">Transfer stock</button><button class="btn primary" data-drawer="adjust">Adjust stock</button></div></div>
    <div class="grid g4" id="invKpi"></div>
    <div class="head"><div class="tabs" id="whTabs" role="group" aria-label="Warehouse">
      <button data-w="all" class="on">All warehouses</button><button data-w="main">Main warehouse · Dubai</button><button data-w="shj">Sharjah store</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Item</th><th>SKU</th><th class="num">On hand</th><th class="num">Reserved</th><th class="num">Available</th><th class="num">Reorder at</th><th class="num">Value (cost, AED)</th><th>Status</th><th></th></tr></thead>
      <tbody id="stockBody"></tbody></table></div></div>`,
    mount: (v) => {
      const draw = () => {
        let value = 0, low = 0, out = 0;
        v.querySelector('#stockBody').innerHTML = ITEMS.map((it) => {
          const onHand = wh === 'all' ? it[3] + it[4] : wh === 'main' ? it[3] : it[4];
          const res = wh === 'shj' ? 0 : it[5];
          const avail = Math.max(0, onHand - res);
          const level = wh === 'all' ? it[6] : Math.ceil(it[6] / 2);
          const st = onHand === 0 ? 'Out of stock' : avail <= level ? 'Low' : 'OK';
          value += onHand * it[2]; if (st === 'Low') low++; if (st === 'Out of stock') out++;
          return `<tr><td><b>${it[0]}</b></td><td class="muted">${it[1]}</td><td class="num">${fmt0(onHand)}</td><td class="num muted">${res}</td><td class="num" style="font-weight:600">${fmt0(avail)}</td><td class="num muted">${level}</td><td class="num">${fmt(onHand * it[2])}</td>
            <td><span class="chip ${st === 'OK' ? 'ok' : st === 'Low' ? 'warn' : 'bad'}">${st}</span></td>
            <td>${st !== 'OK' ? `<button class="btn sm primary" data-reorder="${it[0]}">Reorder</button>` : ''}</td></tr>`;
        }).join('');
        v.querySelector('#invKpi').innerHTML = [['Stock value (cost)', 'AED ' + fmt0(value), ''], ['Items tracked', ITEMS.length, ''], ['Low stock', low, 'color:var(--warn)'], ['Out of stock', out, 'color:var(--bad)']]
          .map(([k, val, s]) => `<div class="card kpi"><div class="k">${k}</div><div class="v" style="${s}">${val}</div></div>`).join('');
        v.querySelectorAll('#whTabs button').forEach((b) => b.classList.toggle('on', b.dataset.w === wh));
      };
      v.querySelector('#whTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (b) { wh = b.dataset.w; draw(); } });
      v.querySelector('#stockBody').addEventListener('click', (e) => {
        const b = e.target.closest('[data-reorder]'); if (!b) return;
        toast('Draft purchase order created for ' + b.dataset.reorder); setTimeout(() => { location.hash = 'purchase-orders'; }, 700);
      });
      draw();
    }
  };

  drawers.adjust = {
    title: 'Adjust stock', cta: 'Save adjustment', done: 'Stock adjusted · logged in audit trail',
    body: `<label class="fld">Item<select><option>A4 copy paper, 80gsm (5 reams)</option><option>Office chair, ergonomic mesh</option><option>Toner cartridge, black</option></select></label>
      <label class="fld">Warehouse<select><option>Main warehouse · Dubai</option><option>Sharjah store</option></select></label>
      <div class="grid g2"><label class="fld">Change<select><option>Add (+)</option><option>Remove (−)</option></select></label><label class="fld">Quantity<input type="number" value="5"></label></div>
      <label class="fld">Reason<select><option>Stock count difference</option><option>Damaged</option><option>Expired</option><option>Opening stock</option></select></label>
      <label class="fld">Note<textarea placeholder="Optional"></textarea></label>`
  };
  drawers.transfer = {
    title: 'Transfer between warehouses', cta: 'Transfer', done: 'Transfer TRF-2026-0019 created',
    body: `<label class="fld">Item<select><option>Office chair, ergonomic mesh</option><option>A4 copy paper, 80gsm (5 reams)</option></select></label>
      <div class="grid g2"><label class="fld">From<select><option>Main warehouse · Dubai</option><option>Sharjah store</option></select></label><label class="fld">To<select><option>Sharjah store</option><option>Main warehouse · Dubai</option></select></label></div>
      <label class="fld">Quantity<input type="number" value="4"></label>`
  };

  /* ---------------- Stock movements ---------------- */
  screens['stock-moves'] = {
    title: 'Stock movements',
    render: () => `
    <a href="#inventory" style="font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px">${icon('back', 16, 'class="flip"')} Stock levels</a>
    <div class="head"><div><h1>Stock movements</h1><div class="sub">Every item in and out, with the document that caused it</div></div>
      <div class="actions"><select class="input" style="width:auto" aria-label="Movement type"><option>All movements</option><option>Goods received</option><option>Sold</option><option>Transfers</option><option>Adjustments</option></select><button class="btn" data-toast="Exported to Excel">Export</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Date</th><th>Type</th><th>Item</th><th>Warehouse</th><th class="num">Qty</th><th>Document</th><th>By</th></tr></thead><tbody>
      ${[['17 Dec 10:02', 'Sold', 'A4 copy paper, 80gsm (5 reams)', 'Main', -30, 'INV-2026-0148', 'Fatima K.'], ['17 Dec 10:02', 'Sold', 'Office chair, ergonomic mesh', 'Main', -4, 'INV-2026-0148', 'Fatima K.'], ['16 Dec 15:40', 'Goods received', 'Office chair, ergonomic mesh', 'Main', 6, 'PO-2026-0030', 'Ahmed R.'], ['16 Dec 11:10', 'Transfer', 'Stapler, heavy duty', 'Main → Sharjah', 15, 'TRF-2026-0018', 'Omar H.'], ['15 Dec 09:00', 'Adjustment', 'Toner cartridge, black', 'Main', -2, 'Damaged', 'Ahmed R.'], ['14 Dec 16:22', 'Customer return', 'Desk lamp, LED', 'Sharjah', 1, 'CN-2026-0011', 'Omar H.'], ['12 Dec 10:30', 'Goods received', 'A4 copy paper, 80gsm (5 reams)', 'Main', 200, 'PO-2026-0028', 'Ahmed R.']]
        .map((m) => `<tr><td class="muted" style="white-space:nowrap">${m[0]}</td><td><span class="chip ${m[1] === 'Sold' ? 'grey' : m[1] === 'Goods received' ? 'ok' : m[1] === 'Transfer' ? 'info' : 'warn'}">${m[1]}</span></td><td>${m[2]}</td><td>${m[3]}</td>
        <td class="num" style="font-weight:600;color:${m[4] < 0 ? 'var(--bad)' : 'var(--ok)'}">${m[4] > 0 ? '+' : ''}${m[4]}</td><td><b>${m[5]}</b></td><td class="muted">${m[6]}</td></tr>`).join('')}
    </tbody></table></div></div>`
  };

  /* ---------------- Purchase orders ---------------- */
  const POS = [
    ['PO-2026-0032', 'Office Tech Supplies', '17 Dec', '24 Dec', 2600, 'Draft', '—'],
    ['PO-2026-0031', 'Global Paper Trading FZE', '17 Dec', '22 Dec', 9450, 'Sent', 'SUP-88213 received'],
    ['PO-2026-0030', 'Comfort Seating LLC', '12 Dec', '16 Dec', 2900, 'Partly received', '6 of 10 chairs'],
    ['PO-2026-0029', 'Office Tech Supplies', '5 Dec', '10 Dec', 3120, 'Received', 'Matched ✓'],
    ['PO-2026-0028', 'Global Paper Trading FZE', '2 Dec', '12 Dec', 11600, 'Received', 'Matched ✓']
  ];
  const poChip = (s) => `<span class="chip ${s === 'Received' ? 'ok' : s === 'Draft' ? 'grey' : s === 'Sent' ? 'info' : 'warn'}">${s}</span>`;
  drawers.po = {
    title: 'New purchase order', cta: 'Create & send to supplier', done: 'PO-2026-0033 sent to the supplier',
    body: `<label class="fld">Supplier<select><option>Office Tech Supplies</option><option>Global Paper Trading FZE</option><option>Comfort Seating LLC</option></select></label>
      <div class="grid g2"><label class="fld">Item<select><option>Toner cartridge, black</option><option>Desk lamp, LED</option><option>Whiteboard 120×90 cm</option></select></label><label class="fld">Quantity<input type="number" value="20"></label></div>
      <div class="grid g2"><label class="fld">Unit cost (AED)<input type="number" value="130"></label><label class="fld">Deliver to<select><option>Main warehouse · Dubai</option><option>Sharjah store</option></select></label></div>
      <label class="fld">Expected date<input type="date" value="2026-12-24"></label>`
  };
  screens['purchase-orders'] = {
    title: 'Purchase orders',
    render: () => `
    <div class="head"><div><h1>Purchase orders</h1><div class="sub">Order from suppliers, receive goods into stock, match their e-invoice</div></div>
      <div class="actions"><button class="btn primary" data-drawer="po">${icon('plus', 16)} New purchase order</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Open orders</div><div class="v">3</div><div class="s">AED 14,950</div></div><div class="card kpi"><div class="k">Arriving this week</div><div class="v">2</div></div>
      <div class="card kpi"><div class="k">Waiting for supplier invoice</div><div class="v">1</div></div><div class="card kpi"><div class="k">Price differences</div><div class="v" style="color:var(--ok)">0</div><div class="s">PO, goods and invoice agree</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>PO</th><th>Supplier</th><th>Ordered</th><th>Expected</th><th class="num">Total (AED)</th><th>Status</th><th>Supplier e-invoice</th><th></th></tr></thead><tbody id="poBody">
      ${POS.map((p, i) => `<tr><td><b>${p[0]}</b></td><td>${p[1]}</td><td class="muted">${p[2]}</td><td class="muted">${p[3]}</td><td class="num">${fmt(p[4])}</td><td>${poChip(p[5])}</td><td class="small muted">${p[6]}</td>
        <td style="white-space:nowrap">${p[5] === 'Sent' || p[5] === 'Partly received' ? `<button class="btn sm primary" data-recv="${i}">Receive goods</button>` : p[5] === 'Draft' ? `<button class="btn sm" data-sendpo="${i}">Send</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div></div>`,
    mount: (v) => v.querySelector('#poBody').addEventListener('click', (e) => {
      const r = e.target.closest('[data-recv]'), s = e.target.closest('[data-sendpo]');
      if (r) { r.closest('tr').children[5].innerHTML = poChip('Received'); r.remove(); toast('Goods received · stock levels updated'); }
      if (s) { s.closest('tr').children[5].innerHTML = poChip('Sent'); s.remove(); toast('Purchase order emailed to the supplier'); }
    })
  };
})();
