/* ─────────────────────────────────────────────────────────────
   Dušan Đuriš — Portfolio
   script.js
   ───────────────────────────────────────────────────────────── */

'use strict';

/* ── 1. Navbar — scroll shadow + active link highlight ──────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  // Add "scrolled" class for backdrop/border effect
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    highlightActiveLink();
  };

  // Highlight nav link matching current section in viewport
  function highlightActiveLink() {
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 90;
      if (window.scrollY >= top) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();


/* ── 2. Hamburger mobile menu ────────────────────────────────── */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const open = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!open));
    navLinks.classList.toggle('open', !open);
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
    });
  });
})();


/* ── 3. Neural network around portrait ───────────────────────── */
(function initNet() {
  const cv = document.getElementById('heroNet');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, nodes = [], mouse = { x: -999, y: -999 }, running = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(70, Math.max(34, (w * h) / 5500)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: 1.4 + Math.random() * 1.8,
      hot: Math.random() < .18,           // some nodes glow violet
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    const LINK = Math.min(w, h) * .26, MOUSE = LINK * 1.15;
    for (const n of nodes) {
      if (!reduce) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < MOUSE && d > 1) { n.x += (dx / d) * -.35; n.y += (dy / d) * -.35; } // gently pulled to cursor
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(88,166,255,${(1 - d / LINK) * .45})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < MOUSE) {
        ctx.strokeStyle = `rgba(188,140,255,${(1 - dm / MOUSE) * .7})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = n.hot ? 'rgba(188,140,255,.95)' : 'rgba(88,166,255,.9)';
      ctx.shadowColor = n.hot ? '#bc8cff' : '#58A6FF';
      ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  function loop() { if (running) frame(); requestAnimationFrame(loop); }

  resize(); frame();
  window.addEventListener('resize', resize);
  const hero = cv.closest('.hero');
  hero.addEventListener('mousemove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(e => { running = e[0].isIntersecting; }).observe(cv);
  if (!reduce) requestAnimationFrame(loop);
})();


/* ── 4. Floating code blobs ──────────────────────────────────── */
(function initCodeBlobs() {
  const container = document.getElementById('codeBlobs');
  if (!container) return;

  const snippets = [
    'def predict(x):',
    'model.fit(X_train)',
    '@RestController',
    'SELECT * FROM users',
    'torch.nn.Linear(512, 10)',
    'git commit -m "feat"',
    'const [state, setState]',
    'spring.datasource.url',
    'cv2.findContours(...)',
    'loss.backward()',
    'app.listen(3000)',
    'yolo.predict(img)',
    'import numpy as np',
    '@GetMapping("/api")',
    'async/await fetch()',
    'docker-compose up',
    'reranker.predict(pairs)',
    'collection.query(embedding)',
  ];

  const BLOB_COUNT = 12;

  for (let i = 0; i < BLOB_COUNT; i++) {
    const blob = document.createElement('div');
    blob.className = 'code-blob';
    blob.textContent = snippets[i % snippets.length];

    const left     = Math.random() * 95;
    const duration = 18 + Math.random() * 20;
    const startY   = 100 + Math.random() * 20;   // start below fold
    const rot      = (Math.random() - 0.5) * 16;
    const delay_s  = Math.random() * duration;     // stagger so they don't all appear at once

    blob.style.cssText = `
      left: ${left}%;
      top: ${startY}%;
      --rot: ${rot}deg;
      animation-duration: ${duration}s;
      animation-delay: -${delay_s}s;
    `;
    container.appendChild(blob);
  }
})();


/* ── 5. Scroll-reveal (IntersectionObserver) ─────────────────── */
(function initReveal() {
  // Add .reveal to all section children that should animate in
  const targets = document.querySelectorAll(
    '.section-head, .about-bio, .about-skills, .stat, ' +
    '.skill-group, .cta-block, .service-card, .process-list li, .testimonial, .project-card, .experience-card, .contact-info, .contact-form, ' +
    '.footer-brand, .footer-nav'
  );

  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
})();
/* ── 6. Contact form with EmailJS ────────────────────────────── */
/*
   SETUP (one-time):
   1. Napravi nalog na https://www.emailjs.com (besplatno do 200 poruka/mesec)
   2. Add Email Service  → kopiraj Service ID
   3. Create Email Template → kopiraj Template ID
      U template-u koristi varijable: {{from_name}}, {{from_email}}, {{message}}
   4. Account → API Keys → kopiraj Public Key
   5. Zameni vrednosti ispod:
*/
const EMAILJS_PUBLIC_KEY  = 'm5M-5KixKsVQpLeEg';   // ← tvoj Public Key
const EMAILJS_SERVICE_ID  = 'service_l17ce2i';   // ← tvoj Service ID
const EMAILJS_TEMPLATE_ID = 'template_7qpy7hj';  // ← tvoj Template ID

(function initContactForm() {
  const form      = document.getElementById('contactForm');
  const statusEl  = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  // Initialize EmailJS
  if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearStatus();

    const name    = form.name.value.trim();
    const email   = form.email.value.trim();
    const message = form.message.value.trim();

    // Validation
    if (!name)                return showError('Please enter your name.');
    if (!isValidEmail(email)) return showError('Please enter a valid email address.');
    if (message.length < 10)  return showError('Message must be at least 10 characters.');

    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Sending…';

    try {
      if (typeof emailjs === 'undefined') {
        throw new Error('EmailJS library not loaded. Check the <script> tag in index.html.');
      }

      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name:  name,
        from_email: email,
        message:    message,
      });

      showSuccess('Message sent! I\'ll get back to you soon 🚀');
      form.reset();
    } catch (err) {
      console.error('EmailJS error:', err);
      showError('Something went wrong. Please try again or reach out via email directly.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Send Message';
    }
  });

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }
  function showSuccess(msg) {
    statusEl.textContent = msg;
    statusEl.className = 'form-status success';
  }
  function showError(msg) {
    statusEl.textContent = msg;
    statusEl.className = 'form-status error';
  }
  function clearStatus() {
    statusEl.textContent = '';
    statusEl.className = 'form-status';
  }
})();


/* ── 7. Smooth scroll for anchor links ───────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 72; // nav height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ── Helpers ─────────────────────────────────────────────────── */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}