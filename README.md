# CAMMS — Course, ALC & Student Management System

A complete, production-ready front-end for a skill-certification platform: a public website plus
three role-based portals (Admin, ALC/Centre, Student) including a full-screen MCQ exam engine and
QR-verifiable certificate generation.

**Stack:** pure HTML + CSS + vanilla JavaScript. No frameworks, no build step, no bundler.
All third-party libraries load from CDN. All state lives in `localStorage`.

---

## Quick start

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# http://localhost:8080/
```

### Demo credentials

| Portal | URL | Email | Password |
|---|---|---|---|
| Public site | `index.html` | — | — |
| Admin console | `admin/index.html` | `admin@camms.in` | `camms@123` |
| ALC dashboard | `alc/index.html` | `alc@camms.in` | `camms@123` |
| Student dashboard | `student/index.html` | `student@camms.in` | `camms@123` |

Each login gate has a **Fill demo credentials** button. The ALC gate also lets you pick which
centre to sign in as — choose *Pragati Study Centre* to see the expired-subscription lockout.

---

## What is built

### Public website — 13 pages
`index`, `about`, `courses`, `course-detail`, `alc`, `gallery`, `blog`, `blog-detail`, `faq`,
`contact`, `student-register`, `student-login`, `privacy`

- GSAP + ScrollTrigger entrance animations (once), Lenis smooth scroll, Swiper testimonials,
  GLightbox gallery, Leaflet map, CountUp stat counters.
- Course filter/search with live count, 3-column responsive grid.
- 3-step student registration with inline validation and confirmation modal.
- Certificate verification form, ALC directory, enquiry capture, newsletter.

### Admin console — 13 modules (hash routing)
Overview · ALC Management · Students · Courses · Exams & Question Bank · Certificates ·
Wallet Management · Subscriptions · Reports & Payments · Website CMS · Notifications ·
Settings · Roles & Access

- KPI cards with count-up + trend arrows, Chart.js dashboards, DataTables-style tables
  with search / filter / sort / pagination.
- Multi-step modals: Add ALC (3 steps), Add Student, New Course, Question, Create Exam (3 steps).
- Manual wallet adjustment requires a ≥10-character written reason.
- Quill-powered blog editor, banner ordering, gallery manager, testimonial + enquiry inbox.
- Tax/charge configuration writes to an audit change log.
- Certificate preview with QR code and jsPDF download.
- CSV export on every table (Blob → download).

### ALC dashboard — 11 modules
Overview · Centre Profile · Students · Assigned Courses · Fee Collection · Wallet ·
Subscription · Exam Registration · Certificates · Reports · Notices

- **Prepaid wallet**: recharge (simulated gateway), full debit/credit ledger, low-balance banner.
- **Confirm & Pay modal before every charged action** — registration ₹50, first exam ₹300,
  re-exam ₹100, certificate ₹100.
- 4-step student registration (Personal → Documents → Course → Confirm & Pay).
- Fee collection writes a receipt and keeps student fees in a separate ledger from the wallet.
- **Expired subscription hard-blocks** student registration, exam booking and certificate
  requests; a renew modal takes over.
- Centre switching, document checklist, profile editing, password change.

### Student dashboard — 8 modules
Overview · Profile · My Courses · Fees & Receipts · Online Exams · Results · Certificates ·
Notifications

- Progress rings, fee clearance tracker, receipt history, syllabus accordion.
- **Full-screen MCQ exam engine**:
  - 10 questions, 45-minute countdown, 1 mark each, 40 % pass mark.
  - Question navigator: **answered = green**, **skipped = orange**, **unanswered = grey**,
    current = outlined. Legend always visible.
  - Answers auto-save to `localStorage` every 30 s (`camms_exam_<studentId>`), with a
    "saved HH:MM" flash.
  - Timer turns red and pulses under 5 minutes.
  - **Auto-submit at 00:00:00**; resuming an interrupted attempt restores answers + index.
  - Submit confirmation states *"You have N unanswered questions"*.
  - Result modal with conic-gradient score ring and pass/fail banding.
- **Certificate**: A4-landscape render with QR verification code, copy-link, and a real
  jsPDF export (html2canvas → PDF, ~180 KB).
- Passing an exam flips certificate status to *Pending* for centre issuance.

---

## Architecture

### Files

```
index.html  about.html  courses.html  ...      13 public pages (standalone)
styles.css                                     1 design system, 1,210 lines
admin/index.html   alc/index.html   student/index.html
assets/js/
  data.js      window.SEED — the whole demo dataset
  store.js     window.CM — DB, getters, mutations, UI kit, router, auth
  site.js      public-site engine
  admin.js     admin console
  alc.js       ALC dashboard
  student.js   student dashboard + exam engine
assets/img/    21 generated SVG illustrations (courses, gallery, blog, hero)
tools/         build + test scripts (not shipped to users)
```

### Portal build

Each portal is a single standalone HTML file assembled from a shared shell so the three
dashboards cannot drift apart:

```bash
python3 tools/build_portals.py     # tools/sec_*.html + shell -> {admin,alc,student}/index.html
```

The shell provides the login gate, sidebar, topbar slot, `<main>` slot, the student exam overlay,
and the whole CDN block. `tools/sec_<portal>.html` supplies only that portal's section markup.

### Data layer

- `assets/js/data.js` seeds ~48 students, 12 centres, 8 courses, 42 exam questions, 10 exams,
  3 certificate templates, ~100 wallet transactions, 6 blog posts, 8 gallery items, 16 FAQs.
- `store.js` persists to `localStorage` under `camms_db_v1` (seed version tagged `__v`; bump the
  version to force a reseed) and the session under `camms_session_v1`.
- Career totals are reconciled at seed time — `alc.students` always equals the real
  student-record count, so dashboards and drill-downs never disagree.
- Reset everything from the console: `localStorage.clear()`.

### Design tokens

```css
--primary        #1e3a5f   --accent        #f97316
--admin-sidebar  #1e293b   --alc-accent    #22c55e
--stu-accent     #a855f7
```

Poppins for headings, Inter for body, FontAwesome 6 for icons. Sidebar is 260 px → 68 px
collapsed → off-canvas with a 264 px drawer and bottom nav under 860 px.

---

## Verification

Everything below was executed in a headless Chromium against the built files.

| Check | Result |
|---|---|
| JS syntax (`node --check` equivalent on all 6 bundles) | pass |
| 16 pages loaded, console errors collected | **0 errors** |
| All 32 portal routes render non-empty content | pass |
| Responsive at 1440 / 1100 / 900 / 420 px | no horizontal overflow on any page |
| Sidebar 260 → 68 px collapse, off-canvas drawer + scrim | pass |
| Exam: 10 questions, timer, nav colours, skip, submit-confirm, auto-save key | pass |
| Certificate PDF download | 179,708-byte valid `%PDF` |
| ALC Confirm & Pay → wallet ₹480 → ₹430, student count 4 → 5 | pass |
| Wallet recharge ₹480 → ₹2,480 with gateway simulation | pass |
| Public registration → confirmation → `APP-` reference | pass |

Re-run the suites (requires `pip install playwright && playwright install chromium`):

```bash
python3 tools/smoke.py          # all pages + portal routes, reports console errors
python3 tools/shots.py          # screenshots every major view into tools/shots/
python3 tools/test_responsive.py
python3 tools/test_exam.py      # exam engine end-to-end
python3 tools/test_cert.py      # certificate render + QR
python3 tools/test_pdf.py       # PDF export
python3 tools/test_reg2.py      # ALC 4-step registration with wallet debit
python3 tools/test_public.py    # public 3-step registration
```

---

## Notes

- Third-party libraries are CDN-hosted, so the public pages need a network connection for
  styling assets to load. In sandboxed previews the layout degrades gracefully.
- The payment gateway is simulated with a short delay; no real transactions occur.
- OTP verification accepts any 6 digits in the demo, as stated on-screen.
- Print stylesheet included for certificate and report printouts.
