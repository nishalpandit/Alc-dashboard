/* ============================================================
   CAMMS — Seed dataset (shared by all four portals)
   Pure vanilla JS. Exposes window.SEED.
   All records are realistic mock data for the demo.
   ============================================================ */
(function () {
  'use strict';

  /* deterministic pseudo-random */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261123);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  const TODAY = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const shift = n => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return iso(d); };

  /* ---------------- Courses ---------------- */
  const categories = [
    { id: 'cat-01', name: 'Basic Courses with AI' },
    { id: 'cat-02', name: 'Data & Accounting with AI' },
    { id: 'cat-03', name: 'Development with AI' },
    { id: 'cat-04', name: 'Creative & Designing with AI' },
    { id: 'cat-05', name: 'Digital Marketing' },
    { id: 'cat-06', name: 'AI Courses' },
    { id: 'cat-07', name: 'Professional Courses' }
  ];

  const courses = [
    {
      id: 'crs-01', code: 'WEB-101', name: 'Web Development with AI', cat: 'Development with AI', level: 'Beginner → Intermediate',
      duration: '6 months', hours: 180, eligibility: '10th Pass', fee: 18000, regCharge: 50, cover: 'assets/img/course-webdev.jpg',
      tagline: 'HTML, CSS, JavaScript, Bootstrap, Python and Django with AI-assisted workflows.',
      desc: 'A career-focused program that takes you from the very first line of HTML to deploying responsive, interactive websites. Includes daily lab practice, portfolio projects and interview preparation.',
      syllabus: [
        { title: 'Module 1 · Web Foundations', items: ['How the web works · browsers & servers', 'HTML5 semantic structure, forms & accessibility', 'CSS box model, Flexbox & Grid', 'Responsive design with media queries'] },
        { title: 'Module 2 · JavaScript Essentials', items: ['Variables, functions & scope', 'DOM selection, events & forms', 'Objects, arrays & JSON', 'ES6 features and clean code habits'] },
        { title: 'Module 3 · Projects & Portfolio', items: ['Landing page build', 'To-do app with localStorage', 'Restaurant website with responsive nav', 'Portfolio site + deployment on GitHub Pages'] },
        { title: 'Module 4 · Career Preparation', items: ['Git & GitHub workflow', 'Interview question practice', 'Resume & portfolio review', 'Mock technical interview'] }
      ],
      outcomes: ['Build responsive multi-page websites', 'Write clean, modern JavaScript', 'Deploy projects to GitHub Pages', 'Solve beginner-level coding interview questions'],
      seats: 30, enrolled: 128
    },
    {
      id: 'crs-02', code: 'EXL-201', name: 'Advanced Excel & Data Analysis', cat: 'Data & Accounting with AI', level: 'Intermediate',
      duration: '3 months', hours: 90, eligibility: '12th Pass', fee: 8000, regCharge: 50, cover: 'assets/img/course-excel.jpg',
      tagline: 'Formulas, pivot tables, dashboards and interview-ready analytics skills.',
      desc: 'Master the spreadsheet skills employers actually test for — lookup functions, pivot tables, charts, data validation and dashboards built from real business data sets.',
      syllabus: [
        { title: 'Module 1 · Formula Power', items: ['VLOOKUP, XLOOKUP & INDEX-MATCH', 'IF, IFS, SUMIFS & COUNTIFS', 'Text and date functions', 'Data validation & conditional formatting'] },
        { title: 'Module 2 · Data Analysis', items: ['Cleaning messy data', 'Pivot tables & slicers', 'Sorting, filtering & what-if analysis', 'Introduction to Power Query'] },
        { title: 'Module 3 · Dashboards', items: ['Chart types and when to use them', 'KPI dashboard build', 'Print and share settings', 'Capstone: sales analysis workbook'] }
      ],
      outcomes: ['Build pivot-table reports', 'Create KPI dashboards', 'Clean and validate large data sets', 'Automate routine reports'],
      seats: 40, enrolled: 96
    },
    {
      id: 'crs-03', code: 'TAL-101', name: 'Tally Prime with GST', cat: 'Data & Accounting with AI', level: 'Beginner',
      duration: '3 months', hours: 100, eligibility: '12th / Commerce preferred', fee: 9000, regCharge: 50, cover: 'assets/img/course-tally.jpg',
      tagline: 'Accounting, inventory and GST filing on India\u2019s most-used accounting software.',
      desc: 'Learn double-entry accounting from scratch and apply it in Tally Prime — vouchers, ledgers, inventory, payroll and GST returns, with practice company data.',
      syllabus: [
        { title: 'Module 1 · Accounting Basics', items: ['Golden rules of accounting', 'Journal, ledger & trial balance', 'Final accounts fundamentals'] },
        { title: 'Module 2 · Tally Prime', items: ['Company creation & configuration', 'Vouchers, ledgers & groups', 'Inventory and stock reports', 'Payroll basics'] },
        { title: 'Module 3 · GST & Compliance', items: ['GST concepts and rates', 'GSTR-1 & GSTR-3B practice', 'E-way bills & e-invoicing', 'TDS entry basics'] }
      ],
      outcomes: ['Maintain books in Tally Prime', 'Generate GST-ready reports', 'File returns with confidence', 'Handle inventory and payroll'],
      seats: 35, enrolled: 74
    },
    {
      id: 'crs-04', code: 'HRD-301', name: 'Computer Hardware & Networking', cat: 'Development with AI', level: 'Beginner → Intermediate',
      duration: '6 months', hours: 160, eligibility: '10th Pass', fee: 15000, regCharge: 50, cover: 'assets/img/course-hardware.jpg',
      tagline: 'Assemble, troubleshoot and network computers — a hands-on technician course.',
      desc: 'A practical hardware course covering PC assembly, OS installation, troubleshooting, LAN setup and basic network security, taught in fully equipped labs.',
      syllabus: [
        { title: 'Module 1 · Hardware Essentials', items: ['PC components and compatibility', 'Motherboard, CPU, RAM & storage', 'Assembly and disassembly labs', 'BIOS/UEFI configuration'] },
        { title: 'Module 2 · Operating Systems', items: ['Windows installation & drivers', 'Disk partitions and imaging', 'Antivirus, updates & backups', 'Linux basics for technicians'] },
        { title: 'Module 3 · Networking', items: ['Cabling, crimping & IP addressing', 'Router & switch configuration', 'Wi-Fi setup and troubleshooting', 'Shared printers and file servers'] }
      ],
      outcomes: ['Assemble & repair desktop PCs', 'Install and maintain operating systems', 'Set up small office networks', 'Troubleshoot hardware faults'],
      seats: 24, enrolled: 52
    },
    {
      id: 'crs-05', code: 'OFF-101', name: 'MS-Office Package & Internet', cat: 'Basic Courses with AI', level: 'Beginner',
      duration: '2 months', hours: 60, eligibility: '8th Pass', fee: 5000, regCharge: 50, cover: 'assets/img/course-office.jpg',
      tagline: 'Word, Excel, PowerPoint, email and safe internet — the essential office toolkit.',
      desc: 'The perfect starting point for first-time computer users: typing, documents, spreadsheets, presentations, email etiquette and safe browsing.',
      syllabus: [
        { title: 'Module 1 · Documents', items: ['Typing practice & shortcuts', 'Word formatting, tables & printing', 'Resume and letter templates'] },
        { title: 'Module 2 · Sheets & Slides', items: ['Excel basics and simple formulas', 'Charts and printing worksheets', 'PowerPoint slides & transitions'] },
        { title: 'Module 3 · Internet', items: ['Email: compose, reply, attach', 'Google Drive & forms', 'Safe browsing and passwords', 'Online government services'] }
      ],
      outcomes: ['Create professional documents', 'Build simple spreadsheets', 'Present with confidence', 'Use email and online services safely'],
      seats: 45, enrolled: 210
    },
    {
      id: 'crs-06', code: 'DTP-201', name: 'DTP, Photoshop & CorelDRAW', cat: 'Creative & Designing with AI', level: 'Beginner → Intermediate',
      duration: '4 months', hours: 120, eligibility: '10th Pass', fee: 12000, regCharge: 50, cover: 'assets/img/course-dtp.jpg',
      tagline: 'Photoshop, CorelDRAW and page layout for print & social media.',
      desc: 'A design studio course: image editing, vector illustration, typography and print-ready layouts. Students finish with a portfolio of posters, cards and a magazine spread.',
      syllabus: [
        { title: 'Module 1 · Image Editing', items: ['Photoshop workspace & selections', 'Retouching and colour correction', 'Layers, masks & smart objects', 'Social media creative sizes'] },
        { title: 'Module 2 · Vector Design', items: ['CorelDRAW tools', 'Logo design process', 'Visiting cards & letterheads', 'Exporting for print'] },
        { title: 'Module 3 · Layout & Portfolio', items: ['PageMaker / InDesign basics', 'Brochure & flyer layout', 'Portfolio presentation', 'Client brief simulation'] }
      ],
      outcomes: ['Edit and retouch photos', 'Design logos and print collateral', 'Prepare print-ready files', 'Present a design portfolio'],
      seats: 20, enrolled: 44
    },
    {
      id: 'crs-07', code: 'ENG-101', name: 'Spoken English & Communication', cat: 'Professional Courses', level: 'Beginner',
      duration: '3 months', hours: 72, eligibility: '10th Pass', fee: 7000, regCharge: 50, cover: 'assets/img/course-english.jpg',
      tagline: 'Speak clearly, write professionally and interview with confidence.',
      desc: 'Daily speaking practice in small batches, grammar foundations, interview role-plays, group discussions and professional writing — measured with weekly progress reviews.',
      syllabus: [
        { title: 'Module 1 · Foundations', items: ['Tenses made simple', 'Everyday vocabulary', 'Pronunciation drills', 'Listening practice'] },
        { title: 'Module 2 · Professional English', items: ['Email writing', 'Telephone etiquette', 'Presentations', 'Group discussion practice'] },
        { title: 'Module 3 · Interviews', items: ['Self-introduction', 'Common HR questions', 'Mock interviews', 'Feedback and improvement plan'] }
      ],
      outcomes: ['Speak with correct tenses', 'Write professional emails', 'Face interviews with confidence', 'Participate in group discussions'],
      seats: 25, enrolled: 88
    },
    {
      id: 'crs-08', code: 'BAS-101', name: 'Basic Computer & Digital Literacy', cat: 'Basic Courses with AI', level: 'Beginner',
      duration: '2 months', hours: 50, eligibility: 'Open to all', fee: 4000, regCharge: 50, cover: 'assets/img/course-basic.jpg',
      tagline: 'Your first step into computers — no prior experience needed.',
      desc: 'A gentle introduction to computers and the internet for absolute beginners, including government digital services, UPI safety and typing.',
      syllabus: [
        { title: 'Module 1 · Computer Basics', items: ['Parts of a computer', 'Keyboard & mouse skills', 'Windows desktop and files', 'Typing practice'] },
        { title: 'Module 2 · Digital Services', items: ['Internet browsing', 'Email and WhatsApp Web', 'UPI payments — safely', 'Government portals & DigiLocker'] },
        { title: 'Module 3 · Office Starter', items: ['Word basics', 'Excel basics', 'Printing & scanning'] }
      ],
      outcomes: ['Operate a computer confidently', 'Use email and the internet safely', 'Access digital government services', 'Type at a working speed'],
      seats: 50, enrolled: 264
    },
    {
      id: 'crs-09', code: 'PBI-201', name: 'Power BI & Business Analytics', cat: 'Data & Accounting with AI', level: 'Intermediate',
      duration: '3 months', hours: 90, eligibility: '12th Pass', fee: 10500, regCharge: 50, cover: 'assets/img/course-excel.jpg',
      tagline: 'Transform raw business data into interactive Power BI dashboards and DAX reports.',
      desc: 'Master Power Query, data modelling, DAX formulas and interactive executive dashboards using real industry datasets for analyst roles.',
      syllabus: [
        { title: 'Module 1 · Data Preparation', items: ['Connecting Excel, CSV & SQL sources', 'Power Query transformations & cleaning', 'Star schema data modelling'] },
        { title: 'Module 2 · DAX & Visuals', items: ['Calculated columns vs measures', 'Time-intelligence DAX functions', 'Interactive slicers, drill-through & KPI cards'] },
        { title: 'Module 3 · Publishing & Portfolio', items: ['Power BI Service & scheduled refresh', 'Row-level security basics', 'End-to-end sales & HR analytics project'] }
      ],
      outcomes: ['Clean & model multi-table datasets', 'Write DAX measures confidently', 'Build interactive executive dashboards', 'Prepare for MIS & BI Analyst roles'],
      seats: 30, enrolled: 84
    },
    {
      id: 'crs-10', code: 'DCA-101', name: 'DCA (Diploma in Computer Applications)', cat: 'Basic Courses with AI', level: 'Beginner',
      duration: '6 months', hours: 180, eligibility: '10th Pass', fee: 7500, regCharge: 50, cover: 'assets/img/course-office.jpg',
      tagline: 'Complete 6-month foundation diploma covering MS Office, internet and computer fundamentals.',
      desc: 'Job-oriented Diploma in Computer Applications covering Windows, MS Word, Excel, PowerPoint, database basics and digital office workflows.',
      syllabus: [
        { title: 'Module 1 · Fundamentals & OS', items: ['Computer architecture & Windows management', 'Typing mastery (English & Hindi intro)', 'File systems & digital safety'] },
        { title: 'Module 2 · Office Productivity', items: ['MS Word mail merge & documentation', 'MS Excel formulas, charts & formatting', 'MS PowerPoint business presentations'] },
        { title: 'Module 3 · Internet & Database', items: ['MS Access database tables & queries', 'Email etiquette, cloud drive & e-Governance', 'Practical project & assessment'] }
      ],
      outcomes: ['Manage office documentation independently', 'Build formula-driven spreadsheets', 'Handle internet & cloud workflows', 'Qualify for clerical & data entry jobs'],
      seats: 45, enrolled: 192
    },
    {
      id: 'crs-11', code: 'ADCA-201', name: 'ADCA (Advance Diploma in Computer Applications)', cat: 'Basic Courses with AI', level: 'Beginner → Intermediate',
      duration: '12 months', hours: 360, eligibility: '10th / 12th Pass', fee: 14500, regCharge: 50, cover: 'assets/img/course-basic.jpg',
      tagline: 'Comprehensive 1-year career diploma spanning Office, Tally Prime, DTP and Web basics.',
      desc: 'Our flagship 12-month Advance Diploma combining MS Office, Tally Prime with GST, Photoshop, CorelDRAW, HTML/CSS and Internet skills.',
      syllabus: [
        { title: 'Module 1 · Office & IT Foundations', items: ['Computer fundamentals & Windows', 'Complete MS Office (Word, Excel, PowerPoint, Access)', 'Internet, email & online services'] },
        { title: 'Module 2 · Accounting & Design', items: ['Tally Prime accounting, inventory & GST', 'Adobe Photoshop image editing', 'CorelDRAW vector graphics'] },
        { title: 'Module 3 · Web & Capstone', items: ['HTML5 & CSS3 page design', 'Cyber hygiene & troubleshooting basics', 'Final portfolio & viva'] }
      ],
      outcomes: ['Work across office, accounting & design tools', 'File GST-ready entries in Tally Prime', 'Design print & web creatives', 'Build a multi-skill resume for hiring teams'],
      seats: 40, enrolled: 215
    },
    {
      id: 'crs-12', code: 'GRD-201', name: 'Graphic Designing with AI', cat: 'Creative & Designing with AI', level: 'Beginner → Intermediate',
      duration: '4 months', hours: 120, eligibility: '10th Pass', fee: 13000, regCharge: 50, cover: 'assets/img/course-dtp.jpg',
      tagline: 'Create brand identities, social media campaigns and print designs with industry tools.',
      desc: 'Hands-on Graphic Designing training covering visual hierarchy, typography, Adobe Photoshop, Illustrator and CorelDRAW with live client briefs.',
      syllabus: [
        { title: 'Module 1 · Design Principles & Photoshop', items: ['Colour theory & typography', 'Photo retouching, masking & compositing', 'Social media banners & ad creatives'] },
        { title: 'Module 2 · Vector & Brand Identity', items: ['Illustrator & CorelDRAW mastery', 'Logo design & brand guidelines', 'Packaging, brochures & print-ready exports'] },
        { title: 'Module 3 · Portfolio Showcase', items: ['Mock client campaigns', 'Freelance & agency workflow', 'Behance-ready design portfolio'] }
      ],
      outcomes: ['Design logos & brand kits', 'Create high-converting social media graphics', 'Prepare print-ready CMYK artwork', 'Launch a freelance or studio career'],
      seats: 25, enrolled: 78
    },
    {
      id: 'crs-13', code: 'DGM-201', name: 'Digital Marketing (SEO, SEM, SMM, SMO, Ads)', cat: 'Digital Marketing', level: 'Beginner → Intermediate',
      duration: '4 months', hours: 120, eligibility: '12th Pass', fee: 14000, regCharge: 50, cover: 'assets/img/gallery-workshop.jpg',
      tagline: 'Master SEO, SEM, SMM, SMO, Meta Ads, Google Ads and analytics on live campaigns.',
      desc: 'Practical Digital Marketing curriculum designed for aspiring marketers, freelancers and business owners covering organic growth and paid performance ads.',
      syllabus: [
        { title: 'Module 1 · SEO & Website Strategy', items: ['WordPress website setup', 'On-page, off-page & technical SEO', 'Google Search Console & keyword research'] },
        { title: 'Module 2 · Paid Ads & Social Media', items: ['Meta Ads Manager (Facebook & Instagram)', 'Google Search & Display campaigns', 'Social media calendar & copywriting'] },
        { title: 'Module 3 · Analytics & Career Prep', items: ['Google Analytics 4 reporting', 'Lead generation funnels & WhatsApp marketing', 'Live campaign capstone project'] }
      ],
      outcomes: ['Rank websites on Google Search', 'Run ROI-focused Meta & Google Ads', 'Measure traffic with GA4', 'Work as an SEO or Digital Marketing Executive'],
      seats: 30, enrolled: 94
    },
    {
      id: 'crs-14', code: 'PRG-101', name: 'C Programming', cat: 'Development with AI', level: 'Beginner',
      duration: '2 months', hours: 60, eligibility: '10th Pass', fee: 5500, regCharge: 50, cover: 'assets/img/course-webdev.jpg',
      tagline: 'Build rock-solid programming logic with variables, loops, pointers and data structures.',
      desc: 'Ideal first programming language for school/college students and beginners aiming to build strong algorithmic thinking.',
      syllabus: [
        { title: 'Module 1 · Core Syntax & Logic', items: ['Flowcharts, variables & data types', 'Operators, conditionals & loops', 'Functions & recursion'] },
        { title: 'Module 2 · Memory & Structures', items: ['Arrays, strings & matrices', 'Pointers & dynamic memory', 'Structures, unions & file handling'] }
      ],
      outcomes: ['Write structured C programs', 'Understand memory & pointers clearly', 'Solve logic-building lab exercises', 'Prepare for BCA/B.Tech & coding tests'],
      seats: 35, enrolled: 108
    },
    {
      id: 'crs-15', code: 'PRG-102', name: 'C++ Programming', cat: 'Development with AI', level: 'Beginner → Intermediate',
      duration: '2 months', hours: 65, eligibility: 'Basic C / 10th Pass', fee: 6000, regCharge: 50, cover: 'assets/img/course-webdev.jpg',
      tagline: 'Learn Object-Oriented Programming (OOP) and STL problem-solving in modern C++.',
      desc: 'Structured C++ course bridging procedural code to Object-Oriented Programming, classes, inheritance, polymorphism and Standard Template Library.',
      syllabus: [
        { title: 'Module 1 · OOP Foundations', items: ['Classes, objects & constructors', 'Encapsulation & operator overloading', 'Inheritance & polymorphism'] },
        { title: 'Module 2 · Templates & STL', items: ['Templates & exception handling', 'Vectors, maps, sets & sorting', 'DSA problem-solving practice'] }
      ],
      outcomes: ['Design clean OOP classes', 'Use C++ STL containers efficiently', 'Crack college practicals & coding rounds', 'Transition smoothly to DSA'],
      seats: 35, enrolled: 86
    },
    {
      id: 'crs-16', code: 'PRG-201', name: 'Java Programming', cat: 'Development with AI', level: 'Intermediate',
      duration: '3 months', hours: 100, eligibility: '12th Pass / Basic Coding', fee: 9500, regCharge: 50, cover: 'assets/img/course-webdev.jpg',
      tagline: 'Core Java, OOP, Collections and JDBC for enterprise software development careers.',
      desc: 'Practical Core Java programming covering JVM architecture, OOP design, exception handling, multithreading, Collections Framework and database connectivity.',
      syllabus: [
        { title: 'Module 1 · Core Java & OOP', items: ['JDK setup, JVM & data types', 'OOP pillars, interfaces & packages', 'Strings & exception handling'] },
        { title: 'Module 2 · Collections & Database', items: ['Collections Framework (List, Set, Map)', 'Multithreading & File I/O', 'JDBC with MySQL mini-project'] }
      ],
      outcomes: ['Build console & JDBC Java apps', 'Master Java OOP & Collections', 'Prepare for technical interviews', 'Develop backend-ready foundations'],
      seats: 30, enrolled: 92
    },
    {
      id: 'crs-17', code: 'PRG-202', name: 'Python Programming with AI', cat: 'Development with AI', level: 'Beginner → Intermediate',
      duration: '3 months', hours: 95, eligibility: '10th / 12th Pass', fee: 9000, regCharge: 50, cover: 'assets/img/course-webdev.jpg',
      tagline: 'Learn Python from scratch — automation, data handling, OOP and real-world mini projects.',
      desc: 'Beginner-friendly yet industry-focused Python course covering syntax, data structures, file/API automation and an introduction to data analysis.',
      syllabus: [
        { title: 'Module 1 · Python Essentials', items: ['Variables, loops & functions', 'Lists, tuples, sets & dictionaries', 'Modules, packages & virtual environments'] },
        { title: 'Module 2 · Applied Python', items: ['OOP in Python & error handling', 'Working with CSV, JSON & APIs', 'Automation & Pandas starter project'] }
      ],
      outcomes: ['Write clean Python scripts', 'Automate repetitive data tasks', 'Work with JSON, CSV & REST APIs', 'Build portfolio projects in Python'],
      seats: 35, enrolled: 134
    },
    {
      id: 'crs-18', code: 'VID-201', name: 'Video Editing & Motion Graphics', cat: 'Creative & Designing with AI', level: 'Beginner → Intermediate',
      duration: '3 months', hours: 90, eligibility: '10th Pass', fee: 11500, regCharge: 50, cover: 'assets/img/gallery-hands.jpg',
      tagline: 'Edit YouTube videos, reels, promos and cinematic stories with Premiere Pro & After Effects.',
      desc: 'Hands-on Video Editing training covering timeline storytelling, colour grading, audio mixing, motion titles and social media video formats.',
      syllabus: [
        { title: 'Module 1 · Nonlinear Editing', items: ['Cutting, pacing & narrative flow', 'Transitions, keyframes & speed ramping', 'Audio cleanup & background scoring'] },
        { title: 'Module 2 · Grading & Motion', items: ['Lumetri colour correction & LUTs', 'Lower thirds, titles & green screen', 'Exporting reels, shorts & 4K YouTube masters'] }
      ],
      outcomes: ['Edit crisp commercial & YouTube videos', 'Colour grade & balance audio', 'Create animated titles & reels', 'Work as a freelance or agency Video Editor'],
      seats: 20, enrolled: 68
    },
    {
      id: 'crs-19', code: 'DFA-101', name: 'DFA (Diploma in Financial Accounting)', cat: 'Basic Courses with AI', level: 'Beginner → Intermediate',
      duration: '6 months', hours: 180, eligibility: '10th / 12th Pass', fee: 11000, regCharge: 50, cover: 'assets/img/course-tally.jpg',
      tagline: 'Master computerized accounting, Tally Prime with GST, MS Excel and payroll.',
      desc: 'Job-oriented Financial Accounting diploma covering manual accounting principles, Tally Prime, GST filing, TDS and spreadsheet reporting.',
      syllabus: [
        { title: 'Module 1 · Accounting & MS Excel', items: ['Double-entry bookkeeping & vouchers', 'Excel financial formulas & reports', 'Bank reconciliation statements'] },
        { title: 'Module 2 · Tally Prime & GST', items: ['Ledger, inventory & invoicing', 'GSTR-1, GSTR-3B & e-way bills', 'Payroll & TDS compliance'] }
      ],
      outcomes: ['Handle day-to-day company accounts', 'Prepare GST-compliant invoices & returns', 'Manage payroll & stock reports', 'Work as an Accounts Executive'],
      seats: 35, enrolled: 112
    },
    {
      id: 'crs-20', code: 'TYP-101', name: 'Computer Typing (English & Hindi)', cat: 'Basic Courses with AI', level: 'Beginner',
      duration: '2 months', hours: 50, eligibility: '8th Pass', fee: 3500, regCharge: 50, cover: 'assets/img/course-office.jpg',
      tagline: 'Build 40+ WPM accuracy in English & Hindi typing for government and office exams.',
      desc: 'Structured touch-typing practice with speed drills, accuracy tests and formatting exercises tailored for SSC, state clerical exams and office roles.',
      syllabus: [
        { title: 'Module 1 · Touch Typing & Accuracy', items: ['Home-row finger placement & posture', 'Speed building drills (20 to 40+ WPM)', 'Numeric keypad mastery'] },
        { title: 'Module 2 · Exam & Office Formatting', items: ['Hindi Mangal / Kruti Dev typing basics', 'Timed mock typing tests', 'Document formatting under time limits'] }
      ],
      outcomes: ['Type 40+ WPM with 95%+ accuracy', 'Clear clerical & govt typing tests', 'Work faster on official documents', 'Handle bilingual data entry'],
      seats: 40, enrolled: 146
    },
    {
      id: 'crs-21', code: 'CNV-101', name: 'Canva & AI Design', cat: 'Creative & Designing with AI', level: 'Beginner',
      duration: '2 months', hours: 50, eligibility: 'Open to all', fee: 5500, regCharge: 50, cover: 'assets/img/course-dtp.jpg',
      tagline: 'Create social media posts, reels, brand kits and presentations rapidly with Canva & AI.',
      desc: 'Practical visual communication course using Canva Pro workflows, AI magic tools, brand templates and short-form content layouts.',
      syllabus: [
        { title: 'Module 1 · Canva Essentials', items: ['Layouts, colour palettes & typography', 'Social media carousels, flyers & posters', 'Brand kits & reusable templates'] },
        { title: 'Module 2 · AI Design Workflows', items: ['AI image generation & background removal', 'Short reels & presentation decks', 'Client-ready export & delivery'] }
      ],
      outcomes: ['Design agency-grade social posts', 'Build reusable brand kits', 'Speed up design with AI tools', 'Deliver freelance creative packages'],
      seats: 30, enrolled: 89
    },
    {
      id: 'crs-22', code: 'ANM-201', name: '2D Animation & Visual Storytelling', cat: 'Creative & Designing with AI', level: 'Beginner → Intermediate',
      duration: '4 months', hours: 120, eligibility: '10th Pass', fee: 13500, regCharge: 50, cover: 'assets/img/gallery-hands.jpg',
      tagline: 'Character rigging, keyframe animation and explainer videos from concept to export.',
      desc: 'Learn 2D character illustration, storyboarding, frame-by-frame & rigged motion, lip-syncing and explainer video production.',
      syllabus: [
        { title: 'Module 1 · Storyboarding & Assets', items: ['Principles of animation', 'Vector character & background design', 'Scene composition & timing'] },
        { title: 'Module 2 · Rigging & Production', items: ['Keyframe & bone animation', 'Voiceover sync & sound effects', 'Exporting animated explainers'] }
      ],
      outcomes: ['Create 2D explainer videos', 'Animate characters & scenes', 'Storyboard visual narratives', 'Build an animation showreel'],
      seats: 20, enrolled: 42
    },
    {
      id: 'crs-23', code: 'GAI-201', name: 'Generative AI & Prompt Engineering', cat: 'AI Courses', level: 'Beginner → Intermediate',
      duration: '2 months', hours: 60, eligibility: '12th Pass', fee: 9500, regCharge: 50, cover: 'assets/img/course-webdev.jpg',
      tagline: 'Master LLMs, structured prompting, AI image/video generation and workflow automation.',
      desc: 'Hands-on Generative AI course covering prompt frameworks, ChatGPT/Claude/Gemini workflows, AI content & image pipelines, and custom assistants.',
      syllabus: [
        { title: 'Module 1 · Prompt Engineering', items: ['Zero-shot, few-shot & chain-of-thought prompts', 'Research, writing & coding workflows', 'Fact-checking & safe AI practices'] },
        { title: 'Module 2 · Multimodal & Automation', items: ['AI image & presentation generation', 'No-code AI workflow automation', 'Capstone: custom productivity assistant'] }
      ],
      outcomes: ['Write high-precision prompts', 'Automate research & content tasks', 'Use multimodal AI tools effectively', 'Apply AI across business workflows'],
      seats: 35, enrolled: 118
    },
    {
      id: 'crs-24', code: 'AIP-101', name: 'AI Tools & Workplace Productivity', cat: 'AI Courses', level: 'Beginner',
      duration: '1.5 months', hours: 45, eligibility: '10th Pass', fee: 6500, regCharge: 50, cover: 'assets/img/course-office.jpg',
      tagline: 'Boost daily speed 5x across documents, Excel, presentations, emails and research.',
      desc: 'Designed for students, office staff and entrepreneurs to apply practical AI copilots in spreadsheets, reports, meetings and marketing.',
      syllabus: [
        { title: 'Module 1 · Office AI Copilots', items: ['AI-assisted Word reports & emails', 'AI formula generation & Excel analysis', 'Instant slide deck creation'] },
        { title: 'Module 2 · Research & Personal Workflow', items: ['Meeting summaries & action tracking', 'Voice, translation & study tools', 'Daily workplace productivity project'] }
      ],
      outcomes: ['Draft reports & emails in minutes', 'Generate complex Excel formulas via AI', 'Summarize documents & meetings', 'Stand out in modern office roles'],
      seats: 40, enrolled: 104
    },
    {
      id: 'crs-25', code: 'PGD-301', name: 'PGDCA (Post Graduate Diploma in Computer Applications)', cat: 'Professional Courses', level: 'Intermediate',
      duration: '12 months', hours: 400, eligibility: 'Graduate', fee: 19500, regCharge: 50, cover: 'assets/img/course-basic.jpg',
      tagline: 'Recognized 1-year postgraduate computer diploma covering programming, DBMS, web and MIS.',
      desc: 'Comprehensive postgraduate programme for graduates targeting IT roles, government eligibility and enterprise software administration.',
      syllabus: [
        { title: 'Module 1 · Systems, Office & DBMS', items: ['Operating systems & IT fundamentals', 'Advanced Office & MIS reporting', 'SQL & relational database management'] },
        { title: 'Module 2 · Programming & Web', items: ['C, Python & OOP concepts', 'Web technologies (HTML, CSS, JS)', 'Software project & final viva'] }
      ],
      outcomes: ['Build database-backed applications', 'Qualify for PGDCA-required govt jobs', 'Manage enterprise IT & MIS systems', 'Deliver a complete capstone project'],
      seats: 30, enrolled: 76
    },
    {
      id: 'crs-26', code: 'CTT-301', name: 'Computer Teacher Training (CTT)', cat: 'Professional Courses', level: 'Intermediate',
      duration: '12 months', hours: 360, eligibility: '12th Pass / Graduate', fee: 16500, regCharge: 50, cover: 'assets/img/gallery-classroom.jpg',
      tagline: 'Prepare to teach IT, Office, Tally and Coding in schools and training institutes.',
      desc: 'Combines core technical mastery with classroom pedagogy, lab management, lesson planning and student assessment techniques.',
      syllabus: [
        { title: 'Module 1 · Core IT Curriculum', items: ['MS Office, Internet & Hardware basics', 'Tally Prime & DTP fundamentals', 'Programming & Web basics'] },
        { title: 'Module 2 · Teaching Methodology', items: ['Lesson planning & lab demonstrations', 'Student evaluation & question paper design', 'Micro-teaching practicals'] }
      ],
      outcomes: ['Teach school & institute computer batches', 'Manage computer lab practicals', 'Design assessments & lesson plans', 'Qualify for faculty roles at ALCs'],
      seats: 25, enrolled: 58
    },
    {
      id: 'crs-27', code: 'STN-201', name: 'Stenography & Office Secretarial Practice', cat: 'Professional Courses', level: 'Beginner → Intermediate',
      duration: '6 months', hours: 180, eligibility: '12th Pass', fee: 9500, regCharge: 50, cover: 'assets/img/course-office.jpg',
      tagline: 'Shorthand speed building, transcription and executive office administration.',
      desc: 'Focused training for SSC Stenographer, court and executive assistant roles covering Pitman shorthand, transcription accuracy and office correspondence.',
      syllabus: [
        { title: 'Module 1 · Shorthand Foundations', items: ['Consonants, vowels & grammalogues', 'Phraseography & contractions', 'Dictation drills (40 to 80+ WPM)'] },
        { title: 'Module 2 · Transcription & Office Practice', items: ['Computer transcription accuracy', 'Official drafting & filing systems', 'Timed SSC-pattern mock tests'] }
      ],
      outcomes: ['Take shorthand dictation at 80+ WPM', 'Transcribe notes accurately on PC', 'Draft formal office correspondence', 'Prepare for SSC & court steno exams'],
      seats: 30, enrolled: 64
    }
  ];

  /* ---------------- ALCs ---------------- */
  const plans = [
    {
      id: 'plan-01', name: 'Starter', price: 2999, months: 1, regCharge: 55, popular: false,
      benefits: ['1 month validity', 'Up to 2 courses', '50 student registrations', 'Email support', 'Registration charge ₹55 / student']
    },
    {
      id: 'plan-02', name: 'Quarterly', price: 7999, months: 3, regCharge: 50, popular: true,
      benefits: ['3 months validity', 'Up to 4 courses', '200 student registrations', 'Priority email support', 'Registration charge ₹50 / student', 'Free certificate template']
    },
    {
      id: 'plan-03', name: 'Half-Yearly', price: 13999, months: 6, regCharge: 50, popular: false,
      benefits: ['6 months validity', 'All courses', '500 student registrations', 'Phone + email support', 'Registration charge ₹50 / student', 'Monthly performance report']
    },
    {
      id: 'plan-04', name: 'Annual', price: 24999, months: 12, regCharge: 45, popular: false,
      benefits: ['12 months validity', 'All courses', '1,500 student registrations', 'Dedicated account manager', 'Registration charge ₹45 / student', 'Bulk question-bank access']
    },
    {
      id: 'plan-05', name: 'Enterprise', price: 49999, months: 24, regCharge: 40, popular: false,
      benefits: ['24 months validity', 'All courses + new launches', 'Unlimited student registrations', 'Dedicated support & training', 'Registration charge ₹40 / student', 'Custom branding on certificates']
    }
  ];

  const alcSeed = [
    ['SkillBridge Digital Academy', 'SBDA-1021', 'Rajesh Ranjan', 'Ranchi', 'Jharkhand', 'Active', 'Quarterly', 480, 2, 6],
    ['Gyanodaya Computer Institute', 'GYAN-1047', 'Sunita Devi', 'Dhanbad', 'Jharkhand', 'Active', 'Annual', 18400, 3, 122],
    ['Vidya TechShala', 'VTS-1102', 'Amit Ghosh', 'Patna', 'Bihar', 'Active', 'Half-Yearly', 9200, 2, 46],
    ['Saksham Skill Centre', 'SKSC-1160', 'Poonam Sinha', 'Bokaro', 'Jharkhand', 'Suspended', 'Starter', 260, 1, 14],
    ['Jyoti Digital Learning', 'JDL-1188', 'Kavita Jha', 'Muzaffarpur', 'Bihar', 'Active', 'Quarterly', 7400, 2, 22],
    ['Pragati Study Centre', 'PSC-1203', 'Manoj Mahto', 'Hazaribagh', 'Jharkhand', 'Expired', 'Starter', 1100, 1, 9],
    ['Utkarsh Computer Academy', 'UCA-1244', 'Niraj Kumar', 'Gaya', 'Bihar', 'Active', 'Annual', 21600, 3, 88],
    ['Nova Learning Hub', 'NLH-1287', 'Shalini Ekka', 'Gumla', 'Jharkhand', 'Active', 'Quarterly', 5600, 1, 12],
    ['Sunrise Computer Centre', 'SCC-1301', 'Deepak Mandal', 'Deoghar', 'Jharkhand', 'Active', 'Half-Yearly', 12800, 2, 54],
    ['Kaushal Vikas Kendra', 'KVK-1339', 'Rupa Kumari', 'Bhagalpur', 'Bihar', 'Expired', 'Quarterly', 720, 1, 3],
    ['TechSarthi Institute', 'TSI-1362', 'Vinod Yadav', 'Ramgarh', 'Jharkhand', 'Active', 'Annual', 24600, 3, 96],
    ['Aarambh Computer Classes', 'ACC-1390', 'Babita Kumari', 'Chhapra', 'Bihar', 'Active', 'Starter', 320, 1, 4]
  ];

  const planByName = {};
  plans.forEach(p => planByName[p.name] = p);

  const alcs = alcSeed.map((a, i) => ({
    id: 'alc-' + String(i + 1).padStart(2, '0'),
    name: a[0], code: a[1], owner: a[2], city: a[3], state: a[4],
    status: a[5], plan: a[6], wallet: a[7], coursesAssigned: a[8], students: a[9],
    phone: '+91 9' + String(80000000 + i * 137911).slice(0, 9),
    email: a[1].toLowerCase() + '@camms.in',
    address: '2nd Floor, Main Road, ' + a[3] + ', ' + a[4] + ' – ' + (825001 + i * 137),
    joined: shift(-int(90, 700)),
    expiry: shift(a[5] === 'Expired' ? -int(3, 40) : a[5] === 'Suspended' ? -14 : int(6, 300)),
    lastRecharge: shift(-int(2, 40)),
    totalRecharged: int(8, 60) * 1000,
    totalDeducted: int(4, 40) * 1000,
    ownerKyc: 'Verified', docs: ['GST Certificate', 'PAN Card', 'Owner Aadhaar', 'Centre Photos'],
    documentPending: a[5] === 'Suspended'
  }));

  /* ---------------- Students ---------------- */
  const names = [
    'Aarav Kumar', 'Priya Sharma', 'Rohan Verma', 'Sneha Gupta', 'Vikas Yadav', 'Anjali Singh',
    'Rahul Mehta', 'Pooja Kumari', 'Amit Ranjan', 'Neha Tiwari', 'Suresh Prasad', 'Kavita Devi',
    'Mohit Raj', 'Divya Rani', 'Arjun Das', 'Ritu Kumari', 'Deepak Mandal', 'Suman Kumari',
    'Abhishek Kumar', 'Nisha Kumari', 'Manish Gupta', 'Poonam Sinha', 'Sandeep Mahto', 'Rekha Kumari',
    'Ajay Oraon', 'Laxmi Devi', 'Sumit Kumar', 'Kiran Devi', 'Ravi Kumar', 'Sarita Kumari',
    'Nitish Kumar', 'Anjali Murmu', 'Pankaj Kumar', 'Shalini Ekka', 'Bittu Kumar', 'Sunita Devi',
    'Gopal Prasad', 'Rupa Kumari', 'Chandan Kumar', 'Priti Sinha', 'Umesh Yadav', 'Nirmala Devi',
    'Sachin Kumar', 'Babita Kumari', 'Rajesh Mahato', 'Amrita Kumari', 'Vinod Kumar', 'Sapna Devi'
  ];
  const motherNames = ['Sunita Devi', 'Meena Sharma', 'Rekha Verma', 'Laxmi Gupta', 'Sarita Yadav', 'Kiran Singh'];
  const cities = ['Ranchi', 'Dhanbad', 'Patna', 'Bokaro', 'Hazaribagh', 'Gaya', 'Deoghar', 'Bhagalpur'];

  const statuses = ['Active', 'Active', 'Active', 'Active', 'Completed', 'Inactive'];
  const students = names.map((nm, i) => {
    const alc = alcs[i % alcs.length];
    const course = courses[(i * 3) % courses.length];
    const status = i === 5 ? 'Inactive' : (i % 11 === 0 ? 'Completed' : 'Active');
    const feeTotal = course.fee;
    const feePaid = status === 'Completed' ? feeTotal : [0.4, 0.7, 1, 0.55, 0.9][i % 5] * feeTotal;
    const attempt = i % 9 === 0 ? 2 : (i % 4 === 0 ? 0 : 1);
    const pass = attempt > 0 && (i % 5 !== 0);
    const marks = pass ? int(62, 96) : Math.max(18, int(28, 58));
    const registered = shift(-int(10, 320));
    const certStatus = pass ? (i % 3 === 0 ? 'Issued' : 'Pending') : 'Not eligible';
    return {
      id: 'stu-' + String(i + 1).padStart(3, '0'),
      regNo: 'CAMMS/2026/' + String(1180 + i * 7),
      name: nm,
      father: pick(['Ramesh', 'Suresh', 'Mahesh', 'Dinesh', 'Mukesh', 'Rajesh']) + ' ' + pick(['Kumar', 'Prasad', 'Yadav', 'Singh']),
      mother: pick(motherNames),
      gender: ['Priya', 'Sneha', 'Anjali', 'Pooja', 'Neha', 'Kavita', 'Divya', 'Ritu', 'Suman', 'Nisha', 'Poonam', 'Rekha', 'Laxmi', 'Kiran', 'Sarita', 'Shalini', 'Sunita', 'Rupa', 'Priti', 'Nirmala', 'Babita', 'Amrita', 'Sapna'].some(x => nm.indexOf(x) === 0) ? 'Female' : 'Male',
      dob: shift(-int(6300, 9500)),
      phone: '+91 9' + String(70000000 + i * 7919).slice(0, 9),
      email: nm.toLowerCase().replace(/[^a-z]+/g, '.') + '@gmail.com',
      address: 'Near ' + pick(['Ram Mandir', 'Bus Stand', 'High School', 'Post Office']) + ', ' + pick(cities) + ', ' + alc.state,
      alcId: alc.id, courseId: course.id, status,
      regDate: registered, feeTotal, feePaid: Math.round(feePaid),
      attempts: attempt, marks, pass, certStatus,
      examDate: shift(attempt ? -int(8, 160) : int(2, 20)),
      docs: { photo: true, aadhaar: i % 8 !== 0, marksheet: i % 6 !== 0, signature: true },
      duplicate: i === 7 || i === 23,
      progress: [75, 40, 100, 62, 88, 25][i % 6],
      lastActive: shift(-int(0, 20))
    };
  });

  /* Keep the centre-level roll-up in step with the real student records so
     counters, drawers and reports never disagree. */
  alcs.forEach(a => { a.students = students.filter(s => s.alcId === a.id).length; });

  /* Demo student = Aarav Kumar, index 0, Web Development */
  students[0].courseId = 'crs-01';
  students[0].alcId = 'alc-01';
  students[0].status = 'Active';
  students[0].feeTotal = 18000; students[0].feePaid = 13500;
  students[0].attempts = 1; students[0].pass = true; students[0].marks = 78;
  students[0].certStatus = 'Issued';
  students[0].examDate = shift(-18);
  students[0].progress = 75;

  /* ---------------- Question bank ---------------- */
  const QB = [
    ['WEB-101', 'Which HTML element is used to define the most important heading?', ['<head>', '<h1>', '<title>', '<header>'], 1],
    ['WEB-101', 'Which CSS property controls the space inside an element\u2019s border?', ['margin', 'padding', 'border-spacing', 'gap'], 1],
    ['WEB-101', 'What does the "DOM" stand for?', ['Document Object Model', 'Data Object Method', 'Display Output Mode', 'Document Oriented Markup'], 0],
    ['WEB-101', 'Which JavaScript keyword declares a block-scoped variable that can be reassigned?', ['var', 'let', 'const', 'static'], 1],
    ['WEB-101', 'Which display value creates a flex container?', ['display: grid', 'display: inline', 'display: flex', 'display: block'], 2],
    ['WEB-101', 'Which tag correctly links an external stylesheet?', ['<style src="style.css">', '<link rel="stylesheet" href="style.css">', '<script href="style.css">', '<css file="style.css">'], 1],
    ['EXL-201', 'Which function finds a value in the left-most column and returns a column to its right?', ['SUMIF', 'VLOOKUP', 'CONCAT', 'ROUND'], 1],
    ['EXL-201', 'What does the shortcut Ctrl + Shift + L do in Excel?', ['Locks cells', 'Toggles filters', 'Inserts a chart', 'Opens a new workbook'], 1],
    ['EXL-201', 'Which function counts cells that meet multiple conditions?', ['COUNT', 'COUNTA', 'COUNTIFS', 'COUNBLANK'], 2],
    ['EXL-201', 'A pivot table is primarily used to…', ['Format fonts', 'Summarise large data sets', 'Print worksheets', 'Protect the workbook'], 1],
    ['EXL-201', 'Which symbol starts a formula in Excel?', ['+', '=', '#', '@'], 1],
    ['EXL-201', 'Which chart type is best for showing a trend over months?', ['Pie chart', 'Doughnut chart', 'Line chart', 'Radar chart'], 2],
    ['TAL-101', 'In double-entry accounting, every transaction affects at least how many accounts?', ['One', 'Two', 'Three', 'Four'], 1],
    ['TAL-101', 'Which voucher records a cash sale in Tally Prime?', ['Payment', 'Receipt', 'Contra', 'Journal'], 1],
    ['TAL-101', 'GSTR-3B is a return for…', ['Annual turnover', 'Monthly summary of sales & purchases', 'Income tax', 'TDS only'], 1],
    ['TAL-101', 'The "golden rule" for a debit to a nominal account means…', ['Debit all expenses and losses', 'Credit all expenses', 'Debit the receiver', 'Credit the giver'], 0],
    ['TAL-101', 'Which shortcut opens the GST report in Tally Prime?', ['GSTR-1', 'Alt + G', 'F11', 'Ctrl + G'], 0],
    ['HRD-301', 'Which component is known as the "brain" of the computer?', ['RAM', 'CPU', 'GPU', 'SSD'], 1],
    ['HRD-301', 'What does "IP" stand for in IP address?', ['Internet Protocol', 'Internal Path', 'Integrated Port', 'Interface Packet'], 0],
    ['HRD-301', 'Which tool is used to attach an RJ-45 connector?', ['Crimping tool', 'Soldering iron', 'Multimeter', 'Screwdriver'], 0],
    ['HRD-301', 'A 192.168.1.1 address belongs to which range?', ['Public', 'Private', 'Loopback', 'Multicast'], 1],
    ['HRD-301', 'Which storage device has no moving parts?', ['HDD', 'SSD', 'DVD', 'Floppy'], 1],
    ['OFF-101', 'Which shortcut copies the selected text?', ['Ctrl + V', 'Ctrl + C', 'Ctrl + X', 'Ctrl + P'], 1],
    ['OFF-101', 'In PowerPoint, F5 starts the…', ['Spell check', 'Slide show', 'Save dialog', 'Format painter'], 1],
    ['OFF-101', 'Which email field hides other recipients?', ['To', 'Cc', 'Bcc', 'Subject'], 2],
    ['OFF-101', 'Which Excel symbol starts every formula?', ['=', '+', '@', '#'], 0],
    ['OFF-101', 'Which of these is a safe password habit?', ['Using your name', 'Reusing one password', 'Long unique passwords', 'Sharing with friends'], 2],
    ['DTP-201', 'In Photoshop, which tool removes areas with similar colours in one click?', ['Magic Wand', 'Crop', 'Pen', 'Dodge'], 0],
    ['DTP-201', 'Which file format supports transparency?', ['JPG', 'PNG', 'TIFF', 'BMP'], 1],
    ['DTP-201', 'CMYK is mainly used for…', ['Screens', 'Print', 'Video', '3D models'], 1],
    ['DTP-201', 'Which CorelDRAW tool creates smooth curves?', ['Rectangle', 'Ellipse', 'Bezier', 'Fill'], 2],
    ['DTP-201', '300 DPI is recommended for…', ['Web images', 'Print images', 'Social media', 'Icons'], 1],
    ['ENG-101', 'Choose the correct sentence.', ['She don\u2019t like tea.', 'She doesn\u2019t likes tea.', 'She doesn\u2019t like tea.', 'She not like tea.'], 2],
    ['ENG-101', 'The past tense of "go" is…', ['goed', 'gone', 'went', 'going'], 2],
    ['ENG-101', 'In a formal email, which closing is most professional?', ['Bye!', 'Thanks a lot!!', 'Regards,', 'See ya'], 2],
    ['ENG-101', 'Which word is an adjective?', ['Quickly', 'Happiness', 'Beautiful', 'Run'], 2],
    ['ENG-101', 'During an interview, you should…', ['Interrupt the panel', 'Maintain eye contact', 'Speak very softly', 'Avoid questions'], 1],
    ['BAS-101', 'A folder on a computer is used to…', ['Play music', 'Store and organise files', 'Increase RAM', 'Type documents'], 1],
    ['BAS-101', 'Which key combination saves a file?', ['Ctrl + S', 'Ctrl + O', 'Ctrl + N', 'Ctrl + D'], 0],
    ['BAS-101', 'What is UPI used for?', ['Receiving TV signals', 'Digital payments', 'Printing documents', 'Storing photos'], 1],
    ['BAS-101', 'DigiLocker is used to…', ['Play games', 'Store digital documents', 'Edit photos', 'Chat online'], 1],
    ['BAS-101', 'Which link is safest?', ['A random pop-up link', 'A link from an unknown SMS', 'The official bank website you typed', 'A shortened link in an email'], 2]
  ];

  const questions = QB.map((q, i) => {
    const course = courses.find(c => c.code === q[0]);
    return {
      id: 'q-' + String(i + 1).padStart(3, '0'),
      courseId: course.id, text: q[1], options: q[2], correct: q[3], marks: 1,
      usedIn: i % 7 === 0 ? 'midterm-web' : null
    };
  });

  /* ---------------- Exams ---------------- */
  const exams = [
    ['Mid-Term Online Assessment — Web Development', 'crs-01', shift(-18), 'Completed', 24, 75, 2],
    ['Semester Exam — Advanced Excel', 'crs-02', shift(2), 'Scheduled', 0, 60, 1],
    ['GST Practical Assessment — Tally Prime', 'crs-03', shift(-4), 'Completed', 18, 82, 1],
    ['Hardware & Network Fundamentals — Part A', 'crs-04', shift(6), 'Scheduled', 0, 60, 0],
    ['Office Skills Certification Test', 'crs-05', shift(0), 'Ongoing', 0, 45, 3],
    ['Design Portfolio Evaluation — DTP', 'crs-06', shift(12), 'Scheduled', 0, 90, 0],
    ['Spoken English Level-1 Assessment', 'crs-07', shift(-26), 'Completed', 31, 71, 1],
    ['Digital Literacy Final Test', 'crs-08', shift(-2), 'Completed', 42, 88, 2],
    ['Web Development — Re-exam Window', 'crs-01', shift(9), 'Scheduled', 0, 75, 0],
    ['Tally Prime Re-exam', 'crs-03', shift(15), 'Scheduled', 0, 82, 0]
  ].map((e, i) => ({
    id: 'exam-' + String(i + 1).padStart(2, '0'),
    title: e[0], courseId: e[1], date: e[2], status: e[3],
    attempts: e[4], duration: 60, passMark: 40, totalMarks: e[5],
    questions: 5, window: e[6] === 0 ? '09:00 – 18:00' : '10:00 – 13:00'
  }));

  /* Active demo exam for student portal */
  const demoPaper = {
    id: 'exam-02',
    title: 'Semester Exam — Advanced Excel',
    courseId: 'crs-02',
    duration: 45,
    passMark: 40,
    totalMarks: 10,
    questions: 10
  };

  /* ---------------- Certificates ---------------- */
  const certificateTemplates = [
    { id: 'tpl-01', name: 'Classic Navy', accent: '#1e3a5f', border: 'double', signatories: ['Dr. R. N. Prasad', 'Anita Sharma'], active: true },
    { id: 'tpl-02', name: 'Modern Emerald', accent: '#047857', border: 'solid', signatories: ['Dr. R. N. Prasad', 'Vikram Sen'], active: true },
    { id: 'tpl-03', name: 'Heritage Maroon', accent: '#9f1239', border: 'ornate', signatories: ['Dr. R. N. Prasad', 'Anita Sharma'], active: false }
  ];

  const certificates = students.filter(s => s.certStatus === 'Issued').map((s, i) => ({
    id: 'cert-' + String(i + 1).padStart(3, '0'),
    certNo: 'CAMMS/CERT/2026/' + String(3100 + i * 13),
    studentId: s.id, name: s.name, courseId: s.courseId, alcId: s.alcId,
    issueDate: shift(-int(2, 90)), status: i % 7 === 0 ? 'Pending' : 'Issued',
    templateId: 'tpl-01', marks: s.marks
  }));

  /* ---------------- Wallets / transactions ---------------- */
  const txnTypes = [
    { type: 'Credit', purpose: 'Wallet recharge — Razorpay', amt: [5000, 10000, 2000, 15000] },
    { type: 'Debit', purpose: 'Student registration — WEB-101', amt: [50] },
    { type: 'Debit', purpose: 'Exam fee — first attempt', amt: [300] },
    { type: 'Debit', purpose: 'Certificate issuance', amt: [100] },
    { type: 'Debit', purpose: 'Re-exam fee', amt: [100] },
    { type: 'Credit', purpose: 'Manual adjustment — goodwill credit', amt: [500, 1000] }
  ];
  const transactions = [];
  let tn = 1;
  alcs.forEach((a, ai) => {
    let bal = a.wallet;
    const rows = ai === 0 ? 16 : int(3, 8);
    for (let i = 0; i < rows; i++) {
      const t = txnTypes[Math.floor(rnd() * txnTypes.length)];
      const amount = t.amt[Math.floor(rnd() * t.amt.length)];
      bal = t.type === 'Credit' ? bal + amount : Math.max(0, bal - amount);
      transactions.push({
        id: 'TXN' + String(80421 + tn++),
        alcId: a.id,
        amount, type: t.type, purpose: t.purpose,
        date: shift(-int(0, 60)),
        status: 'Success',
        balance: bal
      });
    }
  });
  transactions.sort((a, b) => a.date < b.date ? 1 : -1);

  /* ---------------- CMS content ---------------- */
  const notices = [
    ['New exam schedule published for December 2026', 'Exams', shift(-1)],
    ['Wallet recharge offer — get 2% bonus this week', 'Payments', shift(-2)],
    ['Certificate template updated with digital credential verification', 'Certificates', shift(-4)],
    ['Question bank portal maintenance on Sunday 10 PM', 'System', shift(-6)],
    ['ALC subscription renewal window now open', 'ALC', shift(-9)]
  ].map((n, i) => ({ id: 'notice-' + (i + 1), text: n[0], tag: n[1], date: n[2] }));

  const testimonials = [
    ['Sunita Devi', 'Owner, Gyanodaya Computer Institute, Dhanbad', 'The wallet system is transparent — every rupee deducted is traceable. My centre grew from 40 to 120 students in a year.', 5],
    ['Aarav Kumar', 'Student, Web Development', 'I cleared the online exam from my phone at home. The full-screen exam let me focus and the certificate arrived in two days.', 5],
    ['Rajesh Ranjan', 'Owner, SkillBridge Digital Academy, Ranchi', 'Registering a student and paying the exam fee takes under a minute now. The Confirm & Pay step removed all confusion.', 4.5],
    ['Priya Sharma', 'Student, Advanced Excel', 'The results were published on time and I could download my certificate immediately. The QR verification is a great trust signal.', 5],
    ['Manoj Mahto', 'Owner, Pragati Study Centre, Hazaribagh', 'Reports let me see exactly which course brings the most enrolments. Renewal reminders saved my subscription from lapsing twice.', 4.5],
    ['Niraj Kumar', 'Owner, Utkarsh Computer Academy, Gaya', 'Support resolved my wallet adjustment the same day, with a reason logged. That kind of audit trail builds confidence.', 4]
  ].map((t, i) => ({ id: 'testi-' + (i + 1), name: t[0], role: t[1], quote: t[2], rating: t[3] }));

  const gallery = [
    ['gallery-classroom.jpg', 'Smart classroom session in progress', 'Images'],
    ['gallery-award.jpg', 'Annual achievers felicitation', 'Images'],
    ['gallery-lab.jpg', 'Computer lab — 24 workstations', 'Images'],
    ['gallery-hands.jpg', 'Trainer-led practical session', 'Images'],
    ['gallery-cert.jpg', 'Certificate distribution day', 'Images'],
    ['gallery-event.jpg', 'Skill mela 2026 — community event', 'Images'],
    ['gallery-workshop.jpg', 'Weekend coding workshop', 'Videos'],
    ['gallery-team.jpg', 'ALC owner orientation programme', 'Videos']
  ].map((g, i) => ({ id: 'gal-' + (i + 1), src: 'assets/img/' + g[0], title: g[1], type: g[2], date: shift(-int(3, 200)) }));

  const blogs = [
    {
      id: 'blog-01', title: 'How the ALC prepaid wallet keeps fees transparent',
      tag: 'Payments', date: shift(-3), author: 'Anita Sharma', cover: 'assets/img/blog-wallet.jpg', read: 6,
      excerpt: 'Every registration, exam and certificate charge is deducted from the centre wallet — leaving a complete audit trail. Here is how the system prevents duplicate charges and negative balances.',
      body: '<p>Before a student registration is submitted, the ALC sees the exact charge that will apply to their subscription plan. Nothing is deducted silently.</p><h4>The Confirm &amp; Pay step</h4><p>Each charged action — registration (₹50 baseline), first exam attempt (₹300), re-exam (₹100) and certificate issuance (₹100) — opens a confirmation dialog showing the amount, wallet balance and the resulting balance.</p><blockquote>If the wallet does not cover the action, the system blocks it with a visible error rather than allowing a negative balance.</blockquote><h4>What the ledger records</h4><ul><li>Amount and direction (credit / debit)</li><li>Purpose and linked student</li><li>Payment reference and running balance</li></ul><p>Manual adjustments are possible only with a mandatory written reason, which is stored with the admin identity.</p>',
      published: true
    },
    {
      id: 'blog-02', title: 'Inside the online exam engine: auto-save, timer and navigator',
      tag: 'Exams', date: shift(-8), author: 'Vikram Sen', cover: 'assets/img/blog-exam.jpg', read: 8,
      excerpt: 'A calm exam experience is an engineering decision. We explain the auto-save interval, the colour-coded question navigator and how auto-submit protects students at the final second.',
      body: '<p>The exam interface is deliberately minimal. One question on screen, one job at a time.</p><h4>Never lose an answer</h4><p>Answers are saved to the device every 30 seconds and whenever the student moves between questions. A subtle save indicator confirms each write.</p><h4>The navigator</h4><p>Numbered buttons show answered (green), skipped (orange) and unanswered (grey) questions at a glance — visible as a summary at most centres.</p><h4>Auto-submit</h4><p>With five minutes remaining the countdown turns red. At 00:00:00 the paper submits automatically, so a slow connection never costs a student their attempt.</p>',
      published: true
    },
    {
      id: 'blog-03', title: 'Certificate verification online — a modern trust layer',
      tag: 'Certificates', date: shift(-15), author: 'Anita Sharma', cover: 'assets/img/blog-qr.jpg', read: 5,
      excerpt: 'Each certificate carries a unique roll and registration number that resolves to a verification page. Employers can confirm a credential in seconds.',
      body: '<p>Paper certificates are easy to alter. An online verification link is not.</p><h4>What verification contains</h4><p>Every certificate number maps to a public verification record — student name, course, issue date and issuing centre.</p><h4>Corrections without friction</h4><p>If a name is misspelt, the ALC raises a correction request. The certificate is reissued with the same number plus a revision suffix, preserving the audit trail.</p>',
      published: true
    },
    {
      id: 'blog-04', title: 'From enquiry to enrolled student in four clear steps',
      tag: 'Process', date: shift(-21), author: 'Rohit Bansal', cover: 'assets/img/blog-flow.jpg', read: 4,
      excerpt: 'A walkthrough of the complete journey: online enquiry, ALC review, course assignment and the first exam booking.',
      body: '<p>The platform is designed so that nobody has to guess what happens next.</p><ol><li>The visitor submits an enquiry from the public website.</li><li>The enquiry lands in the admin CMS inbox and is routed to a nearby ALC.</li><li>The ALC registers the student, assigns a course and pays the registration charge from the wallet.</li><li>The student receives their registration number by email and appears in the exam roster.</li></ol>',
      published: true
    },
    {
      id: 'blog-05', title: 'What changed in the December exam cycle',
      tag: 'Announcements', date: shift(-30), author: 'Admin Desk', cover: 'assets/img/blog-exam.jpg', read: 3,
      excerpt: 'Re-exam windows now open 48 hours after result publication, and the re-attempt fee stays at ₹100. Here is the full schedule.',
      body: '<p>The December cycle includes a dedicated re-exam window for every course.</p><p>Results are published within 72 hours of the exam closing. Students who do not clear a paper can be registered for the next re-exam window by their centre.</p>',
      published: true
    },
    {
      id: 'blog-06', title: 'A guide to choosing the right subscription plan',
      tag: 'ALC', date: shift(-38), author: 'Anita Sharma', cover: 'assets/img/blog-wallet.jpg', read: 5,
      excerpt: 'Starter, Quarterly, Annual or Enterprise? A quick framework for centres based on course count and monthly registrations.',
      body: '<p>Pick the plan that matches the number of courses you actually run.</p><h4>Rule of thumb</h4><p>Centres registering more than 40 students a month usually save money on the Half-Yearly or Annual plan, because the per-student registration charge drops.</p>',
      published: true
    }
  ];

  const faqs = [
    ['Registration', 'How do I register as a student?', 'You can register online from the Student Registration page, or visit any authorised ALC and ask the staff to register you. You will receive a unique registration number by email once your course is assigned.'],
    ['Registration', 'Can I register without visiting a centre?', 'Yes. Online registration creates a profile and an admin routes it to the nearest ALC for course assignment and document verification.'],
    ['Registration', 'What documents are required?', 'A photograph, an address or identity proof (Aadhaar preferred) and your last qualifying marksheet. Centre staff will verify the originals.'],
    ['Fees', 'What is the course fee and who collects it?', 'Course fees are set per course and are collected by your ALC using their accepted payment methods. Your payment history appears under Fees & Receipts.'],
    ['Fees', 'Are online payments supported?', 'ALC wallets are recharged online through the payment gateway. Student course fees are settled directly with the centre; the platform records each receipt.'],
    ['Fees', 'Do I get a receipt for my fee payment?', 'Yes. Every payment recorded by your centre generates a downloadable receipt in your student dashboard.'],
    ['Fees', 'Why can the registration charge differ between centres?', 'The registration charge depends on the centre\u2019s subscription plan. The baseline is ₹50 and plans may vary it between ₹40 and ₹55.'],
    ['Exams', 'How does the online exam work?', 'The exam opens in full-screen mode with a countdown timer. Answers auto-save every 30 seconds. The paper submits automatically when time runs out.'],
    ['Exams', 'What happens if my internet disconnects?', 'Answers are stored on the device. On reconnect, the console checks the exam policy and lets you resume if permitted.'],
    ['Exams', 'When are results published?', 'Results are usually published within 72 hours of the exam window closing. You receive a notification and the result appears in your dashboard.'],
    ['Exams', 'What is the re-exam fee?', 'The re-exam fee is ₹100 per attempt, paid by your ALC from their wallet at registration.'],
    ['Exams', 'What is the first exam fee?', 'The first attempt is ₹300 per student and is charged to the centre wallet when the student is registered for the exam.'],
    ['Certificates', 'When am I eligible for a certificate?', 'After you clear the final assessment and your fee clearance status is confirmed, your centre can request certificate issuance.'],
    ['Certificates', 'How is the certificate delivered?', 'You can download the PDF from your dashboard. Each certificate carries a unique certificate number and an online verification link.'],
    ['Certificates', 'How can an employer verify my certificate?', 'Enter the certificate number or open the verification link printed on the certificate. It shows your name, course, issue date and centre.'],
    ['ALC', 'How does a centre join the platform?', 'Submit the ALC application form from the public website with your centre details and documents. After approval you choose a subscription plan and recharge your wallet.']
  ].map((f, i) => ({ id: 'faq-' + (i + 1), cat: f[0], q: f[1], a: f[2] }));

  const enquiries = [
    ['Ankit Raj', 'ankit.raj@gmail.com', 'Course enquiry', 'I want to know the fee and timing for the Web Development course at a centre near Kanke, Ranchi.', shift(-1), false],
    ['Meera Gupta', 'meera.g@yahoo.com', 'ALC application', 'We run a training centre in Bokaro and would like to apply as an authorised learning centre.', shift(-2), false],
    ['Sohail Khan', 'sohail.k@gmail.com', 'Support', 'My son registered last week but has not received a registration number yet.', shift(-3), true],
    ['Rani Oraon', 'rani.oraon@gmail.com', 'Course enquiry', 'Do you offer evening batches for the Spoken English course?', shift(-4), false],
    ['Devendra Prasad', 'dev.prasad@outlook.com', 'ALC application', 'Requesting a callback about the Annual subscription plan for two centres.', shift(-6), true],
    ['Nusrat Jahan', 'nusrat.j@gmail.com', 'Support', 'I could not download my certificate. The page shows "not eligible" although I passed.', shift(-7), true],
    ['Harsh Vardhan', 'harsh.v@gmail.com', 'Course enquiry', 'Is Tally Prime with GST available as a weekend course?', shift(-9), false],
    ['Suman Lata', 'sumanlata@gmail.com', 'Support', 'Please update my registered mobile number.', shift(-11), true]
  ].map((e, i) => ({ id: 'enq-' + (i + 1), name: e[0], email: e[1], subject: e[2], message: e[3], date: e[4], read: e[5] }));

  const banners = [
    { id: 'ban-01', title: 'Admissions open — December 2026 batch', subtitle: 'Job-ready computer courses at authorised centres near you.', cta: 'Explore Courses', link: 'courses.html', image: 'assets/img/course-webdev.jpg', active: true },
    { id: 'ban-02', title: 'Become an Authorised Learning Centre', subtitle: 'Run certified courses with a transparent prepaid wallet.', cta: 'Apply Now', link: 'alc.html', image: 'assets/img/gallery-classroom.jpg', active: true },
    { id: 'ban-03', title: 'Certificate verification in seconds', subtitle: 'Every certificate carries an official number and a public verification link.', cta: 'Verify a Certificate', link: 'contact.html', image: 'assets/img/blog-qr.jpg', active: false }
  ];

  const plansMini = plans.map(p => ({ id: p.id, name: p.name, price: p.price, months: p.months, regCharge: p.regCharge }));

  const charges = [
    { id: 'chg-01', name: 'Student registration', code: 'REG', amount: 50, type: 'Per student', editable: true },
    { id: 'chg-02', name: 'First exam attempt', code: 'EXAM', amount: 300, type: 'Per student', editable: true },
    { id: 'chg-03', name: 'Re-exam attempt', code: 'REEXAM', amount: 100, type: 'Per attempt', editable: true },
    { id: 'chg-04', name: 'Certificate issuance', code: 'CERT', amount: 100, type: 'Per certificate', editable: true },
    { id: 'chg-05', name: 'ALC commission', code: 'COMM', amount: 10, type: 'Percent', editable: true }
  ];

  const org = {
    name: 'TechVian Academy', short: 'TechVian', brandName: 'TechVian Academy',
    tagline: 'Learn • Practice • Grow',
    email: 'hello@techvian.in', phone: '+91 651 234 5678', altPhone: '+91 98350 11223',
    callPhone: '+919835011223', whatsapp: '919835011223',
    address: '3rd Floor, Skyline Tower, Kanke Road, Ranchi, Jharkhand 834008',
    signatory1: 'Dr. R. N. Prasad, Director', signatory2: 'Anita Sharma, Registrar',
    gst: '20AABCU9603R1ZM', pan: 'AABCU9603R'
  };

  const tax = { gst: true, gstRate: 18, cgst: 9, sgst: 9, igst: false, inclusive: false };

  const notifications = [
    ['ALC', 'Saksham Skill Centre has been suspended pending document renewal.', shift(-1)],
    ['Wallet', 'Wallet balance for SkillBridge Digital Academy fell below ₹500.', shift(-2)],
    ['Exam', 'Office Skills Certification Test is live now — 3 attempts in progress.', shift(0)],
    ['Cert', '4 certificates pending issuance across 2 centres.', shift(-3)]
  ].map((n, i) => ({ id: 'notif-' + (i + 1), kind: n[0], text: n[1], date: n[2], read: false }));

  window.SEED = {
    org, tax, categories, courses, plans, alcs, students, questions, exams,
    certificateTemplates, certificates, transactions, charges,
    banners, blogs, gallery, testimonials, notices, faqs, enquiries,
    notifications, demoPaper,
    months: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
    monthlyRegistrations: [212, 268, 244, 331, 296, 378],
    resultTrend: [62, 66, 71, 69, 74, 78],
    passFail: [78, 22],
    collegeCats: ['IT & Software', 'Accounting', 'Office Skills', 'Creative & Design', 'Soft Skills', 'Programming', 'Digital Marketing']
  };
})();
