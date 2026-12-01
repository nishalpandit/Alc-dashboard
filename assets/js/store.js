/* ============================================================
   CAMMS — Core runtime (store, UI kit, helpers)
   Vanilla JS only. Exposes window.CM.
   Requires: assets/js/data.js (window.SEED)
   ============================================================ */
(function () {
  'use strict';

  var ROOT = window.CAMMS_ROOT || '';
  var DB_KEY = 'camms_db_v1';
  var SESSION_KEY = 'camms_session_v1';

  /* ---------- localStorage-safe ---------- */
  function lsGet(k) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function loadDB() {
    var saved = lsGet(DB_KEY);
    if (saved && saved.__v === 11) return saved;
    var db = clone(window.SEED);
    db.__v = 11;
    db.receipts = [
      { id: 'RCPT-1042', studentId: 'stu-001', alcId: 'alc-01', amount: 4500, date: db.students[0].regDate, mode: 'UPI', ref: 'UPI/845120/ALC01' },
      { id: 'RCPT-1058', studentId: 'stu-001', alcId: 'alc-01', amount: 9000, date: db.students[2].regDate, mode: 'Cash', ref: 'CASH/ALC01/118' },
      { id: 'RCPT-1071', studentId: 'stu-002', alcId: 'alc-02', amount: 4000, date: db.students[1].regDate, mode: 'Bank transfer', ref: 'NEFT/9920/GYAN' }
    ];
    db.examRegistrations = [
      { id: 'reg-01', examId: 'exam-01', studentId: 'stu-001', alcId: 'alc-01', status: 'Completed', marks: 78, date: db.exams[0].date, attempts: 1 },
      { id: 'reg-02', examId: 'exam-02', studentId: 'stu-001', alcId: 'alc-01', status: 'Registered', marks: null, date: db.exams[1].date, attempts: 0 },
      { id: 'reg-03', examId: 'exam-03', studentId: 'stu-003', alcId: 'alc-03', status: 'Completed', marks: 56, date: db.exams[2].date, attempts: 1 },
      { id: 'reg-04', examId: 'exam-05', studentId: 'stu-005', alcId: 'alc-05', status: 'Ongoing', marks: null, date: db.exams[4].date, attempts: 0 },
      { id: 'reg-05', examId: 'exam-08', studentId: 'stu-007', alcId: 'alc-07', status: 'Completed', marks: 91, date: db.exams[7].date, attempts: 1 }
    ];
    db.changeLog = [
      { id: 'log-1', at: db.alcs[0].joined + ' 10:22', who: 'Super Admin', what: 'ALC created — SkillBridge Digital Academy', module: 'ALC' },
      { id: 'log-2', at: db.students[3].regDate + ' 12:04', who: 'Gyanodaya Computer Institute', what: 'Student registered — Pooja Kumari', module: 'Students' },
      { id: 'log-3', at: '2026-11-18 16:41', who: 'Super Admin', what: 'Charge updated — Re-exam ₹100 → ₹100 (confirmed)', module: 'Settings' },
      { id: 'log-4', at: '2026-11-16 09:10', who: 'Super Admin', what: 'Certificate template "Classic Navy" published', module: 'Certificates' },
      { id: 'log-5', at: '2026-11-11 18:33', who: 'System', what: 'Subscription reminder sent to 2 centres', module: 'Subscriptions' }
    ];
    db.subscriptions = db.alcs.map(function (a, i) {
      var plan = db.plans.find(function (p) { return p.name === a.plan; }) || db.plans[1];
      return {
        id: 'sub-' + (i + 1), alcId: a.id, planId: plan.id, plan: plan.name,
        start: a.joined, expiry: a.expiry, status: a.status === 'Expired' ? 'Expired' : 'Active',
        price: plan.price, months: plan.months
      };
    });
    lsSet(DB_KEY, db);
    return db;
  }

  var DB = loadDB();

  function save() { DB.__v = 11; lsSet(DB_KEY, DB); }
  function resetDB() { try { localStorage.removeItem(DB_KEY); } catch (e) {} DB = loadDB(); }

  /* ---------- session ---------- */
  function getSession() { return lsGet(SESSION_KEY); }
  function setSession(s) { lsSet(SESSION_KEY, s); }
  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  /* ---------- DOM helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function asset(p) { return p ? (/^https?:/.test(p) ? p : ROOT + p.replace(/^\//, '')) : ''; }

  /* ---------- formatting ---------- */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(d) {
    if (!d) return '—';
    var dt = new Date(d + (String(d).length === 10 ? 'T00:00:00' : ''));
    if (isNaN(dt)) return d;
    return dt.getDate() + ' ' + MONTHS[dt.getMonth()] + ' ' + dt.getFullYear();
  }
  function fmtDateTime(d) {
    if (!d) return '—';
    var dt = new Date(d.replace(' ', 'T'));
    if (isNaN(dt)) return d;
    var h = dt.getHours(), m = dt.getMinutes();
    return fmtDate(d.slice(0, 10)) + ', ' + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h >= 12 ? 'PM' : 'AM');
  }
  function money(n) {
    n = Number(n) || 0;
    var neg = n < 0; n = Math.abs(n);
    var s = n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    return (neg ? '−' : '') + '₹' + s;
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }
  var AV_COLORS = ['#1e3a5f', '#0e7490', '#7c3aed', '#b45309', '#0f766e', '#be185d', '#4338ca', '#15803d', '#b91c1c', '#4d7c0f'];
  function avatar(name, size, colorSeed) {
    var i = 0; String(name || '').split('').forEach(function (c) { i = (i + c.charCodeAt(0)) % AV_COLORS.length; });
    var c = AV_COLORS[colorSeed != null ? colorSeed % AV_COLORS.length : i];
    return '<span class="cm-avatar" style="width:' + (size || 34) + 'px;height:' + (size || 34) + 'px;background:' + c + ';font-size:' + Math.max(11, Math.round((size || 34) * 0.36)) + 'px">' + esc(initials(name)) + '</span>';
  }
  function daysLeft(dateStr) {
    var d = new Date(dateStr + 'T00:00:00') - new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00');
    return Math.round(d / 86400000);
  }
  function relDays(dateStr) {
    var n = -daysLeft(dateStr);
    if (n === 0) return 'Today';
    if (n === 1) return 'Yesterday';
    if (n < 30) return n + ' days ago';
    if (n < 365) return Math.round(n / 30) + ' mo ago';
    return Math.round(n / 365) + ' yr ago';
  }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }

  /* ---------- getters ---------- */
  var get = {
    courses: function () { return DB.courses; },
    course: function (id) { return DB.courses.find(function (c) { return c.id === id; }) || {}; },
    alcs: function () { return DB.alcs; },
    alc: function (id) { return DB.alcs.find(function (a) { return a.id === id; }) || {}; },
    students: function () { return DB.students; },
    student: function (id) { return DB.students.find(function (s) { return s.id === id; }) || {}; },
    exams: function () { return DB.exams; },
    exam: function (id) { return DB.exams.find(function (e) { return e.id === id; }) || {}; },
    questions: function () { return DB.questions; },
    certificates: function () { return DB.certificates; },
    transactions: function () { return DB.transactions; },
    plans: function () { return DB.plans; },
    plan: function (id) { return DB.plans.find(function (p) { return p.id === id; }) || {}; },
    blogs: function () { return DB.blogs; },
    blog: function (id) { return DB.blogs.find(function (b) { return b.id === id; }) || {}; },
    gallery: function () { return DB.gallery; },
    testimonials: function () { return DB.testimonials; },
    notices: function () { return DB.notices; },
    faqs: function () { return DB.faqs; },
    enquiries: function () { return DB.enquiries; },
    banners: function () { return DB.banners; },
    receipts: function () { return DB.receipts; },
    examRegistrations: function () { return DB.examRegistrations; },
    subscriptions: function () { return DB.subscriptions; },
    subFor: function (alcId) { return DB.subscriptions.find(function (s) { return s.alcId === alcId; }) || {}; },
    templates: function () { return DB.certificateTemplates; },
    template: function (id) { return DB.certificateTemplates.find(function (t) { return t.id === id; }) || DB.certificateTemplates[0]; },
    charge: function (code) { var c = DB.charges.find(function (x) { return x.code === code; }); return c ? c.amount : 0; },
    charges: function () { return DB.charges; },
    notifications: function () { return DB.notifications; },
    changeLog: function () { return DB.changeLog; },
    alcStudents: function (alcId) { return DB.students.filter(function (s) { return s.alcId === alcId; }); },
    alcTxns: function (alcId) { return DB.transactions.filter(function (t) { return t.alcId === alcId; }); },
    studentExamRegs: function (studentId) { return DB.examRegistrations.filter(function (r) { return r.studentId === studentId; }); },
    studentCerts: function (studentId) { return DB.certificates.filter(function (c) { return c.studentId === studentId; }); },
    studentReceipts: function (studentId) { return DB.receipts.filter(function (r) { return r.studentId === studentId; }); }
  };

  /* ---------- mutations ---------- */
  function nextId(prefix, arr, pad) {
    var n = arr.length + 1, id;
    do { id = prefix + String(n).padStart(pad || 3, '0'); n++; } while (arr.some(function (x) { return x.id === id; }));
    return id;
  }

  function nextRegNo() {
    var max = 0;
    DB.students.forEach(function (s) {
      var m = /(\d+)$/.exec(s.regNo || ''); if (m) max = Math.max(max, +m[1]);
    });
    return 'CAMMS/2026/' + (max + 3);
  }

  function addStudent(data) {
    var s = {
      id: nextId('stu-', DB.students),
      regNo: nextRegNo(),
      name: data.name, father: data.father || '—', mother: data.mother || '—',
      gender: data.gender || 'Male', dob: data.dob || '2004-01-01',
      phone: data.phone || '', email: data.email || '',
      address: data.address || '',
      alcId: data.alcId, courseId: data.courseId,
      status: 'Active', regDate: new Date().toISOString().slice(0, 10),
      feeTotal: data.feeTotal || get.course(data.courseId).fee || 0,
      feePaid: data.feePaid || 0,
      attempts: 0, marks: null, pass: false, certStatus: 'Not eligible',
      examDate: null, docs: data.docs || { photo: true, aadhaar: true, marksheet: false, signature: true },
      duplicate: DB.students.some(function (x) { return x.phone && x.phone === data.phone; }),
      progress: 0, lastActive: new Date().toISOString().slice(0, 10)
    };
    DB.students.unshift(s);
    var alc = get.alc(data.alcId);
    if (alc.id) alc.students = (alc.students || 0) + 1;
    DB.changeLog.unshift({
      id: nextId('log-', DB.changeLog, 0), at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      who: alc.name || 'Admin', what: 'Student registered — ' + s.name + ' (' + s.regNo + ')', module: 'Students'
    });
    save();
    return s;
  }

  function addALC(data) {
    var a = {
      id: nextId('alc-', DB.alcs, 2),
      name: data.name, code: data.code || data.name.slice(0, 4).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000),
      owner: data.owner, city: data.city, state: data.state || 'Jharkhand', status: 'Active',
      plan: data.plan || 'Quarterly', wallet: 0, coursesAssigned: (data.courseIds || []).length,
      students: 0, phone: data.phone, email: data.email,
      address: data.address || data.city, joined: new Date().toISOString().slice(0, 10),
      expiry: data.expiry || daysAhead((get.plans().find(function (p) { return p.name === (data.plan || 'Quarterly'); }) || {}).months),
      lastRecharge: null, totalRecharged: 0, totalDeducted: 0,
      ownerKyc: 'Pending', docs: data.docs || [], documentPending: true
    };
    DB.alcs.unshift(a);
    var plan = DB.plans.find(function (p) { return p.name === a.plan; }) || DB.plans[1];
    DB.subscriptions.unshift({
      id: nextId('sub-', DB.subscriptions), alcId: a.id, planId: plan.id, plan: plan.name,
      start: a.joined, expiry: a.expiry, status: 'Active', price: plan.price, months: plan.months
    });
    DB.changeLog.unshift({
      id: nextId('log-', DB.changeLog, 0), at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      who: 'Super Admin', what: 'ALC added — ' + a.name + ' (' + a.code + ')', module: 'ALC'
    });
    save();
    return a;
  }

  function daysAhead(months) {
    var d = new Date(); d.setMonth(d.getMonth() + (months || 3));
    return d.toISOString().slice(0, 10);
  }

  function updateALC(id, patch) {
    var a = get.alc(id); if (!a.id) return null;
    Object.keys(patch).forEach(function (k) { a[k] = patch[k]; });
    save(); return a;
  }

  function txnRef() {
    return 'TXN' + String(80421 + DB.transactions.length + Math.floor(Math.random() * 900));
  }

  /** Deduct (or credit) wallet. Returns {ok, balance, txn} */
  function walletMove(alcId, amount, type, purpose) {
    var alc = get.alc(alcId);
    if (!alc.id) return { ok: false, msg: 'Centre not found.' };
    amount = Number(amount) || 0;
    if (type === 'Debit') {
      if ((alc.wallet || 0) < amount) {
        return { ok: false, msg: 'Insufficient wallet balance. Available ' + money(alc.wallet) + ', required ' + money(amount) + '.' };
      }
      alc.wallet -= amount;
      alc.totalDeducted = (alc.totalDeducted || 0) + amount;
    } else {
      alc.wallet += amount;
      alc.totalRecharged = (alc.totalRecharged || 0) + amount;
      alc.lastRecharge = new Date().toISOString().slice(0, 10);
    }
    var t = {
      id: txnRef(), alcId: alcId, amount: amount, type: type, purpose: purpose,
      date: new Date().toISOString().slice(0, 10), status: 'Success', balance: alc.wallet
    };
    DB.transactions.unshift(t);
    save();
    return { ok: true, balance: alc.wallet, txn: t };
  }

  function registerExam(examId, studentId, alcId) {
    var reg = {
      id: nextId('reg-', DB.examRegistrations, 2), examId: examId, studentId: studentId, alcId: alcId,
      status: 'Registered', marks: null, date: get.exam(examId).date, attempts: 0
    };
    DB.examRegistrations.unshift(reg);
    var exam = get.exam(examId); exam.attempts = (exam.attempts || 0) + 1;
    save(); return reg;
  }

  function requestCertificate(studentId, alcId) {
    var s = get.student(studentId);
    var cert = {
      id: nextId('cert-', DB.certificates),
      certNo: 'CAMMS/CERT/2026/' + (3100 + DB.certificates.length * 13),
      studentId: studentId, name: s.name, courseId: s.courseId, alcId: alcId,
      issueDate: null, status: 'Pending', templateId: 'tpl-01', marks: s.marks
    };
    DB.certificates.unshift(cert);
    s.certStatus = 'Pending';
    save(); return cert;
  }

  function issueCertificate(certId) {
    var c = DB.certificates.find(function (x) { return x.id === certId; }); if (!c) return null;
    c.status = 'Issued'; c.issueDate = new Date().toISOString().slice(0, 10);
    var s = get.student(c.studentId); if (s.id) s.certStatus = 'Issued';
    save(); return c;
  }

  function recordReceipt(studentId, alcId, amount, mode, note) {
    var r = {
      id: 'RCPT-' + (1042 + DB.receipts.length + 1),
      studentId: studentId, alcId: alcId, amount: Number(amount) || 0,
      date: new Date().toISOString().slice(0, 10), mode: mode || 'Cash',
      ref: (mode || 'CASH').toUpperCase().slice(0, 4) + '/' + Math.floor(100000 + Math.random() * 899999)
    };
    DB.receipts.unshift(r);
    var s = get.student(studentId);
    if (s.id) { s.feePaid = Math.min(s.feeTotal, (s.feePaid || 0) + r.amount); }
    save(); return r;
  }

  function renewSubscription(alcId, planId) {
    var plan = get.plan(planId); var a = get.alc(alcId); var sub = get.subFor(alcId);
    var start = new Date();
    var expiry = new Date(); expiry.setMonth(expiry.getMonth() + (plan.months || 3));
    if (sub) {
      sub.planId = plan.id; sub.plan = plan.name; sub.start = start.toISOString().slice(0, 10);
      sub.expiry = expiry.toISOString().slice(0, 10); sub.status = 'Active'; sub.price = plan.price; sub.months = plan.months;
    }
    a.plan = plan.name; a.expiry = expiry.toISOString().slice(0, 10);
    if (a.status === 'Expired') a.status = 'Active';
    DB.changeLog.unshift({
      id: nextId('log-', DB.changeLog, 0), at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      who: a.name, what: 'Subscription renewed — ' + plan.name + ' (' + money(plan.price) + ')', module: 'Subscriptions'
    });
    save(); return sub;
  }

  function addEnquiry(data) {
    var e = {
      id: nextId('enq-', DB.enquiries, 0), name: data.name, email: data.email,
      phone: data.phone || '', course: data.course || '',
      subject: data.subject || 'General enquiry', message: data.message,
      date: new Date().toISOString().slice(0, 10), read: false
    };
    DB.enquiries.unshift(e); save(); return e;
  }

  function markNotificationRead(id) {
    var n = DB.notifications.find(function (x) { return x.id === id; }); if (n) { n.read = true; save(); }
  }

  function addChangeLog(what, module) {
    DB.changeLog.unshift({
      id: nextId('log-', DB.changeLog, 0), at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      who: (getSession() || {}).name || 'Super Admin', what: what, module: module || 'System'
    });
    save();
  }

  /* ---------- status badge ---------- */
  function badge(status) {
    var s = String(status || '').toLowerCase();
    var cls = 'badge-pending';
    if (/active|issued|success|completed|pass|paid|approved|published|verified|read|present/.test(s)) cls = 'badge-active';
    else if (/expired|failed|fail|revoked|danger|absent/.test(s)) cls = 'badge-expired';
    else if (/suspended|pending|low|draft|unread|partial/.test(s)) cls = 'badge-suspended';
    else if (/scheduled|registered|upcoming|info|new/.test(s)) cls = 'badge-pending';
    else if (/inactive|archived|na|not eligible/.test(s)) cls = 'badge-muted';
    return '<span class="badge-status ' + cls + '">' + esc(status || '—') + '</span>';
  }

  /* ---------- toast ---------- */
  function stack() {
    var s = $('#cm-toast-stack');
    if (!s) { s = document.createElement('div'); s.id = 'cm-toast-stack'; s.className = 'cm-toast-stack'; document.body.appendChild(s); }
    return s;
  }
  function toast(msg, type) {
    type = type || 'success';
    var icons = { success: '✓', error: '✕', info: 'i', warn: '!' };
    var el = document.createElement('div');
    el.className = 'cm-toast cm-toast-' + type;
    el.innerHTML = '<span class="cm-toast-ic">' + (icons[type] || 'i') + '</span><span style="flex:1;line-height:1.4">' + esc(msg) + '</span><button type="button" style="background:none;border:0;color:#fff;opacity:.75;font-size:16px;cursor:pointer;padding:0 0 0 8px;line-height:1" aria-label="Close" onclick="this.parentElement.remove()">&times;</button>';
    stack().appendChild(el);
    setTimeout(function () {
      if (el.parentNode) {
        el.classList.add('out');
        setTimeout(function () { if (el.parentNode) el.remove(); }, 320);
      }
    }, 3200);
  }

  /* ---------- modal ---------- */
  var openModals = [];
  function modal(opts) {
    opts = opts || {};
    var back = document.createElement('div');
    back.className = 'cm-modal-backdrop' + (opts.className ? ' ' + opts.className : '');
    var size = opts.size === 'lg' ? ' cm-modal-lg' : opts.size === 'xl' ? ' cm-modal-xl' : opts.size === 'sm' ? ' cm-modal-sm' : '';
    back.innerHTML =
      '<div class="cm-modal' + size + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || 'Dialog') + '">' +
        '<div class="cm-modal-head"><h3 class="cm-modal-title">' + (opts.title || '') + '</h3>' +
          '<button type="button" class="cm-modal-x" aria-label="Close">&times;</button></div>' +
        '<div class="cm-modal-body">' + (opts.body || '') + '</div>' +
        (opts.footer === null ? '' : '<div class="cm-modal-foot">' + (opts.footer || '<button class="btn btn-light" data-close>Close</button>') + '</div>') +
      '</div>';
    document.body.appendChild(back);
    requestAnimationFrame(function () { back.classList.add('open'); });
    document.body.classList.add('cm-modal-open');
    if (window.lenis) window.lenis.stop();
    var api = {
      el: back,
      body: back.querySelector('.cm-modal-body'),
      close: function () {
        back.classList.remove('open');
        setTimeout(function () { back.remove(); }, 220);
        openModals = openModals.filter(function (m) { return m !== api; });
        if (!openModals.length) {
          document.body.classList.remove('cm-modal-open');
          if (window.lenis) window.lenis.start();
        }
      }
    };
    openModals.push(api);
    back.addEventListener('click', function (e) {
      if (e.target === back || e.target.closest('[data-close]')) api.close();
    });
    if (opts.onOpen) opts.onOpen(api);
    return api;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openModals.length) { openModals[openModals.length - 1].close(); }
  });

  /** Confirm & Pay dialog used before every charged action. */
  function confirmPay(cfg, onConfirm) {
    var bal = Number(cfg.balance) || 0, amt = Number(cfg.amount) || 0;
    var after = bal - amt;
    var ok = after >= 0;
    var m = modal({
      title: 'Confirm &amp; Pay',
      size: 'sm',
      body:
        '<div class="pay-dialog">' +
          '<div class="pay-icon' + (ok ? '' : ' low') + '">' + (ok ? '₹' : '!') + '</div>' +
          '<p class="pay-lead">' + (cfg.lead || 'This action will deduct from your wallet.') + '</p>' +
          '<div class="pay-rows">' +
            '<div class="pay-row"><span>' + esc(cfg.item || 'Charge') + '</span><b>' + money(amt) + '</b></div>' +
            '<div class="pay-row"><span>Current balance</span><b>' + money(bal) + '</b></div>' +
            '<div class="pay-row after"><span>Balance after</span><b class="' + (ok ? 'pos' : 'neg') + '">' + money(Math.max(after, 0)) + '</b></div>' +
          '</div>' +
          (ok ? '' : '<div class="pay-warn">Insufficient balance. Please recharge your wallet to continue.</div>') +
        '</div>',
      footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-success" id="payOk"' + (ok ? '' : ' disabled') + '>Confirm &amp; Pay ' + money(amt) + '</button>'
    });
    if (onConfirm) {
      var btn = m.el.querySelector('#payOk');
      if (btn) btn.addEventListener('click', function () { if (ok) { m.close(); onConfirm(); } });
    }
    return m;
  }

  /* ---------- lightweight DataTable ---------- */
  /**
   * CMTable(node, {columns, data, pageLength, empty, rowClass, onRow})
   * column: {key,label,render(row),sort(a,b),className,width}
   */
  function CMTable(node, cfg) {
    var state = { page: 1, sortKey: null, sortDir: 1, q: '' };
    var pageLength = cfg.pageLength || 10;
    function filtered() {
      var d = cfg.data || [];
      if (state.q) {
        var q = state.q.toLowerCase();
        d = d.filter(function (row) {
          return Object.keys(row).some(function (k) {
            var v = row[k];
            return v != null && typeof v !== 'object' && String(v).toLowerCase().indexOf(q) > -1;
          });
        });
      }
      if (state.sortKey) {
        var col = cfg.columns.find(function (c) { return c.key === state.sortKey; });
        d = d.slice().sort(function (a, b) {
          if (col && col.sort) return col.sort(a, b) * state.sortDir;
          var av = a[state.sortKey], bv = b[state.sortKey];
          if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * state.sortDir;
          return String(av == null ? '' : av).localeCompare(String(bv == null ? '' : bv)) * state.sortDir;
        });
      }
      return d;
    }
    function render() {
      var rows = filtered();
      var pages = Math.max(1, Math.ceil(rows.length / pageLength));
      if (state.page > pages) state.page = pages;
      var start = (state.page - 1) * pageLength;
      var slice = rows.slice(start, start + pageLength);
      var thead = '<thead><tr>' + cfg.columns.map(function (c) {
        var arrow = state.sortKey === c.key ? (state.sortDir === 1 ? '▲' : '▼') : '';
        return '<th class="' + (c.sort !== false ? 'sortable' : '') + ' ' + (c.className || '') + '"' + (c.sort !== false ? ' data-sort="' + c.key + '"' : '') + (c.width ? ' style="width:' + c.width + '"' : '') + '>' + c.label + ' <span class="sort-ar">' + arrow + '</span></th>';
      }).join('') + '</tr></thead>';
      var tbody = '<tbody>' + (slice.length ? slice.map(function (row, i) {
        var cls = cfg.rowClass ? cfg.rowClass(row) : '';
        return '<tr data-id="' + esc(row.id || '') + '" class="' + cls + '">' + cfg.columns.map(function (c) {
          return '<td data-label="' + esc(String(c.label).replace(/<[^>]+>/g, '')) + '" class="' + (c.className || '') + '">' + (c.render ? c.render(row) : esc(row[c.key])) + '</td>';
        }).join('') + '</tr>';
      }).join('') : '<tr class="empty-row"><td colspan="' + cfg.columns.length + '">' + (cfg.empty || 'No records found.') + '</td></tr>') + '</tbody>';
      var from = rows.length ? start + 1 : 0, to = Math.min(start + pageLength, rows.length);
      var pager = '<div class="cm-table-foot"><div class="cm-table-info">Showing <b>' + from + '–' + to + '</b> of <b>' + rows.length + '</b></div><div class="cm-pager">';
      pager += '<button type="button" class="pg" data-pg="prev"' + (state.page === 1 ? ' disabled' : '') + ' aria-label="Previous">‹</button>';
      for (var p = 1; p <= pages; p++) {
        if (pages > 7 && p > 2 && p < pages - 1 && Math.abs(p - state.page) > 1) {
          if (p === 3 || p === pages - 2) pager += '<span class="pg-dots">…</span>';
          continue;
        }
        pager += '<button type="button" class="pg' + (p === state.page ? ' active' : '') + '" data-pg="' + p + '">' + p + '</button>';
      }
      pager += '<button type="button" class="pg" data-pg="next"' + (state.page === pages ? ' disabled' : '') + ' aria-label="Next">›</button></div></div>';
      node.innerHTML = '<div class="cm-table-scroll"><table class="cm-table">' + thead + tbody + '</table></div>' + pager;
      $$('th.sortable', node).forEach(function (th) {
        th.addEventListener('click', function () {
          var k = th.getAttribute('data-sort');
          if (state.sortKey === k) state.sortDir *= -1; else { state.sortKey = k; state.sortDir = 1; }
          render();
        });
      });
      $$('.cm-pager .pg', node).forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-pg');
          if (v === 'prev') state.page--; else if (v === 'next') state.page++; else state.page = +v;
          render();
        });
      });
      if (cfg.onRow) {
        $$('tbody tr[data-id]', node).forEach(function (tr) {
          tr.style.cursor = 'pointer';
          tr.addEventListener('click', function (e) {
            if (e.target.closest('button,a,input,select')) return;
            cfg.onRow(tr.getAttribute('data-id'));
          });
        });
      }
    }
    node.addEventListener('cm-search', function (e) { state.q = e.detail || ''; state.page = 1; render(); });
    render();
    return {
      setData: function (d) { cfg.data = d; state.page = 1; render(); },
      setQuery: function (q) { state.q = q; state.page = 1; render(); },
      refresh: render,
      rows: filtered
    };
  }
  /** wire a search input to any CMTable instance */
  function bindSearch(input, table) {
    if (!input) return;
    input.addEventListener('input', function () { table.setQuery(input.value.trim()); });
  }

  /* ---------- counters ---------- */
  function countUp(el, target, opts) {
    opts = opts || {};
    target = Number(target) || 0;
    var dur = opts.duration || 1500, start = performance.now(), prefix = opts.prefix || '', suffix = opts.suffix || '';
    var dec = opts.decimals || 0;
    function frame(t) {
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = target * eased;
      el.textContent = prefix + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN')) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function initCounters(scope) {
    var els = $$('[data-counter]', scope || document);
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { countUp(el, el.getAttribute('data-counter'), JSON.parse(el.getAttribute('data-counter-opts') || '{}')); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var opts = {};
          try { opts = JSON.parse(el.getAttribute('data-counter-opts') || '{}'); } catch (e) {}
          countUp(el, el.getAttribute('data-counter'), opts);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.35 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Chart.js wrapper with graceful fallback ---------- */
  var chartRegistry = {};
  function chart(canvasId, config) {
    var cv = document.getElementById(canvasId);
    if (!cv) return null;
    if (!window.Chart) {
      var wrap = cv.parentNode;
      if (!wrap.querySelector('.chart-fallback-note')) {
        cv.style.display = 'none';
        var note = document.createElement('div');
        note.className = 'chart-fallback-note';
        note.innerHTML = '<span>📊</span><p>Live chart needs the Chart.js CDN. Open this page over HTTP with internet access to see the interactive chart.</p>';
        wrap.appendChild(note);
      }
      return null;
    }
    if (chartRegistry[canvasId]) { chartRegistry[canvasId].destroy(); }
    var userOpts = config.options || {};
    var defaultPlugins = {
      legend: { labels: { font: { family: 'Inter', size: 12 }, color: '#475569', usePointStyle: true, boxWidth: 8 } }
    };
    var defaultScales = cv.dataset.noscales ? {} : {
      x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } } },
      y: { grid: { color: 'rgba(148,163,184,.16)' }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }, beginAtZero: true }
    };

    var finalOptions = {
      responsive: userOpts.responsive !== undefined ? userOpts.responsive : true,
      maintainAspectRatio: userOpts.maintainAspectRatio !== undefined ? userOpts.maintainAspectRatio : false,
      plugins: Object.assign({}, defaultPlugins, userOpts.plugins || {}),
      scales: cv.dataset.noscales ? {} : Object.assign({}, defaultScales, userOpts.scales || {})
    };

    chartRegistry[canvasId] = new window.Chart(cv.getContext('2d'), {
      type: config.type,
      data: config.data,
      options: finalOptions
    });
    return chartRegistry[canvasId];
  }

  /* ---------- CSV ---------- */
  function downloadCSV(filename, columns, rows) {
    var lines = [columns.map(function (c) { return '"' + String(c.label).replace(/"/g, '""') + '"'; }).join(',')];
    rows.forEach(function (r) {
      lines.push(columns.map(function (c) {
        var v = c.value ? c.value(r) : r[c.key];
        return '"' + String(v == null ? '' : v).replace(/<[^>]+>/g, '').replace(/"/g, '""') + '"';
      }).join(','));
    });
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename || 'export.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('CSV exported — ' + filename, 'success');
  }

  /* ---------- form validation ---------- */
  function validate(form, rules) {
    var ok = true;
    Array.prototype.forEach.call(form.querySelectorAll('.field-error'), function (e) { e.remove(); });
    Array.prototype.forEach.call(form.querySelectorAll('.is-invalid'), function (e) { e.classList.remove('is-invalid'); });
    Object.keys(rules).forEach(function (name) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      var r = rules[name];
      var v = (input.value || '').trim();
      var msg = '';
      if (r.required && !v) msg = r.label ? 'Please enter ' + r.label + '.' : 'This field is required.';
      else if (r.email && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Enter a valid email address.';
      else if (r.phone && v && !/^[6-9]\d{9}$/.test(v.replace(/\D/g, '').replace(/^91/, ''))) msg = 'Enter a valid 10-digit mobile number.';
      else if (r.min && v.length < r.min) msg = 'Enter at least ' + r.min + ' characters.';
      else if (r.radio) {
        var checked = form.querySelector('[name="' + name + '"]:checked');
        if (!checked) msg = r.label ? 'Please select ' + r.label + '.' : 'Please select an option.';
        if (msg) {
          var grp = form.querySelector('[name="' + name + '"]').closest('.choice-group') || form.querySelector('[name="' + name + '"]').parentNode;
          grp.classList.add('is-invalid');
          var em = document.createElement('div'); em.className = 'field-error'; em.textContent = msg; grp.appendChild(em);
          ok = false;
        }
        return;
      } else if (r.agree && !input.checked) msg = 'Please accept to continue.';
      if (msg) {
        ok = false;
        input.classList.add('is-invalid');
        var err = document.createElement('div'); err.className = 'field-error'; err.textContent = msg;
        input.parentNode.appendChild(err);
      }
    });
    return ok;
  }

  /* ---------- hash router (portal pages) ---------- */
  function router(routes, opts) {
    /* accept both CM.router({fallback:'x'}, cb) and CM.router(cb) */
    if (typeof routes === 'function' && opts === undefined) { opts = { onRoute: routes, fallback: '' }; }
    else if (typeof opts === 'function') { opts = { onRoute: opts, fallback: (routes && routes.fallback) || '' }; }
    opts = opts || {};
    if (opts.fallback === undefined) opts.fallback = '';
    function run() {
      var hash = (location.hash || opts.fallback || '').replace(/^#/, '');
      var key = hash.split('?')[0] || opts.fallback;
      var el = document.querySelector('[data-page="' + key + '"]');
      if (!el) el = document.querySelector('[data-page="' + opts.fallback + '"]');
      $$('[data-page]').forEach(function (p) { p.classList.toggle('active', p === el); });
      $$('.nav-item[data-nav]').forEach(function (n) {
        n.classList.toggle('active', n.getAttribute('data-nav') === (el ? el.getAttribute('data-page') : ''));
      });
      var titleEl = document.querySelector('[data-page-title]');
      if (titleEl && el) titleEl.textContent = el.getAttribute('data-title') || '';
      window.scrollTo({ top: 0 });
      document.dispatchEvent(new CustomEvent('cm:page', { detail: { page: el ? el.getAttribute('data-page') : key } }));
      if (opts.onRoute) opts.onRoute(el ? el.getAttribute('data-page') : key);
    }
    window.addEventListener('hashchange', run);
    run();
    return run;
  }
  function go(page) { location.hash = page; }

  /* ---------- sidebar ---------- */
  function initSidebar() {
    /* Single, idempotent, document-level handler. Handlers read the live DOM at
       click time, so it makes no difference when this is called relative to
       the topbar/sidebar being rendered. */
    if (window.__cmSidebarBound) return;
    window.__cmSidebarBound = true;

    function toggleSidebar() {
      var sb = document.querySelector('.sidebar');
      var main = document.querySelector('.main-wrap');
      if (!sb) return;
      if (window.innerWidth <= 860) {
        sb.classList.toggle('mobile-open');
        document.body.classList.toggle('sb-open');
      } else {
        sb.classList.toggle('collapsed');
        if (main) main.classList.toggle('sb-collapsed');
      }
    }
    function closeSidebar() {
      var sb = document.querySelector('.sidebar');
      if (sb) sb.classList.remove('mobile-open');
      document.body.classList.remove('sb-open');
    }

    document.addEventListener('click', function (e) {
      if (e.target.closest('#sidebarToggle')) { toggleSidebar(); return; }
      if (e.target.closest('#sbScrim')) { closeSidebar(); return; }
      if (window.innerWidth <= 860 && e.target.closest('.nav-item[data-nav]')) closeSidebar();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeSidebar();
    });
  }

  /* ---------- auth gates ---------- */
  function requireAuth(role) {
    var s = getSession();
    if (s && s.role === role) return s;
    if (window.__cmForceLogin) return null;
    // Render gate layout if page provides one
    var gate = document.querySelector('#loginGate');
    var app = document.querySelector('#appShell');
    if (gate) {
      gate.style.display = 'flex';
      if (app) app.style.display = 'none';
      initGate(role);
      return null;
    }
    return s;
  }

  function initGate(role) {
    var form = document.querySelector('#gateForm');
    if (!form) return;
    var who = role === 'admin' ? 'Super Admin' : role === 'alc' ? 'ALC Staff' : 'Student';
    var demo = document.querySelector('#gateDemoBtn');
    if (demo) {
      demo.addEventListener('click', function () {
        var email = form.querySelector('[name="gateEmail"]'), pass = form.querySelector('[name="gatePass"]');
        if (role === 'admin') email.value = 'admin@camms.in';
        else if (role === 'alc') email.value = 'alc@camms.in';
        else email.value = 'student@camms.in';
        pass.value = 'camms@123';
        toast('Demo credentials filled. Press Sign in.', 'info');
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (form.querySelector('[name="gateEmail"]').value || '').trim().toLowerCase();
      var pass = form.querySelector('[name="gatePass"]').value || '';
      var errors = [];
      if (!email) errors.push('Enter your email or ID.');
      if (pass.length < 6) errors.push('Password must be at least 6 characters.');
      if (errors.length) { toast(errors[0], 'error'); return; }
      var sess = null;
      if (role === 'admin') {
        if (email !== 'admin@camms.in') { toast('Unknown admin email. Use admin@camms.in for the demo.', 'error'); return; }
        sess = { role: 'admin', name: 'Super Admin', email: email, at: Date.now() };
      } else if (role === 'alc') {
        var alcSel = form.querySelector('[name="gateAlc"]');
        var alcId = alcSel ? alcSel.value : 'alc-01';
        if (email !== 'alc@camms.in' && email !== get.alc(alcId).email) { toast('Unknown centre email. Use alc@camms.in for the demo.', 'error'); return; }
        sess = { role: 'alc', name: get.alc(alcId).name, alcId: alcId, email: email, at: Date.now() };
      } else if (role === 'student') {
        if (email !== 'student@camms.in' && email !== get.student('stu-001').email) { toast('Unknown student email. Use student@camms.in for the demo.', 'error'); return; }
        sess = { role: 'student', name: get.student('stu-001').name, studentId: 'stu-001', email: email, at: Date.now() };
      }
      setSession(sess);
      toast('Signed in as ' + who + '.', 'success');
      setTimeout(function () { location.reload(); }, 500);
    });
  }

  function signOutAndReturn(target) {
    logout();
    location.href = target || ROOT + 'index.html';
  }

  /* ---------- misc ---------- */
  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }
  function progressBar(pct, tone) {
    return '<div class="cm-progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span class="cm-progress-fill ' + (tone || '') + '" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></div>';
  }
  function stars(r) {
    var full = Math.floor(r), half = r % 1 >= 0.5, out = '';
    for (var i = 0; i < full; i++) out += '★';
    if (half) out += '⯨';
    for (var j = full + (half ? 1 : 0); j < 5; j++) out += '☆';
    return out;
  }
  function copyText(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('Copied to clipboard.', 'success'); }, function () { toast('Copy failed.', 'error'); });
    else toast('Copy not supported in this browser.', 'warn');
  }
  function debounce(fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms || 250); };
  }

  window.CM = {
    DB: function () { return DB; },
    save: save, resetDB: resetDB,
    get: get, addStudent: addStudent, addALC: addALC, updateALC: updateALC,
    walletMove: walletMove, registerExam: registerExam, requestCertificate: requestCertificate,
    issueCertificate: issueCertificate, recordReceipt: recordReceipt, renewSubscription: renewSubscription,
    addEnquiry: addEnquiry, addChangeLog: addChangeLog, markNotificationRead: markNotificationRead,
    getSession: getSession, setSession: setSession, logout: logout,
    requireAuth: requireAuth, signOutAndReturn: signOutAndReturn,
    $: $, $$: $$, esc: esc, asset: asset,
    fmtDate: fmtDate, fmtDateTime: fmtDateTime, money: money, initials: initials, avatar: avatar,
    daysLeft: daysLeft, relDays: relDays, daysAgo: daysAgo,
    badge: badge, toast: toast, modal: modal, confirmPay: confirmPay,
    CMTable: CMTable, bindSearch: bindSearch,
    countUp: countUp, initCounters: initCounters,
    chart: chart, downloadCSV: downloadCSV, validate: validate,
    router: router, go: go, initSidebar: initSidebar,
    qs: qs, progressBar: progressBar, stars: stars, copyText: copyText, debounce: debounce,
    lsGet: lsGet, lsSet: lsSet,
    /* convenience aliases used by a few call sites */
    template: get.template, getChangeLog: get.changeLog
  };
})();
