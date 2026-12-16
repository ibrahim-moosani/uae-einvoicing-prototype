/* Platform admin (you, the software owner): all companies, onboarding, plans, ASP costs. */
(function () {
  const { screens, drawers, icon, fmt, fmt0, toast } = App;

  const COMPANIES = [
    ['Al Noor Trading LLC', 'Business', 6, 148, 300, 'Live', 'Registered', 199],
    ['Desert Rose Contracting', 'Business', 9, 412, 300, 'Live', 'Registered', 199],
    ['Marina Fresh Foods', 'Starter', 2, 61, 100, 'Live', 'Registered', 99],
    ['Blue Lagoon Hotels', 'Enterprise', 24, 1830, 2000, 'Live', 'Registered', 899],
    ['Creek Side Catering', 'Starter', 1, 0, 100, 'Onboarding', 'Pending', 99],
    ['Sahara Building Materials', 'Business', 5, 233, 300, 'Live', 'Registered', 199],
    ['Jumeirah Print House', 'Starter', 2, 44, 100, 'Live', 'Registered', 99],
    ['Al Wasl Auto Parts', 'Business', 4, 0, 300, 'Onboarding', 'Not started', 199],
    ['Palm Tech Solutions', 'Business', 7, 198, 300, 'Suspended', 'Registered', 199]
  ];
  const stChip = (s) => `<span class="chip ${s === 'Live' ? 'ok' : s === 'Onboarding' ? 'info' : 'bad'}">${s}</span>`;
  const aspChip = (s) => `<span class="chip ${s === 'Registered' ? 'ok' : s === 'Pending' ? 'warn' : 'bad'}">${s}</span>`;

  /* ---------------- Overview ---------------- */
  screens['p-overview'] = {
    title: 'Platform overview',
    render: () => `
    <div class="head"><div><h1>Platform overview</h1><div class="sub">All companies using your e-invoicing app · December 2026 · sample figures</div></div>
      <div class="actions"><a class="btn" href="#p-plans">Pricing calculator</a><button class="btn primary" data-drawer="company">${icon('plus', 16)} Add company</button></div></div>
    <div class="grid g4">
      <div class="card kpi"><div class="k">Active companies</div><div class="v">50</div><div class="s">44 live · 6 onboarding</div></div>
      <div class="card kpi"><div class="k">Monthly revenue</div><div class="v">AED 9,950</div><div class="s">+AED 1,194 vs Nov</div></div>
      <div class="card kpi"><div class="k">E-invoices this month</div><div class="v">7,420</div><div class="s">Across all companies</div></div>
      <div class="card kpi"><div class="k">ASP cost this month</div><div class="v">AED 2,983</div><div class="s">≈ AED 0.40 per invoice</div></div></div>
    <div class="row">
      <div class="card col-2"><div class="card-head"><h2>E-invoices per month (all companies)</h2></div><div style="padding:0 20px 20px"><div class="bars">
        ${[['Jul', 1200], ['Aug', 2650], ['Sep', 3900], ['Oct', 5100], ['Nov', 6480], ['Dec', 7420]].map(([m, v]) => `<div class="b"><span style="font-weight:600;color:var(--ink)">${fmt0(v)}</span><i style="height:${v / 50}px;background:#6366F1"></i><span>${m}</span></div>`).join('')}</div></div></div>
      <div class="col-1 stack"><h2 class="section-title">Deadline watch</h2>
        <div class="card pad stack" style="gap:8px"><div class="small" style="color:var(--bad);font-weight:600">4 companies have not appointed an ASP</div><div>Deadline for businesses under AED 50m: <b>31 Mar 2027</b>.</div><a class="btn sm" style="align-self:flex-start" href="#p-onboarding">Open onboarding</a></div>
        <div class="card pad stack" style="gap:8px"><div class="small" style="color:var(--warn);font-weight:600">2 companies over their plan limit</div><div>Desert Rose Contracting and 1 more. Suggest an upgrade.</div><a class="btn sm" style="align-self:flex-start" href="#p-companies">View companies</a></div>
        <div class="card pad stack" style="gap:8px"><div class="small muted" style="font-weight:600">Gross margin this month</div><div style="font-size:24px;font-weight:700;color:var(--ok)">AED 5,967 · 60%</div><div class="small muted">Revenue − ASP cost − hosting (AED 1,000)</div></div></div></div>`
  };

  /* ---------------- Companies ---------------- */
  drawers.company = {
    title: 'Add a company', cta: 'Create & send invite', done: 'Company created · owner invited by email',
    body: `<label class="fld">Company legal name<input placeholder="e.g. Gulf Star Hospitality LLC"></label><label class="fld">TRN<input placeholder="15 digits"></label>
      <label class="fld">Owner email<input type="email" placeholder="owner@company.ae"></label>
      <label class="fld">Plan<select><option>Starter · AED 99/month</option><option>Business · AED 199/month</option><option>Enterprise · custom</option></select></label>
      <label class="fld">Annual revenue band<select><option>Under AED 50m (go-live 1 Jul 2027)</option><option>AED 50m or more (go-live 1 Jan 2027)</option></select></label>
      <div class="small muted">We register the company with your ASP partner automatically after the owner verifies the TRN.</div>`
  };
  screens['p-companies'] = {
    title: 'Companies',
    render: () => `
    <div class="head"><div><h1>Companies</h1><div class="sub">50 companies · sample list</div></div>
      <div class="actions"><button class="btn" data-toast="Exported to Excel">Export</button><button class="btn primary" data-drawer="company">${icon('plus', 16)} Add company</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Company</th><th>Plan</th><th class="num">Users</th><th>Invoices this month</th><th>Status</th><th>ASP registration</th><th class="num">MRR (AED)</th><th></th></tr></thead><tbody>
      ${COMPANIES.map((c) => {
        const pct = Math.min(100, Math.round((c[3] / c[4]) * 100)); const over = c[3] > c[4];
        return `<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td class="num">${c[2]}</td>
        <td style="min-width:170px"><div class="small" style="${over ? 'color:var(--bad);font-weight:600' : ''}">${fmt0(c[3])} / ${fmt0(c[4])}${over ? ' · over limit' : ''}</div><div class="meter" style="margin-top:4px"><i style="width:${pct}%;background:${over ? 'var(--bad)' : '#6366F1'}"></i></div></td>
        <td>${stChip(c[5])}</td><td>${aspChip(c[6])}</td><td class="num">${fmt0(c[7])}</td>
        <td style="white-space:nowrap"><button class="btn sm" data-go="dashboard" data-toast="Opened ${c[0]} in support mode (logged in audit)">Support login</button></td></tr>`;
      }).join('')}
    </tbody></table></div><div class="tbl-foot"><span>Showing 9 of 50</span><span>Page 1 of 6</span></div></div>`
  };

  /* ---------------- Onboarding pipeline ---------------- */
  screens['p-onboarding'] = {
    title: 'Onboarding',
    render: () => {
      const cols = [
        ['Signed up', [['Al Wasl Auto Parts', 'Business'], ['Gulf Star Hospitality', 'Business']]],
        ['TRN verified', [['Creek Side Catering', 'Starter'], ['Emirates Office Supplies', 'Business']]],
        ['ASP registered', [['Oasis Pharmacy Group', 'Enterprise'], ['Marina Fresh Foods', 'Starter']]],
        ['Testing in sandbox', [['Sunrise Electronics', 'Business']]],
        ['Live', [['Al Noor Trading LLC', 'Business'], ['Desert Rose Contracting', 'Business'], ['+ 42 more', '']]]
      ];
      return `
    <div class="head"><div><h1>Onboarding</h1><div class="sub">Get every company live before its deadline · ASP appointment due 31 Mar 2027</div></div>
      <div class="actions"><button class="btn primary" data-drawer="company">${icon('plus', 16)} Add company</button></div></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:start">
      ${cols.map(([t, items], i) => `<div class="card" style="background:var(--subtle)"><div class="card-head" style="padding:12px 14px"><b>${t}</b><span class="chip ${i === 4 ? 'ok' : 'grey'}">${i === 4 ? 44 : items.length}</span></div>
        <div class="stack" style="gap:8px;padding:0 10px 12px">${items.map(([n, p]) => `<div class="card" style="padding:12px"><b>${n}</b>${p ? `<div class="small muted">${p} plan</div>` : ''}${i < 4 && p ? `<button class="btn sm" style="margin-top:8px" data-toast="${n} moved to the next step">Next step ›</button>` : ''}</div>`).join('')}</div></div>`).join('')}
    </div>`;
    }
  };

  /* ---------------- Plans & pricing (with calculator) ---------------- */
  screens['p-plans'] = {
    title: 'Plans & pricing',
    render: () => `
    <div class="head"><div><h1>Plans &amp; pricing</h1><div class="sub">What companies pay you. Prices are examples you can change.</div></div>
      <div class="actions"><button class="btn primary" data-toast="Plan changes saved">Save plans</button></div></div>
    <div class="grid g3">
      ${[['Starter', 99, '100 e-invoices / month', ['1 branch, 2 users', 'Invoices, customers, products', 'Excel import', 'Email support']], ['Business', 199, '300 e-invoices / month', ['3 branches, 10 users', 'Received invoices & input VAT', 'VAT reports, audit log', 'WhatsApp support']], ['Enterprise', 899, '2,000 e-invoices / month', ['Unlimited branches & users', 'Custom roles, API access', 'Own invoice templates', 'Dedicated account manager']]]
        .map(([n, p, inc, f], i) => `<div class="card pad stack" style="${i === 1 ? 'border:2px solid #6366F1' : ''}"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${n}</h2>${i === 1 ? '<span class="chip info">Most popular</span>' : ''}</div>
          <div><span style="font-size:30px;font-weight:700">AED ${p}</span> <span class="muted">/ month</span></div><div class="muted">${inc} · extra AED 0.60 each</div>
          <ul style="margin:0;padding-inline-start:18px;display:flex;flex-direction:column;gap:6px">${f.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
    <div class="card pad stack"><h2>Profit calculator</h2><div class="small muted">Change the numbers to see your monthly result.</div>
      <div class="grid g4" id="calc">
        <label class="fld">Companies<input type="number" id="cN" value="50" min="0"></label>
        <label class="fld">Avg. price per company (AED)<input type="number" id="cP" value="199" min="0"></label>
        <label class="fld">Avg. invoices per company<input type="number" id="cI" value="150" min="0"></label>
        <label class="fld">ASP cost per invoice (AED)<input type="number" id="cA" value="0.40" step="0.05" min="0"></label>
        <label class="fld">Hosting & tools per month (AED)<input type="number" id="cH" value="1000" min="0"></label>
        <label class="fld">One-time setup fee (AED)<input type="number" id="cS" value="500" min="0"></label></div>
      <div class="grid g4" id="calcOut"></div></div>`,
    mount: (v) => {
      const calc = () => {
        const g = (id) => +v.querySelector(id).value || 0;
        const n = g('#cN'), rev = n * g('#cP'), asp = n * g('#cI') * g('#cA'), host = g('#cH'), profit = rev - asp - host;
        const m = rev ? Math.round(profit / rev * 100) : 0;
        v.querySelector('#calcOut').innerHTML = [['Monthly revenue', 'AED ' + fmt0(rev)], ['ASP cost', 'AED ' + fmt0(asp)], ['Monthly profit', `<span style="color:${profit >= 0 ? 'var(--ok)' : 'var(--bad)'}">AED ${fmt0(profit)} · ${m}%</span>`], ['Year 1 incl. setup fees', 'AED ' + fmt0(profit * 12 + n * g('#cS'))]]
          .map(([k, val]) => `<div class="card kpi" style="background:var(--subtle)"><div class="k">${k}</div><div class="v" style="font-size:22px">${val}</div></div>`).join('');
      };
      v.querySelector('#calc').addEventListener('input', calc); calc();
    }
  };

  /* ---------------- ASP usage & costs ---------------- */
  screens['p-asp'] = {
    title: 'ASP usage & costs',
    render: () => `
    <div class="head"><div><h1>ASP usage &amp; costs</h1><div class="sub">Your accredited service provider partners and what they cost you</div></div>
      <div class="actions"><button class="btn" data-toast="Connection test passed for all providers">Test all connections</button></div></div>
    <div class="grid g2">
      ${[['[Primary ASP]', 'Primary · Live', 'ok', 7124, 0.40, '99.97%'], ['[Backup ASP]', 'Backup · Sandbox', 'info', 296, 0.45, '99.90%']].map(([n, s, c, inv, p, up]) => `
      <div class="card pad stack"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${n}</h2><span class="chip ${c}">${s}</span></div>
        <div class="kv"><span>Invoices this month</span><b>${fmt0(inv)}</b></div><div class="kv"><span>Wholesale price</span><span>AED ${p.toFixed(2)} / invoice</span></div>
        <div class="kv"><span>Cost this month</span><b>AED ${fmt(inv * p)}</b></div><div class="kv"><span>Uptime (30 days)</span><span>${up}</span></div>
        <div class="kv"><span>Companies routed</span><span>${n.includes('Primary') ? 47 : 3}</span></div></div>`).join('')}</div>
    <div class="card pad stack"><h2>Routing rules</h2><div class="small muted">Because every provider sits behind one adapter, you can move companies between providers without changing the app.</div>
      <div style="display:flex;align-items:center;gap:12px"><button class="switch on" aria-pressed="true" aria-label="Automatic failover" data-sw></button>If the primary provider is down for 5 minutes, send through the backup</div>
      <div style="display:flex;align-items:center;gap:12px"><button class="switch" aria-pressed="false" aria-label="Route new companies to cheapest" data-sw></button>Route new companies to the cheapest provider</div></div>`,
    mount: (v) => v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }))
  };
})();
