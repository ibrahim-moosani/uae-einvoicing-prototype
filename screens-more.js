/* HR & payroll (WPS), owner mobile app preview, accountant workspace (manages many client companies). */
(function () {
  const { screens, drawers, icon, esc, fmt, fmt0, toast } = App;

  /* ---------------- HR & payroll ---------------- */
  // name, role, branch, basic, housing, transport, other, leave days left
  const EMP = [['Fatima K.', 'General manager', 'Main', 18000, 7000, 1500, 0, 22], ['Ahmed R.', 'Accountant', 'Main', 9000, 3500, 800, 0, 14], ['Priya S.', 'Sales executive', 'Main', 6500, 2500, 800, 1200, 9],
    ['Omar H.', 'Sales executive', 'Sharjah', 6000, 2500, 800, 900, 18], ['Grace L.', 'Admin assistant', 'Main', 4500, 1500, 500, 0, 25], ['Rafiq M.', 'Store keeper', 'Main', 3200, 1000, 400, 300, 11],
    ['Joseph D.', 'Driver', 'Main', 2800, 800, 0, 400, 30], ['Sana P.', 'Cashier', 'Sharjah', 3000, 1000, 400, 0, 16]];
  drawers.employee = {
    title: 'Add employee', cta: 'Save employee', done: 'Employee added',
    body: `<label class="fld">Full name<input placeholder="As on Emirates ID"></label><div class="grid g2"><label class="fld">Job title<input></label><label class="fld">Branch<select><option>Main</option><option>Sharjah</option></select></label></div>
      <div class="grid g2"><label class="fld">Emirates ID<input placeholder="784-XXXX-XXXXXXX-X"></label><label class="fld">Labour card / MOHRE no.<input></label></div>
      <div class="grid g2"><label class="fld">Basic salary (AED)<input type="number"></label><label class="fld">Housing (AED)<input type="number"></label></div>
      <div class="grid g2"><label class="fld">Bank / exchange (WPS agent)<input placeholder="e.g. Gulf Commercial Bank"></label><label class="fld">IBAN<input placeholder="AE.."></label></div>
      <label class="fld">Joining date<input type="date"></label>`
  };
  let hTab = 'payroll';
  screens.payroll = {
    title: 'HR & payroll',
    render: () => {
      const gross = EMP.reduce((s, e) => s + e[3] + e[4] + e[5] + e[6], 0);
      const basic = EMP.reduce((s, e) => s + e[3], 0);
      return `
    <div class="head"><div><h1>HR &amp; payroll</h1><div class="sub">${EMP.length} employees · December 2026 payroll · pays through WPS</div></div>
      <div class="actions"><button class="btn" data-drawer="employee">${icon('plus', 16)} Add employee</button><button class="btn primary" id="runPay">Approve &amp; create WPS file</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Gross payroll</div><div class="v">AED ${fmt0(gross)}</div></div><div class="card kpi"><div class="k">Pay date</div><div class="v" style="font-size:22px">28 Dec 2026</div></div>
      <div class="card kpi"><div class="k">End-of-service accrued</div><div class="v">AED 58,200</div><div class="s">Gratuity provision</div></div><div class="card kpi"><div class="k">Visas / IDs expiring in 60 days</div><div class="v" style="color:var(--warn)">2</div></div></div>
    <div class="tabs" id="hTabs"><button data-t="payroll">December payroll</button><button data-t="people">Employees</button><button data-t="leave">Leave &amp; documents</button></div>
    <div class="card" id="hBody"></div>
    <div class="small muted">Basic salaries total AED ${fmt0(basic)}. The WPS salary file (SIF) is uploaded to your bank or exchange house.</div>`;
    },
    mount: (v) => {
      const draw = () => {
        v.querySelectorAll('#hTabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === hTab));
        let html = '';
        if (hTab === 'payroll') {
          let tot = 0;
          html = `<div class="tbl-wrap"><table class="t"><thead><tr><th>Employee</th><th class="num">Basic</th><th class="num">Housing</th><th class="num">Transport</th><th class="num">Overtime / other</th><th class="num">Net pay (AED)</th></tr></thead><tbody>
            ${EMP.map((e) => { const n = e[3] + e[4] + e[5] + e[6]; tot += n; return `<tr><td><b>${e[0]}</b><div class="small muted">${e[1]}</div></td><td class="num">${fmt0(e[3])}</td><td class="num">${fmt0(e[4])}</td><td class="num">${fmt0(e[5])}</td><td class="num">${fmt0(e[6])}</td><td class="num" style="font-weight:700">${fmt(n)}</td></tr>`; }).join('')}
            </tbody><tfoot><tr><td><b>Total</b></td><td></td><td></td><td></td><td></td><td class="num"><b>${fmt(tot)}</b></td></tr></tfoot></table></div>`;
        } else if (hTab === 'people') {
          html = `<div class="tbl-wrap"><table class="t"><thead><tr><th>Name</th><th>Job</th><th>Branch</th><th>Emirates ID</th><th>Visa expiry</th><th>Status</th></tr></thead><tbody>
            ${EMP.map((e, i) => `<tr><td><b>${e[0]}</b></td><td>${e[1]}</td><td>${e[2]}</td><td class="muted">784-····-·······-${i + 1}</td><td>${i === 5 ? '<span class="chip warn">12 Feb 2027</span>' : i === 6 ? '<span class="chip warn">3 Jan 2027</span>' : '2028'}</td><td><span class="chip ok">Active</span></td></tr>`).join('')}</tbody></table></div>`;
        } else {
          html = `<div class="tbl-wrap"><table class="t"><thead><tr><th>Employee</th><th class="num">Annual leave left</th><th>Upcoming leave</th><th>Documents</th></tr></thead><tbody>
            ${EMP.map((e, i) => `<tr><td><b>${e[0]}</b></td><td class="num">${e[7]} days</td><td>${i === 2 ? '24–31 Dec <span class="chip info">Approved</span>' : i === 4 ? '2–9 Jan <button class="btn sm primary" data-toast="Leave approved">Approve</button>' : '—'}</td><td class="small muted">Passport, Emirates ID, contract</td></tr>`).join('')}</tbody></table></div>`;
        }
        v.querySelector('#hBody').innerHTML = html;
      };
      v.querySelector('#hTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { hTab = b.dataset.t; draw(); } });
      v.querySelector('#runPay').addEventListener('click', () => toast('Payroll approved · WPS file (SIF) created · payslips emailed'));
      draw();
    }
  };

  /* ---------------- Owner mobile app preview ---------------- */
  const phone = (title, body) => `<div class="phone"><div class="phone-notch"></div><div class="phone-head">${title}</div><div class="phone-body">${body}</div></div>`;
  screens.mobile = {
    title: 'Mobile app',
    render: () => {
      const b = App.brand();
      return `
    <div class="head"><div><h1>Owner mobile app</h1><div class="sub">Preview of the iPhone and Android app for owners and managers</div></div>
      <div class="actions"><button class="btn" data-toast="Download link sent to your phone">Send me the app link</button></div></div>
    <div style="display:flex;flex-wrap:wrap;gap:28px;justify-content:center">
      ${phone(`${App.logoTile(28)}<b>${esc(b.name)}</b>`, `<div class="muted small">Today</div><div style="font-size:26px;font-weight:700">AED 12,840</div><div class="small" style="color:var(--ok)">+18% vs last Thursday</div>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px"><div class="card" style="padding:10px"><div class="small muted">Invoices</div><b>14</b></div><div class="card" style="padding:10px"><div class="small muted">POS sales</div><b>84</b></div><div class="card" style="padding:10px"><div class="small muted">Received</div><b>AED 9,1k</b></div><div class="card" style="padding:10px"><div class="small muted">Bank</div><b>AED 475k</b></div></div>
        <div class="bars" style="height:90px">${[30, 52, 41, 66, 48, 72, 60].map((h, i) => `<div class="b"><i style="height:${h}px"></i><span>${'MTWTFSS'[i]}</span></div>`).join('')}</div>`)}
      ${phone('<b>Approvals</b><span class="chip warn">4</span>', ['PO-2026-0031 · AED 9,450', 'Credit note · AED 1,200', 'Expense · AED 840', 'Discount 15% · AED 6,930'].map((t) => `<div class="card" style="padding:10px;display:flex;flex-direction:column;gap:8px"><b class="small">${t}</b><div style="display:flex;gap:6px"><button class="btn sm primary" style="flex:1;justify-content:center" data-toast="Approved">Approve</button><button class="btn sm" style="flex:1;justify-content:center" data-toast="Rejected">Reject</button></div></div>`).join(''))}
      ${phone('<b>Notifications</b>', [['bad', 'Invoice rejected', 'INV-2026-0147 · Buyer TRN not registered'], ['ok', 'Payment received', 'Palm Tech Solutions · AED 12,300'], ['warn', 'Low stock', 'Toner cartridge · 8 left'], ['info', 'Supplier e-invoice', 'Global Paper Trading · AED 9,450'], ['warn', 'Visa expiring', 'Joseph D. · 3 Jan 2027']]
        .map(([c, t, d]) => `<div style="display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span class="dot" style="background:var(--${c === 'ok' ? 'ok' : c === 'bad' ? 'bad' : c === 'warn' ? 'warn' : 'info'});margin-top:6px;flex-shrink:0"></span><div><b class="small">${t}</b><div class="small muted">${d}</div></div></div>`).join(''))}
    </div>`;
    }
  };

  /* ---------------- Accountant workspace ---------------- */
  const CLIENTS = [['Al Noor Trading LLC', 'Q4 VAT due 28 Jan', 'Books up to date', 'ok', 2, 'Today'], ['Desert Rose Contracting', 'Q4 VAT due 28 Jan', '14 bank lines to match', 'warn', 5, 'Yesterday'],
    ['Marina Fresh Foods', 'Monthly VAT due 28 Dec', 'Return ready to file', 'info', 1, '2 days ago'], ['Creek Side Catering', 'ASP not appointed', 'Onboarding', 'bad', 4, '5 days ago'],
    ['Sahara Building Materials', 'Corporate tax return due 30 Sep 2027', 'Year-end review', 'warn', 3, '1 week ago'], ['Jumeirah Print House', 'Q4 VAT due 28 Jan', 'Books up to date', 'ok', 0, '3 days ago']];
  screens['a-clients'] = {
    title: 'Accountant · clients',
    render: () => `
    <div class="head"><div><h1>My client companies</h1><div class="sub">Gulf Ledger Accounting · 6 clients on [Your brand] · you earn 20% referral commission</div></div>
      <div class="actions"><button class="btn primary" data-toast="Invite sent · the client will be linked to your practice">${icon('plus', 16)} Invite a client</button></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Clients</div><div class="v">6</div></div><div class="card kpi"><div class="k">Open tasks</div><div class="v">15</div></div><div class="card kpi"><div class="k">VAT returns due this month</div><div class="v" style="color:var(--warn)">1</div></div><div class="card kpi"><div class="k">Commission this month</div><div class="v">AED 238</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Client</th><th>Next deadline</th><th>Status</th><th class="num">Open tasks</th><th>Last activity</th><th></th></tr></thead><tbody>
      ${CLIENTS.map((c) => `<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td><span class="chip ${c[3]}">${c[2]}</span></td><td class="num">${c[4]}</td><td class="muted">${c[5]}</td><td><button class="btn sm" data-go="dashboard" data-toast="Opened ${esc(c[0])} as accountant">Open books</button></td></tr>`).join('')}
    </tbody></table></div></div>`
  };
  screens['a-tasks'] = {
    title: 'Accountant · tasks',
    render: () => `
    <div class="head"><div><h1>Tasks across clients</h1><div class="sub">Everything you need to do, sorted by deadline</div></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th></th><th>Task</th><th>Client</th><th>Due</th><th>Priority</th></tr></thead><tbody id="tBody">
      ${[['File monthly VAT return', 'Marina Fresh Foods', '28 Dec', 'bad', 'High'], ['Match 14 bank lines', 'Desert Rose Contracting', '31 Dec', 'warn', 'Medium'], ['Appoint ASP before deadline', 'Creek Side Catering', '31 Mar 2027', 'bad', 'High'],
        ['Review year-end stock count', 'Sahara Building Materials', '5 Jan', 'warn', 'Medium'], ['Approve December payroll', 'Al Noor Trading LLC', '26 Dec', 'warn', 'Medium'], ['Send Q4 VAT worksheet to client', 'Jumeirah Print House', '20 Jan', 'grey', 'Low']]
        .map((t) => `<tr><td><input type="checkbox" aria-label="Done: ${t[0]}"></td><td><b>${t[0]}</b></td><td>${t[1]}</td><td>${t[2]}</td><td><span class="chip ${t[3]}">${t[4]}</span></td></tr>`).join('')}
    </tbody></table></div></div>`,
    mount: (v) => v.querySelector('#tBody').addEventListener('change', (e) => { if (e.target.checked) { e.target.closest('tr').style.opacity = '.45'; toast('Task done'); } else e.target.closest('tr').style.opacity = '1'; })
  };
})();
