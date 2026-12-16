/* Expenses (receipt reading), chart of accounts & journals, P&L / balance sheet, corporate tax, currencies, smart insights. */
(function () {
  const { screens, drawers, icon, esc, fmt, fmt0, toast } = App;

  /* ---------------- Expenses with receipt upload ---------------- */
  const EXP = [['17 Dec', 'Al Fanar Restaurant', 'Entertainment', 'Petty cash', 840, 40, 'Waiting approval'], ['16 Dec', 'ADNOC station', 'Fuel', 'Company card', 210, 10, 'Recorded'],
    ['15 Dec', 'Office Tech Supplies', 'Office supplies', 'Current account', 525, 25, 'Recorded'], ['12 Dec', 'Dubai Municipality', 'Licences & fees', 'Current account', 1250, 0, 'Recorded'], ['10 Dec', 'Emirates Telecom Services', 'Telephone & internet', 'Direct debit', 1365, 65, 'Recorded']];
  screens.expenses = {
    title: 'Expenses',
    render: () => `
    <div class="head"><div><h1>Expenses</h1><div class="sub">Snap a receipt — we read the supplier, date, amount and VAT for you</div></div>
      <div class="actions"><button class="btn" data-toast="Exported to Excel">Export</button></div></div>
    <div class="row"><div class="card col-1 pad stack"><h2>Add an expense</h2>
        <label class="drop" style="cursor:pointer;flex-direction:column;text-align:center" id="rcDrop"><div class="logo-preview" id="rcPrev" style="width:100%;height:150px">Drop a receipt photo or PDF here<br>or click to choose</div><input type="file" id="rcFile" accept="image/*,.pdf" hidden></label>
        <div id="rcStatus" class="small muted"></div>
        <div class="grid g2"><label class="fld">Supplier<input id="eSup"></label><label class="fld">Date<input id="eDate" type="date"></label>
          <label class="fld">Total incl. VAT (AED)<input id="eAmt" type="number" step="0.01"></label><label class="fld">VAT (AED)<input id="eVat" type="number" step="0.01"></label>
          <label class="fld">Category<select id="eCat"><option>Office supplies</option><option>Fuel</option><option>Entertainment</option><option>Travel</option><option>Licences & fees</option><option>Repairs</option></select></label>
          <label class="fld">Paid from<select><option>Petty cash · Main</option><option>Company card</option><option>Current account</option></select></label></div>
        <div class="small muted">Entertainment is only 50% deductible for corporate tax — we track that for you.</div>
        <button class="btn primary" id="eSave">Save expense</button></div>
      <div class="card col-2"><div class="card-head"><h2>Recent expenses</h2><span class="muted small">December: AED 4,190 · VAT reclaimable AED 100</span></div>
        <div class="tbl-wrap"><table class="t"><thead><tr><th>Date</th><th>Supplier</th><th>Category</th><th>Paid from</th><th class="num">Total (AED)</th><th class="num">VAT</th><th>Status</th></tr></thead><tbody>
        ${EXP.map((e) => `<tr><td class="muted">${e[0]}</td><td><b>${e[1]}</b></td><td>${e[2]}</td><td class="small">${e[3]}</td><td class="num">${fmt(e[4])}</td><td class="num">${fmt(e[5])}</td><td><span class="chip ${e[6] === 'Recorded' ? 'ok' : 'warn'}">${e[6]}</span></td></tr>`).join('')}
        </tbody></table></div></div></div>`,
    mount: (v) => {
      v.querySelector('#rcFile').addEventListener('change', (e) => {
        const f = e.target.files[0]; if (!f) return;
        const st = v.querySelector('#rcStatus'); st.textContent = 'Reading receipt…';
        if (f.type.startsWith('image/')) { const r = new FileReader(); r.onload = () => { v.querySelector('#rcPrev').innerHTML = `<img src="${r.result}" alt="Receipt">`; }; r.readAsDataURL(f); }
        else v.querySelector('#rcPrev').textContent = f.name;
        setTimeout(() => {
          v.querySelector('#eSup').value = 'Office Tech Supplies'; v.querySelector('#eDate').value = '2026-12-17';
          v.querySelector('#eAmt').value = '262.50'; v.querySelector('#eVat').value = '12.50'; v.querySelector('#eCat').value = 'Office supplies';
          st.innerHTML = '<span class="check">✓</span> Read automatically · please check the details (prototype shows sample values)';
        }, 900);
      });
      v.querySelector('#eSave').addEventListener('click', () => toast('Expense saved · VAT added to input VAT'));
    }
  };

  /* ---------------- Chart of accounts & journals ---------------- */
  const COA = [['1000', 'Cash & bank', 'Asset', 475454.40], ['1100', 'Accounts receivable', 'Asset', 92410], ['1200', 'Inventory', 'Asset', 44346], ['1500', 'Furniture & equipment (net)', 'Asset', 96000],
    ['2000', 'Accounts payable', 'Liability', 61800], ['2100', 'VAT payable', 'Liability', 39788], ['2200', 'Corporate tax provision', 'Liability', 7956], ['2300', 'End-of-service provision', 'Liability', 58200],
    ['3000', 'Share capital', 'Equity', 300000], ['3100', 'Retained earnings', 'Equity', 240466.40], ['4000', 'Sales', 'Income', 3412600], ['5000', 'Cost of goods sold', 'Expense', 2180400], ['6100', 'Salaries & benefits', 'Expense', 486000], ['6200', 'Rent', 'Expense', 120000]];
  const JV = [['JV-2026-0118', '17 Dec', 'Sales invoice INV-2026-0148', [['1100 Accounts receivable', 4725, 0], ['4000 Sales', 0, 4500], ['2100 VAT payable', 0, 225]]],
    ['JV-2026-0117', '17 Dec', 'Receipt RCPT-2026-0093', [['1000 Cash & bank', 12300, 0], ['1100 Accounts receivable', 0, 12300]]],
    ['JV-2026-0116', '15 Dec', 'Monthly depreciation', [['6900 Depreciation', 2000, 0], ['1500 Furniture & equipment (net)', 0, 2000]]]];
  let lTab = 'accounts';
  drawers.journal = {
    title: 'Manual journal entry', cta: 'Post entry', done: 'Journal JV-2026-0119 posted',
    body: `<label class="fld">Date<input type="date" value="2026-12-17"></label><label class="fld">Description<input value="Prepaid rent adjustment"></label>
      <div class="grid g2"><label class="fld">Debit account<select><option>6200 Rent</option><option>6900 Depreciation</option></select></label><label class="fld">Amount<input type="number" value="10000"></label></div>
      <div class="grid g2"><label class="fld">Credit account<select><option>1300 Prepaid expenses</option><option>1000 Cash & bank</option></select></label><label class="fld">Amount<input type="number" value="10000"></label></div>
      <div class="small muted">Debits must equal credits before you can post.</div>`
  };
  screens.ledger = {
    title: 'Accounts & journals',
    render: () => `
    <div class="head"><div><h1>Accounts &amp; journals</h1><div class="sub">Double-entry bookkeeping, posted automatically from invoices, receipts and payments</div></div>
      <div class="actions"><a class="btn" href="#financials">Financial statements</a><button class="btn primary" data-drawer="journal">${icon('plus', 16)} Journal entry</button></div></div>
    <div class="tabs" id="lTabs"><button data-t="accounts">Chart of accounts</button><button data-t="journals">Journal entries</button></div>
    <div class="card" id="lBody"></div>`,
    mount: (v) => {
      const draw = () => {
        v.querySelectorAll('#lTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === lTab));
        v.querySelector('#lBody').innerHTML = lTab === 'accounts'
          ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Code</th><th>Account</th><th>Type</th><th class="num">Balance (AED)</th></tr></thead><tbody>${COA.map((a) => `<tr><td class="muted">${a[0]}</td><td><b>${a[1]}</b></td><td><span class="chip grey">${a[2]}</span></td><td class="num">${fmt(a[3])}</td></tr>`).join('')}</tbody></table></div>`
          : JV.map((j) => `<div style="padding:14px 20px;border-bottom:1px solid var(--line)"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${j[0]} · ${j[2]}</b><span class="muted">${j[1]} Dec 2026</span></div>
              <table class="t" style="margin-top:8px"><thead><tr><th>Account</th><th class="num">Debit</th><th class="num">Credit</th></tr></thead><tbody>${j[3].map((l) => `<tr><td>${l[0]}</td><td class="num">${l[1] ? fmt(l[1]) : ''}</td><td class="num">${l[2] ? fmt(l[2]) : ''}</td></tr>`).join('')}</tbody></table></div>`).join('');
      };
      v.querySelector('#lTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { lTab = b.dataset.t; draw(); } });
      draw();
    }
  };

  /* ---------------- Profit & loss and balance sheet ---------------- */
  let fTab = 'pl';
  const row = (l, v, b) => `<tr><td style="${b ? 'font-weight:700' : 'padding-inline-start:28px'}">${l}</td><td class="num" style="${b ? 'font-weight:700' : ''}">${v === '' ? '' : fmt(v)}</td></tr>`;
  screens.financials = {
    title: 'Financial statements',
    render: () => `
    <div class="head"><div><h1>Financial statements</h1><div class="sub">Year to date · 1 Jan – 17 Dec 2026 · AED</div></div>
      <div class="actions"><select class="input" style="width:auto" aria-label="Period"><option>Year to date</option><option>Q4 2026</option><option>December 2026</option></select><button class="btn" data-toast="PDF downloaded">Download PDF</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Revenue</div><div class="v">3.41M</div></div><div class="card kpi"><div class="k">Gross margin</div><div class="v">36.1%</div></div><div class="card kpi"><div class="k">Net profit</div><div class="v" style="color:var(--ok)">457,400</div></div><div class="card kpi"><div class="k">Cash</div><div class="v">475,454</div></div></div>
    <div class="tabs" id="fTabs"><button data-t="pl">Profit &amp; loss</button><button data-t="bs">Balance sheet</button><button data-t="cf">Cash flow</button></div>
    <div class="card" style="max-width:760px"><div class="tbl-wrap"><table class="t"><tbody id="fBody"></tbody></table></div></div>`,
    mount: (v) => {
      const T = {
        pl: [['Revenue', '', 1], ['Sales', 3412600], ['Cost of goods sold', -2180400], ['Gross profit', 1232200, 1], ['Operating expenses', '', 1], ['Salaries & benefits', -486000], ['Rent', -120000], ['Utilities & telecom', -38400], ['Marketing', -42000], ['Bank charges', -3150], ['Depreciation', -24000], ['Other expenses', -61250], ['Total expenses', -774800, 1], ['Net profit before tax', 457400, 1]],
        bs: [['Assets', '', 1], ['Cash & bank', 475454.40], ['Accounts receivable', 92410], ['Inventory', 44346], ['Furniture & equipment', 96000], ['Total assets', 708210.40, 1], ['Liabilities', '', 1], ['Accounts payable', 61800], ['VAT payable', 39788], ['Corporate tax provision', 7956], ['End-of-service provision', 58200], ['Total liabilities', 167744, 1], ['Equity', '', 1], ['Share capital', 300000], ['Retained earnings', 240466.40], ['Total liabilities & equity', 708210.40, 1]],
        cf: [['Operating activities', '', 1], ['Net profit', 457400], ['Depreciation', 24000], ['Change in receivables', -18300], ['Change in inventory', -6120], ['Change in payables', 9400], ['Net cash from operations', 466380, 1], ['Investing', '', 1], ['Furniture & equipment bought', -32000], ['Financing', '', 1], ['Dividends paid', -150000], ['Net change in cash', 284380, 1]]
      };
      const draw = () => { v.querySelector('#fBody').innerHTML = T[fTab].map((r) => row(r[0], r[1], r[2])).join(''); v.querySelectorAll('#fTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === fTab)); };
      v.querySelector('#fTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { fTab = b.dataset.t; draw(); } });
      draw();
    }
  };

  /* ---------------- Corporate tax helper ---------------- */
  screens['corporate-tax'] = {
    title: 'Corporate tax',
    render: () => `
    <div class="head"><div><h1>Corporate tax helper</h1><div class="sub">Financial year 2026 · estimate from your books · check with your tax agent before filing on EmaraTax</div></div>
      <div class="actions"><button class="btn" data-toast="Working paper exported to Excel">Export working paper</button><button class="btn primary" data-toast="Shared with your tax agent">Share with tax agent</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Accounting profit</div><div class="v">AED 457,400</div></div><div class="card kpi"><div class="k">Taxable income</div><div class="v">AED 463,400</div></div>
      <div class="card kpi" style="border-color:var(--brand)"><div class="k">Estimated corporate tax</div><div class="v" style="color:var(--brand)">AED 7,956</div></div><div class="card kpi"><div class="k">Return due</div><div class="v" style="font-size:22px">30 Sep 2027</div><div class="s">9 months after year end</div></div></div>
    <div class="row"><div class="card col-2"><div class="card-head"><h2>How we got there</h2></div><div class="tbl-wrap"><table class="t"><tbody>
      ${[['Net profit before tax (from your books)', 457400], ['Add: 50% of entertainment expenses (not deductible)', 6000], ['Add: fines and penalties', 0], ['Taxable income', 463400, 1], ['First AED 375,000 at 0%', 0], ['Remaining AED 88,400 at 9%', 7956], ['Estimated corporate tax', 7956, 1]]
        .map((r) => `<tr><td style="${r[2] ? 'font-weight:700' : ''}">${r[0]}</td><td class="num" style="${r[2] ? 'font-weight:700' : ''}">${fmt(r[1])}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="col-1 stack"><div class="card pad stack"><h2>Checklist</h2>
        ${[['Registered for corporate tax', 1], ['Financial year set (Jan–Dec)', 1], ['Expenses categorised', 1], ['Small business relief reviewed with tax agent', 0], ['Transfer pricing disclosure (if needed)', 0]].map(([t, ok]) => `<div style="display:flex;gap:10px"><span style="color:${ok ? 'var(--ok)' : 'var(--warn)'};font-weight:700">${ok ? '✓' : '!'}</span>${t}</div>`).join('')}</div>
        <div class="banner warn small">This is an estimate to help you plan. Rules and reliefs change — confirm with a registered tax agent.</div></div></div>`
  };

  /* ---------------- Currencies ---------------- */
  screens.currencies = {
    title: 'Currencies',
    render: () => `
    <div class="head"><div><h1>Currencies</h1><div class="sub">Invoice in foreign currency · VAT is always shown in AED too, as UAE rules require</div></div>
      <div class="actions"><button class="btn primary" data-toast="Rates updated from the central bank feed">Update rates now</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Currency</th><th class="num">Rate to AED</th><th>Source</th><th>Updated</th><th>Use on invoices</th></tr></thead><tbody>
      ${[['USD — US dollar', '3.6725', 'Fixed peg'], ['EUR — Euro', '3.8410', 'Daily feed'], ['SAR — Saudi riyal', '0.9793', 'Daily feed'], ['GBP — British pound', '4.6120', 'Daily feed'], ['INR — Indian rupee', '0.0433', 'Daily feed']]
        .map((c, i) => `<tr><td><b>${c[0]}</b></td><td class="num">${c[1]}</td><td>${c[2]}</td><td class="muted">Today 08:00</td><td><button class="switch ${i < 3 ? 'on' : ''}" aria-pressed="${i < 3}" aria-label="Use ${c[0]}" data-sw></button></td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="card pad stack" style="max-width:560px"><h2>Example: USD invoice</h2><div class="kv"><span>Invoice total</span><b>USD 4,900.00</b></div><div class="kv"><span>Rate</span><span>3.6725</span></div><div class="kv"><span>Total in AED</span><span>AED 17,995.25</span></div><div class="kv"><span>VAT</span><span>Zero-rated export · AED 0.00</span></div></div>`,
    mount: (v) => v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }))
  };

  /* ---------------- Smart insights & cash-flow forecast ---------------- */
  screens.insights = {
    title: 'Insights & alerts',
    render: () => {
      const wk = [[42, 31], [38, 46], [51, 29], [35, 33], [47, 52], [44, 30], [39, 35], [53, 31]];
      let bal = 475;
      return `
    <div class="head"><div><h1>Insights &amp; alerts</h1><div class="sub">We watch your numbers and tell you what needs attention</div></div></div>
    <div class="grid g2">
      ${[['bad', 'Possible duplicate supplier bill', 'SUP-88213 and SUP-88214 from Global Paper Trading are both AED 9,450 on the same day.', 'Review bills', 'purchases'],
        ['warn', 'Unusual invoice', 'INV-2026-0145 (AED 38,955) is 4× larger than Desert Rose Contracting usually buys.', 'Open invoice', 'invoice'],
        ['warn', 'Customer paying slower', 'Gulf Star Hospitality now pays in 52 days on average, up from 28.', 'See customer', 'customers'],
        ['ok', 'Stock running out soon', 'At current sales, A4 paper runs out in 11 days. A reorder takes 5 days.', 'Reorder', 'inventory']]
        .map(([c, t, d, b, go]) => `<div class="card pad stack" style="gap:8px;border-inline-start:4px solid var(--${c === 'ok' ? 'brand' : c})"><b>${t}</b><div class="muted">${d}</div><a class="btn sm" style="align-self:flex-start" href="#${go}">${b}</a></div>`).join('')}
    </div>
    <div class="card"><div class="card-head"><h2>Cash-flow forecast · next 8 weeks (AED thousands)</h2><span class="small muted">From due invoices, bills, payroll and recurring items</span></div>
      <div style="padding:0 20px 20px"><div class="bars" style="height:200px">
        ${wk.map(([i, o], n) => { bal += i - o; return `<div class="b"><span style="font-weight:600;color:var(--ink)">${bal}</span><div style="display:flex;gap:3px;align-items:flex-end;width:100%;justify-content:center"><i style="height:${i * 2.4}px;max-width:18px"></i><i style="height:${o * 2.4}px;max-width:18px;background:#F59E0B"></i></div><span>W${n + 1}</span></div>`; }).join('')}
      </div><div class="small muted" style="display:flex;gap:16px;margin-top:8px"><span><i style="display:inline-block;width:10px;height:10px;background:var(--brand);border-radius:2px"></i> Money in</span><span><i style="display:inline-block;width:10px;height:10px;background:#F59E0B;border-radius:2px"></i> Money out</span><span>Numbers on top: forecast bank balance</span></div></div></div>`;
    }
  };
})();
