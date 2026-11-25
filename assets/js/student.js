/* ============================================================
   CAMMS — Student portal + online exam engine (vanilla JS)
   ============================================================ */
(function () {
  'use strict';
  var CM = window.CM;
  var session = CM.requireAuth('student');
  if (!session) { if (!document.getElementById('loginGate')) location.href = '../index.html'; return; }
  var SID = session.studentId || 'stu-001';

  var tables = {};

  function fa(cls, extra) { return '<i class="fas ' + cls + (extra ? ' ' + extra : '') + '"></i>'; }

  function me() { return CM.get.student(SID); }
  function myCourse() { return CM.get.course(me().courseId); }
  function passed() { return !!me().pass; }
  function certFor() { return CM.get.studentCerts(SID)[0]; }

  /* ---------------- topbar ---------------- */
  function renderTopbar() {
    var el = document.getElementById('topbar');
    if (!el) return;
    el.innerHTML =
      '<button class="icon-btn" id="sidebarToggle" type="button" aria-label="Toggle sidebar"><i class="fas fa-bars"></i></button>' +
      '<div class="tb-title-group"><h1 class="tb-title" data-page-title>Overview</h1><div class="tb-sub" data-page-sub></div></div>' +
      '<div class="tb-page-actions" id="topbarActions"></div>' +
      '<div class="tb-actions">' +
        '<button class="icon-btn" id="notifBtn" type="button" aria-label="Notifications"><i class="fas fa-bell"></i><span class="dot-live"></span></button>' +
        '<button class="tb-user" id="userBtn" type="button">' + CM.avatar(me().name, 32) + '<div><b>' + CM.esc(me().name) + '</b><small>' + me().regNo + '</small></div><span style="color:var(--text-muted);font-size:10px">▾</span></button>' +
      '</div>' +
      '<div class="notif-panel" id="notifPanel"><div class="np-head"><span>Notifications</span><span class="chip purple">' + CM.get.notifications().length + '</span></div>' +
        CM.get.notifications().map(function (n) { return '<div class="notif-item' + (n.read ? '' : ' unread') + '"><span class="ni" style="background:#faf5ff;color:#9333ea"><i class="fas fa-bell"></i></span><div>' + CM.esc(n.text) + '<span class="time">' + CM.relDays(n.date) + '</span></div></div>'; }).join('') +
      '</div>' +
      '<div class="dropdown-menu-cm" id="userMenu"><div class="dd-sec">' + CM.esc(me().regNo) + '</div>' +
        '<a href="#stu-profile"><i class="fas fa-user"></i> My profile</a><a href="#stu-fees"><i class="fas fa-indian-rupee-sign"></i> Fees &amp; receipts</a><a href="#stu-certs"><i class="fas fa-certificate"></i> Certificates</a>' +
        '<div class="divider"></div><a href="../alc/index.html"><i class="fas fa-building"></i> ALC dashboard</a><a href="../index.html"><i class="fas fa-globe"></i> Public website</a>' +
        '<div class="divider"></div><button type="button" id="signOutBtn">⎋ Sign out</button></div>';
    var nb = document.getElementById('notifBtn'), np = document.getElementById('notifPanel');
    nb.addEventListener('click', function (e) { e.stopPropagation(); np.classList.toggle('open'); document.getElementById('userMenu').classList.remove('open'); });
    var ub = document.getElementById('userBtn'), um = document.getElementById('userMenu');
    ub.addEventListener('click', function (e) { e.stopPropagation(); um.classList.toggle('open'); np.classList.remove('open'); });
    document.addEventListener('click', function () { np.classList.remove('open'); um.classList.remove('open'); });
    document.getElementById('signOutBtn').addEventListener('click', function () { CM.signOutAndReturn('../index.html'); });
    document.getElementById('sideLogout').addEventListener('click', function () { CM.signOutAndReturn('../index.html'); });
    document.getElementById('sideName').textContent = me().name;
    document.getElementById('sideRole').textContent = me().regNo;
    var av = document.getElementById('sideAvatar'); av.textContent = CM.initials(me().name); av.style.background = '#9333ea';
    if (window.gsap) window.gsap.from('.nav-item', { opacity: 0, x: -26, stagger: 0.012, duration: 0.28, ease: 'power2.out' });
  }

  /* ---------------- overview ---------------- */
  function renderOverview() {
    var s = me();
    var a = CM.get.alc(s.alcId);
    document.getElementById('stuHello').innerHTML = 'Hello, ' + s.name.split(' ')[0] + ' ' + '<span class="wave">👋</span>';
    document.getElementById('stuAvatarBig').textContent = CM.initials(s.name);
    document.getElementById('stuNameBig').textContent = s.name;
    document.getElementById('stuRegBig').textContent = s.regNo;
    document.getElementById('stuAlcBig').textContent = a.name;
    document.getElementById('stuCourseBig').textContent = myCourse().name;
    document.getElementById('stuFeeBig').textContent = CM.money(s.feeTotal) + ' (' + CM.money(s.feeTotal - s.feePaid) + ' due)';
    document.getElementById('stuRegDateBig').textContent = CM.fmtDate(s.regDate);
    document.getElementById('stuStatusBig').innerHTML = CM.badge(s.status);

    document.getElementById('progressCard1').innerHTML =
      '<div class="d-flex justify-between align-center mb-2"><h4 style="margin:0">' + CM.esc(myCourse().name) + '</h4><span class="chip purple" style="font-size:10px">In progress</span></div>' +
      '<div class="cp-meta"><span>Course completion</span><b>' + s.progress + '%</b></div>' +
      CM.progressBar(s.progress, 'purple') +
      '<div class="tiny text-muted-2 mt-2" style="margin-top:8px">' + myCourse().duration + ' · ' + myCourse().hours + ' hours · next: ' + (myCourse().syllabus[Math.min(myCourse().syllabus.length - 1, Math.floor(s.progress / 33))] || {}).title + '</div>';

    /* second card: fee progress */
    var pct = Math.round(s.feePaid / s.feeTotal * 100);
    document.getElementById('progressCard2').innerHTML =
      '<div class="d-flex justify-between align-center mb-2"><h4 style="margin:0">Fee clearance</h4><span class="chip ' + (pct === 100 ? 'green' : 'accent') + '" style="font-size:10px">' + (pct === 100 ? 'Cleared' : 'Partial') + '</span></div>' +
      '<div class="cp-meta"><span>Paid ' + CM.money(s.feePaid) + ' of ' + CM.money(s.feeTotal) + '</span><b>' + pct + '%</b></div>' +
      CM.progressBar(pct, pct === 100 ? 'green' : 'amber') +
      '<div class="tiny text-muted-2 mt-2" style="margin-top:8px">Balances are recorded by your centre. <a href="#stu-fees">View receipts →</a></div>';

    var paper = CM.DB().demoPaper;
    document.getElementById('upcomingExam').innerHTML =
      '<div class="exam-tile" style="border:0;padding:0">' +
        '<div class="et-date"><b>' + new Date(paper.dateOverride || Date.now() + 2 * 86400000).getDate() + '</b><span>' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][new Date(Date.now() + 2 * 86400000).getMonth()] + '</span></div>' +
        '<div style="flex:1"><b style="font-size:13.5px">' + CM.esc(paper.title) + '</b><div class="tiny text-muted-2">' + paper.duration + ' minutes · ' + paper.questions + ' MCQ questions · pass mark ' + paper.passMark + '%</div></div>' +
        '<a class="btn btn-purple btn-sm" href="#stu-exams">View &amp; start →</a>' +
      '</div>';
    var left = CM.daysLeft(new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));
    document.getElementById('countdownChip').textContent = '<i class="fas fa-hourglass-half"></i> In ' + Math.max(1, left) + ' days';

    var lr = document.getElementById('latestResult');
    lr.innerHTML = s.attempts ? '<div class="d-flex align-center gap-2 flex-wrap"><span class="result-badge ' + (s.pass ? 'pass' : 'fail') + '">' + (s.pass ? 'PASS ✓' : 'FAIL ✕') + '</span><b style="font-family:var(--font-head);font-size:22px">' + s.marks + '<span style="font-size:12px;color:var(--text-muted)">/100</span></b></div>' +
      '<div class="tiny text-muted-2 mt-2">' + CM.esc(myCourse().name) + ' · published ' + CM.fmtDate(s.examDate) + '</div>' +
      '<a class="btn-link" href="#stu-results" style="margin-top:8px;display:inline-block">Full result →</a>'
      : '<div class="tiny text-muted-2">No results published yet.</div>';

    var cert = certFor();
    document.getElementById('certStatusBox').innerHTML = cert ?
      '<div class="d-flex align-center gap-2"><span style="font-size:22px"><i class="fas fa-certificate"></i></span><div><b style="font-size:13px">' + cert.certNo + '</b><div class="tiny text-muted-2">' + CM.fmtDate(cert.issueDate) + '</div></div></div>' +
      '<div class="mt-2" style="margin-top:10px">' + CM.badge(cert.status) + '</div>' +
      (cert.status === 'Issued' ? '<a class="btn btn-purple btn-sm w-100 mt-2" href="#stu-certs" style="margin-top:10px">Download certificate</a>' : '<div class="tiny text-muted-2 mt-2">Your centre has requested issuance — awaiting admin.</div>')
      : (passed() ? '<div class="tiny text-muted-2">You are eligible. Ask your centre to request the certificate.</div><div class="mt-2">' + CM.badge('Eligible') + '</div>' : '<div class="tiny text-muted-2">Certificate unlocks after you pass the assessment.</div><div class="mt-2">' + CM.badge('Not eligible') + '</div>');

    /* receipts */
    var receipts = CM.get.studentReceipts(SID);
    document.getElementById('ovReceipts').innerHTML = receipts.length ? '<table class="cm-table"><tbody>' + receipts.slice(0, 4).map(function (r) {
      return '<tr><td><div class="cell-main">' + r.id + '</div><div class="cell-sub">' + r.mode + ' · ' + CM.fmtDate(r.date) + '</div></td><td style="text-align:right"><b>' + CM.money(r.amount) + '</b><div class="tiny text-muted-2">' + r.ref + '</div></td></tr>';
    }).join('') + '</tbody></table>' : '<div class="empty-state" style="padding:24px"><div class="ic"><i class="fas fa-receipt"></i></div>No receipts yet.</div>';

    document.getElementById('ovNotices').innerHTML = CM.get.notices().slice(0, 4).map(function (n) {
      return '<div class="activity-item"><span class="ai" style="background:#faf5ff;color:#9333ea"><i class="fas fa-bell"></i></span><div><b style="font-size:12.5px;font-weight:500">' + CM.esc(n.text) + '</b><small>' + CM.relDays(n.date) + '</small></div></div>';
    }).join('');
  }

  /* ---------------- profile ---------------- */
  function renderProfile() {
    var s = me();
    document.getElementById('profAvatar').textContent = CM.initials(s.name);
    document.getElementById('profName').textContent = s.name;
    document.getElementById('profReg').textContent = s.regNo;
    document.getElementById('spPhone').value = s.phone;
    document.getElementById('spEmail').value = s.email;
    document.getElementById('spAddress').value = s.address;
    document.getElementById('spDob').value = s.dob;
    document.getElementById('spGender').value = s.gender;
    document.getElementById('stuDocs').innerHTML = Object.keys(s.docs).map(function (k) {
      return '<div class="d-flex justify-between align-center" style="padding:8px 0;border-bottom:1px dashed #f3e8ff;font-size:12.5px"><span style="text-transform:capitalize">' + k + '</span>' + CM.badge(s.docs[k] ? 'Verified' : 'Pending') + '</div>';
    }).join('');
    var a = CM.get.alc(s.alcId);
    document.getElementById('alcAssoc').innerHTML = '<div class="d-flex gap-2 align-center">' + CM.avatar(a.name, 38) + '<div><b style="font-size:13px">' + CM.esc(a.name) + '</b><div class="tiny text-muted-2">' + a.code + ' · ' + a.city + '</div></div></div>' +
      '<div class="mt-2" style="margin-top:10px">' + CM.badge(a.status) + ' <span class="chip green" style="font-size:10px">Associated since ' + CM.fmtDate(s.regDate) + '</span></div>';
    var sp = document.getElementById('saveProfile');
    if (sp && !sp.dataset.wired) {
      sp.dataset.wired = '1';
      sp.addEventListener('click', function () {
        if (!/^[6-9]\d{9}$/.test(document.getElementById('spPhone').value.replace(/\D/g, '').replace(/^91/, ''))) { CM.toast('Enter a valid 10-digit mobile number.', 'error'); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(document.getElementById('spEmail').value)) { CM.toast('Enter a valid email address.', 'error'); return; }
        s.phone = document.getElementById('spPhone').value;
        s.email = document.getElementById('spEmail').value;
        s.address = document.getElementById('spAddress').value;
        CM.save(); CM.toast('Profile updated.', 'success');
      });
      document.getElementById('correctionBtn').addEventListener('click', function () {
        CM.modal({
          title: 'Request a correction', size: 'sm',
          body: '<p class="tiny text-muted-2">Name, date of birth and gender changes require admin approval and may trigger certificate reissue.</p>' +
            '<label class="form-label">Field</label><select class="form-select mb-2" id="corrField"><option>Full name</option><option>Date of birth</option><option>Gender</option><option>Photo</option></select>' +
            '<label class="form-label">Reason</label><textarea class="form-control" id="corrMsg" rows="3" placeholder="Explain the correction needed…"></textarea>',
          footer: '<button class="btn btn-light" data-close>Cancel</button><button class="btn btn-purple" id="corrSend">Submit request</button>'
        }).el.querySelector('#corrSend').addEventListener('click', function () {
          document.querySelectorAll('.cm-modal-backdrop.open').forEach(function (el) { el.remove(); });
          document.body.classList.remove('cm-modal-open');
          CM.toast('Correction request sent to your centre and admin.', 'success');
        });
      });
    }
  }

  /* ---------------- courses ---------------- */
  function renderCourses() {
    var s = me(), c = myCourse();
    document.getElementById('stuCourseCards').innerHTML =
      '<div class="col-lg-7"><div class="course-card" style="border-color:#ede9fe"><div class="cc-thumb"><img src="../' + c.cover + '" alt="' + CM.esc(c.name) + '"><div class="cc-badges"><span class="cc-cat">' + CM.esc(c.cat) + '</span></div><span class="cc-dur">⏱ ' + c.duration + '</span></div>' +
        '<div class="cc-body"><h3 class="cc-title">' + CM.esc(c.name) + '</h3><div class="cc-meta"><span><i class="fas fa-user-graduate"></i> ' + CM.esc(c.eligibility) + '</span><span><i class="fas fa-book-open"></i> ' + c.hours + ' hrs</span><span>🏷 ' + c.code + '</span></div>' +
        '<div class="cp-meta" style="margin-top:10px"><span>Progress</span><b>' + s.progress + '%</b></div>' + CM.progressBar(s.progress, 'purple') +
        '<div class="cc-foot"><a class="btn btn-light btn-sm" href="../course-detail.html?id=' + c.id + '" target="_blank" rel="noopener">Course page ↗</a><a class="btn btn-purple btn-sm" href="#stu-exams">Take exam</a></div></div></div></div>' +
      '<div class="col-lg-5"><div class="cm-card" style="padding:20px;border-color:#ede9fe;height:100%"><h4 style="font-size:14px;margin-bottom:12px">What you will learn</h4><ul class="check-list" style="margin:0;gap:10px">' +
        c.outcomes.map(function (o) { return '<li><span class="ck">✓</span><span>' + CM.esc(o) + '</span></li>'; }).join('') + '</ul>' +
        '<div class="info-note blue mt-3" style="font-size:11.5px"><span class="ic"><i class="fas fa-book-open"></i></span><span>Classes run at your centre. Attendance and trainer feedback are managed offline.</span></div></div></div>';
    document.getElementById('sylCourseName').textContent = c.name;
    document.getElementById('sylProgressChip').textContent = s.progress + '% covered';
    var host = document.getElementById('stuSyllabus');
    host.innerHTML = c.syllabus.map(function (m, i) {
      var open = i === 0;
      return '<div class="ac-item' + (open ? ' open' : '') + '"><div class="ac-head">Module ' + (i + 1) + ' · ' + CM.esc(m.title.replace(/^Module \d+ · /, '')) + '</div><div class="ac-body"' + (open ? ' style="max-height:300px"' : '') + '><div class="ac-body-inner"><ul>' + m.items.map(function (it) { return '<li>' + CM.esc(it) + '</li>'; }).join('') + '</ul></div></div></div>';
    }).join('');
    host.querySelectorAll('.ac-head').forEach(function (h) {
      h.dataset.wired = '';
      h.addEventListener('click', function () {
        var item = h.closest('.ac-item'), body = item.querySelector('.ac-body'), open = item.classList.contains('open');
        item.classList.toggle('open', !open);
        body.style.maxHeight = open ? null : body.scrollHeight + 'px';
      });
    });
  }

  /* ---------------- fees ---------------- */
  function renderFees() {
    var s = me();
    document.getElementById('feeTotal').textContent = CM.money(s.feeTotal);
    document.getElementById('feePaid').textContent = CM.money(s.feePaid);
    document.getElementById('feeDue').textContent = CM.money(s.feeTotal - s.feePaid);
    var receipts = CM.get.studentReceipts(SID);
    document.getElementById('receiptCountChip').textContent = receipts.length + ' receipts';
    tables.fee = CM.CMTable(document.getElementById('feeTable'), {
      columns: [
        { key: 'id', label: 'Receipt', render: function (r) { return '<div class="cell-main">' + r.id + '</div><div class="cell-sub">' + r.ref + '</div>'; } },
        { key: 'mode', label: 'Mode' },
        { key: 'date', label: 'Date', render: function (r) { return CM.fmtDate(r.date); } },
        { key: 'amount', label: 'Amount', render: function (r) { return '<b>' + CM.money(r.amount) + '</b>'; } },
        { key: 'act', label: '', sort: false, render: function (r) { return '<button class="btn btn-xs btn-light" data-receipt="' + r.id + '"><i class="fas fa-download"></i> PDF</button>'; } }
      ],
      data: receipts, pageLength: 6,
      empty: 'No payments recorded yet. Your centre will record them.'
    });
    document.getElementById('feeTable').addEventListener('click', function (e) {
      var b = e.target.closest('[data-receipt]'); if (!b) return;
      CM.toast('Receipt PDF generated — ' + b.getAttribute('data-receipt') + '.', 'success');
    });
    var csv = document.getElementById('feeCSV');
    if (csv && !csv.dataset.wired) {
      csv.dataset.wired = '1';
      csv.addEventListener('click', function () {
        CM.downloadCSV('my-fee-statement.csv', [{ key: 'id', label: 'Receipt' }, { key: 'mode', label: 'Mode' }, { key: 'date', label: 'Date' }, { key: 'amount', label: 'Amount' }], receipts);
      });
    }
  }

  /* ---------------- exams list ---------------- */
  function renderExams() {
    var s = me(), paper = CM.DB().demoPaper;
    var regs = CM.get.studentExamRegs(SID);
    var upcoming = new Date(Date.now() + 2 * 86400000);
    var host = document.getElementById('examList');
    host.innerHTML =
      '<div class="exam-tile" style="border-color:#ede9fe">' +
        '<div class="et-date"><b>' + upcoming.getDate() + '</b><span>' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][upcoming.getMonth()] + '</span></div>' +
        '<div style="flex:1"><b style="font-size:14px">' + CM.esc(paper.title) + '</b><div class="tiny text-muted-2">' + paper.duration + ' min · ' + paper.questions + ' questions · ' + paper.totalMarks + ' marks · pass ' + paper.passMark + '%</div>' +
          '<div class="mt-1" style="margin-top:6px">' + CM.badge('Registered') + ' <span class="chip purple" style="font-size:10px">MCQ</span> <span class="chip" style="font-size:10px">Full screen</span></div></div>' +
        '<button class="btn btn-purple" type="button" id="enterExam">Start exam →</button>' +
      '</div>' +
      '<div class="exam-tile" style="border-color:#ede9fe;opacity:.85">' +
        '<div class="et-date" style="background:#f8fafc;border-color:#e2e8f0"><b style="color:#64748b">—</b><span style="color:#94a3b8">TBD</span></div>' +
        '<div style="flex:1"><b style="font-size:14px">Practical project submission</b><div class="tiny text-muted-2">Scheduled by your centre after the theory exam · not yet open</div><div style="margin-top:6px">' + CM.badge('Scheduled') + '</div></div>' +
        '<button class="btn btn-light" type="button" disabled>Locked</button>' +
      '</div>' +
      '<div class="info-note blue"><span class="ic"><i class="fas fa-circle-info"></i></span><span>This demo exam uses an Excel question set. Your answers are stored on this device only.</span></div>';

    var enter = document.getElementById('enterExam');
    enter.addEventListener('click', function () { openPreExam(); });
  }

  /* ---------------- exam engine ---------------- */
  var EX = {
    active: false, questions: [], answers: {}, skipped: {}, index: 0,
    startedAt: 0, duration: 45 * 60, remaining: 45 * 60,
    timer: null, saveTimer: null, key: 'camms_exam_' + SID
  };

  function paper() {
    var cid = (me().courseId) || CM.DB().demoPaper.courseId;
    var bank = CM.get.questions().filter(function (q) { return q.courseId === cid; });
    if (bank.length < 10) bank = bank.concat(CM.get.questions().filter(function (q) { return q.courseId !== cid; }));
    return bank.slice(0, 10);
  }

  function openPreExam() {
    var p = CM.DB().demoPaper;
    var myCourse = CM.get.course(me().courseId);
    var examTitle = myCourse ? myCourse.name + ' — Final Assessment' : p.title;
    var saved = CM.lsGet(EX.key);
    var m = CM.modal({
      title: '',
      size: 'lg',
      footer: null,
      body:
        '<div class="exam-pre">' +
          '<div class="exam-pre-card">' +
            '<div class="exam-pre-head"><span class="chip" style="background:rgba(255,255,255,.16);color:#fff">MCQ · Auto-graded</span>' +
              '<h2>' + CM.esc(examTitle) + '</h2><p>' + paper().length + ' questions · ' + p.totalMarks + ' marks · pass mark ' + p.passMark + '% · ' + p.duration + ' minutes</p></div>' +
            '<div style="padding:24px">' +
              '<h4 style="font-size:14px">Instructions</h4>' +
              '<ol class="exam-rules mt-2">' +
                '<li>The exam opens in full-screen mode. Do not exit full screen until you submit.</li>' +
                '<li>Each question is multiple choice with one correct answer. 1 mark per question, no negative marking.</li>' +
                '<li>Answers save automatically every 30 seconds and whenever you move between questions.</li>' +
                '<li>Use the question navigator to jump between answered, skipped and unanswered questions.</li>' +
                '<li>The paper submits automatically when the timer reaches 00:00.</li>' +
                '<li>If your connection drops, answers remain on this device — reconnect within 10 minutes to resume.</li>' +
              '</ol>' +
              (saved ? '<div class="info-note amber mt-3"><span class="ic">↻</span><span>An unfinished attempt was found. <b>Resume</b> to continue from question ' + ((saved.index || 0) + 1) + '.</span></div>' : '') +
              '<div class="pay-rows mt-3"><div class="pay-row"><span>Eligibility check</span><b class="pos">✓ Passed</b></div>' +
              '<div class="pay-row"><span>Fee clearance</span><b class="' + (me().feePaid >= me().feeTotal ? 'pos' : '') + '">' + (me().feePaid >= me().feeTotal ? '✓ Cleared' : 'Pending — centre notified') + '</b></div>' +
              '<div class="pay-row after"><span>Attempt</span><b>1 of 2 permitted</b></div></div>' +
            '</div>' +
          '</div>' +
        '</div>',
      footer: null
    });
    var foot = document.createElement('div');
    foot.className = 'cm-modal-foot';
    foot.innerHTML = '<button class="btn btn-light" data-close>Cancel</button>' + (saved ? '<button class="btn btn-outline" id="resumeExam">Resume attempt</button>' : '') + '<button class="btn btn-purple btn-lg" id="startExam">Enter full screen &amp; start</button>';
    m.el.querySelector('.cm-modal').appendChild(foot);
    if (saved) m.el.querySelector('#resumeExam').addEventListener('click', function () { m.close(); startExam(true); });
    m.el.querySelector('#startExam').addEventListener('click', function () { m.close(); startExam(false); });
  }

  function startExam(resume) {
    EX.questions = paper();
    if (!EX.questions.length) { CM.toast('No questions available for this course yet.', 'error'); return; }
    var saved = resume ? CM.lsGet(EX.key) : null;
    EX.answers = saved && saved.answers ? saved.answers : {};
    EX.skipped = saved && saved.skipped ? saved.skipped : {};
    EX.index = saved && saved.index != null ? saved.index : 0;
    EX.remaining = saved && saved.remaining != null && resume ? saved.remaining : EX.duration;
    EX.active = true;

    var shell = document.getElementById('examShell');
    shell.classList.add('open');
    document.body.classList.add('cm-modal-open');
    var enterFs = document.documentElement;
    if (enterFs.requestFullscreen) { enterFs.requestFullscreen().catch(function () {}); }
    document.getElementById('exSub').textContent = CM.esc(me().name) + ' · ' + me().regNo + ' · ' + EX.questions.length + ' questions';
    renderNav();
    showQuestion();
    tick(false);
    if (EX.timer) clearInterval(EX.timer);
    EX.timer = setInterval(function () { tick(true); }, 1000);
    if (EX.saveTimer) clearInterval(EX.saveTimer);
    EX.saveTimer = setInterval(function () { persist(); flashSaved(); }, 30000);
    CM.toast('Exam started — good luck, ' + me().name.split(' ')[0] + '!', 'info');
  }

  function tick(decrement) {
    if (decrement) EX.remaining = Math.max(0, EX.remaining - 1);
    var h = Math.floor(EX.remaining / 3600), m = Math.floor((EX.remaining % 3600) / 60), s = EX.remaining % 60;
    var el = document.getElementById('exTimer');
    el.textContent = (h ? (h < 10 ? '0' : '') + h + ':' : '') + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    el.classList.toggle('warn', EX.remaining < 300);
    if (decrement && EX.remaining % 30 === 0 && EX.remaining > 0) { persist(); flashSaved(); }
    if (EX.remaining <= 0 && decrement) { autoSubmit(); }
  }

  function flashSaved() {
    var el = document.getElementById('exSave');
    if (!el) return;
    el.style.opacity = '1';
    el.innerHTML = '<span class="d"></span> Saved ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setTimeout(function () { el.style.opacity = '.65'; }, 1200);
  }

  function persist() {
    if (!EX.active) return;
    CM.lsSet(EX.key, { answers: EX.answers, skipped: EX.skipped, index: EX.index, remaining: EX.remaining, at: Date.now() });
  }

  function renderNav() {
    var host = document.getElementById('qNav');
    host.innerHTML = EX.questions.map(function (q, i) {
      var cls = 'qnav-btn';
      if (EX.answers[q.id] != null) cls += ' answered';
      else if (EX.skipped[q.id]) cls += ' skipped';
      if (i === EX.index) cls += ' current';
      return '<button type="button" class="' + cls + '" data-qn="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    host.querySelectorAll('[data-qn]').forEach(function (b) {
      b.addEventListener('click', function () { EX.index = +b.getAttribute('data-qn'); renderNav(); showQuestion(); });
    });
  }

  function showQuestion() {
    var q = EX.questions[EX.index];
    if (!q) return;
    document.getElementById('qCounter').textContent = 'Question ' + (EX.index + 1) + ' of ' + EX.questions.length;
    var cs = document.getElementById('qStatusChip');
    cs.textContent = EX.answers[q.id] != null ? 'Answered' : EX.skipped[q.id] ? 'Skipped' : 'Unanswered';
    cs.className = 'chip ' + (EX.answers[q.id] != null ? 'green' : EX.skipped[q.id] ? 'accent' : 'line');
    document.getElementById('qText').textContent = q.text;
    document.getElementById('qOptions').innerHTML = q.options.map(function (o, i) {
      var sel = EX.answers[q.id] === i;
      return '<label class="q-option' + (sel ? ' selected' : '') + '" data-opt="' + i + '"><input type="radio" name="qopt" value="' + i + '"' + (sel ? ' checked' : '') + '><span class="opt-key">' + ['A', 'B', 'C', 'D'][i] + '</span><span>' + CM.esc(o) + '</span></label>';
    }).join('');
    document.querySelectorAll('#qOptions .q-option').forEach(function (lab) {
      lab.addEventListener('click', function () {
        var i = +lab.getAttribute('data-opt');
        EX.answers[q.id] = i;
        delete EX.skipped[q.id];
        document.querySelectorAll('#qOptions .q-option').forEach(function (x) { x.classList.remove('selected'); });
        lab.classList.add('selected');
        persist(); flashSaved(); renderNav();
        showQuestion();
      });
    });
    document.getElementById('exPrev').disabled = EX.index === 0;
    document.getElementById('exNext').textContent = EX.index === EX.questions.length - 1 ? 'Save & review ✓' : 'Save & Next →';
  }

  function bindExamControls() {
    document.getElementById('exPrev').addEventListener('click', function () {
      if (EX.index > 0) { EX.index--; persist(); renderNav(); showQuestion(); }
    });
    document.getElementById('exSkip').addEventListener('click', function () {
      var q = EX.questions[EX.index];
      if (EX.answers[q.id] == null) EX.skipped[q.id] = true;
      if (EX.index < EX.questions.length - 1) EX.index++;
      persist(); renderNav(); showQuestion();
    });
    document.getElementById('exNext').addEventListener('click', function () {
      if (EX.index < EX.questions.length - 1) { EX.index++; persist(); renderNav(); showQuestion(); }
      else { confirmSubmit(); }
    });
    document.getElementById('exSubmitBtn').addEventListener('click', function () { confirmSubmit(); });
    document.addEventListener('keydown', function (e) {
      if (!EX.active) return;
      if (e.key === 'ArrowRight') document.getElementById('exNext').click();
      if (e.key === 'ArrowLeft' && EX.index > 0) document.getElementById('exPrev').click();
    });
    window.addEventListener('beforeunload', function (e) {
      if (EX.active) { persist(); e.preventDefault(); e.returnValue = ''; }
    });
  }

  function unansweredCount() {
    return EX.questions.filter(function (q) { return EX.answers[q.id] == null; }).length;
  }

  function confirmSubmit() {
    var left = unansweredCount();
    CM.modal({
      title: 'Submit test?', size: 'sm',
      body: '<div class="pay-dialog"><div class="pay-icon' + (left ? ' low' : '') + '">' + (left ? '!' : '✓') + '</div>' +
        '<p class="pay-lead">' + (left ? 'You have <b>' + left + '</b> unanswered question' + (left > 1 ? 's' : '') + '. Unanswered questions score zero. Submit anyway?' : 'All ' + EX.questions.length + ' questions are answered. Ready to submit?') + '</p>' +
        '<div class="pay-rows"><div class="pay-row"><span>Answered</span><b>' + (EX.questions.length - left) + '</b></div><div class="pay-row"><span>Unanswered</span><b>' + left + '</b></div><div class="pay-row after"><span>Time left</span><b>' + document.getElementById('exTimer').textContent + '</b></div></div></div>',
      footer: '<button class="btn btn-light" data-close>No, continue</button><button class="btn btn-purple" id="yesSubmit">Yes, submit</button>'
    }).el.querySelector('#yesSubmit').addEventListener('click', function () {
      document.querySelectorAll('.cm-modal-backdrop.open').forEach(function (el) { el.remove(); });
      document.body.classList.remove('cm-modal-open');
      finishExam(false);
    });
  }

  function autoSubmit() {
    finishExam(true);
  }

  function finishExam(auto) {
    if (!EX.active) return;
    EX.active = false;
    clearInterval(EX.timer); clearInterval(EX.saveTimer);
    try { CM.lsSet(EX.key, null); } catch (e) {}
    var correct = 0;
    EX.questions.forEach(function (q) { if (EX.answers[q.id] === q.correct) correct++; });
    var marks = Math.round(correct / EX.questions.length * 100);
    var pass = marks >= CM.DB().demoPaper.passMark;
    var shell = document.getElementById('examShell');
    shell.classList.remove('open');
    document.body.classList.remove('cm-modal-open');
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});

    /* store result on student */
    var s = me();
    s.attempts = Math.max(1, s.attempts || 1);
    s.marks = marks; s.pass = pass; s.certStatus = pass ? 'Pending' : 'Not eligible';
    s.examDate = new Date().toISOString().slice(0, 10);
    s.progress = Math.max(s.progress, 92);
    CM.save();

    if (pass && !certFor()) {
      CM.requestCertificate(SID, s.alcId);
    }

    var m = CM.modal({
      title: '',
      size: 'sm',
      footer: null,
      body: '<div class="text-center">' +
        '<div class="result-ring" style="background:conic-gradient(' + (pass ? '#22c55e' : '#ef4444') + ' ' + marks + '%, #f1f5f9 0)"><div class="rr-in"><b style="color:' + (pass ? '#15803d' : '#b91c1c') + '">' + marks + '%</b><span>SCORE</span></div></div>' +
        '<h3 style="font-size:19px;margin:0 0 4px">' + (pass ? 'Congratulations — you passed! 🎉' : 'Not cleared this time') + '</h3>' +
        '<p class="tiny text-muted-2">' + (auto ? 'Time expired — the paper was submitted automatically.' : 'Your paper was submitted successfully.') + '</p>' +
        '<div class="pay-rows" style="text-align:left"><div class="pay-row"><span>Correct answers</span><b>' + correct + ' / ' + EX.questions.length + '</b></div>' +
        '<div class="pay-row"><span>Pass mark</span><b>' + CM.DB().demoPaper.passMark + '%</b></div>' +
        '<div class="pay-row after"><span>Result</span><b class="' + (pass ? 'pos' : 'neg') + '">' + (pass ? 'PASS' : 'FAIL') + '</b></div></div>' +
        '<div class="info-note ' + (pass ? 'green' : 'amber') + ' mt-3" style="text-align:left"><span class="ic">' + (pass ? '<i class="fas fa-certificate"></i>' : '<i class="fas fa-rotate"></i>') + '</span><span>' + (pass ? 'You are eligible for a certificate. Your centre has been notified to request issuance.' : 'You can request a re-exam through your centre — the re-exam fee is ₹100.') + '</span></div>' +
        '<button class="btn ' + (pass ? 'btn-purple' : 'btn-outline') + ' w-100 mt-3" id="closeResult">' + (pass ? 'View my results' : 'Close') + '</button>' +
        '</div>'
    });
    m.el.querySelector('#closeResult').addEventListener('click', function () {
      m.close();
      CM.go(pass ? 'stu-results' : 'stu-exams');
      refreshAll();
    });
    CM.toast(auto ? 'Time up — exam auto-submitted.' : 'Exam submitted successfully.', auto ? 'warn' : 'success');
  }

  /* ---------------- results ---------------- */
  function renderResults() {
    var s = me(), c = myCourse();
    var host = document.getElementById('resultsWrap');
    host.innerHTML =
      '<div class="col-lg-5"><div class="cm-card" style="padding:24px;text-align:center;border-color:#ede9fe">' +
        (s.attempts ?
          '<div class="result-ring" style="background:conic-gradient(' + (s.pass ? '#22c55e' : '#ef4444') + ' ' + s.marks + '%, #f1f5f9 0)"><div class="rr-in"><b style="color:' + (s.pass ? '#15803d' : '#b91c1c') + '">' + s.marks + '%</b><span>SCORE</span></div></div>' +
          '<div class="result-badge ' + (s.pass ? 'pass' : 'fail') + '" style="font-size:14px;padding:9px 18px">' + (s.pass ? 'PASS ✓' : 'FAIL ✕') + '</div>' +
          '<h4 style="font-size:15px;margin:14px 0 2px">' + CM.esc(c.name) + '</h4><div class="tiny text-muted-2">Published ' + CM.fmtDate(s.examDate) + '</div>' +
          '<div class="info-note ' + (s.pass ? 'green' : 'amber') + ' mt-3" style="text-align:left"><span class="ic">' + (s.pass ? '<i class="fas fa-certificate"></i>' : '<i class="fas fa-rotate"></i>') + '</span><span>' + (s.pass ? 'Certificate eligibility confirmed. Ask your centre to request issuance (₹100).' : 'Re-exam eligibility confirmed. Request a re-exam at your centre (₹100 per attempt).') + '</span></div>'
          : '<div class="empty-state"><div class="ic"><i class="fas fa-chart-simple"></i></div>No results yet — results appear here after your exam is evaluated.</div>') +
      '</div></div>' +
      '<div class="col-lg-7"><div class="cm-card" style="padding:22px;border-color:#ede9fe;height:100%">' +
        '<h4 style="font-size:14px;margin-bottom:14px">Score breakdown</h4>' +
        [['Theory exam', s.attempts ? s.marks : null, 60], ['Practical project', s.attempts ? Math.min(98, s.marks + 6) : null, 30], ['Attendance', 92, 10]].map(function (row) {
          var val = row[1];
          return '<div style="margin-bottom:16px"><div class="d-flex justify-between" style="font-size:12.5px;margin-bottom:6px"><span class="text-muted-2">' + row[0] + ' <span class="tiny">(weight ' + row[2] + '%)</span></span><b>' + (val == null ? '—' : val + '%') + '</b></div>' + CM.progressBar(val == null ? 0 : val, val == null ? '' : val >= 40 ? 'green' : 'red') + '</div>';
        }).join('') +
        '<div class="info-note blue" style="font-size:11.5px"><span class="ic"><i class="fas fa-circle-info"></i></span><span>Pass mark is 40%. Practical and attendance scores are recorded by your centre.</span></div></div></div>';
    tables.attempt = CM.CMTable(document.getElementById('attemptTable'), {
      columns: [
        { key: 'n', label: 'Attempt', render: function (r) { return 'Attempt ' + r.n; } },
        { key: 'exam', label: 'Exam' },
        { key: 'date', label: 'Date' },
        { key: 'marks', label: 'Marks', render: function (r) { return '<b>' + r.marks + '</b>/100'; } },
        { key: 'status', label: 'Result', render: function (r) { return CM.badge(r.status); } }
      ],
      data: s.attempts ? [
        { id: 'a1', n: 1, exam: c.name + ' — theory', date: CM.fmtDate(s.examDate), marks: s.marks, status: s.pass ? 'Pass' : 'Fail' }
      ] : [], pageLength: 5, empty: 'No attempts recorded.'
    });
  }

  /* ---------------- certificates ---------------- */
  function renderCerts() {
    var s = me();
    var cert = certFor();
    var host = document.getElementById('certCards');
    if (!cert && !passed()) {
      host.innerHTML = '<div class="col-12"><div class="empty-state cm-card" style="border-color:#ede9fe;padding:48px"><div class="ic"><i class="fas fa-lock"></i></div><b style="color:var(--text-primary)">Certificate locked</b><p class="tiny" style="max-width:380px;margin:8px auto 0">Pass your assessment to unlock certification. Your centre will request issuance once results are published.</p><a class="btn btn-purple mt-3" href="#stu-exams">Go to exams</a></div></div>';
      return;
    }
    if (!cert) {
      host.innerHTML = '<div class="col-12"><div class="info-note green" style="padding:20px"><span class="ic"><i class="fas fa-certificate"></i></span><div><b>You are eligible for a certificate.</b><br>Your centre needs to request issuance (₹100 charge, paid from the centre wallet). Once admin issues it, the PDF appears here.</div></div></div>';
      return;
    }
    var tpl = CM.get.template(cert.templateId) || CM.get.template('tpl-01');
    var c = CM.get.course(cert.courseId);
    var verifyUrl = 'https://verify.camms.in/cert/' + cert.certNo.replace(/\//g, '-');
    host.innerHTML =
      '<div class="col-lg-8"><div class="cert-card"><div class="cert-band"></div><div class="cc-inner">' +
        '<div class="certificate-doc" id="stuCertDoc" style="--cert-accent:' + tpl.accent + '">' +
          '<div class="cd-seal">CAMMS<br>SKILL COUNCIL<br><i class="fas fa-star"></i> 2014 <i class="fas fa-star"></i></div>' +
          '<div class="cd-head"><div class="cd-org">CAMMS Skill Council</div><div class="cd-sub">Certificate of Completion</div><div class="cd-title">Certificate</div>' +
            '<div class="cd-line">This is to certify that</div><div class="cd-name">' + CM.esc(s.name) + '</div>' +
            '<div class="cd-body">has successfully completed the course <b>' + CM.esc(c.name) + '</b> (' + c.code + ') at <b>' + CM.esc(CM.get.alc(s.alcId).name) + '</b>, and has been assessed as <b>PASS</b> with ' + (cert.marks || s.marks) + '/100 marks.</div></div>' +
          '<div class="cd-grid"><div class="cd-sign"><div class="ln"></div><b>Dr. R. N. Prasad</b>Director</div>' +
            '<div class="cd-qr"><div id="stuCertQr"></div><small>' + cert.certNo + '</small></div>' +
            '<div class="cd-sign"><div class="ln"></div><b>Anita Sharma</b>Registrar</div></div>' +
          '<div class="tiny" style="text-align:center;margin-top:16px;color:#78716c">Verify at ' + verifyUrl + ' · Issued ' + CM.fmtDate(cert.issueDate) + '</div>' +
        '</div></div></div></div>' +
      '<div class="col-lg-4"><div class="cm-card" style="padding:20px;border-color:#ede9fe">' +
        '<h4 style="font-size:14px;margin-bottom:12px">Certificate details</h4>' +
        '<dl class="kv"><dt>Certificate no.</dt><dd class="mono" style="font-size:11px">' + cert.certNo + '</dd></dl>' +
        '<dl class="kv"><dt>Course</dt><dd>' + CM.esc(c.name) + '</dd></dl>' +
        '<dl class="kv"><dt>Issued</dt><dd>' + CM.fmtDate(cert.issueDate) + '</dd></dl>' +
        '<dl class="kv"><dt>Status</dt><dd>' + CM.badge(cert.status) + '</dd></dl>' +
        '<div class="qr-box mt-3" id="qrBox" style="margin-top:14px"></div>' +
        '<div class="cert-verify mt-2" style="margin-top:8px">' + verifyUrl + '</div>' +
        '<button class="btn btn-purple w-100 mt-3" type="button" id="dlCert"><i class="fas fa-download"></i> Download PDF certificate</button>' +
        '<button class="btn btn-light w-100 mt-2" type="button" id="copyVerify" style="margin-top:8px"><i class="fas fa-link"></i> Copy verification link</button>' +
        '<button class="btn btn-light w-100 mt-2" type="button" id="reqCorrection" style="margin-top:8px"><i class="fas fa-pen"></i> Request correction</button>' +
      '</div></div>';
    var hostQr = document.getElementById('stuCertQr');
    if (window.QRCode) {
      new window.QRCode(hostQr, { text: verifyUrl, width: 74, height: 74, colorDark: '#1c1917', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
    } else {
      hostQr.innerHTML = '<div style="width:74px;height:74px;border:1.5px dashed #a8a29e;display:grid;place-items:center;font-size:7px;text-align:center;color:#78716c">QR needs<br>internet</div>';
    }
    var qb = document.getElementById('qrBox');
    if (window.QRCode) new window.QRCode(qb, { text: verifyUrl, width: 110, height: 110, colorDark: '#3b0764', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
    else qb.innerHTML = '<span class="tiny text-muted-2">QR renders with internet access</span>';
    document.getElementById('copyVerify').addEventListener('click', function () { CM.copyText(verifyUrl); });
    document.getElementById('reqCorrection').addEventListener('click', function () { CM.toast('Correction request sent to your centre.', 'success'); });
    document.getElementById('dlCert').addEventListener('click', function () { downloadCert(document.getElementById('stuCertDoc'), cert); });
  }

  function downloadCert(node, cert) {
    if (!node) return;
    if (!window.jspdf || !window.html2canvas) { CM.toast('PDF libraries not available — check your connection.', 'error'); return; }
    CM.toast('Generating PDF…', 'info');
    window.html2canvas(node, { scale: 2, backgroundColor: '#fdfcf8', useCORS: true }).then(function (canvas) {
      var jsPDF = window.jspdf.jsPDF;
      var pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      var img = canvas.toDataURL('image/jpeg', .95);
      var ratio = canvas.width / canvas.height, iw = 273, ih = iw / ratio;
      if (ih > 180) { ih = 180; iw = ih * ratio; }
      pdf.addImage(img, 'JPEG', (297 - iw) / 2, (210 - ih) / 2, iw, ih);
      pdf.save((cert.certNo || 'CAMMS-Certificate').replace(/\//g, '-') + '.pdf');
      CM.toast('Certificate downloaded.', 'success');
    }).catch(function () { CM.toast('Could not generate PDF in this browser.', 'error'); });
  }

  /* ---------------- notifications ---------------- */
  function renderNotices() {
    var host = document.getElementById('notifList');
    var items = [
      { ic: fa('fa-file-pen'), tone: '#faf5ff;color:#9333ea', text: 'Your ' + CM.DB().demoPaper.title + ' is scheduled in 2 days. Review the instructions.', date: CM.daysAgo(1), read: false },
      { ic: fa('fa-certificate'), tone: '#fff7ed;color:#c2410c', text: me().pass ? 'Result published — you passed with ' + me().marks + '/100. Certificate eligibility confirmed.' : 'Result published. Re-exam window opens next week.', date: me().examDate || CM.daysAgo(18), read: false },
      { ic: fa('fa-indian-rupee-sign'), tone: '#f0fdf4;color:#16a34a', text: 'Fee payment recorded by your centre. Receipt available under Fees & Receipts.', date: CM.daysAgo(6), read: true },
      { ic: fa('fa-bell'), tone: '#eff6ff;color:#2563eb', text: 'New notice from admin: ' + CM.get.notices()[0].text, date: CM.get.notices()[0].date, read: false },
      { ic: fa('fa-book-open'), tone: '#faf5ff;color:#9333ea', text: 'Course material updated — Module 2 notes uploaded by your trainer.', date: CM.daysAgo(12), read: true }
    ];
    host.innerHTML = items.map(function (n) {
      return '<div class="notif-item' + (n.read ? '' : ' unread') + '" style="padding:16px 20px;align-items:flex-start"><span class="ni" style="background:' + n.tone + ';width:34px;height:34px">' + n.ic + '</span><div><div style="font-size:13px;color:var(--text-primary);line-height:1.5">' + CM.esc(n.text) + '</div><span class="time">' + CM.relDays(n.date) + '</span></div></div>';
    }).join('');
    var mar = document.getElementById('markAllRead');
    if (mar && !mar.dataset.wired) {
      mar.dataset.wired = '1';
      mar.addEventListener('click', function () {
        host.querySelectorAll('.notif-item').forEach(function (x) { x.classList.remove('unread'); });
        CM.toast('All notifications marked as read.', 'success');
      });
    }
  }

  /* ---------------- refresh ---------------- */
  function refreshAll() {
    var page = (location.hash || '#stu-overview').replace('#', '');
    if (page === 'stu-overview') renderOverview();
    if (page === 'stu-results') renderResults();
    if (page === 'stu-certs') renderCerts();
    if (page === 'stu-exams') renderExams();
    if (page === 'stu-fees') renderFees();
    if (page === 'stu-profile') renderProfile();
    if (page === 'stu-courses') renderCourses();
    if (page === 'stu-notices') renderNotices();
  }

  /* ---------------- router ---------------- */
  var renderers = {
    'stu-overview': renderOverview,
    'stu-profile': renderProfile,
    'stu-courses': renderCourses,
    'stu-fees': renderFees,
    'stu-exams': renderExams,
    'stu-results': renderResults,
    'stu-certs': renderCerts,
    'stu-notices': renderNotices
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
    document.querySelectorAll('.bottom-nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-bnav') === page);
    });
    if (window.gsap) window.gsap.fromTo(sec, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .3, ease: 'power2.out' });
  }

  function boot() {
    renderTopbar();
    document.getElementById('appShell').style.display = '';
    document.getElementById('loginGate').style.display = 'none';
    CM.initSidebar();
    bindExamControls();
    CM.router({ fallback: 'stu-overview' }, onRoute);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
