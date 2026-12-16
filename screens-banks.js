/* Banks & cash: accounts, balances, transactions, transfers, reconciliation. Bank names are fictional placeholders. */
(function () {
  const { screens, drawers, icon, fmt, toast } = App;

  const ACCOUNTS = [
    { id: 'cur', name: 'Current account', bank: 'Gulf Commercial Bank', no: '···· 4021', cur: 'AED', bal: 284350.40, aed: 284350.40, feed: true },
    { id: 'sav', name: 'Savings account', bank: 'Gulf Commercial Bank', no: '···· 7730', cur: 'AED', bal: 120000, aed: 120000, feed: true },
    { id: 'usd', name: 'USD account', bank: 'Emirates Trade Bank', no: '···· 1188', cur: 'USD', bal: 18400, aed: 67574, feed: true },
    { id: 'pc', name: 'Petty cash · Main', bank: 'Cash', no: 'Main branch', cur: 'AED', bal: 2350, aed: 2350, feed: false },
    { id: 'shj', name: 'Cash register · Sharjah', bank: 'Cash', no: 'Sharjah branch', cur: 'AED', bal: 1180, aed: 1180, feed: false }
  ];
  const TX = {
    cur: [['17 Dec', 'Transfer in · Palm Tech Solutions', 12300, 'RCPT-2026-0093'], ['16 Dec', 'Cheque deposit · Desert Rose Contracting', 20000, 'RCPT-2026-0092'], ['15 Dec', 'Transfer out · Comfort Seating LLC', -16800, 'PAY-2026-0047'], ['15 Dec', 'Bank charges', -52.5, ''], ['14 Dec', 'Card settlement', 1890, 'RCPT-2026-0091'], ['12 Dec', 'Transfer in · Blue Lagoon Hotels', 31500, 'RCPT-2026-0089'], ['10 Dec', 'Direct debit · Emirates Telecom Services', -1365, 'PAY-2026-0046']],
    sav: [['30 Nov', 'Profit credit', 412.5, 'JV-2026-0102'], ['1 Nov', 'Transfer from current account', 20000, 'TRF-2026-0011']],
    usd: [['9 Dec', 'Export receipt · Harbor Imports Inc. (USD 4,900)', 17995.25, 'RCPT-2026-0087']],
    pc: [['16 Dec', 'Office supplies (cash)', -85, 'EXP-2026-0221'], ['14 Dec', 'Top-up from current account', 2000, 'TRF-2026-0017'], ['11 Dec', 'Fuel', -150, 'EXP-2026-0217']],
    shj: [['17 Dec', 'Cash sales', 980, 'Daily close'], ['16 Dec', 'Cash sales', 1240, 'Daily close'], ['16 Dec', 'Deposited to bank', -2000, 'TRF-2026-0018']]
  };
  let sel = 'cur';

  drawers.bankAccount = {
    title: 'Add bank or cash account', cta: 'Add account', done: 'Account added',
    body: `<label class="fld">Type<select><option>Bank account</option><option>Cash / petty cash</option><option>Card or wallet</option></select></label>
      <label class="fld">Account name<input placeholder="e.g. Current account"></label><label class="fld">Bank name<input placeholder="e.g. Gulf Commercial Bank"></label>
      <label class="fld">IBAN<input placeholder="AE00 0000 0000 0000 0000 000"><span class="hint">Shown on invoices if you choose.</span></label>
      <div class="grid g2"><label class="fld">Currency<select><option>AED</option><option>USD</option><option>EUR</option><option>SAR</option></select></label><label class="fld">Opening balance<input type="number" placeholder="0.00"></label></div>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" checked> Import statements automatically (bank feed)</label>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox"> Print this IBAN on invoices</label>`
  };
  drawers.bankTransfer = {
    title: 'Transfer between accounts', cta: 'Record transfer', done: 'Transfer recorded',
    body: `<div class="grid g2"><label class="fld">From<select><option>Current account ···· 4021</option><option>Savings account ···· 7730</option><option>Petty cash · Main</option></select></label>
      <label class="fld">To<select><option>Petty cash · Main</option><option>Savings account ···· 7730</option><option>Current account ···· 4021</option></select></label></div>
      <div class="grid g2"><label class="fld">Amount (AED)<input type="number" value="2000"></label><label class="fld">Date<input type="date" value="2026-12-17"></label></div>
      <label class="fld">Note<input placeholder="e.g. Petty cash top-up"></label>`
  };

  screens.banks = {
    title: 'Banks & cash',
    render: () => {
      const total = ACCOUNTS.reduce((a, x) => a + x.aed, 0);
      return `
    <div class="head"><div><h1>Banks &amp; cash</h1><div class="sub">All your money in one place · AED equivalent at 3.6725 per USD</div></div>
      <div class="actions"><button class="btn" data-drawer="bankTransfer">Transfer</button><a class="btn" href="#reconcile">Reconcile</a><button class="btn primary" data-drawer="bankAccount">${icon('plus', 16)} Add account</button></div></div>
    <div class="grid g3">
      <div class="card kpi"><div class="k">Total cash &amp; bank</div><div class="v">AED ${fmt(total)}</div><div class="s">${ACCOUNTS.length} accounts</div></div>
      <div class="card kpi"><div class="k">Money in this month</div><div class="v" style="color:var(--ok)">AED 84,097</div></div>
      <div class="card kpi"><div class="k">Money out this month</div><div class="v">AED 30,152</div></div></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))" id="acctCards">
      ${ACCOUNTS.map((a) => `<button class="card pad stack" data-a="${a.id}" style="text-align:start;cursor:pointer;font:inherit;gap:6px;${a.id === sel ? 'border:2px solid var(--brand)' : ''}">
        <div style="display:flex;justify-content:space-between;gap:8px"><span class="small muted">${a.bank}</span>${a.feed ? '<span class="chip ok">Feed on</span>' : '<span class="chip grey">Cash</span>'}</div>
        <b>${a.name}</b><span class="small muted">${a.no}</span><div style="font-size:20px;font-weight:700">${a.cur} ${fmt(a.bal)}</div>${a.cur !== 'AED' ? `<span class="small muted">≈ AED ${fmt(a.aed)}</span>` : ''}</button>`).join('')}</div>
    <div class="card"><div class="card-head"><h2 id="txTitle"></h2><div class="actions"><button class="btn sm" data-toast="Statement imported · 3 new lines">Import statement</button><a class="btn sm" href="#reconcile">Reconcile</a></div></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Date</th><th>Description</th><th class="num">Amount</th><th>Matched to</th></tr></thead><tbody id="txBody"></tbody></table></div></div>`;
    },
    mount: (v) => {
      const draw = () => {
        const a = ACCOUNTS.find((x) => x.id === sel);
        v.querySelector('#txTitle').textContent = a.name + ' · recent transactions';
        v.querySelector('#txBody').innerHTML = TX[sel].map((t) => `<tr><td class="muted">${t[0]}</td><td>${t[1]}</td><td class="num" style="font-weight:600;color:${t[2] < 0 ? 'var(--ink)' : 'var(--ok)'}">${t[2] < 0 ? '−' : '+'}${fmt(Math.abs(t[2]))}</td>
          <td>${t[3] ? `<span class="chip ok">${t[3]}</span>` : '<a class="btn sm" href="#reconcile">Match</a>'}</td></tr>`).join('');
        v.querySelectorAll('#acctCards [data-a]').forEach((c) => { c.style.border = c.dataset.a === sel ? '2px solid var(--brand)' : ''; });
      };
      v.querySelector('#acctCards').addEventListener('click', (e) => { const c = e.target.closest('[data-a]'); if (c) { sel = c.dataset.a; draw(); } });
      draw();
    }
  };

  /* ---------------- Reconciliation ---------------- */
  screens.reconcile = {
    title: 'Bank reconciliation',
    render: () => `
    <a href="#banks" style="font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:6px">${icon('back', 16, 'class="flip"')} Banks &amp; cash</a>
    <div class="head"><div><h1>Reconcile · Current account ···· 4021</h1><div class="sub">December 2026 statement · imported from bank feed</div></div>
      <div class="actions"><button class="btn primary" id="finishRec" disabled style="opacity:.5">Finish reconciliation</button></div></div>
    <div class="grid g4" id="recKpi"></div>
    <div id="recBanner"></div>
    <div class="card"><div class="card-head"><h2>Needs your decision</h2><span class="small muted">18 other lines were matched automatically</span></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Date</th><th>Bank statement line</th><th class="num">Amount (AED)</th><th>Suggestion</th><th></th></tr></thead><tbody id="recBody"></tbody></table></div></div>`,
    mount: (v) => {
      const items = [
        { d: '15 Dec', t: 'Bank charges · monthly fee', a: -52.5, s: 'Create expense: Bank charges', btn: 'Create expense', done: false },
        { d: '13 Dec', t: 'Cash deposit · ref 88412', a: 3000, s: 'Likely Creek Side Catering · INV-2026-0141 is AED 3,465.00', btn: 'Match as part payment', done: false },
        { d: '11 Dec', t: 'In your books, not on statement: cheque to Global Paper Trading FZE', a: -2100, s: 'Cheque not cleared yet · it will appear next month', btn: '', timing: true, done: true }
      ];
      const draw = () => {
        const open = items.filter((i) => !i.done && !i.timing);
        const diff = open.reduce((s, i) => s + i.a, 0);
        const matched = 18 + items.filter((i) => i.done && !i.timing).length;
        v.querySelector('#recKpi').innerHTML = [['Statement balance', 'AED 284,350.40', ''], ['Balance in your books', 'AED ' + fmt(279302.9 + items.filter((i) => i.done && !i.timing).reduce((s, i) => s + i.a, 0)), ''], ['Lines matched', matched + ' of 20', ''], ['Unexplained difference', 'AED ' + fmt(diff), diff ? 'color:var(--bad)' : 'color:var(--ok)']]
          .map(([k, val, s]) => `<div class="card kpi"><div class="k">${k}</div><div class="v" style="font-size:22px;${s}">${val}</div></div>`).join('');
        v.querySelector('#recBanner').innerHTML = diff ? '' : `<div class="banner ok"><div class="round-icon" style="background:var(--ok);color:#fff">${icon('check', 20)}</div><div><b>Everything is explained.</b> The only difference is a cheque that hasn't cleared yet.</div></div>`;
        v.querySelector('#recBody').innerHTML = items.map((i, n) => `<tr><td class="muted">${i.d}</td><td>${i.t}</td><td class="num" style="font-weight:600">${i.a < 0 ? '−' : '+'}${fmt(Math.abs(i.a))}</td>
          <td class="small ${i.timing ? 'muted' : ''}">${i.s}</td><td style="white-space:nowrap">${i.timing ? '<span class="chip grey">Timing difference</span>' : i.done ? '<span class="chip ok">Done</span>' : `<button class="btn sm primary" data-i="${n}">${i.btn}</button>`}</td></tr>`).join('');
        const f = v.querySelector('#finishRec'); f.disabled = !!diff; f.style.opacity = diff ? '.5' : '1';
      };
      v.querySelector('#recBody').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { items[+b.dataset.i].done = true; toast('Done'); draw(); } });
      v.querySelector('#finishRec').addEventListener('click', () => { toast('December reconciliation locked · report saved'); setTimeout(() => { location.hash = 'banks'; }, 700); });
      draw();
    }
  };
})();
