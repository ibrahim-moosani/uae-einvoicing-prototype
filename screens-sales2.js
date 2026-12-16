/* POS, quotations → orders → delivery → invoice, recurring invoices, customer portal, approvals. */
(function () {
  const { screens, drawers, icon, esc, fmt, toast } = App;

  /* ---------------- POS ---------------- */
  const POS_ITEMS = [
    ['A4 copy paper (5 reams)', 89.25, 'Paper'], ['Stapler, heavy duty', 36.75, 'Office'], ['Toner cartridge, black', 204.75, 'Printing'], ['Desk lamp, LED', 78.75, 'Office'],
    ['Whiteboard markers (4)', 18.90, 'Office'], ['Notebook A5', 12.60, 'Paper'], ['Office chair, ergonomic', 441.00, 'Furniture'], ['USB-C cable 1 m', 26.25, 'Tech'],
    ['Printer paper A3', 57.75, 'Paper'], ['Sticky notes (12)', 22.05, 'Office'], ['Wireless mouse', 63.00, 'Tech'], ['Filing box', 15.75, 'Office']
  ];
  let cart = [[0, 2], [1, 1]];
  let posCat = 'All', pay = 'Card';
  screens.pos = {
    title: 'Point of sale',
    render: () => `
    <div class="head"><div><h1>Point of sale</h1><div class="sub">Main branch · Counter 1 · Shift opened 08:00 by Priya S. · prices include VAT</div></div>
      <div class="actions"><button class="btn" data-toast="Sale held · resume it from Held sales">Hold sale</button><button class="btn dark" id="dayClose">Close day</button></div></div>
    <div class="pos">
      <div class="stack">
        <div style="display:flex;gap:10px;flex-wrap:wrap"><label class="search" style="flex:1 1 260px;background:var(--card)">${icon('search', 16)}<input id="posSearch" placeholder="Scan barcode or search item"></label>
          <div class="tabs" id="posCats">${['All', 'Paper', 'Office', 'Printing', 'Tech', 'Furniture'].map((c) => `<button data-c="${c}" class="${c === posCat ? 'on' : ''}">${c}</button>`).join('')}</div></div>
        <div class="pos-grid" id="posGrid"></div></div>
      <div class="card pos-cart"><div class="card-head"><h2>Current sale</h2><button class="btn sm" id="posClear">Clear</button></div>
        <div style="padding:0 16px"><select class="input" aria-label="Customer"><option>Walk-in customer</option><option>Emirates Office Supplies (B2B · e-invoice)</option><option>Marina Fresh Foods (B2B · e-invoice)</option></select></div>
        <div id="cartLines" class="stack" style="padding:12px 16px;gap:8px;flex:1;overflow:auto"></div>
        <div style="padding:14px 16px;border-top:1px solid var(--line)" class="stack">
          <div class="kv"><span>Subtotal (excl. VAT)</span><span id="pSub"></span></div><div class="kv"><span>VAT 5% (included)</span><span id="pVat"></span></div>
          <div class="kv" style="font-size:22px;font-weight:700"><span style="color:var(--ink)">Total</span><span id="pTot"></span></div>
          <div class="tabs" id="payTabs2" style="width:100%">${['Cash', 'Card', 'Split'].map((p) => `<button data-p="${p}" class="${p === pay ? 'on' : ''}" style="flex:1">${p}</button>`).join('')}</div>
          <button class="btn primary" id="charge" style="min-height:52px;font-size:16px;justify-content:center">Charge</button></div></div>
    </div>`,
    mount: (v) => {
      const draw = () => {
        const q = (v.querySelector('#posSearch').value || '').toLowerCase();
        v.querySelector('#posGrid').innerHTML = POS_ITEMS.map((it, i) => (posCat === 'All' || it[2] === posCat) && it[0].toLowerCase().includes(q)
          ? `<button class="pos-tile" data-add="${i}"><span class="pos-ic">${it[0].split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><b>${it[0]}</b><span class="muted">AED ${fmt(it[1])}</span></button>` : '').join('');
        let tot = 0;
        v.querySelector('#cartLines').innerHTML = cart.length ? cart.map(([i, n], k) => {
          const it = POS_ITEMS[i]; tot += it[1] * n;
          return `<div style="display:flex;align-items:center;gap:8px"><div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${it[0]}</b><span class="small muted">AED ${fmt(it[1])}</span></div>
            <button class="icon-btn" style="width:32px;height:32px" data-dec="${k}" aria-label="Less">−</button><b style="width:22px;text-align:center">${n}</b><button class="icon-btn" style="width:32px;height:32px" data-inc="${k}" aria-label="More">+</button>
            <b style="width:80px;text-align:end">${fmt(it[1] * n)}</b></div>`;
        }).join('') : '<div class="muted" style="text-align:center;padding:30px 0">Tap items to add them</div>';
        const vat = tot - tot / 1.05;
        v.querySelector('#pSub').textContent = 'AED ' + fmt(tot - vat); v.querySelector('#pVat').textContent = 'AED ' + fmt(vat); v.querySelector('#pTot').textContent = 'AED ' + fmt(tot);
        v.querySelector('#charge').textContent = tot ? `Charge AED ${fmt(tot)} · ${pay}` : 'Charge';
      };
      v.querySelector('#posGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (!b) return; const i = +b.dataset.add; const c = cart.find((x) => x[0] === i); c ? c[1]++ : cart.push([i, 1]); draw(); });
      v.querySelector('#cartLines').addEventListener('click', (e) => { const d = e.target.closest('[data-dec]'), u = e.target.closest('[data-inc]');
        if (u) cart[+u.dataset.inc][1]++; if (d) { const k = +d.dataset.dec; cart[k][1]--; if (!cart[k][1]) cart.splice(k, 1); } draw(); });
      v.querySelector('#posCats').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; posCat = b.dataset.c; v.querySelectorAll('#posCats button').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
      v.querySelector('#payTabs2').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; pay = b.dataset.p; v.querySelectorAll('#payTabs2 button').forEach((x) => x.classList.toggle('on', x === b)); draw(); });
      v.querySelector('#posSearch').addEventListener('input', draw);
      v.querySelector('#posClear').addEventListener('click', () => { cart = []; draw(); });
      v.querySelector('#charge').addEventListener('click', () => { if (!cart.length) return; toast('Paid · receipt printed · stock updated'); cart = []; draw(); });
      v.querySelector('#dayClose').addEventListener('click', () => toast('Day closed · 84 sales · AED 6,412.50 (cash 1,980 · card 4,432.50) · report emailed'));
      draw();
    }
  };

  /* ---------------- Quotations → sales orders → delivery → invoice ---------------- */
  const DOCS = {
    Quotations: [['QT-2026-0214', 'Blue Lagoon Hotels', '17 Dec', 'Valid to 31 Dec', 46200, 'Sent'], ['QT-2026-0213', 'Desert Rose Contracting', '16 Dec', 'Valid to 30 Dec', 18900, 'Accepted'], ['QT-2026-0211', 'Palm Tech Solutions', '12 Dec', 'Expired', 7350, 'Expired']],
    'Sales orders': [['SO-2026-0098', 'Desert Rose Contracting', '16 Dec', 'From QT-2026-0213', 18900, 'To deliver'], ['SO-2026-0097', 'Emirates Office Supplies', '15 Dec', 'Customer PO-5521', 4725, 'Delivered']],
    'Delivery notes': [['DN-2026-0131', 'Emirates Office Supplies', '17 Dec', 'From SO-2026-0097', 4725, 'Signed'], ['DN-2026-0130', 'Blue Lagoon Hotels', '15 Dec', 'From SO-2026-0094', 15750, 'Signed']]
  };
  const NEXT = { Sent: 'Mark accepted', Accepted: 'Convert to order', 'To deliver': 'Create delivery note', Delivered: 'Create invoice', Signed: 'Create invoice' };
  let qTab = 'Quotations';
  drawers.quote = {
    title: 'New quotation', cta: 'Save & send', done: 'Quotation QT-2026-0215 emailed as PDF',
    body: `<label class="fld">Customer<select><option>Blue Lagoon Hotels</option><option>Gulf Star Hospitality</option></select></label>
      <div class="grid g2"><label class="fld">Item<select><option>Office chair, ergonomic mesh</option><option>Filing cabinet, 4 drawer</option></select></label><label class="fld">Quantity<input type="number" value="40"></label></div>
      <div class="grid g2"><label class="fld">Price (AED)<input type="number" value="420"></label><label class="fld">Valid until<input type="date" value="2027-01-15"></label></div>
      <label class="fld">Terms<textarea>Delivery within 7 days of order. Prices exclude VAT.</textarea></label>`
  };
  screens.quotes = {
    title: 'Quotes & orders',
    render: () => `
    <div class="head"><div><h1>Quotes &amp; orders</h1><div class="sub">Quotation → sales order → delivery note → tax invoice, one click each</div></div>
      <div class="actions"><button class="btn primary" data-drawer="quote">${icon('plus', 16)} New quotation</button></div></div>
    <ol class="steps"><li class="done">1 Quotation</li><li class="done">2 Sales order</li><li class="done">3 Delivery note</li><li class="now">4 Tax invoice (e-invoice)</li></ol>
    <div class="grid g4"><div class="card kpi"><div class="k">Open quotations</div><div class="v">AED 46,200</div><div class="s">1 waiting for customer</div></div><div class="card kpi"><div class="k">Win rate (90 days)</div><div class="v">64%</div></div>
      <div class="card kpi"><div class="k">Orders to deliver</div><div class="v">1</div></div><div class="card kpi"><div class="k">Delivered, not invoiced</div><div class="v" style="color:var(--warn)">2</div></div></div>
    <div class="card"><div class="card-head"><div class="tabs" id="qTabs">${Object.keys(DOCS).map((t) => `<button data-t="${t}" class="${t === qTab ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Number</th><th>Customer</th><th>Date</th><th>Details</th><th class="num">Amount (AED)</th><th>Status</th><th></th></tr></thead><tbody id="qBody"></tbody></table></div></div>`,
    mount: (v) => {
      const chipC = (s) => (s === 'Accepted' || s === 'Delivered' || s === 'Signed' ? 'ok' : s === 'Expired' ? 'grey' : s === 'Invoiced' ? 'info' : 'warn');
      const draw = () => {
        v.querySelector('#qBody').innerHTML = DOCS[qTab].map((d, i) => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td><td class="muted">${d[2]}</td><td class="small muted">${d[3]}</td><td class="num">${fmt(d[4])}</td>
          <td><span class="chip ${chipC(d[5])}">${d[5]}</span></td><td style="white-space:nowrap">${NEXT[d[5]] ? `<button class="btn sm primary" data-n="${i}">${NEXT[d[5]]}</button>` : ''}</td></tr>`).join('');
        v.querySelectorAll('#qTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === qTab));
      };
      v.querySelector('#qTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { qTab = b.dataset.t; draw(); } });
      v.querySelector('#qBody').addEventListener('click', (e) => {
        const b = e.target.closest('[data-n]'); if (!b) return; const d = DOCS[qTab][+b.dataset.n]; const act = NEXT[d[5]];
        if (act === 'Create invoice') { toast('Invoice created from ' + d[0] + ' · opening it'); setTimeout(() => { location.hash = 'new-invoice'; }, 700); return; }
        d[5] = act === 'Mark accepted' ? 'Accepted' : act === 'Convert to order' ? 'Converted' : 'Delivered';
        toast(act + ' · done'); draw();
      });
      draw();
    }
  };

  /* ---------------- Recurring invoices ---------------- */
  const REC = [['Office cleaning contract', 'Blue Lagoon Hotels', 'Monthly · 1st', '1 Jan 2027', 3500, true], ['Printer lease', 'Palm Tech Solutions', 'Monthly · 15th', '15 Jan 2027', 850, true],
    ['Warehouse rent (sub-let)', 'Creek Side Catering', 'Quarterly', '1 Jan 2027', 12000, false], ['Annual maintenance', 'Desert Rose Contracting', 'Yearly · 1 Mar', '1 Mar 2027', 9600, true]];
  drawers.recurring = {
    title: 'New recurring invoice', cta: 'Start schedule', done: 'Schedule created · first invoice on 1 Jan 2027',
    body: `<label class="fld">Customer<select><option>Blue Lagoon Hotels</option><option>Marina Fresh Foods</option></select></label><label class="fld">Description<input value="Monthly service fee"></label>
      <div class="grid g2"><label class="fld">Amount (AED, excl. VAT)<input type="number" value="1500"></label><label class="fld">Repeat<select><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>Weekly</option></select></label></div>
      <div class="grid g2"><label class="fld">Start date<input type="date" value="2027-01-01"></label><label class="fld">End<select><option>Never</option><option>After 12 invoices</option><option>On a date</option></select></label></div>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked> Send automatically as an e-invoice</label>`
  };
  screens.recurring = {
    title: 'Recurring invoices',
    render: () => `
    <div class="head"><div><h1>Recurring invoices</h1><div class="sub">Contracts, rent and subscriptions are invoiced automatically</div></div>
      <div class="actions"><button class="btn primary" data-drawer="recurring">${icon('plus', 16)} New schedule</button></div></div>
    <div class="grid g3"><div class="card kpi"><div class="k">Active schedules</div><div class="v">4</div></div><div class="card kpi"><div class="k">Billed automatically per month</div><div class="v">AED 9,150</div></div><div class="card kpi"><div class="k">Next run</div><div class="v">1 Jan 2027</div><div class="s">2 invoices</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Schedule</th><th>Customer</th><th>Repeats</th><th>Next invoice</th><th class="num">Amount (AED)</th><th>Auto-send</th><th></th></tr></thead><tbody>
      ${REC.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td class="num">${fmt(r[4])}</td><td><button class="switch ${r[5] ? 'on' : ''}" aria-pressed="${r[5]}" aria-label="Auto-send ${r[0]}" data-sw></button></td>
        <td style="white-space:nowrap"><button class="btn sm" data-toast="Invoice created now for ${esc(r[1])}">Run now</button> <button class="btn sm" data-toast="Schedule paused">Pause</button></td></tr>`).join('')}
    </tbody></table></div></div>`,
    mount: (v) => v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }))
  };

  /* ---------------- Customer portal (what the buyer sees) ---------------- */
  screens.portal = {
    title: 'Customer portal',
    render: () => {
      const b = App.brand();
      return `
    <div class="banner warn"><b>Preview:</b>&nbsp;this is the page your customer opens from the invoice email or WhatsApp link. They don't need to sign up.</div>
    <div style="max-width:760px;margin:0 auto;width:100%" class="stack">
      <div style="display:flex;align-items:center;gap:12px">${App.logoTile(48)}<div><b style="font-size:17px">${esc(b.name)}</b><div class="small muted">Customer portal · Emirates Office Supplies LLC</div></div></div>
      <div class="card pad stack"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;align-items:center"><div><div class="muted">Amount due</div><div style="font-size:32px;font-weight:700">AED 7,705.00</div><div class="small muted">2 open invoices · next due 16 Jan 2027</div></div>
        <button class="btn primary" style="min-height:48px;font-size:16px" data-toast="Card payment page opens here (payment gateway)">Pay AED 7,705.00 now</button></div></div>
      <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Invoice</th><th>Date</th><th>Due</th><th class="num">Amount (AED)</th><th>Status</th><th></th></tr></thead><tbody>
        <tr><td><b>INV-2026-0148</b></td><td>17 Dec</td><td>16 Jan</td><td class="num">4,725.00</td><td><span class="chip warn">Unpaid</span></td><td><button class="btn sm" data-toast="PDF downloaded">PDF</button></td></tr>
        <tr><td><b>INV-2026-0112</b></td><td>3 Dec</td><td>5 Dec</td><td class="num">2,980.00</td><td><span class="chip bad">Overdue</span></td><td><button class="btn sm" data-toast="PDF downloaded">PDF</button></td></tr>
        <tr><td><b>INV-2026-0097</b></td><td>18 Nov</td><td>18 Dec</td><td class="num">6,300.00</td><td><span class="chip ok">Paid</span></td><td><button class="btn sm" data-toast="Receipt downloaded">Receipt</button></td></tr></tbody></table></div></div>
      <div class="grid g2"><button class="card pad" style="text-align:start;font:inherit;cursor:pointer" data-toast="Statement PDF downloaded"><b>Download statement</b><div class="small muted">All invoices and payments this year</div></button>
        <button class="card pad" style="text-align:start;font:inherit;cursor:pointer" data-toast="Message sent to ${esc(b.name)}"><b>Ask a question</b><div class="small muted">Message the accounts team</div></button></div>
    </div>`;
    }
  };

  /* ---------------- Approvals ---------------- */
  const APPR = [['Purchase order', 'PO-2026-0031 · Global Paper Trading FZE', 'AED 9,450.00', 'Ahmed R.', 'Over AED 5,000'], ['Credit note', 'CN-2026-0013 · Gulf Star Hospitality', 'AED 1,200.00', 'Priya S.', 'All credit notes'],
    ['Expense', 'Team dinner · Al Fanar Restaurant', 'AED 840.00', 'Omar H.', 'Entertainment'], ['Discount', 'INV draft · Blue Lagoon Hotels · 15% off', 'AED 6,930.00', 'Priya S.', 'Discount above 10%']];
  screens.approvals = {
    title: 'Approvals',
    render: () => `
    <div class="head"><div><h1>Approvals</h1><div class="sub">Things your team can't finish until a manager agrees</div></div></div>
    <div class="row"><div class="card col-2"><div class="card-head"><h2>Waiting for you</h2><span class="chip warn" id="apCount">${APPR.length} pending</span></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Type</th><th>What</th><th class="num">Amount</th><th>Requested by</th><th>Rule</th><th></th></tr></thead><tbody id="apBody">
        ${APPR.map((a, i) => `<tr><td><span class="chip grey">${a[0]}</span></td><td><b>${a[1]}</b></td><td class="num">${a[2]}</td><td>${a[3]}</td><td class="small muted">${a[4]}</td>
          <td style="white-space:nowrap"><button class="btn sm primary" data-ok="${i}">Approve</button> <button class="btn sm danger" data-no="${i}">Reject</button></td></tr>`).join('')}</tbody></table></div></div>
      <div class="col-1 card pad stack"><h2>Approval rules</h2>
        ${['Purchase orders over AED 5,000 → Owner', 'All credit notes → Accountant', 'Discounts above 10% → Owner', 'Expenses over AED 500 → Admin', 'Changing bank details → Owner + 2-step check'].map((r) => `<div style="display:flex;gap:10px;align-items:center"><button class="switch on" aria-pressed="true" aria-label="${r}" data-sw></button>${r}</div>`).join('')}
        <button class="btn" data-toast="Rule builder opens here">+ Add rule</button></div></div>`,
    mount: (v) => {
      let left = APPR.length;
      v.querySelector('#apBody').addEventListener('click', (e) => {
        const ok = e.target.closest('[data-ok]'), no = e.target.closest('[data-no]'); if (!ok && !no) return;
        const td = (ok || no).parentElement; td.innerHTML = ok ? '<span class="chip ok">Approved</span>' : '<span class="chip bad">Rejected</span>';
        left--; v.querySelector('#apCount').textContent = left + ' pending'; toast(ok ? 'Approved · requester notified' : 'Rejected · requester notified');
      });
      v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }));
    }
  };
})();
