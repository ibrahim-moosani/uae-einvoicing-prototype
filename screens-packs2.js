/* Feature screens, part 2: inventory, purchases, operations, money, compliance, staff. */
(function () {
  const { screens, esc, fmt, fmt0, icon, toast } = App;
  const P = App.page;

  /* ---------------- Inventory ---------------- */
  screens.batches = P({
    title: 'Batches & expiry', sub: 'Track batch numbers and expiry dates · the oldest stock is sold first (FEFO)',
    actions: [['Print labels', 'Barcode labels sent to the label printer']],
    kpis: [['Batches in stock', '312'], ['Expiring in 30 days', '6', 'AED 2,140 at cost', 'warn'], ['Expired', '1', 'blocked from sale', 'bad']],
    table: { title: 'Expiring soon', cols: ['Item', 'Batch', 'Warehouse', 'Qty', 'Expires', 'Status'], num: [3], act: ['Discount', 'Moved to the clearance price list (−30%)'],
      rows: [['Printer ink, colour', 'B-24-0912', 'Main', '14', '3 Jan 2027', ['17 days', 'warn']], ['Whiteboard markers', 'B-24-0788', 'Sharjah', '40', '10 Jan 2027', ['24 days', 'warn']], ['Glue sticks (12)', 'B-23-1140', 'Main', '9', '12 Dec 2026', ['Expired', 'bad']], ['Hand sanitiser 500 ml', 'B-25-0101', 'Main', '60', '30 Jun 2027', ['OK', 'ok']]] },
    side: { title: 'Rules', switches: [['Block sale of expired stock', 1], ['Sell oldest expiry first', 1], ['Alert 30 days before expiry', 1], ['Serial numbers for electronics', 0]] }
  });

  screens['stock-count'] = P({
    title: 'Bins & stock counts', sub: 'Shelf locations in each warehouse · count stock with a phone camera as a barcode scanner',
    actions: [['Start a count', 'Count C-2026-012 started · 3 staff assigned', 1]],
    kpis: [['Bin locations', '214'], ['Last full count', '30 Sep 2026'], ['Accuracy', '98.6%', '', 'ok'], ['Variance last count', '−AED 640']],
    table: { title: 'Count in progress · Aisle B (Main warehouse)', cols: ['Bin', 'Item', 'Expected', 'Counted', 'Difference'], num: [2, 3, 4], act: ['Recount', 'Recount requested'],
      rows: [['B-01-02', 'A4 copy paper (box of 5)', '86', '86', ['0', 'ok']], ['B-01-03', 'A3 printer paper', '22', '20', ['−2', 'bad']], ['B-02-01', 'Notebook A5', '140', '141', ['+1', 'info']], ['B-02-04', 'Filing box', '64', '—', ['Not counted', 'grey']]] },
    side: { title: 'Count settings', switches: [['Blind count (hide expected qty)', 1], ['Freeze stock movements during count', 0], ['Manager approves differences', 1]] }
  });

  screens['smart-reorder'] = P({
    title: 'Smart reorder', sub: 'We forecast demand from your sales history, seasons (Ramadan, Eid, back to school) and supplier lead times',
    actions: [['Create suggested POs', '3 draft purchase orders created · review in Purchase orders', 1]],
    banner: '<div class="banner warn"><b>Back to office in January:</b>&nbsp;paper and toner demand usually rises 35% in the first two weeks.</div>',
    table: { title: 'Suggested orders', cols: ['Item', 'In stock', 'Forecast 30 days', 'Lead time', 'Suggest ordering', 'Supplier'], num: [1, 2, 4],
      rows: [['A4 copy paper (box of 5)', '86', '210', '5 days', '150', 'Global Paper Trading FZE'], ['Toner cartridge, black', '8', '46', '7 days', '50', 'Office Tech Supplies'], ['Whiteboard markers (4)', '40', '95', '4 days', '60', 'Office Tech Supplies'], ['Ergonomic office chair', '0', '12', '14 days', '15', 'Comfort Seating LLC']] }
  });

  /* ---------------- Purchases ---------------- */
  screens['supplier-portal'] = P({
    title: 'Supplier portal', sub: 'Suppliers sign in to see your purchase orders, confirm delivery dates and check when they will be paid',
    actions: [['Invite supplier', 'Invite sent to supplier', 1]],
    kpis: [['Suppliers using portal', '12 of 31'], ['POs confirmed by supplier', '94%'], ['"When do I get paid?" calls', '−80%', 'since launch', 'ok']],
    table: { title: 'Supplier activity', cols: ['Supplier', 'Last action', 'When', 'Status'], act: ['Open', 'Supplier view opens here'],
      rows: [['Global Paper Trading FZE', 'Confirmed delivery of PO-2026-0031 for 20 Dec', 'Today 09:12', ['Active', 'ok']], ['Office Tech Supplies', 'Uploaded e-invoice SUP-88219', 'Yesterday', ['Active', 'ok']], ['Comfort Seating LLC', 'Viewed PO-2026-0029', '3 days ago', ['Active', 'ok']], ['Al Barsha Packaging', 'Invite not accepted', '2 weeks ago', ['Invited', 'grey']]] }
  });

  screens['bill-inbox'] = P({
    title: 'Bills inbox', sub: 'Forward supplier bills (PDF or photo) to bills@alnoor.yourbrand.ae · we read them and prepare them for approval',
    kpis: [['Waiting review', '4', '', 'warn'], ['Read automatically', '96%'], ['Average time saved', '4 min per bill']],
    table: { title: 'Inbox', cols: ['From', 'File', 'Supplier found', 'Amount (AED)', 'VAT', 'Status'], num: [3, 4], act: ['Review', 'Bill opened with fields filled in'],
      rows: [['accounts@dewa.example', 'Dec-utility.pdf', 'Utility provider', '2,415.00', '115.00', ['Ready', 'ok']], ['ahmed@company.ae', 'IMG_2201.jpg', 'Office Tech Supplies', '262.50', '12.50', ['Ready', 'ok']], ['billing@cleanco.example', 'INV-7730.pdf', 'New supplier', '1,890.00', '90.00', ['Add supplier', 'warn']], ['noreply@isp.example', 'statement.pdf', '—', '—', '—', ['Not a bill', 'grey']]] },
    side: { title: 'Note', note: 'Suppliers registered for e-invoicing will send structured e-invoices directly. The inbox is for small suppliers and receipts that still arrive as PDFs.' }
  });

  /* ---------------- Operations ---------------- */
  screens['service-jobs'] = P({
    title: 'Service & repair jobs', sub: 'Job cards for repairs and maintenance: the customer\'s item, parts used, technician hours, then one-click invoice',
    actions: [['New job card', 'Job card JOB-0412 opened · customer gets a WhatsApp update', 1]],
    kpis: [['Open jobs', '14'], ['Waiting for parts', '3', '', 'warn'], ['Average turnaround', '2.4 days'], ['Billed this month', 'AED 38,760']],
    table: { title: 'Job cards', cols: ['Job', 'Customer', 'Item', 'Technician', 'Status', 'Estimate (AED)'], num: [5], act: ['Invoice', 'Invoice created from job card'],
      rows: [['JOB-0411', 'Marina Fresh Foods', 'Cold room compressor', 'Rafiq M.', ['In progress', 'info'], '3,400.00'], ['JOB-0410', 'Blue Lagoon Hotels', '12 AC units · quarterly service', 'Team B', ['Scheduled 19 Dec', 'grey'], '4,800.00'], ['JOB-0408', 'Walk-in · Hassan T.', 'Laptop screen', 'Rafiq M.', ['Waiting for parts', 'warn'], '650.00'], ['JOB-0405', 'Palm Tech Solutions', 'Printer fuser unit', 'Rafiq M.', ['Ready to collect', 'ok'], '420.00']] },
    side: { title: 'Customer updates', switches: [['WhatsApp when job is ready', 1], ['Ask approval if cost goes over estimate', 1], ['Warranty check by serial number', 1]] }
  });

  screens.rentals = P({
    title: 'Rentals & bookings', sub: 'Rent out equipment, vehicles or rooms · calendar, deposits and return checks',
    actions: [['New booking', 'Rental booking form opens here', 1]],
    kpis: [['Items out now', '9'], ['Utilisation', '72%'], ['Deposits held', 'AED 6,500'], ['Returns due today', '2', '', 'warn']],
    table: { title: 'Bookings', cols: ['Item', 'Customer', 'From', 'To', 'Rate', 'Status'], act: ['Check in', 'Returned · condition OK · deposit refunded'],
      rows: [['Projector & screen', 'Al Wasl Schools', '15 Dec', '17 Dec', 'AED 250 / day', ['Due today', 'warn']], ['Forklift 2.5 t', 'Desert Rose Contracting', '1 Dec', '31 Dec', 'AED 4,200 / month', ['Out', 'info']], ['Meeting room B', 'Palm Tech Solutions', '18 Dec 10:00', '18 Dec 14:00', 'AED 120 / hour', ['Booked', 'grey']], ['Folding chairs (50)', 'Blue Lagoon Hotels', '12 Dec', '14 Dec', 'AED 300 / day', ['Returned', 'ok']]] }
  });

  screens.manufacturing = P({
    title: 'Production', sub: 'Turn raw materials into finished goods using a bill of materials · production cost goes into stock value',
    actions: [['New production order', 'Production order MO-0058 created', 1]],
    kpis: [['Orders in progress', '3'], ['Made this month', '1,240 units'], ['Average cost per gift box', 'AED 38.40']],
    table: { title: 'Production orders', cols: ['Order', 'Product', 'Qty', 'Materials', 'Status'], num: [2], act: ['Finish', 'Finished goods added to stock · materials deducted'],
      rows: [['MO-0057', 'Corporate gift box (Eid)', '400', 'Box, notebook, pen, dates 250 g', ['In progress', 'info']], ['MO-0056', 'Office starter kit', '150', 'Stapler, paper, markers, folder', ['Waiting materials', 'warn']], ['MO-0055', 'Printed letterhead pack', '600', 'A4 paper, ink', ['Done', 'ok']]] },
    side: { title: 'Bill of materials · Corporate gift box', lines: [['Gift box', '1 × AED 9.50'], ['Notebook A5', '1 × AED 8.00'], ['Branded pen', '2 × AED 3.20'], ['Dates 250 g', '1 × AED 12.00'], ['Packing labour', 'AED 2.50'], ['Cost per box', 'AED 38.40']] }
  });

  screens.fleet = P({
    title: 'Deliveries & fleet', sub: 'Assign deliveries to drivers, follow them on the map and collect proof of delivery (photo + signature)',
    actions: [['Plan tomorrow', 'Route plan for 18 Dec created · 22 stops in 3 routes', 1]],
    kpis: [['Deliveries today', '24'], ['On time', '92%', '', 'ok'], ['Failed / rescheduled', '2', '', 'warn'], ['Fuel this month', 'AED 3,840']],
    table: { title: 'Today', cols: ['Delivery note', 'Customer', 'Area', 'Driver', 'Status'], act: ['Proof', 'Photo and signature opened'],
      rows: [['DN-2026-0131', 'Emirates Office Supplies', 'Al Quoz', 'Joseph D.', ['Delivered 10:42', 'ok']], ['DN-2026-0132', 'Blue Lagoon Hotels', 'JBR', 'Joseph D.', ['On the way · ETA 25 min', 'info']], ['DN-2026-0133', 'Creek Side Catering', 'Deira', 'Imran K.', ['Customer not available', 'warn']], ['DN-2026-0134', 'Palm Tech Solutions', 'Dubai Internet City', 'Imran K.', ['Planned 15:00', 'grey']]] },
    side: { title: 'Vehicles', lines: [['Toyota Hiace · D 48213', 'Service in 1,200 km'], ['Nissan Urvan · D 51907', 'Registration due 9 Feb'], ['Isuzu truck · S 22071', 'OK']] }
  });

  /* ---------------- Money ---------------- */
  screens.cheques = P({
    title: 'Post-dated cheques', sub: 'Cheques received and issued · reminders before each deposit date · bounced cheques tracked',
    actions: [['Record cheque', 'Cheque form opens here', 1]],
    kpis: [['Cheques to deposit', 'AED 84,500', '9 cheques'], ['Deposit this week', '3', 'AED 22,300', 'warn'], ['Issued to suppliers', 'AED 41,200', '5 cheques'], ['Bounced this year', '1', 'AED 6,300', 'bad']],
    table: { title: 'Received cheques', cols: ['Cheque no.', 'Customer', 'Bank', 'Date', 'Amount (AED)', 'Status'], num: [4], act: ['Deposit', 'Marked as deposited · will clear in 1–2 days'],
      rows: [['000412', 'Desert Rose Contracting', 'Emirates Trade Bank', '20 Dec 2026', '12,000.00', ['Deposit in 3 days', 'warn']], ['118320', 'Blue Lagoon Hotels', 'Gulf Commercial Bank', '22 Dec 2026', '7,800.00', ['Holding', 'grey']], ['000413', 'Desert Rose Contracting', 'Emirates Trade Bank', '20 Jan 2027', '12,000.00', ['Holding', 'grey']], ['550981', 'Creek Side Catering', 'Gulf Commercial Bank', '2 Nov 2026', '6,300.00', ['Bounced', 'bad']]] },
    side: { title: 'Rules', switches: [['Remind me 2 days before deposit date', 1], ['Put customer on hold after a bounced cheque', 1], ['Scan cheque photo with phone', 1]] }
  });

  screens['bank-rules'] = P({
    title: 'Bank rules', sub: 'Bank lines are categorised automatically · rules are learned from what you did before',
    actions: [['New rule', 'Rule builder opens here', 1]],
    kpis: [['Lines categorised automatically', '87%', 'this month', 'ok'], ['Learned rules', '34'], ['Time saved', '≈ 3 hours / month']],
    table: { title: 'Rules', cols: ['When the bank line contains', 'Post to', 'VAT', 'Used', 'Source'], num: [3], act: ['Edit', 'Rule editor opens here'],
      rows: [['ADNOC', '6400 Fuel', '5%', '42', ['Learned', 'info']], ['SALIK', '6410 Road tolls', 'Out of scope', '61', ['Learned', 'info']], ['DEWA', '6300 Utilities', '5%', '12', ['Learned', 'info']], ['CHARGES / FEE', '6800 Bank charges', 'Exempt', '18', ['Manual', 'grey']], ['WPS SALARY', '6100 Salaries', 'Out of scope', '12', ['Manual', 'grey']]] }
  });

  screens.loans = P({
    title: 'Loans & instalments', sub: 'Customer instalment plans and your own bank loans in one place',
    kpis: [['Customer instalments due', 'AED 18,600', 'next 30 days'], ['Bank loan balance', 'AED 220,000'], ['Next loan payment', 'AED 9,850', '5 Jan 2027']],
    table: { title: 'Plans', cols: ['Plan', 'Party', 'Total (AED)', 'Paid', 'Next due', 'Status'], num: [2, 3], act: ['Schedule', 'Payment schedule opens here'],
      rows: [['Office fit-out · 6 instalments', 'Blue Lagoon Hotels', '126,000.00', '84,000.00', '1 Jan · AED 21,000', ['On track', 'ok']], ['Furniture · 4 instalments', 'Al Wasl Schools', '19,800.00', '4,950.00', '20 Dec · AED 4,950', ['Due soon', 'warn']], ['Vehicle loan', 'Gulf Commercial Bank', '300,000.00', '80,000.00', '5 Jan · AED 9,850', ['On track', 'ok']]] }
  });

  screens.financing = P({
    title: 'Invoice financing', sub: 'Get paid today for invoices your customers will pay later · offers from partner lenders',
    banner: '<div class="banner warn small">Offers shown are samples. Financing is provided by licensed partner lenders and depends on their approval.</div>',
    table: { title: 'Eligible invoices', cols: ['Invoice', 'Customer', 'Due', 'Amount (AED)', 'You get today', 'Fee'], num: [3, 4], act: ['Get offer', 'Request sent to partner lenders · offers usually within 24 hours'],
      rows: [['INV-2026-0145', 'Desert Rose Contracting', '15 Jan 2027', '38,955.00', '≈ 37,980', '≈ 2.5%'], ['INV-2026-0141', 'Blue Lagoon Hotels', '10 Jan 2027', '15,750.00', '≈ 15,360', '≈ 2.5%']] },
    side: { title: 'Why it works', note: 'Every e-invoice is validated and reported to the tax authority, so lenders can trust it. That makes financing faster and cheaper than with paper invoices.' }
  });

  /* ---------------- Accounting ---------------- */
  screens.intercompany = P({
    title: 'Group companies', sub: 'Al Noor Group · invoice between companies and see combined results with internal sales removed',
    kpis: [['Companies', '3'], ['Group revenue', 'AED 5.12M', 'after eliminations'], ['Internal balances', 'AED 48,300', 'to settle']],
    table: { title: 'Companies in the group', cols: ['Company', 'Type', 'TRN', 'Revenue (AED)', 'Owes / owed internally'], num: [3, 4], act: ['Open', 'Switched to this company'],
      rows: [['Al Noor Trading LLC', 'Mainland LLC', '100 2345 6789 0003', '3,412,600', '+32,100'], ['Al Noor Kitchen LLC', 'Mainland LLC', '100 8811 2290 0003', '1,240,900', '−32,100'], ['Al Noor Logistics FZE', 'Free zone', '100 5521 7700 0003', '512,400', '+16,200']] },
    side: { title: 'Group tools', switches: [['Mirror internal invoices as bills automatically', 1], ['Combined P&L with eliminations', 1], ['VAT group', 0]], note: 'VAT grouping and free-zone treatment need your tax agent\'s review.' }
  });

  /* ---------------- Reports ---------------- */
  screens.faf = {
    title: 'FTA Audit File',
    render: () => `<div class="head"><div><h1>FTA Audit File (FAF)</h1><div class="sub">The file the tax authority can ask for during a VAT audit · created from your books in one click</div></div></div>
      <div class="row"><div class="card col-2 pad stack"><h2>Create audit file</h2>
        <div class="grid g2"><label class="fld">From<input type="date" value="2026-01-01"></label><label class="fld">To<input type="date" value="2026-12-31"></label></div>
        <label class="fld">Company<select><option>Al Noor Trading LLC · TRN 100 2345 6789 0003</option></select></label>
        <div class="stack" style="gap:6px">${['Company information', 'Purchase listing (all supplier invoices)', 'Supply listing (all sales invoices)', 'General ledger', 'Customer & supplier masters'].map((s) => `<div style="display:flex;gap:10px"><span class="check">✓</span>${s}</div>`).join('')}</div>
        <button class="btn primary" id="fafBtn" style="align-self:flex-start">Create FAF file</button><div id="fafOut" class="small"></div></div>
        <div class="card col-1 pad stack"><h2>Before you send</h2><div class="small muted">We check for problems the auditor would spot first.</div>
          ${[['All invoices have customer TRN where required', 1], ['No gaps in invoice numbers', 1], ['VAT on invoices matches VAT returns', 1], ['2 purchase bills missing supplier TRN', 0]].map(([t, ok]) => `<div style="display:flex;gap:10px"><span style="color:var(--${ok ? 'ok' : 'warn'});font-weight:700">${ok ? '✓' : '!'}</span>${t}</div>`).join('')}</div></div>`,
    mount: (v) => v.querySelector('#fafBtn').addEventListener('click', () => {
      const o = v.querySelector('#fafOut'); o.textContent = 'Building file…';
      setTimeout(() => { o.innerHTML = '<span class="check">✓</span> FAF_AlNoorTrading_2026.csv ready (2,184 lines) · <a href="#faf" data-toast="File downloaded">Download</a>'; }, 800);
    })
  };

  screens['scheduled-reports'] = P({
    title: 'Scheduled reports', sub: 'Reports arrive by email or WhatsApp on a schedule · no need to log in',
    actions: [['New schedule', 'Report schedule form opens here', 1]],
    table: { title: 'Schedules', cols: ['Report', 'Send to', 'When', 'Channel', 'Last sent'], act: ['Send now', 'Report sent'],
      rows: [['Daily sales summary', 'Fatima K.', 'Every day 21:00', 'WhatsApp', 'Yesterday 21:00'], ['Overdue invoices', 'Ahmed R., Priya S.', 'Mondays 08:00', 'Email', '15 Dec'], ['Stock below reorder level', 'Rafiq M.', 'Every day 07:00', 'Email', 'Today 07:00'], ['Monthly P&L', 'Fatima K., Gulf Ledger Accounting', '1st of month', 'Email · PDF', '1 Dec']] }
  });

  screens.benchmarks = P({
    title: 'Benchmarks', sub: 'How you compare with similar businesses in the UAE · from anonymous, combined data of companies that opted in',
    table: { title: 'Trading companies · 10–50 staff · Dubai', cols: ['Measure', 'You', 'Similar businesses', 'Where you stand'],
      rows: [['Gross margin', '36.1%', '31.5%', ['Better', 'ok']], ['Days to get paid', '38 days', '44 days', ['Better', 'ok']], ['Stock turnover', '6.2× a year', '7.4× a year', ['Below', 'warn']], ['Salaries as % of sales', '14.2%', '12.8%', ['Below', 'warn']], ['Sales growth (year)', '+18%', '+9%', ['Better', 'ok']]] },
    side: { title: 'Privacy', switches: [['Share my anonymous figures to see benchmarks', 1]], note: 'Only combined figures from at least 20 companies are ever shown. Your company name is never shared.' }
  });

  /* ---------------- Admin ---------------- */
  screens.security = P({
    title: 'Security', sub: 'Protect your company account and data',
    kpis: [['Users with 2-step login', '5 of 6', 'Grace L. not set up', 'warn'], ['Active sessions', '9'], ['Failed logins (7 days)', '3']],
    table: { title: 'Active sessions', cols: ['User', 'Device', 'Location', 'Last active'], act: ['Sign out', 'Session signed out'],
      rows: [['Fatima K.', 'Chrome · Windows', 'Dubai, UAE', 'Now'], ['Fatima K.', 'iPhone app', 'Dubai, UAE', '12 min ago'], ['Ahmed R.', 'Edge · Windows', 'Dubai, UAE', '1 hour ago'], ['Priya S.', 'Android app', 'Sharjah, UAE', 'Yesterday']] },
    side: { title: 'Policies', switches: [['Require 2-step login for everyone', 1], ['Alert me on login from a new country', 1], ['Only allow office IP addresses for Admin', 0], ['Sign out after 30 min idle', 1], ['2-step check to change bank details', 1]] }
  });

  screens.backup = P({
    title: 'Backup & export', sub: 'Your data is yours · download everything any time, in open formats',
    kpis: [['Last automatic backup', 'Today 03:00', 'kept 30 days', 'ok'], ['Data stored in', 'UAE data centre'], ['Archive kept', '5+ years', 'as tax law requires']],
    table: { title: 'Exports', cols: ['Export', 'Format', 'Includes'], act: ['Download', 'Export is being prepared · we will email a link'],
      rows: [['Everything', 'ZIP (Excel + PDF + XML)', 'All records, documents and e-invoice files'], ['Accounting', 'Excel / CSV', 'Chart of accounts, journals, trial balance'], ['E-invoices', 'XML (PINT-AE) + PDF', 'Every invoice sent and received'], ['Customers & products', 'Excel', 'Masters with prices and balances']] }
  });

  /* ---------------- People ---------------- */
  screens['self-service'] = {
    title: 'Employee self-service',
    render: () => `<div class="head"><div><h1>Employee self-service</h1><div class="sub">Staff see payslips, ask for leave and upload documents from their phone · managers approve in one tap</div></div></div>
      <div class="row"><div class="col-1" style="display:flex;justify-content:center"><div class="phone"><div class="phone-notch"></div><div class="phone-head"><b>Hi Priya</b><span class="small muted">Sales executive</span></div>
        <div class="phone-body"><div class="card" style="padding:12px"><div class="small muted">December payslip</div><b style="font-size:20px">AED 11,000.00</b><div class="small muted">Paid 28 Dec</div><button class="btn sm" data-toast="Payslip PDF downloaded" style="margin-top:6px">Download</button></div>
          <div class="card" style="padding:12px"><div class="small muted">Annual leave left</div><b style="font-size:20px">9 days</b><button class="btn sm primary" data-toast="Leave request sent to manager" style="margin-top:6px">Request leave</button></div>
          <div class="card" style="padding:12px"><div class="small muted">Documents</div><div class="small">Passport · Emirates ID · Visa (2028)</div><button class="btn sm" data-toast="Upload opens camera" style="margin-top:6px">Upload</button></div>
          <div class="card" style="padding:12px"><div class="small muted">Ask HR</div><div class="small">Salary certificate, experience letter…</div><button class="btn sm" data-toast="Request sent to HR" style="margin-top:6px">New request</button></div></div></div></div>
        <div class="card col-2">${App.pageParts.tableHtml({ title: 'Requests from staff', cols: ['Employee', 'Request', 'Details', 'Status'], act: ['Approve', 'Approved · employee notified'],
          rows: [['Grace L.', 'Annual leave', '2–9 Jan (6 days)', ['Waiting', 'warn']], ['Joseph D.', 'Salary certificate', 'For bank loan', ['Waiting', 'warn']], ['Sana P.', 'Document update', 'New Emirates ID uploaded', ['Waiting', 'warn']], ['Omar H.', 'Expense claim', 'Client lunch · AED 180', ['Approved', 'ok']]] })}</div></div>`
  };
})();
