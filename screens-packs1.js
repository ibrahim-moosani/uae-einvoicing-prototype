/* Shared page builder (App.page) + feature screens, part 1. Most screens are data-driven: header, KPIs, table, side card. */
(function () {
  const { screens, drawers, icon, esc, fmt, fmt0, toast } = App;

  // A table cell may be plain text or [text, chipColour] to render a status chip.
  const cell = (c) => (Array.isArray(c) ? `<span class="chip ${c[1]}">${c[0]}</span>` : c);
  const tableHtml = (t) => `<div class="card-head"><h2>${t.title}</h2>${t.note ? `<span class="small muted">${t.note}</span>` : ''}</div>
    <div class="tbl-wrap"><table class="t"><thead><tr>${t.cols.map((c, i) => `<th class="${(t.num || []).includes(i) ? 'num' : ''}">${c}</th>`).join('')}${t.act ? '<th></th>' : ''}</tr></thead><tbody>
    ${t.rows.map((r) => `<tr>${r.map((c, i) => `<td class="${(t.num || []).includes(i) ? 'num' : ''}">${i === 0 ? `<b>${cell(c)}</b>` : cell(c)}</td>`).join('')}${t.act ? `<td style="white-space:nowrap"><button class="btn sm" data-toast="${esc(t.act[1])}">${t.act[0]}</button></td>` : ''}</tr>`).join('')}
    </tbody></table></div>`;
  const sideHtml = (s) => `<h2>${s.title}</h2>
    ${(s.switches || []).map(([l, on]) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>${l}</span><button class="switch ${on ? 'on' : ''}" aria-pressed="${!!on}" aria-label="${esc(l)}" data-sw></button></div>`).join('')}
    ${(s.lines || []).map(([k, v]) => `<div class="kv"><span>${k}</span><b style="color:var(--ink)">${v}</b></div>`).join('')}
    ${s.html || ''}${s.note ? `<div class="small muted">${s.note}</div>` : ''}${s.btn ? `<button class="btn ${s.btn[2] ? 'primary' : ''}" data-toast="${esc(s.btn[1])}">${s.btn[0]}</button>` : ''}`;
  const kpiHtml = (k) => `<div class="grid ${k.length >= 4 ? 'g4' : k.length === 3 ? 'g3' : 'g2'}">${k.map(([l, v, s, c]) => `<div class="card kpi"><div class="k">${l}</div><div class="v"${c ? ` style="color:var(--${c})"` : ''}>${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`).join('')}</div>`;
  const wireSw = (v) => v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }));

  App.page = (o) => ({
    title: o.title,
    render: () => `
    <div class="head"><div><h1>${o.h1 || o.title}</h1><div class="sub">${o.sub}</div></div>
      <div class="actions">${(o.actions || []).map(([l, t, p]) => `<button class="btn ${p ? 'primary' : ''}" data-toast="${esc(t)}">${p ? icon('plus', 16) + ' ' : ''}${l}</button>`).join('')}</div></div>
    ${o.kpis ? kpiHtml(o.kpis) : ''}${o.banner || ''}${o.top ? o.top() : ''}
    ${o.table && o.side ? `<div class="row"><div class="card col-2">${tableHtml(o.table)}</div><div class="card col-1 pad stack">${sideHtml(o.side)}</div></div>`
      : o.table ? `<div class="card">${tableHtml(o.table)}</div>` : o.side ? `<div class="card pad stack" style="max-width:640px">${sideHtml(o.side)}</div>` : ''}
    ${o.extra ? o.extra() : ''}`,
    mount: (v) => { wireSw(v); if (o.mount) o.mount(v); }
  });
  const P = App.page;
  App.pageParts = { tableHtml, sideHtml, kpiHtml, wireSw };

  /* ---------------- Restaurant extras ---------------- */
  screens['qr-menu'] = P({
    title: 'QR menu & ordering', sub: 'Guests scan the code on their table, order and pay from their phone · orders go straight to the kitchen screen',
    actions: [['Print table QR codes', '10 QR codes ready to print (one per table)']],
    kpis: [['QR orders today', '38', '34% of dine-in'], ['Average order', 'AED 96', '+14% vs waiter orders'], ['Paid by phone', '71%'], ['Waiter calls', '12']],
    extra: () => `<div class="row"><div class="card col-1 pad stack" style="align-items:center;text-align:center"><h2>Table T4 code</h2>
        <div class="qr">${Array.from({ length: 121 }, (_, i) => `<i style="opacity:${(i * 7919 % 13) > 5 || [0, 1, 2, 10, 11, 12, 22, 110, 120, 108, 98, 109, 119].includes(i) ? 1 : 0}"></i>`).join('')}</div>
        <div class="small muted">menu.yourbrand.ae/alnoor/T4</div>${App.pageParts.sideHtml({ title: 'Settings', switches: [['Guests can pay from phone', 1], ['Ask for tip', 1], ['Allow orders without a waiter', 1], ['Show calories', 0]] })}</div>
      <div class="col-2" style="display:flex;justify-content:center"><div class="phone"><div class="phone-notch"></div><div class="phone-head"><b>${esc(App.brand().name)}</b><span class="chip info">Table T4</span></div>
        <div class="phone-body">${[['Mixed grill', 78, 'Lamb, chicken, kofta, rice'], ['Chicken shawarma plate', 42, 'With fries and garlic sauce'], ['Fattoush', 28, 'Fresh salad, sumac'], ['Kunafa', 32, 'Warm, with cheese']].map(([n, p, d]) => `<div class="card" style="padding:10px;display:flex;gap:10px;align-items:center"><div class="pos-ic">${n[0]}</div><div style="flex:1"><b class="small">${n}</b><div class="small muted">${d}</div><b class="small">AED ${p}</b></div><button class="btn sm primary" data-toast="Added to order">+</button></div>`).join('')}
          <button class="btn primary" style="justify-content:center" data-toast="Order sent to kitchen · pay when ready">View order · AED 152</button></div></div></div></div>`
  });

  const RECIPES = [['Mixed grill', 78, [['Lamb cubes', 0.15, 62], ['Chicken breast', 0.15, 28], ['Kofta mix', 0.1, 40], ['Rice', 0.2, 6], ['Garnish & bread', 1, 3.2]]],
    ['Chicken shawarma plate', 42, [['Chicken thigh', 0.25, 24], ['Fries', 0.2, 9], ['Garlic sauce', 0.05, 18], ['Pickles & bread', 1, 2.1]]],
    ['Hummus', 24, [['Chickpeas', 0.15, 8], ['Tahini', 0.05, 30], ['Olive oil', 0.02, 40], ['Bread', 1, 0.8]]]];
  let rSel = 0;
  screens.recipes = {
    title: 'Recipes & food cost',
    render: () => `<div class="head"><div><h1>Recipes &amp; food cost</h1><div class="sub">Every dish sold deducts its ingredients from stock · see the real cost and margin per dish</div></div>
      <div class="actions"><button class="btn primary" data-toast="Recipe form opens here">${icon('plus', 16)} New recipe</button></div></div>
      ${App.pageParts.kpiHtml([['Food cost this month', '31.8%', 'target 30%', 'warn'], ['Most profitable', 'Hummus', '82% margin'], ['Least profitable', 'Lamb ouzi', '52% margin'], ['Waste recorded', 'AED 1,240']])}
      <div class="row"><div class="card col-1 pad stack" id="rList"></div><div class="card col-2" id="rBody"></div></div>`,
    mount: (v) => {
      const draw = () => {
        v.querySelector('#rList').innerHTML = '<h2>Dishes</h2>' + RECIPES.map((r, i) => `<button class="wz-step ${i === rSel ? 'now' : ''}" data-r="${i}">${r[0]}<span class="muted" style="margin-inline-start:auto">AED ${r[1]}</span></button>`).join('');
        const [n, price, ing] = RECIPES[rSel]; const cost = ing.reduce((s, [, q, c]) => s + q * c, 0); const net = price / 1.05;
        v.querySelector('#rBody').innerHTML = `<div class="card-head"><h2>${n}</h2><span class="chip ${cost / net > 0.35 ? 'warn' : 'ok'}">Food cost ${Math.round((cost / net) * 100)}%</span></div>
          <div class="tbl-wrap"><table class="t"><thead><tr><th>Ingredient</th><th class="num">Qty per dish</th><th class="num">Cost per unit</th><th class="num">Cost (AED)</th></tr></thead><tbody>
          ${ing.map(([i, q, c]) => `<tr><td>${i}</td><td class="num">${q}</td><td class="num">${fmt(c)}</td><td class="num">${fmt(q * c)}</td></tr>`).join('')}</tbody>
          <tfoot><tr><td><b>Cost per dish</b></td><td></td><td></td><td class="num"><b>${fmt(cost)}</b></td></tr><tr><td>Price excl. VAT</td><td></td><td></td><td class="num">${fmt(net)}</td></tr><tr><td><b>Profit per dish</b></td><td></td><td></td><td class="num" style="color:var(--ok)"><b>${fmt(net - cost)}</b></td></tr></tfoot></table></div>`;
      };
      v.querySelector('#rList').addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) { rSel = +b.dataset.r; draw(); } });
      draw();
    }
  };

  screens.reservations = P({
    title: 'Reservations', sub: 'Online booking page, phone bookings and walk-ins in one list · reminders by WhatsApp',
    actions: [['Copy booking link', 'Booking link copied · book.yourbrand.ae/alnoor'], ['New booking', 'Booking form opens here', 1]],
    kpis: [['Tonight', '18 bookings', '64 guests'], ['No-shows this month', '4%', 'down from 11% with reminders', 'ok'], ['Busiest slot', '20:30'], ['Deposits held', 'AED 1,200']],
    table: { title: 'Tonight · Thursday 17 Dec', cols: ['Time', 'Name', 'Guests', 'Table', 'Source', 'Status'], num: [2], act: ['Seat', 'Guests seated · table opened'],
      rows: [['19:00', 'Al Mansoori family', 6, 'T6', 'Phone', ['Confirmed', 'ok']], ['19:30', 'Rahul K.', 2, 'P1', 'Online', ['Confirmed', 'ok']], ['20:00', 'Sarah W.', 4, 'T2', 'Online', ['Reminder sent', 'info']], ['20:30', 'Corporate dinner · Palm Tech', 8, 'T6 + T4', 'Email', ['Deposit paid', 'ok']], ['21:00', 'Omar S.', 3, '—', 'WhatsApp', ['Waiting list', 'warn']]] },
    side: { title: 'Booking rules', switches: [['Online booking', 1], ['WhatsApp reminder 3 hours before', 1], ['Deposit for 6+ guests', 1], ['Auto-release table after 15 min', 1]], lines: [['Max guests online', '8'], ['Slot length', '90 min']] }
  });

  /* ---------------- Sales extras ---------------- */
  screens.loyalty = P({
    title: 'Loyalty & gift cards', sub: 'Customers earn points on every purchase and spend them at the till · sell gift cards in store and online',
    actions: [['Sell gift card', 'Gift card GC-4471 for AED 200 issued and sent by WhatsApp', 1]],
    kpis: [['Members', '1,284', '+96 this month'], ['Points value outstanding', 'AED 6,420'], ['Repeat visits', '+22%', 'members vs non-members', 'ok'], ['Gift cards sold', 'AED 14,800', 'this year']],
    table: { title: 'Top members', cols: ['Member', 'Phone', 'Tier', 'Points', 'Spent this year (AED)'], num: [3, 4], act: ['View', 'Member profile opens here'],
      rows: [['Aisha R.', '+971 50 ··· 1123', ['Gold', 'warn'], '4,820', '9,640.00'], ['Vikram P.', '+971 55 ··· 9081', ['Gold', 'warn'], '3,910', '7,820.00'], ['Lina H.', '+971 52 ··· 4410', ['Silver', 'grey'], '1,640', '3,280.00'], ['Mohammed A.', '+971 50 ··· 7302', ['Silver', 'grey'], '1,220', '2,440.00']] },
    side: { title: 'Programme rules', lines: [['Earn', '1 point per AED 1'], ['Redeem', '100 points = AED 5'], ['Gold tier', 'AED 5,000+ a year'], ['Points expire', 'After 12 months']], switches: [['Birthday reward', 1], ['Double points on weekdays before 12:00', 0]], note: 'Points used are shown as a discount on the tax invoice, so VAT stays correct.' }
  });

  screens.returns = P({
    title: 'Credit notes & returns', sub: 'Customer returns and refunds · each credit note is sent as an e-invoice and linked to the original invoice',
    actions: [['New return', 'Return form opens · pick the original invoice first', 1]],
    kpis: [['Credit notes this month', '6', 'AED 8,140'], ['Return rate', '1.9%'], ['Stock returned to shelf', '41 items'], ['Waiting approval', '1', '', 'warn']],
    table: { title: 'Credit notes', cols: ['Credit note', 'Customer', 'Original invoice', 'Reason', 'Amount (AED)', 'Refund', 'Status'], num: [4], act: ['PDF', 'Credit note PDF downloaded'],
      rows: [['CN-2026-0014', 'Gulf Star Hospitality', 'INV-2026-0131', 'Damaged items', '1,200.00', 'Against next invoice', ['Waiting approval', 'warn']], ['CN-2026-0013', 'Palm Tech Solutions', 'INV-2026-0128', 'Wrong item', '735.00', 'Bank transfer', ['Accepted', 'ok']], ['CN-2026-0012', 'Walk-in customer', 'POS-88120', 'Changed mind', '89.25', 'Cash', ['Accepted', 'ok']], ['CN-2026-0011', 'Blue Lagoon Hotels', 'INV-2026-0119', 'Price correction', '5,250.00', 'Against balance', ['Accepted', 'ok']]] },
    side: { title: 'Return rules', switches: [['Returned stock goes back to shelf', 1], ['Damaged stock goes to write-off', 1], ['Credit notes need approval', 1]], lines: [['Return window', '14 days'], ['Refund method', 'Same as payment']] }
  });

  screens['van-sales'] = P({
    title: 'Van sales', sub: 'Salespeople sell from the van on a phone · stock in each van is tracked like a small warehouse',
    actions: [['Load van', 'Van loading sheet opens here'], ['Plan routes', 'Route planner opens here', 1]],
    kpis: [['Vans out today', '3'], ['Sales today', 'AED 21,640'], ['Cash collected', 'AED 6,980', 'to hand in by 19:00'], ['Shops visited', '41 / 52']],
    table: { title: 'Today\'s routes', cols: ['Van', 'Salesperson', 'Route', 'Visited', 'Sales (AED)', 'Cash (AED)', 'Status'], num: [3, 4, 5], act: ['Track', 'Live map opens here'],
      rows: [['Van 1 · D 48213', 'Imran K.', 'Deira & Al Qusais', '16 / 18', '8,420.00', '2,610.00', ['On route', 'info']], ['Van 2 · D 51907', 'Joseph D.', 'Al Quoz & Jebel Ali', '14 / 20', '7,980.00', '2,240.00', ['On route', 'info']], ['Van 3 · S 22071', 'Sana P.', 'Sharjah industrial', '11 / 14', '5,240.00', '2,130.00', ['Returning', 'ok']]] },
    side: { title: 'On the phone app', switches: [['Print invoice on Bluetooth printer', 1], ['Collect cheques with photo', 1], ['Block sale if customer is over credit limit', 1]], note: 'Works offline and syncs when the van has signal.' }
  });

  screens['price-lists'] = P({
    title: 'Price lists', sub: 'Different prices for wholesale, retail and key customers · quantity breaks are applied automatically',
    actions: [['New price list', 'Price list form opens here', 1]],
    table: { title: 'Price lists', cols: ['Price list', 'Applies to', 'Rule', 'Items', 'Status'], num: [3], act: ['Edit', 'Price list editor opens here'],
      rows: [['Retail', 'Walk-in & POS', 'Base price', '486', ['Active', 'ok']], ['Wholesale', '38 trade customers', 'Base − 12%', '486', ['Active', 'ok']], ['Hotels contract 2026', 'Blue Lagoon Hotels, Gulf Star Hospitality', 'Fixed prices', '64', ['Active', 'ok']], ['Ramadan 2027', 'Everyone', 'Selected items − 15%', '40', ['Scheduled', 'info']]] },
    side: { title: 'Quantity breaks · A4 paper', lines: [['1 – 9 boxes', 'AED 85.00'], ['10 – 49 boxes', 'AED 80.75'], ['50+ boxes', 'AED 76.50']], switches: [['Show customer price on POS', 1], ['Warn when selling below cost', 1]] }
  });

  screens.promotions = P({
    title: 'Promotions', sub: 'Offers apply automatically at the POS, on invoices and in your online shop',
    actions: [['New promotion', 'Promotion builder opens here', 1]],
    kpis: [['Running now', '3'], ['Extra sales from offers', 'AED 18,240', 'this month', 'ok'], ['Discount given', 'AED 3,110']],
    table: { title: 'Promotions', cols: ['Offer', 'Type', 'When', 'Used', 'Status'], num: [3], act: ['Edit', 'Promotion editor opens here'],
      rows: [['Buy 2 toner, get 1 stapler free', 'Bundle', 'All December', '42', ['Running', 'ok']], ['Happy hour drinks −30%', 'Time based', 'Daily 15:00 – 18:00', '311', ['Running', 'ok']], ['Back to office −10% over AED 500', 'Basket', '1 – 15 Jan', '0', ['Scheduled', 'info']], ['Ramadan iftar set menu', 'Set price', 'Ramadan 2027', '0', ['Draft', 'grey']]] }
  });

  screens.targets = P({
    title: 'Sales targets', sub: 'December targets · commission is added to payroll automatically',
    actions: [['Set January targets', 'Target planner opens here']],
    extra: () => `<div class="card"><div class="card-head"><h2>Leaderboard</h2></div><div class="stack" style="padding:0 20px 20px">
      ${[['Priya S.', 142000, 120000], ['Omar H.', 98400, 110000], ['Imran K.', 87200, 80000], ['Sana P.', 52100, 70000]].map(([n, a, t], i) => { const p = Math.round((a / t) * 100);
        return `<div style="display:grid;grid-template-columns:28px 140px 1fr 200px;gap:12px;align-items:center"><b style="font-size:18px">${i + 1}</b><b>${n}</b><div class="meter" style="height:12px"><i style="width:${Math.min(p, 100)}%;background:var(--${p >= 100 ? 'ok' : 'brand'})"></i></div><span class="small"><b>${p}%</b> · AED ${fmt0(a)} of ${fmt0(t)}</span></div>`; }).join('')}
      </div></div>`,
    side: { title: 'Commission plan', lines: [['Up to target', '2% of sales'], ['Above target', '4% of extra sales'], ['Paid with', 'Next month\'s salary']] }
  });

  screens.crm = {
    title: 'CRM pipeline',
    render: () => {
      const COL = [['New lead', [['Sahara Building Materials', 'AED 40,000', 'Website form'], ['Coastal Clinics', 'AED 12,500', 'Referral']]], ['Contacted', [['Gulf Star Hospitality', 'AED 28,000', 'Call on 15 Dec']]],
        ['Quotation sent', [['Blue Lagoon Hotels', 'AED 46,200', 'QT-2026-0214'], ['Al Wasl Schools', 'AED 19,800', 'QT-2026-0212']]], ['Won', [['Desert Rose Contracting', 'AED 18,900', 'SO-2026-0098']]]];
      return `<div class="head"><div><h1>CRM pipeline</h1><div class="sub">Leads → follow-up → quotation → won · drag cards between columns in the full product</div></div>
        <div class="actions"><button class="btn primary" data-toast="Lead form opens here">${icon('plus', 16)} New lead</button></div></div>
        ${App.pageParts.kpiHtml([['Pipeline value', 'AED 165,400'], ['Win rate', '64%'], ['Follow-ups due today', '3', '', 'warn'], ['Average deal', 'AED 23,600']])}
        <div class="kds" style="grid-template-columns:repeat(4,minmax(0,1fr))">${COL.map(([t, cards]) => `<div class="kds-col" style="min-height:300px"><div style="display:flex;justify-content:space-between"><h2>${t}</h2><span class="chip grey">${cards.length}</span></div>
          ${cards.map(([n, v, d]) => `<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:4px"><b>${n}</b><span>${v}</span><span class="small muted">${d}</span></div>`).join('')}</div>`).join('')}</div>`;
    }
  };

  screens.feedback = P({
    title: 'Customer feedback', sub: 'A two-question survey after each sale or meal · by WhatsApp or the digital receipt',
    kpis: [['Average rating', '4.6 / 5', '412 replies this month', 'ok'], ['Would recommend', '89%'], ['Complaints open', '2', '', 'warn'], ['Best branch', 'Main · 4.7']],
    table: { title: 'Latest replies', cols: ['Customer', 'Branch', 'Rating', 'Comment', 'Served by'], act: ['Reply', 'Reply sent by WhatsApp'],
      rows: [['Aisha R.', 'Main', '★★★★★', 'Fast service, lovely kunafa', 'Ali'], ['Guest · T3', 'Main', '★★☆☆☆', 'Waited 25 min for mains', 'Maria'], ['Palm Tech Solutions', 'Main', '★★★★★', 'Delivery on time as always', 'Joseph D.'], ['Khalid A.', 'Sharjah', '★★★★☆', 'Good prices, parking difficult', 'Sana P.']] }
  });

  screens['digital-receipts'] = P({
    title: 'Digital receipts', sub: 'Customers scan a QR code on the POS screen to get their receipt · less paper, and you get their contact (with consent)',
    kpis: [['Digital receipts this month', '1,942', '46% of POS sales'], ['Paper saved', '≈ 38 rolls'], ['Contacts collected', '611', 'opted in to offers']],
    side: { title: 'Settings', switches: [['Show QR code on customer display', 1], ['Ask "Paper receipt?" before printing', 1], ['Include feedback survey link', 1], ['Include loyalty points balance', 1]], note: 'A digital receipt is the same simplified tax invoice as the paper one.' }
  });

  screens.storefront = P({
    title: 'Online shop', sub: 'A ready-made shop on your own web address, using your products, prices and stock',
    actions: [['Preview shop', 'Shop preview opens in a new tab'], ['Publish changes', 'Shop updated', 1]],
    kpis: [['Visitors this month', '3,410'], ['Orders', '64', 'conversion 1.9%'], ['Sales', 'AED 22,180'], ['Web address', 'shop.alnoor.ae']],
    side: { title: 'Shop settings', switches: [['Show stock levels', 0], ['Cash on delivery', 1], ['Card / Apple Pay', 1], ['Click & collect from branch', 1], ['Arabic version', 1]], lines: [['Delivery fee', 'AED 15 · free over AED 200'], ['Theme', 'Uses your brand colour and logo']] }
  });
})();
