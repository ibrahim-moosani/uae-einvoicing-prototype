/* Company admin screens: branding, users & roles, e-invoicing connection, audit log. */
(function () {
  const { screens, drawers, icon, esc, toast } = App;

  /* ---------------- Company & branding ---------------- */
  const COLORS = ['#0F766E', '#1D4ED8', '#7C3AED', '#B45309', '#BE123C', '#111827'];
  screens.branding = {
    title: 'Company & branding',
    render: () => {
      const b = App.brand();
      return `
    <div class="head"><div><h1>Company &amp; branding</h1><div class="sub">Your logo, name and colour appear in the app and on every invoice you send</div></div>
      <div class="actions"><button class="btn" id="resetBrand">Reset to default</button><button class="btn primary" id="saveBrand">Save changes</button></div></div>
    <div class="row"><div class="col-2 stack" style="gap:20px">
      <div class="card pad stack"><h2>Logo</h2>
        <div class="drop"><div class="logo-preview" id="logoPrev">${b.logo ? `<img src="${b.logo}" alt="Current logo">` : 'No logo yet'}</div>
          <div class="stack" style="gap:8px;flex:1"><b>Upload your company logo</b><div class="muted small">PNG, JPG or SVG. Square or wide works best. It shows in the sidebar and on invoices.</div>
          <div class="actions"><label class="btn primary">Choose file<input type="file" id="logoFile" accept="image/*" hidden></label><button class="btn danger" id="logoRemove">Remove</button></div></div></div></div>
      <div class="card pad stack"><h2>Company details</h2><div class="small muted">These print on your tax invoices. The TRN must match your FTA registration.</div>
        <div class="grid g2">
          <label class="fld">Company name (English)<input id="bName" value="${esc(b.name)}"></label>
          <label class="fld">Company name (Arabic)<input id="bNameAr" dir="rtl" lang="ar" value="${esc(b.nameAr)}"></label>
          <label class="fld">TRN<input id="bTrn" value="${esc(b.trn)}"><span class="hint">15 digits · verified with FTA ✓</span></label>
          <label class="fld">Trade licence no.<input value="DED-1234567"></label>
          <label class="fld">Address<input id="bAddr" value="${esc(b.address)}"></label>
          <label class="fld">Phone<input value="${esc(b.phone)}"></label>
          <label class="fld">Invoice email<input type="email" value="${esc(b.email)}"></label>
          <label class="fld">Default currency<select><option>AED — UAE Dirham</option><option>USD</option></select></label>
        </div></div>
      <div class="card pad stack"><h2>Brand colour</h2><div class="swatches" id="swatches" role="radiogroup" aria-label="Brand colour">
        ${COLORS.map((c) => `<button class="swatch ${c === b.color ? 'on' : ''}" style="background:${c}" data-c="${c}" role="radio" aria-checked="${c === b.color}" aria-label="Colour ${c}"></button>`).join('')}
        <label class="swatch" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);position:relative" aria-label="Custom colour"><input type="color" id="customColor" value="${b.color}" style="opacity:0;position:absolute;inset:0;cursor:pointer"></label></div></div>
      <div class="card pad stack"><h2>Invoice template</h2>
        <div class="tabs" id="tpl">${['Modern', 'Classic', 'Compact'].map((t) => `<button data-t="${t}" class="${t === b.template ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="fld">Invoice footer note<textarea id="bFooter">${esc(b.footer)}</textarea></label>
        <label class="fld">Bank details on invoice<textarea>Bank: [Your bank] · IBAN: AE00 0000 0000 0000 0000 000</textarea></label>
        <div style="display:flex;align-items:center;gap:12px"><button class="switch on" aria-pressed="true" data-switch aria-label="Show Arabic on invoices"></button> Show Arabic alongside English on invoices</div></div>
    </div>
    <div class="col-1 stack" style="position:sticky;top:80px"><h2 class="section-title">Live preview</h2>
      <div class="card" style="padding:20px;display:flex;flex-direction:column;gap:16px" id="preview"></div>
      <div class="small muted">Changes show here immediately. Press Save to apply them to the whole app.</div></div></div>`;
    },
    mount: (v) => {
      const draft = Object.assign({}, App.brand());
      const paint = () => {
        const tile = draft.logo ? `<div class="logo-tile" style="width:48px;height:48px;background:${draft.color}"><img src="${draft.logo}" alt=""></div>`
          : `<div class="logo-tile" style="width:48px;height:48px;background:${draft.color}">${App.initials(draft.name)}</div>`;
        const compact = draft.template === 'Compact', classic = draft.template === 'Classic';
        v.querySelector('#preview').innerHTML = `
          <div style="background:#111827;border-radius:10px;padding:10px;display:flex;align-items:center;gap:10px">${tile.replace(/48px/g, '34px')}<div style="color:#fff;font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(draft.name)}</div></div>
          <div style="border:1px solid var(--line);border-radius:10px;overflow:hidden">
            <div style="${classic ? 'border-bottom:3px solid ' + draft.color : 'background:' + draft.color + ';color:#fff'};padding:${compact ? '10px 14px' : '16px'};display:flex;justify-content:space-between;align-items:center;gap:10px">
              <div style="display:flex;gap:10px;align-items:center">${tile}<div><div style="font-weight:700">${esc(draft.name)}</div><div style="font-size:12px;opacity:.85" dir="rtl" lang="ar">${esc(draft.nameAr)}</div></div></div>
              <div style="text-align:end;font-size:12px"><b style="font-size:14px">TAX INVOICE</b><br>INV-2026-0151</div></div>
            <div style="padding:${compact ? '10px 14px' : '16px'};font-size:12px;display:flex;flex-direction:column;gap:8px">
              <div class="muted">TRN ${esc(draft.trn)} · ${esc(draft.address)}</div>
              <div style="display:flex;justify-content:space-between"><span>Office chair × 4</span><span>1,680.00</span></div>
              <div style="display:flex;justify-content:space-between"><span>VAT 5%</span><span>84.00</span></div>
              <div style="display:flex;justify-content:space-between;font-weight:700;border-top:1px solid var(--line);padding-top:8px;color:${draft.color}"><span>Total AED</span><span>1,764.00</span></div>
              <div class="muted">${esc(draft.footer)}</div></div></div>`;
      };
      const bind = (id, key) => v.querySelector(id).addEventListener('input', (e) => { draft[key] = e.target.value; paint(); });
      bind('#bName', 'name'); bind('#bNameAr', 'nameAr'); bind('#bTrn', 'trn'); bind('#bAddr', 'address'); bind('#bFooter', 'footer');
      v.querySelector('#swatches').addEventListener('click', (e) => {
        const s = e.target.closest('[data-c]'); if (!s) return;
        draft.color = s.dataset.c;
        v.querySelectorAll('#swatches [data-c]').forEach((x) => { x.classList.toggle('on', x === s); x.setAttribute('aria-checked', x === s); });
        paint();
      });
      v.querySelector('#customColor').addEventListener('input', (e) => { draft.color = e.target.value; v.querySelectorAll('#swatches [data-c]').forEach((x) => x.classList.remove('on')); paint(); });
      v.querySelector('#tpl').addEventListener('click', (e) => {
        const t = e.target.closest('[data-t]'); if (!t) return;
        draft.template = t.dataset.t; v.querySelectorAll('#tpl button').forEach((x) => x.classList.toggle('on', x === t)); paint();
      });
      v.querySelector('#logoFile').addEventListener('change', (e) => {
        const f = e.target.files[0]; if (!f) return;
        if (f.size > 1.5 * 1024 * 1024) { toast('Please choose an image under 1.5 MB'); return; }
        const r = new FileReader();
        r.onload = () => { draft.logo = r.result; v.querySelector('#logoPrev').innerHTML = `<img src="${r.result}" alt="New logo">`; paint(); };
        r.readAsDataURL(f);
      });
      v.querySelector('#logoRemove').addEventListener('click', () => { draft.logo = null; v.querySelector('#logoPrev').textContent = 'No logo yet'; paint(); });
      v.querySelector('[data-switch]').addEventListener('click', (e) => { const on = e.currentTarget.classList.toggle('on'); e.currentTarget.setAttribute('aria-pressed', on); });
      v.querySelector('#saveBrand').addEventListener('click', () => { App.saveBrand(draft); toast('Branding saved · the whole app now uses your logo and colour'); });
      v.querySelector('#resetBrand').addEventListener('click', () => { App.saveBrand(Object.assign({}, App.DEFAULT_BRAND)); toast('Branding reset'); const view = document.getElementById('view'); view.innerHTML = screens.branding.render(); screens.branding.mount(view); });
      paint();
    }
  };

  /* ---------------- Users & roles ---------------- */
  drawers.invite = {
    title: 'Invite a user', cta: 'Send invite', done: 'Invitation emailed',
    body: `<label class="fld">Full name<input placeholder="e.g. Ahmed Rahman"></label><label class="fld">Email<input type="email" placeholder="name@company.ae"></label>
      <label class="fld">Role<select><option>Accountant</option><option>Sales</option><option>Viewer</option><option>Admin</option></select></label>
      <label class="fld">Branch access<select><option>All branches</option><option>Main branch · Dubai</option><option>Sharjah branch</option></select></label>
      <div class="small muted">They'll get an email to set a password. Two-step sign-in is required for Admin and Accountant roles.</div>`
  };
  const PERMS = ['Create & send invoices', 'Issue credit notes', 'Approve received invoices', 'See VAT reports', 'Manage customers & products', 'Manage users & roles', 'Change branding & settings', 'Connect e-invoicing provider'];
  const ROLES = { Owner: [1, 1, 1, 1, 1, 1, 1, 1], Admin: [1, 1, 1, 1, 1, 1, 1, 0], Accountant: [1, 1, 1, 1, 1, 0, 0, 0], Sales: [1, 0, 0, 0, 1, 0, 0, 0], Viewer: [0, 0, 0, 1, 0, 0, 0, 0] };
  screens.users = {
    title: 'Users & roles',
    render: () => `
    <div class="head"><div><h1>Users &amp; roles</h1><div class="sub">6 of 10 seats used on your Business plan</div></div>
      <div class="actions"><button class="btn primary" data-drawer="invite">${icon('plus', 16)} Invite user</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>Name</th><th>Role</th><th>Branch</th><th>Two-step sign-in</th><th>Last active</th><th>Status</th><th></th></tr></thead><tbody>
      ${[['Fatima K.', 'fatima@alnoor.example', 'Owner', 'All', 1, 'Now', 'Active'], ['Ahmed R.', 'ahmed@alnoor.example', 'Accountant', 'All', 1, '2 h ago', 'Active'], ['Priya S.', 'priya@alnoor.example', 'Sales', 'Main · Dubai', 1, 'Yesterday', 'Active'], ['Omar H.', 'omar@alnoor.example', 'Sales', 'Sharjah', 0, '3 days ago', 'Active'], ['Grace L.', 'grace@alnoor.example', 'Viewer', 'All', 0, '—', 'Invited'], ['External auditor', 'audit@firm.example', 'Viewer', 'All', 1, '12 Nov', 'Suspended']]
        .map((u) => `<tr><td><b>${u[0]}</b><div class="small muted">${u[1]}</div></td><td><select class="input" style="width:auto;min-height:34px" aria-label="Role for ${u[0]}" ${u[2] === 'Owner' ? 'disabled' : ''}>${Object.keys(ROLES).map((r) => `<option ${r === u[2] ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
        <td>${u[3]}</td><td>${u[4] ? '<span class="chip ok">On</span>' : '<span class="chip warn">Off</span>'}</td><td class="muted">${u[5]}</td>
        <td><span class="chip ${u[6] === 'Active' ? 'ok' : u[6] === 'Invited' ? 'info' : 'grey'}">${u[6]}</span></td><td>${u[2] === 'Owner' ? '' : '<button class="btn sm" data-toast="User options: reset password, suspend, remove">•••</button>'}</td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="card"><div class="card-head"><h2>What each role can do</h2><button class="btn sm" data-toast="Custom roles are available on the Enterprise plan">+ Custom role</button></div>
      <div class="tbl-wrap"><table class="t"><thead><tr><th>Permission</th>${Object.keys(ROLES).map((r) => `<th style="text-align:center">${r}</th>`).join('')}</tr></thead><tbody>
      ${PERMS.map((p, i) => `<tr><td>${p}</td>${Object.values(ROLES).map((a) => `<td style="text-align:center">${a[i] ? '<span class="check" aria-label="Allowed">✓</span>' : '<span class="cross" aria-label="Not allowed">—</span>'}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div></div>`
  };

  /* ---------------- E-invoicing connection ---------------- */
  screens.connection = {
    title: 'E-invoicing connection',
    render: () => `
    <div class="head"><div><h1>E-invoicing connection</h1><div class="sub">How your invoices reach the Peppol network and the FTA</div></div>
      <div class="actions"><button class="btn" id="testConn">Test connection</button></div></div>
    <div class="banner ok"><div class="round-icon" style="background:var(--ok);color:#fff">${icon('link', 20)}</div><div style="flex:1 1 300px"><div style="font-weight:700;font-size:15px">Connected to [ASP partner] · Live</div><div>Accredited service provider · last successful send 4 minutes ago</div></div><span class="chip ok" style="font-size:13px">Healthy</span></div>
    <div class="grid g2">
      <div class="card pad stack"><h2>Registration</h2>
        <div class="kv"><span>Company TRN</span><b>${esc(App.brand().trn)}</b></div><div class="kv"><span>Peppol participant</span><span class="chip ok">Registered</span></div>
        <div class="kv"><span>ASP appointed on</span><span>18 Feb 2027</span></div><div class="kv"><span>Your mandatory go-live</span><b>1 Jul 2027</b></div>
        <div class="kv"><span>Receive invoices from suppliers</span><span class="chip ok">On</span></div></div>
      <div class="card pad stack"><h2>Environment</h2><div class="tabs" id="env"><button data-e="Sandbox">Sandbox (testing)</button><button data-e="Live" class="on">Live</button></div>
        <div class="small muted" id="envNote">Live: invoices are legally issued and reported to the FTA.</div>
        <div class="kv"><span>Fallback when buyer isn't registered</span><span>E-invoice to fallback route + PDF email</span></div>
        <div class="kv"><span>Retry failed sends</span><span>Automatically, 3 times</span></div></div>
      <div class="card pad stack"><h2>Usage this month</h2><div class="kv"><span>E-invoices sent</span><b>148 of 300 included</b></div><div class="meter"><i style="width:49%"></i></div>
        <div class="kv"><span>Received from suppliers</span><span>37</span></div><div class="small muted">Above your plan limit, each extra invoice costs AED [price].</div></div>
      <div class="card pad stack"><h2>Notifications</h2>
        ${['Email me when an invoice is rejected', 'Email me when a supplier invoice arrives', 'Daily summary to the owner'].map((t, i) => `<div style="display:flex;align-items:center;gap:12px"><button class="switch ${i < 2 ? 'on' : ''}" aria-pressed="${i < 2}" aria-label="${t}" data-sw></button>${t}</div>`).join('')}</div>
    </div>
    <div class="card"><div class="card-head"><h2>Recent network activity</h2></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Time</th><th>Event</th><th>Document</th><th>Result</th></tr></thead><tbody>
      ${[['10:03', 'Reported to FTA', 'INV-2026-0148', 'ok'], ['10:03', 'Delivered to buyer', 'INV-2026-0148', 'ok'], ['09:41', 'Received from supplier', 'SUP-88213', 'ok'], ['09:15', 'Rejected by validation', 'INV-2026-0147', 'bad'], ['08:30', 'Delivered to buyer', 'INV-2026-0146', 'info']]
        .map((r) => `<tr><td class="muted">${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td><td><span class="chip ${r[3]}">${r[3] === 'ok' ? 'Success' : r[3] === 'bad' ? 'Failed' : 'Waiting for buyer'}</span></td></tr>`).join('')}</tbody></table></div></div>`,
    mount: (v) => {
      v.querySelector('#testConn').addEventListener('click', () => toast('Connection OK · response in 240 ms'));
      v.querySelector('#env').addEventListener('click', (e) => {
        const b = e.target.closest('[data-e]'); if (!b) return;
        v.querySelectorAll('#env button').forEach((x) => x.classList.toggle('on', x === b));
        v.querySelector('#envNote').textContent = b.dataset.e === 'Live' ? 'Live: invoices are legally issued and reported to the FTA.' : 'Sandbox: test invoices only. Nothing is reported to the FTA.';
      });
      v.querySelectorAll('[data-sw]').forEach((s) => s.addEventListener('click', () => { const on = s.classList.toggle('on'); s.setAttribute('aria-pressed', on); }));
    }
  };

  /* ---------------- Audit log ---------------- */
  screens.audit = {
    title: 'Audit log',
    render: () => `
    <div class="head"><div><h1>Audit log</h1><div class="sub">Every change, who made it and when. Records can't be edited or deleted.</div></div>
      <div class="actions"><select class="input" style="width:auto" aria-label="User"><option>All users</option><option>Fatima K.</option><option>Ahmed R.</option></select><button class="btn" data-toast="Audit log exported">Export CSV</button></div></div>
    <div class="card"><div class="tbl-wrap"><table class="t"><thead><tr><th>When</th><th>User</th><th>Action</th><th>Record</th><th>Details</th></tr></thead><tbody>
      ${[['17 Dec, 10:02', 'Fatima K.', 'Sent invoice', 'INV-2026-0148', 'Total AED 4,725.00'], ['17 Dec, 09:58', 'Ahmed R.', 'Approved received invoice', 'FUR-4471', 'Input VAT AED 800.00'], ['17 Dec, 09:15', 'System', 'Invoice rejected', 'INV-2026-0147', 'Buyer TRN not on network'], ['16 Dec, 17:40', 'Fatima K.', 'Changed branding', 'Company settings', 'Logo and brand colour updated'], ['16 Dec, 15:12', 'Priya S.', 'Issued credit note', 'CN-2026-0012', 'Against INV-2026-0131'], ['16 Dec, 11:05', 'Fatima K.', 'Changed role', 'Omar H.', 'Viewer → Sales'], ['15 Dec, 08:00', 'System', 'Signed in from new device', 'Ahmed R.', 'Two-step check passed']]
        .map((r) => `<tr><td class="muted" style="white-space:nowrap">${r[0]}</td><td>${r[1]}</td><td><b>${r[2]}</b></td><td>${r[3]}</td><td class="muted">${r[4]}</td></tr>`).join('')}
    </tbody></table></div><div class="tbl-foot"><span>Kept for audit with your tax records</span><span>Page 1 of 48</span></div></div>`
  };
})();
