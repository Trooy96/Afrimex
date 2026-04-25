/* =========================================================
   AFRIMEX INVESTMENTS — main.js
   - Theme (light/dark) toggle with localStorage
   - Mobile nav
   - Sticky header shadow
   - IntersectionObserver-based lazy image loader
   - IntersectionObserver-based scroll reveal
   - anime.js v4 drawable SVG paths (onScroll)
   - anime.js v4 grid stagger dots
   - Animated number counters
   - Year stamp + form niceties
   ========================================================= */

(() => {
  /* -------------------- THEME -------------------- */
  const THEME_KEY = 'afrimex-theme';
  const root = document.documentElement;

  const applyTheme = (t) => {
    root.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0c1622' : '#F7F5EF');
  };

  const initTheme = () => {
    const stored = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(stored || (prefersDark ? 'dark' : 'light'));
  };
  initTheme();

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-toggle');
    if (!btn) return;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  /* -------------------- MOBILE NAV -------------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.menu-btn');
    const links = document.querySelector('.nav-links');
    if (btn && links) { links.classList.toggle('open'); return; }
    if (links && links.classList.contains('open') && !e.target.closest('.nav-links') && !e.target.closest('.menu-btn')) {
      links.classList.remove('open');
    }
  });

  /* -------------------- STICKY HEADER -------------------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* -------------------- LAZY IMAGES -------------------- */
  const lazyImgs = document.querySelectorAll('img[data-src]');
  if ('IntersectionObserver' in window && lazyImgs.length) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        img.classList.add('lazy');
        img.src = img.dataset.src;
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
        obs.unobserve(img);
      });
    }, { rootMargin: '200px' });
    lazyImgs.forEach(img => io.observe(img));
  } else {
    lazyImgs.forEach(img => { img.src = img.dataset.src; });
  }

  /* -------------------- REVEAL ON SCROLL -------------------- */
  const reveals = document.querySelectorAll('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io2.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => io2.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* -------------------- COUNTERS -------------------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const dur = 1400;
        const start = performance.now();
        const suffix = el.dataset.suffix || '';
        const tick = (now) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = target * eased;
          el.textContent = (target % 1 === 0 ? Math.round(val) : val.toFixed(1)) + suffix;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(el => cio.observe(el));
  }

  /* -------------------- YEAR -------------------- */
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* -------------------- ACTIVE NAV LINK -------------------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });

  /* -------------------- CONTACT FORM (no backend) -------------------- */
  const form = document.querySelector('form.form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      const btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      setTimeout(() => {
        if (msg) msg.textContent = '✓ Thank you — we will respond within 24 hours.';
        form.reset();
        if (btn) { btn.disabled = false; btn.textContent = 'Send message'; }
      }, 700);
    });
  }

  /* -------------------- ANIME.JS v4 ANIMATIONS -------------------- */
  // Wait for module import (loaded as type="module" on each page)
  window.addEventListener('afrimex:anime-ready', (e) => {
    const A = e.detail; // { animate, createDrawable, createTimeline, stagger, onScroll, eases }

    /* (1) Drawable SVG paths — exactly as requested */
    document.querySelectorAll('.draw-svg path').forEach(p => {
      const drawable = A.createDrawable(p);
      A.animate(drawable, {
        draw: ['0 0', '0 1', '1 1'],
        delay: A.stagger(40),
        ease: 'inOut(3)',
        autoplay: A.onScroll({ sync: true }),
      });
    });

    /* (2) Grid stagger dots — exactly as requested */
    const stage = document.querySelector('.dots');
    if (stage) {
      const options = { grid: [13, 13], from: 'center' };
      const tl = A.createTimeline({
        loop: true,
        defaults: { duration: 900 },
      });
      tl.add('.dot', {
        scale: A.stagger([1.1, 0.75], options),
        ease: 'inOutQuad',
      }, A.stagger(200, options));
    }
  });

  /* -------------------- TEAM MODAL (about page) -------------------- */
  const modal = document.getElementById('teamModal');
  if (modal) {
    const $ = (id) => document.getElementById(id);
    const openModal = (card) => {
      const d = card.dataset;
      $('tmPhoto').src = d.photo; $('tmPhoto').alt = d.name;
      $('tmName').textContent = d.name;
      $('tmRole').textContent = d.role;
      $('tmBio').textContent = d.bio;
      $('tmPhone').textContent = d.phone;
      $('tmPhoneLink').href = 'tel:' + d.phone.replace(/\s/g,'');
      $('tmEmail').textContent = d.email;
      $('tmEmailLink').href = 'mailto:' + d.email;
      const skills = $('tmSkills'); skills.innerHTML = '';
      (d.skills || '').split('|').filter(Boolean).forEach(s => {
        const span = document.createElement('span'); span.className = 'skill'; span.textContent = s; skills.appendChild(span);
      });
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    };
    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    };
    document.querySelectorAll('.member[data-name]').forEach(card => {
      card.addEventListener('click', () => openModal(card));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); } });
    });
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.getElementById('tmClose').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
  }

})();
