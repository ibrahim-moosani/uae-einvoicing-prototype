/* Restaurant mode: floor plan & table ordering, split bill, kitchen display, delivery-app orders. */
(function () {
  const { screens, drawers, icon, esc, fmt, toast } = App;

  // name, price incl. VAT, category
  const MENU = [
    ['Hummus', 24, 'Starters'], ['Fattoush', 28, 'Starters'], ['Lentil soup', 22, 'Starters'], ['Cheese sambousek', 26, 'Starters'],
    ['Mixed grill', 78, 'Mains'], ['Chicken shawarma plate', 42, 'Mains'], ['Lamb ouzi', 95, 'Mains'], ['Grilled hammour', 88, 'Mains'], ['Chicken biryani', 46, 'Mains'],
    ['Kunafa', 32, 'Desserts'], ['Umm Ali', 28, 'Desserts'],
    ['Fresh lemon mint', 18, 'Drinks'], ['Karak tea', 8, 'Drinks'], ['Arabic coffee', 12, 'Drinks'], ['Mineral water', 6, 'Drinks']
  ];
  // status: free | seated | ordered | bill
  const TABLES = [
    { id: 'T1', seats: 2, area: 'Indoor', status: 'ordered', guests: 2, mins: 34, waiter: 'Ali', order: [[0, 1], [5, 2], [11, 2]] },
    { id: 'T2', seats: 4, area: 'Indoor', status: 'free', order: [] },
    { id: 'T3', seats: 4, area: 'Indoor', status: 'bill', guests: 3, mins: 71, waiter: 'Ali', order: [[1, 1], [4, 1], [6, 1], [9, 2], [12, 3]] },
    { id: 'T4', seats: 6, area: 'Indoor', status: 'seated', guests: 5, mins: 4, waiter: 'Maria', order: [] },
    { id: 'T5', seats: 2, area: 'Indoor', status: 'free', order: [] },
    { id: 'T6', seats: 8, area: 'Indoor', status: 'ordered', guests: 7, mins: 22, waiter: 'Maria', order: [[0, 2], [3, 2], [4, 2], [8, 3], [14, 4]] },
    { id: 'P1', seats: 4, area: 'Terrace', status: 'free', order: [] },
    { id: 'P2', seats: 4, area: 'Terrace', status: 'ordered', guests: 2, mins: 15, waiter: 'Sam', order: [[7, 1], [2, 1], [13, 2]] },
    { id: 'P3', seats: 2, area: 'Terrace', status: 'free', order: [] },
    { id: 'P4', seats: 6, area: 'Terrace', status: 'free', order: [] }
  ];
  const ST = { free: ['Free', 'grey'], seated: ['Seated', 'info'], ordered: ['Ordered', 'warn'], bill: ['Bill requested', 'bad'] };
  const total = (t) => t.order.reduce((s, [i, n]) => s + MENU[i][1] * n, 0);
  let area = 'Indoor', sel = 'T1', mCat = 'Mains', service = false;

  drawers.splitBill = {
    title: 'Split bill · T3', cta: 'Take payments', done: 'Bill split 3 ways · 3 receipts printed · table T3 is free',
    body: `<div class="tabs" style="width:100%"><button class="on" style="flex:1">Equally</button><button style="flex:1">By item</button><button style="flex:1">Custom amounts</button></div>
      <label class="fld">Number of people<input type="number" value="3" min="2"></label>
      <div class="card" style="padding:4px 0">${['Guest 1', 'Guest 2', 'Guest 3'].map((g, i) => `<div class="kv" style="padding:10px 16px;border-bottom:1px solid var(--line)"><span>${g}</span><span style="display:flex;gap:8px;align-items:center"><b>AED 107.33</b><select class="input" style="width:auto;min-height:32px" aria-label="${g} pays by"><option${i === 1 ? '' : ' selected'}>Card</option><option${i === 1 ? ' selected' : ''}>Cash</option></select></span></div>`).join('')}</div>
      <div class="small muted">Each guest gets their own simplified tax invoice. Total AED 322.00 incl. VAT.</div>`
  };

  /* ---------------- Tables & ordering ---------------- */
  screens.tables = {
    title: 'Tables',
    render: () => `
    <div class="head"><div><h1>Tables</h1><div class="sub">Al Noor Kitchen · Dinner service · 5 tables busy · 19 guests</div></div>
      <div class="actions"><button class="btn" data-toast="Walk-in added to the waiting list">+ Waiting list</button><a class="btn" href="#kitchen">Kitchen screen</a><a class="btn primary" href="#delivery">Delivery orders <span class="chip bad" style="margin-inline-start:6px">2</span></a></div></div>
    <div class="grid g4"><div class="card kpi"><div class="k">Sales today</div><div class="v">AED 8,940</div><div class="s">112 covers</div></div><div class="card kpi"><div class="k">Average per guest</div><div class="v">AED 79.80</div></div>
      <div class="card kpi"><div class="k">Average table time</div><div class="v">52 min</div></div><div class="card kpi"><div class="k">Delivery share</div><div class="v">31%</div><div class="s">Talabat · Deliveroo · Careem</div></div></div>
    <div class="pos">
      <div class="stack"><div class="tabs" id="areaTabs">${['Indoor', 'Terrace'].map((a) => `<button data-a="${a}">${a}</button>`).join('')}</div>
        <div class="floor" id="floor"></div>
        <div class="small muted" style="display:flex;gap:14px;flex-wrap:wrap">${Object.values(ST).map(([l, c]) => `<span><span class="chip ${c}">${l}</span></span>`).join('')}</div></div>
      <div class="card pos-cart" id="tPanel"></div></div>`,
    mount: (v) => {
      const drawFloor = () => {
        v.querySelectorAll('#areaTabs button').forEach((b) => b.classList.toggle('on', b.dataset.a === area));
        v.querySelector('#floor').innerHTML = TABLES.filter((t) => t.area === area).map((t) => `<button class="tbl ${t.status} ${t.id === sel ? 'sel' : ''} ${t.seats >= 6 ? 'big' : ''}" data-t="${t.id}">
          <b style="font-size:18px">${t.id}</b><span class="small">${t.status === 'free' ? t.seats + ' seats' : t.guests + ' guests · ' + t.mins + ' min'}</span>
          ${t.order.length ? `<span class="small" style="font-weight:600">AED ${fmt(total(t))}</span>` : ''}<span class="chip ${ST[t.status][1]}">${ST[t.status][0]}</span></button>`).join('');
      };
      const drawPanel = () => {
        const t = TABLES.find((x) => x.id === sel);
        const sub = total(t), svc = service ? sub * 0.10 : 0, tot = sub + svc, vat = tot - tot / 1.05;
        const cats = ['Starters', 'Mains', 'Desserts', 'Drinks'];
        v.querySelector('#tPanel').innerHTML = `
          <div class="card-head"><h2>Table ${t.id}</h2><span class="chip ${ST[t.status][1]}">${ST[t.status][0]}</span></div>
          <div style="padding:0 16px" class="small muted">${t.status === 'free' ? 'Tap a dish to open this table' : `${t.guests} guests · waiter ${t.waiter} · seated ${t.mins} min ago`}</div>
          <div style="padding:10px 16px 0"><div class="tabs" id="mCats" style="width:100%">${cats.map((c) => `<button data-c="${c}" class="${c === mCat ? 'on' : ''}" style="flex:1;padding-inline:6px">${c}</button>`).join('')}</div>
            <div class="menu-grid" id="mGrid">${MENU.map((m, i) => m[2] === mCat ? `<button class="menu-btn" data-m="${i}"><b>${m[0]}</b><span class="small muted">${m[1]}</span></button>` : '').join('')}</div></div>
          <div class="stack" style="padding:10px 16px;gap:6px;flex:1;overflow:auto;max-height:220px">${t.order.length ? t.order.map(([i, n], k) => `<div style="display:flex;gap:8px;align-items:center">
              <button class="icon-btn" style="width:28px;height:28px" data-dec="${k}" aria-label="Less">−</button><b style="width:18px;text-align:center">${n}</b>
              <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${MENU[i][0]}</span><b>${fmt(MENU[i][1] * n)}</b></div>`).join('') : '<div class="muted" style="text-align:center;padding:16px 0">No items yet</div>'}</div>
          <div style="padding:12px 16px;border-top:1px solid var(--line)" class="stack">
            <label style="display:flex;justify-content:space-between;align-items:center"><span>Service charge 10%</span><button class="switch ${service ? 'on' : ''}" aria-pressed="${service}" aria-label="Service charge 10%" id="svcSw"></button></label>
            <div class="kv"><span>VAT 5% (included)</span><span>AED ${fmt(vat)}</span></div>
            <div class="kv" style="font-size:20px;font-weight:700"><span style="color:var(--ink)">Total</span><span>AED ${fmt(tot)}</span></div>
            <div class="grid g2" style="gap:8px"><button class="btn" id="sendK" ${t.order.length ? '' : 'disabled'}>Send to kitchen</button><button class="btn" id="printB" ${t.order.length ? '' : 'disabled'}>Print bill</button>
              <button class="btn" data-drawer="splitBill" ${t.order.length ? '' : 'disabled'}>Split bill</button><button class="btn primary" id="payT" ${t.order.length ? '' : 'disabled'}>Pay &amp; close</button></div></div>`;
      };
      const draw = () => { drawFloor(); drawPanel(); };
      v.querySelector('#areaTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; area = b.dataset.a; sel = TABLES.find((t) => t.area === area).id; draw(); });
      v.querySelector('#floor').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { sel = b.dataset.t; draw(); } });
      v.querySelector('#tPanel').addEventListener('click', (e) => {
        const t = TABLES.find((x) => x.id === sel);
        const c = e.target.closest('[data-c]'), m = e.target.closest('[data-m]'), d = e.target.closest('[data-dec]');
        if (c) { mCat = c.dataset.c; drawPanel(); return; }
        if (m) { const i = +m.dataset.m; const line = t.order.find((x) => x[0] === i); line ? line[1]++ : t.order.push([i, 1]);
          if (t.status === 'free') Object.assign(t, { status: 'seated', guests: 2, mins: 0, waiter: 'Ali' }); draw(); return; }
        if (d) { const k = +d.dataset.dec; t.order[k][1]--; if (!t.order[k][1]) t.order.splice(k, 1); draw(); return; }
        if (e.target.closest('#svcSw')) { service = !service; drawPanel(); return; }
        if (e.target.closest('#sendK')) { t.status = 'ordered'; toast('Order for ' + t.id + ' sent to the kitchen screen'); draw(); return; }
        if (e.target.closest('#printB')) { t.status = 'bill'; toast('Bill printed for ' + t.id); draw(); return; }
        if (e.target.closest('#payT')) { toast(t.id + ' paid · tax invoice printed · table is free'); Object.assign(t, { status: 'free', order: [], guests: 0, mins: 0 }); draw(); }
      });
      draw();
    }
  };

  /* ---------------- Kitchen display ---------------- */
  const TICKETS = [
    { no: 214, src: 'T6', mins: 3, items: ['2× Hummus', '2× Cheese sambousek'], note: '', st: 'new' },
    { no: 215, src: 'Talabat #88213', mins: 1, items: ['1× Mixed grill', '2× Chicken biryani', '1× Kunafa'], note: 'No onions on biryani', st: 'new' },
    { no: 212, src: 'T1', mins: 9, items: ['2× Chicken shawarma plate', '1× Hummus'], note: 'Extra garlic sauce', st: 'cooking' },
    { no: 211, src: 'P2', mins: 14, items: ['1× Grilled hammour', '1× Lentil soup'], note: 'Fish well done', st: 'cooking' },
    { no: 210, src: 'Deliveroo #5531', mins: 17, items: ['3× Chicken shawarma plate'], note: '', st: 'ready' }
  ];
  const COLS = [['new', 'New'], ['cooking', 'Cooking'], ['ready', 'Ready to serve']];
  screens.kitchen = {
    title: 'Kitchen screen',
    render: () => `
    <div class="head"><div><h1>Kitchen screen</h1><div class="sub">Orders from tables and delivery apps appear here · tap to move them along</div></div>
      <div class="actions"><select class="input" style="width:auto" aria-label="Station"><option>All stations</option><option>Grill</option><option>Cold kitchen</option><option>Desserts</option></select><a class="btn" href="#tables">Tables</a></div></div>
    <div class="kds" id="kds"></div>`,
    mount: (v) => {
      const draw = () => {
        v.querySelector('#kds').innerHTML = COLS.map(([k, l]) => `<div class="kds-col"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${l}</h2><span class="chip grey">${TICKETS.filter((t) => t.st === k).length}</span></div>
          ${TICKETS.filter((t) => t.st === k).map((t) => `<div class="card ticket ${t.mins >= 15 ? 'late' : t.mins >= 10 ? 'slow' : ''}">
            <div style="display:flex;justify-content:space-between;gap:8px"><b>#${t.no} · ${t.src}</b><span class="timer">${t.mins} min</span></div>
            <div class="stack" style="gap:4px">${t.items.map((i) => `<div style="font-size:16px;font-weight:600">${i}</div>`).join('')}</div>
            ${t.note ? `<div class="banner warn small" style="padding:6px 10px">${t.note}</div>` : ''}
            <button class="btn ${k === 'ready' ? '' : 'primary'}" data-bump="${t.no}" style="justify-content:center">${k === 'new' ? 'Start cooking' : k === 'cooking' ? 'Mark ready' : 'Served'}</button></div>`).join('') || '<div class="muted small" style="padding:10px">Nothing here</div>'}</div>`).join('');
      };
      v.querySelector('#kds').addEventListener('click', (e) => {
        const b = e.target.closest('[data-bump]'); if (!b) return; const t = TICKETS.find((x) => x.no === +b.dataset.bump);
        if (t.st === 'new') t.st = 'cooking'; else if (t.st === 'cooking') { t.st = 'ready'; toast('#' + t.no + ' ready · waiter notified'); } else { TICKETS.splice(TICKETS.indexOf(t), 1); toast('#' + t.no + ' served'); }
        draw();
      });
      draw();
    }
  };

  /* ---------------- Delivery-app orders ---------------- */
  const DEL = [['Talabat', '#88214', '2 min ago', '1× Lamb ouzi, 2× Fresh lemon mint', 131, 'New'], ['Careem Food', '#C-40291', '4 min ago', '2× Chicken shawarma plate, 1× Fattoush', 112, 'New'],
    ['Talabat', '#88213', '6 min ago', '1× Mixed grill, 2× Chicken biryani, 1× Kunafa', 202, 'Cooking'], ['Deliveroo', '#5531', '18 min ago', '3× Chicken shawarma plate', 126, 'Ready for rider'],
    ['Own website', '#W-1093', '35 min ago', '1× Grilled hammour, 1× Umm Ali', 116, 'Picked up']];
  screens.delivery = {
    title: 'Delivery orders',
    render: () => `
    <div class="head"><div><h1>Delivery orders</h1><div class="sub">Orders from delivery apps arrive here, go to the kitchen and are invoiced automatically</div></div>
      <div class="actions"><button class="btn" data-toast="Menu and prices pushed to all delivery apps">Sync menu to apps</button><button class="btn" id="busyBtn">Pause orders (busy)</button></div></div>
    <div class="grid g4">${[['Talabat', 'AED 1,842', '24 orders', 'on'], ['Deliveroo', 'AED 690', '9 orders', 'on'], ['Careem Food', 'AED 512', '7 orders', 'on'], ['Own website', 'AED 344', '4 orders', 'on']]
      .map(([n, a, o]) => `<div class="card kpi"><div class="k" style="display:flex;justify-content:space-between;align-items:center">${n}<button class="switch on" aria-pressed="true" aria-label="Receive orders from ${n}" data-sw></button></div><div class="v">${a}</div><div class="s">${o} today</div></div>`).join('')}</div>
    <div class="card"><div class="card-head"><h2>Live orders</h2><span class="small muted">Auto-accept is off · new orders ring until accepted</span></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>App</th><th>Order</th><th>Received</th><th>Items</th><th class="num">Total (AED)</th><th>Status</th><th></th></tr></thead><tbody id="dBody"></tbody></table></div></div>
    <div class="card pad stack" style="max-width:720px"><h2>Commission this month</h2>
      ${[['Talabat', 'AED 38,410 sales', 'AED 7,682 commission · 20%'], ['Deliveroo', 'AED 14,220 sales', 'AED 3,128 commission · 22%'], ['Careem Food', 'AED 10,980 sales', 'AED 1,976 commission · 18%']]
        .map(([n, s, c]) => `<div class="kv"><span><b style="color:var(--ink)">${n}</b> · ${s}</span><span>${c}</span></div>`).join('')}
      <div class="small muted">Commission bills from delivery apps arrive as received e-invoices and are matched to these orders. Rates shown are sample values.</div></div>`,
    mount: (v) => {
      const chipC = (s) => (s === 'New' ? 'bad' : s === 'Cooking' ? 'warn' : s === 'Ready for rider' ? 'info' : 'ok');
      const draw = () => {
        v.querySelector('#dBody').innerHTML = DEL.map((d, i) => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td><td class="muted">${d[2]}</td><td class="small">${d[3]}</td><td class="num">${fmt(d[4])}</td><td><span class="chip ${chipC(d[5])}">${d[5]}</span></td>
          <td style="white-space:nowrap">${d[5] === 'New' ? `<button class="btn sm primary" data-acc="${i}">Accept</button> <button class="btn sm danger" data-rej="${i}">Reject</button>` : d[5] === 'Ready for rider' ? `<button class="btn sm" data-pick="${i}">Picked up</button>` : ''}</td></tr>`).join('');
      };
      v.querySelector('#dBody').addEventListener('click', (e) => {
        const a = e.target.closest('[data-acc]'), r = e.target.closest('[data-rej]'), p = e.target.closest('[data-pick]');
        if (a) { DEL[+a.dataset.acc][5] = 'Cooking'; toast('Accepted · ticket sent to kitchen · ready in 20 min'); }
        if (r) { DEL.splice(+r.dataset.rej, 1); toast('Order rejected · app notified'); }
        if (p) { DEL[+p.dataset.pick][5] = 'Picked up'; toast('Rider has the order'); }
        draw();
      });
      v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }));
      v.querySelector('#busyBtn').addEventListener('click', (e) => { const on = e.target.classList.toggle('danger'); e.target.textContent = on ? 'Resume orders' : 'Pause orders (busy)'; toast(on ? 'All apps paused for 30 minutes' : 'Orders resumed'); });
      draw();
    }
  };
})();
