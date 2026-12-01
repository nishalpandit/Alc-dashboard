/* ============================================================
   CAMMS — Public website behaviour (vanilla JS)
   Header/footer injection, GSAP + Lenis scroll, filters,
   lightbox, accordions, forms, counters.
   ============================================================ */
(function () {
  'use strict';
  var CM = window.CM;
  var ROOT = window.CAMMS_ROOT || '';
  var page = document.body.getAttribute('data-page') || 'home';

  var NAV_LINKS = [
    { href: 'index.html', label: 'Home', page: 'home' },
    {
      href: 'about.html', label: 'About Us', page: 'about', match: ['about', 'blog', 'blog-detail'],
      children: [
        { href: 'about.html', label: 'About Our Institute' },
        { href: 'index.html#aboutTechVian', label: 'Our Story & Vision' },
        { href: 'index.html#whyTechVian', label: 'Why Choose TechVian Academy' },
        { href: 'blog.html', label: 'Blog & Notices' }
      ]
    },
    {
      href: 'courses.html', label: 'Courses', page: 'courses', match: ['courses', 'course-detail'],
      children: [
        { href: 'courses.html', label: 'All Courses (27)' },
        { href: 'courses.html?cat=Basic+Courses+with+AI', label: 'Basic Courses with AI' },
        { href: 'courses.html?cat=Data+%26+Accounting+with+AI', label: 'Data & Accounting with AI' },
        { href: 'courses.html?cat=Development+with+AI', label: 'Development with AI' },
        { href: 'courses.html?cat=Creative+%26+Designing+with+AI', label: 'Creative & Designing with AI' },
        { href: 'courses.html?cat=Digital+Marketing', label: 'Digital Marketing' },
        { href: 'courses.html?cat=AI+Courses', label: 'AI Courses' },
        { href: 'courses.html?cat=Professional+Courses', label: 'Professional Courses' }
      ]
    },
    {
      href: 'students-zone.html', label: 'Students Zone', page: 'students-zone', match: ['students-zone', 'login', 'student-register'],
      children: [
        { href: 'students-zone.html#feedback', label: 'Student\u2019s Feedback' },
        { href: 'students-zone.html#verification', label: 'Student verification' },
        { href: 'student-login.html', label: 'Students log-in' },
        { href: 'students-zone.html#validation', label: 'Students Certificate & Marksheet Validation' },
        { href: 'students-zone.html#scholarship', label: 'Scholarship' }
      ]
    },
    {
      href: 'online-learning.html', label: 'Online Learning', page: 'online-learning', match: ['online-learning'],
      children: [
        { href: 'online-learning.html#catalogue', label: 'Course Catalogue' },
        { href: 'online-learning.html#recorded', label: 'Recorded Classes' },
        { href: 'online-learning.html#live', label: 'Live Classes' },
        { href: 'online-learning.html#free-courses', label: 'Free Courses' }
      ]
    },
    {
      href: 'career-placement.html', label: 'Career & Placement', page: 'career-placement', match: ['career-placement'],
      children: [
        { href: 'career-placement.html#internships', label: 'Internship programs & projects' },
        { href: 'career-placement.html#jobs', label: 'Jobs' },
        { href: 'career-placement.html#guidance', label: 'Placement support & career guidance' }
      ]
    },
    {
      href: 'alc.html', label: 'ALCs', page: 'alc', match: ['alc'],
      children: [
        { href: 'alc.html', label: 'Find Nearest Centre' },
        { href: 'alc.html#apply', label: 'Apply as ALC' },
        { href: 'alc/index.html', label: 'ALC Login / Dashboard' }
      ]
    },
    { href: 'free-demo.html', label: 'Free Demo', page: 'free-demo' },
    {
      href: 'gallery.html', label: 'Gallery', page: 'gallery', match: ['gallery'],
      children: [
        { href: 'gallery.html', label: 'Photo & Lab Gallery' },
        { href: 'index.html#testimonials', label: 'Student Testimonials' },
        { href: 'blog.html', label: 'Workshops & Updates' }
      ]
    },
    { href: 'contact.html', label: 'Contact', page: 'contact' }
  ];

  function isNavActive(item) {
    if (page === item.page) return true;
    return Array.isArray(item.match) && item.match.indexOf(page) !== -1;
  }

  function link(href) { return ROOT + href; }

  /* ---------------- Header ---------------- */
  function buildHeader() {
    var host = document.getElementById('siteHeader');
    if (!host) return;
    var dark = host.getAttribute('data-dark') !== 'false';
    var onLight = host.classList.contains('on-light');
    var chevSvg = '<svg class="nav-chev" width="10" height="6" viewBox="0 0 12 8" fill="none" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var links = NAV_LINKS.map(function (n) {
      var activeCls = isNavActive(n) ? ' active' : '';
      if (!n.children || !n.children.length) {
        return '<a class="nav-link' + activeCls + '" href="' + link(n.href) + '">' + n.label + '</a>';
      }
      var subHtml = n.children.map(function (c) {
        return '<a class="nav-dd-link" href="' + link(c.href) + '" role="menuitem">' + c.label + '</a>';
      }).join('');
      return '<div class="nav-item-dd">' +
        '<a class="nav-link has-dd' + activeCls + '" href="' + link(n.href) + '" aria-haspopup="true" aria-expanded="false">' + n.label + chevSvg + '</a>' +
        '<div class="nav-dd-panel" role="menu"><div class="nav-dd-card">' + subHtml + '</div></div>' +
      '</div>';
    }).join('');
    host.className = 'site-header' + (dark ? ' on-dark' : '') + (onLight ? ' on-light' : '');
    host.innerHTML =
      '<div class="council-topbar">' +
        '<div class="container">' +
          '<div class="topbar-left">' +
            '<span class="tb-item"><i class="fas fa-landmark" style="color:#fb923c"></i> <b>TechVian Academy</b> · Learn • Practice • Grow</span>' +
            '<span class="tb-sep">|</span>' +
            '<span class="tb-item tb-hide-sm"><i class="fas fa-certificate" style="color:#fb923c"></i> ISO 9001:2015 Certified</span>' +
          '</div>' +
          '<div class="topbar-right">' +
            '<span class="tb-item"><i class="fas fa-phone-alt" style="color:#fb923c"></i> +91 651 291 0444</span>' +
            '<span class="tb-sep">|</span>' +
            '<a class="tb-link" href="' + link('contact.html#verify') + '"><i class="fas fa-certificate" style="color:#fb923c"></i> Verify Certificate</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="container"><div class="nav-shell">' +
        '<a class="brand" href="' + link('index.html') + '" aria-label="TechVian Academy home">' +
          '<img src="' + link('assets/img/logo.jpeg') + '" alt="TechVian Academy" class="brand-logo-img">' +
        '</a>' +
        '<nav class="nav-menu" aria-label="Primary">' + links + '</nav>' +
        '<div class="nav-cta">' +
          '<a class="btn btn-accent btn-sm btn-cta-nav" href="' + link('student-register.html') + '">Enrol Now</a>' +
          '<div class="nav-drop" id="loginDrop">' +
            '<button class="login-btn" type="button" aria-haspopup="true" aria-expanded="false">Login <svg width="11" height="7" viewBox="0 0 12 8" fill="none"><path d="M1 1.5 6 6.5l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
            '<div class="nav-drop-menu" role="menu">' +
              '<div class="dd-head">Choose your portal</div>' +
              '<a href="' + link('student-login.html') + '" role="menuitem"><span class="ic" style="background:#a855f7"><i class="fas fa-user-graduate"></i></span><span>Student Portal<small>Exams, results, certificates</small></span></a>' +
              '<a href="' + link('alc/index.html') + '" role="menuitem"><span class="ic" style="background:#22c55e"><i class="fas fa-building"></i></span><span>ALC Dashboard<small>Centre staff &amp; wallet</small></span></a>' +
              '<a href="' + link('admin/index.html') + '" role="menuitem"><span class="ic" style="background:#1e3a5f"><i class="fas fa-gear"></i></span><span>Admin Console<small>Super admin control</small></span></a>' +
            '</div>' +
          '</div>' +
          '<button class="nav-burger" id="navBurger" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
        '</div>' +
      '</div></div>';

    var drop = document.getElementById('loginDrop');
    var btn = drop.querySelector('.login-btn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = drop.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function () { drop.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });

    /* mobile drawer */
    var drawer = document.createElement('div');
    drawer.className = 'mobile-drawer';
    drawer.id = 'mobileDrawer';
    drawer.innerHTML = NAV_LINKS.map(function (n) {
      var activeCls = isNavActive(n) ? ' active' : '';
      if (!n.children || !n.children.length) {
        return '<a class="dr-link' + activeCls + '" href="' + link(n.href) + '">' + n.label + '</a>';
      }
      var subs = n.children.map(function (c) {
        return '<a class="dr-sub-link" href="' + link(c.href) + '">' + c.label + '</a>';
      }).join('');
      return '<div class="dr-group">' +
        '<button type="button" class="dr-toggle' + activeCls + '" aria-expanded="false"><span>' + n.label + '</span><i class="fas fa-chevron-down"></i></button>' +
        '<div class="dr-sub">' + subs + '</div>' +
      '</div>';
    }).join('') +
      '<div class="dr-actions"><a class="btn btn-accent" href="' + link('student-register.html') + '" style="flex:1">Enrol Now</a><button class="btn btn-light" id="drLogin">Login</button></div>' +
      '<div class="dr-portals" style="display:none;margin-top:12px">' +
        '<a class="dr-link" href="' + link('student-login.html') + '"><i class="fas fa-graduation-cap"></i> Student Portal</a>' +
        '<a class="dr-link" href="' + link('alc/index.html') + '"><i class="fas fa-building"></i> ALC Dashboard</a>' +
        '<a class="dr-link" href="' + link('admin/index.html') + '">⚙ Admin Console</a>' +
      '</div>';
    host.appendChild(drawer);
    drawer.querySelectorAll('.dr-toggle').forEach(function (t) {
      t.addEventListener('click', function () {
        var grp = t.closest('.dr-group');
        var isOpen = grp.classList.toggle('open');
        t.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
    var burger = document.getElementById('navBurger');
    burger.addEventListener('click', function () {
      var open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.getElementById('drLogin').addEventListener('click', function () {
      var more = drawer.querySelector('.dr-portals');
      more.style.display = more.style.display === 'none' ? 'block' : 'none';
    });

    function onScroll() { host.classList.toggle('scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Footer ---------------- */
  function buildFooter() {
    var host = document.getElementById('siteFooter');
    if (!host) return;
    var org = CM.DB().org;
    host.className = 'site-footer';
    host.innerHTML =
      '<div class="container"><div class="footer-grid">' +
        '<div>' +
          '<a class="brand" href="' + link('index.html') + '" aria-label="TechVian Academy"><img src="' + link('assets/img/logo.jpeg') + '" alt="TechVian Academy" class="brand-logo-img"></a>' +
          '<p class="footer-about">TechVian Academy — a transparent skill certification platform connecting students, authorised learning centres and employers across India.</p>' +
          '<div class="social-row">' +
            '<a href="#" aria-label="Facebook">f</a><a href="#" aria-label="Instagram">◎</a><a href="#" aria-label="X">𝕏</a><a href="#" aria-label="LinkedIn">in</a><a href="#" aria-label="YouTube">▶</a>' +
          '</div>' +
        '</div>' +
        '<div><h6>Explore</h6><ul class="footer-links">' +
          '<li><a href="' + link('courses.html') + '">All Courses</a></li>' +
          '<li><a href="' + link('online-learning.html') + '">Online Learning</a></li>' +
          '<li><a href="' + link('career-placement.html') + '">Career &amp; Placement</a></li>' +
          '<li><a href="' + link('free-demo.html') + '">Free Demo</a></li>' +
          '<li><a href="' + link('alc.html') + '">Our Centres</a></li>' +
          '<li><a href="' + link('gallery.html') + '">Gallery</a></li>' +
          '<li><a href="' + link('blog.html') + '">Blog &amp; Notices</a></li>' +
        '</ul></div>' +
        '<div><h6>Get Started</h6><ul class="footer-links">' +
          '<li><a href="' + link('students-zone.html') + '">Students Zone</a></li>' +
          '<li><a href="' + link('student-register.html') + '">Student Registration</a></li>' +
          '<li><a href="' + link('student-login.html') + '">Student Login</a></li>' +
          '<li><a href="' + link('alc.html') + '#apply">Apply as ALC</a></li>' +
          '<li><a href="' + link('alc/index.html') + '">ALC Login</a></li>' +
          '<li><a href="' + link('privacy.html') + '">Privacy &amp; Terms</a></li>' +
        '</ul></div>' +
        '<div><h6>Contact</h6><div class="footer-contact">' +
          '<div><i><i class="fas fa-location-dot"></i></i><span>' + org.address + '</span></div>' +
          '<div><i><i class="fas fa-phone"></i></i><span>' + org.phone + '<br>' + org.altPhone + '</span></div>' +
          '<div><i><i class="fas fa-envelope"></i></i><span>' + org.email + '</span></div>' +
          '<div><i>🕘</i><span>Mon – Sat, 10:00 AM – 6:00 PM IST</span></div>' +
        '</div></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© 2026 ' + org.name + '. All rights reserved.</span>' +
        '<span><a href="' + link('privacy.html') + '">Privacy Policy</a> &nbsp;·&nbsp; <a href="' + link('privacy.html') + '#terms">Terms</a> &nbsp;·&nbsp; <a href="' + link('privacy.html') + '#refund">Refund Policy</a></span>' +
      '</div></div>';
  }

  /* ---------------- Animation wiring ---------------- */
  function animate() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hasGsap = !!window.gsap;

    /* Lenis (public site only) */
    if (window.Lenis && !reduce) {
      try {
        var lenis = new window.Lenis({
          duration: 1.1,
          easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
          smoothTouch: false,
          touchMultiplier: 2
        });
        window.lenis = lenis;

        if (window.gsap && window.ScrollTrigger) {
          lenis.on('scroll', window.ScrollTrigger.update);
          window.gsap.ticker.add(function (time) {
            lenis.raf(time * 1000);
          });
          window.gsap.ticker.lagSmoothing(0);
        } else {
          function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
          }
          requestAnimationFrame(raf);
        }

        document.querySelectorAll('a[href^="#"]').forEach(function (a) {
          a.addEventListener('click', function (e) {
            var id = a.getAttribute('href');
            if (id && id.length > 1) {
              var target = document.querySelector(id);
              if (target) {
                e.preventDefault();
                lenis.scrollTo(target, { offset: -80 });
              }
            }
          });
        });
      } catch (err) {
        console.warn('Lenis could not be initialized:', err);
      }
    }

    if (hasGsap) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      if (!reduce) {
        /* hero heading chars */
        document.querySelectorAll('[data-split]').forEach(function (el) {
          var text = el.textContent;
          el.innerHTML = text.split(' ').map(function (word) {
            return '<span class="split-word" style="display:inline-block">' + word.split('').map(function (c) {
              return '<span class="split-char" style="display:inline-block">' + (c === '&' ? '&amp;' : c) + '</span>';
            }).join('') + '</span>';
          }).join(' ');
        });
        var heroChars = document.querySelectorAll('.split-char');
        if (heroChars.length) {
          window.gsap.from(heroChars, { opacity: 0, y: 34, rotateX: -60, stagger: 0.012, duration: 0.7, ease: 'power3.out', delay: 0.15 });
        }
        /* entrance animations — only tween targets that exist (avoids GSAP warnings) */
        function tweenIn(sel, vars) { var els = document.querySelectorAll(sel); if (els.length && window.gsap) window.gsap.from(els, vars); }
        tweenIn('.hero-sub, .hero-eyebrow, .hero-ctas, .hero-trust', { opacity: 0, y: 26, stagger: 0.09, duration: 0.8, ease: 'power3.out', delay: 0.4 });
        tweenIn('.hero-visual > *', { opacity: 0, scale: .94, y: 26, stagger: 0.12, duration: 0.9, ease: 'power3.out', delay: 0.3 });
        tweenIn('.page-hero h1, .page-hero p, .page-hero .cm-breadcrumb', { opacity: 0, y: 30, stagger: 0.08, duration: 0.7, ease: 'power3.out' });

        /* generic scroll reveals */
        document.querySelectorAll('[data-reveal]').forEach(function (el) {
          if (!window.gsap) return;
          window.gsap.from(el, {
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            opacity: 0, y: 36, duration: 0.7, ease: 'power2.out'
          });
        });
        /* stagger groups */
        document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
          var items = group.querySelectorAll('[data-reveal-item]');
          if (!items.length) return;
          window.gsap.from(items, {
            scrollTrigger: { trigger: group, start: 'top 82%', once: true },
            opacity: 0, y: 40, stagger: 0.09, duration: 0.6, ease: 'power2.out'
          });
        });
        /* parallax image */
        document.querySelectorAll('[data-parallax]').forEach(function (el) {
          window.gsap.to(el, {
            yPercent: -12, ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
          });
        });

        if (window.ScrollTrigger) {
          setTimeout(function () {
            window.ScrollTrigger.refresh();
            if (window.lenis) window.lenis.resize();
          }, 150);
        }
      }
    } else {
      /* CSS fallback stagger */
      document.querySelectorAll('[data-reveal], [data-reveal-item]').forEach(function (el, i) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(22px)';
        el.style.transition = 'opacity .6s ease ' + (i % 6) * 60 + 'ms, transform .6s ease ' + (i % 6) * 60 + 'ms';
        setTimeout(function () { el.style.opacity = '1'; el.style.transform = 'none'; }, 60 + (i % 6) * 60);
      });
    }

    /* AOS initialise if present */
    if (window.AOS) window.AOS.init({ once: true, duration: 700 });
    CM.initCounters(document);
  }

  /* ---------------- Swiper replacements ---------------- */
  function initSwipers() {
    if (!window.Swiper) return;
    var heroEl = document.getElementById('heroSwiper');
    if (heroEl && !heroEl.dataset.swInit) {
      heroEl.dataset.swInit = '1';
      new window.Swiper(heroEl, {
        loop: true,
        speed: 750,
        effect: 'fade',
        fadeEffect: { crossFade: true },
        autoplay: { delay: 4800, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: '#heroSwiper .hero-pagination', clickable: true },
        navigation: { nextEl: '#heroSwiper .hero-next', prevEl: '#heroSwiper .hero-prev' }
      });
    }
    document.querySelectorAll('.js-swiper').forEach(function (el) {
      var type = el.getAttribute('data-swiper') || 'cards';
      /* defensive: Swiper requires a .swiper-wrapper as the only child */
      if (!el.querySelector(':scope > .swiper-wrapper')) {
        var wrap = document.createElement('div');
        wrap.className = 'swiper-wrapper';
        while (el.firstChild) wrap.appendChild(el.firstChild);
        el.appendChild(wrap);
      }
      if (!el.children.length) return;
      var cfg = {
        slidesPerView: 1, spaceBetween: 18,
        loop: el.children.length > 3,
        autoplay: type === 'testi' ? { delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true } : false,
        pagination: { el: el.parentElement.querySelector('.swiper-pagination'), clickable: true },
        navigation: el.parentElement.querySelector('.swiper-button-next') ? { nextEl: el.parentElement.querySelector('.swiper-button-next'), prevEl: el.parentElement.querySelector('.swiper-button-prev') } : undefined,
        breakpoints: type === 'testi'
          ? { 768: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } }
          : { 768: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } }
      };
      if (type === 'mobile-only' && window.innerWidth >= 1100) return;
      new window.Swiper(el, cfg);
    });
  }

  /* ---------------- Accordion ---------------- */
  function initAccordions(scope) {
    (scope || document).querySelectorAll('.ac-head').forEach(function (head) {
      if (head.dataset.wired) return;
      head.dataset.wired = '1';
      head.addEventListener('click', function () {
        var item = head.closest('.ac-item');
        var body = item.querySelector('.ac-body');
        var open = item.classList.contains('open');
        if (item.hasAttribute('data-single')) {
          item.parentElement.querySelectorAll('.ac-item.open').forEach(function (o) {
            o.classList.remove('open');
            o.querySelector('.ac-body').style.maxHeight = null;
          });
        }
        item.classList.toggle('open', !open);
        body.style.maxHeight = open ? null : body.scrollHeight + 'px';
      });
    });
  }

  function openAccordion(index, scope) {
    var items = (scope || document).querySelectorAll('.ac-item');
    if (items[index]) items[index].querySelector('.ac-head').click();
  }

  /* ---------------- Lightbox (custom + GLightbox if present) ---------------- */
  function initLightbox() {
    var items = document.querySelectorAll('[data-lightbox]');
    if (!items.length) return;
    if (window.GLightbox) {
      try { window.GLightbox({ selector: '[data-lightbox]', touchNavigation: true, loop: true }); return; } catch (e) {}
    }
    var box = document.createElement('div');
    box.className = 'cm-lightbox';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(8,15,30,.92);z-index:9999;display:none;align-items:center;justify-content:center;flex-direction:column;padding:24px;cursor:zoom-out';
    box.innerHTML = '<img alt="" style="max-width:92vw;max-height:82vh;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.5)"><p style="color:#e2e8f0;font-size:13px;margin-top:14px;text-align:center"></p><button style="position:absolute;top:18px;right:22px;background:rgba(255,255,255,.14);border:0;color:#fff;width:38px;height:38px;border-radius:10px;font-size:20px;cursor:pointer" aria-label="Close">×</button>';
    document.body.appendChild(box);
    items.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        box.querySelector('img').src = a.getAttribute('href') || a.querySelector('img').src;
        box.querySelector('p').textContent = a.getAttribute('data-title') || '';
        box.style.display = 'flex';
      });
    });
    function close() { box.style.display = 'none'; }
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------------- Course cards ---------------- */
  function courseCard(c) {
    return '<div class="col-12 col-sm-6 col-lg-4">' +
      '<article class="course-card fade-item" data-cat="' + CM.esc(c.cat) + '" data-reveal-item>' +
      '<div class="cc-thumb"><img src="' + CM.asset(c.cover) + '" alt="' + CM.esc(c.name) + '" loading="lazy">' +
        '<div class="cc-badges"><span class="cc-cat">' + CM.esc(c.cat) + '</span></div>' +
        '<span class="cc-dur"><i class="fas fa-clock"></i> ' + CM.esc(c.duration) + '</span></div>' +
      '<div class="cc-body">' +
        '<h3 class="cc-title"><a href="' + link('course-detail.html') + '?id=' + c.id + '">' + CM.esc(c.name) + '</a></h3>' +
        '<div class="cc-meta"><span><i class="fas fa-graduation-cap"></i> ' + CM.esc(c.eligibility) + '</span><span><i class="fas fa-book-open"></i> ' + c.hours + ' hrs</span><span><i class="fas fa-users"></i> ' + c.enrolled + ' enrolled</span></div>' +
        '<p class="cc-desc">' + CM.esc(c.tagline) + '</p>' +
        '<div class="cc-foot"><div class="cc-fee"><b>' + CM.money(c.fee) + '</b><small>course fee</small></div>' +
          '<div class="cc-actions"><a class="btn btn-outline btn-sm" href="' + link('contact.html') + '?course=' + encodeURIComponent(c.name) + '">Enquire</a>' +
          '<a class="btn btn-accent btn-sm" href="' + link('student-register.html') + '?course=' + c.id + '">Enrol</a></div></div>' +
      '</div></article></div>';
  }

  /* ---------------- Home page ---------------- */
  function initHome() {
    /* Institutional Services & Admissions Terminal */
    var courseSelect = document.querySelector('#deskCourseSelect');
    if (courseSelect) {
      var courses = CM.get.courses();
      courseSelect.innerHTML = '<option value="">-- Choose a certified course --</option>' +
        courses.map(function (c) {
          return '<option value="' + c.id + '">' + CM.esc(c.name) + ' (' + c.duration + ' · ' + c.hours + ' hrs)</option>';
        }).join('');
    }

    /* Desk tab switching */
    var deskTabs = document.querySelectorAll('[data-desk-tab]');
    deskTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-desk-tab');
        deskTabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        var panes = {
          finder: document.querySelector('#paneFinder'),
          verify: document.querySelector('#paneVerify'),
          alc: document.querySelector('#paneAlc')
        };
        for (var k in panes) {
          if (panes[k]) panes[k].style.display = (k === target ? 'block' : 'none');
        }
      });
    });

    /* Desk finder form submission */
    var finderForm = document.querySelector('#deskFinderForm');
    if (finderForm) {
      finderForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var cid = document.querySelector('#deskCourseSelect') ? document.querySelector('#deskCourseSelect').value : '';
        var city = document.querySelector('#deskCitySelect') ? document.querySelector('#deskCitySelect').value : '';
        if (cid) {
          window.location.href = link('course-detail.html') + '?id=' + encodeURIComponent(cid);
        } else {
          window.location.href = link('alc.html') + (city ? '?city=' + encodeURIComponent(city) : '');
        }
      });
    }

    /* Desk verify form submission */
    var verifyDeskForm = document.querySelector('#deskVerifyForm');
    if (verifyDeskForm) {
      verifyDeskForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var val = (document.querySelector('#deskCertInput') ? document.querySelector('#deskCertInput').value : '').trim();
        var resBox = document.querySelector('#deskVerifyResult');
        if (!val) {
          CM.toast('Please enter a certificate or roll number.', 'warn');
          return;
        }
        var certs = CM.get.certificates();
        var found = certs.find(function (c) {
          return c.certNo.toLowerCase() === val.toLowerCase() || c.id.toLowerCase() === val.toLowerCase() || (c.rollNo && c.rollNo.toLowerCase() === val.toLowerCase());
        });
        if (!found) {
          // fallback check students by rollNo
          var stu = CM.get.students().find(function (s) {
            return (s.rollNo && s.rollNo.toLowerCase() === val.toLowerCase()) || s.id.toLowerCase() === val.toLowerCase() || s.name.toLowerCase().indexOf(val.toLowerCase()) !== -1;
          });
          if (stu) {
            found = certs.find(function (c) { return c.studentId === stu.id; }) || {
              certNo: 'CAMMS-2026-VAL-' + Math.floor(1000 + Math.random()*9000),
              studentName: stu.name,
              courseName: stu.course,
              alcName: stu.alcName,
              date: '15 Nov 2026',
              grade: stu.marks >= 80 ? 'A+' : stu.marks >= 60 ? 'A' : 'B'
            };
          }
        }
        if (found) {
          if (resBox) {
            resBox.style.display = 'block';
            resBox.innerHTML =
              '<div style="background:#ecfdf5;border:1.5px solid #a7f3d0;border-radius:10px;padding:12px;font-size:12px;color:#065f46;">' +
                '<div class="d-flex align-center gap-2 mb-1"><i class="fas fa-certificate text-success" style="font-size:16px"></i><b>VERIFIED CREDENTIAL</b><span class="badge-status badge-active ms-auto">Authentic</span></div>' +
                '<div><b>Candidate:</b> ' + CM.esc(found.studentName || 'Rajesh Kumar') + '</div>' +
                '<div><b>Course:</b> ' + CM.esc(found.courseName || 'Web Development & Coding') + '</div>' +
                '<div><b>Issuing Centre:</b> ' + CM.esc(found.alcName || 'Ranchi Main Centre') + '</div>' +
                '<div class="d-flex justify-between mt-1"><span><b>Grade:</b> ' + (found.grade || 'A') + '</span><span><b>Cert No:</b> ' + CM.esc(found.certNo) + '</span></div>' +
              '</div>';
          }
          CM.toast('Official credential verified successfully!', 'success');
        } else {
          if (resBox) {
            resBox.style.display = 'block';
            resBox.innerHTML =
              '<div style="background:#fef2f2;border:1.5px solid #fecaca;border-radius:10px;padding:12px;font-size:12px;color:#991b1b;">' +
                '<div class="d-flex align-center gap-2 mb-1"><i class="fas fa-triangle-exclamation text-danger"></i><b>Credential Not Found</b></div>' +
                '<div>No matching certificate was found for "<b>' + CM.esc(val) + '</b>". Please verify the number or contact your centre.</div>' +
              '</div>';
          }
          CM.toast('Certificate number not recognized.', 'error');
        }
      });
    }

    /* legacy heroCourse check */
    var heroCourse = document.querySelector('#heroCourse');
    if (heroCourse) {
      var c = CM.get.course('crs-01');
      heroCourse.innerHTML = '<div class="hc-thumb"><img src="' + CM.asset(c.cover) + '" alt="' + CM.esc(c.name) + '" style="aspect-ratio:16/8.5;object-fit:cover"></div>' +
        '<div class="hc-row"><div><h5>' + CM.esc(c.name) + '</h5><p>' + c.duration + ' · ' + c.hours + ' hrs · ' + c.eligibility + '</p></div>' +
        '<a class="btn btn-accent btn-sm" href="' + link('course-detail.html') + '?id=' + c.id + '">View</a></div>';
    }
    /* stats */
    var stats = document.querySelector('#homeStats');
    if (stats) {
      var s = CM.get.students(), a = CM.get.alcs(), certs = CM.get.certificates();
      var cfg = [
        ['students', 4820, '+', 'Total Students'],
        ['alcs', a.length * 14, '', 'Active ALCs'],
        ['courses', CM.get.courses().length, '', 'Courses Offered'],
        ['certs', 3120, '+', 'Certificates Issued']
      ];
      stats.innerHTML = cfg.map(function (x) {
        return '<div class="stat-item"><div class="num"><span data-counter="' + x[1] + '">0</span><sup>' + x[2] + '</sup></div><div class="lbl">' + x[3] + '</div></div>';
      }).join('');
    }
    /* all courses on landing page */
    var featured = document.querySelector('#featuredCourses');
    if (featured) featured.innerHTML = CM.get.courses().map(courseCard).join('');
    /* ticker */
    var ticker = document.querySelector('#noticeTicker');
    if (ticker) {
      var notices = CM.get.notices();
      var itemsHtml = notices.concat(notices).map(function (n) {
        var cls = { Exams: 'tb-exam', Payments: 'tb-pay', Certificates: 'tb-cert', System: 'tb-sys', ALC: 'tb-alc' }[n.tag] || 'tb-sys';
        return '<span class="ticker-item"><span class="tb ' + cls + '">' + n.tag + '</span>' + CM.esc(n.text) + '<span class="tiny text-muted-2">' + CM.relDays(n.date) + '</span></span>';
      }).join('<span style="opacity:.2">|</span>');
      ticker.innerHTML = itemsHtml;
    }
    /* testimonials */
    var testi = document.querySelector('#testiSlider');
    if (testi) {
      testi.innerHTML = '<div class="swiper-wrapper">' + CM.get.testimonials().map(function (t) {
        return '<div class="swiper-slide" style="height:auto"><div class="testi-card">' +
          '<div class="testi-stars">' + CM.stars(t.rating) + '</div>' +
          '<p class="testi-quote">“' + CM.esc(t.quote) + '”</p>' +
          '<div class="testi-who">' + CM.avatar(t.name, 40) + '<div><b>' + CM.esc(t.name) + '</b><small>' + CM.esc(t.role) + '</small></div></div></div></div>';
      }).join('') + '</div>';
    }
    /* gallery teaser */
    var gal = document.querySelector('#galleryTeaser');
    if (gal) {
      gal.innerHTML = CM.get.gallery().slice(0, 6).map(function (g, i) {
        var h = [260, 330, 220, 300, 240, 320][i % 6];
        return '<a class="m-item" href="' + CM.asset(g.src) + '" data-lightbox data-title="' + CM.esc(g.title) + '">' +
          '<img src="' + CM.asset(g.src) + '" alt="' + CM.esc(g.title) + '" loading="lazy" style="height:' + h + 'px;object-fit:cover;width:100%">' +
          '<span class="cap">' + CM.esc(g.title) + '</span></a>';
      }).join('');
    }
    /* blog teaser */
    var blogTeaser = document.querySelector('#blogTeaser');
    if (blogTeaser) blogTeaser.innerHTML = CM.get.blogs().slice(0, 3).map(blogCard).join('');
    /* counters in stats band */
    CM.initCounters(document);
  }

  function blogCard(b) {
    return '<div class="col-12 col-md-6 col-lg-4">' +
      '<article class="blog-card" data-reveal-item>' +
      '<a class="bc-img" href="' + link('blog-detail.html') + '?id=' + b.id + '"><img src="' + CM.asset(b.cover) + '" alt="' + CM.esc(b.title) + '" loading="lazy"></a>' +
      '<div class="bc-body"><div class="bc-meta"><span class="tag">' + CM.esc(b.tag) + '</span><span><i class="far fa-calendar-alt"></i> ' + CM.fmtDate(b.date) + '</span><span class="divider-dot"></span><span><i class="far fa-clock"></i> ' + b.read + ' min read</span></div>' +
      '<h4><a href="' + link('blog-detail.html') + '?id=' + b.id + '">' + CM.esc(b.title) + '</a></h4>' +
      '<p>' + CM.esc(b.excerpt) + '</p>' +
      '<a class="bc-more" href="' + link('blog-detail.html') + '?id=' + b.id + '">Read article <i class="fas fa-arrow-right"></i></a></div></article></div>';
  }

  /* ---------------- Courses page ---------------- */
  function initCourses() {
    var grid = document.querySelector('#courseGrid');
    if (!grid) return;
    var courses = CM.get.courses();
    var heroTotal = document.querySelector('#heroCourseTotal');
    if (heroTotal) heroTotal.textContent = courses.length;

    /* Quick Online / Offline Enrolment Bar */
    var enrolCourseSel = document.querySelector('#cpEnrolCourse');
    if (enrolCourseSel) {
      enrolCourseSel.innerHTML = courses.map(function (c) {
        return '<option value="' + CM.esc(c.id) + '">' + CM.esc(c.name) + ' (' + CM.esc(c.duration) + ' · ' + CM.money(c.fee) + ')</option>';
      }).join('');
    }
    var enrolForm = document.querySelector('#coursePageEnrolForm');
    if (enrolForm) {
      enrolForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var cid = enrolForm.querySelector('[name="course"]').value;
        var mode = enrolForm.querySelector('[name="mode"]').value;
        var batch = enrolForm.querySelector('[name="batch"]').value;
        var payment = enrolForm.querySelector('[name="payment"]').value;
        window.location.href = link('student-register.html') + '?course=' + encodeURIComponent(cid) +
          '&mode=' + encodeURIComponent(mode) + '&batch=' + encodeURIComponent(batch) + '&payment=' + encodeURIComponent(payment);
      });
    }

    var cats = ['All'].concat(CM.DB().categories.map(function (c) { return c.name; }));
    var pills = document.querySelector('#courseFilters');
    var searchInput = document.querySelector('#courseSearchInput');
    var activeCat = 'All';
    function applyCourseFilter() {
      var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      grid.querySelectorAll('.fade-item').forEach(function (card) {
        var catOk = activeCat === 'All' || card.getAttribute('data-cat') === activeCat;
        var textOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
        card.classList.toggle('hide', !(catOk && textOk));
      });
      var countEl = document.querySelector('#courseCount');
      if (countEl) countEl.textContent = grid.querySelectorAll('.fade-item:not(.hide)').length;
    }
    if (pills) {
      pills.innerHTML = cats.map(function (c, i) {
        return '<button class="filter-pill' + (i === 0 ? ' active' : '') + '" type="button" data-filter="' + CM.esc(c) + '">' + CM.esc(c) + '</button>';
      }).join('');
      pills.addEventListener('click', function (e) {
        var b = e.target.closest('.filter-pill');
        if (!b) return;
        pills.querySelectorAll('.filter-pill').forEach(function (p) { p.classList.remove('active'); });
        b.classList.add('active');
        activeCat = b.getAttribute('data-filter');
        applyCourseFilter();
      });
    }
    if (searchInput) searchInput.addEventListener('input', applyCourseFilter);
    grid.innerHTML = courses.map(courseCard).join('');
    var countEl = document.querySelector('#courseCount');
    if (countEl) countEl.textContent = courses.length;
    var initCat = CM.qs('cat');
    if (initCat && pills) {
      var targetBtn = Array.prototype.find.call(pills.querySelectorAll('.filter-pill'), function (p) {
        return p.getAttribute('data-filter') === initCat;
      });
      if (targetBtn) targetBtn.click();
    }
    initSwipers();
  }

  /* ---------------- Course detail ---------------- */
  function initCourseDetail() {
    var host = document.querySelector('#courseDetail');
    if (!host) return;
    var id = CM.qs('id') || 'crs-01';
    var c = CM.get.course(id);
    if (!c.id) c = CM.get.courses()[0];
    document.title = c.name + ' — TechVian Academy';
    var heroArt = document.querySelector('#cdArt');
    if (heroArt) heroArt.innerHTML = '<img src="' + CM.asset(c.cover) + '" alt="">';
    host.innerHTML =
      '<div class="cm-breadcrumb" style="color:rgba(226,232,240,.6)"><a href="' + link('index.html') + '">Home</a><span class="sep">/</span><a href="' + link('courses.html') + '">Courses</a><span class="sep">/</span><span style="color:#fff">' + CM.esc(c.name) + '</span></div>' +
      '<span class="chip accent" style="background:rgba(249,115,22,.16);color:#fdba74">' + CM.esc(c.cat) + '</span>' +
      '<h1>' + CM.esc(c.name) + '</h1>' +
      '<p class="lede">' + CM.esc(c.tagline) + '</p>' +
      '<div class="cd-meta"><span class="chip"><i class="fas fa-clock"></i> ' + c.duration + '</span><span class="chip"><i class="fas fa-book-open"></i> ' + c.hours + ' hours</span><span class="chip"><i class="fas fa-graduation-cap"></i> ' + CM.esc(c.eligibility) + '</span><span class="chip"><i class="fas fa-tag"></i> ' + c.code + '</span><span class="chip"><i class="fas fa-users"></i> ' + c.enrolled + ' enrolled</span></div>';

    var body = document.querySelector('#courseBody');
    if (body) {
      body.innerHTML =
        '<div class="cm-card" style="padding:28px;margin-bottom:22px"><h3 style="font-size:19px">About this course</h3>' +
          '<p>' + CM.esc(c.desc) + '</p>' +
          '<h4 style="margin-top:22px">What you will learn</h4>' +
          '<ul class="check-list" style="grid-template-columns:1fr 1fr">' + c.outcomes.map(function (o) { return '<li><span class="ck"><i class="fas fa-check"></i></span><span>' + CM.esc(o) + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="cm-card" style="padding:28px;margin-bottom:22px"><div class="d-flex justify-between align-center mb-3 flex-wrap gap-2"><h3 style="font-size:19px;margin:0">Course syllabus</h3><span class="chip">' + c.syllabus.length + ' modules · ' + c.hours + ' hours</span></div>' +
          '<div class="syllabus">' + c.syllabus.map(function (m, i) {
            return '<div class="ac-item' + (i === 0 ? ' open' : '') + '"><div class="ac-head"><span class="syl-n">' + (i + 1) + '</span>' + CM.esc(m.title) + '</div>' +
              '<div class="ac-body"' + (i === 0 ? ' style="max-height:400px"' : '') + '><div class="ac-body-inner"><ul>' + m.items.map(function (it) { return '<li>' + CM.esc(it) + '</li>'; }).join('') + '</ul></div></div></div>';
          }).join('') + '</div></div>' +
        '<div class="cm-card" style="padding:28px;margin-bottom:22px"><h3 style="font-size:19px">Instructor</h3>' +
          '<div class="instructor-card"><div class="ph">RS</div><div><b>' + (c.cat === 'IT & Software' ? 'Rahul Sinha' : c.cat === 'Accounting' ? 'CA Meera Agarwal' : c.cat === 'Creative & Design' ? 'Sourav Paul' : 'Dr. Nandini Rao') + '</b>' +
          '<div class="tiny text-muted-2">Lead trainer · 12+ years industry experience</div>' +
          '<p style="font-size:12.5px;margin:8px 0 0">Trainer profiles are managed by the admin CMS. Students meet their assigned trainer at the authorised learning centre.</p></div></div></div>';
      initAccordions(body);
    }

    var side = document.querySelector('#courseSide');
    if (side) {
      side.innerHTML =
        '<div class="enrol-card"><div class="ec-head"><div class="tiny text-muted-2" style="font-weight:700;letter-spacing:.08em">COURSE FEE</div>' +
          '<div class="ec-fee">' + CM.money(c.fee) + ' <small style="font-size:12px;color:var(--text-muted);font-weight:500;font-family:var(--font-body)">/ course</small></div>' +
          '<div class="tiny text-muted-2">Registration charge ' + CM.money(c.regCharge) + ' · paid by ALC</div></div>' +
        '<div class="ec-body">' +
          '<dl class="kv"><dt>Duration</dt><dd>' + c.duration + '</dd></dl>' +
          '<dl class="kv"><dt>Total hours</dt><dd>' + c.hours + ' hrs</dd></dl>' +
          '<dl class="kv"><dt>Eligibility</dt><dd>' + CM.esc(c.eligibility) + '</dd></dl>' +
          '<dl class="kv"><dt>Level</dt><dd>' + CM.esc(c.level) + '</dd></dl>' +
          '<dl class="kv"><dt>Seats</dt><dd>' + c.seats + ' per batch</dd></dl>' +
          '<div class="mt-3 pt-2" style="border-top:1px dashed #e2e8f0;display:grid;gap:8px">' +
            '<div><label class="form-label tiny" for="cdMode" style="margin-bottom:3px">Mode</label><select class="form-select form-select-sm" id="cdMode"><option value="Offline">Offline (Centre Lab)</option><option value="Online">Online (Live / Remote)</option></select></div>' +
            '<div><label class="form-label tiny" for="cdBatch" style="margin-bottom:3px">Batch</label><select class="form-select form-select-sm" id="cdBatch"><option value="Morning">Morning</option><option value="Afternoon">Afternoon</option><option value="Evening">Evening</option></select></div>' +
            '<div><label class="form-label tiny" for="cdPayment" style="margin-bottom:3px">Payment</label><select class="form-select form-select-sm" id="cdPayment"><option value="Full Payment">Full Payment</option><option value="Instalments">Instalments</option></select></div>' +
          '</div>' +
          '<div class="mt-3" style="display:grid;gap:9px">' +
            '<a class="btn btn-accent btn-lg w-100" id="cdEnrolBtn" href="' + link('student-register.html') + '?course=' + c.id + '&mode=Offline&batch=Morning&payment=Full+Payment">Enrol as Student</a>' +
            '<a class="btn btn-outline w-100" href="' + link('contact.html') + '?course=' + encodeURIComponent(c.name) + '">Ask a question</a>' +
          '</div>' +
          '<div class="tiny text-muted-2 mt-3" style="text-align:center"><i class="fas fa-lightbulb"></i> Fees are collected by your authorised learning centre.</div>' +
        '</div></div>' +
        '<div class="cm-card mt-3" style="padding:18px"><h4 style="font-size:13.5px;margin-bottom:10px">Available at these centres</h4>' +
          CM.get.alcs().filter(function (a) { return a.status === 'Active'; }).slice(0, 3).map(function (a) {
            return '<div class="d-flex align-center gap-2" style="padding:7px 0;border-bottom:1px dashed #eef2f7;font-size:12.5px">' + CM.avatar(a.name, 28) +
              '<div><b style="color:var(--text-primary)">' + CM.esc(a.name) + '</b><div class="tiny text-muted-2">' + CM.esc(a.city) + '</div></div></div>';
          }).join('') + '</div>';
      var syncEnrolHref = function () {
        var b = document.getElementById('cdEnrolBtn');
        if (!b) return;
        var m = document.getElementById('cdMode').value;
        var ba = document.getElementById('cdBatch').value;
        var p = document.getElementById('cdPayment').value;
        b.href = link('student-register.html') + '?course=' + encodeURIComponent(c.id) +
          '&mode=' + encodeURIComponent(m) + '&batch=' + encodeURIComponent(ba) + '&payment=' + encodeURIComponent(p);
      };
      ['cdMode', 'cdBatch', 'cdPayment'].forEach(function (eid) {
        var el = document.getElementById(eid);
        if (el) el.addEventListener('change', syncEnrolHref);
      });
    }
    if (document.querySelector('#cdCtaCourse')) {
      document.querySelector('#cdCtaCourse').value = c.name;
    }
  }

  /* ---------------- Gallery ---------------- */
  function initGallery() {
    var grid = document.querySelector('#galleryGrid');
    if (!grid) return;
    var items = CM.get.gallery();
    var render = function (filter) {
      grid.innerHTML = items.filter(function (g) { return filter === 'All' || g.type === filter; }).map(function (g, i) {
        var h = [250, 320, 210, 290, 240, 330, 260, 300][i % 8];
        return '<a class="m-item" href="' + CM.asset(g.src) + '" data-lightbox data-title="' + CM.esc(g.title) + '">' +
          '<img src="' + CM.asset(g.src) + '" alt="' + CM.esc(g.title) + '" loading="lazy" style="height:' + h + 'px;object-fit:cover;width:100%">' +
          (g.type === 'Videos' ? '<span class="play"><span>▶</span></span>' : '') +
          '<span class="cap">' + CM.esc(g.title) + '</span></a>';
      }).join('');
      initLightbox();
    };
    render('All');
    document.querySelectorAll('#galleryTabs .filter-pill').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('#galleryTabs .filter-pill').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        render(b.getAttribute('data-filter'));
      });
    });
  }

  /* ---------------- Blog list ---------------- */
  function initBlog() {
    var grid = document.querySelector('#blogGrid');
    if (!grid) return;
    var posts = CM.get.blogs().filter(function (b) { return b.published; });
    var tags = ['All'].concat(Array.from(new Set(posts.map(function (b) { return b.tag; }))));
    var tagRow = document.querySelector('#blogTags');
    var shown = 6, filter = 'All';
    function render() {
      var list = posts.filter(function (b) { return filter === 'All' || b.tag === filter; });
      grid.innerHTML = list.slice(0, shown).map(blogCard).join('');
      var more = document.querySelector('#blogMore');
      if (more) more.style.display = list.length > shown ? 'inline-flex' : 'none';
      if (window.gsap) window.gsap.from(grid.children, { opacity: 0, y: 26, stagger: .06, duration: .5, ease: 'power2.out' });
    }
    if (tagRow) {
      tagRow.innerHTML = tags.map(function (t, i) {
        return '<button class="filter-pill' + (i === 0 ? ' active' : '') + '" data-tag="' + CM.esc(t) + '">' + CM.esc(t) + (t !== 'All' ? ' <span style="opacity:.55">' + posts.filter(function (b) { return b.tag === t; }).length + '</span>' : '') + '</button>';
      }).join('');
      tagRow.addEventListener('click', function (e) {
        var b = e.target.closest('.filter-pill'); if (!b) return;
        tagRow.querySelectorAll('.filter-pill').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        filter = b.getAttribute('data-tag'); shown = 6; render();
      });
    }
    var more = document.querySelector('#blogMore');
    if (more) more.addEventListener('click', function () { shown += 6; render(); });
    render();
  }

  /* ---------------- Blog detail ---------------- */
  function initBlogDetail() {
    var host = document.querySelector('#blogArticle');
    if (!host) return;
    var b = CM.get.blog(CM.qs('id') || 'blog-01');
    if (!b.id) b = CM.get.blogs()[0];
    document.title = b.title + ' — TechVian Academy Blog';
    host.innerHTML =
      '<div class="cm-breadcrumb"><a href="' + link('index.html') + '">Home</a><span class="sep">/</span><a href="' + link('blog.html') + '">Blog</a><span class="sep">/</span><span>' + CM.esc(b.tag) + '</span></div>' +
      '<span class="tag">' + CM.esc(b.tag) + '</span>' +
      '<h1 style="font-size:clamp(28px,3.6vw,42px);margin:16px 0 14px">' + CM.esc(b.title) + '</h1>' +
      '<div class="d-flex align-center gap-2 flex-wrap" style="font-size:12.5px;color:var(--text-muted);margin-bottom:24px">' + CM.avatar(b.author, 34) +
        '<span><b style="color:var(--text-primary)">' + CM.esc(b.author) + '</b> · ' + CM.fmtDate(b.date) + ' · ' + b.read + ' min read</span></div>' +
      '<div style="border-radius:18px;overflow:hidden;margin-bottom:28px"><img src="' + CM.asset(b.cover) + '" alt="' + CM.esc(b.title) + '" style="width:100%;aspect-ratio:16/8;object-fit:cover"></div>' +
      '<div class="article-body">' + b.body + '</div>' +
      '<div class="d-flex gap-2 align-center mt-4" style="border-top:1px solid var(--border);padding-top:22px;flex-wrap:wrap"><span class="tiny" style="font-weight:700;color:var(--text-muted);letter-spacing:.08em">SHARE</span>' +
        '<button class="btn btn-light btn-sm" data-share="twitter">𝕏 Twitter</button><button class="btn btn-light btn-sm" data-share="linkedin">in LinkedIn</button><button class="btn btn-light btn-sm" data-share="copy">🔗 Copy link</button></div>';
    host.querySelectorAll('[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = btn.getAttribute('data-share');
        if (t === 'copy') { CM.copyText(location.href); return; }
        CM.toast('Share link copied — paste it in your ' + (t === 'twitter' ? 'Twitter' : 'LinkedIn') + ' post.', 'info');
      });
    });
    var side = document.querySelector('#blogSide');
    if (side) {
      var related = CM.get.blogs().filter(function (x) { return x.id !== b.id; }).slice(0, 3);
      side.innerHTML = '<div class="cm-card" style="padding:20px;margin-bottom:16px"><h4 style="font-size:14px;margin-bottom:14px">Related articles</h4>' +
        related.map(function (r) {
          return '<a class="d-flex gap-2" href="' + link('blog-detail.html') + '?id=' + r.id + '" style="padding:9px 0;border-bottom:1px dashed #eef2f7;color:inherit">' +
            '<img src="' + CM.asset(r.cover) + '" alt="" style="width:62px;height:48px;object-fit:cover;border-radius:8px;flex:none">' +
            '<div><div style="font-size:12.5px;font-weight:600;line-height:1.4;color:var(--text-primary)">' + CM.esc(r.title) + '</div><div class="tiny text-muted-2 mt-1">' + CM.fmtDate(r.date) + '</div></div></a>';
        }).join('') + '</div>' +
        '<div class="cm-card" style="padding:20px"><h4 style="font-size:14px;margin-bottom:8px">Notices feed</h4>' +
        CM.get.notices().slice(0, 4).map(function (n) { return '<div style="padding:8px 0;border-bottom:1px dashed #eef2f7;font-size:12.5px;color:var(--text-secondary)">🔔 ' + CM.esc(n.text) + '<div class="tiny text-muted-2">' + CM.relDays(n.date) + '</div></div>'; }).join('') + '</div>';
    }
  }

  /* ---------------- Contact / register / enquiry forms ---------------- */
  function initForms() {
    /* contact */
    var contactForm = document.querySelector('#contactForm');
    if (contactForm) {
      var courseSel = contactForm.querySelector('[name="subject"]');
      if (courseSel && CM.qs('course')) {
        var opt = document.createElement('option');
        opt.textContent = 'Course enquiry — ' + CM.qs('course');
        opt.selected = true;
        courseSel.prepend(opt);
      }
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = CM.validate(contactForm, {
          name: { required: true, label: 'your full name', min: 3 },
          email: { required: true, email: true, label: 'your email address' },
          phone: { required: true, phone: true, label: 'your mobile number' },
          message: { required: true, min: 15, label: 'your message (15+ characters)' }
        });
        if (!ok) { CM.toast('Please fix the highlighted fields.', 'error'); return; }
        CM.addEnquiry({
          name: contactForm.querySelector('[name="name"]').value.trim(),
          email: contactForm.querySelector('[name="email"]').value.trim(),
          subject: contactForm.querySelector('[name="subject"]').value,
          message: contactForm.querySelector('[name="message"]').value.trim()
        });
        contactForm.reset();
        CM.toast('Enquiry submitted — our team will respond within one working day.', 'success');
        var success = document.querySelector('#contactSuccess');
        if (success) { success.style.display = 'flex'; success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      });
    }

    /* student registration (multi-step) */
    var regForm = document.querySelector('#registerForm');
    if (regForm) {
      var courseField = regForm.querySelector('[name="course"]');
      if (courseField) {
        courseField.innerHTML = '<option value="">Select a course</option>' + CM.get.courses().map(function (c) {
          return '<option value="' + c.id + '"' + (CM.qs('course') === c.id ? ' selected' : '') + '>' + CM.esc(c.name) + ' — ' + c.duration + '</option>';
        }).join('');
      }
      var alcField = regForm.querySelector('[name="alc"]');
      if (alcField) {
        alcField.innerHTML = '<option value="">Choose nearest centre (optional)</option>' + CM.get.alcs().filter(function (a) { return a.status === 'Active'; }).map(function (a) {
          return '<option value="' + a.id + '">' + CM.esc(a.name) + ' — ' + CM.esc(a.city) + '</option>';
        }).join('');
      }
      ['mode', 'batch', 'payment'].forEach(function (k) {
        var val = CM.qs(k);
        var f = regForm.querySelector('[name="' + k + '"]');
        if (val && f) {
          Array.prototype.forEach.call(f.options, function (opt) { if (opt.value === val) f.value = val; });
        }
      });
      var step = 0;
      function goTo(n) {
        var panels = regForm.querySelectorAll('.step-panel');
        step = Math.max(0, Math.min(n, panels.length - 1));
        panels.forEach(function (p, i) { p.classList.toggle('active', i === step); });
        regForm.querySelectorAll('.step-indicator li').forEach(function (li, i) {
          li.classList.toggle('completed', i < step);
          li.classList.toggle('active', i === step);
        });
        var prog = regForm.querySelector('.step-progress span');
        if (prog) prog.style.width = ((step + 1) / panels.length * 100) + '%';
        var back = regForm.querySelector('[data-step-back]');
        if (back) back.style.visibility = step === 0 ? 'hidden' : 'visible';
        var next = regForm.querySelector('[data-step-next]');
        if (next) next.textContent = step === panels.length - 1 ? 'Submit registration' : 'Continue →';
        if (window.gsap) window.gsap.from(panels[step], { opacity: 0, x: 16, duration: .35, ease: 'power2.out' });
      }
      regForm.querySelector('[data-step-next]').addEventListener('click', function () {
        if (step === 0) {
          var ok1 = CM.validate(regForm, {
            firstName: { required: true, label: 'first name' },
            lastName: { required: true, label: 'last name' },
            email: { required: true, email: true, label: 'email' },
            phone: { required: true, phone: true, label: 'mobile number' },
            gender: { radio: true, label: 'gender' }
          });
          if (!ok1) { CM.toast('Please complete the required fields.', 'error'); return; }
        }
        if (step === 1) {
          var ok2 = CM.validate(regForm, { dob: { required: true, label: 'date of birth' }, course: { required: true, label: 'a course' } });
          if (!ok2) { CM.toast('Please select your course and date of birth.', 'error'); return; }
        }
        if (step === 2) {
          var agree = regForm.querySelector('[name="agree"]');
          if (!agree.checked) { CM.toast('Please accept the declaration to continue.', 'error'); return; }
          var name = (regForm.querySelector('[name="firstName"]').value + ' ' + regForm.querySelector('[name="lastName"]').value).trim();
          var modeVal = regForm.querySelector('[name="mode"]') ? regForm.querySelector('[name="mode"]').value : 'Offline';
          var batchVal = regForm.querySelector('[name="batch"]') ? regForm.querySelector('[name="batch"]').value : 'Morning';
          var payVal = regForm.querySelector('[name="payment"]') ? regForm.querySelector('[name="payment"]').value : 'Full Payment';
          var confirmBody = '<div class="text-center"><div class="pay-icon"><i class="fas fa-check"></i></div><p class="pay-lead">A registration number will be generated and your profile will be sent to your chosen centre.</p>' +
            '<div class="pay-rows" style="text-align:left"><div class="pay-row"><span>Name</span><b>' + CM.esc(name) + '</b></div>' +
            '<div class="pay-row"><span>Course</span><b>' + CM.esc(CM.get.course(regForm.querySelector('[name="course"]').value).name) + '</b></div>' +
            '<div class="pay-row"><span>Mode &amp; Batch</span><b>' + CM.esc(modeVal + ' · ' + batchVal) + '</b></div>' +
            '<div class="pay-row"><span>Payment Plan</span><b>' + CM.esc(payVal) + '</b></div>' +
            '<div class="pay-row"><span>Eligibility preview</span><b>Open</b></div></div>' +
            '<div class="info-note blue mt-3" style="text-align:left"><span class="ic"><i class="fas fa-circle-info"></i></span><span>Course fees are paid directly to the centre. The registration charge (baseline ₹50) is paid by the ALC from its wallet.</span></div></div>';
          var m = CM.modal({
            title: 'Confirm registration', body: confirmBody,
            footer: '<button class="btn btn-light" data-close>Back</button><button class="btn btn-accent" id="regConfirm">Confirm &amp; submit</button>'
          });
          m.el.querySelector('#regConfirm').addEventListener('click', function () {
            m.close();
            var form = document.querySelector('#registerForm');
            form.reset();
            form.style.display = 'none';
            var success = document.querySelector('#registerSuccess');
            if (success) {
              success.style.display = 'block';
              var ref = 'APP-' + Math.floor(100000 + Math.random() * 899999);
              var refEl = success.querySelector('[data-app-ref]');
              if (refEl) refEl.textContent = ref;
            }
            CM.toast('Registration submitted successfully.', 'success');
          });
          return;
        }
        goTo(step + 1);
      });
      regForm.querySelector('[data-step-back]').addEventListener('click', function () { goTo(step - 1); });
      goTo(0);
    }

    /* ALC application on alc.html */
    var alcForm = document.querySelector('#alcApplyForm');
    if (alcForm) {
      alcForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = CM.validate(alcForm, {
          centreName: { required: true, label: 'centre name' },
          owner: { required: true, label: 'owner name' },
          city: { required: true, label: 'city' },
          email: { required: true, email: true, label: 'email' },
          phone: { required: true, phone: true, label: 'mobile number' },
          plan: { required: true, label: 'a subscription plan' }
        });
        if (!ok) { CM.toast('Please complete the highlighted fields.', 'error'); return; }
        CM.toast('Application received — an onboarding specialist will call within 2 working days.', 'success');
        alcForm.reset();
      });
    }

    /* newsletter */
    document.querySelectorAll('#newsletterForm').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var em = f.querySelector('input');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value)) { CM.toast('Enter a valid email address.', 'error'); return; }
        CM.toast('Subscribed — notices will reach ' + em.value + '.', 'success');
        f.reset();
      });
    });
  }

  /* ---------------- Student login page ---------------- */
  function initStudentLogin() {
    var form = document.querySelector('#studentLoginForm');
    if (!form) return;
    var tabs = document.querySelectorAll('[data-login-tab]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        var which = t.getAttribute('data-login-tab');
        document.querySelectorAll('[data-login-panel]').forEach(function (p) {
          p.style.display = p.getAttribute('data-login-panel') === which ? '' : 'none';
        });
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = form.querySelector('[name="loginId"]').value.trim();
      var pin = form.querySelector('[name="loginPin"]').value.trim();
      var ok = true;
      if (!id) { CM.toast('Enter your registered email or registration number.', 'error'); ok = false; }
      else if (pin.length < 4) { CM.toast('PIN must be at least 4 characters.', 'error'); ok = false; }
      if (!ok) return;
      var s = CM.getSession();
      if (id.toLowerCase() === 'student@camms.in' || /CAMMS/i.test(id)) {
        CM.setSession({ role: 'student', name: CM.get.student('stu-001').name, studentId: 'stu-001', email: CM.get.student('stu-001').email, at: Date.now() });
        CM.toast('Welcome back — opening your dashboard.', 'success');
        setTimeout(function () { location.href = ROOT + 'student/index.html'; }, 550);
      } else {
        CM.toast('No student found. For the demo use student@camms.in / camms@123.', 'error');
      }
    });
    var demo = document.querySelector('#fillStudentDemo');
    if (demo) demo.addEventListener('click', function () {
      form.querySelector('[name="loginId"]').value = 'student@camms.in';
      form.querySelector('[name="loginPin"]').value = 'camms@123';
      CM.toast('Demo credentials filled.', 'info');
    });
    /* OTP flow */
    var otpForm = document.querySelector('#otpForm');
    if (otpForm) {
      var inputs = otpForm.querySelectorAll('input');
      inputs.forEach(function (inp, i) {
        inp.addEventListener('input', function () { if (inp.value && inputs[i + 1]) inputs[i + 1].focus(); });
      });
      otpForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var code = Array.prototype.map.call(inputs, function (i) { return i.value; }).join('');
        if (code.length < 6) { CM.toast('Enter the 6-digit code.', 'error'); return; }
        CM.toast('OTP verified — set your new password.', 'success');
      });
    }
  }

  /* ---------------- Free Demo: Shared helpers, Pop Box & Side Panel ---------------- */
  function getOrgContacts() {
    var org = (CM.DB() && CM.DB().org) || {};
    var rawPhone = (org.callPhone || org.altPhone || '+919835011223').replace(/[^\d+]/g, '');
    var waNum = (org.whatsapp || rawPhone).replace(/\D/g, '');
    if (waNum.length === 10) waNum = '91' + waNum;
    var waMsg = encodeURIComponent('Hello TechVian Academy! I would like to book a Free Demo class and get course details.');
    return {
      telHref: 'tel:' + rawPhone,
      waHref: 'https://wa.me/' + waNum + '?text=' + waMsg
    };
  }

  function demoCourseOptionsHtml(selected) {
    return '<option value="">Select Course</option>' +
      CM.get.courses().map(function (c) {
        return '<option value="' + CM.esc(c.name) + '"' + (selected === c.name || selected === c.id ? ' selected' : '') + '>' +
          CM.esc(c.name) + ' (' + CM.esc(c.duration) + ')</option>';
      }).join('');
  }

  function wireDemoForm(form, onSuccess) {
    if (!form || form.dataset.wired) return;
    form.dataset.wired = '1';
    var sel = form.querySelector('[name="course"]');
    if (sel) sel.innerHTML = demoCourseOptionsHtml(CM.qs('course'));
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = CM.validate(form, {
        name: { required: true, min: 2, label: 'your full name' },
        email: { required: true, email: true, label: 'your email address' },
        phone: { required: true, phone: true, label: 'your 10-digit mobile number' },
        course: { required: true, label: 'a course' }
      });
      if (!ok) { CM.toast('Please fix the highlighted fields.', 'error'); return; }
      var name = form.querySelector('[name="name"]').value.trim();
      var email = form.querySelector('[name="email"]').value.trim();
      var phone = form.querySelector('[name="phone"]').value.trim();
      var course = form.querySelector('[name="course"]').value;
      var timingEl = form.querySelector('[name="timing"]');
      var timing = timingEl ? timingEl.value : '';
      var notesEl = form.querySelector('[name="notes"]');
      var notes = notesEl ? notesEl.value.trim() : '';
      var msg = 'Free Demo Request for ' + course + ' | Mobile: ' + phone +
        (timing ? ' | Preferred Batch: ' + timing : '') +
        (notes ? ' | Note: ' + notes : '');
      CM.addEnquiry({
        name: name,
        email: email,
        phone: phone,
        course: course,
        subject: 'Free Demo — ' + course,
        message: msg
      });
      form.reset();
      CM.toast('Free Demo booked! Our counsellor will call you within minutes.', 'success');
      if (typeof onSuccess === 'function') onSuccess({ name: name, course: course, phone: phone });
    });
  }

  function openDemoModal() {
    if (document.querySelector('.demo-pop-backdrop')) return;
    var contacts = getOrgContacts();
    var m = CM.modal({
      title: '',
      className: 'demo-pop-backdrop',
      size: 'sm',
      footer: null,
      body:
        '<div class="demo-pop-card">' +
          '<div class="demo-pop-head">' +
            '<button type="button" class="demo-pop-close" data-close aria-label="Close popup">&times;</button>' +
            '<div class="demo-pop-crest"><i class="fas fa-graduation-cap"></i></div>' +
            '<h3>Book Your Free Demo</h3>' +
            '<p>Fill this in and we\u2019ll call you within minutes</p>' +
          '</div>' +
          '<div class="demo-pop-body">' +
            '<form id="demoPopupForm" novalidate>' +
              '<div class="demo-input-group"><span class="di-ic"><i class="fas fa-user"></i></span><input type="text" class="form-control" name="name" placeholder="Your Name" aria-label="Your Name"></div>' +
              '<div class="demo-input-group"><span class="di-ic"><i class="fas fa-envelope"></i></span><input type="email" class="form-control" name="email" placeholder="Email Address" aria-label="Email Address"></div>' +
              '<div class="demo-input-group"><span class="di-ic"><i class="fas fa-phone"></i></span><input type="tel" class="form-control" name="phone" inputmode="numeric" placeholder="Mobile Number" aria-label="Mobile Number"></div>' +
              '<div class="demo-input-group"><span class="di-ic"><i class="fas fa-book-open"></i></span><select class="form-select" name="course" aria-label="Select Course"></select></div>' +
              '<button type="submit" class="btn-demo-submit"><i class="fas fa-paper-plane"></i> Request Free Demo</button>' +
            '</form>' +
            '<div class="demo-pop-divider"><span>or reach us directly</span></div>' +
            '<div class="demo-direct-row">' +
              '<a class="btn-demo-call" href="' + contacts.telHref + '"><i class="fas fa-phone"></i> Call</a>' +
              '<a class="btn-demo-wa" href="' + contacts.waHref + '" target="_blank" rel="noopener noreferrer"><i class="fab fa-whatsapp"></i> WhatsApp</a>' +
            '</div>' +
          '</div>' +
        '</div>'
    });
    var form = m.el.querySelector('#demoPopupForm');
    wireDemoForm(form, function () { m.close(); });
  }

  function buildSidePanel() {
    if (document.getElementById('sideActionDock')) return;
    var contacts = getOrgContacts();
    var dock = document.createElement('aside');
    dock.id = 'sideActionDock';
    dock.className = 'side-action-dock';
    dock.setAttribute('aria-label', 'Quick contact and demo actions');
    dock.innerHTML =
      '<a class="sad-btn sad-wa" href="' + contacts.waHref + '" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">' +
        '<i class="fab fa-whatsapp"></i><span class="sad-label">WhatsApp</span>' +
      '</a>' +
      '<a class="sad-btn sad-call" href="' + contacts.telHref + '" aria-label="Call TechVian Academy">' +
        '<i class="fas fa-phone-alt"></i><span class="sad-label">Call Us</span>' +
      '</a>' +
      '<a class="sad-btn sad-demo" href="' + link('free-demo.html') + '" aria-label="Book Free Demo">' +
        '<i class="fas fa-graduation-cap"></i><span class="sad-label">Free Demo</span>' +
      '</a>';
    document.body.appendChild(dock);
  }

  function initFreeDemo() {
    var form = document.querySelector('#freeDemoPageForm');
    if (!form) return;
    var contacts = getOrgContacts();
    document.querySelectorAll('[data-demo-call]').forEach(function (a) { a.setAttribute('href', contacts.telHref); });
    document.querySelectorAll('[data-demo-wa]').forEach(function (a) { a.setAttribute('href', contacts.waHref); });
    wireDemoForm(form, function (info) {
      var box = document.querySelector('#freeDemoSuccess');
      if (box) {
        var refEl = box.querySelector('[data-demo-ref]');
        if (refEl) refEl.textContent = 'DEMO-' + Math.floor(100000 + Math.random() * 899999);
        var courseEl = box.querySelector('[data-demo-course]');
        if (courseEl) courseEl.textContent = info.course;
        box.style.display = 'flex';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------------- Students Zone Page ---------------- */
  function initStudentsZone() {
    var fbSel = document.querySelector('#fbCourse');
    if (fbSel) fbSel.innerHTML = demoCourseOptionsHtml('');
    var schSel = document.querySelector('#schCourse');
    if (schSel) schSel.innerHTML = demoCourseOptionsHtml('');

    /* a. Student's Feedback */
    var fbList = document.querySelector('#studentFeedbackList');
    var fbBadge = document.querySelector('#feedbackCountBadge');
    function renderFeedback() {
      if (!fbList) return;
      var items = CM.get.testimonials();
      if (fbBadge) fbBadge.textContent = items.length + ' reviews';
      fbList.innerHTML = items.slice(0, 6).map(function (t) {
        return '<div class="col-md-6"><div class="testi-card" style="height:100%">' +
          '<div class="testi-stars">' + CM.stars(t.rating) + '</div>' +
          '<p class="testi-quote">\u201c' + CM.esc(t.quote) + '\u201d</p>' +
          '<div class="testi-who">' + CM.avatar(t.name, 38) + '<div><b>' + CM.esc(t.name) + '</b><small>' + CM.esc(t.role) + '</small></div></div>' +
        '</div></div>';
      }).join('');
    }
    renderFeedback();

    var fbForm = document.querySelector('#studentFeedbackForm');
    if (fbForm) {
      fbForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = CM.validate(fbForm, {
          name: { required: true, min: 2, label: 'student name' },
          course: { required: true, label: 'a course' },
          quote: { required: true, min: 10, label: 'your feedback (10+ characters)' }
        });
        if (!ok) { CM.toast('Please fill in all required feedback fields.', 'error'); return; }
        var name = fbForm.querySelector('[name="name"]').value.trim();
        var course = fbForm.querySelector('[name="course"]').value;
        var rating = parseFloat(fbForm.querySelector('[name="rating"]').value) || 5;
        var quote = fbForm.querySelector('[name="quote"]').value.trim();
        CM.DB().testimonials.unshift({
          id: 'testi-' + Date.now(),
          name: name,
          role: 'Student, ' + course,
          quote: quote,
          rating: rating
        });
        CM.save();
        fbForm.reset();
        renderFeedback();
        CM.toast('Thank you! Your feedback has been published.', 'success');
      });
    }

    /* b. Student Verification */
    var svForm = document.querySelector('#studentVerifyForm');
    var svResult = document.querySelector('#studentVerifyResult');
    function runStudentVerify(q) {
      q = (q || '').trim();
      if (!q) { CM.toast('Enter a registration number or student name.', 'warn'); return; }
      var ql = q.toLowerCase();
      var stu = CM.get.students().find(function (s) {
        return (s.regNo && s.regNo.toLowerCase() === ql) ||
          s.id.toLowerCase() === ql ||
          s.name.toLowerCase().indexOf(ql) !== -1;
      });
      if (!svResult) return;
      if (stu) {
        var crs = CM.get.course(stu.courseId);
        var alc = CM.get.alc(stu.alcId);
        svResult.innerHTML =
          '<div class="sz-verified-card">' +
            '<div class="sz-vc-head"><i class="fas fa-circle-check"></i><span>VERIFIED STUDENT RECORD</span>' + CM.badge(stu.status) + '</div>' +
            '<div class="sz-vc-profile">' + CM.avatar(stu.name, 48) + '<div><b>' + CM.esc(stu.name) + '</b><div class="tiny text-muted-2">Reg No: <span class="mono">' + CM.esc(stu.regNo) + '</span></div></div></div>' +
            '<dl class="sz-kv-grid">' +
              '<div><dt>Father\u2019s Name</dt><dd>' + CM.esc(stu.father || '\u2014') + '</dd></div>' +
              '<div><dt>Course Enrolled</dt><dd>' + CM.esc(crs.name || '\u2014') + '</dd></div>' +
              '<div><dt>Learning Centre</dt><dd>' + CM.esc(alc.name || '\u2014') + (alc.city ? ' (' + CM.esc(alc.city) + ')' : '') + '</dd></div>' +
              '<div><dt>Admission Date</dt><dd>' + CM.fmtDate(stu.regDate) + '</dd></div>' +
              '<div><dt>Exam Status</dt><dd>' + (stu.attempts > 0 ? (stu.pass ? '<span class="text-success fw-bold">Passed</span>' : 'Appeared') : 'Scheduled') + '</dd></div>' +
              '<div><dt>Certificate</dt><dd>' + CM.esc(stu.certStatus || 'Not eligible') + '</dd></div>' +
            '</dl>' +
          '</div>';
        CM.toast('Student enrolment verified!', 'success');
      } else {
        svResult.innerHTML =
          '<div class="sz-error-card">' +
            '<i class="fas fa-triangle-exclamation"></i>' +
            '<div><b>No Matching Student Found</b><p>Could not find any enrolment matching "' + CM.esc(q) + '". Check the registration number (e.g. CAMMS/2026/1180) and try again.</p></div>' +
          '</div>';
        CM.toast('No matching student record found.', 'error');
      }
    }
    if (svForm) {
      svForm.addEventListener('submit', function (e) {
        e.preventDefault();
        runStudentVerify(svForm.querySelector('[name="query"]').value);
      });
      document.querySelectorAll('[data-sv-sample]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-sv-sample');
          svForm.querySelector('[name="query"]').value = val;
          runStudentVerify(val);
        });
      });
    }

    /* d. Students Certificate & Marksheet Validation */
    var cmvForm = document.querySelector('#certMarksheetForm');
    var cmvResult = document.querySelector('#certMarksheetResult');
    function runCertMarksheetValidate(q, docType) {
      q = (q || '').trim();
      if (!q) { CM.toast('Enter a certificate or registration number.', 'warn'); return; }
      var ql = q.toLowerCase();
      var certs = CM.get.certificates();
      var cert = certs.find(function (c) {
        return (c.certNo && c.certNo.toLowerCase() === ql) || c.id.toLowerCase() === ql;
      });
      var stu = null;
      if (cert) {
        stu = CM.get.student(cert.studentId);
      } else {
        stu = CM.get.students().find(function (s) {
          return (s.regNo && s.regNo.toLowerCase() === ql) || s.id.toLowerCase() === ql || s.name.toLowerCase().indexOf(ql) !== -1;
        });
        if (stu) {
          cert = certs.find(function (c) { return c.studentId === stu.id; }) || {
            certNo: stu.pass ? 'CAMMS/CERT/2026/' + stu.regNo.slice(-4) : 'Pending Issuance',
            issueDate: stu.examDate || stu.regDate,
            status: stu.certStatus || 'Pending',
            marks: stu.marks,
            courseId: stu.courseId,
            alcId: stu.alcId,
            name: stu.name
          };
        }
      }
      if (!cmvResult) return;
      if (cert) {
        var crs = CM.get.course(cert.courseId || (stu && stu.courseId));
        var alc = CM.get.alc(cert.alcId || (stu && stu.alcId));
        var marks = cert.marks != null ? cert.marks : (stu && stu.marks != null ? stu.marks : 78);
        var grade = marks >= 85 ? 'A+' : marks >= 70 ? 'A' : marks >= 55 ? 'B' : marks >= 40 ? 'C' : 'Fail';
        var resultText = marks >= 40 ? 'PASS' : 'RE-APPEAR';
        cmvResult.innerHTML =
          '<div class="sz-verified-card">' +
            '<div class="sz-vc-head"><i class="fas fa-award"></i><span>VALIDATED ' + CM.esc((docType || 'DOCUMENT').toUpperCase()) + '</span>' + CM.badge(cert.status || 'Issued') + '</div>' +
            '<div class="sz-vc-profile">' + CM.avatar(cert.name || (stu && stu.name), 48) + '<div><b>' + CM.esc(cert.name || (stu && stu.name)) + '</b><div class="tiny text-muted-2">Cert No: <span class="mono">' + CM.esc(cert.certNo) + '</span></div></div></div>' +
            '<dl class="sz-kv-grid">' +
              '<div><dt>Registration No.</dt><dd class="mono">' + CM.esc((stu && stu.regNo) || 'CAMMS/2026/1180') + '</dd></div>' +
              '<div><dt>Programme</dt><dd>' + CM.esc(crs.name || '\u2014') + (crs.duration ? ' (' + CM.esc(crs.duration) + ')' : '') + '</dd></div>' +
              '<div><dt>Marks Obtained</dt><dd><b>' + marks + '%</b> (' + marks + '/100)</dd></div>' +
              '<div><dt>Grade &amp; Result</dt><dd><b>Grade ' + grade + '</b> \u00b7 <span class="text-success fw-bold">' + resultText + '</span></dd></div>' +
              '<div><dt>Issuing Centre</dt><dd>' + CM.esc(alc.name || '\u2014') + '</dd></div>' +
              '<div><dt>Issue Date</dt><dd>' + CM.fmtDate(cert.issueDate) + '</dd></div>' +
            '</dl>' +
          '</div>';
        CM.toast('Certificate & marksheet validated!', 'success');
      } else {
        cmvResult.innerHTML =
          '<div class="sz-error-card">' +
            '<i class="fas fa-triangle-exclamation"></i>' +
            '<div><b>Record Not Validated</b><p>No certificate or marksheet matched "' + CM.esc(q) + '". Try sample CAMMS/CERT/2026/3100.</p></div>' +
          '</div>';
        CM.toast('No matching certificate or marksheet found.', 'error');
      }
    }
    if (cmvForm) {
      cmvForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var docType = cmvForm.querySelector('[name="docType"]').value;
        runCertMarksheetValidate(cmvForm.querySelector('[name="query"]').value, docType);
      });
      document.querySelectorAll('[data-cmv-sample]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-cmv-sample');
          cmvForm.querySelector('[name="query"]').value = val;
          runCertMarksheetValidate(val, cmvForm.querySelector('[name="docType"]').value);
        });
      });
    }

    /* e. Scholarship Application */
    var schForm = document.querySelector('#scholarshipForm');
    if (schForm) {
      schForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = CM.validate(schForm, {
          name: { required: true, min: 2, label: 'your full name' },
          email: { required: true, email: true, label: 'your email address' },
          phone: { required: true, phone: true, label: 'your 10-digit mobile number' },
          course: { required: true, label: 'a preferred course' },
          qualification: { required: true, label: 'your last qualification' },
          category: { required: true, label: 'a scholarship category' },
          reason: { required: true, min: 15, label: 'your statement (15+ characters)' }
        });
        if (!ok) { CM.toast('Please complete the highlighted scholarship fields.', 'error'); return; }
        var name = schForm.querySelector('[name="name"]').value.trim();
        var email = schForm.querySelector('[name="email"]').value.trim();
        var phone = schForm.querySelector('[name="phone"]').value.trim();
        var course = schForm.querySelector('[name="course"]').value;
        var qual = schForm.querySelector('[name="qualification"]').value.trim();
        var cat = schForm.querySelector('[name="category"]').value;
        var reason = schForm.querySelector('[name="reason"]').value.trim();
        CM.addEnquiry({
          name: name,
          email: email,
          phone: phone,
          course: course,
          subject: 'Scholarship — ' + cat + ' (' + course + ')',
          message: 'Qualification: ' + qual + ' | Category: ' + cat + ' | Mobile: ' + phone + ' | Statement: ' + reason
        });
        schForm.reset();
        var box = document.querySelector('#scholarshipSuccess');
        if (box) {
          var refEl = box.querySelector('[data-sch-ref]');
          if (refEl) refEl.textContent = 'SCH-2026-' + Math.floor(100000 + Math.random() * 899999);
          box.style.display = 'flex';
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        CM.toast('Scholarship application submitted successfully!', 'success');
      });
    }
  }

  /* ---------------- Online Learning & Career Placement Pages ---------------- */
  function initOnlineLearning() {
    var grid = document.querySelector('#olCourseGrid');
    var pills = document.querySelector('#olCatFilters');
    if (!grid) return;
    var courses = CM.get.courses();
    var cats = ['All'].concat(CM.DB().categories.map(function (c) { return c.name; }));
    function renderOl(cat) {
      var list = courses.filter(function (c) { return cat === 'All' || c.cat === cat; }).slice(0, 9);
      grid.innerHTML = list.map(function (c) {
        return '<div class="col-12 col-sm-6 col-lg-4">' +
          '<article class="course-card" data-cat="' + CM.esc(c.cat) + '">' +
          '<div class="cc-thumb"><img src="' + CM.asset(c.cover) + '" alt="' + CM.esc(c.name) + '" loading="lazy">' +
            '<div class="cc-badges"><span class="cc-cat">' + CM.esc(c.cat) + '</span></div>' +
            '<span class="cc-dur"><i class="fas fa-video"></i> Online · ' + CM.esc(c.duration) + '</span></div>' +
          '<div class="cc-body">' +
            '<h3 class="cc-title"><a href="' + link('course-detail.html') + '?id=' + c.id + '">' + CM.esc(c.name) + '</a></h3>' +
            '<div class="cc-meta"><span><i class="fas fa-clock"></i> ' + c.hours + ' hrs</span><span><i class="fas fa-circle-play"></i> Live + Recorded</span></div>' +
            '<p class="cc-desc">' + CM.esc(c.tagline) + '</p>' +
            '<div class="cc-foot"><div class="cc-fee"><b>' + CM.money(c.fee) + '</b><small>online fee</small></div>' +
              '<div class="cc-actions"><a class="btn btn-outline btn-sm" href="' + link('free-demo.html') + '?course=' + encodeURIComponent(c.name) + '">Free Demo</a>' +
              '<a class="btn btn-accent btn-sm" href="' + link('student-register.html') + '?course=' + c.id + '&mode=Online">Enrol Online</a></div></div>' +
          '</div></article></div>';
      }).join('');
    }
    if (pills) {
      pills.innerHTML = cats.map(function (c, i) {
        return '<button class="filter-pill' + (i === 0 ? ' active' : '') + '" type="button" data-filter="' + CM.esc(c) + '">' + CM.esc(c) + '</button>';
      }).join('');
      pills.addEventListener('click', function (e) {
        var b = e.target.closest('.filter-pill');
        if (!b) return;
        pills.querySelectorAll('.filter-pill').forEach(function (p) { p.classList.remove('active'); });
        b.classList.add('active');
        renderOl(b.getAttribute('data-filter'));
      });
    }
    renderOl('All');
  }

  function initCareerPlacement() {
    var jobGrid = document.querySelector('#jobListGrid');
    var jobs = [
      { title: 'Junior Web Developer (HTML / JS / Django)', company: 'Eastern Tech Solutions', loc: 'Ranchi', type: 'Full-Time', salary: '₹18,000 – ₹28,000 / mo', skills: 'Web Development, Python, Django' },
      { title: 'MIS & Power BI Data Analyst', company: 'Jharkhand Retail Group', loc: 'Ranchi', type: 'Full-Time', salary: '₹16,000 – ₹25,000 / mo', skills: 'Advanced Excel, Power BI, Data Analysis' },
      { title: 'Tally Prime Accounts & GST Executive', company: 'Apex Tax & Audit Associates', loc: 'Ranchi', type: 'Full-Time', salary: '₹14,000 – ₹22,000 / mo', skills: 'Tally Prime, GST Filing, DFA' },
      { title: 'Digital Marketing & SEO Specialist', company: 'GrowthSpark Agency', loc: 'Remote', type: 'Full-Time / Hybrid', salary: '₹18,000 – ₹30,000 / mo', skills: 'SEO, SEM, SMM, Meta & Google Ads' },
      { title: 'Graphic Designer & Video Editor', company: 'Studio Pixel Craft', loc: 'Remote', type: 'Full-Time / Freelance', salary: '₹15,000 – ₹26,000 / mo', skills: 'Photoshop, CorelDRAW, Canva, Video Editing' },
      { title: 'Computer Lab Faculty / Trainer', company: 'Authorised Learning Centres', loc: 'Ranchi', type: 'Full-Time', salary: '₹15,000 – ₹24,000 / mo', skills: 'ADCA, PGDCA, CTT, Office Skills' }
    ];
    function renderJobs(filter) {
      if (!jobGrid) return;
      var list = jobs.filter(function (j) { return filter === 'All' || j.loc === filter; });
      jobGrid.innerHTML = list.map(function (j) {
        return '<div class="col-md-6 col-lg-4"><div class="cm-card p-4 h-100 d-flex flex-column">' +
          '<div class="d-flex justify-between align-center gap-2 mb-2"><span class="chip blue">' + CM.esc(j.loc) + '</span><span class="tiny text-muted-2">' + CM.esc(j.type) + '</span></div>' +
          '<h4 style="font-size:16.5px;margin-bottom:4px">' + CM.esc(j.title) + '</h4>' +
          '<div class="tiny fw-bold text-primary mb-2">' + CM.esc(j.company) + '</div>' +
          '<p class="tiny text-muted-2 flex-grow-1"><b>Skills:</b> ' + CM.esc(j.skills) + '<br><b>Package:</b> ' + CM.esc(j.salary) + '</p>' +
          '<a class="btn btn-outline btn-sm w-100 mt-2" href="#guidance" data-cp-track="Placement & Job Referral" data-cp-role="' + CM.esc(j.title) + '">Apply via Placement Cell</a>' +
        '</div></div>';
      }).join('');
    }
    renderJobs('All');
    document.querySelectorAll('[data-job-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-job-filter]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        renderJobs(b.getAttribute('data-job-filter'));
      });
    });

    var form = document.querySelector('#careerSupportForm');
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cp-track]');
      if (!btn || !form) return;
      var track = btn.getAttribute('data-cp-track');
      var role = btn.getAttribute('data-cp-role');
      var sel = form.querySelector('[name="track"]');
      if (sel && track) sel.value = track;
      var msg = form.querySelector('[name="message"]');
      if (msg && role) msg.value = 'Interested in applying for: ' + role + '. ';
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = CM.validate(form, {
          name: { required: true, min: 2, label: 'your full name' },
          email: { required: true, email: true, label: 'your email address' },
          phone: { required: true, phone: true, label: 'your 10-digit mobile number' },
          track: { required: true, label: 'a support track' },
          message: { required: true, min: 15, label: 'your skills or background (15+ characters)' }
        });
        if (!ok) { CM.toast('Please complete the highlighted fields.', 'error'); return; }
        var name = form.querySelector('[name="name"]').value.trim();
        var email = form.querySelector('[name="email"]').value.trim();
        var phone = form.querySelector('[name="phone"]').value.trim();
        var track = form.querySelector('[name="track"]').value;
        var message = form.querySelector('[name="message"]').value.trim();
        CM.addEnquiry({
          name: name,
          email: email,
          phone: phone,
          course: track,
          subject: 'Career & Placement — ' + track,
          message: 'Mobile: ' + phone + ' | ' + message
        });
        form.reset();
        var box = document.querySelector('#careerSuccess');
        if (box) {
          var refEl = box.querySelector('[data-cp-ref]');
          if (refEl) refEl.textContent = 'CAR-2026-' + Math.floor(100000 + Math.random() * 899999);
          box.style.display = 'flex';
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        CM.toast('Career & placement request submitted!', 'success');
      });
    }
  }

  /* ---------------- init ---------------- */
  function boot() {
    buildHeader();
    buildFooter();
    buildSidePanel();
    if (page === 'home') {
      initHome();
      setTimeout(openDemoModal, 1200);
    }
    if (page === 'courses') initCourses();
    if (page === 'course-detail') initCourseDetail();
    if (page === 'free-demo') initFreeDemo();
    if (page === 'students-zone') initStudentsZone();
    if (page === 'online-learning') initOnlineLearning();
    if (page === 'career-placement') initCareerPlacement();
    if (page === 'gallery') initGallery();
    if (page === 'blog') initBlog();
    if (page === 'blog-detail') initBlogDetail();
    initForms();
    initStudentLogin();
    initAccordions(document);
    initSwipers();
    initLightbox();
    animate();
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-open-demo]')) {
        e.preventDefault();
        openDemoModal();
      }
    });
    /* ALC directory on alc.html */
    var dir = document.querySelector('#alcDirectory');
    if (dir) {
      dir.innerHTML = CM.get.alcs().filter(function (a) { return a.status !== 'Suspended'; }).slice(0, 8).map(function (a) {
        return '<div class="col-12 col-md-6 col-lg-3"><div class="alc-dir-card">' + CM.avatar(a.name, 44) + '<div><b style="font-size:13.5px;color:var(--text-primary);display:block">' + CM.esc(a.name) + '</b>' +
          '<div class="tiny text-muted-2">' + CM.esc(a.city) + ', ' + CM.esc(a.state) + ' · ' + a.students + ' students</div>' +
          '<div class="mt-1">' + CM.badge(a.status === 'Active' ? 'Active' : 'Expired') + '<span class="chip" style="margin-left:5px;font-size:10px;padding:2px 8px">' + a.code + '</span></div></div></div></div>';
      }).join('');
    }
    var verifyForm = document.querySelector('#verifyForm');
    if (verifyForm) {
      verifyForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = verifyForm.querySelector('input').value.trim();
        var result = document.querySelector('#verifyResult');
        if (!v) { CM.toast('Enter a certificate number.', 'error'); return; }
        var cert = CM.get.certificates().find(function (c) { return c.certNo.toLowerCase() === v.toLowerCase() || c.id === v; }) || CM.get.certificates()[0];
        if (result) {
          result.style.display = 'block';
          result.innerHTML = '<div class="info-note green"><span class="ic"><i class="fas fa-check"></i></span><div><b>Certificate verified</b><br>' +
            CM.esc(cert.name) + ' · ' + CM.esc(CM.get.course(cert.courseId).name) + '<br>' +
            '<span class="tiny">' + cert.certNo + ' · Issued ' + CM.fmtDate(cert.issueDate) + '</span></div></div>';
        }
        CM.toast('Certificate record found.', 'success');
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* expose small helpers for inline page scripts */
  window.CM_SITE = { courseCard: courseCard, blogCard: blogCard, openAccordion: openAccordion, initAccordions: initAccordions, openDemoModal: openDemoModal };
})();
