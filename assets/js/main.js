/* ============================================================
   qulongxiang.github.io — 交互脚本（零依赖）
   粒子背景 / 鼠标光晕 / 卡片联动 / 磁吸按钮 / 滚动效果
   ============================================================ */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -999, y: -999, active: false };

  /* ---------- 工具 ---------- */
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  /* ---------- 打字机 ---------- */
  function initTypewriter() {
    const el = document.getElementById('type-text');
    if (!el) return;

    const words = ['变得优雅', '自动发生', '有迹可循', '快人一步'];
    if (reducedMotion) {
      el.textContent = words[0];
      return;
    }

    let wordIndex = 0;
    let charIndex = words[0].length;
    let deleting = true;

    const tick = () => {
      const word = words[wordIndex];
      charIndex += deleting ? -1 : 1;
      el.textContent = word.slice(0, charIndex);

      let delay = deleting ? 55 : 95;
      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 1700;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 320;
      }
      window.setTimeout(tick, delay);
    };
    window.setTimeout(tick, 1800);
  }

  /* ---------- 粒子背景（鼠标联动） ---------- */
  function initParticles() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = clamp(Math.floor((width * height) / 18000), 18, 90);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.4 + 0.6
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        // 鼠标斥力：靠近时轻推，离开后靠阻尼自然回稳
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 20000 && dist2 > 0.01) {
            const dist = Math.sqrt(dist2);
            const force = (1 - dist / 142) * 0.055;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx *= 0.985;
        p.vy *= 0.985;
        const speed = Math.hypot(p.vx, p.vy);
        if (speed < 0.08) {
          p.vx += (Math.random() - 0.5) * 0.02;
          p.vy += (Math.random() - 0.5) * 0.02;
        }
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      // 粒子之间的连线
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 15000) {
            const alpha = (1 - d2 / 15000) * 0.16;
            ctx.strokeStyle = `rgba(125, 190, 255, ${alpha})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // 鼠标与附近粒子的联动线
      if (pointer.active) {
        for (const p of particles) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 26000) {
            const alpha = (1 - d2 / 26000) * 0.34;
            ctx.strokeStyle = `rgba(110, 231, 255, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 26);
        g.addColorStop(0, 'rgba(110, 231, 255, 0.35)');
        g.addColorStop(1, 'rgba(110, 231, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of particles) {
        ctx.fillStyle = 'rgba(170, 215, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    if (!reducedMotion) draw();

    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reducedMotion) drawStatic();
      }, 150);
    });

    function drawStatic() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.fillStyle = 'rgba(170, 215, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (reducedMotion) drawStatic();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!reducedMotion && !rafId) {
        draw();
      }
    });
  }

  /* ---------- 鼠标跟随光晕 ---------- */
  function initCursorGlow() {
    const glow = document.querySelector('.cursor-glow');
    if (!glow || reducedMotion) return;

    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let tx = cx;
    let ty = cy;

    const loop = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      window.requestAnimationFrame(loop);
    };
    loop();

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      document.body.classList.add('has-pointer');
    }, { passive: true });
  }

  /* ---------- 全局指针状态 ---------- */
  function initPointerTracking() {
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { pointer.active = false; });
    window.addEventListener('blur', () => { pointer.active = false; });
  }

  /* ---------- 卡片光泽 + 3D 倾斜 ---------- */
  function initTiltCards() {
    if (reducedMotion) return;
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        const rx = (0.5 - y / rect.height) * 7;
        const ry = (x / rect.width - 0.5) * 7;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 磁吸按钮 ---------- */
  function initMagneticButtons() {
    if (reducedMotion) return;
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = `translate(${dx * 0.18}px, ${dy * 0.22}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- 滚动揭示 ---------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const siblings = [...entry.target.parentElement.children].filter((c) => c.classList.contains('reveal'));
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = `${Math.max(0, idx) * 70}ms`;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => observer.observe(el));
  }

  /* ---------- 导航高亮 / 顶栏 / 进度条 ---------- */
  function initScrollUI() {
    const header = document.getElementById('site-header');
    const bar = document.getElementById('scroll-progress-bar');
    const links = [...document.querySelectorAll('.nav-link')];

    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if ('IntersectionObserver' in window && links.length) {
      const sections = links
        .map((link) => {
          const href = link.getAttribute('href');
          return href && href.startsWith('#') ? document.querySelector(href) : null;
        })
        .filter(Boolean);
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ---------- 移动端菜单 ---------- */
  function initMenu() {
    const toggle = document.getElementById('menu-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    });
    document.querySelectorAll('.site-nav a').forEach((link) => {
      link.addEventListener('click', () => {
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- 数字滚动 ---------- */
  function initCounters() {
    const stats = [...document.querySelectorAll('[data-count]')];
    if (!stats.length) return;
    const run = (el) => {
      const target = Number(el.dataset.count) || 0;
      if (reducedMotion) { el.textContent = String(target); return; }
      const start = performance.now();
      const duration = 1100;
      const step = (now) => {
        const t = clamp((now - start) / duration, 0, 1);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { run(entry.target); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.5 });
      stats.forEach((el) => observer.observe(el));
    } else {
      stats.forEach(run);
    }
  }

  /* ---------- 其他 ---------- */
  function initMisc() {
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- 启动 ---------- */
  const init = () => {
    initPointerTracking();
    initParticles();
    initCursorGlow();
    initTypewriter();
    initTiltCards();
    initMagneticButtons();
    initReveal();
    initScrollUI();
    initMenu();
    initCounters();
    initMisc();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
