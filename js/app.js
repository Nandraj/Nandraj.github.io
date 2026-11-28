/* ============================================================
   Nandraj Rathod — Portfolio
   Interactions: particles, typewriter, scroll reveals,
   stats counter, nav, mobile menu, photo tilt, contact form
   ============================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- particles ---------------- */
  (function initParticles() {
    const canvas = document.getElementById("particles");
    if (!canvas) return;
    if (prefersReduced) {
      canvas.style.display = "none";
      return;
    }

    const ctx = canvas.getContext("2d");
    let particles = [];
    let raf = null;
    let running = false;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function build() {
      particles = [];
      const count = Math.min(110, Math.floor((window.innerWidth * window.innerHeight) / 16000));
      const colors = ["#4dd8ff", "#8b5cf6", "#f472b6", "#e8e8f2"];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: Math.random() * 1.6 + 0.5,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: Math.random() * 0.5 + 0.25
        });
      }
    }

    function tick() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      // faint connection lines
      const maxDist = 130;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = dx * dx + dy * dy;
          if (dist < maxDist * maxDist) {
            const t = 1 - Math.sqrt(dist) / maxDist;
            ctx.beginPath();
            ctx.strokeStyle = "rgba(139, 92, 246, " + (0.12 * t).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (!running) { running = true; tick(); }
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
    }

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });
  })();

  /* ---------------- mouse glow ---------------- */
  (function initMouseGlow() {
    const el = document.getElementById("mouse-glow");
    if (!el || prefersReduced) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    el.style.left = x + "px";
    el.style.top = y + "px";
    window.addEventListener(
      "mousemove",
      function (e) {
        x = e.clientX;
        y = e.clientY;
        el.style.left = x + "px";
        el.style.top = y + "px";
      },
      { passive: true }
    );
  })();

  /* ---------------- typewriter ---------------- */
  (function initTypewriter() {
    const el = document.getElementById("typed");
    if (!el) return;
    const phrases = [
      "Python & Full-Stack Developer",
      "Django · Flask · FastAPI",
      "AI-ML SaaS Backend Engineer",
      "GCP · AWS · GenAI",
      "Backend & Automation Solutions"
    ];
    if (prefersReduced) {
      el.textContent = phrases[0];
      return;
    }
    let idx = 0;
    let charIdx = 0;
    let deleting = false;

    function type() {
      const phrase = phrases[idx];
      if (!deleting) {
        el.textContent = phrase.slice(0, charIdx + 1);
        charIdx++;
        if (charIdx > phrase.length) {
          charIdx = phrase.length;
          deleting = true;
          setTimeout(type, 1600);
          return;
        }
        setTimeout(type, 55);
      } else {
        el.textContent = phrase.slice(0, charIdx - 1);
        charIdx--;
        if (charIdx < 0) {
          charIdx = 0;
          deleting = false;
          idx = (idx + 1) % phrases.length;
          setTimeout(type, 400);
          return;
        }
        setTimeout(type, 28);
      }
    }
    type();
  })();

  /* ---------------- scroll reveals ---------------- */
  (function initReveals() {
    const items = document.querySelectorAll(".reveal");
    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  })();

  /* ---------------- stats counter ---------------- */
  (function initStats() {
    const nums = document.querySelectorAll(".stat-num");
    if (!nums.length) return;

    function animate(el) {
      const target = parseInt(el.dataset.count || "0", 10);
      if (prefersReduced) {
        el.textContent = String(target);
        return;
      }
      const dur = 1400;
      const start = performance.now();
      function step(now) {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.floor(target * eased));
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = String(target);
      }
      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      nums.forEach(animate);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    nums.forEach((el) => io.observe(el));
  })();

  /* ---------------- nav: scrolled state + active link ---------------- */
  (function initNav() {
    const nav = document.getElementById("nav");
    const links = Array.from(document.querySelectorAll(".nav-link"));
    const sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    function onScroll() {
      nav.classList.toggle("scrolled", window.scrollY > 30);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (!("IntersectionObserver" in window) || prefersReduced) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((a) =>
              a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
            );
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  })();

  /* ---------------- mobile menu ---------------- */
  (function initMenu() {
    const btn = document.getElementById("hamburger");
    const links = document.getElementById("navLinks");
    if (!btn || !links) return;

    btn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      btn.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        btn.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) {
        links.classList.remove("open");
        btn.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  })();

  /* ---------------- photo tilt ---------------- */
  (function initTilt() {
    const frame = document.getElementById("photoFrame");
    if (!frame || prefersReduced) return;
    frame.addEventListener("mousemove", (e) => {
      const rect = frame.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      frame.style.transform = "perspective(900px) rotateX(" + (-py * 7) + "deg) rotateY(" + (px * 9) + "deg)";
    });
    frame.addEventListener("mouseleave", () => {
      frame.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  })();

  /* ---------------- contact form (mailto) ---------------- */
  (function initForm() {
    const form = document.getElementById("contactForm");
    const note = document.getElementById("formNote");
    if (!form || !note) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      if (!name || !email || !message) {
        note.textContent = "Please fill in all fields.";
        return;
      }
      const subject = encodeURIComponent("Message from " + name);
      const body = encodeURIComponent(
        name + "\n" + email + "\n\n" + message
      );
      window.location.href =
        "mailto:rathodnandraj@gmail.com?subject=" + subject + "&body=" + body;
      note.textContent = "Opening your email client…";
    });
  })();

  /* ---------------- footer year ---------------- */
  (function initYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  })();
})();
