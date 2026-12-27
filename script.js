/* ==========================================================================
   Kristy Gourab Sinha — Minimal Portfolio Interactions
   ========================================================================== */

(function () {
  'use strict';

  // 1. Theme Toggle (Light / Dark) — the ONLY click handler for #theme-toggle.
  //    Initial theme is set by the small script in <head>; icons swap via CSS.
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;

  if (themeToggle && !themeToggle.dataset.bound) {
    themeToggle.dataset.bound = '1';
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('kgs-theme', next); } catch (e) {}
    });
  }

  // 2. Minimal Scroll Reveal via IntersectionObserver
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // 3. Active Navigation Highlighting on Scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if ('IntersectionObserver' in window && sections.length > 0 && navLinks.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute('href') === `#${activeId}`;
              link.classList.toggle('active', isMatch);
            });
          }
        });
      },
      {
        rootMargin: '-25% 0px -65% 0px',
      }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 4. Publications Filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const pubItems = document.querySelectorAll('.pub-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterValue = btn.getAttribute('data-filter');

      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      pubItems.forEach((item) => {
        const category = item.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // 5. Toast Helper & Copy Utilities
  const toast = document.getElementById('toast');
  let toastTimeout = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2400);
  }

  // Copy Email Button
  const copyEmailBtns = document.querySelectorAll('[data-copy-email]');
  copyEmailBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = btn.getAttribute('data-copy-email');
      if (navigator.clipboard && email) {
        navigator.clipboard.writeText(email).then(() => {
          showToast(`Copied ${email} to clipboard`);
        });
      }
    });
  });

  // Copy Citation Buttons
  const copyCiteBtns = document.querySelectorAll('[data-citation]');
  copyCiteBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const citation = btn.getAttribute('data-citation');
      if (navigator.clipboard && citation) {
        navigator.clipboard.writeText(citation).then(() => {
          showToast('Citation copied to clipboard');
        });
      }
    });
  });

  // 8. Visitor counter — real unique visitors, no offsets.
  //    Each browser is counted once (remembered in localStorage) through the
  //    free Abacus counter API; later visits only read the total. Local
  //    previews (localhost / file) never add to the count.
  function initVisitorCounter() {
    var els = [document.getElementById('visitor-count'), document.getElementById('footer-visitor-count')].filter(Boolean);
    if (!els.length) return;

    var API = 'https://abacus.jasoncameron.dev';
    var NS = 'kristy10-github-io', KEY = 'kgs-portfolio-visitors';
    var SEEN = 'kgs_visitor_counted_v2', LAST = 'kgs_visitor_last_v2';

    function getItem(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function setItem(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function show(v) {
      var t = typeof v === 'number' ? v.toLocaleString() : v;
      els.forEach(function (el) { el.textContent = t; });
    }

    // show the last real total straight away while the fresh one loads
    var last = parseInt(getItem(LAST), 10);
    show(isNaN(last) ? '…' : last);

    var isLocal = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    var mode = (getItem(SEEN) === '1' || isLocal) ? 'get' : 'hit';

    fetch(API + '/' + mode + '/' + NS + '/' + KEY, { cache: 'no-store' })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then(function (data) {
        var v = Number(data && data.value);
        if (!isFinite(v)) throw new Error('bad value');
        if (mode === 'hit') setItem(SEEN, '1');
        setItem(LAST, String(v));
        show(v);
      })
      .catch(function () { if (isNaN(last)) show('—'); });
  }

  // 8b. Animated "scroll down" cue in the hero — fades out once the page moves
  function initScrollCue() {
    var cue = document.querySelector('.scroll-cue');
    if (!cue) return;
    var update = function () { cue.classList.toggle('is-hidden', window.scrollY > 60); };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // 8d. TEM training card — cycles through images while the mouse (or keyboard
  //     focus) is on it. Touch screens have no hover, so there it cycles while in view.
  function initTemPreview() {
    var card = document.getElementById('tem-card');
    if (!card) return;
    var imgs = card.querySelectorAll('.tem-view img');
    var cap = card.querySelector('.tem-cap');
    if (imgs.length < 2 || !cap) return;
    var shots = [
      ['bf-04-100nm', 'Bright-field · 100 nm'],
      ['setup-column', 'TEM column'],
      ['bf-01-500nm', 'Bright-field · 500 nm'],
      ['bf-09-50nm', 'Bright-field · 50 nm'],
      ['hr-01-20nm', 'HRTEM · 20 nm'],
      ['hr-03-5nm', 'HRTEM · 5 nm'],
      ['saed-01', 'SAED pattern'],
      ['setup-controls', 'Control panels']
    ];
    var url = function (i) { return 'images/tem/thumb/' + shots[i][0] + '.jpg?v=2'; };
    var at = 0, front = 0, timer = 0, running = false, run = 0;

    function next() {
      timer = 0;
      if (!running) return;
      var i = (at + 1) % shots.length, pre = new Image(), mine = run;
      var swap = function () {
        if (!running || mine !== run) return; // stopped or restarted while loading
        var back = 1 - front;
        imgs[back].src = pre.src;
        imgs[back].classList.add('on');
        imgs[front].classList.remove('on');
        cap.textContent = shots[i][1];
        front = back; at = i;
        timer = setTimeout(next, 1300);
      };
      pre.onload = swap;
      pre.onerror = function () { if (running && mine === run) { at = i; timer = setTimeout(next, 1300); } };
      pre.src = url(i);
    }
    function start(delay) { if (running) return; running = true; run++; timer = setTimeout(next, delay); }
    function stop() { running = false; if (timer) { clearTimeout(timer); timer = 0; } }

    card.addEventListener('mouseenter', function () { start(250); });
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focusin', function () { start(250); });
    card.addEventListener('focusout', stop);

    var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
    if (mq('(hover: none)') && !mq('(prefers-reduced-motion: reduce)') && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (es[es.length - 1].isIntersecting) start(1300); else stop();
      }, { threshold: 0.5 }).observe(card);
    }
  }

  // 8c. Floating section scroller — ↑/↓ glide slowly to the previous/next section
  function initSectionScroller() {
    var up = document.getElementById('sec-up');
    var down = document.getElementById('sec-down');
    var count = document.getElementById('sec-count');
    var secs = Array.prototype.slice.call(document.querySelectorAll('section[id]'))
      .filter(function (s) { return s.offsetHeight > 0; });
    if (!up || !down || !secs.length) return;

    var root = document.documentElement;
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var nav = document.getElementById('nav');
    var navH = function () { return nav ? nav.offsetHeight : 0; };
    var pageTop = function (el) { return el.getBoundingClientRect().top + window.pageYOffset; };
    var targetY = function (el) { return Math.max(0, pageTop(el) - navH() + 1); };
    var atBottom = function () { return window.innerHeight + window.pageYOffset >= root.scrollHeight - 4; };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var label = function (s) {
      if (s.id === 'hero') return 'Home';
      var t = s.querySelector('.section-title');
      return t ? t.textContent.replace(/\s+/g, ' ').trim() : s.id;
    };

    // custom eased glide (slower and gentler than the browser's smooth scroll)
    var raf = 0;
    function stop() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      root.style.scrollBehavior = '';
    }
    function glideTo(y) {
      stop();
      var start = window.pageYOffset, dist = y - start;
      if (Math.abs(dist) < 2) return;
      root.style.scrollBehavior = 'auto';
      if (reduce) { window.scrollTo(0, y); root.style.scrollBehavior = ''; return; }
      var dur = Math.min(1900, Math.max(1000, Math.abs(dist) * 0.85));
      var t0 = null;
      var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        window.scrollTo(0, start + dist * ease(p));
        if (p < 1) raf = requestAnimationFrame(step);
        else stop();
      }
      raf = requestAnimationFrame(step);
    }
    // the visitor takes over (wheel / touch / keys) → stop the glide
    ['wheel', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, stop, { passive: true }); });
    window.addEventListener('keydown', function (e) {
      if (/^(Arrow|Page|Home|End| )/.test(e.key)) stop();
    });

    function current() {
      var y = window.pageYOffset + navH() + 8, idx = 0;
      secs.forEach(function (s, i) { if (pageTop(s) <= y) idx = i; });
      return idx;
    }
    function go(dir) {
      var i = current(), target;
      if (dir > 0) {
        if (i >= secs.length - 1 || atBottom()) return;
        target = secs[i + 1];
      } else {
        target = (window.pageYOffset - targetY(secs[i]) > 30) ? secs[i] : secs[Math.max(0, i - 1)];
      }
      glideTo(targetY(target));
    }
    up.addEventListener('click', function () { go(-1); });
    down.addEventListener('click', function () { go(1); });

    // the hero "Scroll" cue uses the same slow glide
    var cue = document.querySelector('.scroll-cue');
    var about = document.getElementById('about');
    if (cue && about) cue.addEventListener('click', function (e) { e.preventDefault(); glideTo(targetY(about)); });

    var pending = 0;
    function refresh() {
      pending = 0;
      var i = current(), last = secs.length - 1;
      if (count) count.textContent = pad(i + 1) + '/' + pad(secs.length);
      up.disabled = window.pageYOffset < 4;
      down.disabled = i >= last || atBottom();
      up.title = up.disabled ? 'Top of page' : 'Back to: ' + label(window.pageYOffset - targetY(secs[i]) > 30 ? secs[i] : secs[Math.max(0, i - 1)]);
      down.title = down.disabled ? 'End of page' : 'Next: ' + label(secs[i + 1]);
    }
    window.addEventListener('scroll', function () { if (!pending) pending = setTimeout(refresh, 60); }, { passive: true });
    window.addEventListener('resize', refresh);
    refresh();
  }

  // 9. Responsive Contact Form (FormSubmit to Inbox)
  function initContactForm() {
    var form = document.getElementById('contact-form');
    var statusEl = document.getElementById('form-status');
    var submitBtn = document.getElementById('contact-submit-btn');
    if (!form || !statusEl || !submitBtn) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var btnText = submitBtn.querySelector('.btn-text');
      var originalText = btnText ? btnText.textContent : 'Send Message';

      if (btnText) btnText.textContent = 'Sending to Kristy...';
      submitBtn.disabled = true;
      statusEl.className = 'form-status';
      statusEl.style.display = 'none';
      statusEl.textContent = '';

      var formData = new FormData(form);

      fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      })
      .then(function (response) {
        if (response.ok) {
          form.reset();
          statusEl.className = 'form-status success';
          statusEl.style.display = 'block';
          statusEl.textContent = '✓ Thank you! Your message has been sent directly to Kristy\'s inbox. You will receive a response shortly.';
          if (typeof showToast === 'function') {
            showToast('Message sent to Kristy\'s inbox!');
          }
        } else {
          throw new Error('Form response not ok');
        }
      })
      .catch(function (err) {
        // Submit standard HTML form if fetch blocked
        form.submit();
      })
      .finally(function () {
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = originalText;
      });
    });
  }

  // 10. Dennis Snellenberg Magnetic Button Physics
  function initMagneticButtons() {
    if (window.matchMedia('(hover: none)').matches) return;
    const magneticEls = document.querySelectorAll('.pill-link, .btn-cv-sm, #theme-toggle, .visitor-counter-pill, .btn-submit, .filter-btn');

    magneticEls.forEach(el => {
      const strength = 0.35;
      const textStrength = 0.18;
      const innerText = el.querySelector('span, svg, .btn-text') || null;

      el.addEventListener('mouseenter', () => {
        el.style.transition = 'transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)';
      });

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = (e.clientX - centerX) * strength;
        const dy = (e.clientY - centerY) * strength;

        el.style.transform = `translate(${dx}px, ${dy}px)`;
        if (innerText) {
          innerText.style.transform = `translate(${dx * textStrength}px, ${dy * textStrength}px)`;
        }
      });

      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)';
        el.style.transform = 'translate(0px, 0px)';
        if (innerText) {
          innerText.style.transition = 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)';
          innerText.style.transform = 'translate(0px, 0px)';
        }
      });
    });
  }

  // 12. Dennis Snellenberg Top Scroll Progress Hairline
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    function updateProgress() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 13. jhey.dev 3D Tilt Cards with Dynamic Specular Glare
  function init3DTiltCards() {
    if (window.matchMedia('(hover: none)').matches) return;
    const cards = document.querySelectorAll('.entry-card, .project-item, .pub-item, .skill-card, .ref-card');

    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotX = ((y - centerY) / centerY) * -3.2;
        const rotY = ((x - centerX) / centerX) * 3.2;

        card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-2px)`;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // 14. Victor Dibia Animated Metrics Count-Up
  function initMetricCounters() {
    const metricValues = document.querySelectorAll('.metric-value');
    if (!metricValues.length || !('IntersectionObserver' in window)) return;

    let hasAnimated = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            metricValues.forEach((el) => {
              const target = parseInt(el.textContent.trim(), 10);
              if (isNaN(target)) return;
              const duration = 1200;
              const startTime = performance.now();

              function countStep(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.round(eased * target);
                el.textContent = current < 10 ? `0${current}` : `${current}`;
                if (progress < 1) {
                  requestAnimationFrame(countStep);
                } else {
                  el.textContent = target < 10 ? `0${target}` : `${target}`;
                }
              }
              requestAnimationFrame(countStep);
            });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );

    const metricsContainer = document.querySelector('.metrics-grid');
    if (metricsContainer) observer.observe(metricsContainer);
  }

  function initAllFeatures() {
    initVisitorCounter();
    initScrollCue();
    initSectionScroller();
    initTemPreview();
    initContactForm();
    initMagneticButtons();
    initScrollProgress();
    init3DTiltCards();
    initMetricCounters();
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initAllFeatures);
  } else {
    initAllFeatures();
  }
})();
