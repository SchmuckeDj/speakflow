/* ============================================
   SpeakFlow — main.js
   Vanilla JS · IIFE · safety nets per skill
   ============================================ */
(function () {
  'use strict';

  // Safety wrapper: each init is independent
  function safe(fn, name) {
    try { fn(); }
    catch (err) { console.warn('[SpeakFlow] init failed: ' + name, err); }
  }

  /* ---------- SPLASH HIDE ---------- */
  function initSplash() {
    var splash = document.getElementById('splash');
    if (!splash) return;
    // CSS animation hides at 3.2s; JS double safety net at 3.4s
    setTimeout(function () { splash.classList.add('is-out'); }, 3400);
  }

  /* ---------- SPLIT TEXT (for reveal[data-split]) ---------- */
  function initSplitText() {
    var els = document.querySelectorAll('.reveal[data-split]');
    els.forEach(function (el) {
      // Skip if already split (idempotent mount)
      if (el.dataset.splitDone === '1') return;

      // Walk children that are <span> blocks (hero, section titles)
      var children = el.querySelectorAll(':scope > span');
      if (children.length > 0) {
        // Block-level lines (hero title) — keep as is, animate as units
        children.forEach(function (s, i) {
          s.classList.add('word');
          s.style.transitionDelay = (i * 0.08) + 's';
        });
      } else {
        // Inline split into words
        var text = el.textContent.trim();
        el.textContent = '';
        text.split(/\s+/).forEach(function (w, i) {
          var span = document.createElement('span');
          span.className = 'word';
          span.style.transitionDelay = (i * 0.04) + 's';
          span.textContent = w + ' ';
          el.appendChild(span);
        });
      }
      el.dataset.splitDone = '1';
    });
  }

  /* ---------- REVEAL ON SCROLL ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');

    // 6s safety net — reveal everything still hidden
    var safetyTimer = setTimeout(function () {
      els.forEach(function (el) { el.classList.add('is-in'); });
    }, 6000);

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      clearTimeout(safetyTimer);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });

    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- COUNTER ANIMATION ---------- */
  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    function animate(el) {
      var target = parseInt(el.dataset.count, 10);
      var suffix = el.dataset.suffix || '';
      var duration = 1400;
      var start = performance.now();

      function step(now) {
        var p = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animate);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- AURORA / MOUSE-REACTIVE BACKGROUND ---------- */
  function initAurora() {
    var blobs = document.querySelectorAll('.aurora__blob');
    if (!blobs.length) return;

    var mx = 0, my = 0;        // current mouse pos (-0.5..0.5)
    var tx = 0, ty = 0;        // target
    var raf;

    function loop() {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      blobs.forEach(function (b, i) {
        var depth = (i + 1) * 30;
        b.style.transform = 'translate(' + (mx * depth) + 'px, ' + (my * depth) + 'px)';
      });
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener('mousemove', function (e) {
      tx = (e.clientX / window.innerWidth) - 0.5;
      ty = (e.clientY / window.innerHeight) - 0.5;
    }, { passive: true });

    loop();
  }

  /* ---------- CARD SPOTLIGHT (hover gradient follows cursor) ---------- */
  function initCardSpotlight() {
    var cards = document.querySelectorAll('.card');
    cards.forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width) * 100;
        var y = ((e.clientY - r.top) / r.height) * 100;
        c.style.setProperty('--mx', x + '%');
        c.style.setProperty('--my', y + '%');
      });
    });
  }

  /* ---------- CUSTOM CURSOR ---------- */
  function initCursor() {
    var cursor = document.querySelector('.cursor');
    if (!cursor) return;
    // Only on fine pointer
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var x = 0, y = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; }, { passive: true });

    function loop() {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      cursor.style.transform = 'translate(' + cx + 'px, ' + cy + 'px) translate(-50%, -50%)';
      requestAnimationFrame(loop);
    }
    loop();

    // Hover state on interactive elements
    var hovers = document.querySelectorAll('a, button, .card, .step, .plan, .scen');
    hovers.forEach(function (h) {
      h.addEventListener('mouseenter', function () { cursor.classList.add('is-hover'); });
      h.addEventListener('mouseleave', function () { cursor.classList.remove('is-hover'); });
    });
  }

  /* ---------- WAITLIST FORM ---------- */
  function initForm() {
    var form = document.getElementById('waitForm');
    var note = document.getElementById('waitNote');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      if (!input || !input.value || !input.value.includes('@')) {
        input && input.focus();
        return;
      }
      form.style.opacity = '0.5';
      form.style.pointerEvents = 'none';
      if (note) {
        note.hidden = false;
        note.textContent = 'Listo, ' + input.value.split('@')[0] + '. Te escribimos pronto. ✦';
      }
      // (en prod: enviar a backend / Formspree / etc.)
      console.log('[SpeakFlow] waitlist signup:', input.value);
    });
  }

  /* ---------- NAV SHADOW ON SCROLL ---------- */
  function initNavScroll() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 20) {
        nav.style.boxShadow = '0 8px 32px rgba(0,0,0,0.4)';
      } else {
        nav.style.boxShadow = 'none';
      }
    }, { passive: true });
  }

  /* ---------- TILT ON CHAT PREVIEW ---------- */
  function initTilt() {
    var preview = document.querySelector('.hero__preview');
    var chat = preview ? preview.querySelector('.chat') : null;
    if (!chat) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    preview.addEventListener('mousemove', function (e) {
      var r = preview.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) - 0.5;
      var y = ((e.clientY - r.top) / r.height) - 0.5;
      chat.style.transform =
        'rotate3d(0,1,0,' + (-x * 10) + 'deg) ' +
        'rotate3d(1,0,0,' + (y * 8) + 'deg)';
    });
    preview.addEventListener('mouseleave', function () {
      chat.style.transform = '';
    });
  }

  /* ---------- BOOT ---------- */
  function boot() {
    safe(initSplash, 'splash');
    safe(initSplitText, 'splitText');
    safe(initReveal, 'reveal');
    safe(initCounters, 'counters');
    safe(initAurora, 'aurora');
    safe(initCardSpotlight, 'cardSpotlight');
    safe(initCursor, 'cursor');
    safe(initForm, 'form');
    safe(initNavScroll, 'navScroll');
    safe(initTilt, 'tilt');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
