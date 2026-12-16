/* Core: state, router, sidebar, topbar, helpers. Screens register in App.screens. */
(function () {
  const ICONS = {
    dash: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
    doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8',
    plus: 'M12 5v14M5 12h14',
    users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    box: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7L12 12l8.7-5M12 22V12',
    inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
    chart: 'M18 20V10M12 20V4M6 20v-6',
    upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    brush: 'M3 21h4L20 8a2.8 2.8 0 0 0-4-4L3 17v4zM14.5 5.5l4 4',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
    history: 'M12 8v4l3 3M3.05 11a9 9 0 1 1 .5 4M3 4v5h5',
    building: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1',
    card: 'M2 5h20v14H2zM2 10h20',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
    check: 'M5 12l5 5 9-10',
    send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
    back: 'M15 18l-6-6 6-6',
    x: 'M18 6L6 18M6 6l12 12',
    moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
    bank: 'M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3',
    globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
    help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01'
  };
  const icon = (n, size = 18, extra = '') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}><path d="${ICONS[n]}"/></svg>`;

  // Persisted company branding (what the company admin sets in Settings)
  const DEFAULT_BRAND = {
    name: 'Al Noor Trading LLC', nameAr: 'النور للتجارة ذ.م.م', trn: '100 2345 6789 0003',
    address: 'Office 1204, Al Qusais, Dubai', phone: '+971 4 000 0000', email: 'accounts@alnoor.example',
    color: '#0F766E', logo: null, template: 'Modern', footer: 'Thank you for your business.'
  };
  let brand;
  try { brand = Object.assign({}, DEFAULT_BRAND, JSON.parse(localStorage.getItem('proto.brand') || '{}')); }
  catch (e) { brand = Object.assign({}, DEFAULT_BRAND); }

  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + amt));
    return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  const initials = (s) => s.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'CO';
  const applyBrand = () => {
    const r = document.documentElement.style;
    r.setProperty('--brand', brand.color);
    r.setProperty('--brand-dark', shade(brand.color, -24));
  };
  const saveBrand = (patch) => {
    Object.assign(brand, patch);
    try { localStorage.setItem('proto.brand', JSON.stringify(brand)); } catch (e) { /* storage unavailable */ }
    applyBrand(); renderSide();
  };
  const logoTile = (size = 38) => brand.logo
    ? `<div class="logo-tile" style="width:${size}px;height:${size}px"><img src="${brand.logo}" alt="${esc(brand.name)} logo"></div>`
    : `<div class="logo-tile" style="width:${size}px;height:${size}px">${initials(brand.name)}</div>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt0 = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });

  const NAV = {
    company: [
      { items: [['dashboard', 'Dashboard', 'dash'], ['assistant', 'AI assistant', 'help'], ['onboarding', 'Setup wizard', 'check']] },
      { label: 'Sales', items: [['pos', 'Point of sale', 'card'], ['invoices', 'Invoices', 'doc'], ['new-invoice', 'New invoice', 'plus'], ['quotes', 'Quotes & orders', 'doc'], ['recurring', 'Recurring invoices', 'history'], ['returns', 'Credit notes & returns', 'back'], ['customers', 'Customers', 'users'], ['crm', 'CRM pipeline', 'chart'], ['products', 'Products & services', 'box'], ['price-lists', 'Price lists', 'doc'], ['promotions', 'Promotions', 'bell'], ['loyalty', 'Loyalty & gift cards', 'card'], ['targets', 'Sales targets', 'chart'], ['van-sales', 'Van sales', 'send'], ['payments', 'Payments & receipts', 'card'], ['online-payments', 'Online payments', 'card'], ['portal', 'Customer portal', 'globe'], ['digital-receipts', 'Digital receipts', 'doc'], ['feedback', 'Customer feedback', 'users'], ['projects', 'Projects', 'chart']] },
      { label: 'Restaurant', items: [['tables', 'Tables', 'dash'], ['kitchen', 'Kitchen screen', 'bell'], ['delivery', 'Delivery orders', 'send'], ['qr-menu', 'QR menu & ordering', 'globe'], ['kiosk', 'Self-order kiosk', 'card'], ['reservations', 'Reservations', 'history'], ['recipes', 'Recipes & food cost', 'box']] },
      { label: 'Industry packs', items: [['packs', 'All packs', 'dash'], ['clinic', 'Clinic', 'users'], ['salon', 'Salon & spa', 'brush'], ['real-estate', 'Real estate', 'building'], ['school', 'School & training', 'doc'], ['gym', 'Gym & fitness', 'check']] },
      { label: 'Purchases', items: [['purchases', 'Received invoices', 'inbox'], ['bill-inbox', 'Bills inbox', 'inbox'], ['purchase-orders', 'Purchase orders', 'doc'], ['supplier-portal', 'Supplier portal', 'globe'], ['expenses', 'Expenses', 'upload']] },
      { label: 'Inventory', items: [['inventory', 'Stock levels', 'box'], ['stock-moves', 'Stock movements', 'history'], ['smart-reorder', 'Smart reorder', 'chart'], ['batches', 'Batches & expiry', 'history'], ['stock-count', 'Bins & stock counts', 'check']] },
      { label: 'Operations', items: [['service-jobs', 'Service & repair jobs', 'shield'], ['rentals', 'Rentals & bookings', 'history'], ['manufacturing', 'Production', 'box'], ['fleet', 'Deliveries & fleet', 'send']] },
      { label: 'Money', items: [['banks', 'Banks & cash', 'bank'], ['reconcile', 'Reconcile', 'check'], ['bank-rules', 'Bank rules', 'link'], ['cheques', 'Post-dated cheques', 'doc'], ['loans', 'Loans & instalments', 'card'], ['financing', 'Invoice financing', 'bank']] },
      { label: 'Accounting', items: [['ledger', 'Accounts & journals', 'doc'], ['financials', 'Financial statements', 'chart'], ['corporate-tax', 'Corporate tax', 'building'], ['assets', 'Fixed assets', 'box'], ['budgets', 'Budgets', 'chart'], ['intercompany', 'Group companies', 'building']] },
      { label: 'People', items: [['payroll', 'HR & payroll', 'users'], ['self-service', 'Employee self-service', 'users']] },
      { label: 'Reports', items: [['reports', 'VAT & reports', 'chart'], ['faf', 'FTA Audit File', 'shield'], ['insights', 'Insights & alerts', 'bell'], ['benchmarks', 'Benchmarks', 'chart'], ['scheduled-reports', 'Scheduled reports', 'history'], ['import', 'Import from Excel', 'upload']] },
      { label: 'Admin', items: [['branding', 'Company & branding', 'brush'], ['users', 'Users & roles', 'shield'], ['security', 'Security', 'shield'], ['approvals', 'Approvals', 'check'], ['documents', 'Documents', 'doc'], ['currencies', 'Currencies', 'globe'], ['connection', 'E-invoicing connection', 'link'], ['gcc', 'GCC e-invoicing', 'globe'], ['backup', 'Backup & export', 'upload'], ['audit', 'Audit log', 'history'], ['mobile', 'Mobile app', 'card']] },
      { label: 'Connect', items: [['whatsapp', 'WhatsApp', 'send'], ['store-sync', 'Online stores', 'box'], ['storefront', 'Online shop', 'globe'], ['integrations', 'API & integrations', 'link']] }
    ],
    accountant: [
      { items: [['a-clients', 'My clients', 'building'], ['a-tasks', 'Tasks', 'check']] }
    ],
    platform: [
      { items: [['p-overview', 'Overview', 'dash']] },
      { label: 'Customers', items: [['p-companies', 'Companies', 'building'], ['p-onboarding', 'Onboarding', 'check'], ['p-support', 'Support desk', 'help']] },
      { label: 'Business', items: [['p-plans', 'Plans & pricing', 'card'], ['p-billing', 'Tenant billing', 'card'], ['p-resellers', 'Resellers & partners', 'users'], ['p-asp', 'ASP usage & costs', 'link']] },
      { label: 'Product', items: [['p-whitelabel', 'White-label app', 'brush'], ['p-marketplace', 'Add-on marketplace', 'box'], ['p-status', 'Status page', 'check']] }
    ]
  };

  const screens = {};
  const openGroups = new Set();
  let current = 'dashboard';

  // Language / RTL. UI text is translated from window.AR after each render; sample data stays as entered.
  let lang = 'en';
  try { lang = localStorage.getItem('proto.lang') || 'en'; } catch (e) { /* storage unavailable */ }
  const tr = (s) => (lang === 'ar' && window.AR && window.AR[s.trim()]) ? s.replace(s.trim(), window.AR[s.trim()]) : s;
  function translate(root) {
    if (lang !== 'ar' || !root) return;
    if (root.nodeType === 3) { root.nodeValue = tr(root.nodeValue); return; }
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach((n) => { if (!n.parentElement.closest('[data-no-tr]')) n.nodeValue = tr(n.nodeValue); });
    [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')].forEach((el) => {
      ['placeholder', 'aria-label', 'title'].forEach((a) => { const v = el.getAttribute && el.getAttribute(a); if (v) el.setAttribute(a, tr(v)); });
    });
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
  const observer = new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach(translate)));

  function mode() { return current.startsWith('p-') ? 'platform' : current.startsWith('a-') ? 'accountant' : 'company'; }

  // Light / dark theme
  let theme = 'light';
  try { theme = localStorage.getItem('proto.theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) { /* storage unavailable */ }
  const applyTheme = () => { document.documentElement.dataset.theme = theme; };

  function renderSide() {
    const m = mode();
    const side = document.getElementById('side');
    side.className = 'side' + (m === 'platform' ? ' platform' : m === 'accountant' ? ' accountant' : '');
    const top = m === 'company'
      ? `<a class="tenant" href="#branding" title="Company & branding">${logoTile()}<div><div class="name">${esc(brand.name)}</div><div class="sub">Dubai · Main branch</div></div></a>`
      : m === 'platform'
        ? `<div class="tenant"><div class="logo-tile" style="background:#6366F1">YB</div><div><div class="name">[Your brand]</div><div class="sub">Platform admin</div></div></div>`
        : `<div class="tenant"><div class="logo-tile" style="background:#0E7490">GL</div><div><div class="name">Gulf Ledger Accounting</div><div class="sub">Accountant workspace</div></div></div>`;
    const isOn = (k) => k === current || ({ invoice: 'invoices', receipt: 'payments' })[current] === k;
    const link = ([k, l, i]) => `<a href="#${k}" class="${isOn(k) ? 'active' : ''}" ${k === current ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></a>`;
    const navHtml = NAV[m].map((g) => g.label
      ? `<details class="nav" data-g="${g.label}" ${openGroups.has(g.label) || g.items.some(([k]) => isOn(k)) ? 'open' : ''}><summary class="label">${g.label}<span class="small">${g.items.length}</span></summary>${g.items.map(link).join('')}</details>`
      : `<div class="nav">${g.items.map(link).join('')}</div>`).join('');
    const foot = m === 'company'
      ? `<div class="small" style="color:#6EE7B7;font-weight:600"><span class="dot"></span> E-invoicing connected · Live</div><div class="small" style="color:#9CA3AF">Powered by [Your brand]</div>`
      : m === 'platform' ? `<div class="small" style="color:#A5B4FC">You are viewing the platform owner area.</div>` : `<div class="small" style="color:#A5F3FC">Accountants manage many client companies from here.</div>`;
    side.innerHTML = `${top}<div class="mode-switch" role="group" aria-label="Switch area"><a href="#dashboard" class="${m === 'company' ? 'on' : ''}">Company</a><a href="#a-clients" class="${m === 'accountant' ? 'on' : ''}">Accountant</a><a href="#p-overview" class="${m === 'platform' ? 'on' : ''}">Platform</a></div>${navHtml}<div class="side-foot">${foot}</div>`;
  }

  function renderTop() {
    const m = mode();
    document.getElementById('topbar').innerHTML = `
      <label class="search">${icon('search', 16)}<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Search</span>
        <input type="search" placeholder="${m === 'company' ? 'Search invoices, customers, products…' : 'Search companies, TRN, plan…'}"></label>
      <div class="spacer"></div>
      ${m === 'company' ? `<select class="input" style="width:auto;min-height:40px" aria-label="Branch"><option>Main branch · Dubai</option><option>Sharjah branch</option><option>All branches</option></select>` : ''}
      <button class="btn sm" id="langBtn" lang="${lang === 'ar' ? 'en' : 'ar'}" aria-label="${lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}">${icon('globe', 16)} ${lang === 'ar' ? 'English' : 'العربية'}</button>
      <button class="icon-btn" id="themeBtn" aria-label="${theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}" title="${theme === 'dark' ? 'Light mode' : 'Dark mode'}">${icon(theme === 'dark' ? 'sun' : 'moon')}</button>
      <button class="icon-btn" aria-label="Help" data-toast="Help centre opens here">${icon('help')}</button>
      <button class="icon-btn" aria-label="Notifications, 2 new" data-toast="2 new: 1 invoice rejected, 1 received invoice to approve">${icon('bell')}<span class="badge"></span></button>
      <div class="avatar" title="${m === 'company' ? 'Fatima K. — Company admin' : 'You — Platform owner'}">${m === 'company' ? 'FK' : 'YO'}</div>`;
  }

  function go() {
    const h = (location.hash || '#dashboard').slice(1);
    current = screens[h] ? h : 'dashboard';
    const s = screens[current];
    renderSide(); renderTop();
    const view = document.getElementById('view');
    view.innerHTML = s.render();
    document.title = s.title + ' — E-invoicing prototype';
    if (s.mount) s.mount(view);
    window.scrollTo(0, 0);
  }

  // Global click helpers: data-go (navigate), data-toast (message), data-drawer (open drawer)
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go],[data-toast],[data-drawer],[data-close]');
    if (!t) return;
    if (t.dataset.go) { location.hash = t.dataset.go; }
    if (t.dataset.toast) toast(t.dataset.toast);
    if (t.dataset.drawer) openDrawer(t.dataset.drawer);
    if (t.hasAttribute('data-close')) closeDrawer();
  });
  document.getElementById('overlay').addEventListener('click', () => closeDrawer());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = tr(msg); el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  const drawers = {};
  function openDrawer(name) {
    const d = drawers[name]; if (!d) return;
    const el = document.getElementById('drawer');
    el.innerHTML = `<div class="dh"><h2 style="margin:0;font-size:17px">${d.title}</h2><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
      <div class="db">${d.body}</div><div class="df"><button class="btn" data-close>Cancel</button><button class="btn primary" data-close data-toast="${esc(d.done)}">${d.cta}</button></div>`;
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    document.getElementById('overlay').classList.add('open');
    const f = el.querySelector('input,select'); if (f) f.focus();
  }
  function closeDrawer() {
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('drawer').setAttribute('aria-hidden', 'true');
    document.getElementById('overlay').classList.remove('open');
  }

  window.App = {
    screens, drawers, icon, esc, fmt, fmt0, toast, brand: () => brand, saveBrand, logoTile, initials, DEFAULT_BRAND,
    lang: () => lang,
    start() {
      applyBrand(); applyLang(); applyTheme();
      // Remember which sidebar groups the user opened or closed by hand.
      document.getElementById('side').addEventListener('click', (e) => {
        const sm = e.target.closest('summary'); if (!sm) return;
        const d = sm.parentElement; setTimeout(() => { if (d.open) openGroups.add(d.dataset.g); else openGroups.delete(d.dataset.g); });
      });
      document.getElementById('topbar').addEventListener('click', (e) => {
        if (!e.target.closest('#themeBtn')) return;
        theme = theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('proto.theme', theme); } catch (err) { /* storage unavailable */ }
        applyTheme(); renderTop();
      });
      ['side', 'topbar', 'view', 'drawer'].forEach((id) => observer.observe(document.getElementById(id), { childList: true, subtree: true }));
      document.getElementById('topbar').addEventListener('click', (e) => {
        if (!e.target.closest('#langBtn')) return;
        lang = lang === 'ar' ? 'en' : 'ar';
        try { localStorage.setItem('proto.lang', lang); } catch (err) { /* storage unavailable */ }
        applyLang(); go();
      });
      window.addEventListener('hashchange', go); go();
    }
  };
})();
