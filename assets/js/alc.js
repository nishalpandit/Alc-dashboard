/* ============================================================
   CAMMS — ALC dashboard logic (vanilla JS)
   ============================================================ */
(function () {
  'use strict';
  var CM = window.CM;
  var session = CM.requireAuth('alc');
  if (!session) { if (!document.getElementById('loginGate')) location.href = '../index.html'; return; }
  var ALC_ID = session.alcId || 'alc-01';

  var tables = {};

  function alc() { return CM.get.alc(ALC_ID); }
  function plan() { return CM.get.plan((CM.get.subFor(ALC_ID) || {}).planId) || CM.get.plans()[1]; }
  function sub() { return CM.get.subFor(ALC_ID) || {}; }
  function students() { return CM.get.alcStudents(ALC_ID); }
  function expired() { return CM.daysLeft(alc().expiry) < 0 || alc().status === 'Expired'; }
  function lowWallet() { return (alc().wallet || 0) < 500; }
  function regCharge() { return plan().regCharge || 50; }

  /* ---------------- guards ---------------- */
  function guard(actionLabel) {
    if (expired()) {
      CM.toast('Your subscription has expired. Renew to continue.', 'error');
      openRenewModal();
      return false;
    }
    return true;
  }

  /* ---------------- topbar ---------------- */
  function renderTopbar() {
    var el = document.getElementById('topbar');
    if (!el) return;
    var a = alc();
    el.innerHTML =
      '<button class="icon-btn" id="sidebarToggle" type="button" aria-label="Toggle sidebar"><i class="fas fa-bars"></i></button>' +
      '<div class="tb-title-group"><h1 class="tb-title" data-page-title>Centre Dashboard</h1><div class="tb-sub" data-page-sub></div></div>' +
      '<div class="tb-page-actions" id="topbarActions"></div>' +
      '<div class="tb-actions">' +
        '<button class="wallet-chip' + (lowWallet() ? ' low' : '') + '" id="walletChip" type="button" title="Wallet balance — click to recharge"><span><i class="fas fa-wallet"></i></span><div><span class="wc-lbl">WALLET</span><b>' + CM.money(a.wallet) + '</b></div></button>' +
        '<button class="icon-btn" id="notifBtn" type="button" aria-label="Notifications"><i class="fas fa-bell"></i><span class="dot-live"></span></button>' +
        '<button class="tb-user" id="userBtn" type="button">' + CM.avatar(a.name, 32) + '<div><b>' + CM.esc(a.name.split(' ').slice(0, 2).join(' ')) + '</b><small>' + a.code + '</small></div><span style="color:var(--text-muted);font-size:10px">▾</span></button>' +
      '</div>' +
      '<div class="notif-panel" id="notifPanel"><div class="np-head"><span>Notifications</span><span class="chip green">' + a.plan + '</span></div>' +
        CM.get.notices().slice(0, 4).map(function (n) { return '<div class="notif-item"><span class="ni" style="background:#f0fdf4;color:#16a34a"><i class="fas fa-bell"></i></span><div>' + CM.esc(n.text) + '<span class="time">' + CM.relDays(n.date) + '</span></div></div>'; }).join('') +
      '</div>' +
      '<div class="dropdown-menu-cm" id="userMenu">' +
        '<div class="dd-sec">' + CM.esc(a.code) + '</div>' +
        '<a href="#alc-profile"><i class="fas fa-building"></i> Centre profile</a><a href="#alc-subscription"><i class="fas fa-credit-card"></i> Subscription</a><a href="#alc-wallet"><i class="fas fa-wallet"></i> Wallet &amp; payments</a>' +
        '<div class="divider"></div><a href="../admin/index.html"><i class="fas fa-gear"></i> Admin console</a><a href="../student/index.html"><i class="fas fa-user-graduate"></i> Student portal</a><a href="../index.html"><i class="fas fa-globe"></i> Public website</a>' +
        '<div class="divider"></div><button type="button" id="switchCentre"><i class="fas fa-right-left"></i> Switch demo centre</button><button type="button" id="signOutBtn">⎋ Sign out</button></div>';
    document.getElementById('walletChip').addEventListener('click', function () { CM.go('alc-wallet'); openRechargeModal(); });
    var nb = document.getElementById('notifBtn'), np = document.getElementById('notifPanel');
    nb.addEventListener('click', function (e) { e.stopPropagation(); np.classList.toggle('open'); document.getElementById('userMenu').classList.remove('open'); });
    var ub = document.getElementById('userBtn'), um = document.getElementById('userMenu');
    ub.addEventListener('click', function (e) { e.stopPropagation(); um.classList.toggle('open'); np.classList.remove('open'); });
    document.addEventListener('click', function () { np.classList.remove('open'); um.classList.remove('open'); });
    document.getElementById('signOutBtn').addEventListener('click', function () { CM.signOutAndReturn('../index.html'); });
    document.getElementById('sideLogout').addEventListener('click', function () { CM.signOutAndReturn('../index.html'); });
    document.getElementById('switchCentre').addEventListener('click', function () { switchCentreModal(); });
    document.getElementById('sideName').textContent = a.name.split(' ').slice(0, 2).join(' ');
    document.getElementById('sideRole').textContent = a.city + ' · ' + a.plan;
    var av = document.getElementById('sideAvatar'); av.textContent = CM.initials(a.name); av.style.background = '#16a34a';
    if (window.gsap) window.gsap.from('.nav-item', { opacity: 0, x: -26, stagger: 0.012, duration: 0.28, ease: 'power2.out' });
  }

  function switchCentreModal() {
    var m = CM.modal({
      title: 'Switch demo centre', size: 'sm',
      body: '<p class="tiny text-muted-2">Switch the dashboard to another seeded centre to explore expired/suspended states.</p>' +
        '<div class="d-grid gap-2 mt-2">' + CM.get.alcs().slice(0, 6).map(function (a) {
          return '<button class="choice-card w-100" type="button" data-switch="' + a.id + '" style="text-align:left"><span style="flex:1"><b>' + CM.esc(a.name) + '</b><span class="sub">' + a.city + ' · ' + a.plan + ' · ' + a.status + '</span></span>' + CM.badge(a.status) + '</button>';
        }).join('') + '</div>'
    });
    m.el.querySelectorAll('[data-switch]').forEach(function (b) {
      b.addEventListener('click', function () {
        CM.setSession({ role: 'alc', name: CM.get.alc(b.getAttribute('data-switch')).name, alcId: b.getAttribute('data-switch'), email: CM.get.alc(b.getAttribute('data-switch')).email, at: Date.now() });
        location.reload();
      });
    });
  }

  /* ---------------- banners ---------------- */
  function renderBanners() {
    var host = document.getElementById('alcBanners');
    if (!host) return;
    var a = alc();
    var html = '';
    if (expired()) {
      html += '<div class="banner-strip red"><span class="ic"><i class="fas fa-lock"></i></span><div><b>Your subscription has expired.</b> Renew to continue — student registration, exam booking and certificate requests are blocked.</div>' +
        '<div class="bs-actions"><button class="btn btn-danger btn-sm" type="button" data-alc-action="renew">Renew now</button></div></div>';
    } else if (CM.daysLeft(a.expiry) <= 15) {
      html += '<div class="banner-strip amber"><span class="ic"><i class="fas fa-hourglass-half"></i></span><div><b>Subscription expires in ' + CM.daysLeft(a.expiry) + ' days.</b> Renew early to avoid a service interruption.</div>' +
        '<div class="bs-actions"><button class="btn btn-sm btn-light" type="button" data-alc-action="renew">Renew</button></div></div>';
    }
    if (lowWallet()) {
      html += '<div class="banner-strip amber"><span class="ic"><i class="fas fa-wallet"></i></span><div><b>Low wallet balance — ' + CM.money(a.wallet) + '.</b> Recharge to register students and book exams without interruption.</div>' +
        '<div class="bs-actions"><button class="btn btn-success btn-sm" type="button" data-alc-action="recharge">Recharge now</button></div></div>';
    }
    host.innerHTML = html;
    document.querySelectorAll('.main-content > .page-sec').forEach(function (sec) {
      sec.classList.toggle('opacity-locked', expired());
    });
  }

  /* ---------------- overview ---------------- */
  function renderOverview() {
    var a = alc(), s = students(), sp = sub();
    var regs = CM.get.examRegistrations().filter(function (r) { return r.alcId === ALC_ID; });
    var certs = CM.get.certificates().filter(function (c) { return c.alcId === ALC_ID; });
    document.getElementById('alcWelcome').innerHTML = 'Welcome back, ' + a.owner.split(' ')[0] + ' ' + '<span class="wave">👋</span>';
    document.getElementById('alcSubLine').textContent = a.name + ' · ' + a.code + ' · ' + a.city;
    document.getElementById('heroBalance').textContent = CM.money(a.wallet);
    document.getElementById('heroSub').textContent = (a.lastRecharge ? 'Last recharge ' + CM.fmtDate(a.lastRecharge) : 'No recharge yet') + ' · deducted ' + CM.money(a.totalDeducted) + ' lifetime';
    document.getElementById('heroPlanChip').textContent = a.plan + ' plan';
    document.getElementById('subPlanName').textContent = a.plan;
    document.getElementById('subExpiry').textContent = 'Expires ' + CM.fmtDate(a.expiry);
    var d = CM.daysLeft(a.expiry);
    document.getElementById('subDays').textContent = d < 0 ? Math.abs(d) + 'd' : d + 'd';
    document.getElementById('subDays').style.color = d < 0 ? '#dc2626' : d < 15 ? '#d97706' : '#15803d';
    document.getElementById('subStatusBadge').textContent = d < 0 ? 'Expired' : 'Active';
    document.getElementById('subStatusBadge').className = 'badge-status ' + (d < 0 ? 'badge-expired' : 'badge-active');
    document.getElementById('subProgress').innerHTML = CM.progressBar(Math.max(0, Math.min(100, d / 90 * 100)), d < 0 ? 'red' : d < 15 ? 'amber' : 'green');

    document.getElementById('alcMiniKpis').innerHTML =
      '<div class="mini-kpi"><b data-counter="' + s.length + '">0</b><span>Students</span></div>' +
      '<div class="mini-kpi"><b data-counter="' + regs.length + '">0</b><span>Exam registrations</span></div>' +
      '<div class="mini-kpi"><b data-counter="' + certs.length + '">0</b><span>Certificates</span></div>';
    CM.initCounters(document);

    CM.chart('sparkWallet', {
      type: 'line',
      data: {
        labels: CM.DB().months,
        datasets: [{ data: [1800, 4200, 3100, 6800, 5200, a.wallet], borderColor: 'rgba(255,255,255,.9)', backgroundColor: 'rgba(255,255,255,.16)', fill: true, tension: .4, pointRadius: 0, borderWidth: 2 }]
      },
      options: { plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }
    });

    /* notices */
    document.getElementById('alcNoticeFeed').innerHTML = CM.get.notices().map(function (n) {
      var dt = new Date(n.date + 'T00:00:00');
      return '<div class="notice-row"><div class="nd"><b>' + dt.getDate() + '</b><span>' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][dt.getMonth()] + '</span></div><div style="flex:1">' + CM.esc(n.text) + '<div class="tiny text-muted-2">' + n.tag + ' · ' + CM.relDays(n.date) + '</div></div></div>';
    }).join('');

    /* recent students */
    tables.recent = CM.CMTable(document.getElementById('alcRecentStudents'), {
      columns: [
        { key: 'name', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 30) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
        { key: 'course', label: 'Course', render: function (r) { return '<span class="tiny">' + CM.esc(CM.get.course(r.courseId).name) + '</span>'; } },
        { key: 'regDate', label: 'Registered', render: function (r) { return CM.fmtDate(r.regDate); } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'feePaid', label: 'Fee paid', render: function (r) { return CM.money(r.feePaid) + ' <span class="tiny text-muted-2">/ ' + CM.money(r.feeTotal) + '</span>'; } }
      ],
      data: s.slice(0, 6), pageLength: 6
    });
  }

  /* ---------------- students ---------------- */
  function renderStudents() {
    var s = students();
    document.getElementById('alcStuKpis').innerHTML =
      '<div class="mini-kpi"><b>' + s.length + '</b><span>Total students</span></div>' +
      '<div class="mini-kpi"><b>' + s.filter(function (x) { return x.status === 'Active'; }).length + '</b><span>Active</span></div>' +
      '<div class="mini-kpi"><b>' + s.filter(function (x) { return x.status === 'Completed'; }).length + '</b><span>Completed</span></div>' +
      '<div class="mini-kpi"><b>' + s.filter(function (x) { return x.pass; }).length + '</b><span>Passed</span></div>';
    ['alcStuCourse'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.options.length === 1) el.insertAdjacentHTML('beforeend', CM.get.courses().map(function (c) { return '<option value="' + c.id + '">' + CM.esc(c.name) + '</option>'; }).join(''));
    });
    function rows() {
      var crs = document.getElementById('alcStuCourse').value, st = document.getElementById('alcStuStatus').value;
      return s.filter(function (x) { return (!crs || x.courseId === crs) && (!st || x.status === st); });
    }
    tables.stu = CM.CMTable(document.getElementById('alcStudentsTable'), {
      columns: [
        { key: 'name', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 32) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
        { key: 'courseId', label: 'Course', render: function (r) { return '<span class="tiny">' + CM.esc(CM.get.course(r.courseId).name) + '</span>'; } },
        { key: 'regDate', label: 'Registered', render: function (r) { return CM.fmtDate(r.regDate); } },
        { key: 'feePaid', label: 'Fees', render: function (r) { return '<div style="min-width:90px">' + CM.progressBar(Math.round(r.feePaid / r.feeTotal * 100), 'green') + '<div class="tiny text-muted-2" style="margin-top:3px">' + CM.money(r.feePaid) + ' / ' + CM.money(r.feeTotal) + '</div></div>'; } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'act', label: '', sort: false, render: function (r) { return '<button class="btn btn-xs btn-light" data-stu-open="' + r.id + '">Open</button>'; } }
      ],
      data: rows(), pageLength: 8,
      onRow: function (id) { openStudentDrawer(id); }
    });
    CM.bindSearch(document.getElementById('alcStuSearch'), tables.stu);
    document.getElementById('alcStuCourse').addEventListener('change', function () { tables.stu.setData(rows()); });
    document.getElementById('alcStuStatus').addEventListener('change', function () { tables.stu.setData(rows()); });
    document.getElementById('alcStudentsTable').addEventListener('click', function (e) {
      var b = e.target.closest('[data-stu-open]'); if (b) openStudentDrawer(b.getAttribute('data-stu-open'));
    });
  }

  function openStudentDrawer(id) {
    var s = CM.get.student(id);
    var regs = CM.get.studentExamRegs(id);
    var certs = CM.get.studentCerts(id);
    var receipts = CM.get.studentReceipts(id);
    var back = document.createElement('div'); back.className = 'cm-drawer-backdrop';
    var dr = document.createElement('div'); dr.className = 'cm-drawer';
    dr.innerHTML =
      '<div class="cm-drawer-head"><div class="d-flex gap-2 align-center">' + CM.avatar(s.name, 44) + '<div><h3 style="font-size:16px;margin:0">' + CM.esc(s.name) + '</h3><div class="tiny text-muted-2">' + s.regNo + '</div></div></div><button class="cm-modal-x" type="button" data-close-dr>×</button></div>' +
      '<div class="cm-drawer-body">' +
        '<div class="d-flex gap-2 flex-wrap mb-3">' + CM.badge(s.status) + '<span class="chip green">' + CM.esc(CM.get.course(s.courseId).name) + '</span>' + (s.pass ? CM.badge('Pass') : '<span class="chip">Not assessed</span>') + '</div>' +
        '<div class="tabs mb-3"><button class="tab-btn active" data-d2="fee" type="button">Fees</button><button class="tab-btn" data-d2="exam" type="button">Exams</button><button class="tab-btn" data-d2="res" type="button">Results</button><button class="tab-btn" data-d2="cert" type="button">Certificates</button></div>' +
        '<div data-d2p="fee"><div class="d-flex justify-between" style="font-size:13px;padding:8px 0"><span class="text-muted-2">Total fee</span><b>' + CM.money(s.feeTotal) + '</b></div>' +
          '<div class="d-flex justify-between" style="font-size:13px;padding:8px 0"><span class="text-muted-2">Paid</span><b style="color:#16a34a">' + CM.money(s.feePaid) + '</b></div>' +
          '<div class="d-flex justify-between" style="font-size:13px;padding:8px 0;border-bottom:1px solid var(--border)"><span class="text-muted-2">Balance</span><b style="color:#dc2626">' + CM.money(s.feeTotal - s.feePaid) + '</b></div>' +
          '<div class="mt-2" style="margin-top:12px">' + CM.progressBar(Math.round(s.feePaid / s.feeTotal * 100), 'green') + '</div>' +
          (receipts.map(function (r) { return '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a">₹</span><div><b style="font-size:12.5px">' + r.id + '</b><small>' + r.mode + ' · ' + CM.fmtDate(r.date) + '</small></div><b style="margin-left:auto">' + CM.money(r.amount) + '</b></div>'; }).join('') || '<div class="tiny text-muted-2 mt-2">No receipts yet.</div>') +
          '<button class="btn btn-success btn-sm w-100 mt-3" type="button" data-d2-receipt="' + id + '">+ Record fee payment</button></div>' +
        '<div data-d2p="exam" style="display:none">' + (regs.map(function (r) {
          return '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a"><i class="fas fa-file-pen"></i></span><div><b style="font-size:12.5px">' + CM.esc(CM.get.exam(r.examId).title) + '</b><small>' + CM.fmtDate(r.date) + ' · attempt ' + (r.attempts + 1) + '</small></div>' + CM.badge(r.status) + '</div>';
        }).join('') || '<div class="tiny text-muted-2">No exam registrations.</div>') + '</div>' +
        '<div data-d2p="res" style="display:none">' + (s.attempts ? '<div class="text-center cm-card" style="padding:20px"><div class="result-badge ' + (s.pass ? 'pass' : 'fail') + '" style="padding:9px 16px">' + (s.pass ? 'PASS ✓' : 'FAIL ✕') + '</div><div style="font-family:var(--font-head);font-size:34px;font-weight:700;margin-top:10px">' + s.marks + '<span style="font-size:14px;color:var(--text-muted)">/100</span></div><div class="tiny text-muted-2">' + CM.fmtDate(s.examDate) + '</div></div>' : '<div class="tiny text-muted-2">No results published.</div>') + '</div>' +
        '<div data-d2p="cert" style="display:none">' + (certs.map(function (c) { return '<div class="activity-item"><span class="ai" style="background:#fff7ed;color:#c2410c"><i class="fas fa-certificate"></i></span><div><b style="font-size:12.5px">' + c.certNo + '</b><small>' + CM.fmtDate(c.issueDate || '—') + '</small></div>' + CM.badge(c.status) + '</div>'; }).join('') || '<div class="tiny text-muted-2">No certificates requested.</div>') + '</div>' +
      '</div>' +
      '<div class="cm-drawer-foot"><button class="btn btn-light btn-sm" data-close-dr>Close</button><button class="btn btn-outline btn-sm" type="button" data-d2-exam="' + id + '">Register for exam</button>' + (s.pass ? '<button class="btn btn-success btn-sm" type="button" data-d2-cert="' + id + '">Request certificate</button>' : '') + '</div>';
    document.body.appendChild(back); document.body.appendChild(dr);
    requestAnimationFrame(function () { back.classList.add('open'); dr.classList.add('open'); });
    document.body.classList.add('cm-modal-open');
    function close() { back.classList.remove('open'); dr.classList.remove('open'); document.body.classList.remove('cm-modal-open'); setTimeout(function () { back.remove(); dr.remove(); }, 300); }
    back.addEventListener('click', close);
    dr.querySelectorAll('[data-close-dr]').forEach(function (b) { b.addEventListener('click', close); });
    dr.querySelectorAll('[data-d2]').forEach(function (t) {
      t.addEventListener('click', function () {
        dr.querySelectorAll('[data-d2]').forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        dr.querySelectorAll('[data-d2p]').forEach(function (p) { p.style.display = p.getAttribute('data-d2p') === t.getAttribute('data-d2') ? '' : 'none'; });
      });
    });
    var rc = dr.querySelector('[data-d2-receipt]');
    if (rc) rc.addEventListener('click', function () { close(); openFeeModal(id); });
    var ex = dr.querySelector('[data-d2-exam]');
    if (ex) ex.addEventListener('click', function () { close(); openExamBookModal(id); });
    var ce = dr.querySelector('[data-d2-cert]');
    if (ce) ce.addEventListener('click', function () { close(); requestCert(id); });
  }

  /* ---------------- courses ---------------- */
  function renderCourses() {
    var a = alc();
    document.getElementById('alcPlanCharge').textContent = CM.money(regCharge()) + ' / student';
    document.getElementById('alcCourseCards').innerHTML = CM.get.courses().slice(0, a.coursesAssigned || 3).map(function (c) {
      return '<div class="col-md-6 col-xl-4"><div class="course-card" style="border-radius:16px"><div class="cc-thumb"><img src="../' + c.cover + '" alt="' + CM.esc(c.name) + '"><div class="cc-badges"><span class="cc-cat">' + CM.esc(c.cat) + '</span></div><span class="cc-dur">⏱ ' + c.duration + '</span></div>' +
        '<div class="cc-body"><h3 class="cc-title" style="font-size:15px">' + CM.esc(c.name) + '</h3><div class="cc-meta"><span><i class="fas fa-user-graduate"></i> ' + CM.esc(c.eligibility) + '</span><span><i class="fas fa-book-open"></i> ' + c.hours + ' hrs</span></div>' +
        '<div class="cc-foot"><div class="cc-fee"><b>' + CM.money(c.fee) + '</b><small>course fee</small></div><span class="chip green" style="font-size:10px">Assigned</span></div></div></div></div>';
    }).join('') || '<div class="col-12"><div class="empty-state">No courses assigned yet. Contact admin.</div></div>';

    tables.charge = CM.CMTable(document.getElementById('alcChargeTable'), {
      columns: [
        { key: 'name', label: 'Charge' },
        { key: 'plan', label: 'Your plan rate', render: function () { return '<b style="color:#15803d">' + CM.money(regCharge()) + '</b>'; } },
        { key: 'base', label: 'Baseline', render: function () { return CM.money(CM.get.charge('REG')); } },
        { key: 'note', label: 'Applies to', render: function () { return '<span class="tiny">Per student registration</span>'; } }
      ],
      data: [{ id: 'reg', name: 'Student registration', plan: regCharge(), base: 50, note: 'Per student' }], pageLength: 5
    });
  }

  /* ---------------- fees ---------------- */
  function renderFees() {
    var s = students();
    var collected = s.reduce(function (t, x) { return t + (x.feePaid || 0); }, 0);
    var due = s.reduce(function (t, x) { return t + Math.max(0, x.feeTotal - x.feePaid); }, 0);
    var receipts = CM.get.receipts().filter(function (r) { return r.alcId === ALC_ID; });
    document.getElementById('feeKpis').innerHTML =
      '<div class="mini-kpi"><b>' + CM.money(collected) + '</b><span>Collected</span></div>' +
      '<div class="mini-kpi"><b style="color:#dc2626">' + CM.money(due) + '</b><span>Outstanding</span></div>' +
      '<div class="mini-kpi"><b>' + receipts.length + '</b><span>Receipts</span></div>';
    document.getElementById('receiptCount').textContent = receipts.length;
    document.getElementById('receiptList').innerHTML = receipts.map(function (r) {
      return '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a"><i class="fas fa-receipt"></i></span><div style="min-width:0"><b style="font-size:12.5px">' + r.id + ' · ' + CM.esc(CM.get.student(r.studentId).name) + '</b><small>' + r.mode + ' · ' + r.ref + ' · ' + CM.fmtDate(r.date) + '</small></div><b style="margin-left:auto;font-size:12.5px">' + CM.money(r.amount) + '</b></div>';
    }).join('') || '<div class="tiny text-muted-2">No receipts yet — record a payment to generate one.</div>';
    tables.fee = CM.CMTable(document.getElementById('feeTable'), {
      columns: [
        { key: 'name', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 28) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
        { key: 'feeTotal', label: 'Fee', render: function (r) { return CM.money(r.feeTotal); } },
        { key: 'feePaid', label: 'Paid', render: function (r) { return CM.money(r.feePaid); } },
        { key: 'due', label: 'Balance', render: function (r) { var d = r.feeTotal - r.feePaid; return '<b style="color:' + (d > 0 ? '#dc2626' : '#16a34a') + '">' + CM.money(d) + '</b>'; }, sort: function (a, b) { return (a.feeTotal - a.feePaid) - (b.feeTotal - b.feePaid); } },
        { key: 'act', label: '', sort: false, render: function (r) { return '<button class="btn btn-xs btn-light" data-fee-rec="' + r.id + '">Record</button>'; } }
      ],
      data: s.map(function (x) { return Object.assign({}, x, { due: x.feeTotal - x.feePaid }); }), pageLength: 8
    });
    CM.bindSearch(document.getElementById('feeSearch'), tables.fee);
    document.getElementById('feeTable').addEventListener('click', function (e) {
      var b = e.target.closest('[data-fee-rec]'); if (b) { e.stopPropagation(); openFeeModal(b.getAttribute('data-fee-rec')); }
    });
    document.getElementById('collectFee').addEventListener('click', function () { openFeeModal(null); });
  }

  function openFeeModal(studentId) {
    var s = studentId ? CM.get.student(studentId) : null;
    var body = '<div class="form-grid">' +
      '<div class="span-2"><label class="form-label">Student <span class="req">*</span></label><select class="form-select" id="fmStu">' + students().map(function (x) { return '<option value="' + x.id + '"' + (s && s.id === x.id ? ' selected' : '') + '>' + CM.esc(x.name) + ' — ' + x.regNo + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="form-label">Amount (₹) <span class="req">*</span></label><input class="form-control" id="fmAmt" type="number" placeholder="e.g. 4500"></div>' +
      '<div><label class="form-label">Payment mode</label><select class="form-select" id="fmMode"><option>Cash</option><option>UPI</option><option>Bank transfer</option><option>Cheque</option></select></div>' +
      '<div class="span-2"><label class="form-label">Note / reference</label><input class="form-control" id="fmNote" placeholder="Optional reference number"></div>' +
      '</div><div class="info-note green mt-3"><span class="ic"><i class="fas fa-indian-rupee-sign"></i></span><span>Student fees are recorded in your centre\u2019s fee ledger and <b>never</b> mixed with the prepaid wallet.</span></div>';
    var m = CM.modal({
      title: 'Record student payment', body: body, size: 'lg',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-success" id="fmSave">Record &amp; generate receipt</button>'
    });
    m.el.querySelector('#fmSave').addEventListener('click', function () {
      var sid = m.el.querySelector('#fmStu').value;
      var amt = +m.el.querySelector('#fmAmt').value;
      if (!amt || amt <= 0) { CM.toast('Enter a valid amount.', 'error'); return; }
      var r = CM.recordReceipt(sid, ALC_ID, amt, m.el.querySelector('#fmMode').value, m.el.querySelector('#fmNote').value);
      m.close(); CM.toast('Receipt ' + r.id + ' generated for ' + CM.money(amt) + '.', 'success');
      renderFees();
    });
  }

  /* ---------------- wallet ---------------- */
  function renderWallet() {
    var a = alc(), t = CM.get.alcTxns(ALC_ID);
    document.getElementById('walletPageBalance').textContent = CM.money(a.wallet);
    document.getElementById('walletPageSub').textContent = 'Last recharge ' + (a.lastRecharge ? CM.fmtDate(a.lastRecharge) : '—') + ' · lifetime deducted ' + CM.money(a.totalDeducted);
    function rows() {
      var typ = document.getElementById('txnTypeFilter').value;
      return t.filter(function (x) { return !typ || x.type === typ; });
    }
    tables.txn = CM.CMTable(document.getElementById('alcTxnTable'), {
      columns: [
        { key: 'id', label: 'Reference', render: function (r) { return '<span class="mono tiny">' + r.id + '</span>'; } },
        { key: 'purpose', label: 'Purpose', render: function (r) { return '<span class="tiny">' + CM.esc(r.purpose) + '</span>'; } },
        { key: 'type', label: 'Type', render: function (r) { return '<span class="badge-status ' + (r.type === 'Credit' ? 'badge-active' : 'badge-expired') + '">' + r.type + '</span>'; } },
        { key: 'amount', label: 'Amount', render: function (r) { return '<b style="color:' + (r.type === 'Credit' ? '#16a34a' : '#dc2626') + '">' + (r.type === 'Credit' ? '+' : '−') + CM.money(r.amount) + '</b>'; }, sort: function (a, b) { return a.amount - b.amount; } },
        { key: 'balance', label: 'Balance', render: function (r) { return CM.money(r.balance); } },
        { key: 'date', label: 'Date', render: function (r) { return CM.fmtDate(r.date); } }
      ],
      data: rows(), pageLength: 8
    });
    CM.bindSearch(document.getElementById('txnSearch'), tables.txn);
    document.getElementById('txnTypeFilter').addEventListener('change', function () { tables.txn.setData(rows()); });
    var rf = document.getElementById('walletRefresh');
    if (rf && !rf.dataset.wired) { rf.dataset.wired = '1'; rf.addEventListener('click', function () { CM.toast('Wallet refreshed.', 'info'); }); }
    CM.chart('chartAlcWallet', {
      type: 'bar',
      data: {
        labels: CM.DB().months,
        datasets: [
          { label: 'Recharges', data: [4000, 8000, 5000, 10000, 8000, 12000], backgroundColor: '#22c55e', borderRadius: 6, maxBarThickness: 18 },
          { label: 'Deductions', data: [2600, 3800, 3400, 4100, 3900, 4600], backgroundColor: '#f97316', borderRadius: 6, maxBarThickness: 18 }
        ]
      }
    });
  }

  function openRechargeModal() {
    if (expired()) { CM.toast('Subscription expired — renew to continue.', 'error'); openRenewModal(); return; }
    var body = '<div class="text-center"><p class="tiny text-muted-2">Choose an amount. Payment is verified before the wallet is credited.</p></div>' +
      '<div class="d-flex gap-2 flex-wrap justify-center mt-2" id="rcAmts">' +
        [2000, 5000, 10000, 15000].map(function (v, i) { return '<button type="button" class="btn ' + (i === 1 ? 'btn-success' : 'btn-light') + ' btn-sm" data-amt="' + v + '">' + CM.money(v) + '</button>'; }).join('') +
      '</div>' +
      '<div class="form-grid mt-3"><div class="span-2"><label class="form-label">Custom amount (₹)</label><input class="form-control" id="rcCustom" type="number" value="5000"></div></div>' +
      '<div class="pay-rows mt-3" style="margin-top:14px"><div class="pay-row"><span>Crediting to</span><b>' + CM.esc(alc().name) + '</b></div><div class="pay-row"><span>Current balance</span><b>' + CM.money(alc().wallet) + '</b></div><div class="pay-row after"><span>Payment gateway</span><b>Razorpay (test mode)</b></div></div>' +
      '<div class="info-note blue mt-3"><span class="ic">🔐</span><span>This demo simulates a successful gateway payment and credits the wallet instantly.</span></div>';
    var m = CM.modal({
      title: 'Recharge wallet', body: body, size: 'sm',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-success" id="rcPay">Pay &amp; credit wallet</button>'
    });
    m.el.querySelectorAll('[data-amt]').forEach(function (b) {
      b.addEventListener('click', function () {
        m.el.querySelectorAll('[data-amt]').forEach(function (x) { x.className = 'btn btn-light btn-sm'; });
        b.className = 'btn btn-success btn-sm';
        m.el.querySelector('#rcCustom').value = b.getAttribute('data-amt');
      });
    });
    m.el.querySelector('#rcPay').addEventListener('click', function () {
      var amt = +m.el.querySelector('#rcCustom').value;
      if (!amt || amt < 100) { CM.toast('Minimum recharge is ₹100.', 'error'); return; }
      m.close();
      CM.toast('Processing payment…', 'info');
      setTimeout(function () {
        var r = CM.walletMove(ALC_ID, amt, 'Credit', 'Wallet recharge — Razorpay (' + ('pay_' + Math.random().toString(36).slice(2, 10)) + ')');
        if (r.ok) {
          CM.addChangeLog('Wallet recharged ' + CM.money(amt) + ' — ' + alc().name, 'Wallet');
          CM.toast('Payment successful. Wallet credited ' + CM.money(amt) + '.', 'success');
          refreshAll();
        }
      }, 900);
    });
  }

  /* ---------------- subscription ---------------- */
  function renderSubscription() {
    var a = alc(), p = plan(), d = CM.daysLeft(a.expiry), sp = sub();
    document.getElementById('subPagePlan').textContent = a.plan;
    document.getElementById('subPageDates').textContent = 'Started ' + CM.fmtDate(sp.start || a.joined) + ' · expires ' + CM.fmtDate(a.expiry);
    document.getElementById('subPageDays').textContent = d < 0 ? '0' : d;
    document.getElementById('subPageDays').style.color = d < 0 ? '#dc2626' : '#15803d';
    document.getElementById('subPageCharge').textContent = CM.money(regCharge());
    document.getElementById('subPageProgress').innerHTML = CM.progressBar(Math.max(0, Math.min(100, d / (p.months * 30) * 100)), d < 0 ? 'red' : 'green');
    document.getElementById('alcPlanCards').innerHTML = CM.get.plans().map(function (pl) {
      var current = pl.name === a.plan;
      return '<div class="col-md-6 col-xl"><div class="plan-card' + (pl.popular ? ' popular' : '') + '">' + (pl.popular ? '<span class="pop-tag">Popular</span>' : '') +
        '<div class="p-name">' + pl.name + '</div><div class="p-price">' + CM.money(pl.price) + ' <small>/ ' + pl.months + ' mo</small></div>' +
        '<ul>' + pl.benefits.map(function (b) { return '<li>' + CM.esc(b) + '</li>'; }).join('') + '</ul>' +
        (current ? '<button class="btn btn-light w-100" type="button" disabled>Current plan</button>' : '<button class="btn btn-success w-100" type="button" data-buy-plan="' + pl.id + '">' + (d < 0 ? 'Reactivate' : 'Switch / renew') + '</button>') +
        '</div></div>';
    }).join('');
    document.getElementById('alcPlanCards').addEventListener('click', function (e) {
      var b = e.target.closest('[data-buy-plan]'); if (!b) return;
      confirmRenew(b.getAttribute('data-buy-plan'));
    });
    tables.subs = CM.CMTable(document.getElementById('alcSubHistory'), {
      columns: [
        { key: 'id', label: 'Reference', render: function (r) { return '<span class="mono tiny">' + r.id + '</span>'; } },
        { key: 'plan', label: 'Plan' },
        { key: 'start', label: 'Start', render: function (r) { return CM.fmtDate(r.start); } },
        { key: 'expiry', label: 'Expiry', render: function (r) { return CM.fmtDate(r.expiry); } },
        { key: 'price', label: 'Amount', render: function (r) { return CM.money(r.price); } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } }
      ],
      data: CM.get.subscriptions().filter(function (x) { return x.alcId === ALC_ID; }), pageLength: 5
    });
  }

  function openRenewModal() {
    var a = alc();
    var body = '<div class="info-note ' + (expired() ? 'red' : 'blue') + '"><span class="ic">' + (expired() ? '<i class="fas fa-lock"></i>' : '<i class="fas fa-circle-info"></i>') + '</span><span>' +
      (expired() ? 'Your subscription expired on ' + CM.fmtDate(a.expiry) + '. All operations are blocked until renewal.' : 'Current plan: <b>' + a.plan + '</b>, expires ' + CM.fmtDate(a.expiry) + '.') + '</span></div>' +
      '<div class="mt-3 d-grid gap-2">' + CM.get.plans().map(function (p) {
        return '<label class="choice-card"><input type="radio" name="renewPlan" value="' + p.id + '"' + (p.name === a.plan ? ' checked' : '') + '><span style="flex:1"><b>' + p.name + ' — ' + CM.money(p.price) + '</b><span class="sub">' + p.months + ' months · reg charge ' + CM.money(p.regCharge) + '</span></span></label>';
      }).join('') + '</div>';
    var m = CM.modal({
      title: 'Renew subscription', body: body, size: 'lg',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-success" id="rnPay">Pay &amp; renew</button>'
    });
    m.el.querySelector('#rnPay').addEventListener('click', function () {
      var sel = m.el.querySelector('input[name="renewPlan"]:checked');
      if (!sel) { CM.toast('Select a plan.', 'error'); return; }
      m.close(); confirmRenew(sel.value);
    });
  }

  function confirmRenew(planId) {
    var p = CM.get.plan(planId);
    CM.modal({
      title: 'Confirm subscription payment', size: 'sm',
      body: '<div class="pay-dialog"><div class="pay-icon"><i class="fas fa-credit-card"></i></div><p class="pay-lead">You are subscribing to the <b>' + p.name + '</b> plan for ' + p.months + ' months.</p>' +
        '<div class="pay-rows"><div class="pay-row"><span>Plan price</span><b>' + CM.money(p.price) + '</b></div><div class="pay-row"><span>GST (18%)</span><b>' + CM.money(Math.round(p.price * .18)) + '</b></div><div class="pay-row after"><span>Total payable</span><b>' + CM.money(Math.round(p.price * 1.18)) + '</b></div></div>' +
        '<div class="info-note blue mt-3" style="text-align:left"><span class="ic"><i class="fas fa-circle-info"></i></span><span>Subscription is paid by card/UPI directly — it does <b>not</b> use the prepaid wallet balance.</span></div></div>',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-success" id="cfRenew">Pay ' + CM.money(Math.round(p.price * 1.18)) + '</button>'
    }).el.querySelector('#cfRenew').addEventListener('click', function () {
      CM.renewSubscription(ALC_ID, planId);
      document.querySelectorAll('.cm-modal-backdrop.open').forEach(function (el) { el.remove(); });
      document.body.classList.remove('cm-modal-open');
      CM.toast('Subscription renewed — operations restored.', 'success');
      refreshAll();
    });
  }

  /* ---------------- exams ---------------- */
  function renderExams() {
    var regs = CM.get.examRegistrations().filter(function (r) { return r.alcId === ALC_ID; });
    var s = students();
    document.getElementById('examKpis').innerHTML =
      '<div class="mini-kpi"><b>' + regs.length + '</b><span>Registrations</span></div>' +
      '<div class="mini-kpi"><b>' + regs.filter(function (r) { return r.status === 'Completed'; }).length + '</b><span>Completed</span></div>' +
      '<div class="mini-kpi"><b>' + s.filter(function (x) { return x.attempts > 0 && !x.pass; }).length + '</b><span>Re-exam eligible</span></div>';
    function rows() {
      var st = document.getElementById('alcExamFilter').value;
      return regs.filter(function (r) { return !st || r.status === st; }).map(function (r) {
        var st2 = CM.get.student(r.studentId);
        return { id: r.id, student: st2.name, regNo: st2.regNo, exam: CM.get.exam(r.examId).title, date: r.date, status: r.status, marks: r.marks, pass: st2.pass };
      });
    }
    tables.exam = CM.CMTable(document.getElementById('alcExamTable'), {
      columns: [
        { key: 'student', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.student, 28) + '<div><div class="cell-main">' + CM.esc(r.student) + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
        { key: 'exam', label: 'Exam', render: function (r) { return '<span class="tiny">' + CM.esc(r.exam) + '</span>'; } },
        { key: 'date', label: 'Date', render: function (r) { return CM.fmtDate(r.date); } },
        { key: 'status', label: 'Status', render: function (r) { return CM.badge(r.status); } },
        { key: 'marks', label: 'Marks', render: function (r) { return r.marks == null ? '—' : '<b>' + r.marks + '</b>/100 ' + (r.pass ? '<span class="badge-status badge-active" style="margin-left:4px">Pass</span>' : '<span class="badge-status badge-expired" style="margin-left:4px">Fail</span>'); } },
        { key: 'act', label: '', sort: false, render: function (r) { return r.status === 'Completed' && !r.pass ? '<button class="btn btn-xs btn-light" data-reexam="' + r.studentId + '">Re-exam</button>' : '<button class="btn btn-xs btn-light" data-exam-student="' + r.studentId + '">Book</button>'; } }
      ],
      data: rows(), pageLength: 8
    });
    document.getElementById('alcExamFilter').addEventListener('change', function () { tables.exam.setData(rows()); });
    document.getElementById('alcExamTable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var rs = b.getAttribute('data-reexam') || b.getAttribute('data-exam-student');
      if (rs) openExamBookModal(rs);
    });
  }

  function openExamBookModal(studentId) {
    if (!guard()) return;
    var s = studentId ? CM.get.student(studentId) : students()[0];
    var isRe = s.attempts > 0 && !s.pass;
    var charge = isRe ? CM.get.charge('REEXAM') : CM.get.charge('EXAM');
    var exams = CM.get.exams().filter(function (e) { return e.courseId === s.courseId && e.status !== 'Completed'; });
    var body = '<div class="form-grid"><div class="span-2"><label class="form-label">Student <span class="req">*</span></label><select class="form-select" id="ebStu">' +
      students().map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.id ? ' selected' : '') + '>' + CM.esc(x.name) + ' — ' + CM.esc(CM.get.course(x.courseId).name) + (x.pass ? ' (passed)' : '') + '</option>'; }).join('') + '</select></div></div>' +
      '<div id="ebExamWrap" style="margin-top:14px"><label class="form-label">Exam <span class="req">*</span></label><div class="d-grid gap-2">' +
      (exams.length ? exams.map(function (e, i) {
        return '<label class="choice-card"><input type="radio" name="ebExam" value="' + e.id + '" data-charge="' + charge + '"' + (i === 0 ? ' checked' : '') + '><span style="flex:1"><b>' + CM.esc(e.title) + '</b><span class="sub">' + CM.fmtDate(e.date) + ' · ' + e.duration + ' min · window ' + e.window + '</span></span></label>';
      }).join('') : '<div class="info-note amber"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>No open exam windows for this course. Admin must schedule one.</span></div>') + '</div></div>' +
      '<div class="pay-rows mt-3" style="margin-top:16px"><div class="pay-row"><span>Attempt type</span><b>' + (isRe ? 'Re-exam (attempt ' + (s.attempts + 1) + ')' : 'First attempt') + '</b></div><div class="pay-row"><span>Wallet charge</span><b>' + CM.money(charge) + '</b></div><div class="pay-row after"><span>Wallet balance</span><b>' + CM.money(alc().wallet) + '</b></div></div>' +
      '<div class="info-note ' + (alc().wallet < charge ? 'red' : 'green') + ' mt-2"><span class="ic">' + (alc().wallet < charge ? '<i class="fas fa-triangle-exclamation"></i>' : '✓') + '</span><span>' + (alc().wallet < charge ? 'Insufficient wallet balance — recharge before booking.' : 'After confirmation ₹' + charge + ' will be deducted from the wallet.') + '</span></div>';
    var m = CM.modal({
      title: isRe ? 'Register re-exam' : 'Register for exam', body: body, size: 'lg',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-success" id="ebGo"' + (exams.length ? '' : ' disabled') + '>Continue → Confirm &amp; Pay</button>'
    });
    m.el.querySelector('#ebStu').addEventListener('change', function () { m.close(); openExamBookModal(m.el.querySelector('#ebStu').value); });
    var go = m.el.querySelector('#ebGo');
    if (go) go.addEventListener('click', function () {
      var sel = m.el.querySelector('input[name="ebExam"]:checked');
      if (!sel) { CM.toast('Select an exam.', 'error'); return; }
      var examId = sel.value;
      m.close();
      CM.confirmPay({
        item: 'Exam registration — ' + (isRe ? 're-exam' : 'first attempt'),
        amount: charge, balance: alc().wallet,
        lead: 'Registering this student for the selected exam will deduct from your wallet.'
      }, function () {
        var r = CM.walletMove(ALC_ID, charge, 'Debit', 'Exam fee — ' + CM.get.student(s.id).name + ' (' + CM.get.exam(examId).title + ')');
        if (!r.ok) { CM.toast(r.msg, 'error'); return; }
        CM.registerExam(examId, s.id, ALC_ID);
        CM.addChangeLog('Exam registered — ' + CM.get.student(s.id).name, 'Exams');
        CM.toast('Student registered. Wallet balance ' + CM.money(r.balance) + '.', 'success');
        refreshAll();
      });
    });
  }

  /* ---------------- certificates ---------------- */
  function renderCerts() {
    var s = students();
    var eligible = s.filter(function (x) { return x.pass && x.certStatus === 'Not eligible'; });
    var issued = CM.get.certificates().filter(function (c) { return c.alcId === ALC_ID; });
    document.getElementById('certKpis').innerHTML =
      '<div class="mini-kpi"><b>' + eligible.length + '</b><span>Eligible</span></div>' +
      '<div class="mini-kpi"><b>' + issued.filter(function (c) { return c.status === 'Issued'; }).length + '</b><span>Issued</span></div>' +
      '<div class="mini-kpi"><b>' + issued.filter(function (c) { return c.status === 'Pending'; }).length + '</b><span>Pending</span></div>';
    document.getElementById('issuedCount').textContent = issued.length;
    document.getElementById('issuedList').innerHTML = issued.map(function (c) {
      return '<div class="activity-item"><span class="ai" style="background:#fff7ed;color:#c2410c"><i class="fas fa-certificate"></i></span><div style="min-width:0"><b style="font-size:12.5px">' + CM.esc(c.name) + '</b><small>' + c.certNo + ' · ' + CM.get.course(c.courseId).name + '</small></div>' +
        (c.status === 'Issued' ? '<button class="act-btn" type="button" data-cert-dl="' + c.id + '" title="Download"><i class="fas fa-download"></i></button>' : CM.badge(c.status)) + '</div>';
    }).join('') || '<div class="tiny text-muted-2">No certificates yet.</div>';
    document.getElementById('issuedList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cert-dl]'); if (!b) return;
      CM.toast('Preparing certificate PDF…', 'info');
      setTimeout(function () { CM.toast('Certificate PDF downloaded.', 'success'); }, 700);
    });
    tables.elig = CM.CMTable(document.getElementById('eligibleTable'), {
      columns: [
        { key: 'name', label: 'Student', render: function (r) { return '<div class="cell-flex">' + CM.avatar(r.name, 28) + '<div><div class="cell-main">' + CM.esc(r.name) + '</div><div class="cell-sub">' + r.regNo + '</div></div></div>'; } },
        { key: 'course', label: 'Course', render: function (r) { return '<span class="tiny">' + CM.esc(CM.get.course(r.courseId).name) + '</span>'; } },
        { key: 'marks', label: 'Marks', render: function (r) { return '<b>' + r.marks + '</b>/100'; } },
        { key: 'feePaid', label: 'Fee clearance', render: function (r) { return r.feePaid >= r.feeTotal ? CM.badge('Paid') : CM.badge('Pending'); } },
        { key: 'act', label: '', sort: false, render: function (r) { return '<button class="btn btn-xs btn-success" data-issue="' + r.id + '">Request ₹' + CM.get.charge('CERT') + '</button>'; } }
      ],
      data: eligible.map(function (x) { return Object.assign({}, x, { course: CM.get.course(x.courseId).name }); }), pageLength: 6,
      empty: 'No students awaiting certificate issuance.'
    });
    document.getElementById('eligibleTable').addEventListener('click', function (e) {
      var b = e.target.closest('[data-issue]'); if (b) requestCert(b.getAttribute('data-issue'));
    });
  }

  function requestCert(studentId) {
    if (!guard()) return;
    var s = CM.get.student(studentId);
    if (!s.pass) { CM.toast('Student has not passed the assessment yet.', 'error'); return; }
    if (s.feePaid < s.feeTotal) { CM.toast('Fee clearance pending — collect the balance before requesting a certificate.', 'warn'); return; }
    CM.confirmPay({
      item: 'Certificate issuance — ' + s.name,
      amount: CM.get.charge('CERT'), balance: alc().wallet,
      lead: 'An official certificate with digital verification credentials will be requested for ' + s.name + '.'
    }, function () {
      var r = CM.walletMove(ALC_ID, CM.get.charge('CERT'), 'Debit', 'Certificate issuance — ' + s.name);
      if (!r.ok) { CM.toast(r.msg, 'error'); return; }
      CM.requestCertificate(studentId, ALC_ID);
      CM.addChangeLog('Certificate requested — ' + s.name, 'Certificates');
      CM.toast('Certificate requested — pending admin issuance. Balance ' + CM.money(r.balance) + '.', 'success');
      refreshAll();
    });
  }

  /* ---------------- reports ---------------- */
  var repTab = 'enrol';
  function renderReports() {
    var sel = document.getElementById('alcRepCourse');
    if (sel.options.length === 1) sel.insertAdjacentHTML('beforeend', CM.get.courses().map(function (c) { return '<option value="' + c.id + '">' + CM.esc(c.name) + '</option>'; }).join(''));
    function current() {
      var crs = document.getElementById('alcRepCourse').value;
      var s = students().filter(function (x) { return !crs || x.courseId === crs; });
      if (repTab === 'enrol') return {
        title: 'Enrolment report', columns: [
          { key: 'regNo', label: 'Reg No' }, { key: 'name', label: 'Student' },
          { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
          { key: 'regDate', label: 'Registered' }, { key: 'status', label: 'Status' }
        ], data: s.map(function (x) { return Object.assign({}, x, { course: CM.get.course(x.courseId).name }); })
      };
      if (repTab === 'fee') return {
        title: 'Fee collection report', columns: [
          { key: 'name', label: 'Student' }, { key: 'feeTotal', label: 'Fee' },
          { key: 'feePaid', label: 'Paid' }, { key: 'due', label: 'Balance' }
        ], data: s.map(function (x) { return Object.assign({}, x, { due: x.feeTotal - x.feePaid }); })
      };
      if (repTab === 'wallet') return {
        title: 'Wallet statement', columns: [
          { key: 'id', label: 'Reference' }, { key: 'type', label: 'Type' }, { key: 'amount', label: 'Amount' },
          { key: 'purpose', label: 'Purpose' }, { key: 'date', label: 'Date' }, { key: 'balance', label: 'Balance' }
        ], data: CM.get.alcTxns(ALC_ID)
      };
      var regs = CM.get.examRegistrations().filter(function (r) { return r.alcId === ALC_ID; });
      return {
        title: 'Exam & certificate report', columns: [
          { key: 'student', value: function (r) { return CM.get.student(r.studentId).name; }, label: 'Student' },
          { key: 'exam', value: function (r) { return CM.get.exam(r.examId).title; }, label: 'Exam' },
          { key: 'status', label: 'Status' }, { key: 'marks', label: 'Marks' }, { key: 'date', label: 'Date' }
        ], data: regs.map(function (r) { return { id: r.id, student: CM.get.student(r.studentId).name, exam: CM.get.exam(r.examId).title, status: r.status, marks: r.marks == null ? '—' : r.marks, date: r.date }; })
      };
    }
    function draw() {
      var rep = current();
      document.getElementById('alcRepTitle').textContent = rep.title;
      document.getElementById('alcRepCount').textContent = rep.data.length + ' rows';
      tables.rep = CM.CMTable(document.getElementById('alcReportTable'), {
        columns: rep.columns.map(function (c) {
          return { key: c.key, label: c.label, render: function (r) { var v = c.value ? c.value(r) : r[c.key]; return v == null || v === '' ? '—' : (c.key === 'status' ? CM.badge(v) : CM.esc(v)); } };
        }),
        data: rep.data, pageLength: 8
      });
      window.__alcRep = rep;
      var labels = CM.DB().months;
      var series = repTab === 'fee' ? [8200, 11400, 9800, 14200, 12600, 15800] : repTab === 'wallet' ? [2800, 5200, 3600, 7400, 5800, 8100] : repTab === 'certs' ? [2, 4, 3, 6, 5, 7] : [1, 3, 2, 5, 4, 6];
      var seriesSum = series.reduce(function (a, b) { return a + b; }, 0);
      var seriesAvg = (seriesSum / series.length).toFixed(1);
      var maxVal = Math.max.apply(null, series);
      var maxIdx = series.indexOf(maxVal);
      var maxMonth = labels[maxIdx] || 'Nov';

      var totalText = rep.data.length + ' records';
      var trendText = (repTab === 'fee' || repTab === 'wallet') ? CM.money(seriesSum) : seriesSum.toLocaleString();
      var avgText = (repTab === 'fee' || repTab === 'wallet') ? CM.money(Math.round(seriesSum / series.length)) + ' / mo' : seriesAvg + ' / mo';
      var peakText = maxMonth + ' (' + ((repTab === 'fee' || repTab === 'wallet') ? CM.money(maxVal) : maxVal) + ')';

      var stTotal = document.getElementById('alcRepStatTotal');
      if (stTotal) stTotal.textContent = totalText;
      var stTrend = document.getElementById('alcRepStatTrend');
      if (stTrend) stTrend.textContent = trendText;
      var stAvg = document.getElementById('alcRepStatAvg');
      if (stAvg) stAvg.textContent = avgText;
      var stPeak = document.getElementById('alcRepStatPeak');
      if (stPeak) stPeak.textContent = peakText;

      CM.chart('chartAlcReport', {
        type: 'line',
        data: { labels: labels, datasets: [{ label: rep.title, data: series, borderColor: '#16a34a', backgroundColor: 'rgba(34,197,94,.12)', fill: true, tension: .35, pointRadius: 3 }] },
        options: { plugins: { legend: { display: false } } }
      });
    }
    draw();
    document.getElementById('alcReportTabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-artab]'); if (!b) return;
      document.getElementById('alcReportTabs').querySelectorAll('.cms-tab').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); repTab = b.getAttribute('data-artab'); draw();
    });
    document.getElementById('alcRepApply').addEventListener('click', function () { draw(); CM.toast('Report refreshed.', 'success'); });
  }

  /* ---------------- notices ---------------- */
  function renderNotices() {
    var host = document.getElementById('alcNoticePage');
    if (host) host.innerHTML = CM.get.notices().map(function (n) {
      return '<div class="activity-item"><span class="ai" style="background:#f0fdf4;color:#16a34a"><i class="fas fa-bell"></i></span><div><b>' + CM.esc(n.text) + '</b><small>' + n.tag + ' · ' + CM.relDays(n.date) + '</small></div><span class="chip green" style="margin-left:auto;font-size:10px">' + n.tag + '</span></div>';
    }).join('');
    var rr = document.getElementById('renewReminder');
    if (rr) rr.textContent = 'Plan expires ' + CM.fmtDate(alc().expiry) + ' (' + (CM.daysLeft(alc().expiry) < 0 ? 'expired' : CM.daysLeft(alc().expiry) + ' days left') + ')';
    var wr = document.getElementById('walletReminder');
    if (wr) wr.textContent = CM.money(alc().wallet) + (lowWallet() ? ' — below ₹500 threshold' : ' — healthy');
  }

  /* ---------------- profile ---------------- */
  function renderProfile() {
    var a = alc();
    document.getElementById('profileAvatar').textContent = CM.initials(a.name);
    document.getElementById('profileName').textContent = a.name;
    document.getElementById('profileCode').textContent = a.code + ' · ' + a.city + ', ' + a.state;
    document.getElementById('profileBadges').innerHTML = CM.badge(a.status) + ' ' + CM.badge(a.plan + ' plan');
    document.getElementById('pfOwner').value = a.owner;
    document.getElementById('pfPhone').value = a.phone;
    document.getElementById('pfEmail').value = a.email;
    document.getElementById('pfCity').value = a.city;
    document.getElementById('pfAddress').value = a.address;
    document.getElementById('pfLocked').value = a.code;
    document.getElementById('alcDocs').innerHTML = (a.docs || []).map(function (d) {
      return '<div class="doc-check" style="cursor:default"><span class="di"><i class="fas fa-file-lines"></i></span><span style="flex:1">' + CM.esc(d) + '</span>' + CM.badge('Verified') + '</div>';
    }).join('') + (a.documentPending ? '<div class="info-note amber"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>Renewal document pending.</span></div>' : '');
    var save = document.getElementById('saveProfile');
    if (save && !save.dataset.wired) {
      save.dataset.wired = '1';
      save.addEventListener('click', function () {
        CM.updateALC(ALC_ID, {
          owner: document.getElementById('pfOwner').value, phone: document.getElementById('pfPhone').value,
          email: document.getElementById('pfEmail').value, city: document.getElementById('pfCity').value,
          address: document.getElementById('pfAddress').value
        });
        CM.addChangeLog('Centre profile updated — ' + alc().name, 'ALC');
        CM.toast('Profile updated.', 'success');
      });
      document.getElementById('uploadDoc').addEventListener('click', function () { CM.toast('Document upload simulated — admin review required.', 'info'); });
      document.getElementById('changePass').addEventListener('click', function () {
        var n = document.getElementById('cpNew').value;
        if (n.length < 8) { CM.toast('New password must be at least 8 characters.', 'error'); return; }
        if (n !== document.getElementById('cpConfirm').value) { CM.toast('Passwords do not match.', 'error'); return; }
        document.getElementById('cpOld').value = ''; document.getElementById('cpNew').value = ''; document.getElementById('cpConfirm').value = '';
        CM.toast('Password updated successfully.', 'success');
      });
    }
  }

  /* ---------------- actions ---------------- */
  function addStudentFlow() {
    if (!guard()) return;
    var charge = regCharge();
    var body =
      '<ol class="step-indicator" id="asSteps"><li class="active">Personal</li><li>Documents</li><li>Course</li><li>Confirm &amp; pay</li></ol>' +
      '<div class="step-panel active" data-asp="0"><div class="d-flex gap-3 align-center mb-3" style="padding-bottom:12px;border-bottom:1px solid var(--border)"><div class="photo-preview" id="asPhoto"><i class="fas fa-user"></i></div><div><b style="font-size:13px">Student photo</b><div class="tiny text-muted-2">Optional in demo</div><button class="btn btn-light btn-xs mt-1" type="button" id="asPhotoBtn" style="margin-top:6px">Upload</button><input type="file" id="asPhotoInput" accept="image/*" hidden></div></div>' +
        '<div class="form-grid">' +
        '<div><label class="form-label">Full name <span class="req">*</span></label><input class="form-control" id="asName" placeholder="Student full name"></div>' +
        '<div><label class="form-label">Mobile number <span class="req">*</span></label><input class="form-control" id="asPhone" inputmode="numeric" placeholder="10-digit mobile"></div>' +
        '<div><label class="form-label">Email</label><input class="form-control" id="asEmail" type="email" placeholder="Optional"></div>' +
        '<div><label class="form-label">Date of birth</label><input class="form-control" id="asDob" type="date"></div>' +
        '<div class="span-2"><label class="form-label">Address</label><textarea class="form-control" id="asAddr" rows="2" placeholder="Village / town, district"></textarea></div>' +
        '</div></div>' +
      '<div class="step-panel" data-asp="1" style="display:none"><div class="doc-checklist">' +
        ['Photograph', 'Aadhaar / ID proof', 'Last qualifying marksheet', 'Student signature'].map(function (d, i) {
          return '<label class="doc-check"><input type="checkbox" data-asdoc="' + d + '"' + (i < 2 ? ' checked' : '') + '><span class="di"><i class="fas fa-file-lines"></i></span><span style="flex:1">' + d + '</span><span class="chip" style="font-size:10px">Upload</span></label>';
        }).join('') + '</div><div class="info-note amber mt-3"><span class="ic"><i class="fas fa-triangle-exclamation"></i></span><span>Missing documents can be uploaded later; the student record is created immediately.</span></div></div>' +
      '<div class="step-panel" data-asp="2" style="display:none"><div class="form-grid"><div class="span-2"><label class="form-label">Assign course <span class="req">*</span></label><select class="form-select" id="asCourse">' + CM.get.courses().slice(0, alc().coursesAssigned || 3).map(function (c) { return '<option value="' + c.id + '">' + CM.esc(c.name) + ' — ' + c.duration + '</option>'; }).join('') + '</select></div>' +
        '<div class="span-2"><label class="form-label">Course fee (₹)</label><input class="form-control" id="asFee" type="number" value="' + CM.get.courses()[0].fee + '"><div class="form-hint">Fee collected directly from the student — not deducted from wallet.</div></div></div></div>' +
      '<div class="step-panel" data-asp="3" style="display:none"><div id="asSummary"></div></div>' +
      '<div class="step-nav"><button class="btn btn-light" type="button" id="asBack">← Back</button><button class="btn btn-success" type="button" id="asNext">Continue →</button></div>';
    var m = CM.modal({ title: 'Register new student', body: body, size: 'lg', footer: null });
    var step = 0;
    function go(n) {
      step = Math.max(0, Math.min(3, n));
      m.el.querySelectorAll('[data-asp]').forEach(function (p) { p.style.display = +p.getAttribute('data-asp') === step ? '' : 'none'; });
      m.el.querySelectorAll('#asSteps li').forEach(function (li, i) { li.classList.toggle('active', i === step); li.classList.toggle('completed', i < step); });
      m.el.querySelector('#asBack').style.visibility = step === 0 ? 'hidden' : 'visible';
      m.el.querySelector('#asNext').textContent = step === 3 ? 'Confirm → Pay ' + CM.money(charge) : 'Continue →';
      if (step === 3) {
        var course = m.el.querySelector('#asCourse').value;
        m.el.querySelector('#asSummary').innerHTML = '<div class="pay-rows">' +
          '<div class="pay-row"><span>Student</span><b>' + CM.esc(m.el.querySelector('#asName').value) + '</b></div>' +
          '<div class="pay-row"><span>Mobile</span><b>' + CM.esc(m.el.querySelector('#asPhone').value) + '</b></div>' +
          '<div class="pay-row"><span>Course</span><b>' + CM.esc(CM.get.course(course).name) + '</b></div>' +
          '<div class="pay-row"><span>Course fee</span><b>' + CM.money(+m.el.querySelector('#asFee').value || 0) + '</b></div>' +
          '<div class="pay-row"><span>Registration charge</span><b>' + CM.money(charge) + '</b></div>' +
          '<div class="pay-row"><span>Wallet balance</span><b>' + CM.money(alc().wallet) + '</b></div>' +
          '<div class="pay-row after"><span>Wallet after registration</span><b class="' + (alc().wallet - charge >= 0 ? 'pos' : 'neg') + '">' + CM.money(Math.max(0, alc().wallet - charge)) + '</b></div></div>' +
          '<div class="info-note green mt-3"><span class="ic"><i class="fas fa-lock"></i></span><span>₹' + charge + ' will be deducted from the wallet when you confirm. A unique registration number is generated instantly.</span></div>';
      }
    }
    var pi = m.el.querySelector('#asPhotoInput');
    m.el.querySelector('#asPhotoBtn').addEventListener('click', function () { pi.click(); });
    pi.addEventListener('change', function () {
      var f = pi.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { m.el.querySelector('#asPhoto').innerHTML = '<img src="' + r.result + '" alt="Preview">'; };
      r.readAsDataURL(f);
    });
    m.el.querySelector('#asBack').addEventListener('click', function () { go(step - 1); });
    m.el.querySelector('#asNext').addEventListener('click', function () {
      if (step === 0) {
        if (m.el.querySelector('#asName').value.trim().length < 3) { CM.toast('Enter the student\u2019s full name.', 'error'); return; }
        var ph = m.el.querySelector('#asPhone').value.replace(/\D/g, '');
        if (!/^[6-9]\d{9}$/.test(ph.replace(/^91/, ''))) { CM.toast('Enter a valid 10-digit mobile number.', 'error'); return; }
        go(1); return;
      }
      if (step === 1) { go(2); return; }
      if (step === 2) { go(3); return; }
      /* capture before the modal is torn down */
      var payload = {
        name: m.el.querySelector('#asName').value.trim(), phone: m.el.querySelector('#asPhone').value,
        email: m.el.querySelector('#asEmail').value, dob: m.el.querySelector('#asDob').value,
        address: m.el.querySelector('#asAddr').value,
        courseId: m.el.querySelector('#asCourse').value, feeTotal: +m.el.querySelector('#asFee').value || 0,
        docs: Array.prototype.slice.call(m.el.querySelectorAll('[data-asdoc]')).filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-asdoc'); })
      };
      m.close();
      CM.confirmPay({
        item: 'Student registration charge', amount: charge, balance: alc().wallet,
        lead: 'Registering this student will deduct the plan-based registration charge from your wallet.'
      }, function () {
        var r = CM.walletMove(ALC_ID, charge, 'Debit', 'Student registration — ' + payload.name + ' (' + CM.get.course(payload.courseId).code + ')');
        if (!r.ok) { CM.toast(r.msg, 'error'); return; }
        var s = CM.addStudent(Object.assign({}, payload, { alcId: ALC_ID }));
        CM.toast('Student registered — ' + s.regNo + '. Wallet balance ' + CM.money(r.balance) + '.', 'success');
        refreshAll();
      });
    });
    go(0);
  }

  function refreshAll() {
    renderBanners();
    var page = (location.hash || '#alc-overview').replace('#', '');
    if (page === 'alc-overview' || !page) renderOverview();
    if (page === 'alc-wallet') renderWallet();
    if (page === 'alc-students') renderStudents();
    if (page === 'alc-exams') renderExams();
    if (page === 'alc-certs') renderCerts();
    if (page === 'alc-fees') renderFees();
    if (page === 'alc-overview') { var w = document.getElementById('heroBalance'); if (w) w.textContent = CM.money(alc().wallet); }
    var chip = document.getElementById('walletChip b'); if (chip) chip.textContent = CM.money(alc().wallet);
    var sb = document.getElementById('subPlanName'); if (sb) sb.textContent = alc().plan;
  }

  function exportALC(kind) {
    var today = new Date().toISOString().slice(0, 10);
    if (kind === 'students') {
      CM.downloadCSV('centre-students-' + today + '.csv', [
        { key: 'regNo', label: 'Reg No' }, { key: 'name', label: 'Name' },
        { key: 'course', value: function (r) { return CM.get.course(r.courseId).name; }, label: 'Course' },
        { key: 'feeTotal', label: 'Fee' }, { key: 'feePaid', label: 'Paid' }, { key: 'status', label: 'Status' }
      ], students());
    } else if (kind === 'receipts') {
      CM.downloadCSV('centre-receipts-' + today + '.csv', [
        { key: 'id', label: 'Receipt' }, { key: 'student', value: function (r) { return CM.get.student(r.studentId).name; }, label: 'Student' },
        { key: 'amount', label: 'Amount' }, { key: 'mode', label: 'Mode' }, { key: 'date', label: 'Date' }
      ], CM.get.receipts().filter(function (r) { return r.alcId === ALC_ID; }));
    } else if (kind === 'wallet') {
      CM.downloadCSV('centre-wallet-' + today + '.csv', [
        { key: 'id', label: 'Reference' }, { key: 'type', label: 'Type' }, { key: 'amount', label: 'Amount' },
        { key: 'purpose', label: 'Purpose' }, { key: 'balance', label: 'Balance' }, { key: 'date', label: 'Date' }
      ], CM.get.alcTxns(ALC_ID));
    } else if (kind === 'exams') {
      CM.downloadCSV('centre-exams-' + today + '.csv', [
        { key: 'student', value: function (r) { return CM.get.student(r.studentId).name; }, label: 'Student' },
        { key: 'exam', value: function (r) { return CM.get.exam(r.examId).title; }, label: 'Exam' },
        { key: 'status', label: 'Status' }, { key: 'marks', label: 'Marks' }, { key: 'date', label: 'Date' }
      ], CM.get.examRegistrations().filter(function (r) { return r.alcId === ALC_ID; }));
    } else if (kind === 'certs') {
      CM.downloadCSV('centre-certificates-' + today + '.csv', [
        { key: 'certNo', label: 'Certificate No' }, { key: 'name', label: 'Student' },
        { key: 'status', label: 'Status' }, { key: 'issueDate', label: 'Issued' }
      ], CM.get.certificates().filter(function (c) { return c.alcId === ALC_ID; }));
    } else if (kind === 'report' && window.__alcRep) {
      CM.downloadCSV('centre-report-' + today + '.csv', window.__alcRep.columns, window.__alcRep.data);
    }
  }

  /* ---------------- routing ---------------- */
  var renderers = {
    'alc-overview': renderOverview,
    'alc-profile': renderProfile,
    'alc-students': renderStudents,
    'alc-courses': renderCourses,
    'alc-fees': renderFees,
    'alc-wallet': renderWallet,
    'alc-subscription': renderSubscription,
    'alc-exams': renderExams,
    'alc-certs': renderCerts,
    'alc-reports': renderReports,
    'alc-notices': renderNotices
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

    if (renderers[page]) { try { renderers[page](); } catch (e) { console.warn('render', page, e); } }
    CM.initCounters(document);
    if (expired() && ['alc-students', 'alc-exams', 'alc-certs', 'alc-fees'].indexOf(page) > -1) {
      var body = sec.querySelector('.cm-table-wrap, .two-col');
      /* visual lock applied via banner; actions guarded individually */
    }
  }

  function boot() {
    renderTopbar();
    document.getElementById('appShell').style.display = '';
    document.getElementById('loginGate').style.display = 'none';
    renderBanners();
    CM.initSidebar();
    CM.router({ fallback: 'alc-overview' }, onRoute);

    document.addEventListener('click', function (e) {
      var act = e.target.closest('[data-alc-action]');
      if (act) {
        var k = act.getAttribute('data-alc-action');
        if (k === 'add-student') addStudentFlow();
        if (k === 'exam') openExamBookModal(null);
        if (k === 'cert') { CM.go('alc-certs'); CM.toast('Open the eligible students list and press Request.', 'info'); }
        if (k === 'recharge') openRechargeModal();
        if (k === 'renew') openRenewModal();
      }
      var ex = e.target.closest('[data-export-alc]');
      if (ex) exportALC(ex.getAttribute('data-export-alc'));
      var ta = e.target.closest('[data-toast]');
      if (ta) CM.toast(ta.getAttribute('data-toast'), 'info');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
