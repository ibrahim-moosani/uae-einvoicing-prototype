/* Company app screens (what a shop / company uses every day). Sample data only. */
(function () {
  const { screens, drawers, icon, esc, fmt, fmt0, toast } = App;
  const B = () => App.brand();

  const STATUS = { Delivered: 'ok', Waiting: 'info', Rejected: 'bad', Draft: 'grey' };
  const chip = (s) => `<span class="chip ${STATUS[s] || 'grey'}">${s}</span>`;

  const INVOICES = [
    ['INV-2026-0148', 'Emirates Office Supplies', '100 3812 4470 0003', '17 Dec', 4725, 'Delivered'],
    ['INV-2026-0147', 'Gulf Star Hospitality', '100 5521 9083 0003', '17 Dec', 12600, 'Rejected', 'Buyer TRN not registered on the e-invoicing network yet.'],
    ['INV-2026-0146', 'Marina Fresh Foods', '100 7740 1265 0003', '16 Dec', 2310, 'Waiting'],
    ['INV-2026-0145', 'Desert Rose Contracting', '100 2096 3318 0003', '16 Dec', 38955, 'Delivered'],
    ['INV-2026-0144', 'Palm Tech Solutions', '100 6634 0127 0003', '15 Dec', 8190, 'Delivered'],
    ['INV-2026-0143', 'Blue Lagoon Hotels', '100 4418 7752 0003', '15 Dec', 15750, 'Waiting'],
    ['INV-2026-0142', 'Al Wasl Auto Parts', '100 8823 5501 0003', '14 Dec', 6982.5, 'Delivered'],
    ['INV-2026-0141', 'Creek Side Catering', '100 1157 6643 0003', '14 Dec', 3465, 'Delivered'],
    ['INV-2026-0139', 'Sahara Building Materials', '100 9902 3376 0003', '14 Dec', 21420, 'Rejected', 'Line 2 has no VAT category.'],
    ['INV-2026-0138', 'Jumeirah Print House', '100 3367 8810 0003', '13 Dec', 1890, 'Delivered'],
    ['INV-2026-0150', 'Marina Fresh Foods', '100 7740 1265 0003', '17 Dec', 980, 'Draft']
  ];
  const invRow = (r, withTrn) => `<tr class="click" data-go="invoice"><td><a href="#invoice" style="font-weight:600;text-decoration:none">${r[0]}</a></td>
    <td>${r[1]}${r[6] ? `<span class="err">${r[6]}</span>` : ''}</td>${withTrn ? `<td class="muted" style="font-variant-numeric:tabular-nums">${r[2]}</td>` : ''}
    <td class="muted">${r[3]}</td><td class="num">${fmt(r[4])}</td><td>${chip(r[5])}</td></tr>`;

  /* ---------------- Dashboard ---------------- */
  screens.dashboard = {
    title: 'Dashboard',
    render: () => `
    <div class="head"><div><h1>Good morning, Fatima</h1><div class="sub">${esc(B().name)} · December 2026</div></div>
      <div class="actions"><a class="btn" href="#import">Import from Excel</a><a class="btn primary" href="#new-invoice">${icon('plus', 16)} New invoice</a></div></div>
    <div class="banner ok"><div class="round-icon" style="background:var(--ok);color:#fff">${icon('check', 20)}</div>
      <div style="flex:1 1 320px"><div style="font-weight:700;font-size:15px">You're ready for UAE e-invoicing</div>
      <div>Every invoice is checked, sent through your accredited service provider and reported to the FTA automatically.</div></div>
      <div style="text-align:end"><div style="font-size:22px;font-weight:700">196 days</div><div class="small">until mandatory go-live, 1 Jul 2027</div></div></div>
    <div class="grid g4">
      <div class="card kpi"><div class="k">Sales this month</div><div class="v">AED 386,240</div><div class="s">+12% vs November</div></div>
      <div class="card kpi"><div class="k">E-invoices sent</div><div class="v">148</div><div class="s">141 delivered · 5 waiting</div></div>
      <div class="card kpi"><div class="k">Outstanding (unpaid)</div><div class="v">AED 92,410</div><div class="s">AED 18,300 overdue</div></div>
      <div class="card kpi" style="border-color:#FECACA"><div class="k">Rejected</div><div class="v" style="color:var(--bad)">2</div><div class="s" style="color:var(--bad);font-weight:600">Need your action</div></div>
    </div>
    <div class="row">
      <div class="card col-2"><div class="card-head"><h2>Sales — last 6 months (AED thousands)</h2><a href="#reports" style="font-weight:600;text-decoration:none">Reports</a></div>
        <div style="padding:0 20px 20px"><div class="bars">
          ${[['Jul', 252], ['Aug', 281], ['Sep', 264], ['Oct', 310], ['Nov', 344], ['Dec', 386]].map(([m, v]) => `<div class="b"><span style="font-weight:600;color:var(--ink)">${v}</span><i style="height:${v / 4.2}px"></i><span>${m}</span></div>`).join('')}
        </div></div></div>
      <div class="col-1 stack"><h2 class="section-title">Needs your attention</h2>
        <div class="card pad stack" style="gap:8px"><div class="small" style="color:var(--bad);font-weight:600">INV-2026-0147 · Gulf Star Hospitality</div>
          <div>The buyer's TRN isn't on the e-invoicing network yet. Check the TRN, or send the PDF copy while they get set up.</div>
          <a class="btn sm" style="align-self:flex-start" href="#invoice">Fix invoice</a></div>
        <div class="card pad stack" style="gap:8px"><div class="small" style="color:var(--warn);font-weight:600">2 received invoices to approve</div>
          <div>Suppliers sent e-invoices worth AED 14,630. Approve them to claim input VAT.</div>
          <a class="btn sm" style="align-self:flex-start" href="#purchases">Review</a></div>
        <div class="card pad stack" style="gap:8px"><div class="small" style="color:var(--warn);font-weight:600">3 items low or out of stock</div>
          <div>Toner, whiteboards and desk lamps need reordering.</div>
          <a class="btn sm" style="align-self:flex-start" href="#inventory">Open stock</a></div>
      </div>
    </div>
    <div class="card"><div class="card-head"><h2>Recent invoices</h2><a href="#invoices" style="font-weight:600;text-decoration:none">View all</a></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th class="num">Amount (AED)</th><th>Status</th></tr></thead>
      <tbody>${INVOICES.slice(0, 6).map((r) => invRow(r, false)).join('')}</tbody></table></div></div>
    <div class="proto-note">Prototype with sample data. Click anything that looks clickable.</div>`
  };

  /* ---------------- Invoices list ---------------- */
  let invFilter = 'All';
  screens.invoices = {
    title: 'Invoices',
    render: () => `
    <div class="head"><div><h1>Invoices</h1><div class="sub">Every sales invoice and its e-invoicing status</div></div>
      <div class="actions"><button class="btn" data-toast="Exported 148 invoices to Excel">Export</button><a class="btn primary" href="#new-invoice">${icon('plus', 16)} New invoice</a></div></div>
    <div class="head"><div class="tabs" id="invTabs" role="group" aria-label="Filter by status">
      ${['All', 'Delivered', 'Waiting', 'Rejected', 'Draft'].map((t) => `<button data-f="${t}" class="${t === invFilter ? 'on' : ''}" aria-pressed="${t === invFilter}">${t}</button>`).join('')}</div>
      <div class="actions"><select class="input" style="width:auto" aria-label="Period"><option>This month</option><option>Last month</option><option>This quarter</option></select>
      <select class="input" style="width:auto" aria-label="Type"><option>All types</option><option>Tax invoices</option><option>Credit notes</option></select></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Invoice</th><th>Customer</th><th>Buyer TRN</th><th>Date</th><th class="num">Amount (AED)</th><th>Status</th></tr></thead>
      <tbody id="invBody"></tbody></table></div><div class="tbl-foot"><span id="invCount"></span><span>Page 1 of 15</span></div></div>`,
    mount: (v) => {
      const draw = () => {
        const rows = INVOICES.filter((r) => invFilter === 'All' || r[5] === invFilter);
        v.querySelector('#invBody').innerHTML = rows.map((r) => invRow(r, true)).join('');
        v.querySelector('#invCount').textContent = `Showing ${rows.length} invoices · sample data`;
        v.querySelectorAll('#invTabs button').forEach((b) => { b.classList.toggle('on', b.dataset.f === invFilter); b.setAttribute('aria-pressed', b.dataset.f === invFilter); });
      };
      v.querySelector('#invTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { invFilter = b.dataset.f; draw(); } });
      draw();
    }
  };

  /* ---------------- Invoice detail ---------------- */
  screens.invoice = {
    title: 'Invoice INV-2026-0148',
    render: () => {
      const b = B();
      return `
    <a href="#invoices" style="font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px">${icon('back', 16, 'class="flip"')} All invoices</a>
    <div class="head"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h1>INV-2026-0148</h1><span class="chip ok" style="font-size:13px">Delivered &amp; reported</span></div>
      <div class="actions"><button class="btn" data-toast="PDF downloaded">Download PDF</button><button class="btn" data-toast="PINT-AE XML downloaded">Download XML</button>
      <button class="btn" data-drawer="payment">Record payment</button><a class="btn dark" href="#new-invoice">Credit note</a></div></div>
    <div class="row">
      <div class="card col-2" style="padding:32px;display:flex;flex-direction:column;gap:26px">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px">
          <div style="display:flex;gap:14px;align-items:center">${App.logoTile(56)}<div><div style="font-size:20px;font-weight:700">Tax Invoice</div><div class="muted" lang="ar" dir="rtl">فاتورة ضريبية</div></div></div>
          <div style="display:grid;grid-template-columns:auto auto;gap:4px 16px;font-size:13px"><span class="muted">Invoice no.</span><b>INV-2026-0148</b><span class="muted">Issue date</span><span>17 Dec 2026</span><span class="muted">Due date</span><span>16 Jan 2027</span></div></div>
        <div class="grid g2">
          <div><div class="small muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.04em">Seller</div><b>${esc(b.name)}</b><div>${esc(b.address)}</div><div>TRN ${esc(b.trn)}</div></div>
          <div><div class="small muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.04em">Buyer</div><b>Emirates Office Supplies LLC</b><div>Warehouse 7, Al Quoz 3, Dubai</div><div>TRN 100 3812 4470 0003</div></div></div>
        <div class="tbl-wrap"><table class="t"><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">VAT</th><th class="num">Amount (AED)</th></tr></thead><tbody>
          <tr><td>A4 copy paper, 80gsm (box of 5 reams)</td><td class="num">30</td><td class="num">85.00</td><td class="num">5%</td><td class="num">2,550.00</td></tr>
          <tr><td>Office chair, ergonomic mesh</td><td class="num">4</td><td class="num">420.00</td><td class="num">5%</td><td class="num">1,680.00</td></tr>
          <tr><td>Delivery and installation</td><td class="num">1</td><td class="num">270.00</td><td class="num">5%</td><td class="num">270.00</td></tr></tbody>
          <tfoot><tr><td></td><td></td><td></td><td class="num muted">Subtotal</td><td class="num">4,500.00</td></tr><tr><td></td><td></td><td></td><td class="num muted">VAT 5%</td><td class="num">225.00</td></tr>
          <tr><td></td><td></td><td></td><td class="num"><b>Total</b></td><td class="num"><b>AED 4,725.00</b></td></tr></tfoot></table></div>
        <div class="small muted">${esc(b.footer)}</div>
      </div>
      <div class="col-1 stack">
        <div class="card pad stack"><h2>E-invoicing status</h2><ol class="timeline">
          ${[['Created', '17 Dec 2026, 10:02 · by Fatima K.'], ['Checked', 'All PINT-AE rules passed · 0 errors'], ['Sent to service provider', '10:02 · accepted for delivery'], ['Delivered to buyer', '10:03 · via the Peppol network'], ['Reported to FTA', '10:03 · tax data shared']]
            .map(([t, n], i, a) => `<li><div class="rail"><div class="node">${icon('check', 13, 'style="color:#fff;stroke-width:3"')}</div>${i < a.length - 1 ? '<div class="bar"></div>' : ''}</div><div class="txt"><b>${t}</b><div class="small muted">${n}</div></div></li>`).join('')}</ol></div>
        <div class="card pad"><h2 style="margin-bottom:8px">Payment</h2><div class="kv"><span>Status</span><span class="chip warn">Unpaid · due in 30 days</span></div><div class="kv"><span>Reminder</span><span>Auto email on due date</span></div></div>
        <div class="card pad"><h2 style="margin-bottom:8px">Network references</h2><div class="kv"><span>Service provider</span><b>[ASP partner]</b></div><div class="kv"><span>ASP message ID</span><span>[from ASP]</span></div><div class="kv"><span>Format</span><span>PINT-AE (UBL 2.1)</span></div></div>
      </div></div>`;
    }
  };

  /* ---------------- New invoice (live totals) ---------------- */
  let lines = [{ d: 'A4 copy paper, 80gsm (box of 5 reams)', q: 40, p: 85, v: 5 }, { d: 'Office chair, ergonomic mesh', q: 6, p: 420, v: 5 }, { d: 'Delivery and installation', q: 1, p: 250, v: 5 }];
  screens['new-invoice'] = {
    title: 'New invoice',
    render: () => `
    <div class="head"><div><h1>New tax invoice</h1><div class="sub">INV-2026-0151 · numbering is automatic</div></div>
      <div class="actions"><button class="btn" data-toast="Draft saved">Save draft</button><button class="btn" data-toast="Preview opened">Preview</button><button class="btn primary" id="sendBtn">${icon('send', 16)} Validate &amp; send</button></div></div>
    <div class="row"><div class="col-2 stack" style="gap:20px">
      <div class="card pad stack"><h2>Customer</h2>
        <div class="grid g2"><label class="fld">Customer<select id="cust"><option>Emirates Office Supplies LLC</option><option>Gulf Star Hospitality</option><option>Marina Fresh Foods</option></select></label>
        <label class="fld">Buyer TRN<input id="trn" value="100 3812 4470 0003"></label></div>
        <div id="netMsg" class="banner ok" style="padding:10px 14px;gap:10px">${icon('check', 16)} <span><b>Buyer found on the e-invoicing network.</b> This invoice will be delivered electronically.</span></div>
        <div class="grid g4"><label class="fld">Currency<select id="invCur" onchange="App.toast(this.value==='AED'?'Invoice in AED':'Invoice in '+this.value+' · VAT also shown in AED')"><option>AED</option><option>USD</option><option>EUR</option><option>SAR</option></select></label><label class="fld">Invoice date<input type="date" value="2026-12-17"></label><label class="fld">Payment terms<select><option>Net 30</option><option>Net 15</option><option>Due on receipt</option></select></label><label class="fld">PO number (optional)<input placeholder="e.g. PO-5521"></label></div></div>
      <div class="card"><div class="card-head"><h2>Items</h2><span class="small muted">Change quantity, price or VAT to see totals update</span></div>
        <div class="tbl-wrap"><table class="t"><thead><tr><th style="width:44%">Description</th><th>Qty</th><th>Unit price</th><th>VAT</th><th class="num">Line total</th><th></th></tr></thead><tbody id="lines"></tbody></table></div>
        <div style="padding:12px 20px 18px"><button class="btn" id="addLine" style="border-style:dashed;color:var(--brand)">${icon('plus', 16)} Add item</button></div></div>
      <div class="card pad"><label class="fld">Notes to customer<textarea>Payment by bank transfer to the account shown on this invoice.</textarea></label></div>
    </div>
    <div class="col-1 stack" style="gap:20px">
      <div class="card pad stack"><h2>Summary</h2><div class="kv"><span>Subtotal</span><span id="sub"></span></div><div class="kv"><span>VAT</span><span id="vat"></span></div>
        <div style="height:1px;background:var(--line)"></div><div class="kv" style="font-size:18px;font-weight:700"><span style="color:var(--ink)">Total</span><span id="tot"></span></div></div>
      <div class="card pad stack"><h2>Ready-to-send check</h2><div id="checks" class="stack" style="gap:8px"></div>
        <div class="small muted">On send we build the PINT-AE file, pass it to your service provider, and track delivery and FTA reporting for you.</div></div>
    </div></div>`,
    mount: (v) => {
      const body = v.querySelector('#lines');
      const draw = () => {
        let sub = 0, vat = 0;
        body.innerHTML = lines.map((l, i) => {
          const t = (+l.q || 0) * (+l.p || 0); sub += t; vat += t * (+l.v) / 100;
          return `<tr><td><input class="input" data-i="${i}" data-k="d" value="${esc(l.d)}" aria-label="Description"></td>
          <td><input class="input" style="width:80px" type="number" min="0" data-i="${i}" data-k="q" value="${l.q}" aria-label="Quantity"></td>
          <td><input class="input" style="width:110px" type="number" min="0" step="0.01" data-i="${i}" data-k="p" value="${l.p}" aria-label="Unit price"></td>
          <td><select class="input" style="width:auto" data-i="${i}" data-k="v" aria-label="VAT"><option value="5" ${l.v == 5 ? 'selected' : ''}>Standard 5%</option><option value="0" ${l.v == 0 ? 'selected' : ''}>Zero-rated 0%</option><option value="-1" ${l.v == -1 ? 'selected' : ''}>Exempt</option></select></td>
          <td class="num" style="font-weight:600">${fmt(t)}</td><td><button class="icon-btn" style="width:32px;height:32px" data-del="${i}" aria-label="Remove line">${icon('x', 14)}</button></td></tr>`;
        }).join('');
        vat = lines.reduce((a, l) => a + ((+l.q || 0) * (+l.p || 0) * Math.max(0, +l.v) / 100), 0);
        v.querySelector('#sub').textContent = 'AED ' + fmt(sub);
        v.querySelector('#vat').textContent = 'AED ' + fmt(vat);
        v.querySelector('#tot').textContent = 'AED ' + fmt(sub + vat);
        const okDesc = lines.every((l) => l.d.trim());
        v.querySelector('#checks').innerHTML = [['Seller and buyer TRN valid', true], ['Buyer on e-invoicing network', true], ['Every item has a description', okDesc], ['Every item has a VAT category', true], ['Totals and VAT add up', true]]
          .map(([t, ok]) => `<div style="display:flex;gap:10px;align-items:center"><span class="${ok ? 'check' : 'cross'}" style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? '✓' : '!'}</span><span>${t}</span></div>`).join('');
      };
      body.addEventListener('change', (e) => { const t = e.target; if (t.dataset.k) { lines[t.dataset.i][t.dataset.k] = t.value; draw(); } });
      body.addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) { lines.splice(+b.dataset.del, 1); draw(); } });
      v.querySelector('#addLine').addEventListener('click', () => { lines.push({ d: '', q: 1, p: 0, v: 5 }); draw(); });
      v.querySelector('#cust').addEventListener('change', (e) => {
        const gs = e.target.value.startsWith('Gulf');
        v.querySelector('#trn').value = gs ? '100 5521 9083 0003' : e.target.value.startsWith('Marina') ? '100 7740 1265 0003' : '100 3812 4470 0003';
        const m = v.querySelector('#netMsg');
        m.className = 'banner ' + (gs ? 'warn' : 'ok');
        m.innerHTML = gs ? `${icon('help', 16)} <span><b>Buyer not on the e-invoicing network yet.</b> We'll send the e-invoice to the fallback route and email a PDF copy.</span>`
          : `${icon('check', 16)} <span><b>Buyer found on the e-invoicing network.</b> This invoice will be delivered electronically.</span>`;
      });
      v.querySelector('#sendBtn').addEventListener('click', () => { toast('Invoice checked and sent to your service provider'); setTimeout(() => { location.hash = 'invoice'; }, 700); });
      draw();
    }
  };

  /* ---------------- Customers ---------------- */
  drawers.customer = {
    title: 'Add customer', cta: 'Save customer', done: 'Customer saved and checked on the e-invoicing network',
    body: `<label class="fld">Company name<input placeholder="e.g. Blue Lagoon Hotels LLC"></label><label class="fld">TRN<input placeholder="15 digits"><span class="hint">We check the TRN and network registration automatically.</span></label>
      <label class="fld">Email for invoices<input type="email" placeholder="accounts@company.ae"></label><label class="fld">Emirate<select><option>Dubai</option><option>Abu Dhabi</option><option>Sharjah</option><option>Ajman</option><option>Umm Al Quwain</option><option>Ras Al Khaimah</option><option>Fujairah</option></select></label>
      <label class="fld">Payment terms<select><option>Net 30</option><option>Net 15</option><option>Due on receipt</option></select></label>`
  };
  screens.customers = {
    title: 'Customers',
    render: () => `
    <div class="head"><div><h1>Customers</h1><div class="sub">82 customers · 74 on the e-invoicing network</div></div>
      <div class="actions"><a class="btn" href="#import">Import</a><button class="btn primary" data-drawer="customer">${icon('plus', 16)} Add customer</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">On e-invoicing network</div><div class="v" style="color:var(--ok)">74</div></div><div class="card kpi"><div class="k">Not registered yet</div><div class="v" style="color:var(--warn)">8</div><div class="s">They get PDF + fallback e-invoice</div></div>
      <div class="card kpi"><div class="k">Total receivable</div><div class="v">AED 92,410</div></div><div class="card kpi"><div class="k">Overdue</div><div class="v" style="color:var(--bad)">AED 18,300</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Customer</th><th>TRN</th><th>Emirate</th><th>E-invoicing network</th><th class="num">Invoices</th><th class="num">Balance (AED)</th></tr></thead><tbody>
      ${[['Desert Rose Contracting', '100 2096 3318 0003', 'Dubai', 1, 31, 38955], ['Gulf Star Hospitality', '100 5521 9083 0003', 'Abu Dhabi', 0, 12, 12600], ['Blue Lagoon Hotels', '100 4418 7752 0003', 'Dubai', 1, 18, 15750], ['Emirates Office Supplies', '100 3812 4470 0003', 'Dubai', 1, 44, 4725], ['Sahara Building Materials', '100 9902 3376 0003', 'Sharjah', 1, 9, 21420], ['Marina Fresh Foods', '100 7740 1265 0003', 'Dubai', 1, 27, 2310], ['Creek Side Catering', '100 1157 6643 0003', 'Ajman', 0, 6, 0]]
        .map((c) => `<tr><td><b>${c[0]}</b></td><td class="muted">${c[1]}</td><td>${c[2]}</td><td>${c[3] ? '<span class="chip ok">Registered</span>' : '<span class="chip warn">Not yet · PDF fallback</span>'}</td><td class="num">${c[4]}</td><td class="num">${fmt(c[5])}</td></tr>`).join('')}
    </tbody></table></div><div class="tbl-foot"><span>Showing 7 of 82</span><span>Page 1 of 12</span></div></div>`
  };

  /* ---------------- Products ---------------- */
  drawers.product = {
    title: 'Add product or service', cta: 'Save item', done: 'Item saved',
    body: `<label class="fld">Name<input placeholder="e.g. A4 copy paper 80gsm"></label><label class="fld">SKU / code<input placeholder="Optional"></label>
      <div class="grid g2"><label class="fld">Unit<select><option>Piece</option><option>Box</option><option>Kg</option><option>Hour</option><option>Service</option></select></label><label class="fld">Price (AED, excl. VAT)<input type="number" placeholder="0.00"></label></div>
      <label class="fld">VAT category<select><option>Standard rated 5%</option><option>Zero rated 0%</option><option>Exempt</option><option>Out of scope</option></select></label>
      <label class="fld">Track stock<select><option>No</option><option>Yes</option></select></label>`
  };
  screens.products = {
    title: 'Products & services',
    render: () => `
    <div class="head"><div><h1>Products &amp; services</h1><div class="sub">Items you sell, with their VAT category</div></div>
      <div class="actions"><a class="btn" href="#import">Import</a><button class="btn primary" data-drawer="product">${icon('plus', 16)} Add item</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Item</th><th>SKU</th><th>Unit</th><th class="num">Price (AED)</th><th>VAT category</th><th class="num">In stock</th></tr></thead><tbody>
      ${[['A4 copy paper, 80gsm (5 reams)', 'PAP-A4-80', 'Box', 85, 'Standard 5%', '412'], ['Office chair, ergonomic mesh', 'CHR-ERG-01', 'Piece', 420, 'Standard 5%', '36'], ['Toner cartridge, black', 'TON-BK-26', 'Piece', 195, 'Standard 5%', '8 · low'], ['Delivery and installation', 'SRV-DEL', 'Service', 250, 'Standard 5%', '—'], ['Export shipment handling', 'SRV-EXP', 'Service', 600, 'Zero-rated 0%', '—'], ['Filing cabinet, 4 drawer', 'CAB-4D', 'Piece', 780, 'Standard 5%', '14']]
        .map((p) => `<tr><td><b>${p[0]}</b></td><td class="muted">${p[1]}</td><td>${p[2]}</td><td class="num">${fmt(p[3])}</td><td><span class="chip ${p[4].startsWith('Zero') ? 'info' : 'grey'}">${p[4]}</span></td><td class="num" style="${p[5].includes('low') ? 'color:var(--bad);font-weight:600' : ''}">${p[5]}</td></tr>`).join('')}
    </tbody></table></div></div>`
  };

  /* ---------------- Received (purchase) invoices ---------------- */
  screens.purchases = {
    title: 'Received invoices',
    render: () => `
    <div class="head"><div><h1>Received invoices</h1><div class="sub">E-invoices your suppliers sent you through the network</div></div>
      <div class="actions"><button class="btn" data-toast="Exported to Excel">Export</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">To approve</div><div class="v" style="color:var(--warn)">2</div><div class="s">AED 14,630</div></div><div class="card kpi"><div class="k">Input VAT this quarter</div><div class="v">AED 9,842</div><div class="s">Recoverable</div></div>
      <div class="card kpi"><div class="k">Received this month</div><div class="v">37</div></div><div class="card kpi"><div class="k">Disputed</div><div class="v">1</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Supplier invoice</th><th>Supplier</th><th>Received</th><th class="num">Amount (AED)</th><th class="num">VAT</th><th>Status</th><th></th></tr></thead><tbody id="pBody">
      ${[['SUP-88213', 'Global Paper Trading FZE', '17 Dec', 9450, 450, 'New'], ['DX-2026-1190', 'Dubai Express Logistics', '16 Dec', 5180, 246.67, 'New'], ['FUR-4471', 'Comfort Seating LLC', '12 Dec', 16800, 800, 'Approved'], ['TEL-12/26', 'Emirates Telecom Services', '10 Dec', 1365, 65, 'Approved'], ['SUP-87990', 'Global Paper Trading FZE', '5 Dec', 2100, 100, 'Disputed']]
        .map((p, i) => `<tr><td><b>${p[0]}</b></td><td>${p[1]}</td><td class="muted">${p[2]}</td><td class="num">${fmt(p[3])}</td><td class="num">${fmt(p[4])}</td><td>${p[5] === 'New' ? '<span class="chip warn">To approve</span>' : p[5] === 'Approved' ? '<span class="chip ok">Approved</span>' : '<span class="chip bad">Disputed</span>'}</td>
        <td>${p[5] === 'New' ? `<button class="btn sm primary" data-approve="${i}">Approve</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div></div>`,
    mount: (v) => v.querySelector('#pBody').addEventListener('click', (e) => {
      const b = e.target.closest('[data-approve]'); if (!b) return;
      b.closest('tr').children[5].innerHTML = '<span class="chip ok">Approved</span>'; b.remove(); toast('Approved · input VAT added to this quarter');
    })
  };

  /* ---------------- VAT & reports ---------------- */
  screens.reports = {
    title: 'VAT & reports',
    render: () => `
    <div class="head"><div><h1>VAT &amp; reports</h1><div class="sub">Q4 2026 (1 Oct – 31 Dec) · figures update as you invoice</div></div>
      <div class="actions"><select class="input" style="width:auto" aria-label="Period"><option>Q4 2026</option><option>Q3 2026</option></select><button class="btn" data-toast="VAT summary exported to Excel">Export Excel</button><button class="btn primary" data-toast="VAT return worksheet PDF downloaded">VAT return worksheet</button></div></div>
    <div class="grid g3"><div class="card kpi"><div class="k">Output VAT (on sales)</div><div class="v">AED 49,630</div></div><div class="card kpi"><div class="k">Input VAT (on purchases)</div><div class="v">AED 9,842</div></div>
      <div class="card kpi" style="border-color:var(--brand)"><div class="k">Net VAT payable</div><div class="v" style="color:var(--brand)">AED 39,788</div><div class="s">Due with your return by 28 Jan 2027</div></div></div>
    <div class="row"><div class="card col-2"><div class="card-head"><h2>VAT return summary</h2><span class="chip grey">Worksheet — check before filing on EmaraTax</span></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Box</th><th>Description</th><th class="num">Amount (AED)</th><th class="num">VAT (AED)</th></tr></thead><tbody>
        <tr><td>1a</td><td>Standard-rated supplies — Abu Dhabi</td><td class="num">77,600.00</td><td class="num">3,880.00</td></tr>
        <tr><td>1b</td><td>Standard-rated supplies — Dubai</td><td class="num">812,400.00</td><td class="num">40,620.00</td></tr>
        <tr><td>1c</td><td>Standard-rated supplies — Sharjah</td><td class="num">102,600.00</td><td class="num">5,130.00</td></tr>
        <tr><td>4</td><td>Zero-rated supplies</td><td class="num">18,000.00</td><td class="num">0.00</td></tr>
        <tr><td>5</td><td>Exempt supplies</td><td class="num">0.00</td><td class="num">0.00</td></tr>
        <tr><td>9</td><td>Standard-rated expenses</td><td class="num">196,840.00</td><td class="num">9,842.00</td></tr>
        <tr><td><b>14</b></td><td><b>Net VAT payable</b></td><td></td><td class="num"><b>39,788.00</b></td></tr></tbody></table></div></div>
      <div class="col-1 stack"><h2 class="section-title">Other reports</h2>
        ${['Sales by customer', 'Sales by product', 'Aged receivables', 'E-invoice delivery report', 'Received invoices & input VAT'].map((r) => `<button class="card pad" style="text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;font:inherit;font-weight:600" data-toast="${r} report opens here">${r}<span class="muted">›</span></button>`).join('')}
      </div></div>`
  };

  /* ---------------- Import from Excel ---------------- */
  screens.import = {
    title: 'Import from Excel',
    render: () => `
    <div class="head"><div><h1>Import invoices from Excel</h1><div class="sub">Keep working in your spreadsheet. We turn each row into a compliant e-invoice.</div></div>
      <div class="actions"><button class="btn" data-toast="Template downloaded">Download template</button></div></div>
    <ol class="steps"><li class="done">✓ 1 Upload file</li><li class="done">✓ 2 Match columns</li><li class="now" aria-current="step">3 Review</li><li>4 Send</li></ol>
    <div class="drop"><div class="round-icon" style="background:#DCFCE7;color:#15803D;border-radius:10px">${icon('doc', 20)}</div><div style="flex:1"><b>december-sales.xlsx</b><div class="muted">24 rows · 8 columns matched automatically</div></div><label class="btn">Replace file<input type="file" accept=".xlsx,.xls,.csv" hidden></label></div>
    <div class="row"><div class="card col-1"><div class="card-head"><h2>Column matching</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Your Excel column</th><th>Invoice field</th><th>Match</th></tr></thead><tbody>
      ${[['Bill No', 'Invoice number'], ['Date', 'Issue date'], ['Client', 'Buyer name'], ['Client TRN', 'Buyer TRN'], ['Item', 'Item description'], ['Qty', 'Quantity'], ['Rate', 'Unit price (excl. VAT)'], ['VAT %', 'VAT category and rate']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td><td class="check">Auto</td></tr>`).join('')}</tbody></table></div></div>
      <div class="col-1 stack"><div class="grid" style="grid-template-columns:1fr 1fr"><div class="card kpi"><div class="k">Ready to send</div><div class="v" style="color:var(--ok)">22</div></div><div class="card kpi" style="border-color:#FECACA"><div class="k">Need fixing</div><div class="v" style="color:var(--bad)">2</div></div></div>
        <div class="card pad stack"><h2>Fix before sending</h2>
          <div class="stack" style="gap:6px"><div class="small" style="color:var(--bad);font-weight:600">Row 9 · Bill No 1187 · Creek Side Catering</div><div>Client TRN has 14 digits. A UAE TRN has 15.</div><label class="fld">Correct TRN<input value="100 1157 6643 003"></label></div>
          <div class="stack" style="gap:6px"><div class="small" style="color:var(--bad);font-weight:600">Row 17 · Bill No 1195 · Al Wasl Auto Parts</div><div>VAT % is empty. Pick a category for this item.</div><label class="fld">VAT category<select><option>Choose…</option><option>Standard rated 5%</option><option>Zero rated 0%</option><option>Exempt</option></select></label></div></div>
        <div class="actions" style="justify-content:flex-end"><a class="btn" href="#dashboard">Cancel</a><button class="btn primary" id="sendAll">Send 22 invoices</button></div></div></div>`,
    mount: (v) => v.querySelector('#sendAll').addEventListener('click', () => { toast('22 invoices queued for sending'); setTimeout(() => { location.hash = 'invoices'; }, 700); })
  };
})();
