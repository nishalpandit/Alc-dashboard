/* ============================================================
   CAMMS — Admin console logic (vanilla JS)
   ============================================================ */
(function () {
  'use strict';
  var CM = window.CM;
  var session = CM.requireAuth('admin');
  if (!session) { if (!document.getElementById('loginGate')) location.href = '../index.html'; return; }

  var charts = {};
  var tables = {};
  var quill = null;

  /* ---------------- topbar ---------------- */
  function renderTopbar() {
    var el = document.getElementById('topbar');
    if (!el) return;
    var unread = CM.get.notifications().filter(function (n) { return !n.read; }).length;
    el.innerHTML =
      '<button class="icon-btn" id="sidebarToggle" type="button" aria-label="Toggle sidebar"><i class="fas fa-bars"></i></button>' +
      '<div class="tb-title-group"><h1 class="tb-title" data-page-title>Dashboard Overview</h1><div class="tb-sub" data-page-sub>Platform health</div></div>' +
      '<div class="tb-page-actions" id="topbarActions"></div>' +
      '<div class="tb-actions">' +
        '<button class="icon-btn" id="notifBtn" type="button" aria-label="Notifications" aria-haspopup="true"><i class="fas fa-bell"></i>' + (unread ? '<span class="dot-live"></span>' : '') + '</button>' +
        '<button class="icon-btn" type="button" aria-label="Help" onclick="CM.toast(\'Help centre: support@camms.in · Mon–Sat 10am–6pm\',\'info\')">❔</button>' +
        '<span style="width:1px;height:24px;background:var(--border);margin:0 6px"></span>' +
        '<button class="tb-user" id="userBtn" type="button" aria-haspopup="true">' + CM.avatar('Super Admin', 32) + '<div><b>Super Admin</b><small>admin@camms.in</small></div><span style="color:var(--text-muted);font-size:10px">▾</span></button>' +
      '</div>' +
      '<div class="notif-panel" id="notifPanel">' +
        '<div class="np-head"><span>Notifications</span><button class="btn-link" type="button" id="markAllNotif">Mark all read</button></div>' +
        CM.get.notifications().map(function (n, i) {
          var ic = { ALC: ['<i class="fas fa-building"></i>', '#eff6ff', '#2563eb'], Wallet: ['<i class="fas fa-wallet"></i>', '#f0fdf4', '#16a34a'], Exam: ['<i class="fas fa-file-pen"></i>', '#faf5ff', '#9333ea'], Cert: ['<i class="fas fa-certificate"></i>', '#fff7ed', '#c2410c'] }[n.kind] || ['<i class="fas fa-bell"></i>', '#f1f5f9', '#475569'];
          return '<div class="notif-item' + (n.read ? '' : ' unread') + '"><span class="ni" style="background:' + ic[1] + ';color:' + ic[2] + '">' + ic[0] + '</span><div>' + CM.esc(n.text) + '<span class="time">' + CM.relDays(n.date) + '</span></div></div>';
        }).join('') +
      '</div>' +
      '<div class="dropdown-menu-cm" id="userMenu">' +
        '<div class="dd-sec">Super Admin</div>' +
        '<a href="#admin-settings"><i class="fas fa-gear"></i> System settings</a>' +
        '<a href="../index.html" target="_blank" rel="noopener"><i class="fas fa-globe"></i> View public website</a>' +
        '<div class="divider"></div>' +
        '<a href="../alc/index.html"><i class="fas fa-building"></i> ALC dashboard</a>' +
        '<a href="../student/index.html"><i class="fas fa-user-graduate"></i> Student dashboard</a>' +
        '<div class="divider"></div>' +
        '<button type="button" id="signOutBtn">⎋ Sign out</button>' +
      '</div>';
    var nb = document.getElementById('notifBtn'), np = document.getElementById('notifPanel');
    nb.addEventListener('click', function (e) { e.stopPropagation(); np.classList.toggle('open'); document.getElementById('userMenu').classList.remove('open'); });
    var ub = document.getElementById('userBtn'), um = document.getElementById('userMenu');
    ub.addEventListener('click', function (e) { e.stopPropagation(); um.classList.toggle('open'); np.classList.remove('open'); });
    document.addEventListener('click', function () { np.classList.remove('open'); um.classList.remove('open'); });
    document.getElementById('markAllNotif').addEventListener('click', function (e) {
      e.stopPropagation();
      CM.get.notifications().forEach(function (n) { CM.markNotificationRead(n.id); });
      document.querySelectorAll('.notif-item').forEach(function (x) { x.classList.remove('unread'); });
      CM.toast('All notifications marked as read.', 'success');
    });
    document.getElementById('signOutBtn').addEventListener('click', function () { CM.signOutAndReturn('../index.html'); });
    document.getElementById('sideLogout').addEventListener('click', function () { CM.signOutAndReturn('../index.html'); });
    /* nav stagger */
    if (window.gsap) window.gsap.from('.nav-item', { opacity: 0, x: -26, stagger: 0.012, duration: 0.28, ease: 'power2.out' });
  }

  /* ---------------- helpers ---------------- */
  function fa(cls, extra) { return '<i class="fas ' + cls + (extra ? ' ' + extra : '') + '"></i>'; }

  function kpi(icon, tone, value, label, trend, trendDir, opts) {
    opts = opts || {};
    return '<div class="kpi-card tone-' + tone + '">' +
      '<div class="kpi-top">' +
        '<div class="kpi-icon ' + tone + '">' + icon + '</div>' +
        (trend ? '<span class="kpi-trend ' + (trendDir || 'up') + '">' + (trendDir === 'down' ? '▼' : '▲') + ' ' + trend + '</span>' : '') +
      '</div>' +
      '<div class="kpi-body">' +
        '<div class="kpi-label">' + label + '</div>' +
        '<div class="kpi-value" ' + (opts.counter != null ? 'data-counter="' + opts.counter + '"' : '') + '>' + value + '</div>' +
        (opts.mini ? '<div class="kpi-mini">' + opts.mini + '</div>' : (trend && opts.vs ? '<div class="kpi-mini">' + opts.vs + '</div>' : '')) +
      '</div>' +
    '</div>';
  }
  function count(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function field(label, id, opts) {
    opts = opts || {};
    return '<div' + (opts.span ? ' class="span-2"' : '') + '><label class="form-label" for="' + id + '">' + label + (opts.req ? ' <span class="req">*</span>' : '') + '</label>' +
      (opts.type === 'textarea'
        ? '<textarea class="form-control" id="' + id + '" name="' + (opts.name || id) + '" rows="' + (opts.rows || 3) + '" placeholder="' + (opts.ph || '') + '"></textarea>'
        : opts.type === 'select'
          ? '<select class="form-select" id="' + id + '" name="' + (opts.name || id) + '">' + opts.options + '</select>'
          : '<input class="form-control" id="' + id + '" name="' + (opts.name || id) + '" type="' + (opts.type || 'text') + '" placeholder="' + (opts.ph || '') + '"' + (opts.value != null ? ' value="' + opts.value + '"' : '') + '>') + '</div>';
  }
  function openModal(title, body, footer, size, onOpen) {
    return CM.modal({ title: title, body: body, footer: footer, size: size || 'lg', onOpen: onOpen });
  }

  /* ---------------- filter options ---------------- */
  function fillSelects() {
    var alcOpts = CM.get.alcs().map(function (a) { return '<option value="' + a.id + '">' + CM.esc(a.name) + '</option>'; }).join('');
    var courseOpts = CM.get.courses().map(function (c) { return '<option value="' + c.id + '">' + CM.esc(c.name) + '</option>'; }).join('');
    ['ovAlc', 'stuAlcFilter', 'repAlc'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.insertAdjacentHTML('beforeend', alcOpts);
    });
    ['ovCourse', 'stuCourseFilter', 'repCourse', 'qCourseFilter'].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.insertAdjacentHTML('beforeend', courseOpts);
    });
    var cf = document.getElementById('courseCatFilter');
    if (cf) cf.insertAdjacentHTML('beforeend', CM.DB().categories.map(function (c) { return '<option>' + CM.esc(c.name) + '</option>'; }).join(''));
  }

  /* ---------------- OVERVIEW ---------------- */
  function renderOverview() {
    var S = CM.get.students(), A = CM.get.alcs(), C = CM.get.certificates();
    var passed = S.filter(function (s) { return s.pass; }).length;
    var failed = S.filter(function (s) { return s.attempts > 0 && !s.pass; }).length;
    var walletTotal = A.reduce(function (t, a) { return t + (a.wallet || 0); }, 0);
    document.getElementById('adminKpis').innerHTML =
      kpi(fa('fa-users'), 'blue', A.length, 'Authorised centres', '4.2%', 'up', { counter: A.length, mini: A.filter(function (a) { return a.status === 'Active'; }).length + ' active · ' + A.filter(function (a) { return a.status === 'Expired'; }).length + ' expired' }) +
      kpi(fa('fa-user-graduate'), 'green', S.length, 'Total students', '12.4%', 'up', { counter: S.length, mini: S.filter(function (s) { return s.duplicate; }).length + ' possible duplicates flagged' }) +
      kpi(fa('fa-book-open'), 'amber', CM.get.courses().length, 'Courses offered', '1 new', 'up', { counter: CM.get.courses().length, mini: '5 categories · 8 active' }) +
      kpi(fa('fa-certificate'), 'purple', C.filter(function (c) { return c.status === 'Issued'; }).length, 'Certificates issued', '8.1%', 'up', { counter: C.filter(function (c) { return c.status === 'Issued'; }).length, mini: C.filter(function (c) { return c.status === 'Pending'; }).length + ' pending issuance' }) +
      kpi(fa('fa-circle-check'), 'cyan', passed, 'Students passed', '3.6%', 'up', { counter: passed, mini: failed + ' students eligible for re-exam' }) +
      kpi(fa('fa-wallet'), 'green', CM.money(walletTotal), 'Wallet float held', '2.1%', 'down', { mini: A.filter(function (a) { return a.wallet < 500; }).length + ' centres below ₹500' });

    renderOverviewCharts();
    renderOverviewTable();
    renderLiveMonitor();
    renderSubAlerts();
    renderWalletHealth();
    renderActivity();

    var apply = document.getElementById('ovApply');
    if (apply && !apply.dataset.wired) {
      apply.dataset.wired = '1';
      apply.addEventListener('click', function () {
        var from = document.getElementById('ovFrom').value, to = document.getElementById('ovTo').value;
        if (from > to) { CM.toast('From date must be before To date.', 'error'); return; }
        CM.toast('Filters applied — ' + CM.fmtDate(from) + ' → ' + CM.fmtDate(to), 'success');
        document.getElementById('ovRange').textContent = 'Showing: ' + CM.fmtDate(from) + ' – ' + CM.fmtDate(to);
        renderOverviewCharts(true);
        renderOverviewTable();
      });
      document.getElementById('ovReset').addEventListener('click', function () {
        document.getElementById('ovAlc').value = ''; document.getElementById('ovCourse').value = '';
        CM.toast('Filters reset.', 'info');
      });
      CM.initCounters(document);
    }
  }

  function renderOverviewCharts(jitter) {
    var seed = jitter ? CM.get.students().length % 7 : 0;
    CM.chart('chartRegs', {
      type: 'bar',
      data: { labels: CM.DB().months, datasets: [{ label: 'Registrations', data: CM.DB().monthlyRegistrations.map(function (v) { return v + seed; }), backgroundColor: '#3b82f6', borderRadius: 7, maxBarThickness: 34, hoverBackgroundColor: '#1d4ed8' }] },
      options: { plugins: { legend: { display: false } } }
    });
    CM.chart('chartResults', {
      type: 'line',
      data: { labels: CM.DB().months, datasets: [{ label: 'Avg score', data: CM.DB().resultTrend, borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,.13)', fill: true, tension: .38, pointRadius: 4, pointBackgroundColor: '#fff', pointBorderColor: '#0ea5e9', pointBorderWidth: 2 }] },
      options: { plugins: { legend: { display: false } } }
    });
    CM.chart('chartPass', {
      type: 'doughnut',
      data: { labels: ['Pass', 'Fail'], datasets: [{ data: CM.DB().passFail, backgroundColor: ['#22c55e', '#ef4444'], borderWidth: 0, cutout: '68%' }] },
      options: { cutout: '68%', scales: {}, plugins: { legend: { position: 'bottom' } } }
    });
  }

  function renderOverviewTable(filterQ) {
    var host = document.getElementById('ovTable');
    if (!host) return;
    var rows = CM.get.students().slice(0, 14).map(function (s) {
      return { id: s.id, student: s.name, regNo: s.regNo, alc: CM.get.alc(s.alcId).name, course: CM.get.course(s.courseId).name, status: s.status, date: s.regDate, duplicate: s.duplicate };
    });
    if (!tables.ov) {
      tables.ov = CM.CMTable(host, {
        columns: [
          { key: 'student', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.student, 30) + '<div><div class="cell-main">' + CM.esc(r.student) + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
          { key: 'alc', label: 'Centre', render: function (r) { return '<span style="font-size:12.5px">' + CM.esc(r.alc) + '</span>'; } },
          { key: 'course', label: 'Course', render: function (r) { return '<span class="tiny">' + CM.esc(r.course) + '</span>'; } },
          { key: 'date', label: 'Registered', render: function (r) { return CM.fmtDate(r.date); } },
          { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
          { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-view-student="' + r.id + '" title="Open"><i class="fas fa-eye"></i></button><button class="act-btn success" data-toast="Student record opened in drawer" title="Edit"><i class="fas fa-pen"></i></button></div>'; } }
        ],
        data: rows, pageLength: 6,
        rowClass: function (r) { return r.duplicate ? 'row-warn' : ''; }
      });
      var sInput = document.getElementById('ovSearch');
      if (sInput) CM.bindSearch(sInput, tables.ov);
      host.addEventListener('click', function (e) {
        var b = e.target.closest('[data-view-student]');
        if (b) openStudentDrawer(b.getAttribute('data-view-student'));
      });
    }
  }

  function renderLiveMonitor() {
    var live = CM.get.exams().filter(function (e) { return e.status === 'Ongoing'; });
    var host = document.getElementById('liveMonitor');
    if (!host) return;
    host.innerHTML = live.length ? live.map(function (e) {
      return '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a">●</span><div><b>' + CM.esc(e.title) + '</b><small>' + e.attempts + ' attempts · window ' + e.window + ' · ' + e.duration + ' min</small></div>' +
        '<span class="badge-status badge-active" style="margin-left:auto">Live</span></div>';
    }).join('') + '<div class="info-note green mt-2" style="margin-top:10px;font-size:11.5px"><span class="ic"><i class="fas fa-satellite-dish"></i></span><span>Mock polling refreshes every 5 seconds on the Exams page.</span></div>'
      : '<div class="empty-state" style="padding:20px"><div class="ic"><i class="fas fa-satellite-dish"></i></div>No exams in progress right now.</div>';
  }

  function renderSubAlerts() {
    var host = document.getElementById('subAlerts');
    if (!host) return;
    var list = CM.get.alcs().filter(function (a) { return CM.daysLeft(a.expiry) <= 30; }).sort(function (a, b) { return CM.daysLeft(a.expiry) - CM.daysLeft(b.expiry); }).slice(0, 4);
    host.innerHTML = list.map(function (a) {
      var d = CM.daysLeft(a.expiry);
      return '<div class="activity-item"><span class="ai" style="background:' + (d < 0 ? '#fef2f2;color:#dc2626' : '#fffbeb;color:#d97706') + '">' + (d < 0 ? '✕' : '<i class="fas fa-hourglass-half"></i>') + '</span>' +
        '<div style="min-width:0"><b style="font-size:12.5px">' + CM.esc(a.name) + '</b><small>' + (d < 0 ? 'Expired ' + Math.abs(d) + ' days ago' : d + ' days remaining') + ' · ' + a.plan + '</small></div></div>';
    }).join('') || '<div class="tiny text-muted-2">No subscription alerts.</div>';
    var exp = CM.get.alcs().filter(function (a) { return CM.daysLeft(a.expiry) <= 30; }).length;
    var chip = document.getElementById('expCount'); if (chip) chip.textContent = exp + ' expiring';
  }

  function renderWalletHealth() {
    var host = document.getElementById('walletHealth');
    if (!host) return;
    var low = CM.get.alcs().filter(function (a) { return a.wallet < 500; });
    var total = CM.get.alcs().reduce(function (t, a) { return t + a.wallet; }, 0);
    host.innerHTML = '<div class="d-flex justify-between mb-2" style="font-size:12.5px"><span class="text-muted-2">Total float</span><b>' + CM.money(total) + '</b></div>' +
      CM.progressBar(Math.min(100, total / 400), 'green') +
      '<div class="tiny text-muted-2 mt-2" style="margin-top:8px">' + (low.length ? '<i class="fas fa-triangle-exclamation"></i> ' + low.length + ' centres below the ₹500 threshold' : '✓ All wallets above threshold') + '</div>' +
      (low.slice(0, 3).map(function (a) { return '<div class="d-flex justify-between" style="font-size:11.5px;padding:5px 0;border-top:1px dashed #eef2f7"><span>' + CM.esc(a.name) + '</span><b style="color:#dc2626">' + CM.money(a.wallet) + '</b></div>'; }).join(''));
  }

  function renderActivity() {
    var host = document.getElementById('adminActivity');
    if (!host) return;
    var items = CM.get.changeLog().slice(0, 6);
    host.innerHTML = items.map(function (l) {
      return '<div class="activity-item"><span class="ai" style="background:#eff6ff;color:#2563eb">' + (l.module === 'Students' ? '<i class="fas fa-users"></i>' : l.module === 'ALC' ? '<i class="fas fa-building"></i>' : l.module === 'Settings' ? '<i class="fas fa-gear"></i>' : '<i class="fas fa-file-lines"></i>') + '</span>' +
        '<div><b>' + CM.esc(l.what) + '</b><small>' + l.who + ' · ' + l.at + '</small></div>' +
        '<span class="chip" style="margin-left:auto;font-size:10px">' + l.module + '</span></div>';
    }).join('');
  }

  /* ---------------- ALC ---------------- */
  function renderALC() {
    var A = CM.get.alcs();
    document.getElementById('alcKpis').innerHTML =
      kpi(fa('fa-building'), 'blue', A.length, 'Total centres', '2 added', 'up', { counter: A.length }) +
      kpi(fa('fa-circle-check'), 'green', A.filter(function (a) { return a.status === 'Active'; }).length, 'Active', '1 resumed', 'up', { counter: A.filter(function (a) { return a.status === 'Active'; }).length }) +
      kpi(fa('fa-hourglass-half'), 'amber', A.filter(function (a) { return a.status === 'Suspended'; }).length, 'Suspended', '1 this month', 'down', { counter: A.filter(function (a) { return a.status === 'Suspended'; }).length }) +
      kpi(fa('fa-xmark'), 'red', A.filter(function (a) { return a.status === 'Expired'; }).length, 'Expired', 'needs renewal', 'down', { counter: A.filter(function (a) { return a.status === 'Expired'; }).length, vs: 'of all centres' });

    function rows() {
      var st = document.getElementById('alcStatusFilter').value;
      var pl = document.getElementById('alcPlanFilter').value;
      return A.filter(function (a) { return (!st || a.status === st) && (!pl || a.plan === pl); }).map(function (a) {
        return {
          id: a.id, name: a.name, code: a.code, owner: a.owner, city: a.city, status: a.status,
          students: a.students, plan: a.plan, expiry: a.expiry, wallet: a.wallet
        };
      });
    }
    tables.alc = CM.CMTable(document.getElementById('alcTable'), {
      columns: [
        { key: 'name', label: 'Centre', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 34) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.code + ' · ' + r.city + '</div></div></div>'; } },
        { key: 'owner', label: 'Owner', render: function (r) { return CM.esc(r.owner); } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'students', label: 'Students', render: function (r) { return '<b>' + r.students + '</b>'; }, sort: function (a, b) { return a.students - b.students; } },
        { key: 'plan', label: 'Subscription', render: function (r) { var d = CM.daysLeft(r.expiry); return '<div class="cell-main" style="font-size:12.5px">' + r.plan + '</div><div class="cell-sub" style="color:' + (d < 0 ? '#dc2626' : d < 30 ? '#d97706' : '#94a3b8') + '">' + (d < 0 ? 'Expired ' + Math.abs(d) + 'd ago' : d + ' days left') + '</div>'; } },
        { key: 'wallet', label: 'Wallet', render: function (r) { return '<b style="color:' + (r.wallet < 500 ? '#dc2626' : '#15803d') + '">' + CM.money(r.wallet) + '</b>'; }, sort: function (a, b) { return a.wallet - b.wallet; } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-alc-view="' + r.id + '" title="Open drawer"><i class="fas fa-eye"></i></button>' +
          (r.status === 'Active' ? '<button class="act-btn danger" data-alc-suspend="' + r.id + '" title="Suspend"><i class="fas fa-pause"></i></button>' : '<button class="act-btn success" data-alc-activate="' + r.id + '" title="Activate"><i class="fas fa-play"></i></button>') +
          '<button class="act-btn" data-alc-edit="' + r.id + '" title="Edit"><i class="fas fa-pen"></i></button></div>'; } }
      ],
      data: rows(), pageLength: 8,
      onRow: function (id) { openALCDrawer(id); }
    });
    CM.bindSearch(document.getElementById('alcSearch'), tables.alc);
    function refresh() { tables.alc.setData(rows()); }
    document.getElementById('alcStatusFilter').addEventListener('change', refresh);
    document.getElementById('alcPlanFilter').addEventListener('change', refresh);
    document.getElementById('alcTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-alc-view'); if (v) return openALCDrawer(v);
      var s = b.getAttribute('data-alc-suspend');
      if (s) { CM.updateALC(s, { status: 'Suspended' }); CM.addChangeLog('ALC suspended — ' + CM.get.alc(s).name, 'ALC'); CM.toast('Centre suspended. Operations are now blocked.', 'warn'); renderALC(); return; }
      var act = b.getAttribute('data-alc-activate');
      if (act) { CM.updateALC(act, { status: 'Active' }); CM.toast('Centre activated.', 'success'); renderALC(); return; }
      var ed = b.getAttribute('data-alc-edit'); if (ed) openALCEdit(ed);
    });
  }

  function openALCEdit(id) {
    var a = CM.get.alc(id);
    var m = openModal('Edit centre — ' + CM.esc(a.name),
      '<div class="form-grid">' +
        field('Centre name', 'eaName', { value: CM.esc(a.name), req: true }) +
        field('Owner', 'eaOwner', { value: CM.esc(a.owner), req: true }) +
        field('City', 'eaCity', { value: CM.esc(a.city) }) +
        field('Status', 'eaStatus', { type: 'select', options: ['Active', 'Suspended', 'Expired'].map(function (s) { return '<option' + (a.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') }) +
        field('Phone', 'eaPhone', { value: CM.esc(a.phone) }) +
        field('Email', 'eaEmail', { value: CM.esc(a.email) }) +
        field('Address', 'eaAddr', { type: 'textarea', value: CM.esc(a.address), span: true }) +
      '</div>',
      '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="eaSave">Save changes</button>', 'lg');
    m.el.querySelector('#eaSave').addEventListener('click', function () {
      var name = m.el.querySelector('#eaName').value.trim();
      if (!name) { CM.toast('Centre name is required.', 'error'); return; }
      CM.updateALC(id, {
        name: name, owner: m.el.querySelector('#eaOwner').value, city: m.el.querySelector('#eaCity').value,
        status: m.el.querySelector('#eaStatus').value, phone: m.el.querySelector('#eaPhone').value,
        email: m.el.querySelector('#eaEmail').value, address: m.el.querySelector('#eaAddr').value
      });
      CM.addChangeLog('ALC updated — ' + name, 'ALC');
      m.close(); CM.toast('Centre updated.', 'success'); renderALC();
    });
  }

  function openALCDrawer(id) {
    var a = CM.get.alc(id);
    var sub = CM.get.subFor(id);
    var students = CM.get.alcStudents(id);
    var txns = CM.get.alcTxns(id).slice(0, 6);
    var back = document.createElement('div'); back.className = 'cm-drawer-backdrop';
    var drawer = document.createElement('div'); drawer.className = 'cm-drawer';
    drawer.innerHTML =
      '<div class="cm-drawer-head"><div class="d-flex gap-2 align-center">' + CM.avatar(a.name, 46) + '<div><h3 style="font-size:17px;margin:0">' + CM.esc(a.name) + '</h3><div class="tiny text-muted-2">' + a.code + ' · ' + CM.esc(a.city) + ', ' + a.state + '</div></div></div>' +
        '<button class="cm-modal-x" type="button" data-drawer-close aria-label="Close">×</button></div>' +
      '<div class="cm-drawer-body">' +
        '<div class="d-flex gap-2 flex-wrap mb-3">' + CM.badge(a.status) + '<span class="chip">' + a.plan + ' plan</span>' + CM.badge(sub.status || 'Active') + '</div>' +
        '<div class="tabs mb-3" id="drawerTabs"><button class="tab-btn active" data-dtab="profile" type="button">Profile</button><button class="tab-btn" data-dtab="sub" type="button">Subscription</button><button class="tab-btn" data-dtab="wallet" type="button">Wallet</button><button class="tab-btn" data-dtab="students" type="button">Students</button></div>' +
        '<div data-dtab-panel="profile">' +
          '<dl class="kv"><dt>Owner</dt><dd>' + CM.esc(a.owner) + '</dd></dl>' +
          '<dl class="kv"><dt>Owner KYC</dt><dd>' + CM.badge(a.ownerKyc) + '</dd></dl>' +
          '<dl class="kv"><dt>Phone</dt><dd>' + CM.esc(a.phone) + '</dd></dl>' +
          '<dl class="kv"><dt>Email</dt><dd>' + CM.esc(a.email) + '</dd></dl>' +
          '<dl class="kv"><dt>Address</dt><dd style="max-width:220px">' + CM.esc(a.address) + '</dd></dl>' +
          '<dl class="kv"><dt>Joined</dt><dd>' + CM.fmtDate(a.joined) + '</dd></dl>' +
          '<dl class="kv"><dt>Courses assigned</dt><dd>' + a.coursesAssigned + '</dd></dl>' +
          '<div class="mt-3"><div class="tiny text-muted-2 mb-2" style="font-weight:700;letter-spacing:.06em">DOCUMENTS</div>' +
          (a.docs || []).map(function (d) { return '<div class="doc-check" style="margin-bottom:6px;cursor:default"><span class="di"><i class="fas fa-file-lines"></i></span><span style="flex:1">' + d + '</span>' + CM.badge('Verified') + '</div>'; }).join('') +
          (a.documentPending ? '<div class="info-note amber" style="margin-top:8px"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>Renewal document pending — centre is suspended until review completes.</span></div>' : '') +
          '</div>' +
        '</div>' +
        '<div data-dtab-panel="sub" style="display:none">' +
          '<div class="cm-card" style="padding:16px;margin-bottom:14px"><div class="d-flex justify-between align-center"><div><div class="tiny text-muted-2">CURRENT PLAN</div><b style="font-family:var(--font-head);font-size:18px">' + (sub.plan || a.plan) + '</b></div><div class="text-end"><div class="tiny text-muted-2">EXPIRES</div><b>' + CM.fmtDate(a.expiry) + '</b></div></div>' +
          '<div class="mt-2" style="margin-top:12px">' + CM.progressBar(Math.max(0, Math.min(100, CM.daysLeft(a.expiry) / 90 * 100)), CM.daysLeft(a.expiry) < 0 ? 'red' : 'green') + '</div>' +
          '<div class="tiny text-muted-2 mt-1" style="margin-top:6px">' + (CM.daysLeft(a.expiry) < 0 ? 'Expired ' + Math.abs(CM.daysLeft(a.expiry)) + ' days ago — operations blocked' : CM.daysLeft(a.expiry) + ' days remaining') + '</div></div>' +
          '<div class="cm-card" style="padding:16px"><div class="tiny text-muted-2 mb-2" style="font-weight:700">RENEWAL HISTORY</div>' +
          '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a">✓</span><div><b>Renewed — ' + a.plan + '</b><small>' + CM.fmtDate(a.joined) + ' · ' + CM.money(sub.price || 7999) + '</small></div></div>' +
          '<div class="activity-item"><span class="ai" style="background:#eff6ff;color:#2563eb">↺</span><div><b>Plan upgraded from Starter</b><small>Previous cycle</small></div></div></div>' +
          '<button class="btn btn-primary w-100 mt-3" type="button" data-renew-alc="' + a.id + '" style="margin-top:14px">Renew subscription</button>' +
        '</div>' +
        '<div data-dtab-panel="wallet" style="display:none">' +
          '<div class="wallet-hero" style="margin-bottom:14px"><div class="wh-label">Wallet balance</div><div class="wh-bal">' + CM.money(a.wallet) + '</div><div class="wh-sub">Last recharge ' + (a.lastRecharge ? CM.fmtDate(a.lastRecharge) : 'never') + ' · Total deducted ' + CM.money(a.totalDeducted) + '</div>' +
          '<div class="wh-actions"><button class="btn btn-light btn-sm" type="button" data-adjust-alc="' + a.id + '"><i class="fas fa-scale-balanced"></i> Adjust</button><button class="btn btn-outline-white btn-sm" type="button" data-recharge-alc="' + a.id + '">+ Credit ₹5,000</button></div></div>' +
          txns.map(function (t) {
            return '<div class="activity-item"><span class="ai" style="background:' + (t.type === 'Credit' ? '#f0fdf4;color:#16a34a' : '#fef2f2;color:#dc2626') + '">' + (t.type === 'Credit' ? '↓' : '↑') + '</span><div style="min-width:0"><b style="font-size:12.5px">' + CM.esc(t.purpose) + '</b><small>' + t.id + ' · ' + CM.fmtDate(t.date) + '</small></div><b style="margin-left:auto;font-size:12.5px;color:' + (t.type === 'Credit' ? '#16a34a' : '#dc2626') + '">' + (t.type === 'Credit' ? '+' : '−') + CM.money(t.amount) + '</b></div>';
          }).join('') +
        '</div>' +
        '<div data-dtab-panel="students" style="display:none">' +
          '<div class="tiny text-muted-2 mb-2">' + students.length + ' students under this centre</div>' +
          students.map(function (s) {
            return '<div class="activity-item"><span class="ai" style="background:#f1f5f9">' + CM.avatar(s.name, 30) + '</span><div style="min-width:0"><b style="font-size:12.5px">' + CM.esc(s.name) + '</b><small>' + s.regNo + ' · ' + CM.get.course(s.courseId).name + '</small></div>' + CM.badge(s.status) + '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="cm-drawer-foot"><button class="btn btn-light btn-sm" data-drawer-close>Close</button><button class="btn btn-primary btn-sm" type="button" data-edit-alc="' + a.id + '">Edit centre</button></div>';
    document.body.appendChild(back); document.body.appendChild(drawer);
    requestAnimationFrame(function () { back.classList.add('open'); drawer.classList.add('open'); });
    document.body.classList.add('cm-modal-open');
    function close() {
      back.classList.remove('open'); drawer.classList.remove('open'); document.body.classList.remove('cm-modal-open');
      setTimeout(function () { back.remove(); drawer.remove(); }, 300);
    }
    back.addEventListener('click', close);
    drawer.querySelectorAll('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', close); });
    drawer.querySelectorAll('[data-dtab]').forEach(function (t) {
      t.addEventListener('click', function () {
        drawer.querySelectorAll('[data-dtab]').forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        drawer.querySelectorAll('[data-dtab-panel]').forEach(function (p) { p.style.display = p.getAttribute('data-dtab-panel') === t.getAttribute('data-dtab') ? '' : 'none'; });
      });
    });
    var editBtn = drawer.querySelector('[data-edit-alc]');
    if (editBtn) editBtn.addEventListener('click', function () { close(); openALCEdit(id); });
    var renewBtn = drawer.querySelector('[data-renew-alc]');
    if (renewBtn) renewBtn.addEventListener('click', function () { close(); openRenewModal(id); });
    var adj = drawer.querySelector('[data-adjust-alc]');
    if (adj) adj.addEventListener('click', function () { close(); openAdjustModal(id); });
    var rc = drawer.querySelector('[data-recharge-alc]');
    if (rc) rc.addEventListener('click', function () {
      var r = CM.walletMove(id, 5000, 'Credit', 'Manual credit — admin');
      if (r.ok) { CM.addChangeLog('Wallet credited ₹5,000 — ' + a.name, 'Wallet'); CM.toast('₹5,000 credited. New balance ' + CM.money(r.balance) + '.', 'success'); close(); renderALC(); }
    });
  }

  /* ---------------- Students ---------------- */
  function renderStudents() {
    var S = CM.get.students();
    document.getElementById('stuKpis').innerHTML =
      kpi(fa('fa-users'), 'blue', S.length, 'Total students', '12.4%', 'up', { counter: S.length }) +
      kpi(fa('fa-circle-check'), 'green', S.filter(function (s) { return s.status === 'Active'; }).length, 'Active', '3.1%', 'up', { counter: S.filter(function (s) { return s.status === 'Active'; }).length }) +
      kpi(fa('fa-user-graduate'), 'cyan', S.filter(function (s) { return s.status === 'Completed'; }).length, 'Completed', '1.8%', 'up', { counter: S.filter(function (s) { return s.status === 'Completed'; }).length }) +
      kpi('<i class="fas fa-triangle-exclamation"></i>', 'amber', S.filter(function (s) { return s.duplicate; }).length, 'Duplicate suspects', 'needs review', 'down', { counter: S.filter(function (s) { return s.duplicate; }).length });

    function rows() {
      var alc = document.getElementById('stuAlcFilter').value, crs = document.getElementById('stuCourseFilter').value, st = document.getElementById('stuStatusFilter').value, dup = document.getElementById('dupOnly').checked;
      return S.filter(function (s) {
        return (!alc || s.alcId === alc) && (!crs || s.courseId === crs) && (!st || s.status === st) && (!dup || s.duplicate);
      }).map(function (s) {
        return { id: s.id, name: s.name, regNo: s.regNo, alc: CM.get.alc(s.alcId).name, course: CM.get.course(s.courseId).name, status: s.status, phone: s.phone, duplicate: s.duplicate, marks: s.marks };
      });
    }
    tables.stu = CM.CMTable(document.getElementById('studentsTable'), {
      columns: [
        { key: 'name', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 32) + '<div><div class="cell-main">' + CM.esc(r.name) + (r.duplicate ? ' <span class="chip accent" style="font-size:9px;padding:1px 6px">dup?</span>' : '') + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
        { key: 'alc', label: 'ALC', render: function (r) { return '<span style="font-size:12.5px">' + CM.esc(r.alc) + '</span>'; } },
        { key: 'course', label: 'Course', render: function (r) { return '<span class="tiny">' + CM.esc(r.course) + '</span>'; } },
        { key: 'phone', label: 'Mobile', render: function (r) { return '<span class="tiny mono">' + CM.esc(r.phone) + '</span>'; } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-stu-view="' + r.id + '" title="Open profile"><i class="fas fa-eye"></i></button><button class="act-btn success" data-toast="Status change requested — awaiting admin confirmation" title="Toggle status"><i class="fas fa-right-left"></i></button><button class="act-btn danger" data-stu-del="' + r.id + '" title="Deactivate"><i class="fas fa-pause"></i></button></div>'; } }
      ],
      data: rows(), pageLength: 10,
      rowClass: function (r) { return r.duplicate ? 'row-warn' : ''; },
      onRow: function (id) { openStudentDrawer(id); }
    });
    CM.bindSearch(document.getElementById('stuSearch'), tables.stu);
    function refresh() { tables.stu.setData(rows()); }
    ['stuAlcFilter', 'stuCourseFilter', 'stuStatusFilter', 'dupOnly'].forEach(function (id) {
      var el = document.getElementById(id);
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'change', refresh);
    });
    document.getElementById('studentsTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-stu-view'); if (v) return openStudentDrawer(v);
      var d = b.getAttribute('data-stu-del');
      if (d) {
        var s = CM.get.student(d);
        if (s.feePaid > 0 || s.attempts > 0) { CM.toast('Cannot delete — the student has fee, exam or certificate records. Deactivate instead.', 'warn'); return; }
        s.status = 'Inactive'; CM.save(); CM.toast('Student deactivated.', 'info'); renderStudents();
      }
    });
  }

  function openStudentDrawer(id) {
    var s = CM.get.student(id);
    var regs = CM.get.studentExamRegs(id);
    var certs = CM.get.studentCerts(id);
    var receipts = CM.get.studentReceipts(id);
    var back = document.createElement('div'); back.className = 'cm-drawer-backdrop';
    var drawer = document.createElement('div'); drawer.className = 'cm-drawer';
    drawer.innerHTML =
      '<div class="cm-drawer-head"><div class="d-flex gap-2 align-center">' + CM.avatar(s.name, 46) + '<div><h3 style="font-size:17px;margin:0">' + CM.esc(s.name) + '</h3><div class="tiny text-muted-2">' + s.regNo + ' · ' + CM.get.course(s.courseId).name + '</div></div></div>' +
        '<button class="cm-modal-x" type="button" data-drawer-close aria-label="Close">×</button></div>' +
      '<div class="cm-drawer-body">' +
        '<div class="d-flex gap-2 flex-wrap mb-3">' + CM.badge(s.status) + '<span class="chip">' + CM.esc(CM.get.alc(s.alcId).name) + '</span>' + (s.duplicate ? '<span class="chip accent">Possible duplicate</span>' : '') + '</div>' +
        '<div class="tabs mb-3" id="stuDrawerTabs"><button class="tab-btn active" data-sdtab="profile" type="button">Profile</button><button class="tab-btn" data-sdtab="fees" type="button">Fees</button><button class="tab-btn" data-sdtab="exams" type="button">Exams</button><button class="tab-btn" data-sdtab="results" type="button">Results</button><button class="tab-btn" data-sdtab="certs" type="button">Certificates</button></div>' +
        '<div data-sdtab-panel="profile">' +
          '<dl class="kv"><dt>Father\u2019s name</dt><dd>' + CM.esc(s.father) + '</dd></dl>' +
          '<dl class="kv"><dt>Mother\u2019s name</dt><dd>' + CM.esc(s.mother) + '</dd></dl>' +
          '<dl class="kv"><dt>Date of birth</dt><dd>' + CM.fmtDate(s.dob) + '</dd></dl>' +
          '<dl class="kv"><dt>Gender</dt><dd>' + s.gender + '</dd></dl>' +
          '<dl class="kv"><dt>Mobile</dt><dd class="mono">' + CM.esc(s.phone) + '</dd></dl>' +
          '<dl class="kv"><dt>Email</dt><dd style="word-break:break-all">' + CM.esc(s.email) + '</dd></dl>' +
          '<dl class="kv"><dt>Address</dt><dd style="max-width:230px">' + CM.esc(s.address) + '</dd></dl>' +
          '<dl class="kv"><dt>Registered on</dt><dd>' + CM.fmtDate(s.regDate) + '</dd></dl>' +
          '<div class="tiny text-muted-2 mt-3" style="font-weight:700;letter-spacing:.06em">DOCUMENT CHECKLIST</div>' +
          '<div class="mt-2 d-grid gap-1">' + Object.keys(s.docs).map(function (k) {
            return '<div class="d-flex justify-between align-center" style="padding:7px 0;border-bottom:1px dashed #eef2f7;font-size:12.5px"><span style="text-transform:capitalize">' + k + '</span>' + CM.badge(s.docs[k] ? 'Verified' : 'Pending') + '</div>';
          }).join('') + '</div>' +
        '</div>' +
        '<div data-sdtab-panel="fees" style="display:none">' +
          '<div class="cm-card" style="padding:16px;margin-bottom:12px"><div class="d-flex justify-between"><div><div class="tiny text-muted-2">TOTAL FEE</div><b style="font-size:17px">' + CM.money(s.feeTotal) + '</b></div><div class="text-end"><div class="tiny text-muted-2">PAID</div><b style="font-size:17px;color:#16a34a">' + CM.money(s.feePaid) + '</b></div><div class="text-end"><div class="tiny text-muted-2">BALANCE</div><b style="font-size:17px;color:' + (s.feeTotal - s.feePaid > 0 ? '#dc2626' : '#16a34a') + '">' + CM.money(s.feeTotal - s.feePaid) + '</b></div></div>' +
          '<div class="mt-2" style="margin-top:12px">' + CM.progressBar(Math.round(s.feePaid / s.feeTotal * 100), 'green') + '</div></div>' +
          (receipts.length ? receipts.map(function (r) { return '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a">₹</span><div><b style="font-size:12.5px">' + r.id + ' · ' + r.mode + '</b><small>' + CM.fmtDate(r.date) + ' · ' + r.ref + '</small></div><b style="margin-left:auto;font-size:12.5px">' + CM.money(r.amount) + '</b></div>'; }).join('') : '<div class="tiny text-muted-2">No receipts recorded.</div>') +
          '<button class="btn btn-primary btn-sm w-100 mt-2" type="button" data-receipt-stu="' + s.id + '" style="margin-top:12px">+ Record payment</button>' +
        '</div>' +
        '<div data-sdtab-panel="exams" style="display:none">' +
          (regs.length ? regs.map(function (r) {
            var ex = CM.get.exam(r.examId);
            return '<div class="activity-item"><span class="ai" style="background:#faf5ff;color:#9333ea"><i class="fas fa-file-pen"></i></span><div style="min-width:0"><b style="font-size:12.5px">' + CM.esc(ex.title || 'Exam') + '</b><small>' + CM.fmtDate(r.date) + ' · attempt ' + (r.attempts + 1) + '</small></div>' + CM.badge(r.status) + '</div>';
          }).join('') : '<div class="tiny text-muted-2">No exam registrations yet.</div>') +
        '</div>' +
        '<div data-sdtab-panel="results" style="display:none">' +
          (s.attempts ? '<div class="cm-card" style="padding:18px;text-align:center"><div class="result-badge ' + (s.pass ? 'pass' : 'fail') + '" style="font-size:14px;padding:10px 18px">' + (s.pass ? 'PASS ✓' : 'FAIL ✕') + '</div>' +
            '<div style="font-family:var(--font-head);font-size:38px;font-weight:700;margin:12px 0 2px">' + s.marks + '<span style="font-size:16px;color:var(--text-muted)">/100</span></div>' +
            '<div class="tiny text-muted-2">' + CM.esc(CM.get.course(s.courseId).name) + ' · published ' + CM.fmtDate(s.examDate) + '</div></div>' +
            '<div class="info-note ' + (s.pass ? 'green' : 'amber') + ' mt-3"><span class="ic">' + (s.pass ? '<i class="fas fa-certificate"></i>' : '<i class="fas fa-rotate"></i>') + '</span><span>' + (s.pass ? 'Eligible for certificate issuance.' : 'Eligible for re-exam registration at ₹100 per attempt.') + '</span></div>'
            : '<div class="empty-state"><div class="ic"><i class="fas fa-chart-simple"></i></div>No results published.</div>') +
        '</div>' +
        '<div data-sdtab-panel="certs" style="display:none">' +
          (certs.length ? certs.map(function (c) { return '<div class="activity-item"><span class="ai" style="background:#fff7ed;color:#c2410c"><i class="fas fa-certificate"></i></span><div><b style="font-size:12.5px">' + c.certNo + '</b><small>' + CM.fmtDate(c.issueDate || c.date) + '</small></div>' + CM.badge(c.status) + '</div>'; }).join('') : '<div class="tiny text-muted-2">No certificates yet.</div>') +
        '</div>' +
      '</div>' +
      '<div class="cm-drawer-foot"><button class="btn btn-light btn-sm" data-drawer-close>Close</button><button class="btn btn-outline btn-sm" type="button" data-edit-student="' + s.id + '">Edit</button><button class="btn btn-primary btn-sm" type="button">Download profile</button></div>';
    document.body.appendChild(back); document.body.appendChild(drawer);
    requestAnimationFrame(function () { back.classList.add('open'); drawer.classList.add('open'); });
    document.body.classList.add('cm-modal-open');
    function close() {
      back.classList.remove('open'); drawer.classList.remove('open'); document.body.classList.remove('cm-modal-open');
      setTimeout(function () { back.remove(); drawer.remove(); }, 300);
    }
    back.addEventListener('click', close);
    drawer.querySelectorAll('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', close); });
    drawer.querySelectorAll('[data-sdtab]').forEach(function (t) {
      t.addEventListener('click', function () {
        drawer.querySelectorAll('[data-sdtab]').forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        drawer.querySelectorAll('[data-sdtab-panel]').forEach(function (p) { p.style.display = p.getAttribute('data-sdtab-panel') === t.getAttribute('data-sdtab') ? '' : 'none'; });
      });
    });
    drawer.querySelectorAll('[data-receipt-stu]').forEach(function (b) {
      b.addEventListener('click', function () { openReceiptModal(b.getAttribute('data-receipt-stu'), function () { close(); openStudentDrawer(id); }); });
    });
  }

  /* ---------------- Courses ---------------- */
  function renderCourses() {
    var cats = CM.DB().categories;
    var host = document.getElementById('catCards');
    if (host) {
      host.innerHTML = cats.map(function (c) {
        var n = CM.get.courses().filter(function (x) { return x.cat === c.name; }).length;
        return '<div class="col-6 col-lg" ><div class="cm-card" style="padding:14px;display:flex;gap:10px;align-items:center"><span style="width:36px;height:36px;border-radius:10px;background:#eff6ff;color:#2563eb;display:grid;place-items:center;font-size:14px;flex:none">📂</span><div style="min-width:0"><b style="font-size:12.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + CM.esc(c.name) + '</b><div class="tiny text-muted-2">' + n + ' courses</div></div></div></div>';
      }).join('');
    }
    function rows() {
      var cat = document.getElementById('courseCatFilter').value;
      return CM.get.courses().filter(function (c) { return !cat || c.cat === cat; }).map(function (c) {
        return { id: c.id, name: c.name, code: c.code, cat: c.cat, duration: c.duration, fee: c.fee, enrolled: c.enrolled, status: 'Active' };
      });
    }
    tables.crs = CM.CMTable(document.getElementById('coursesTable'), {
      columns: [
        { key: 'name', label: 'Course', render: function (r) { return '<div class="cell-flex"><img src="../' + CM.get.course(r.id).cover + '" alt="" style="width:44px;height:32px;object-fit:cover;border-radius:6px">' + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.code + '</div></div></div>'; } },
        { key: 'cat', label: 'Category', render: function (r) { return '<span class="chip blue" style="font-size:10.5px">' + CM.esc(r.cat) + '</span>'; } },
        { key: 'duration', label: 'Duration' },
        { key: 'fee', label: 'Fee', render: function (r) { return '<b>' + CM.money(r.fee) + '</b>'; }, sort: function (a, b) { return a.fee - b.fee; } },
        { key: 'enrolled', label: 'Enrolled', render: function (r) { return r.enrolled; } },
        { key: 'status', label: 'Status', render: function () { return CM.badge('Active'); } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-course-edit="' + r.id + '" title="Edit"><i class="fas fa-pen"></i></button><button class="act-btn" data-course-view="' + r.id + '" title="View public page"><i class="fas fa-arrow-up-right-from-square"></i></button></div>'; } }
      ],
      data: rows(), pageLength: 8,
      onRow: function (id) { openCourseModal(id); }
    });
    CM.bindSearch(document.getElementById('courseSearch'), tables.crs);
    document.getElementById('courseCatFilter').addEventListener('change', function () { tables.crs.setData(rows()); });
    document.getElementById('coursesTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var ed = b.getAttribute('data-course-edit'); if (ed) return openCourseModal(ed);
      var v = b.getAttribute('data-course-view');
      if (v) window.open('../course-detail.html?id=' + v, '_blank');
    });
    var addCat = document.getElementById('addCatBtn');
    if (addCat && !addCat.dataset.wired) {
      addCat.dataset.wired = '1';
      addCat.addEventListener('click', function () {
        var m = CM.modal({
          title: 'Add category', size: 'sm',
          body: field('Category name', 'catName', { req: true, ph: 'e.g. Hospitality' }) + field('Description', 'catDesc', { type: 'textarea', rows: 2 }),
          footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="catSave">Add category</button>'
        });
        m.el.querySelector('#catSave').addEventListener('click', function () {
          var name = m.el.querySelector('#catName').value.trim();
          if (!name) { CM.toast('Category name is required.', 'error'); return; }
          CM.DB().categories.push({ id: 'cat-' + (CM.DB().categories.length + 1), name: name });
          CM.save(); m.close(); CM.toast('Category added.', 'success'); renderCourses();
        });
      });
    }
  }

  function openCourseModal(id) {
    var c = id ? CM.get.course(id) : null;
    var body =
      '<div class="form-grid">' +
        field('Course name', 'crName', { value: c ? CM.esc(c.name) : '', req: true, span: true }) +
        field('Course code', 'crCode', { value: c ? c.code : '', ph: 'e.g. WEB-101' }) +
        field('Category', 'crCat', { type: 'select', options: CM.DB().categories.map(function (x) { return '<option' + (c && c.cat === x.name ? ' selected' : '') + '>' + x.name + '</option>'; }).join('') }) +
        field('Duration', 'crDur', { value: c ? c.duration : '', ph: 'e.g. 3 months' }) +
        field('Total hours', 'crHours', { type: 'number', value: c ? c.hours : '' }) +
        field('Eligibility', 'crElig', { value: c ? CM.esc(c.eligibility) : '', ph: 'e.g. 10th Pass' }) +
        field('Course fee (₹)', 'crFee', { type: 'number', value: c ? c.fee : '' }) +
        field('Registration charge (₹)', 'crReg', { type: 'number', value: c ? c.regCharge : 50 }) +
        field('Short description', 'crDesc', { type: 'textarea', rows: 3, value: c ? CM.esc(c.desc) : '', span: true }) +
        field('Assign to centres', 'crAlc', { type: 'select', span: true, options: '<option>All active centres</option>' + CM.get.alcs().map(function (a) { return '<option>' + CM.esc(a.name) + '</option>'; }).join('') }) +
      '</div>' +
      '<div class="info-note blue mt-3"><span class="ic"><i class="fas fa-circle-info"></i></span><span>Exam and certificate eligibility rules are configured per course. Charges cascade from Settings → Charge configuration.</span></div>';
    var m = openModal(c ? 'Edit course' : 'Add course', body,
      '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="crSave">' + (c ? 'Save changes' : 'Create course') + '</button>', 'lg');
    m.el.querySelector('#crSave').addEventListener('click', function () {
      var name = m.el.querySelector('#crName').value.trim();
      var code = m.el.querySelector('#crCode').value.trim();
      if (!name || !code) { CM.toast('Course name and code are required.', 'error'); return; }
      if (c) {
        c.name = name; c.code = code; c.cat = m.el.querySelector('#crCat').value;
        c.duration = m.el.querySelector('#crDur').value; c.hours = +m.el.querySelector('#crHours').value || c.hours;
        c.eligibility = m.el.querySelector('#crElig').value; c.fee = +m.el.querySelector('#crFee').value || c.fee;
        c.regCharge = +m.el.querySelector('#crReg').value || c.regCharge;
        c.desc = m.el.querySelector('#crDesc').value;
        CM.addChangeLog('Course updated — ' + name, 'Courses');
      } else {
        var newC = {
          id: 'crs-' + String(CM.get.courses().length + 1).padStart(2, '0'), code: code, name: name,
          cat: m.el.querySelector('#crCat').value, level: 'Beginner', duration: m.el.querySelector('#crDur').value || '3 months',
          hours: +m.el.querySelector('#crHours').value || 90, eligibility: m.el.querySelector('#crElig').value || '10th Pass',
          fee: +m.el.querySelector('#crFee').value || 0, regCharge: +m.el.querySelector('#crReg').value || 50,
          cover: 'assets/img/course-basic.jpg', tagline: 'New programme', desc: m.el.querySelector('#crDesc').value,
          syllabus: [{ title: 'Module 1 · Foundations', items: ['To be added by curriculum team'] }],
          outcomes: ['Configured by admin'], seats: 30, enrolled: 0
        };
        CM.get.courses().push(newC);
        CM.addChangeLog('Course created — ' + name, 'Courses');
      }
      CM.save(); m.close(); CM.toast(c ? 'Course updated.' : 'Course created.', 'success'); renderCourses();
    });
  }

  /* ---------------- Exams & questions ---------------- */
  function renderExams() {
    var E = CM.get.exams();
    document.getElementById('examKpis').innerHTML =
      kpi(fa('fa-file-pen'), 'blue', E.length, 'Total exams', '2 scheduled', 'up', { counter: E.length }) +
      kpi(fa('fa-circle'), 'green', E.filter(function (e) { return e.status === 'Ongoing'; }).length, 'Live now', 'live', 'up', { counter: E.filter(function (e) { return e.status === 'Ongoing'; }).length }) +
      kpi(fa('fa-calendar-days'), 'amber', E.filter(function (e) { return e.status === 'Scheduled'; }).length, 'Scheduled', 'next 30 days', 'up', { counter: E.filter(function (e) { return e.status === 'Scheduled'; }).length }) +
      kpi(fa('fa-circle-check'), 'cyan', E.filter(function (e) { return e.status === 'Completed'; }).length, 'Completed', 'results published', 'up', { counter: E.filter(function (e) { return e.status === 'Completed'; }).length });
    function rows() {
      var st = document.getElementById('examStatusFilter').value;
      return E.filter(function (e) { return !st || e.status === st; }).map(function (e) {
        return { id: e.id, title: e.title, course: CM.get.course(e.courseId).name, date: e.date, status: e.status, attempts: e.attempts, duration: e.duration, passMark: e.passMark, totalMarks: e.totalMarks };
      });
    }
    tables.exam = CM.CMTable(document.getElementById('examsTable'), {
      columns: [
        { key: 'title', label: 'Exam', render: function (r) { return '<div class="cell-main">' + CM.esc(r.title) + '</div><div class="cell-sub">' + CM.esc(r.course) + '</div>'; } },
        { key: 'date', label: 'Date', render: function (r) { return CM.fmtDate(r.date); } },
        { key: 'duration', label: 'Duration', render: function (r) { return r.duration + ' min'; } },
        { key: 'passMark', label: 'Pass mark', render: function (r) { return r.passMark + '%'; } },
        { key: 'attempts', label: 'Attempts', render: function (r) { return '<b>' + r.attempts + '</b>'; } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-exam-view="' + r.id + '" title="View"><i class="fas fa-eye"></i></button><button class="act-btn success" data-exam-edit="' + r.id + '" title="Edit"><i class="fas fa-pen"></i></button></div>'; } }
      ],
      data: rows(), pageLength: 8
    });
    CM.bindSearch(document.getElementById('examSearch'), tables.exam);
    document.getElementById('examStatusFilter').addEventListener('change', function () { tables.exam.setData(rows()); });

    /* question bank */
    function qrows() {
      var crs = document.getElementById('qCourseFilter').value;
      return CM.get.questions().filter(function (q) { return !crs || q.courseId === crs; }).map(function (q) {
        return { id: q.id, text: q.text, course: CM.get.course(q.courseId).name, correct: q.options[q.correct], usedIn: q.usedIn };
      });
    }
    tables.qb = CM.CMTable(document.getElementById('questionsTable'), {
      columns: [
        { key: 'text', label: 'Question', render: function (r) { return '<div style="max-width:420px"><div class="cell-main" style="font-weight:500">' + CM.esc(r.text) + '</div><div class="cell-sub">' + r.id + ' · ' + CM.esc(r.course) + '</div></div>'; } },
        { key: 'correct', label: 'Correct answer', render: function (r) { return '<span class="badge-status badge-active">' + CM.esc(r.correct) + '</span>'; } },
        { key: 'usedIn', label: 'Used in', render: function (r) { return r.usedIn ? '<span class="chip accent">Locked · past attempt</span>' : '<span class="chip">Unused</span>'; } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-q-edit="' + r.id + '" title="Edit"><i class="fas fa-pen"></i></button><button class="act-btn danger" data-q-del="' + r.id + '" title="Delete"><i class="fas fa-trash"></i></button></div>'; } }
      ],
      data: qrows(), pageLength: 10
    });
    CM.bindSearch(document.getElementById('qSearch'), tables.qb);
    document.getElementById('qCourseFilter').addEventListener('change', function () { tables.qb.setData(qrows()); });
    document.getElementById('questionsTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var ed = b.getAttribute('data-q-edit'); if (ed) return openQuestionModal(ed);
      var del = b.getAttribute('data-q-del');
      if (del) {
        var q = CM.get.questions().find(function (x) { return x.id === del; });
        if (q && q.usedIn) { CM.toast('Question is used in a past attempt and cannot be removed.', 'error'); return; }
        CM.DB().questions = CM.get.questions().filter(function (x) { return x.id !== del; });
        CM.save(); CM.toast('Question deleted.', 'info'); renderExams();
      }
    });
    renderMonitor();
  }

  var monitorTimer = null;
  function renderMonitor() {
    var host = document.getElementById('monitorTable');
    if (!host) return;
    function build() {
      var live = CM.get.exams().filter(function (e) { return e.status !== 'Completed'; });
      var rows = [];
      live.forEach(function (e) {
        var n = Math.max(1, Math.round(e.attempts / 3)) + Math.floor(Math.random() * 4);
        for (var i = 0; i < Math.min(n, 4); i++) {
          var s = CM.get.students()[(i * 7 + CM.get.exams().indexOf(e)) % CM.get.students().length];
          rows.push({ id: e.id + '-' + s.id, exam: e.title, student: s.name, joined: (3 + Math.floor(Math.random() * 40)) + ' min ago', progress: Math.min(98, 8 + Math.floor(Math.random() * 85)), status: Math.random() > .9 ? 'Away' : 'In progress' });
        }
      });
      if (!tables.mon) {
        tables.mon = CM.CMTable(document.getElementById('monitorTable'), {
          columns: [
            { key: 'student', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.student, 28) + '<span class="cell-main">' + CM.esc(r.student) + '</span></div>'; } },
            { key: 'exam', label: 'Exam', render: function (r) { return '<span class="tiny">' + CM.esc(r.exam) + '</span>'; } },
            { key: 'joined', label: 'Started', render: function (r) { return r.joined; } },
            { key: 'progress', label: 'Progress', render: function (r) { return '<div style="min-width:110px">' + CM.progressBar(r.progress) + '<div class="tiny text-muted-2" style="margin-top:3px">' + r.progress + '%</div></div>'; } },
            { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status === 'Away' ? 'Pending' : 'Active'); } }
          ],
          data: rows, pageLength: 6
        });
      } else { tables.mon.setData(rows); }
      var mk = document.getElementById('monitorKpis');
      if (mk) mk.innerHTML = kpi(fa('fa-circle'), 'green', rows.length, 'Active attempts', 'live', 'up', { counter: rows.length }) +
        kpi(fa('fa-file-pen'), 'blue', live.length, 'Exams open', 'live', 'up', { counter: live.length }) +
        kpi(fa('fa-stopwatch'), 'amber', 42, 'Avg. minutes left', 'live', 'up', { counter: 42 });
    }
    build();
    if (!monitorTimer) monitorTimer = setInterval(function () {
      var panel = document.querySelector('[data-etab-panel="monitor"]');
      if (panel && panel.style.display !== 'none' && tables.mon) {
        tables.mon.setData(tables.mon.rows());
        CM.toast('Live monitor refreshed.', 'info');
      }
    }, 5000);
  }

  function openQuestionModal(id) {
    var q = id ? CM.get.questions().find(function (x) { return x.id === id; }) : null;
    var body = '<div class="form-grid">' +
      field('Course', 'qCourse', { type: 'select', span: true, options: CM.get.courses().map(function (c) { return '<option value="' + c.id + '"' + (q && q.courseId === c.id ? ' selected' : '') + '>' + CM.esc(c.name) + '</option>'; }).join('') }) +
      field('Question text', 'qText', { type: 'textarea', rows: 3, span: true, value: q ? CM.esc(q.text) : '', req: true }) +
      ['A', 'B', 'C', 'D'].map(function (l, i) {
        return field('Option ' + l, 'qOpt' + i, { value: q ? CM.esc(q.options[i]) : '', req: i < 2 });
      }).join('') +
      field('Correct option', 'qCorrect', { type: 'select', span: true, options: ['A', 'B', 'C', 'D'].map(function (l, i) { return '<option value="' + i + '"' + (q && q.correct === i ? ' selected' : '') + '>Option ' + l + '</option>'; }).join('') }) +
      '</div><div class="info-note amber mt-3"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>Questions used in past attempts are preserved and locked for editing.</span></div>';
    var m = openModal(q ? 'Edit question' : 'Add question', body,
      '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="qSave">' + (q ? 'Save question' : 'Add to bank') + '</button>', 'lg');
    m.el.querySelector('#qSave').addEventListener('click', function () {
      var text = m.el.querySelector('#qText').value.trim();
      var opts = [0, 1, 2, 3].map(function (i) { return m.el.querySelector('#qOpt' + i).value.trim(); });
      if (!text || !opts[0] || !opts[1]) { CM.toast('Question text and at least options A and B are required.', 'error'); return; }
      var data = {
        courseId: m.el.querySelector('#qCourse').value, text: text,
        options: opts.map(function (o, i) { return o || 'Option ' + (i + 1); }),
        correct: +m.el.querySelector('#qCorrect').value, marks: 1
      };
      if (q) { Object.assign(q, data); CM.toast('Question updated.', 'success'); }
      else {
        data.id = 'q-' + String(CM.get.questions().length + 1).padStart(3, '0');
        data.usedIn = null;
        CM.get.questions().push(data);
        CM.toast('Question added to the bank.', 'success');
      }
      CM.save(); m.close(); renderExams();
    });
  }

  function openExamModal() {
    var body =
      '<ol class="step-indicator" id="exSteps"><li class="active">Course</li><li>Exam setup</li><li>Select questions</li></ol>' +
      '<div class="step-panel active" data-exp="0">' +
        '<div class="form-grid">' +
          field('Course', 'xCourse', { type: 'select', span: true, req: true, options: CM.get.courses().map(function (c) { return '<option value="' + c.id + '">' + CM.esc(c.name) + '</option>'; }).join('') }) +
          field('Exam type', 'xType', { type: 'select', options: '<option>First attempt</option><option>Re-exam window</option>' }) +
          field('Schedule date', 'xDate', { type: 'date', value: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) }) +
        '</div>' +
        '<div class="info-note blue mt-3"><span class="ic">₹</span><span>First attempt charge ₹300 · re-exam ₹100 — deducted from the centre wallet when students are registered.</span></div>' +
      '</div>' +
      '<div class="step-panel" data-exp="1" style="display:none">' +
        '<div class="form-grid">' +
          field('Exam title', 'xTitle', { span: true, req: true, ph: 'e.g. Semester Exam — Advanced Excel' }) +
          field('Duration (minutes)', 'xDur', { type: 'number', value: 60 }) +
          field('Total marks', 'xMarks', { type: 'number', value: 10 }) +
          field('Passing criteria (%)', 'xPass', { type: 'number', value: 40 }) +
          field('Window', 'xWindow', { ph: 'e.g. 10:00 – 13:00' }) +
        '</div>' +
      '</div>' +
      '<div class="step-panel" data-exp="2" style="display:none">' +
        '<div class="tiny text-muted-2 mb-2">Select questions from the bank for <b id="xCourseLabel">—</b>. Selected: <b id="xSelCount">0</b></div>' +
        '<div id="xQTable" style="max-height:320px;overflow:auto;border:1px solid var(--border);border-radius:12px"></div>' +
      '</div>' +
      '<div class="step-nav"><button class="btn btn-light" type="button" id="xBack">← Back</button><button class="btn btn-primary" type="button" id="xNext">Continue →</button></div>';
    var m = openModal('Create exam', body, null, 'xl');
    var step = 0;
    var selected = [];
    function go(n) {
      step = n;
      m.el.querySelectorAll('[data-exp]').forEach(function (p) { p.style.display = +p.getAttribute('data-exp') === step ? '' : 'none'; });
      m.el.querySelectorAll('#exSteps li').forEach(function (li, i) {
        li.classList.toggle('active', i === step); li.classList.toggle('completed', i < step);
      });
      m.el.querySelector('#xBack').style.visibility = step === 0 ? 'hidden' : 'visible';
      m.el.querySelector('#xNext').textContent = step === 2 ? 'Create exam' : 'Continue →';
      if (step === 2) renderPick();
    }
    function renderPick() {
      var crs = m.el.querySelector('#xCourse').value;
      m.el.querySelector('#xCourseLabel').textContent = CM.get.course(crs).name;
      var qs = CM.get.questions().filter(function (q) { return q.courseId === crs; });
      m.el.querySelector('#xQTable').innerHTML = '<table class="cm-table"><thead><tr><th style="width:44px">#</th><th>Question</th><th style="width:60px">Pick</th></tr></thead><tbody>' +
        qs.map(function (q, i) {
          return '<tr><td>' + (i + 1) + '</td><td style="font-size:12.5px">' + CM.esc(q.text) + '</td><td><input type="checkbox" class="form-check-input" data-qpick="' + q.id + '"' + (selected.indexOf(q.id) > -1 ? ' checked' : '') + '></td></tr>';
        }).join('') + '</tbody></table>';
      m.el.querySelectorAll('[data-qpick]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var id = cb.getAttribute('data-qpick');
          if (cb.checked) selected.push(id); else selected = selected.filter(function (x) { return x !== id; });
          m.el.querySelector('#xSelCount').textContent = selected.length;
        });
      });
      m.el.querySelector('#xSelCount').textContent = selected.length;
    }
    m.el.querySelector('#xNext').addEventListener('click', function () {
      if (step === 0) { go(1); return; }
      if (step === 1) {
        if (!m.el.querySelector('#xTitle').value.trim()) { CM.toast('Exam title is required.', 'error'); return; }
        go(2); return;
      }
      if (!selected.length) { CM.toast('Select at least one question from the bank.', 'error'); return; }
      var exam = {
        id: 'exam-' + String(CM.get.exams().length + 1).padStart(2, '0'),
        title: m.el.querySelector('#xTitle').value.trim(),
        courseId: m.el.querySelector('#xCourse').value,
        date: m.el.querySelector('#xDate').value,
        status: 'Scheduled', attempts: 0,
        duration: +m.el.querySelector('#xDur').value || 60,
        passMark: +m.el.querySelector('#xPass').value || 40,
        totalMarks: +m.el.querySelector('#xMarks').value || selected.length,
        questions: selected.length,
        window: m.el.querySelector('#xWindow').value || '10:00 – 13:00'
      };
      CM.get.exams().unshift(exam);
      CM.addChangeLog('Exam created — ' + exam.title, 'Exams');
      CM.save(); m.close(); CM.toast('Exam created and scheduled.', 'success'); renderExams();
    });
    m.el.querySelector('#xBack').addEventListener('click', function () { go(step - 1); });
    m.el.querySelector('#xCourse').addEventListener('change', function () { selected = []; });
    go(0);
  }

  /* ---------------- Certificates ---------------- */
  function renderCerts() {
    var C = CM.get.certificates();
    document.getElementById('certKpis').innerHTML =
      kpi(fa('fa-certificate'), 'green', C.filter(function (c) { return c.status === 'Issued'; }).length, 'Issued', '8.1%', 'up', { counter: C.filter(function (c) { return c.status === 'Issued'; }).length }) +
      kpi(fa('fa-hourglass-half'), 'amber', C.filter(function (c) { return c.status === 'Pending'; }).length, 'Pending issuance', 'action needed', 'down', { counter: C.filter(function (c) { return c.status === 'Pending'; }).length }) +
      kpi(fa('fa-print'), 'blue', '3', 'Templates', '1 inactive', 'up') +
      kpi('₹', 'cyan', CM.money(CM.get.charge('CERT')), 'Charge per certificate', 'fixed', 'up');
    document.getElementById('templateCards').innerHTML = CM.get.templates().map(function (t) {
      return '<div class="col-md-4"><div class="cm-card" style="padding:16px"><div style="height:76px;border-radius:10px;background:#fdfcf8;border:2px solid ' + t.accent + ';display:grid;place-items:center;font-family:Georgia,serif;color:' + t.accent + ';font-size:11px;letter-spacing:.14em">CERTIFICATE</div>' +
        '<div class="d-flex justify-between align-center mt-2" style="margin-top:10px"><div><b style="font-size:13px">' + CM.esc(t.name) + '</b><div class="tiny text-muted-2">' + t.signatories.join(' · ') + '</div></div>' + CM.badge(t.active ? 'Active' : 'Draft') + '</div>' +
        '<div class="d-flex gap-1 mt-2" style="margin-top:10px"><button class="btn btn-light btn-xs" type="button" data-tpl-preview="' + t.id + '">Preview</button><button class="btn btn-light btn-xs" type="button" data-tpl-toggle="' + t.id + '">' + (t.active ? 'Deactivate' : 'Activate') + '</button></div></div></div>';
    }).join('');
    document.getElementById('templateCards').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var p = b.getAttribute('data-tpl-preview'); if (p) return openCertPreview(CM.get.certificates()[0], p);
      var t = b.getAttribute('data-tpl-toggle');
      if (t) { var tpl = CM.get.template(t); tpl.active = !tpl.active; CM.save(); renderCerts(); CM.toast('Template ' + (tpl.active ? 'activated' : 'deactivated') + '.', 'success'); }
    });
    function rows() {
      var st = document.getElementById('certStatusFilter').value;
      return C.filter(function (c) { return !st || c.status === st; }).map(function (c) {
        return { id: c.id, name: c.name, course: CM.get.course(c.courseId).name, alc: CM.get.alc(c.alcId).name, certNo: c.certNo, status: c.status, date: c.issueDate };
      });
    }
    tables.cert = CM.CMTable(document.getElementById('certsTable'), {
      columns: [
        { key: 'name', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 30) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.certNo + '</div></div></div>'; } },
        { key: 'course', label: 'Course', render: function (r) { return '<span class="tiny">' + CM.esc(r.course) + '</span>'; } },
        { key: 'alc', label: 'ALC', render: function (r) { return '<span style="font-size:12.5px">' + CM.esc(r.alc) + '</span>'; } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'date', label: 'Issued on', render: function (r) { return r.date ? CM.fmtDate(r.date) : '—'; } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-cert-view="' + r.id + '" title="Preview"><i class="fas fa-eye"></i></button>' +
          (r.status === 'Issued' ? '<button class="act-btn" data-cert-pdf="' + r.id + '" title="PDF"><i class="fas fa-download"></i></button>' : '<button class="act-btn success" data-cert-issue="' + r.id + '" title="Issue"><i class="fas fa-check"></i></button>') + '</div>'; } }
      ],
      data: rows(), pageLength: 10
    });
    document.getElementById('certStatusFilter').addEventListener('change', function () { tables.cert.setData(rows()); });
    document.getElementById('certsTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-cert-view'); if (v) return openCertPreview(CM.get.certificates().find(function (c) { return c.id === v; }));
      var i = b.getAttribute('data-cert-issue');
      if (i) { CM.issueCertificate(i); CM.toast('Certificate issued — online verification link generated.', 'success'); renderCerts(); return; }
      var p = b.getAttribute('data-cert-pdf');
      if (p) return openCertPreview(CM.get.certificates().find(function (c) { return c.id === p; }), null, true);
    });

    /* bulk issue modal */
    var bulk = document.getElementById('issueBulkModal');
    if (bulk) bulk.remove();
  }

  function certMarkup(cert, template) {
    var t = template || CM.get.template(cert.templateId) || CM.template('tpl-01');
    var org = CM.DB().org;
    var course = CM.get.course(cert.courseId);
    var alc = CM.get.alc(cert.alcId);
    var verifyUrl = 'https://verify.camms.in/cert/' + cert.certNo.replace(/\//g, '-');
    return '<div class="certificate-doc" id="certDoc" style="--cert-accent:' + t.accent + '">' +
      '<div class="cd-seal">CAMMS<br>SKILL COUNCIL<br><i class="fas fa-star"></i> 2014 <i class="fas fa-star"></i></div>' +
      '<div class="cd-head"><div class="cd-org">CAMMS Skill Council</div><div class="cd-sub">Certificate of Completion</div>' +
        '<div class="cd-title">Certificate</div>' +
        '<div class="cd-line">This is to certify that</div>' +
        '<div class="cd-name">' + CM.esc(cert.name) + '</div>' +
        '<div class="cd-body">has successfully completed the course <b>' + CM.esc(course.name) + '</b> (' + course.code + ') conducted at <b>' + CM.esc(alc.name) + '</b>, ' + alc.city + ', and has been assessed as <b>PASS</b> with ' + (cert.marks || 78) + '/100 marks.</div>' +
      '</div>' +
      '<div class="cd-grid">' +
        '<div class="cd-sign"><div class="ln"></div><b>' + org.signatory1.split(',')[0] + '</b>Director</div>' +
        '<div class="cd-qr"><div id="certQr"></div><small>' + cert.certNo + '</small></div>' +
        '<div class="cd-sign"><div class="ln"></div><b>' + org.signatory2.split(',')[0] + '</b>Registrar</div>' +
      '</div>' +
      '<div class="tiny" style="text-align:center;margin-top:18px;color:#78716c">Verify at ' + verifyUrl + ' · Issued ' + CM.fmtDate(cert.issueDate || new Date().toISOString().slice(0, 10)) + '</div>' +
      '</div>';
  }

  function openCertPreview(cert, templateId, autoPdf) {
    if (!cert) { CM.toast('No certificate records available.', 'warn'); return; }
    var tpl = templateId ? CM.template(templateId) : (CM.get.template(cert.templateId) || CM.template('tpl-01'));
    var m = openModal('Certificate preview', '<div id="certWrap">' + certMarkup(cert, tpl) + '</div>' +
      '<div class="cert-verify mt-2">Verification link: https://verify.camms.in/cert/' + cert.certNo.replace(/\//g, '-') + '</div>',
      '<button class="btn btn-light" data-close>Close</button><button class="btn btn-outline" id="certCopy">Copy verification link</button><button class="btn btn-primary" id="certPdf"><i class="fas fa-download"></i> Download PDF</button>', 'lg');
    var qrHost = m.el.querySelector('#certQr');
    if (window.QRCode) {
      new window.QRCode(qrHost, { text: 'https://verify.camms.in/cert/' + cert.certNo.replace(/\//g, '-'), width: 74, height: 74, colorDark: '#1c1917', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
    } else {
      qrHost.innerHTML = '<div style="width:74px;height:74px;border:1.5px dashed #a8a29e;display:grid;place-items:center;font-size:7px;text-align:center;color:#78716c;line-height:1.4">QR<br>needs<br>CDN</div>';
    }
    m.el.querySelector('#certCopy').addEventListener('click', function () { CM.copyText('https://verify.camms.in/cert/' + cert.certNo.replace(/\//g, '-')); });
    m.el.querySelector('#certPdf').addEventListener('click', function () { downloadCertPDF(m.el.querySelector('#certDoc'), cert); });
    if (autoPdf) setTimeout(function () { downloadCertPDF(m.el.querySelector('#certDoc'), cert); }, 400);
  }

  function downloadCertPDF(node, cert) {
    if (!node) return;
    if (!window.jspdf || !window.html2canvas) { CM.toast('PDF libraries not loaded — check your connection.', 'error'); return; }
    CM.toast('Generating PDF…', 'info');
    window.html2canvas(node, { scale: 2, backgroundColor: '#fdfcf8', useCORS: true }).then(function (canvas) {
      var jsPDF = window.jspdf.jsPDF;
      var pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      var w = 297, h = 210;
      var img = canvas.toDataURL('image/jpeg', 0.95);
      var ratio = canvas.width / canvas.height;
      var iw = w - 24, ih = iw / ratio;
      if (ih > h - 30) { ih = h - 30; iw = ih * ratio; }
      pdf.addImage(img, 'JPEG', (w - iw) / 2, (h - ih + 10) / 2, iw, ih);
      pdf.save((cert.certNo || 'CAMMS-Certificate').replace(/\//g, '-') + '.pdf');
      CM.toast('Certificate PDF downloaded.', 'success');
    }).catch(function () { CM.toast('Could not generate the PDF in this browser.', 'error'); });
  }

  /* ---------------- Wallet ---------------- */
  function renderWallet() {
    var A = CM.get.alcs();
    var T = CM.get.transactions();
    var total = A.reduce(function (t, a) { return t + a.wallet; }, 0);
    var recharged = A.reduce(function (t, a) { return t + (a.totalRecharged || 0); }, 0);
    var deducted = A.reduce(function (t, a) { return t + (a.totalDeducted || 0); }, 0);
    document.getElementById('walletKpis').innerHTML =
      kpi(fa('fa-wallet'), 'green', CM.money(total), 'Total wallet float', '2.1%', 'down', { mini: A.filter(function (a) { return a.wallet < 500; }).length + ' centres below ₹500' }) +
      kpi(fa('fa-arrow-down'), 'blue', CM.money(recharged), 'Total recharged', '6.4%', 'up', { mini: 'lifetime across centres' }) +
      kpi(fa('fa-arrow-up'), 'amber', CM.money(deducted), 'Total deducted', '4.8%', 'up', { mini: 'registrations, exams, certificates' }) +
      kpi(fa('fa-receipt'), 'cyan', T.length, 'Transactions logged', 'all time', 'up', { counter: T.length });
    tables.wallet = CM.CMTable(document.getElementById('walletTable'), {
      columns: [
        { key: 'name', label: 'Centre', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 28) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.code + '</div></div></div>'; } },
        { key: 'wallet', label: 'Balance', render: function (r) { var low = r.wallet < 500; return '<b style="color:' + (low ? '#dc2626' : '#15803d') + '">' + CM.money(r.wallet) + '</b>' + (low ? ' <span class="badge-status badge-suspended" style="margin-left:4px">Low</span>' : ''); }, sort: function (a, b) { return a.wallet - b.wallet; } },
        { key: 'lastRecharge', label: 'Last recharge', render: function (r) { return r.lastRecharge ? CM.fmtDate(r.lastRecharge) : '—'; } },
        { key: 'totalDeducted', label: 'Deducted', render: function (r) { return CM.money(r.totalDeducted); } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-wallet-adj="' + r.id + '" title="Adjust"><i class="fas fa-scale-balanced"></i></button><button class="act-btn success" data-wallet-view="' + r.id + '" title="View"><i class="fas fa-eye"></i></button></div>'; } }
      ],
      data: A.map(function (a) { return { id: a.id, name: a.name, code: a.code, wallet: a.wallet, lastRecharge: a.lastRecharge, totalDeducted: a.totalDeducted }; }),
      pageLength: 8
    });
    CM.bindSearch(document.getElementById('walletSearch'), tables.wallet);
    document.getElementById('walletTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-wallet-adj'); if (a) return openAdjustModal(a);
      var v = b.getAttribute('data-wallet-view'); if (v) return openALCDrawer(v);
    });
    tables.txn = CM.CMTable(document.getElementById('txnTable'), {
      columns: [
        { key: 'id', label: 'Reference', render: function (r) { return '<span class="mono tiny">' + r.id + '</span>'; } },
        { key: 'alc', label: 'Centre', render: function (r) { return '<span style="font-size:12.5px">' + CM.esc(CM.get.alc(r.alcId).name) + '</span>'; } },
        { key: 'purpose', label: 'Purpose', render: function (r) { return '<span class="tiny">' + CM.esc(r.purpose) + '</span>'; } },
        { key: 'type', label: 'Type', render: function (r) { return '<span class="badge-status ' + (r.type === 'Credit' ? 'badge-active' : 'badge-expired') + '">' + r.type + '</span>'; } },
        { key: 'amount', label: 'Amount', render: function (r) { return '<b style="color:' + (r.type === 'Credit' ? '#16a34a' : '#dc2626') + '">' + (r.type === 'Credit' ? '+' : '−') + CM.money(r.amount) + '</b>'; }, sort: function (a, b) { return a.amount - b.amount; } },
        { key: 'balance', label: 'Balance', render: function (r) { return CM.money(r.balance); } },
        { key: 'date', label: 'Date', render: function (r) { return CM.fmtDate(r.date); } }
      ],
      data: T.slice(0, 60).map(function (t) { return Object.assign({}, t, { alc: CM.get.alc(t.alcId).name }); }),
      pageLength: 8
    });
    var recharges = [28000, 32000, 26500, 41000, 38200, 46500];
    var deductions = [18200, 21400, 19800, 25600, 24100, 28900];
    var months = CM.DB().months;
    var totalRecharge6M = recharges.reduce(function (a, b) { return a + b; }, 0);
    var totalDeduction6M = deductions.reduce(function (a, b) { return a + b; }, 0);
    var netSurplus6M = totalRecharge6M - totalDeduction6M;

    var wfInflowEl = document.getElementById('wfTotalInflow');
    if (wfInflowEl) wfInflowEl.textContent = CM.money(totalRecharge6M);
    var wfOutflowEl = document.getElementById('wfTotalOutflow');
    if (wfOutflowEl) wfOutflowEl.textContent = CM.money(totalDeduction6M);
    var wfNetEl = document.getElementById('wfNetGrowth');
    if (wfNetEl) wfNetEl.textContent = '+' + CM.money(netSurplus6M);

    var rowsContainer = document.getElementById('walletFlowMiniRows');
    if (rowsContainer) {
      var rowsHtml = '';
      for (var mi = months.length - 1; mi >= 0; mi--) {
        var mName = months[mi];
        var rVal = recharges[mi];
        var dVal = deductions[mi];
        var netVal = rVal - dVal;
        rowsHtml += '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 12px;border-bottom:1px solid #f1f5f9' + (mi === 0 ? ';border-bottom:none' : '') + '">' +
          '<span style="font-weight:600;color:#334155">' + mName + ' 2026</span>' +
          '<div style="display:flex;gap:20px;font-variant-numeric:tabular-nums">' +
            '<span style="width:68px;text-align:right;color:#16a34a;font-weight:500">' + CM.money(rVal) + '</span>' +
            '<span style="width:68px;text-align:right;color:#ea580c;font-weight:500">' + CM.money(dVal) + '</span>' +
            '<span style="width:68px;text-align:right;color:#0f766e;font-weight:700">+' + CM.money(netVal) + '</span>' +
          '</div>' +
        '</div>';
      }
      rowsContainer.innerHTML = rowsHtml;
    }

    CM.chart('chartWallet', {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          { label: 'Recharges', data: recharges, backgroundColor: '#22c55e', borderRadius: 4, maxBarThickness: 18 },
          { label: 'Deductions', data: deductions, backgroundColor: '#f97316', borderRadius: 4, maxBarThickness: 18 }
        ]
      }
    });
    var adj = document.getElementById('adjustModal');
    if (adj) adj.remove();
  }

  function openAdjustModal(alcId) {
    var body = '<div class="info-note amber"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>Manual adjustments require a written reason. The reason, amount and admin identity are stored in the audit log.</span></div>' +
      '<div class="form-grid mt-3">' +
        field('Centre', 'adjAlc', { type: 'select', span: true, options: CM.get.alcs().map(function (a) { return '<option value="' + a.id + '"' + (a.id === alcId ? ' selected' : '') + '>' + CM.esc(a.name) + ' — ' + CM.money(a.wallet) + '</option>'; }).join('') }) +
        field('Adjustment type', 'adjType', { type: 'select', options: '<option>Credit</option><option>Debit</option>' }) +
        field('Amount (₹)', 'adjAmt', { type: 'number', ph: 'e.g. 1000' }) +
        field('Reason (mandatory)', 'adjReason', { type: 'textarea', rows: 3, span: true, req: true, ph: 'Describe why this adjustment is needed…' }) +
      '</div>';
    var m = openModal('Manual wallet adjustment', body,
      '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="adjSave">Apply adjustment</button>', 'lg');
    m.el.querySelector('#adjSave').addEventListener('click', function () {
      var id = m.el.querySelector('#adjAlc').value, type = m.el.querySelector('#adjType').value;
      var amt = +m.el.querySelector('#adjAmt').value, reason = m.el.querySelector('#adjReason').value.trim();
      if (!amt || amt <= 0) { CM.toast('Enter a valid amount.', 'error'); return; }
      if (!reason || reason.length < 10) { CM.toast('A reason of at least 10 characters is mandatory.', 'error'); return; }
      var r = CM.walletMove(id, amt, type, 'Manual adjustment — ' + reason);
      if (!r.ok) { CM.toast(r.msg, 'error'); return; }
      CM.addChangeLog('Wallet ' + type.toLowerCase() + ' ' + CM.money(amt) + ' — ' + CM.get.alc(id).name + ' (' + reason + ')', 'Wallet');
      m.close(); CM.toast('Adjustment applied. New balance ' + CM.money(r.balance) + '.', 'success'); renderWallet();
    });
  }

  /* ---------------- Subscriptions ---------------- */
  function renderSubs() {
    document.getElementById('planCards').innerHTML = CM.get.plans().map(function (p) {
      var subs = CM.get.subscriptions().filter(function (s) { return s.planId === p.id; }).length;
      return '<div class="col-md-6 col-xl"><div class="plan-card' + (p.popular ? ' popular' : '') + '">' + (p.popular ? '<span class="pop-tag">Popular</span>' : '') +
        '<div class="p-name">' + p.name + '</div><div class="p-price">' + CM.money(p.price) + ' <small>/ ' + p.months + ' mo</small></div>' +
        '<div class="tiny text-muted-2">Registration charge ' + CM.money(p.regCharge) + ' / student</div>' +
        '<ul>' + p.benefits.slice(0, 4).map(function (b) { return '<li>' + CM.esc(b) + '</li>'; }).join('') + '</ul>' +
        '<div class="d-flex justify-between align-center"><span class="tiny text-muted-2">' + subs + ' centres</span><button class="btn btn-light btn-sm" type="button" data-plan-edit="' + p.id + '">Edit</button></div></div></div>';
    }).join('');
    document.getElementById('planCards').addEventListener('click', function (e) {
      var b = e.target.closest('[data-plan-edit]'); if (!b) return;
      var p = CM.get.plan(b.getAttribute('data-plan-edit'));
      var m = openModal('Edit plan — ' + p.name,
        '<div class="form-grid">' + field('Plan name', 'plName', { value: p.name }) + field('Price (₹)', 'plPrice', { type: 'number', value: p.price }) +
        field('Validity (months)', 'plMonths', { type: 'number', value: p.months }) + field('Registration charge (₹)', 'plReg', { type: 'number', value: p.regCharge }) +
        field('Benefits (one per line)', 'plBen', { type: 'textarea', rows: 5, span: true, value: CM.esc(p.benefits.join('\n')) }) + '</div>',
        '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="plSave">Save plan</button>', 'lg');
      m.el.querySelector('#plSave').addEventListener('click', function () {
        p.name = m.el.querySelector('#plName').value; p.price = +m.el.querySelector('#plPrice').value;
        p.months = +m.el.querySelector('#plMonths').value; p.regCharge = +m.el.querySelector('#plReg').value;
        p.benefits = m.el.querySelector('#plBen').value.split('\n').filter(Boolean);
        CM.addChangeLog('Subscription plan updated — ' + p.name, 'Subscriptions');
        CM.save(); m.close(); CM.toast('Plan updated.', 'success'); renderSubs();
      });
    });
    function rows() {
      var st = document.getElementById('subStatusFilter').value;
      return CM.get.subscriptions().map(function (s) {
        var a = CM.get.alc(s.alcId);
        var exp = CM.daysLeft(a.expiry);
        return { id: s.id, alcId: s.alcId, centre: a.name, plan: s.plan, start: s.start, expiry: a.expiry, status: exp < 0 ? 'Expired' : 'Active', price: s.price, days: exp };
      }).filter(function (r) { return !st || r.status === st; });
    }
    tables.subs = CM.CMTable(document.getElementById('subsTable'), {
      columns: [
        { key: 'centre', label: 'Centre', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.centre, 28) + '<span class="cell-main">' + CM.esc(r.centre) + '</span></div>'; } },
        { key: 'plan', label: 'Plan' },
        { key: 'start', label: 'Start', render: function (r) { return CM.fmtDate(r.start); } },
        { key: 'expiry', label: 'Expiry', render: function (r) { return CM.fmtDate(r.expiry); } },
        { key: 'days', label: 'Days left', render: function (r) { return r.days < 0 ? '<span style="color:#dc2626">' + r.days + '</span>' : r.days <= 30 ? '<span style="color:#d97706">' + r.days + '</span>' : r.days; }, sort: function (a, b) { return a.days - b.days; } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<button class="btn btn-xs btn-light" data-renew="' + r.alcId + '">Renew</button>'; } }
      ],
      data: rows(), pageLength: 8
    });
    document.getElementById('subStatusFilter').addEventListener('change', function () { tables.subs.setData(rows()); });
    document.getElementById('subsTable').addEventListener('click', function (e) {
      var b = e.target.closest('[data-renew]'); if (!b) return;
      openRenewModal(b.getAttribute('data-renew'));
    });
  }

  function openRenewModal(alcId) {
    var a = CM.get.alc(alcId);
    var m = openModal('Renew subscription — ' + CM.esc(a.name),
      '<div class="info-note blue"><span class="ic"><i class="fas fa-circle-info"></i></span><span>Current plan <b>' + a.plan + '</b> expires ' + CM.fmtDate(a.expiry) + '. Renewal extends access from today.</span></div>' +
      '<div class="mt-3 d-grid gap-2" id="renewPlans">' + CM.get.plans().map(function (p) {
        return '<label class="choice-card"><input type="radio" name="renewPlan" value="' + p.id + '"' + (p.name === a.plan ? ' checked' : '') + '><span style="flex:1"><b>' + p.name + ' — ' + CM.money(p.price) + '</b><span class="sub">' + p.months + ' months · registration charge ' + CM.money(p.regCharge) + '</span></span></label>';
      }).join('') + '</div>',
      '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="renewSave">Confirm renewal</button>', 'lg');
    m.el.querySelector('#renewSave').addEventListener('click', function () {
      var sel = m.el.querySelector('input[name="renewPlan"]:checked');
      if (!sel) { CM.toast('Select a plan to renew.', 'error'); return; }
      CM.renewSubscription(alcId, sel.value);
      m.close(); CM.toast('Subscription renewed — centre restored to active.', 'success'); renderSubs(); renderALC && renderALC();
    });
  }

  /* ---------------- Reports ---------------- */
  var repTab = 'reg';
  function renderReports() {
    function buildRows() {
      var alc = document.getElementById('repAlc').value, crs = document.getElementById('repCourse').value;
      var from = document.getElementById('repFrom').value, to = document.getElementById('repTo').value, typ = document.getElementById('repType').value;
      var S = CM.get.students().filter(function (s) {
        return (!alc || s.alcId === alc) && (!crs || s.courseId === crs) && (!from || s.regDate >= from) && (!to || s.regDate <= to);
      });
      if (repTab === 'reg') {
        return {
          title: 'Registration report', columns: [
            { key: 'regNo', label: 'Reg No' }, { key: 'name', label: 'Student' },
            { key: 'alc', value: function (r) { return CM.get.alc(r.alcId).name; }, label: 'ALC' },
            { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
            { key: 'status', label: 'Status' }, { key: 'regDate', label: 'Registered' }
          ],
          data: S.map(function (s) { return Object.assign({}, s, { alc: CM.get.alc(s.alcId).name, course: CM.get.course(s.courseId).name }); })
        };
      }
      if (repTab === 'exam') {
        var regs = CM.get.examRegistrations().filter(function (r) {
          var st = CM.get.student(r.studentId);
          return (!alc || r.alcId === alc) && (!crs || st.courseId === crs) && (!from || r.date >= from) && (!to || r.date <= to);
        });
        return {
          title: 'Exam report', columns: [
            { key: 'exam', label: 'Exam' }, { key: 'student', label: 'Student' },
            { key: 'status', label: 'Status' }, { key: 'marks', label: 'Marks' }, { key: 'date', label: 'Date' }
          ],
          data: regs.map(function (r) { return { id: r.id, exam: CM.get.exam(r.examId).title, student: CM.get.student(r.studentId).name, status: r.status, marks: r.marks == null ? '—' : r.marks, date: r.date }; })
        };
      }
      if (repTab === 'cert') {
        var certs = CM.get.certificates().filter(function (c) {
          return (!alc || c.alcId === alc) && (!crs || c.courseId === crs);
        });
        return {
          title: 'Certificate report', columns: [
            { key: 'certNo', label: 'Certificate No' }, { key: 'name', label: 'Student' },
            { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
            { key: 'status', label: 'Status' }, { key: 'issueDate', label: 'Issued' }
          ],
          data: certs.map(function (c) { return Object.assign({}, c, { course: CM.get.course(c.courseId).name }); })
        };
      }
      var txns = CM.get.transactions().filter(function (t) {
        return (!alc || t.alcId === alc) && (!from || t.date >= from) && (!to || t.date <= to) && (!typ || t.type === typ);
      });
      return {
        title: 'Financial report', columns: [
          { key: 'id', label: 'Reference' }, { key: 'alc', value: function (r) { return CM.get.alc(r.alcId).name; }, label: 'ALC' },
          { key: 'type', label: 'Type' }, { key: 'amount', label: 'Amount (₹)' }, { key: 'balance', label: 'Balance' }, { key: 'date', label: 'Date' }
        ],
        data: txns.map(function (t) { return Object.assign({}, t, { alc: CM.get.alc(t.alcId).name }); })
      };
    }
    function refresh() {
      var rep = buildRows();
      document.getElementById('repChartTitle').textContent = rep.title;
      document.getElementById('repCountChip').textContent = rep.data.length + ' rows';
      tables.rep = CM.CMTable(document.getElementById('reportTable'), {
        columns: rep.columns.map(function (c) {
          return { key: c.key, label: c.label, render: function (r) { var v = c.value ? c.value(r) : r[c.key]; return v == null || v === '' ? '—' : (c.key === 'status' ? CM.badge(v) : CM.esc(v)); } };
        }),
        data: rep.data, pageLength: 8
      });
      window.__repData = rep;
      var labels = CM.DB().months;
      var series = repTab === 'fin' ? [12000, 15400, 13800, 18200, 17400, 21100] : repTab === 'exam' ? [62, 68, 65, 74, 71, 79] : repTab === 'cert' ? [24, 31, 28, 38, 35, 42] : CM.DB().monthlyRegistrations;
      var seriesSum = series.reduce(function (a, b) { return a + b; }, 0);
      var seriesAvg = Math.round(seriesSum / series.length);
      var maxVal = Math.max.apply(null, series);
      var maxIdx = series.indexOf(maxVal);
      var maxMonth = labels[maxIdx] || 'Nov';

      var totalText = rep.data.length + ' records';
      var trendText = repTab === 'fin' ? CM.money(seriesSum) : seriesSum.toLocaleString();
      var avgText = repTab === 'fin' ? CM.money(seriesAvg) + ' / mo' : seriesAvg.toLocaleString() + ' / mo';
      var peakText = maxMonth + ' (' + (repTab === 'fin' ? CM.money(maxVal) : maxVal) + ')';

      var statTotalEl = document.getElementById('repStatTotal');
      if (statTotalEl) statTotalEl.textContent = totalText;
      var statTrendEl = document.getElementById('repStatTrend');
      if (statTrendEl) statTrendEl.textContent = trendText;
      var statAvgEl = document.getElementById('repStatAvg');
      if (statAvgEl) statAvgEl.textContent = avgText;
      var statPeakEl = document.getElementById('repStatPeak');
      if (statPeakEl) statPeakEl.textContent = peakText;

      CM.chart('chartReport', {
        type: 'line',
        data: { labels: labels, datasets: [{ label: rep.title, data: series, borderColor: repTab === 'fin' ? '#f97316' : '#2563eb', backgroundColor: repTab === 'fin' ? 'rgba(249,115,22,.12)' : 'rgba(37,99,235,.12)', fill: true, tension: .35, pointRadius: 3 }] },
        options: { plugins: { legend: { display: false } } }
      });
    }
    tables.repBuilt = true;
    refresh();
    document.getElementById('reportTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rtab]'); if (!b) return;
      document.getElementById('reportTabs').querySelectorAll('.cms-tab').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); repTab = b.getAttribute('data-rtab'); refresh();
    });
    ['repApply', 'repReset'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function () {
        if (id === 'repReset') {
          document.getElementById('repAlc').value = ''; document.getElementById('repCourse').value = '';
          document.getElementById('repType').value = '';
        }
        refresh(); CM.toast('Report refreshed.', 'success');
      });
    });
    var printBtn = document.getElementById('repPrint');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  }

  /* ---------------- CMS ---------------- */
  function renderCMS() {
    /* banners */
    var host = document.getElementById('bannerList');
    if (host && !host.dataset.built) {
      host.dataset.built = '1';
      host.innerHTML = CM.get.banners().map(function (b, i) {
        return '<div class="col-md-4"><div class="banner-item" draggable="true" data-banner="' + b.id + '">' +
          '<div class="bi-img"><img src="../' + b.image + '" alt=""><span style="position:absolute;top:8px;left:8px" class="badge-status ' + (b.active ? 'badge-active' : 'badge-muted') + '">' + (b.active ? 'Active' : 'Inactive') + '</span></div>' +
          '<div class="bi-body"><h5>' + CM.esc(b.title) + '</h5><p>' + CM.esc(b.subtitle) + '</p>' +
          '<div class="d-flex justify-between align-center mt-2" style="margin-top:8px"><label class="switch"><input type="checkbox" data-ban-toggle="' + b.id + '"' + (b.active ? ' checked' : '') + '><span class="sl"></span></label><span class="tiny text-muted-2">#' + (i + 1) + ' · drag to reorder</span></div></div></div></div>';
      }).join('');
      var dragged = null;
      host.querySelectorAll('[draggable]').forEach(function (el) {
        el.addEventListener('dragstart', function () { dragged = el; el.classList.add('dragging'); });
        el.addEventListener('dragend', function () { el.classList.remove('dragging'); host.querySelectorAll('.drag-over').forEach(function (x) { x.classList.remove('drag-over'); }); });
        el.addEventListener('dragover', function (e) { e.preventDefault(); el.classList.add('drag-over'); });
        el.addEventListener('dragleave', function () { el.classList.remove('drag-over'); });
        el.addEventListener('drop', function (e) {
          e.preventDefault();
          if (dragged && dragged !== el) {
            var list = CM.get.banners();
            var from = list.findIndex(function (b) { return b.id === dragged.getAttribute('data-banner'); });
            var to = list.findIndex(function (b) { return b.id === el.getAttribute('data-banner'); });
            var item = list.splice(from, 1)[0];
            list.splice(to, 0, item);
            CM.save();
            host.dataset.built = '';
            renderCMS();
            CM.toast('Banner order updated.', 'success');
          }
        });
      });
      host.addEventListener('change', function (e) {
        var t = e.target.closest('[data-ban-toggle]'); if (!t) return;
        var b = CM.get.banners().find(function (x) { return x.id === t.getAttribute('data-ban-toggle'); });
        if (b) { b.active = t.checked; CM.save(); CM.toast('Banner ' + (b.active ? 'activated' : 'deactivated') + '.', 'success'); host.dataset.built = ''; renderCMS(); }
      });
    }
    /* blogs */
    var bt = document.getElementById('blogAdminTable');
    if (bt && !tables.blog) {
      tables.blog = CM.CMTable(bt, {
        columns: [
          { key: 'title', label: 'Article', render: function (r) { return '<div class="cell-main" style="max-width:260px;white-space:normal">' + CM.esc(r.title) + '</div><div class="cell-sub">' + r.tag + ' · ' + CM.fmtDate(r.date) + '</div>'; } },
          { key: 'published', label: 'Status', render: function (r) { return CM.badge(r.published ? 'Published' : 'Draft'); } },
          { key: 'act', label: '', sort: false, render: function (r) { return '<button class="btn btn-xs btn-light" data-blog-edit="' + r.id + '">Edit</button>'; } }
        ],
        data: CM.get.blogs().map(function (b) { return { id: b.id, title: b.title, tag: b.tag, date: b.date, published: b.published }; }), pageLength: 6
      });
      bt.addEventListener('click', function (e) {
        var b = e.target.closest('[data-blog-edit]'); if (!b) return;
        var post = CM.get.blog(b.getAttribute('data-blog-edit'));
        document.getElementById('blTitle').value = post.title;
        document.getElementById('blTag').value = post.tag;
        document.getElementById('blExcerpt').value = post.excerpt;
        document.getElementById('blogEditorTitle').textContent = 'Editing: ' + post.title;
        document.getElementById('blogEditorTitle').dataset.id = post.id;
        if (quill) quill.clipboard.dangerouslyPasteHTML(post.body);
        else document.getElementById('blEditor').innerHTML = post.body;
      });
    }
    var ed = document.getElementById('blEditor');
    if (ed && !ed.dataset.built) {
      ed.dataset.built = '1';
      if (window.Quill) {
        quill = new window.Quill('#blEditor', { theme: 'snow', placeholder: 'Write the article…', modules: { toolbar: [['bold', 'italic', 'underline'], [{ header: [3, 4, false] }], [{ list: 'ordered' }, { list: 'bullet' }], ['blockquote', 'link'], ['clean']] } });
      } else {
        ed.innerHTML = '<textarea class="form-control" rows="8" placeholder="Write the article (HTML allowed)…"></textarea>';
      }
    }
    var newBtn = document.getElementById('newBlogBtn');
    if (newBtn && !newBtn.dataset.wired) {
      newBtn.dataset.wired = '1';
      newBtn.addEventListener('click', function () {
        document.getElementById('blTitle').value = ''; document.getElementById('blExcerpt').value = '';
        document.getElementById('blogEditorTitle').textContent = 'New article';
        delete document.getElementById('blogEditorTitle').dataset.id;
        if (quill) quill.setText('');
      });
    }
    function saveBlog(publish) {
      var title = document.getElementById('blTitle').value.trim();
      if (!title) { CM.toast('Article title is required.', 'error'); return; }
      var id = document.getElementById('blogEditorTitle').dataset.id;
      var bodyHtml = quill ? quill.root.innerHTML : (document.querySelector('#blEditor textarea') || {}).value || '';
      if (id) {
        var b = CM.get.blog(id);
        b.title = title; b.tag = document.getElementById('blTag').value;
        b.excerpt = document.getElementById('blExcerpt').value; b.body = bodyHtml; b.published = publish;
      } else {
        CM.DB().blogs.unshift({
          id: 'blog-' + String(CM.get.blogs().length + 1).padStart(2, '0'), title: title,
          tag: document.getElementById('blTag').value, date: new Date().toISOString().slice(0, 10),
          author: 'Admin Desk', cover: 'assets/img/blog-flow.jpg', read: 4,
          excerpt: document.getElementById('blExcerpt').value, body: bodyHtml, published: publish
        });
      }
      CM.addChangeLog((publish ? 'Blog published — ' : 'Blog drafted — ') + title, 'CMS');
      CM.save();
      tables.blog.setData(CM.get.blogs().map(function (x) { return { id: x.id, title: x.title, tag: x.tag, date: x.date, published: x.published }; }));
      CM.toast(publish ? 'Article published to the website.' : 'Draft saved.', 'success');
    }
    var bs = document.getElementById('blSave'), bp = document.getElementById('blPublish');
    if (bs && !bs.dataset.wired) { bs.dataset.wired = '1'; bs.addEventListener('click', function () { saveBlog(false); }); }
    if (bp && !bp.dataset.wired) { bp.dataset.wired = '1'; bp.addEventListener('click', function () { saveBlog(true); }); }

    /* gallery */
    var gg = document.getElementById('galGrid');
    if (gg && !gg.dataset.built) {
      gg.dataset.built = '1';
      gg.innerHTML = CM.get.gallery().map(function (g) {
        return '<div class="gallery-thumb"><img src="../' + g.src + '" alt="' + CM.esc(g.title) + '"><button class="del" type="button" data-gal-del="' + g.id + '" aria-label="Delete">×</button></div>';
      }).join('');
      gg.addEventListener('click', function (e) {
        var d = e.target.closest('[data-gal-del]'); if (!d) return;
        CM.DB().gallery = CM.get.gallery().filter(function (g) { return g.id !== d.getAttribute('data-gal-del'); });
        CM.save(); gg.dataset.built = ''; renderCMS(); CM.toast('Image removed from gallery.', 'info');
      });
      var drop = document.getElementById('galDrop'), input = document.getElementById('galInput');
      drop.addEventListener('click', function () { input.click(); });
      drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('drag'); });
      drop.addEventListener('dragleave', function () { drop.classList.remove('drag'); });
      drop.addEventListener('drop', function (e) {
        e.preventDefault(); drop.classList.remove('drag');
        handleFiles(e.dataTransfer.files);
      });
      input.addEventListener('change', function () { handleFiles(input.files); input.value = ''; });
      function handleFiles(files) {
        Array.prototype.slice.call(files).forEach(function (f) {
          if (!/^image\//.test(f.type)) { CM.toast(f.name + ' is not an image.', 'error'); return; }
          if (f.size > 5 * 1024 * 1024) { CM.toast(f.name + ' is larger than 5 MB.', 'error'); return; }
          var r = new FileReader();
          r.onload = function () {
            CM.DB().gallery.unshift({
              id: 'gal-' + (CM.get.gallery().length + 1), src: r.result, title: f.name.replace(/\.[^.]+$/, ''),
              type: 'Images', date: new Date().toISOString().slice(0, 10)
            });
            CM.save(); gg.dataset.built = ''; renderCMS();
            CM.toast('Uploaded ' + f.name, 'success');
          };
          r.readAsDataURL(f);
        });
      }
    }

    /* testimonials */
    var ta = document.getElementById('testiAdmin');
    if (ta && !ta.dataset.built) {
      ta.dataset.built = '1';
      ta.innerHTML = CM.get.testimonials().map(function (t, i) {
        return '<div class="col-md-6 col-xl-4"><div class="cm-card" style="padding:18px;height:100%"><div class="d-flex align-center gap-2 mb-2">' + CM.avatar(t.name, 34) + '<div><b style="font-size:13px">' + CM.esc(t.name) + '</b><div class="tiny text-muted-2">' + CM.esc(t.role) + '</div></div><span style="margin-left:auto;color:#f59e0b;font-size:11px">' + CM.stars(t.rating) + '</span></div>' +
          '<p style="font-size:12.5px;line-height:1.6;margin-bottom:10px">“' + CM.esc(t.quote) + '”</p>' +
          '<div class="d-flex justify-between align-center"><span class="badge-status badge-active">Published</span><button class="btn btn-xs btn-light" type="button" data-testi-del="' + i + '">Remove</button></div></div></div>';
      }).join('');
      ta.addEventListener('click', function (e) {
        var d = e.target.closest('[data-testi-del]'); if (!d) return;
        CM.DB().testimonials.splice(+d.getAttribute('data-testi-del'), 1);
        CM.save(); ta.dataset.built = ''; renderCMS(); CM.toast('Testimonial removed.', 'info');
      });
    }

    /* enquiries */
    var eq = document.getElementById('enquiryTable');
    if (eq && !tables.enq) {
      tables.enq = CM.CMTable(eq, {
        columns: [
          { key: 'name', label: 'From', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 28) + '<div><div class="cell-main">' + CM.esc(r.name) + (r.read ? '' : ' <span class="badge-status badge-expired" style="font-size:9px">New</span>') + '</div><div class="cell-sub">' + CM.esc(r.email) + '</div></div></div>'; } },
          { key: 'subject', label: 'Subject', render: function (r) { return '<span class="tiny">' + CM.esc(r.subject) + '</span>'; } },
          { key: 'message', label: 'Message', render: function (r) { return '<span class="tiny" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:280px">' + CM.esc(r.message) + '</span>'; } },
          { key: 'date', label: 'Received', render: function (r) { return CM.fmtDate(r.date); } },
          { key: 'act', label: 'Actions', sort: false, render: function (r) { return '<div class="act-group"><button class="act-btn" data-enq-view="' + r.id + '" title="Read"><i class="fas fa-eye"></i></button><button class="act-btn success" data-enq-read="' + r.id + '" title="Toggle read"><i class="fas fa-check"></i></button></div>'; } }
        ],
        data: CM.get.enquiries().map(function (e) { return Object.assign({}, e); }), pageLength: 8,
        rowClass: function (r) { return r.read ? '' : 'row-warn'; }
      });
      eq.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var v = b.getAttribute('data-enq-view');
        var id = v || b.getAttribute('data-enq-read');
        var enq = CM.get.enquiries().find(function (x) { return x.id === id; });
        if (!enq) return;
        if (v) {
          enq.read = true; CM.save();
          var m = openModal('Enquiry from ' + CM.esc(enq.name),
            '<div class="d-flex gap-2 align-center mb-3" style="padding-bottom:14px;border-bottom:1px solid var(--border)">' + CM.avatar(enq.name, 42) + '<div><b>' + CM.esc(enq.name) + '</b><div class="tiny text-muted-2">' + CM.esc(enq.email) + ' · ' + CM.fmtDate(enq.date) + '</div></div><span class="chip" style="margin-left:auto">' + CM.esc(enq.subject) + '</span></div>' +
            '<p style="font-size:14px;line-height:1.7">' + CM.esc(enq.message) + '</p>',
            '<button class="btn btn-light" data-close>Close</button><button class="btn btn-primary" id="enqReply">Reply by email</button>', 'lg');
          m.el.querySelector('#enqReply').addEventListener('click', function () { m.close(); CM.toast('Reply drafted to ' + enq.email + '.', 'success'); });
        }
        enq.read = !enq.read; CM.save();
        tables.enq.setData(CM.get.enquiries());
        updateEnqBadge();
      });
    }
    function updateEnqBadge() {
      var unread = CM.get.enquiries().filter(function (e) { return !e.read; }).length;
      var b = document.getElementById('enqBadge'); if (b) b.textContent = unread;
    }
    updateEnqBadge();
    var mar = document.getElementById('markAllRead');
    if (mar && !mar.dataset.wired) {
      mar.dataset.wired = '1';
      mar.addEventListener('click', function () {
        CM.get.enquiries().forEach(function (e) { e.read = true; });
        CM.save(); if (tables.enq) tables.enq.setData(CM.get.enquiries());
        updateEnqBadge(); CM.toast('All enquiries marked read.', 'success');
      });
    }
    /* tabs */
    var tabsEl = document.getElementById('cmsTabs');
    if (tabsEl && !tabsEl.dataset.wired) {
      tabsEl.dataset.wired = '1';
      tabsEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ctab]'); if (!b) return;
        tabsEl.querySelectorAll('.cms-tab').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var key = b.getAttribute('data-ctab');
        document.querySelectorAll('[data-ctab-panel]').forEach(function (p) {
          p.style.display = p.getAttribute('data-ctab-panel') === key ? '' : 'none';
        });
      });
      var cs = document.getElementById('cmsSave');
      if (cs) cs.addEventListener('click', function () { CM.addChangeLog('CMS content saved', 'CMS'); CM.toast('All CMS changes saved and published.', 'success'); });
    }
  }

  /* ---------------- Notices ---------------- */
  function renderNotices() {
    var log = document.getElementById('noticeLog');
    if (log && !log.dataset.built) {
      log.dataset.built = '1';
      log.innerHTML = CM.get.notices().map(function (n) {
        return '<div class="tl-log-item"><b>' + CM.esc(n.text) + '</b><div class="when">' + n.tag + ' · ' + CM.fmtDate(n.date) + '</div></div>';
      }).join('');
      var pub = document.getElementById('ntPublish');
      pub.addEventListener('click', function () {
        var text = document.getElementById('ntText').value.trim();
        if (text.length < 10) { CM.toast('Notice text must be at least 10 characters.', 'error'); return; }
        CM.DB().notices.unshift({ id: 'notice-' + (CM.get.notices().length + 1), text: text, tag: document.getElementById('ntTag').value, date: new Date().toISOString().slice(0, 10) });
        CM.addChangeLog('Notice published — ' + text.slice(0, 40), 'Notifications');
        CM.save(); document.getElementById('ntText').value = '';
        log.dataset.built = ''; renderNotices();
        CM.toast('Notice published to the public ticker and dashboards.', 'success');
      });
    }
    var feed = document.getElementById('notifFeed');
    if (feed) {
      feed.innerHTML = CM.get.notifications().map(function (n) {
        return '<div class="activity-item"><span class="ai" style="background:#eff6ff;color:#2563eb">' + (n.kind === 'Wallet' ? '<i class="fas fa-wallet"></i>' : n.kind === 'Exam' ? '<i class="fas fa-file-pen"></i>' : n.kind === 'Cert' ? '<i class="fas fa-certificate"></i>' : '<i class="fas fa-building"></i>') + '</span><div><b style="font-size:12.5px">' + CM.esc(n.text) + '</b><small>' + CM.relDays(n.date) + ' · ' + n.kind + '</small></div>' + (n.read ? '' : '<span class="badge-status badge-expired" style="margin-left:auto;font-size:9px">New</span>') + '</div>';
      }).join('');
      document.getElementById('notifCount').textContent = CM.get.notifications().length;
    }
  }

  /* ---------------- Settings ---------------- */
  function renderSettings() {
    var org = CM.DB().org;
    var map = { setOrgName: org.name, setGst: org.gst, setPan: org.pan, setEmail: org.email, setPhone: org.phone, setAddr: org.address, setSign1: org.signatory1, setSign2: org.signatory2 };
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) el.value = map[id]; });
    var tax = CM.DB().tax;
    document.getElementById('taxGst').checked = tax.gst;
    document.getElementById('taxRate').value = tax.gstRate;
    document.getElementById('taxCgst').value = tax.cgst;
    document.getElementById('taxSgst').value = tax.sgst;
    document.getElementById('taxIgst').value = tax.igst;
    document.getElementById('taxInc').checked = tax.inclusive;
    var cl = document.getElementById('chargeList');
    if (cl && !cl.dataset.built) {
      cl.dataset.built = '1';
      cl.innerHTML = CM.get.charges().map(function (c) {
        return '<div class="charge-row"><div class="cr-name">' + CM.esc(c.name) + '<small>' + c.code + ' · ' + c.type + '</small></div>' +
          '<input class="form-control" type="number" data-charge="' + c.id + '" value="' + c.amount + '" aria-label="' + CM.esc(c.name) + ' amount">' +
          '<span class="text-muted-2" style="font-size:14px;font-weight:600;min-width:16px;text-align:center">' + (c.type === 'Percent' ? '%' : '₹') + '</span></div>';
      }).join('');
      document.getElementById('saveCharges').addEventListener('click', function () {
        var changed = 0;
        cl.querySelectorAll('[data-charge]').forEach(function (inp) {
          var c = CM.get.charges().find(function (x) { return x.id === inp.dataset.charge; });
          var v = +inp.value;
          if (c && v !== c.amount) { CM.addChangeLog('Charge updated — ' + c.name + ' ₹' + c.amount + ' → ₹' + v, 'Settings'); c.amount = v; changed++; }
        });
        CM.save(); CM.toast(changed ? changed + ' charge(s) updated.' : 'No charge changes.', changed ? 'success' : 'info');
        renderSettings();
      });
    }
    var log = document.getElementById('changeLog');
    if (log) {
      log.innerHTML = CM.get.changeLog().slice(0, 8).map(function (l) {
        return '<div class="tl-log-item"><b>' + CM.esc(l.what) + '</b><div class="when">' + l.who + ' · ' + l.at + '</div></div>';
      }).join('');
    }
    var save = document.getElementById('saveSettings');
    if (save && !save.dataset.wired) {
      save.dataset.wired = '1';
      save.addEventListener('click', function () {
        org.name = document.getElementById('setOrgName').value;
        org.gst = document.getElementById('setGst').value;
        org.pan = document.getElementById('setPan').value;
        org.email = document.getElementById('setEmail').value;
        org.phone = document.getElementById('setPhone').value;
        org.address = document.getElementById('setAddr').value;
        org.signatory1 = document.getElementById('setSign1').value;
        org.signatory2 = document.getElementById('setSign2').value;
        var tax = CM.DB().tax;
        tax.gst = document.getElementById('taxGst').checked;
        tax.gstRate = +document.getElementById('taxRate').value;
        tax.cgst = +document.getElementById('taxCgst').value;
        tax.sgst = +document.getElementById('taxSgst').value;
        tax.igst = +document.getElementById('taxIgst').value;
        tax.inclusive = document.getElementById('taxInc').checked;
        CM.addChangeLog('Organisation & tax settings updated', 'Settings');
        CM.save(); CM.toast('Settings saved.', 'success'); renderSettings();
      });
    }
    var lb = document.getElementById('logoBtn'), li = document.getElementById('logoInput');
    if (lb && li && !lb.dataset.wired) {
      lb.dataset.wired = '1';
      lb.addEventListener('click', function () { li.click(); });
      li.addEventListener('change', function () {
        var f = li.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function () { document.getElementById('logoPreview').innerHTML = '<img src="' + r.result + '" alt="Logo">'; CM.toast('Logo updated — remember to save.', 'info'); };
        r.readAsDataURL(f);
      });
    }
    var pw = document.getElementById('pwResetBtn');
    if (pw && !pw.dataset.wired) {
      pw.dataset.wired = '1';
      pw.addEventListener('click', function () { CM.toast('Password reset link sent to all admin users.', 'success'); });
    }
  }

  /* ---------------- ALC add multi-step modal ---------------- */
  function openAddALC() {
    var body =
      '<ol class="step-indicator" id="alcSteps"><li class="active">Basic info</li><li>Documents</li><li>Courses</li></ol>' +
      '<div class="step-panel active" data-alcp="0"><div class="form-grid">' +
        field('Centre name', 'nAlcName', { req: true, span: true, ph: 'e.g. Sunrise Computer Centre' }) +
        field('Centre code', 'nAlcCode', { ph: 'auto-generated if blank' }) +
        field('Owner name', 'nAlcOwner', { req: true }) +
        field('City', 'nAlcCity', { req: true }) +
        field('State', 'nAlcState', { type: 'select', options: '<option>Jharkhand</option><option>Bihar</option><option>West Bengal</option><option>Odisha</option><option>Uttar Pradesh</option>' }) +
        field('Phone', 'nAlcPhone', { req: true }) +
        field('Email', 'nAlcEmail', { type: 'email', req: true }) +
        field('Subscription plan', 'nAlcPlan', { type: 'select', span: true, options: CM.get.plans().map(function (p) { return '<option>' + p.name + '</option>'; }).join('') }) +
      '</div></div>' +
      '<div class="step-panel" data-alcp="1" style="display:none"><div class="doc-checklist">' +
        ['GST certificate', 'PAN card', 'Owner Aadhaar / ID', 'Centre ownership proof', 'Centre photographs'].map(function (d, i) {
          return '<label class="doc-check"><input type="checkbox"' + (i < 3 ? ' checked' : '') + '><span class="di"><i class="fas fa-file-lines"></i></span><span style="flex:1">' + d + '</span><span class="chip" style="font-size:10px">Upload</span></label>';
        }).join('') +
      '</div><div class="info-note amber mt-3"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>Missing documents mark the centre as <b>document pending</b>; the centre stays suspended until review.</span></div></div>' +
      '<div class="step-panel" data-alcp="2" style="display:none"><div class="doc-checklist">' +
        CM.get.courses().map(function (c) {
          return '<label class="doc-check"><input type="checkbox" data-alc-course="' + c.id + '"' + (Math.random() > .5 ? ' checked' : '') + '><span class="di"><i class="fas fa-book-open"></i></span><span style="flex:1">' + CM.esc(c.name) + '</span><span class="tiny text-muted-2">' + c.duration + '</span></label>';
        }).join('') +
      '</div></div>' +
      '<div class="step-nav"><button class="btn btn-light" type="button" id="alcBack">← Back</button><button class="btn btn-primary" type="button" id="alcNext">Continue →</button></div>';
    var m = openModal('Add ALC', body, null, 'lg');
    var step = 0;
    function go(n) {
      step = n;
      m.el.querySelectorAll('[data-alcp]').forEach(function (p) { p.style.display = +p.getAttribute('data-alcp') === step ? '' : 'none'; });
      m.el.querySelectorAll('#alcSteps li').forEach(function (li, i) { li.classList.toggle('active', i === step); li.classList.toggle('completed', i < step); });
      m.el.querySelector('#alcBack').style.visibility = step === 0 ? 'hidden' : 'visible';
      m.el.querySelector('#alcNext').textContent = step === 2 ? 'Create centre' : 'Continue →';
    }
    m.el.querySelector('#alcNext').addEventListener('click', function () {
      if (step === 0) {
        if (!m.el.querySelector('#nAlcName').value.trim() || !m.el.querySelector('#nAlcOwner').value.trim() || !m.el.querySelector('#nAlcCity').value.trim()) { CM.toast('Centre name, owner and city are required.', 'error'); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.el.querySelector('#nAlcEmail').value)) { CM.toast('Enter a valid email.', 'error'); return; }
        go(1); return;
      }
      if (step === 1) { go(2); return; }
      var courseIds = m.el.querySelectorAll('[data-alc-course]:checked');
      var a = CM.addALC({
        name: m.el.querySelector('#nAlcName').value.trim(), code: m.el.querySelector('#nAlcCode').value.trim(),
        owner: m.el.querySelector('#nAlcOwner').value.trim(), city: m.el.querySelector('#nAlcCity').value.trim(),
        state: m.el.querySelector('#nAlcState').value, phone: m.el.querySelector('#nAlcPhone').value,
        email: m.el.querySelector('#nAlcEmail').value, plan: m.el.querySelector('#nAlcPlan').value,
        courseIds: Array.prototype.map.call(courseIds, function (c) { return c.getAttribute('data-alc-course'); })
      });
      m.close();
      CM.toast('Centre created — ' + a.name + ' (' + a.code + '). Set up the wallet to go live.', 'success');
      renderALC();
    });
    m.el.querySelector('#alcBack').addEventListener('click', function () { go(step - 1); });
    go(0);
  }

  /* ---------------- Student add modal ---------------- */
  function openAddStudent() {
    var body =
      '<div class="d-flex gap-3 align-center mb-3" style="padding-bottom:14px;border-bottom:1px solid var(--border)">' +
        '<div class="photo-preview" id="stuPhoto"><i class="fas fa-user"></i></div>' +
        '<div><b style="font-size:13px">Student photo</b><div class="tiny text-muted-2">JPG or PNG · square works best</div>' +
        '<button class="btn btn-light btn-xs mt-1" type="button" id="photoBtn" style="margin-top:6px">Upload photo</button><input type="file" id="photoInput" accept="image/*" hidden></div>' +
      '</div>' +
      '<div class="form-grid">' +
        field('Full name', 'nsName', { req: true }) +
        field('Mobile number', 'nsPhone', { req: true, type: 'tel' }) +
        field('Email', 'nsEmail', { type: 'email' }) +
        field('Date of birth', 'nsDob', { type: 'date' }) +
        field('Assign to centre', 'nsAlc', { type: 'select', req: true, options: CM.get.alcs().filter(function (a) { return a.status === 'Active'; }).map(function (a) { return '<option value="' + a.id + '">' + CM.esc(a.name) + '</option>'; }).join('') }) +
        field('Course', 'nsCourse', { type: 'select', req: true, options: CM.get.courses().map(function (c) { return '<option value="' + c.id + '">' + CM.esc(c.name) + '</option>'; }).join('') }) +
        field('Address', 'nsAddr', { type: 'textarea', rows: 2, span: true }) +
      '</div>' +
      '<div class="tiny text-muted-2 mt-3" style="font-weight:700;letter-spacing:.06em">DOCUMENT CHECKLIST</div>' +
      '<div class="doc-checklist mt-1">' +
        ['Photograph', 'Aadhaar / ID proof', 'Last marksheet', 'Signature'].map(function (d, i) {
          return '<label class="doc-check"><input type="checkbox" data-doc="' + d + '"' + (i % 2 === 0 ? ' checked' : '') + '><span class="di"><i class="fas fa-file-lines"></i></span><span style="flex:1">' + d + '</span></label>';
        }).join('') +
      '</div>' +
      '<div class="info-note blue mt-3"><span class="ic">₹</span><span>Admin-registered students do not incur a wallet charge. ALC registrations debit ₹50 (plan-dependent) after confirmation.</span></div>';
    var m = openModal('Add student', body, '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="nsSave">Create student</button>', 'lg');
    var pi = m.el.querySelector('#photoInput');
    m.el.querySelector('#photoBtn').addEventListener('click', function () { pi.click(); });
    pi.addEventListener('change', function () {
      var f = pi.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { m.el.querySelector('#stuPhoto').innerHTML = '<img src="' + r.result + '" alt="Preview">'; };
      r.readAsDataURL(f);
    });
    m.el.querySelector('#nsSave').addEventListener('click', function () {
      var name = m.el.querySelector('#nsName').value.trim();
      var phone = m.el.querySelector('#nsPhone').value.replace(/\D/g, '');
      if (name.length < 3) { CM.toast('Enter the student\u2019s full name.', 'error'); return; }
      if (!/^[6-9]\d{9}$/.test(phone.replace(/^91/, ''))) { CM.toast('Enter a valid 10-digit mobile number.', 'error'); return; }
      var docs = {};
      m.el.querySelectorAll('[data-doc]').forEach(function (cb) { docs[cb.getAttribute('data-doc')] = cb.checked; });
      var s = CM.addStudent({
        name: name, phone: m.el.querySelector('#nsPhone').value, email: m.el.querySelector('#nsEmail').value,
        dob: m.el.querySelector('#nsDob').value, alcId: m.el.querySelector('#nsAlc').value,
        courseId: m.el.querySelector('#nsCourse').value, address: m.el.querySelector('#nsAddr').value,
        docs: { photo: docs['Photograph'], aadhaar: docs['Aadhaar / ID proof'], marksheet: docs['Last marksheet'], signature: docs['Signature'] }
      });
      m.close();
      CM.toast('Student created — ' + s.regNo + (s.duplicate ? '. Duplicate mobile detected — review flagged.' : ''), s.duplicate ? 'warn' : 'success');
      renderStudents();
    });
  }

  function openReceiptModal(studentId, done) {
    var s = CM.get.student(studentId);
    var m = openModal('Record fee payment — ' + CM.esc(s.name),
      '<div class="form-grid">' +
        field('Amount (₹)', 'rcAmt', { type: 'number', req: true, value: Math.max(0, s.feeTotal - s.feePaid) }) +
        field('Payment mode', 'rcMode', { type: 'select', options: '<option>Cash</option><option>UPI</option><option>Bank transfer</option><option>Cheque</option>' }) +
        field('Reference / note', 'rcRef', { span: true, ph: 'e.g. UPI reference number' }) +
      '</div><div class="info-note green mt-3"><span class="ic"><i class="fas fa-receipt"></i></span><span>Student fee payments are kept separate from the ALC wallet and generate a downloadable receipt.</span></div>',
      '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="rcSave">Record payment</button>', 'lg');
    m.el.querySelector('#rcSave').addEventListener('click', function () {
      var amt = +m.el.querySelector('#rcAmt').value;
      if (!amt || amt <= 0) { CM.toast('Enter a valid amount.', 'error'); return; }
      var r = CM.recordReceipt(studentId, s.alcId, amt, m.el.querySelector('#rcMode').value, m.el.querySelector('#rcRef').value);
      m.close(); CM.toast('Payment recorded — ' + r.id + '.', 'success');
      if (done) done();
    });
  }

  /* ---------------- exports ---------------- */
  function exportData(kind) {
    var today = new Date().toISOString().slice(0, 10);
    if (kind === 'students') {
      CM.downloadCSV('camms-students-' + today + '.csv', [
        { key: 'regNo', label: 'Reg No' }, { key: 'name', label: 'Name' },
        { key: 'alc', value: function (r) { return CM.get.alc(r.alcId).name; }, label: 'ALC' },
        { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
        { key: 'status', label: 'Status' }, { key: 'regDate', label: 'Registered' }
      ], CM.get.students());
    } else if (kind === 'alcs') {
      CM.downloadCSV('camms-alcs-' + today + '.csv', [
        { key: 'name', label: 'Centre' }, { key: 'code', label: 'Code' }, { key: 'owner', label: 'Owner' },
        { key: 'city', label: 'City' }, { key: 'status', label: 'Status' }, { key: 'plan', label: 'Plan' },
        { key: 'students', label: 'Students' }, { key: 'wallet', label: 'Wallet' }, { key: 'expiry', label: 'Expiry' }
      ], CM.get.alcs());
    } else if (kind === 'transactions') {
      CM.downloadCSV('camms-wallet-ledger-' + today + '.csv', [
        { key: 'id', label: 'Reference' },
        { key: 'alc', value: function (r) { return CM.get.alc(r.alcId).name; }, label: 'Centre' },
        { key: 'type', label: 'Type' }, { key: 'amount', label: 'Amount' }, { key: 'purpose', label: 'Purpose' },
        { key: 'balance', label: 'Balance' }, { key: 'date', label: 'Date' }
      ], CM.get.transactions());
    } else if (kind === 'exams') {
      CM.downloadCSV('camms-exams-' + today + '.csv', [
        { key: 'title', label: 'Exam' },
        { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
        { key: 'date', label: 'Date' }, { key: 'status', label: 'Status' }, { key: 'attempts', label: 'Attempts' }
      ], CM.get.exams());
    } else if (kind === 'questions') {
      CM.downloadCSV('camms-question-bank-' + today + '.csv', [
        { key: 'id', label: 'ID' },
        { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
        { key: 'text', label: 'Question' }, { key: 'options', value: function (r) { return r.options.join(' | '); }, label: 'Options' },
        { key: 'correct', value: function (r) { return r.options[r.correct]; }, label: 'Correct answer' }
      ], CM.get.questions());
    } else if (kind === 'certificates') {
      CM.downloadCSV('camms-certificates-' + today + '.csv', [
        { key: 'certNo', label: 'Certificate No' }, { key: 'name', label: 'Student' },
        { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
        { key: 'status', label: 'Status' }, { key: 'issueDate', label: 'Issued' }
      ], CM.get.certificates());
    } else if (kind === 'overview') {
      CM.downloadCSV('camms-summary-' + today + '.csv', [
        { key: 'metric', label: 'Metric' }, { key: 'value', label: 'Value' }
      ], [
        { metric: 'Total centres', value: CM.get.alcs().length },
        { metric: 'Active centres', value: CM.get.alcs().filter(function (a) { return a.status === 'Active'; }).length },
        { metric: 'Total students', value: CM.get.students().length },
        { metric: 'Courses', value: CM.get.courses().length },
        { metric: 'Certificates issued', value: CM.get.certificates().filter(function (c) { return c.status === 'Issued'; }).length },
        { metric: 'Wallet float (₹)', value: CM.get.alcs().reduce(function (t, a) { return t + a.wallet; }, 0) }
      ]);
    } else if (kind === 'reports' && window.__repData) {
      CM.downloadCSV('camms-' + repTab + '-report-' + today + '.csv', window.__repData.columns, window.__repData.data);
    } else {
      CM.toast('Nothing to export on this view yet.', 'info');
    }
  }

  /* ---------------- route wiring ---------------- */
  var renderers = {
    'admin-overview': renderOverview,
    'admin-alc': renderALC,
    'admin-students': renderStudents,
    'admin-courses': renderCourses,
    'admin-exams': renderExams,
    'admin-certs': renderCerts,
    'admin-wallet': renderWallet,
    'admin-subs': renderSubs,
    'admin-reports': renderReports,
    'admin-cms': renderCMS,
    'admin-notices': renderNotices,
    'admin-settings': renderSettings
  };
  function onRoute(page) {
    var titleEl = document.querySelector('[data-page-title]');
    var subEl = document.querySelector('[data-page-sub]');
    var sec = document.querySelector('[data-page="' + page + '"]');
    if (titleEl && sec) titleEl.textContent = sec.getAttribute('data-title');
    if (subEl && sec) subEl.textContent = sec.getAttribute('data-sub') || '';

    var tbActions = document.getElementById('topbarActions');
    if (tbActions) {
      tbActions.innerHTML = '';
      if (sec) {
        var actions = sec.querySelector('.page-actions');
        if (actions) {
          tbActions.innerHTML = actions.innerHTML;
        }
      }
    }

    if (renderers[page]) { try { renderers[page](); } catch (e) { console.warn('render error', page, e); } }
    CM.initCounters(document);
    if (window.gsap) window.gsap.fromTo(sec, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out' });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    renderTopbar();
    document.getElementById('appShell').style.display = '';
    document.getElementById('loginGate').style.display = 'none';
    fillSelects();
    CM.initSidebar();
    CM.router({ fallback: 'admin-overview' }, onRoute);

    /* delegated buttons */
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-open]');
      if (o) {
        var k = o.getAttribute('data-open');
        if (k === 'addAlcModal') openAddALC();
        if (k === 'addStudentModal') openAddStudent();
        if (k === 'courseModal') openCourseModal(null);
        if (k === 'questionModal') openQuestionModal(null);
        if (k === 'examModal') openExamModal();
        if (k === 'adjustModal') openAdjustModal(null);
        if (k === 'templateModal') {
          var m = openModal('New certificate template',
            '<div class="form-grid">' + field('Template name', 'tpName', { req: true, ph: 'e.g. Modern Emerald' }) + field('Accent colour', 'tpColor', { type: 'color', value: '#1e3a5f' }) +
            field('Border style', 'tpBorder', { type: 'select', options: '<option>double</option><option>solid</option><option>ornate</option>' }) +
            field('Signatory 1', 'tpS1', { value: 'Dr. R. N. Prasad' }) + field('Signatory 2', 'tpS2', { value: 'Anita Sharma' }) + '</div>',
            '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="tpSave">Create template</button>', 'lg');
          m.el.querySelector('#tpSave').addEventListener('click', function () {
            var nm = m.el.querySelector('#tpName').value.trim();
            if (!nm) { CM.toast('Template name is required.', 'error'); return; }
            CM.get.templates().push({ id: 'tpl-' + (CM.get.templates().length + 1), name: nm, accent: m.el.querySelector('#tpColor').value, border: m.el.querySelector('#tpBorder').value, signatories: [m.el.querySelector('#tpS1').value, m.el.querySelector('#tpS2').value], active: false });
            CM.save(); m.close(); renderCerts(); CM.toast('Template created as draft.', 'success');
          });
        }
        if (k === 'issueBulkModal') {
          var pending = CM.get.certificates().filter(function (c) { return c.status === 'Pending'; });
          var mm = openModal('Issue certificates',
            '<p class="tiny text-muted-2">' + pending.length + ' certificates are pending issuance. ₹100 will be deducted per certificate from the student\u2019s centre wallet.</p>' +
            '<div class="d-grid gap-2 mt-2">' + pending.map(function (c) {
              return '<label class="choice-card"><input type="checkbox" data-issue-cert="' + c.id + '" checked><span style="flex:1"><b>' + CM.esc(c.name) + '</b><span class="sub">' + c.certNo + ' · ' + CM.esc(CM.get.course(c.courseId).name) + ' · ' + CM.esc(CM.get.alc(c.alcId).name) + '</span></span>' + CM.badge('Pending') + '</label>';
            }).join('') + '</div>',
            '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="issueAll">Issue selected</button>', 'lg');
          mm.el.querySelector('#issueAll').addEventListener('click', function () {
            var ids = Array.prototype.map.call(mm.el.querySelectorAll('[data-issue-cert]:checked'), function (c) { return c.getAttribute('data-issue-cert'); });
            if (!ids.length) { CM.toast('Select at least one certificate.', 'error'); return; }
            ids.forEach(function (id) { CM.issueCertificate(id); });
            CM.addChangeLog(ids.length + ' certificate(s) issued', 'Certificates');
            mm.close(); renderCerts(); CM.toast(ids.length + ' certificate(s) issued with online verification.', 'success');
          });
        }
        if (k === 'planModal') {
          var pm = openModal('Create subscription plan',
            '<div class="form-grid">' + field('Plan name', 'npName', { req: true }) + field('Price (₹)', 'npPrice', { type: 'number', req: true }) +
            field('Validity (months)', 'npMonths', { type: 'number', value: 3 }) + field('Registration charge (₹)', 'npReg', { type: 'number', value: 50 }) +
            field('Benefits (one per line)', 'npBen', { type: 'textarea', rows: 4, span: true, ph: '3 months validity\nUp to 4 courses' }) + '</div>',
            '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-primary" id="npSave">Create plan</button>', 'lg');
          pm.el.querySelector('#npSave').addEventListener('click', function () {
            var nm = pm.el.querySelector('#npName').value.trim();
            if (!nm || !+pm.el.querySelector('#npPrice').value) { CM.toast('Plan name and price are required.', 'error'); return; }
            CM.get.plans().push({ id: 'plan-' + (CM.get.plans().length + 1), name: nm, price: +pm.el.querySelector('#npPrice').value, months: +pm.el.querySelector('#npMonths').value || 3, regCharge: +pm.el.querySelector('#npReg').value || 50, popular: false, benefits: pm.el.querySelector('#npBen').value.split('\n').filter(Boolean) });
            CM.save(); pm.close(); renderSubs(); CM.toast('Plan created.', 'success');
          });
        }
      }
      var xp = e.target.closest('[data-export]');
      if (xp) exportData(xp.getAttribute('data-export'));
      var tst = e.target.closest('[data-toast]');
      if (tst) CM.toast(tst.getAttribute('data-toast'), 'info');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
