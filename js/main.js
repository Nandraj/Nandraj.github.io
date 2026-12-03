// Nandraj Rathod — portfolio interactions (vanilla JS, no dependencies)
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Mobile menu
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (toggle && menu) {
    const setOpen = (open) => {
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // Count-up stats in the hero
  document.querySelectorAll('[data-count]').forEach((el) => {
    if (reduce) return;
    const end = +el.dataset.count;
    const suffix = el.textContent.replace(/[0-9]/g, '');
    let n = 0;
    el.textContent = '0' + suffix;
    const step = () => { n++; el.textContent = n + suffix; if (n < end) setTimeout(step, 900 / end); };
    setTimeout(step, 500);
  });

  // Reveal on scroll (also fills the skill bars)
  const revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('in'));
  }

  // Highlight the nav link for the section in view
  const links = [...document.querySelectorAll('.nav-links a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  // "Line boil": re-seed the crayon wobble so drawings jitter like hand-drawn animation
  if (!reduce) {
    const boil = document.getElementById('boil');
    const seeds = [2, 5, 9];
    let i = 0;
    if (boil) setInterval(() => boil.setAttribute('seed', seeds[i++ % seeds.length]), 260);
  }

  // Polaroid tilts toward the cursor
  const stage = document.getElementById('stage');
  const pol = document.getElementById('polaroid');
  if (!reduce && stage && pol) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      pol.style.setProperty('--tx', (((e.clientX - r.left) / r.width) - 0.5) * -6);
      pol.style.setProperty('--ty', (((e.clientY - r.top) / r.height) - 0.5) * -4);
    });
    stage.addEventListener('pointerleave', () => {
      pol.style.setProperty('--tx', 0);
      pol.style.setProperty('--ty', 0);
    });
  }

  // Contact form -> opens the visitor's email app (works on static hosting like GitHub Pages)
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const subject = `Hello from ${d.get('name')}`;
      const body = `${d.get('message')}\n\n— ${d.get('name')} (${d.get('email')})`;
      window.location.href = `mailto:rathodnandraj@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
