/* Onboarding wizard, online payments, WhatsApp, online store sync, AI assistant, documents, projects,
   fixed assets, budgets, GCC e-invoicing (KSA / Oman), API & integrations. */
(function () {
  const { screens, drawers, icon, esc, fmt, fmt0, toast } = App;
  const sw = (on, label) => `<button class="switch ${on ? 'on' : ''}" aria-pressed="${on}" aria-label="${esc(label)}" data-sw></button>`;
  const wireSw = (v) => v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }));

  /* ---------------- Onboarding wizard ---------------- */
  const STEPS = ['Business details', 'Logo & branding', 'Tax & e-invoicing', 'Import your data', 'Invite your team', 'Done'];
  let step = 0;
  const STEP_BODY = [
    () => `<div class="grid g2"><label class="fld">Company name (English)<input value="${esc(App.brand().name)}"></label><label class="fld">Company name (Arabic)<input dir="rtl" value="${esc(App.brand().nameAr || '')}"></label></div>
      <div class="grid g2"><label class="fld">Type of business<select><option>Trading / shop</option><option>Restaurant / café</option><option>Services</option><option>Contracting</option></select></label><label class="fld">Emirate<select><option>Dubai</option><option>Abu Dhabi</option><option>Sharjah</option><option>Ajman</option><option>Ras Al Khaimah</option><option>Fujairah</option><option>Umm Al Quwain</option></select></label></div>
      <label class="fld">Trade licence number<input value="DED-1029384"></label><div class="small muted">We use the type of business to switch on the right screens (e.g. tables and kitchen for restaurants).</div>`,
    () => `<div style="display:flex;gap:16px;align-items:center">${App.logoTile(72)}<div class="stack" style="gap:6px"><b>Your logo appears on invoices, receipts and the customer portal.</b><a class="btn sm" href="#branding" style="align-self:flex-start">Upload logo</a></div></div>
      <label class="fld">Brand colour<input type="color" value="${App.brand().color}" style="height:44px;width:120px"></label>`,
    () => `<label class="fld">TRN (Tax Registration Number)<input value="${esc(App.brand().trn)}"></label>
      <div class="banner ok"><span class="check">✓</span>&nbsp;TRN format is valid · registered for VAT</div>
      <label class="fld">E-invoicing provider (ASP)<select><option>[Your brand] partner ASP · recommended</option><option>I already have an ASP</option></select></label>
      <label class="fld">VAT return period<select><option>Quarterly</option><option>Monthly</option></select></label>`,
    () => `<div class="grid g3">${[['Customers', '214 found', 'users'], ['Products', '486 found', 'box'], ['Opening balances', 'Trial balance', 'chart']].map(([t, s, i]) => `<button class="card pad stack" style="font:inherit;text-align:start;cursor:pointer;gap:6px" data-toast="${t} imported">${icon(i, 22)}<b>${t}</b><span class="small muted">${s}</span></button>`).join('')}</div>
      <div class="small muted">Upload Excel files or import from QuickBooks, Zoho Books or Tally.</div>`,
    () => `${[['ahmed@company.ae', 'Accountant'], ['priya@company.ae', 'Sales']].map(([e, r]) => `<div class="grid g2"><label class="fld">Email<input value="${e}"></label><label class="fld">Role<select><option>${r}</option><option>Admin</option><option>Viewer</option></select></label></div>`).join('')}
      <button class="btn" style="align-self:flex-start" data-toast="Row added">+ Add another</button>`,
    () => `<div class="stack" style="align-items:center;text-align:center;padding:20px 0"><div style="width:64px;height:64px;border-radius:32px;background:var(--ok-bg);color:var(--ok);display:flex;align-items:center;justify-content:center;font-size:32px">✓</div>
      <h2 style="font-size:22px">You're ready to send your first e-invoice</h2><div class="muted">Setup took 8 minutes. Your ASP connection is being verified (usually within 1 business day).</div>
      <a class="btn primary" href="#new-invoice">Create first invoice</a></div>`
  ];
  screens.onboarding = {
    title: 'Setup wizard',
    render: () => `
    <div class="head"><div><h1>Set up your company</h1><div class="sub">Six short steps · about 10 minutes · you can come back any time</div></div></div>
    <div class="row"><div class="card col-1 pad stack" style="gap:4px" id="wzSteps"></div><div class="card col-2 pad stack" id="wzBody"></div></div>`,
    mount: (v) => {
      const draw = () => {
        v.querySelector('#wzSteps').innerHTML = `<div class="meter" style="margin-bottom:12px"><i style="width:${Math.round((step / (STEPS.length - 1)) * 100)}%"></i></div>` + STEPS.map((s, i) => `<button class="wz-step ${i === step ? 'now' : i < step ? 'done' : ''}" data-s="${i}"><span class="wz-n">${i < step ? '✓' : i + 1}</span>${s}</button>`).join('');
        v.querySelector('#wzBody').innerHTML = `<div class="small muted">Step ${step + 1} of ${STEPS.length}</div><h2 style="font-size:20px">${STEPS[step]}</h2>${STEP_BODY[step]()}
          ${step < STEPS.length - 1 ? `<div style="display:flex;justify-content:space-between;margin-top:8px"><button class="btn" id="wzBack" ${step ? '' : 'disabled'}>Back</button><button class="btn primary" id="wzNext">${step === STEPS.length - 2 ? 'Finish setup' : 'Continue'}</button></div>` : ''}`;
      };
      v.querySelector('.row').addEventListener('click', (e) => {
        const s = e.target.closest('[data-s]'); if (s) { step = +s.dataset.s; draw(); return; }
        if (e.target.closest('#wzNext')) { step = Math.min(step + 1, STEPS.length - 1); draw(); }
        if (e.target.closest('#wzBack')) { step = Math.max(step - 1, 0); draw(); }
      });
      draw();
    }
  };

  /* ---------------- Online payments ---------------- */
  drawers.payLink = {
    title: 'New payment link', cta: 'Create & copy link', done: 'Payment link copied · pay.yourbrand.ae/l/7KQ2',
    body: `<label class="fld">Customer<select><option>Marina Fresh Foods</option><option>Walk-in customer</option></select></label><label class="fld">For invoice<select><option>INV-2026-0144 · AED 10,815.00</option><option>No invoice (custom amount)</option></select></label>
      <label class="fld">Amount (AED)<input type="number" value="10815"></label><label class="fld">Link expires<select><option>In 7 days</option><option>In 30 days</option><option>Never</option></select></label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked> Allow Apple Pay / Google Pay</label>`
  };
  screens['online-payments'] = {
    title: 'Online payments',
    render: () => `
    <div class="head"><div><h1>Online payments</h1><div class="sub">Customers pay invoices by card, Apple Pay or Google Pay · money is matched to the invoice automatically</div></div>
      <div class="actions"><button class="btn primary" data-drawer="payLink">${icon('plus', 16)} Payment link</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Paid online this month</div><div class="v">AED 64,280</div><div class="s">38 payments</div></div><div class="card kpi"><div class="k">Faster payment</div><div class="v" style="color:var(--ok)">−11 days</div><div class="s">vs bank transfer</div></div>
      <div class="card kpi"><div class="k">Gateway fees</div><div class="v">AED 1,632</div><div class="s">sample rate 2.5%</div></div><div class="card kpi"><div class="k">Next payout</div><div class="v">AED 18,420</div><div class="s">to Current account · tomorrow</div></div></div>
    <div class="row"><div class="card col-2"><div class="card-head"><h2>Recent online payments</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>When</th><th>Customer</th><th>Invoice</th><th>Method</th><th class="num">Amount (AED)</th><th>Status</th></tr></thead><tbody>
      ${[['Today 10:42', 'Palm Tech Solutions', 'INV-2026-0140', 'Visa ···· 4412', 8400, 'Matched'], ['Today 09:15', 'Walk-in (link)', '—', 'Apple Pay', 350, 'Matched'], ['Yesterday', 'Gulf Star Hospitality', 'INV-2026-0131', 'Mastercard ···· 9031', 3900, 'Matched'], ['Yesterday', 'Blue Lagoon Hotels', 'INV-2026-0129', 'Visa ···· 2210', 15750, 'Payout pending']]
        .map((p) => `<tr><td class="muted">${p[0]}</td><td><b>${p[1]}</b></td><td>${p[2]}</td><td>${p[3]}</td><td class="num">${fmt(p[4])}</td><td><span class="chip ${p[5] === 'Matched' ? 'ok' : 'info'}">${p[5]}</span></td></tr>`).join('')}</tbody></table></div></div>
      <div class="col-1 card pad stack"><h2>Settings</h2>
        ${[['Add "Pay now" button to every invoice', 1], ['Card payments', 1], ['Apple Pay / Google Pay', 1], ['Pass card fee to customer', 0], ['Partial payments allowed', 0]].map(([l, on]) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>${l}</span>${sw(on, l)}</div>`).join('')}
        <div class="small muted">Gateway: choose a UAE payment provider during setup. Card details never touch your system.</div></div></div>`,
    mount: wireSw
  };

  /* ---------------- WhatsApp ---------------- */
  screens.whatsapp = {
    title: 'WhatsApp',
    render: () => `
    <div class="head"><div><h1>WhatsApp</h1><div class="sub">Send invoices, receipts and reminders · customers can ask for their balance any time</div></div>
      <div class="actions"><span class="chip ok"><span class="dot"></span> Connected · +971 4 123 4567</span></div></div>
    <div class="row"><div class="card col-1 pad stack"><h2>Automatic messages</h2>
        ${[['Send invoice when issued', 1], ['Send receipt when paid', 1], ['Reminder 3 days before due', 1], ['Reminder when overdue', 1], ['Order ready (restaurants)', 0]].map(([l, on]) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>${l}</span>${sw(on, l)}</div>`).join('')}
        <h2 style="margin-top:8px">Message template</h2><textarea class="input" style="min-height:120px">Hello {customer}, your invoice {number} for AED {amount} is ready. View or pay here: {link}
Thank you, ${esc(App.brand().name)}</textarea>
        <button class="btn" data-toast="Template saved">Save template</button></div>
      <div class="col-2 card pad" style="display:flex;justify-content:center"><div class="phone" style="height:520px"><div class="phone-notch"></div><div class="phone-head"><b>${esc(App.brand().name)}</b><span class="small muted">Business account</span></div>
        <div class="phone-body wa">
          <div class="bub in">Hello Emirates Office Supplies, your invoice INV-2026-0148 for AED 4,725.00 is ready. View or pay here: pay.yourbrand.ae/i/0148</div>
          <div class="bub out">What is my total balance?</div>
          <div class="bub in">You have 2 open invoices: AED 7,705.00 in total. The oldest (INV-2026-0112, AED 2,980.00) is overdue. Pay all: pay.yourbrand.ae/s/eos</div>
          <div class="bub out">Paid, thanks 👍</div>
          <div class="bub in">Thank you! Receipt RCPT-2026-0094 for AED 7,705.00 attached. 📄</div></div></div></div></div>`,
    mount: wireSw
  };

  /* ---------------- Online store sync ---------------- */
  screens['store-sync'] = {
    title: 'Online stores',
    render: () => `
    <div class="head"><div><h1>Online stores</h1><div class="sub">Orders from your online shops become invoices automatically · stock stays in sync</div></div></div>
    <div class="grid g4">${[['Shopify', 'Connected', 'ok', '42 orders this month'], ['WooCommerce', 'Connected', 'ok', '18 orders this month'], ['Amazon.ae', 'Not connected', 'grey', 'Marketplace'], ['Noon', 'Not connected', 'grey', 'Marketplace']]
      .map(([n, s, c, d]) => `<div class="card pad stack" style="gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">${n}</b><span class="chip ${c}">${s}</span></div><div class="small muted">${d}</div>
        <button class="btn sm ${c === 'ok' ? '' : 'primary'}" data-toast="${c === 'ok' ? n + ' synced just now' : n + ' connection opens here'}">${c === 'ok' ? 'Sync now' : 'Connect'}</button></div>`).join('')}</div>
    <div class="row"><div class="card col-2"><div class="card-head"><h2>Latest synced orders</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Store</th><th>Order</th><th>Customer</th><th class="num">Total (AED)</th><th>Invoice created</th><th>Stock</th></tr></thead><tbody>
      ${[['Shopify', '#1042', 'Sara M. (consumer)', 189, 'INV-2026-0151', 'Updated'], ['Shopify', '#1041', 'Office Hub FZ-LLC (business)', 2310, 'INV-2026-0150 · e-invoice', 'Updated'], ['WooCommerce', '#5520', 'Khalid A. (consumer)', 94.5, 'INV-2026-0149', 'Updated']]
        .map((o) => `<tr><td>${o[0]}</td><td><b>${o[1]}</b></td><td>${o[2]}</td><td class="num">${fmt(o[3])}</td><td>${o[4]}</td><td><span class="chip ok">${o[5]}</span></td></tr>`).join('')}</tbody></table></div></div>
      <div class="col-1 card pad stack"><h2>Sync rules</h2>
        ${[['Create invoice when order is paid', 1], ['Business buyers → send as e-invoice', 1], ['Push stock levels to stores', 1], ['Push price changes to stores', 0]].map(([l, on]) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>${l}</span>${sw(on, l)}</div>`).join('')}</div></div>`,
    mount: wireSw
  };

  /* ---------------- AI assistant ---------------- */
  const QA = {
    'How much did Palm Tech buy this year?': 'Palm Tech Solutions bought <b>AED 84,630.00</b> (incl. VAT) across 11 invoices in 2026 — up 23% on 2025. They currently owe AED 0.00. <a href="#customers">Open customer</a>',
    'Who owes me the most?': 'Top 3 balances: <b>Desert Rose Contracting AED 38,955</b> (not yet due), <b>Blue Lagoon Hotels AED 15,750</b>, <b>Gulf Star Hospitality AED 10,520</b> (AED 3,900 overdue 45 days). <a href="#payments">See aged receivables</a>',
    'Draft a reminder to late payers': 'Draft ready for 3 customers:<br><i>"Dear {customer}, our records show invoice {number} for AED {amount} is now {days} days overdue. You can pay online here: {link}. Thank you."</i><br><button class="btn sm primary" data-toast="Reminders sent by email and WhatsApp" style="margin-top:8px">Send to 3 customers</button>',
    'What will my VAT be this quarter?': 'Estimated Q4 VAT payable: <b>AED 39,788.00</b> (output VAT 51,812 − input VAT 12,024). Return due <b>28 Jan 2027</b>. <a href="#reports">Open VAT report</a>'
  };
  screens.assistant = {
    title: 'AI assistant',
    render: () => `
    <div class="head"><div><h1>AI assistant</h1><div class="sub">Ask about your sales, customers, stock and tax in plain English or Arabic</div></div></div>
    <div class="card" style="max-width:820px;width:100%;margin:0 auto;display:flex;flex-direction:column;min-height:520px">
      <div class="stack" id="chat" style="padding:20px;flex:1;gap:12px"><div class="bub in" style="max-width:85%">Hi Fatima 👋 I can look things up in your books, draft messages and create documents. What do you need?</div></div>
      <div style="padding:0 20px 12px;display:flex;gap:8px;flex-wrap:wrap">${Object.keys(QA).map((q) => `<button class="btn sm" data-q="${esc(q)}">${q}</button>`).join('')}</div>
      <form id="askF" style="display:flex;gap:8px;padding:12px 20px 20px;border-top:1px solid var(--line)"><input class="input" id="askI" placeholder="Ask anything about your business…" style="flex:1"><button class="btn primary">${icon('send', 16)} Ask</button></form>
      <div class="small muted" style="padding:0 20px 16px">The assistant only reads your company's data and asks before it sends or changes anything.</div></div>`,
    mount: (v) => {
      const chat = v.querySelector('#chat');
      const ask = (q) => {
        chat.insertAdjacentHTML('beforeend', `<div class="bub out" style="max-width:85%">${esc(q)}</div>`);
        const a = QA[q] || 'In the full product I would search your invoices, customers and reports to answer that. In this prototype, try one of the suggested questions.';
        setTimeout(() => chat.insertAdjacentHTML('beforeend', `<div class="bub in" style="max-width:85%">${a}</div>`), 450);
      };
      v.querySelector('#chat').parentElement.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) ask(b.dataset.q); });
      v.querySelector('#askF').addEventListener('submit', (e) => { e.preventDefault(); const i = v.querySelector('#askI'); if (i.value.trim()) { ask(i.value.trim()); i.value = ''; } });
    }
  };

  /* ---------------- Documents & expiry reminders ---------------- */
  drawers.document = {
    title: 'Upload document', cta: 'Save document', done: 'Document saved · reminder set 30 days before expiry',
    body: `<label class="drop" style="cursor:pointer"><div class="logo-preview">PDF / photo</div><div><b>Choose a file</b><div class="small muted">Up to 10 MB</div></div><input type="file" hidden></label>
      <label class="fld">Document type<select><option>Trade licence</option><option>Tenancy contract (Ejari)</option><option>Insurance policy</option><option>Supplier contract</option><option>Other</option></select></label>
      <div class="grid g2"><label class="fld">Issue date<input type="date"></label><label class="fld">Expiry date<input type="date"></label></div>
      <label class="fld">Remind me<select><option>30 days before</option><option>60 days before</option><option>90 days before</option></select></label>`
  };
  screens.documents = {
    title: 'Documents',
    render: () => `
    <div class="head"><div><h1>Documents</h1><div class="sub">Licences, contracts and policies in one place · we remind you before anything expires</div></div>
      <div class="actions"><button class="btn primary" data-drawer="document">${icon('upload', 16)} Upload document</button></div></div>
    <div class="grid g3"><div class="card kpi"><div class="k">Documents</div><div class="v">24</div></div><div class="card kpi"><div class="k">Expiring in 90 days</div><div class="v" style="color:var(--warn)">3</div></div><div class="card kpi"><div class="k">Expired</div><div class="v" style="color:var(--bad)">1</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Document</th><th>Type</th><th>Linked to</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>
      ${[['Trade licence DED-1029384', 'Trade licence', 'Company', '14 Feb 2027', 'warn', 'In 59 days'], ['Ejari – Office 1204, Al Qusais', 'Tenancy contract', 'Main branch', '31 Mar 2027', 'warn', 'In 104 days'], ['Shop tenancy – Sharjah', 'Tenancy contract', 'Sharjah branch', '10 Dec 2026', 'bad', 'Expired'],
        ['Property & stock insurance', 'Insurance policy', 'Company', '30 Jan 2027', 'warn', 'In 44 days'], ['Global Paper Trading – supply agreement', 'Supplier contract', 'Global Paper Trading FZE', '31 Dec 2027', 'ok', 'Valid'], ['VAT registration certificate', 'Tax certificate', 'Company', '—', 'ok', 'Valid']]
        .map((d) => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td><td>${d[2]}</td><td>${d[3]}</td><td><span class="chip ${d[4]}">${d[5]}</span></td><td><button class="btn sm" data-toast="Document opened">View</button></td></tr>`).join('')}</tbody></table></div></div>`
  };

  /* ---------------- Projects & job costing ---------------- */
  const PROJ = [['Blue Lagoon – lobby fit-out', 'Blue Lagoon Hotels', 180000, 126000, 98400, 70], ['Desert Rose – site office supply', 'Desert Rose Contracting', 64000, 38955, 27200, 60], ['Marina Fresh – cold room', 'Marina Fresh Foods', 42000, 42000, 36900, 100], ['Palm Tech – IT refresh', 'Palm Tech Solutions', 95000, 22000, 31500, 25]];
  screens.projects = {
    title: 'Projects',
    render: () => `
    <div class="head"><div><h1>Projects &amp; job costing</h1><div class="sub">See profit per job: everything you invoice and every cost you spend on it</div></div>
      <div class="actions"><button class="btn primary" data-toast="New project form opens here">${icon('plus', 16)} New project</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Project</th><th>Customer</th><th class="num">Contract (AED)</th><th class="num">Invoiced</th><th class="num">Costs</th><th class="num">Profit so far</th><th>Progress</th></tr></thead><tbody>
      ${PROJ.map((p) => { const pr = p[3] - p[4]; return `<tr><td><b>${p[0]}</b></td><td>${p[1]}</td><td class="num">${fmt0(p[2])}</td><td class="num">${fmt0(p[3])}</td><td class="num">${fmt0(p[4])}</td>
        <td class="num" style="font-weight:700;color:var(--${pr >= 0 ? 'ok' : 'bad'})">${fmt0(pr)}</td><td style="min-width:140px"><div class="meter"><i style="width:${p[5]}%"></i></div><span class="small muted">${p[5]}% done</span></td></tr>`; }).join('')}</tbody></table></div></div>
    <div class="banner warn"><b>Palm Tech – IT refresh</b>&nbsp;has spent more than it has invoiced. Send a progress invoice (25% = AED 23,750)? &nbsp;<a class="btn sm" href="#new-invoice">Create progress invoice</a></div>`
  };

  /* ---------------- Fixed assets ---------------- */
  screens.assets = {
    title: 'Fixed assets',
    render: () => `
    <div class="head"><div><h1>Fixed assets</h1><div class="sub">Depreciation is posted automatically on the last day of each month</div></div>
      <div class="actions"><button class="btn" data-toast="December depreciation posted · AED 2,000.00 · JV-2026-0120">Run depreciation now</button><button class="btn primary" data-toast="New asset form opens here">${icon('plus', 16)} Add asset</button></div></div>
    <div class="grid g3"><div class="card kpi"><div class="k">Cost</div><div class="v">AED 152,000</div></div><div class="card kpi"><div class="k">Depreciated so far</div><div class="v">AED 56,000</div></div><div class="card kpi"><div class="k">Book value</div><div class="v">AED 96,000</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Asset</th><th>Bought</th><th>Method</th><th class="num">Cost</th><th class="num">Per month</th><th class="num">Book value</th></tr></thead><tbody>
      ${[['Delivery van – Toyota Hiace', 'Mar 2024', 'Straight line · 5 years', 95000, 1583.33, 51680], ['Office furniture', 'Jan 2025', 'Straight line · 7 years', 28000, 333.33, 20000], ['Laptops (6)', 'Jun 2026', 'Straight line · 3 years', 21000, 583.33, 17500], ['POS terminals (2)', 'Sep 2025', 'Straight line · 4 years', 8000, 166.67, 6820]]
        .map((a) => `<tr><td><b>${a[0]}</b></td><td>${a[1]}</td><td class="small">${a[2]}</td><td class="num">${fmt(a[3])}</td><td class="num">${fmt(a[4])}</td><td class="num">${fmt(a[5])}</td></tr>`).join('')}</tbody></table></div></div>`
  };

  /* ---------------- Budgets vs actuals ---------------- */
  screens.budgets = {
    title: 'Budgets',
    render: () => {
      const B = [['Sales', 3600000, 3412600, 1], ['Cost of goods sold', 2250000, 2180400, 0], ['Salaries & benefits', 480000, 486000, 0], ['Rent', 120000, 120000, 0], ['Marketing', 60000, 42000, 0], ['Utilities & telecom', 36000, 38400, 0]];
      return `
    <div class="head"><div><h1>Budget vs actual</h1><div class="sub">2026 · year to date · all branches</div></div>
      <div class="actions"><select class="input" style="width:auto" aria-label="Branch"><option>All branches</option><option>Main branch · Dubai</option><option>Sharjah branch</option></select><button class="btn" data-toast="Budget for 2027 created from 2026 actuals + 10%">Create 2027 budget</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Line</th><th class="num">Budget (AED)</th><th class="num">Actual</th><th class="num">Difference</th><th style="min-width:200px">Used</th></tr></thead><tbody>
      ${B.map(([l, b, a, inc]) => { const d = a - b; const good = inc ? d >= 0 : d <= 0; const pct = Math.round((a / b) * 100);
        return `<tr><td><b>${l}</b></td><td class="num">${fmt0(b)}</td><td class="num">${fmt0(a)}</td><td class="num" style="color:var(--${good ? 'ok' : 'bad'});font-weight:600">${d > 0 ? '+' : ''}${fmt0(d)}</td>
          <td><div class="meter"><i style="width:${Math.min(pct, 100)}%;background:var(--${good ? 'brand' : 'bad'})"></i></div><span class="small muted">${pct}%</span></td></tr>`; }).join('')}</tbody></table></div></div>`;
    }
  };

  /* ---------------- GCC e-invoicing ---------------- */
  screens.gcc = {
    title: 'GCC e-invoicing',
    render: () => `
    <div class="head"><div><h1>GCC e-invoicing</h1><div class="sub">Run branches in other Gulf countries from the same account · each follows its own country's rules</div></div></div>
    <div class="grid g3">${[['United Arab Emirates', 'Peppol PINT-AE via ASP', 'Live', 'ok', 'Main + Sharjah branches'], ['Saudi Arabia', 'ZATCA FATOORA · Phase 2 (integration)', 'Ready to connect', 'info', 'Add a KSA branch with its VAT number, then onboard with ZATCA'], ['Oman', 'Oman Tax Authority e-invoicing', 'Coming soon', 'grey', 'We will switch this on when Oman\'s rules are final']]
      .map(([c, s, st, ch, d]) => `<div class="card pad stack"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:16px">${c}</b><span class="chip ${ch}">${st}</span></div><div>${s}</div><div class="small muted">${d}</div>
        ${ch === 'info' ? '<button class="btn primary sm" style="align-self:flex-start" data-toast="Saudi branch setup opens here">Add Saudi branch</button>' : ''}</div>`).join('')}</div>
    <div class="card"><div class="card-head"><h2>What changes per country</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th></th><th>UAE</th><th>Saudi Arabia</th></tr></thead><tbody>
      ${[['VAT rate', '5%', '15%'], ['Invoice format', 'PINT-AE (UBL)', 'UBL 2.1 XML + QR code'], ['Sent through', 'Accredited Service Provider', 'ZATCA platform (clearance / reporting)'], ['Language on invoice', 'Arabic or English', 'Arabic required'], ['Currency', 'AED', 'SAR']]
        .map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="small muted">Rules shown are a summary for the prototype — confirm with each country's tax authority before launch.</div>`
  };

  /* ---------------- API & integrations ---------------- */
  screens.integrations = {
    title: 'API & integrations',
    render: () => `
    <div class="head"><div><h1>API &amp; integrations</h1><div class="sub">Connect your other systems · for larger clients and developers</div></div>
      <div class="actions"><button class="btn" data-toast="API documentation opens here">API docs</button><button class="btn primary" id="newKey">${icon('plus', 16)} New API key</button></div></div>
    <div class="grid g4">${[['Zapier', 'Connected', 'ok'], ['Make', 'Available', 'grey'], ['Power BI', 'Connected', 'ok'], ['Google Sheets', 'Available', 'grey']]
      .map(([n, s, c]) => `<div class="card pad stack" style="gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${n}</b><span class="chip ${c}">${s}</span></div><button class="btn sm" data-toast="${n} settings open here">${c === 'ok' ? 'Settings' : 'Connect'}</button></div>`).join('')}</div>
    <div class="row"><div class="card col-2"><div class="card-head"><h2>API keys</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Name</th><th>Key</th><th>Access</th><th>Last used</th><th></th></tr></thead><tbody id="keyBody">
      <tr><td><b>Warehouse system</b></td><td class="muted" data-no-tr>sk_live_····a81f</td><td>Invoices, stock</td><td>2 min ago</td><td><button class="btn sm danger" data-toast="Key revoked">Revoke</button></td></tr>
      <tr><td><b>Power BI reporting</b></td><td class="muted" data-no-tr>sk_live_····7c02</td><td>Read only</td><td>Today 06:00</td><td><button class="btn sm danger" data-toast="Key revoked">Revoke</button></td></tr></tbody></table></div></div>
      <div class="col-1 card pad stack"><h2>Webhooks</h2>
        ${[['invoice.accepted', 1], ['invoice.rejected', 1], ['payment.received', 1], ['stock.low', 0]].map(([l, on]) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><code>${l}</code>${sw(on, l)}</div>`).join('')}
        <label class="fld">Send to URL<input value="https://erp.example.ae/hooks/einvoice"></label></div></div>`,
    mount: (v) => {
      wireSw(v);
      v.querySelector('#newKey').addEventListener('click', () => { v.querySelector('#keyBody').insertAdjacentHTML('beforeend', '<tr><td><b>New key</b></td><td class="muted" data-no-tr>sk_live_····' + Math.random().toString(16).slice(2, 6) + '</td><td>Read only</td><td>Never</td><td><button class="btn sm danger" data-toast="Key revoked">Revoke</button></td></tr>'); toast('API key created · copy it now, it is shown once'); });
    }
  };
})();
