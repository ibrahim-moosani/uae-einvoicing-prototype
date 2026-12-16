/* Payments & receipts: money received from customers, paid to suppliers, receipt vouchers, aged receivables. */
(function () {
  const { screens, drawers, icon, esc, fmt, toast } = App;

  const RECEIVED = [
    ['RCPT-2026-0093', 'Palm Tech Solutions', '17 Dec', 'Bank transfer', 12300, 'INV-2026-0140, INV-2026-0136'],
    ['RCPT-2026-0092', 'Desert Rose Contracting', '16 Dec', 'Cheque', 20000, 'INV-2026-0129 (part)'],
    ['RCPT-2026-0091', 'Jumeirah Print House', '15 Dec', 'Card', 1890, 'INV-2026-0138'],
    ['RCPT-2026-0090', 'Marina Fresh Foods', '14 Dec', 'Cash', 2150, 'INV-2026-0133'],
    ['RCPT-2026-0089', 'Blue Lagoon Hotels', '12 Dec', 'Bank transfer', 31500, 'INV-2026-0121, INV-2026-0118'],
    ['RCPT-2026-0088', 'Creek Side Catering', '11 Dec', 'Bank transfer', 4200, 'Advance (not yet applied)']
  ];
  const PAID = [
    ['PAY-2026-0047', 'Comfort Seating LLC', '15 Dec', 'Bank transfer', 16800, 'FUR-4471'],
    ['PAY-2026-0046', 'Emirates Telecom Services', '10 Dec', 'Direct debit', 1365, 'TEL-12/26'],
    ['PAY-2026-0045', 'Global Paper Trading FZE', '8 Dec', 'Bank transfer', 7350, 'SUP-87710'],
    ['PAY-2026-0044', 'Dubai Express Logistics', '3 Dec', 'Card', 2240, 'DX-2026-1102']
  ];
  const METHOD_CHIP = (m) => `<span class="chip grey">${m}</span>`;

  drawers.payment = {
    title: 'Record a payment', cta: 'Save & issue receipt', done: 'Payment saved · receipt RCPT-2026-0094 sent to the customer',
    body: `<label class="fld">Customer<select><option>Emirates Office Supplies</option><option>Gulf Star Hospitality</option><option>Desert Rose Contracting</option></select></label>
      <div class="grid g2"><label class="fld">Amount received (AED)<input type="number" value="4725.00" step="0.01"></label><label class="fld">Date<input type="date" value="2026-12-17"></label></div>
      <div class="grid g2"><label class="fld">Method<select><option>Bank transfer</option><option>Cash</option><option>Cheque</option><option>Card</option></select></label><label class="fld">Reference<input placeholder="Bank ref. or cheque no."></label></div>
      <div class="fld">Apply to invoices</div>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked> <span><b>INV-2026-0148</b> · due 16 Jan · AED 4,725.00</span></label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox"> <span><b>INV-2026-0112</b> · overdue 12 days · AED 2,980.00</span></label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked> Send receipt by email</label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox"> Send receipt by WhatsApp</label>`
  };
  drawers.supplierPayment = {
    title: 'Pay a supplier', cta: 'Save payment', done: 'Supplier payment saved',
    body: `<label class="fld">Supplier<select><option>Global Paper Trading FZE</option><option>Dubai Express Logistics</option></select></label>
      <div class="grid g2"><label class="fld">Amount (AED)<input type="number" value="9450.00"></label><label class="fld">Date<input type="date" value="2026-12-17"></label></div>
      <label class="fld">Method<select><option>Bank transfer</option><option>Cheque</option><option>Card</option></select></label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked> <span>Pay <b>SUP-88213</b> · AED 9,450.00</span></label>`
  };

  let tab = 'in';
  screens.payments = {
    title: 'Payments & receipts',
    render: () => `
    <div class="head"><div><h1>Payments &amp; receipts</h1><div class="sub">Money in from customers and out to suppliers</div></div>
      <div class="actions"><button class="btn" data-drawer="supplierPayment">Pay a supplier</button><button class="btn primary" data-drawer="payment">${icon('plus', 16)} Record payment</button></div></div>
    <div class="grid g4">
      <div class="card kpi"><div class="k">Received this month</div><div class="v" style="color:var(--ok)">AED 72,040</div><div class="s">6 receipts</div></div>
      <div class="card kpi"><div class="k">Still to collect</div><div class="v">AED 92,410</div><div class="s">From 23 customers</div></div>
      <div class="card kpi" style="border-color:#FECACA"><div class="k">Overdue 30+ days</div><div class="v" style="color:var(--bad)">AED 18,300</div><div class="s">6 customers</div></div>
      <div class="card kpi"><div class="k">Average days to get paid</div><div class="v">27</div><div class="s">Down from 34 last quarter</div></div></div>
    <div class="row">
      <div class="card col-2"><div class="card-head"><div class="tabs" id="payTabs"><button data-t="in" class="on">Received from customers</button><button data-t="out">Paid to suppliers</button></div></div>
        <div class="tbl-wrap"><table class="t"><thead><tr><th>Number</th><th id="whoHead">Customer</th><th>Date</th><th>Method</th><th class="num">Amount (AED)</th><th>Applied to</th></tr></thead><tbody id="payBody"></tbody></table></div></div>
      <div class="col-1 stack">
        <div class="card pad stack"><h2>Who owes you (aged)</h2>
          ${[['Not yet due', 46200, 'var(--ok)'], ['1–30 days late', 27910, '#CA8A04'], ['31–60 days late', 12100, '#EA580C'], ['61–90 days late', 4400, 'var(--bad)'], ['Over 90 days', 1800, '#7F1D1D']].map(([l, v, c]) =>
            `<div><div class="kv" style="padding:2px 0"><span>${l}</span><b>AED ${fmt(v)}</b></div><div class="meter"><i style="width:${Math.max(3, v / 462)}%;background:${c}"></i></div></div>`).join('')}
          <button class="btn" data-toast="Reminders sent to 6 customers">Send reminders to 6 overdue customers</button></div>
        <div class="card pad stack"><h2>Automatic reminders</h2>
          ${['3 days before the due date', 'On the due date', '7 days after the due date', 'Every 14 days while overdue'].map((t, i) => `<div style="display:flex;align-items:center;gap:12px"><button class="switch ${i < 3 ? 'on' : ''}" aria-pressed="${i < 3}" aria-label="${t}" data-sw></button>${t}</div>`).join('')}
          <div class="small muted">Sent by email and WhatsApp with a link to the invoice.</div></div>
      </div></div>`,
    mount: (v) => {
      const draw = () => {
        const rows = tab === 'in' ? RECEIVED : PAID;
        v.querySelector('#whoHead').textContent = tab === 'in' ? 'Customer' : 'Supplier';
        v.querySelector('#payBody').innerHTML = rows.map((r) => `<tr class="${tab === 'in' ? 'click' : ''}" ${tab === 'in' ? 'data-go="receipt"' : ''}>
          <td>${tab === 'in' ? `<a href="#receipt" style="font-weight:600;text-decoration:none">${r[0]}</a>` : `<b>${r[0]}</b>`}</td><td>${r[1]}</td><td class="muted">${r[2]}</td><td>${METHOD_CHIP(r[3])}</td>
          <td class="num" style="font-weight:600;color:${tab === 'in' ? 'var(--ok)' : 'var(--ink)'}">${tab === 'in' ? '+' : '−'}${fmt(r[4])}</td><td class="small ${r[5].startsWith('Advance') ? '' : 'muted'}" style="${r[5].startsWith('Advance') ? 'color:var(--warn);font-weight:600' : ''}">${r[5]}</td></tr>`).join('');
        v.querySelectorAll('#payTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
      };
      v.querySelector('#payTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } });
      v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }));
      draw();
    }
  };

  /* ---------------- Receipt voucher ---------------- */
  screens.receipt = {
    title: 'Receipt RCPT-2026-0093',
    render: () => {
      const b = App.brand();
      return `
    <a href="#payments" style="font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px">${icon('back', 16, 'class="flip"')} Payments &amp; receipts</a>
    <div class="head"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h1>RCPT-2026-0093</h1><span class="chip ok" style="font-size:13px">Sent to customer</span></div>
      <div class="actions"><button class="btn" onclick="window.print()">Print</button><button class="btn" data-toast="Receipt PDF downloaded">Download PDF</button><button class="btn" data-toast="Receipt shared on WhatsApp">Share on WhatsApp</button><button class="btn danger" data-toast="Receipt cancelled · invoices marked unpaid again">Cancel receipt</button></div></div>
    <div class="row"><div class="card col-2" style="padding:32px;display:flex;flex-direction:column;gap:24px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:20px;flex-wrap:wrap;border-bottom:3px solid var(--brand);padding-bottom:18px">
        <div style="display:flex;gap:14px;align-items:center">${App.logoTile(56)}<div><b style="font-size:16px">${esc(b.name)}</b><div class="small muted">TRN ${esc(b.trn)} · ${esc(b.address)}</div></div></div>
        <div style="text-align:end"><div style="font-size:20px;font-weight:700">Payment Receipt</div><div class="muted" lang="ar" dir="rtl">سند قبض</div></div></div>
      <div class="grid g2">
        <div><div class="small muted">Received from</div><b>Palm Tech Solutions LLC</b><div class="small muted">TRN 100 6634 0127 0003</div></div>
        <div><div class="small muted">Receipt no. · Date</div><b>RCPT-2026-0093</b> · 17 Dec 2026<div class="small muted">Bank transfer · Ref. FT26351ABCD</div></div></div>
      <div style="background:var(--brand-soft);border-radius:12px;padding:18px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
        <div><div class="small muted">Amount received</div><div style="font-size:28px;font-weight:700;color:var(--brand)">AED 12,300.00</div></div>
        <div style="text-align:end"><div class="small">Twelve thousand three hundred dirhams only</div><div class="small muted" lang="ar" dir="rtl">اثنا عشر ألفاً وثلاثمائة درهم فقط</div></div></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Applied to invoice</th><th>Invoice date</th><th class="num">Invoice total</th><th class="num">Paid now</th><th class="num">Balance</th></tr></thead><tbody>
        <tr><td><b>INV-2026-0140</b></td><td class="muted">2 Dec 2026</td><td class="num">8,400.00</td><td class="num">8,400.00</td><td class="num">0.00</td></tr>
        <tr><td><b>INV-2026-0136</b></td><td class="muted">28 Nov 2026</td><td class="num">3,900.00</td><td class="num">3,900.00</td><td class="num">0.00</td></tr></tbody></table></div>
      <div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;padding-top:30px">
        <div style="min-width:180px;border-top:1px solid var(--ink);padding-top:6px" class="small">Received by: Fatima K.</div>
        <div style="min-width:180px;border-top:1px solid var(--ink);padding-top:6px" class="small">Customer signature</div></div>
      <div class="small muted">A receipt confirms payment. It is not a tax invoice.</div>
    </div>
    <div class="col-1 stack">
      <div class="card pad stack"><h2>Customer balance</h2><div class="kv"><span>Before this payment</span><span>AED 20,490.00</span></div><div class="kv"><span>This payment</span><span style="color:var(--ok)">− AED 12,300.00</span></div>
        <div class="kv" style="font-weight:700"><span style="color:var(--ink)">Still owed</span><span>AED 8,190.00</span></div><a class="btn sm" style="align-self:flex-start" href="#customers">Customer statement</a></div>
      <div class="card pad stack"><h2>Accounting</h2><div class="kv"><span>Deposited to</span><span>[Your bank] · current account</span></div><div class="kv"><span>Recorded by</span><span>Fatima K. · 17 Dec, 11:20</span></div></div>
    </div></div>`;
    }
  };
})();
