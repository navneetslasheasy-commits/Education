(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------- Sticky nav state -------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 24) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------- Mobile menu -------- */
  const burger = document.querySelector('.nav__burger');
  const sheet = document.getElementById('mobileMenu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    sheet.hidden = false; // ensure transition runs first time
    requestAnimationFrame(() => sheet.classList.toggle('is-open', open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 400);
  };
  burger?.addEventListener('click', () => setMenu(!sheet.classList.contains('is-open')));
  sheet?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* -------- Stagger index for reveal children -------- */
  document.querySelectorAll('.courses, .faculty, .toppers, .bento, .plans').forEach(group => {
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
  });

  /* -------- Reveal on scroll -------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* -------- Count-up -------- */
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const formatNum = (n, decimals) => {
    if (decimals > 0) return n.toFixed(decimals);
    return Math.round(n).toLocaleString('en-IN');
  };
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = (el.dataset.count.includes('.')) ? (el.dataset.count.split('.')[1].length) : 0;
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const v = target * easeOutCubic(p);
      el.textContent = formatNum(v, decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCount(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(el => cio.observe(el));
  } else {
    counters.forEach(el => {
      const target = parseFloat(el.dataset.count);
      const decimals = el.dataset.count.includes('.') ? el.dataset.count.split('.')[1].length : 0;
      el.textContent = formatNum(target, decimals) + (el.dataset.suffix || '');
    });
  }

  /* -------- FAQ: single-open behaviour -------- */
  const faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach(other => { if (other !== item) other.open = false; });
      }
    });
  });

  /* -------- Testimonial carousel -------- */
  const track = document.getElementById('tcarouselTrack');
  if (track) {
    document.querySelectorAll('.tcarousel__btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = parseInt(btn.dataset.dir, 10);
        const card = track.querySelector('.testimonial');
        const step = card ? card.getBoundingClientRect().width + 20 : 320;
        track.scrollBy({ left: dir * step, behavior: 'smooth' });
      });
    });

    // Auto-advance (pauses on hover/focus/touch)
    let auto = null;
    const start = () => {
      if (reduceMotion) return;
      stop();
      auto = setInterval(() => {
        const max = track.scrollWidth - track.clientWidth;
        if (track.scrollLeft >= max - 8) track.scrollTo({ left: 0, behavior: 'smooth' });
        else {
          const card = track.querySelector('.testimonial');
          const step = card ? card.getBoundingClientRect().width + 20 : 320;
          track.scrollBy({ left: step, behavior: 'smooth' });
        }
      }, 5000);
    };
    const stop = () => { if (auto) { clearInterval(auto); auto = null; } };
    ['mouseenter', 'focusin', 'touchstart'].forEach(ev => track.addEventListener(ev, stop));
    ['mouseleave', 'focusout'].forEach(ev => track.addEventListener(ev, start));
    start();
  }

  /* -------- Orbital roadmap timeline -------- */
  initOrbital(reduceMotion);

  /* -------- Hero parallax (layered depth, GPU-only transforms) -------- */
  const blobs = document.querySelectorAll('.hero__bg .blob');
  const bignum = document.querySelector('.bignum');
  if (!reduceMotion && blobs.length) {
    let raf = null;
    const onMove = (x, y) => {
      const cx = (x / window.innerWidth - 0.5);
      const cy = (y / window.innerHeight - 0.5);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        blobs.forEach((b, i) => {
          const f = (i + 1) * 12;
          b.style.transform = `translate3d(${cx * f}px, ${cy * f}px, 0)`;
        });
        if (bignum) bignum.style.transform = `translate3d(${cx * 18}px, ${cy * 12}px, 0)`;
      });
    };
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY), { passive: true });
  }

  /* -------- CTA form -------- */
  const form = document.getElementById('ctaForm');
  const note = document.getElementById('ctaFormNote');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      note.textContent = 'Please fill the required fields.';
      note.style.color = '#FCA5A5';
      form.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    note.style.color = '';
    note.textContent = `Thanks ${data.name?.split(' ')[0] || ''}! A counsellor will call you on ${data.phone} within 24 hours.`;
    form.reset();
  });

  /* -------- Orbital roadmap — vanilla port of radial-orbital-timeline -------- */
  function initOrbital(reduceMotion) {
    const root = document.getElementById('orbital');
    const nodesEl = document.getElementById('orbitalNodes');
    if (!root || !nodesEl) return;

    // Icon set (lucide-style inline SVGs)
    const icons = {
      book:      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 016.5 22H20v-5"/></svg>',
      clipboard: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/><path d="M9 13l2 2 4-4"/></svg>',
      chat:      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>',
      sparkles:  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3z"/><path d="M19 16l.8 2 2 .5-2 .8-.8 1.7-.8-1.7-2-.8 2-.5z"/></svg>',
      rocket:    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.8-.8.7-2.2 0-3-.7-.7-2.2-.8-3 0z"/><path d="M12 15l-3-3a22 22 0 014-7c2.7-3 6-3 7-3 0 1 0 4-3 7a22 22 0 01-7 4z"/><path d="M9 12l-3 1.5L2 13l3-6 4 1"/><path d="M15 9l1.5-3L17 2l6 3-1 4"/></svg>',
      bolt:      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
      link:      '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1"/><path d="M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/></svg>',
      arrow:     '<svg viewBox="0 0 24 24" width="8" height="8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
    };

    // Roadmap data — themed for coaching journey
    const data = [
      { id:1, title:'Foundation',   date:'Sep 2025', content:'Core NCERT mastery, conceptual depth and daily problem habits.',                  status:'completed',   energy:100, related:[2],     icon:icons.book },
      { id:2, title:'Mock Tests',   date:'Nov 2025', content:'Weekly national-level mocks with percentile-aware analytics.',                    status:'completed',   energy:90,  related:[1,3],   icon:icons.clipboard },
      { id:3, title:'Doubt Cell',   date:'Dec 2025', content:'24×7 expert resolution — average answer in under 5 minutes.',                     status:'in-progress', energy:75,  related:[2,4],   icon:icons.chat },
      { id:4, title:'AI Drills',    date:'Feb 2026', content:'Adaptive practice that targets your weakest concepts each day.',                  status:'in-progress', energy:60,  related:[3,5],   icon:icons.sparkles },
      { id:5, title:'Final Sprint', date:'Apr 2026', content:'Last-60-day strategy, mock-marathon and revision capsules.',                      status:'pending',     energy:30,  related:[4],     icon:icons.rocket }
    ];

    let RADIUS = 110;         // orbit radius (px) — recomputed on resize
    const SPEED  = 0.18;      // deg per frame
    let angle = 0;
    const computeRadius = () => {
      const r = root.getBoundingClientRect();
      const size = Math.min(r.width, r.height);
      // 40% of smaller dim, clamped to a sensible range
      RADIUS = Math.max(72, Math.min(130, size * 0.40));
    };
    let autoRotate = !reduceMotion;
    let expandedId = null;
    let rafId = null;
    let isVisible = true;

    // Render DOM
    const nodesById = new Map();
    data.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'orb-node';
      el.dataset.status = item.status;
      el.dataset.id = String(item.id);
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', `${item.title} — ${item.status}`);
      el.innerHTML = `
        <span class="orb-node__halo"></span>
        <span class="orb-node__btn">${item.icon}</span>
        <span class="orb-node__label">${item.title}</span>
      `;
      el.addEventListener('click', (e) => { e.stopPropagation(); toggle(item.id); });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(item.id); }
      });
      nodesEl.appendChild(el);
      nodesById.set(item.id, el);
    });

    // Click outside any node → collapse
    root.addEventListener('click', (e) => {
      if (!e.target.closest('.orb-node')) collapse();
    });

    function statusLabel(s) {
      return s === 'completed' ? 'Complete' : s === 'in-progress' ? 'In progress' : 'Pending';
    }

    function buildCard(item) {
      const related = (item.related || []).map(rid => {
        const r = data.find(d => d.id === rid);
        return r ? `<button data-rid="${rid}">${r.title} ${icons.arrow}</button>` : '';
      }).join('');
      return `
        <div class="orb-card" role="dialog" aria-label="${item.title}">
          <div class="orb-card__head">
            <span class="orb-card__status" data-s="${item.status}">${statusLabel(item.status).toUpperCase()}</span>
            <span class="orb-card__date">${item.date}</span>
          </div>
          <h4 class="orb-card__title">${item.title}</h4>
          <p class="orb-card__body">${item.content}</p>
          <div class="orb-card__divider"></div>
          <div class="orb-card__rowhead">
            <span>${icons.bolt} Progress</span>
            <span style="font-variant-numeric:tabular-nums">${item.energy}%</span>
          </div>
          <div class="orb-card__bar"><span style="width:${item.energy}%"></span></div>
          ${related ? `
            <div class="orb-card__divider"></div>
            <div class="orb-card__rowhead" style="margin-bottom:6px">
              <span>${icons.link} Connected</span>
            </div>
            <div class="orb-card__related">${related}</div>` : ''}
        </div>`;
    }

    function toggle(id) {
      if (expandedId === id) { collapse(); return; }
      collapse(false);
      expandedId = id;
      autoRotate = false;
      const item = data.find(d => d.id === id);
      const el = nodesById.get(id);
      if (!el || !item) return;
      el.classList.add('is-active');
      el.insertAdjacentHTML('beforeend', buildCard(item));
      const card = el.querySelector('.orb-card');
      // Wire connected-node buttons
      card?.querySelectorAll('button[data-rid]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggle(parseInt(btn.dataset.rid, 10));
        });
      });
      // Mark related nodes
      (item.related || []).forEach(rid => {
        const r = nodesById.get(rid);
        if (r && r !== el) r.classList.add('is-related');
      });
      // Snap rotation so the active node sits at the TOP of the orbit
      // (gives the expand-down card the most room inside the panel)
      const idx = data.findIndex(d => d.id === id);
      const targetAngle = (idx / data.length) * 360;
      angle = 270 - targetAngle;
      positionNodes();
    }

    function collapse(reset = true) {
      nodesById.forEach(el => {
        el.classList.remove('is-active', 'is-related');
        el.querySelector('.orb-card')?.remove();
      });
      expandedId = null;
      if (reset && !reduceMotion) autoRotate = true;
    }

    function positionNodes() {
      const n = data.length;
      data.forEach((item, i) => {
        const a = ((i / n) * 360 + angle) % 360;
        const rad = (a * Math.PI) / 180;
        const x = RADIUS * Math.cos(rad);
        const y = RADIUS * Math.sin(rad);
        const opacity = Math.max(.55, .55 + .45 * ((1 + Math.sin(rad)) / 2));
        const z = Math.round(100 + 50 * Math.cos(rad));
        const el = nodesById.get(item.id);
        if (!el) return;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.style.opacity = el.classList.contains('is-active') ? '1' : opacity.toFixed(2);
        el.style.zIndex = el.classList.contains('is-active') ? 200 : z;
      });
    }

    function tick() {
      if (autoRotate && isVisible) {
        angle = (angle + SPEED) % 360;
        positionNodes();
      }
      rafId = requestAnimationFrame(tick);
    }

    // Pause rAF when offscreen (perf)
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver(entries => {
        isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      vio.observe(root);
    }

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      isVisible = !document.hidden;
    });

    // Escape closes expanded
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && expandedId) collapse();
    });

    computeRadius();
    positionNodes();
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { computeRadius(); positionNodes(); }, 120);
    }, { passive: true });
    if (!reduceMotion) rafId = requestAnimationFrame(tick);
  }

  /* -------- Smooth-scroll for in-page links (respects reduced-motion) -------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();
