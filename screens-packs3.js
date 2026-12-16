/* Feature screens, part 3: kiosk, industry packs, platform-owner operations. */
(function () {
  const { screens, esc, fmt, fmt0, icon, toast } = App;
  const P = App.page;

  /* ---------------- Self-service kiosk ---------------- */
  let kiosk = 0;
  screens.kiosk = {
    title: 'Self-order kiosk',
    render: () => `<div class="head"><div><h1>Self-order kiosk</h1><div class="sub">Customers order and pay on a tablet at the counter · for cafés and quick-service restaurants</div></div>
      <div class="actions"><button class="btn" data-toast="Kiosk paired · code 4471">Pair a tablet</button></div></div>
      <div class="kiosk"><div class="kiosk-head">${App.logoTile(44)}<b style="font-size:22px">Order here</b><span class="muted">English · العربية</span></div>
        <div class="kiosk-grid">${[['Karak tea', 8], ['Arabic coffee', 12], ['Chicken shawarma', 18], ['Falafel wrap', 14], ['Fresh lemon mint', 18], ['Kunafa', 32]].map(([n, p]) => `<button class="kiosk-tile" data-k="${p}"><span class="pos-ic" style="width:56px;height:56px;font-size:20px">${n[0]}</span><b>${n}</b><span>AED ${p}</span></button>`).join('')}</div>
        <div class="kiosk-foot"><span style="font-size:20px">Your order: <b id="kTot">AED ${fmt(kiosk)}</b></span><button class="btn primary" id="kPay" style="min-height:56px;font-size:18px;padding:0 28px">Pay by card</button></div></div>`,
    mount: (v) => {
      v.querySelector('.kiosk-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; kiosk += +b.dataset.k; v.querySelector('#kTot').textContent = 'AED ' + fmt(kiosk); });
      v.querySelector('#kPay').addEventListener('click', () => { if (!kiosk) return; toast('Paid · order #318 sent to kitchen · receipt QR shown'); kiosk = 0; v.querySelector('#kTot').textContent = 'AED 0.00'; });
    }
  };

  /* ---------------- Industry packs ---------------- */
  screens.packs = {
    title: 'Industry packs',
    render: () => `<div class="head"><div><h1>Industry packs</h1><div class="sub">Switch on the screens your type of business needs · everything else stays the same</div></div></div>
      <div class="grid g3">${[['Restaurant & café', 'Tables, kitchen screen, delivery apps, QR menu, recipes', 'tables', 1], ['Clinic', 'Appointments, treatments, insurance claims', 'clinic', 0], ['Salon & spa', 'Stylist calendar, packages, tips, commission', 'salon', 0],
        ['Real estate', 'Units, tenants, rent cheques, Ejari, maintenance', 'real-estate', 0], ['School & training', 'Student fees, terms, sibling discount, parent portal', 'school', 0], ['Gym & fitness', 'Memberships, QR check-in, freeze & renew', 'gym', 0]]
        .map(([n, d, go, on]) => `<div class="card pad stack" style="gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">${n}</b><button class="switch ${on ? 'on' : ''}" aria-pressed="${!!on}" aria-label="Turn on ${n}" data-sw></button></div><div class="small muted">${d}</div><a class="btn sm" href="#${go}" style="align-self:flex-start">Preview</a></div>`).join('')}</div>`,
    mount: (v) => App.pageParts.wireSw(v)
  };

  screens.clinic = P({
    title: 'Clinic', h1: 'Clinic · appointments', sub: 'Industry pack · appointments, treatments and insurance claims',
    actions: [['New appointment', 'Appointment booked · WhatsApp reminder scheduled', 1]],
    kpis: [['Appointments today', '34'], ['Waiting room', '4'], ['Insurance claims pending', 'AED 18,420', '27 claims', 'warn'], ['No-shows', '6%']],
    table: { title: 'Today', cols: ['Time', 'Patient', 'Doctor', 'Treatment', 'Payer', 'Status'], act: ['Bill', 'Invoice created · insurance share and patient share split'],
      rows: [['09:00', 'Patient #10482', 'Dr. Nair', 'Dental cleaning', 'Insurance', ['Done', 'ok']], ['09:30', 'Patient #11207', 'Dr. Haddad', 'Consultation', 'Self-pay', ['In room', 'info']], ['10:00', 'Patient #09931', 'Dr. Nair', 'Filling', 'Insurance', ['Waiting', 'warn']], ['10:30', 'Patient #12044', 'Dr. Haddad', 'Follow-up', 'Self-pay', ['Booked', 'grey']]] },
    side: { title: 'Note', note: 'Patients are shown by number to protect privacy. Most healthcare services are VAT zero-rated or exempt — check each service with your tax agent.' }
  });

  screens.salon = P({
    title: 'Salon & spa', h1: 'Salon & spa · bookings', sub: 'Industry pack · stylist calendar, packages, tips and commission',
    actions: [['New booking', 'Booking added to calendar', 1]],
    kpis: [['Bookings today', '41'], ['Chairs busy', '6 of 8'], ['Packages sold', 'AED 9,600', 'this month'], ['Tips today', 'AED 420']],
    table: { title: 'Stylists today', cols: ['Stylist', 'Booked', 'Next client', 'Sales today (AED)', 'Commission'], num: [3], act: ['Calendar', 'Stylist calendar opens here'],
      rows: [['Mira', '8 / 9 slots', '11:30 · Hair colour', '1,840.00', '15%'], ['Joy', '6 / 9 slots', '11:00 · Manicure & pedicure', '960.00', '12%'], ['Layla', '9 / 9 slots', '11:15 · Keratin', '2,450.00', '15%'], ['Ana', '5 / 9 slots', '12:00 · Facial', '780.00', '12%']] },
    side: { title: 'Packages', lines: [['10 blow-dries', 'AED 900 · 214 sold'], ['Bridal package', 'AED 2,500 · 12 sold'], ['Monthly nails', 'AED 350 / month · 48 members']] }
  });

  screens['real-estate'] = P({
    title: 'Real estate', h1: 'Real estate · properties', sub: 'Industry pack · units, tenants, rent cheques, Ejari and maintenance',
    actions: [['New lease', 'Lease form opens here', 1]],
    kpis: [['Units', '86'], ['Occupied', '93%', '', 'ok'], ['Rent cheques this month', 'AED 412,000', '38 cheques'], ['Leases renewing in 60 days', '7', '', 'warn']],
    table: { title: 'Leases', cols: ['Unit', 'Tenant', 'Annual rent (AED)', 'Cheques', 'Ejari', 'Ends'], num: [2], act: ['Renew', 'Renewal offer sent to tenant'],
      rows: [['Al Qusais Bldg · 304', 'Tenant #2208', '68,000', '4 · next 1 Jan', ['Registered', 'ok'], '31 Mar 2027'], ['Al Qusais Bldg · Shop 2', 'Coastal Clinics', '145,000', '2 · next 15 Feb', ['Registered', 'ok'], '14 Feb 2027'], ['Nahda Tower · 1102', 'Tenant #2231', '72,000', '6 · next 20 Dec', ['Renew due', 'warn'], '20 Jan 2027']] },
    side: { title: 'Note', note: 'Residential rent is usually VAT exempt; commercial rent is 5%. The pack sets this per unit.' }
  });

  screens.school = P({
    title: 'School & training', h1: 'School · fees', sub: 'Industry pack · student fees, terms, sibling discounts and parent portal',
    actions: [['Create term invoices', 'Term 2 invoices created for 412 students · sent to parents', 1]],
    kpis: [['Students', '412'], ['Term 2 fees billed', 'AED 2.31M'], ['Collected', '78%'], ['Overdue', 'AED 96,400', '31 families', 'warn']],
    table: { title: 'Families with balance', cols: ['Family', 'Children', 'Billed (AED)', 'Paid', 'Plan', 'Status'], num: [2, 3], act: ['Remind', 'Reminder sent to parents'],
      rows: [['Family #1042', '2 · Grade 3, Grade 6', '21,600.00', '10,800.00', '2 instalments', ['On plan', 'ok']], ['Family #0877', '1 · Grade 9', '14,500.00', '0.00', 'Full', ['Overdue', 'bad']], ['Family #1190', '3 · KG2, Grade 1, Grade 4', '29,970.00', '29,970.00', 'Full · sibling −10%', ['Paid', 'ok']]] },
    side: { title: 'Note', note: 'Core education fees at recognised schools are generally zero-rated; uniforms, books and transport may be different. The pack sets VAT per fee type.' }
  });

  screens.gym = P({
    title: 'Gym & fitness', h1: 'Gym · memberships', sub: 'Industry pack · memberships, QR check-in, freeze and renew',
    actions: [['New member', 'Membership form opens here', 1]],
    kpis: [['Active members', '642'], ['Check-ins today', '218'], ['Renewing this month', '54', 'auto-charge 41'], ['Frozen', '12']],
    table: { title: 'Recent check-ins', cols: ['Member', 'Plan', 'Expires', 'Check-in', 'Status'], act: ['View', 'Member profile opens here'],
      rows: [['Member #3301', 'Annual · Gold', '3 Aug 2027', '07:12', ['Active', 'ok']], ['Member #2874', 'Monthly', '20 Dec 2026', '07:30', ['Renews soon', 'warn']], ['Member #3412', '10-class pass', '6 classes left', '08:05', ['Active', 'ok']], ['Member #1990', 'Annual', 'Frozen until 10 Jan', '—', ['Frozen', 'grey']]] }
  });

  /* ---------------- Platform owner ---------------- */
  screens['p-billing'] = P({
    title: 'Tenant billing', sub: 'Your own invoices to each company on the platform · cards charged automatically · follow-up when payment fails',
    kpis: [['Billed this month', 'AED 14,920', '50 companies'], ['Paid automatically', '46'], ['Failed payments', '3', 'retrying', 'bad'], ['Upgrades this month', '4', '', 'ok']],
    table: { title: 'December invoices', cols: ['Company', 'Plan', 'Usage', 'Amount (AED)', 'Status'], num: [3], act: ['Retry', 'Card charged again'],
      rows: [['Marina Fresh Foods', 'Business', '1,240 invoices', '899.00', ['Paid', 'ok']], ['Al Noor Trading LLC', 'Business', '612 invoices', '599.00', ['Paid', 'ok']], ['Creek Side Catering', 'Starter', '88 invoices', '199.00', ['Card declined', 'bad']], ['Desert Rose Contracting', 'Pro', '2,910 invoices', '1,499.00', ['Paid', 'ok']]] },
    side: { title: 'When a payment fails', switches: [['Retry after 1, 3 and 7 days', 1], ['Email + WhatsApp the admin', 1], ['Read-only mode after 14 days', 1], ['Never stop e-invoicing sending', 1]], note: 'Blocking e-invoicing would put your customer in breach, so it keeps working even when they are late paying you.' }
  });

  screens['p-support'] = P({
    title: 'Support desk', sub: 'Tickets and chat from all companies · help centre articles',
    kpis: [['Open tickets', '11'], ['First reply', '38 min', 'average'], ['Solved by help articles', '42%', '', 'ok'], ['Satisfaction', '4.7 / 5']],
    table: { title: 'Open tickets', cols: ['Ticket', 'Company', 'Subject', 'Priority', 'Waiting'], act: ['Open', 'Ticket opened'],
      rows: [['#2041', 'Creek Side Catering', 'Invoice rejected: buyer TRN not found', ['High', 'bad'], '25 min'], ['#2039', 'Marina Fresh Foods', 'How do I add a Sharjah branch?', ['Normal', 'grey'], '2 hours'], ['#2036', 'Jumeirah Print House', 'Import from Excel shows an error', ['Normal', 'grey'], '5 hours']] },
    side: { title: 'Most-read help articles', lines: [['Why was my invoice rejected?', '1,204 views'], ['Setting up your logo', '880 views'], ['Credit notes explained', '612 views']] }
  });

  screens['p-resellers'] = P({
    title: 'Resellers & partners', sub: 'Accountants and IT resellers who bring you customers · they earn commission every month',
    actions: [['Invite partner', 'Partner invite sent', 1]],
    kpis: [['Partners', '14'], ['Companies from partners', '29 of 50'], ['Commission this month', 'AED 2,984']],
    table: { title: 'Partners', cols: ['Partner', 'Type', 'Clients', 'Monthly revenue (AED)', 'Commission'], num: [2, 3], act: ['Statement', 'Commission statement emailed'],
      rows: [['Gulf Ledger Accounting', 'Accountant', '6', '4,190', '20% · AED 838'], ['Desert Tech IT', 'IT reseller', '9', '5,620', '25% · AED 1,405'], ['Numbers & Co.', 'Accountant', '4', '2,180', '20% · AED 436'], ['Sharjah Business Services', 'Business setup', '3', '1,520', '20% · AED 304']] }
  });

  screens['p-whitelabel'] = P({
    title: 'White-label app', sub: 'Premium plan: a company gets the mobile app with its own name and logo in the App Store and Google Play',
    kpis: [['White-label apps live', '3'], ['Extra revenue', 'AED 1,500 / month'], ['Average build time', '5 days']],
    table: { title: 'Apps', cols: ['Company', 'App name', 'iPhone', 'Android', 'Downloads'], num: [4], act: ['Rebuild', 'New build started with latest logo'],
      rows: [['Marina Fresh Foods', 'Marina Orders', ['Live', 'ok'], ['Live', 'ok'], '1,240'], ['Blue Lagoon Hotels', 'Blue Lagoon Staff', ['Live', 'ok'], ['In review', 'warn'], '310'], ['Al Noor Trading LLC', 'Al Noor', ['Building', 'info'], ['Building', 'info'], '—']] }
  });

  screens['p-status'] = {
    title: 'Status page',
    render: () => `<div class="head"><div><h1>Status page</h1><div class="sub">Public page at status.yourbrand.ae · customers can see that e-invoicing is working</div></div>
      <div class="actions"><button class="btn" data-toast="Incident form opens here">Report incident</button></div></div>
      <div class="banner ok"><span class="check">✓</span>&nbsp;<b>All systems working</b></div>
      <div class="card pad stack">${[['Web app', 99.98], ['Mobile apps', 99.95], ['E-invoice sending (ASP)', 99.91], ['Payments', 99.99], ['WhatsApp messages', 99.7]].map(([n, u]) => `<div class="stack" style="gap:6px"><div style="display:flex;justify-content:space-between"><b>${n}</b><span class="small muted">${u}% · last 90 days</span></div>
        <div class="uptime">${Array.from({ length: 90 }, (_, i) => `<i class="${(n.startsWith('WhatsApp') && (i === 41 || i === 77)) || (n.startsWith('E-invoice') && i === 63) ? 'warn' : ''}"></i>`).join('')}</div></div>`).join('')}</div>
      <div class="card pad stack"><h2>Past incidents</h2><div><b>14 Nov · E-invoice sending delayed (32 min)</b><div class="small muted">The ASP network was slow. Invoices were queued and all delivered. No data lost.</div></div></div>`
  };

  screens['p-marketplace'] = P({
    title: 'Add-on marketplace', sub: 'Other developers build add-ons for your platform · you take a share of each sale',
    kpis: [['Add-ons listed', '12'], ['Installs', '186'], ['Your share this month', 'AED 1,120', '30% of sales']],
    table: { title: 'Add-ons', cols: ['Add-on', 'Developer', 'Price', 'Installs', 'Status'], num: [3], act: ['Review', 'Add-on review opens here'],
      rows: [['Hotel PMS connector', 'StayTech', 'AED 99 / month', '14', ['Live', 'ok']], ['Barcode scale integration', 'WeighRight', 'AED 49 / month', '22', ['Live', 'ok']], ['Arabic voice ordering', 'Sawt Labs', 'AED 79 / month', '0', ['In review', 'warn']], ['Customs declaration export', 'TradeDocs', 'AED 149 / month', '9', ['Live', 'ok']]] }
  });
})();
