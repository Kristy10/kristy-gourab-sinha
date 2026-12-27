/* ==========================================================================
   Hero card: how a TEM image is taken, shown with real micrographs.
   Intensity up -> magnification up to a particle clump -> focus ->
   intensity down -> magnification up -> focus -> HRTEM lattice fringes.
   Takes turns with the DFT simulation (script.js) until a visitor picks one.
   ========================================================================== */
(function () {
  'use strict';
  var wrap = document.querySelector('.crystal-hero-wrapper');
  var stage = document.getElementById('tem-stage');
  var zoom = document.getElementById('ts-zoom');
  if (!wrap || !stage || !zoom) return;
  var $ = function (id) { return document.getElementById(id); };
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ── Images. link = [scale, x, y]: the next image is the same area `scale` times
  //    closer, with (x, y) as the point that stays still (measured by matching the
  //    images). null = another area. field = image width in nm.
  var stops = [
    { f: 'bf-01-500nm', field: 3331, link: [2.032, 0.5166, 0.3833] },
    { f: 'bf-02-500nm', field: 1637, link: [1.603, 0.3735, 0.4658] },
    { f: 'bf-03-200nm', field: 1015, link: [2.038, 0.3252, -0.0956] },
    { f: 'bf-04-100nm', field: 498, link: null },
    { f: 'bf-07-100nm', field: 499, link: [1.603, 0.7916, 0.4377] },
    { f: 'bf-08-50nm', field: 311, link: [1.627, 0.6434, 0.5733] },
    { f: 'bf-09-50nm', field: 187, link: [2.080, 0.9570, 1.0339] },
    { f: 'hr-01-20nm', field: 88.4, link: [4.161, 0.6437, 0.5959] },
    { f: 'hr-03-5nm', field: 21.5, link: null },
    { f: 'hr-04-2nm', field: 10.2, link: null }
  ];
  var last = stops.length - 1;

  // ── Script of one session. step = button, d = seconds, k = knob being turned
  //    (i intensity, m magnification, f focus), b = beam brightness, v = zoom stop, f = defocus,
  //    e = camera exposure (at the end it brings the picture back to its recorded brightness)
  var script = [
    { step: 0, d: 2.6, k: 'i', say: 'Intensity up', b: 1.12 },
    { step: 1, d: 3.6, k: 'm', say: 'Magnification up', v: 2, f: 1.3 },
    { step: 1, d: 2.8, k: 'm', say: 'Onto a particle clump', v: 3, f: 4 },
    { step: 2, d: 2.6, k: 'f', say: 'Focus', f: -1.5 },
    { step: 2, d: 1.6, k: 'f', say: 'In focus', f: 0 },
    { step: 3, d: 1.8, k: 'i', say: 'Intensity down', b: 0.78 },
    { step: 3, d: 1.6, k: '', say: 'To the next clump', v: 4 },
    { step: 3, d: 3.4, k: 'm', say: 'Magnification up', v: 6, f: 3.4 },
    { step: 3, d: 2.2, k: 'f', say: 'Focus again', f: -1.1 },
    { step: 3, d: 1.3, k: 'f', say: 'In focus', f: 0 },
    { step: 4, d: 3.6, k: 'm', say: 'Magnification up', v: 8, f: 1.7 },
    { step: 4, d: 2.2, k: 'm', say: 'Highest magnification', v: 9, f: 2.4 },
    { step: 4, d: 2.2, k: 'f', say: 'Final focus', f: 0, e: 1.28 },
    { step: 4, d: 4.6, k: '', say: 'HRTEM: lattice fringes' }
  ];
  var total = 0, cur = { b: 0.1, v: 0, f: 0, e: 1 };
  script.forEach(function (s) {
    s.t0 = total; total += s.d;
    s.from = cur;
    s.to = { b: s.b === undefined ? cur.b : s.b, v: s.v === undefined ? cur.v : s.v, f: s.f === undefined ? cur.f : s.f, e: s.e === undefined ? cur.e : s.e };
    cur = s.to;
  });

  var layers = stops.map(function (s, i) {
    if (!i) return zoom.querySelector('img');
    var im = new Image();
    im.alt = ''; im.decoding = 'async';
    zoom.appendChild(im);
    return im;
  });
  function loadImages() { layers.forEach(function (im, i) { if (i && !im.src) im.src = 'images/tem/thumb/' + stops[i].f + '.jpg'; }); }

  // ── Parts ──
  var say = $('ts-now'), nm = $('ts-nm'), bar = $('ts-bar'), beam = $('ts-beam'), prog = $('tem-step-bar');
  var dots = Array.prototype.slice.call(stage.querySelectorAll('.ts-e'));
  var knobs = {}, coils = {};
  Array.prototype.forEach.call(stage.querySelectorAll('[data-knob]'), function (k) { knobs[k.getAttribute('data-knob')] = k; });
  Array.prototype.forEach.call(stage.querySelectorAll('[data-coil]'), function (c) { coils[c.getAttribute('data-coil')] = c; });
  var steps = Array.prototype.slice.call(wrap.querySelectorAll('.tem-step'));
  var tabs = Array.prototype.slice.call(wrap.querySelectorAll('.mode-tab'));
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (x) { return Math.max(0, Math.min(1, x)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  function drawImages(v) {
    var i = Math.min(last, Math.floor(v)), t = v - i, L = stops[i].link;
    layers.forEach(function (im, k) {
      var on = k === i || (k === i + 1 && t > 0);
      im.style.visibility = on ? 'visible' : 'hidden';
      im.classList.toggle('over', k === i + 1 && !!L);
      if (!on) return;
      var up = k === i + 1;
      if (L) {
        im.style.transformOrigin = L[1] * 100 + '% ' + L[2] * 100 + '%';
        im.style.transform = 'scale(' + Math.pow(L[0], up ? t - 1 : t) + ')';
      } else {
        // moving the stage to another clump: one slides out while the next slides in
        im.style.transform = 'translateX(' + (t ? (up ? (1 - t) * 40 : -t * 40) : 0) + '%)';
      }
      im.style.opacity = up ? smooth(clamp((t - 0.2) / 0.6)) : 1;
    });
    var n = stops[Math.min(last, i + 1)];
    var field = L ? stops[i].field * Math.pow(n.field / stops[i].field, t) : (t < 0.5 ? stops[i].field : n.field);
    var px = zoom.offsetWidth / field, pick = 1;
    [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].forEach(function (c) { if (c * px <= 74) pick = c; });
    nm.textContent = pick === 1000 ? '1 \u00b5m' : pick + ' nm';
    bar.style.width = Math.round(pick * px) + 'px';
  }

  // half-width of the beam at height y inside the column (see the SVG in index.html)
  function width(y, b, m) {
    var spot = mix(17, 5, b);
    var pts = [[16, 2], [46, 12], [99, spot], [121, spot * 0.7 + 2], [140, 1.4], [160, mix(5, 12, m)], [208, mix(15, 33, m)]];
    for (var i = 1; i < pts.length; i++) if (y <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], clamp((y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
    return pts[pts.length - 1][1];
  }
  function drawColumn(b, m, clock) {
    var left = '', right = '';
    [16, 46, 99, 121, 140, 160, 208].forEach(function (y) {
      var w = width(y, b, m);
      left += (left ? 'L' : 'M') + (48 - w).toFixed(1) + ' ' + y;
      right = 'L' + (48 + w).toFixed(1) + ' ' + y + right;
    });
    beam.setAttribute('d', left + right + 'Z');
    beam.style.opacity = (0.16 + 0.62 * b).toFixed(2);
    dots.forEach(function (d, i) {
      var p = (clock * 0.42 + i / dots.length) % 1, y = 16 + 192 * p;
      var side = ((i * 37) % 17) / 8.5 - 1;
      d.setAttribute('cy', y.toFixed(1));
      d.setAttribute('cx', (48 + side * 0.78 * width(y, b, m) * (y > 140 ? -1 : 1)).toFixed(1));
      d.style.opacity = (0.25 + 0.75 * b).toFixed(2);
    });
  }
  function turn(k, p) { knobs[k].style.setProperty('--p', p.toFixed(3)); }

  var clock = 0, shown = -1;
  function apply(t) {
    var i = 0;
    while (i < script.length - 1 && t >= script[i].t0 + script[i].d) i++;
    var s = script[i], u = smooth(clamp((t - s.t0) / s.d));
    var b = mix(s.from.b, s.to.b, u), v = mix(s.from.v, s.to.v, u), f = mix(s.from.f, s.to.f, u), e = mix(s.from.e, s.to.e, u);
    drawImages(v);
    var blur = Math.abs(f);
    zoom.style.filter = 'brightness(' + (b * e).toFixed(3) + ')' + (blur > 0.04 ? ' blur(' + blur.toFixed(2) + 'px)' : '');
    var bn = clamp((b - 0.1) / 1.02), mn = v / last;
    drawColumn(bn, mn, clock);
    turn('i', bn); turn('m', mn); turn('f', 0.5 + f * 0.1);
    if (i !== shown) {
      shown = i;
      say.textContent = s.say;
      ['i', 'm', 'f'].forEach(function (k) { knobs[k].classList.toggle('on', s.k === k); coils[k].classList.toggle('on', s.k === k); });
      steps.forEach(function (el, n) { el.classList.toggle('on', n === s.step); el.classList.toggle('done', n < s.step); });
      stage.classList.toggle('hr', i === script.length - 1);
    }
    prog.style.width = (100 * clamp(t / total)).toFixed(1) + '%';
  }

  // ── Which animation is on ──
  var picked = false; // true once the visitor chooses; then nothing switches by itself
  function mode() { return wrap.getAttribute('data-mode'); }
  function setMode(m) {
    wrap.setAttribute('data-mode', m);
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === m)); });
    if (m === 'tem') { time = calm ? script[4].t0 + script[4].d - 0.01 : 0; shown = -1; apply(time); kick(); }
    wrap.dispatchEvent(new CustomEvent('kgs-mode'));
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { picked = true; setMode(b.getAttribute('data-mode')); }); });
  steps.forEach(function (el, n) {
    el.addEventListener('click', function () {
      picked = true;
      var own = script.filter(function (s) { return s.step === n; });
      time = calm ? own[own.length - 1].t0 + own[own.length - 1].d - 0.01 : own[0].t0;
      shown = -1; apply(time); kick();
    });
  });
  wrap.addEventListener('dft-cycle-end', function () { if (!picked) setMode('tem'); });

  // ── Clock: runs only while the card is on screen and showing the TEM ──
  var time = 0, raf = 0, before = 0, seen = true;
  function running() { return seen && !document.hidden && mode() === 'tem' && !calm; }
  function frame(now) {
    raf = 0;
    if (!running()) return;
    var dt = Math.min(0.05, before ? (now - before) / 1000 : 0.016);
    before = now; clock += dt;
    if (layers[1].complete && layers[2].complete) time += dt; // wait for the first pictures
    if (time >= total) {
      if (picked) { time = 0; shown = -1; } else { setMode('dft'); return; }
    }
    apply(time);
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && running()) { before = 0; raf = requestAnimationFrame(frame); } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; kick(); }).observe(wrap);
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('resize', function () { if (mode() === 'tem') apply(time); });

  loadImages();
  setMode('tem');
})();
