/* ===================================================
   OUR STORY PAGE — Animations & Interactions
   Particle effects, scroll-triggered animations,
   name formation sequence, and promise reveal
   =================================================== */

(function () {
  'use strict';

  // ─── PARTICLE CANVAS (HERO) ─────────────────────
  function initParticles(canvasId, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;
    let w, h;

    const config = {
      count: options.count || 60,
      color: options.color || '1, 152, 99',
      maxSize: options.maxSize || 2.5,
      speed: options.speed || 0.3,
      connectionDistance: options.connectionDistance || 120,
      ...options,
    };

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * config.speed,
        vy: (Math.random() - 0.5) * config.speed,
        size: Math.random() * config.maxSize + 0.5,
        opacity: Math.random() * 0.5 + 0.2,
      };
    }

    function init() {
      resize();
      particles = [];
      for (let i = 0; i < config.count; i++) {
        particles.push(createParticle());
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < config.connectionDistance) {
            const alpha = (1 - dist / config.connectionDistance) * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${config.color}, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw & update particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${config.color}, ${p.opacity})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    }

    init();
    draw();

    window.addEventListener('resize', () => {
      resize();
    });

    return () => cancelAnimationFrame(animId);
  }

  // ─── NAME FORMATION ANIMATION ──────────────────
  function initNameFormation() {
    const stage = document.getElementById('nameStage');
    if (!stage) return;

    const formation = stage.querySelector('.name-formation');
    const result = stage.querySelector('.name-result');
    let hasAnimated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            // Wait a beat, then merge
            setTimeout(() => {
              formation.classList.add('merged');
              result.classList.add('active');
            }, 1500);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(stage);
  }

  // ─── PROMISE REVEAL ANIMATION ──────────────────
  function initPromiseReveal() {
    const el = document.getElementById('promiseReveal');
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('animate');
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
  }

  // ─── PARALLAX IMAGE CARDS ─────────────────────
  function initParallaxCards() {
    const stack = document.querySelector('.impact-img-stack');
    if (!stack) return;

    const cards = stack.querySelectorAll('.img-card');

    window.addEventListener('scroll', () => {
      const rect = stack.getBoundingClientRect();
      const viewH = window.innerHeight;

      if (rect.top < viewH && rect.bottom > 0) {
        const progress = (viewH - rect.top) / (viewH + rect.height);
        cards.forEach((card, i) => {
          const speed = (i + 1) * 8;
          const y = (progress - 0.5) * speed;
          card.style.transform = card.style.transform.replace(
            /translateY\([^)]*\)/,
            ''
          );
          const base = card.style.transform || '';
          // We add translateY subtly
          card.style.setProperty(
            '--parallax-y',
            `${y}px`
          );
        });
      }
    });
  }

  // ─── STAGGERED REVEAL FOR CLOSING LINES ──────
  function initStaggeredReveal() {
    const lines = document.querySelectorAll('.closing-line');
    if (!lines.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay =
              Array.from(lines).indexOf(entry.target) * 0.2 + 's';
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    lines.forEach((line) => observer.observe(line));
  }

  // ─── INIT EVERYTHING ──────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    // Hero particles
    initParticles('particleCanvas', {
      count: 50,
      color: '1, 152, 99',
      maxSize: 2,
      speed: 0.25,
      connectionDistance: 130,
    });

    // Promise section particles (fewer, subtler)
    initParticles('promiseCanvas', {
      count: 30,
      color: '1, 152, 99',
      maxSize: 1.5,
      speed: 0.15,
      connectionDistance: 100,
    });

    // Name formation
    initNameFormation();

    // Promise reveal
    initPromiseReveal();

    // Parallax cards
    initParallaxCards();

    // Staggered lines
    initStaggeredReveal();
  });
})();
