/*! Dashboard DLS runtime v2.1.0 (19 December 2026). MIT licence, see LICENSE.
 *
 * Load it once, at the end of <body>, after tokens.css and components.css:
 *   <script src="dls.js"><\/script>   (written with a backslash here so this file can be pasted inline)
 * In a single-file page or artifact, paste this whole file into a <script> at the end of <body>.
 *
 * CSS alone does not play the DLS animations. This script does, on every element with class "dls":
 *   1. Motion: adds the "motion" class when the device allows motion. Every animation needs it.
 *   2. Icon taps: a button with data-ic plays its <svg class="i"> once per tap.
 *   3. Sliding thumb: the glass thumb under .tabs, .seg and .tabbar slides to the chosen item.
 *   4. Entrances: charts and progress bars play once when their card scrolls into view.
 *      A .replay button plays everything again, even on a device set to reduce motion.
 *   5. Colour wash: data-wash="<dashboard name>" gives the dashboard its own background.
 *   6. Masked money: [data-money] values stay hidden until a [data-money-toggle] button is pressed,
 *      then hide again after 60 seconds or when the tab loses focus.
 *   7. Charts: DLS.lineChart() and DLS.barChart() draw charts that follow the rules.
 * It watches the page, so roots, cards and buttons added later (React, Vue, Svelte) work too.
 *
 * In the browser console, DLS.audit() lists anything on the page that breaks the DLS rules it can check.
 */
(function () {
  'use strict';
  if (window.DLS && window.DLS.version) return; // already loaded, for example from starter.html

  var VERSION = '2.1.0';
  var IC = ['wiggle', 'spin', 'tick', 'pop', 'nudge-right', 'nudge-left', 'nudge-down', 'nudge-up', 'bounce'];
  var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var state = new WeakMap(); // root -> { armed, io, alive, cards:Set }

  /* ---------- 5. Colour wash ---------- */
  function hash(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  function rng(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // The same name always gives the same wash. Values stay inside the approved ranges (AGENTS.md, section 8).
  function washFor(seed) {
    var r = rng(hash(String(seed).trim().toLowerCase()));
    var pick = function (a, b) { return Math.round(a + (b - a) * r()); };
    var hues = [1, 2, 3, 4, 5];
    for (var i = 4; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = hues[i]; hues[i] = hues[j]; hues[j] = t; }
    var leftFirst = r() < 0.5;
    var bands = [[4, 14], [28, 40], [52, 64], [78, 90]];
    var out = {};
    for (var k = 0; k < 4; k++) {
      var n = k + 1, hue = hues[k], left = (k % 2 === 0) ? leftFirst : !leftFirst;
      var bright = hue === 2 || hue === 4; // lime and tangerine look brighter, so they stay softer
      out['--wash-' + n + '-c'] = 'var(--hl-' + hue + ')';
      out['--wash-' + n + '-x'] = (left ? pick(2, 12) : pick(88, 98)) + '%';
      out['--wash-' + n + '-y'] = pick(bands[k][0], bands[k][1]) + '%';
      out['--wash-' + n + '-w'] = pick(42, 52) + '%';
      out['--wash-' + n + '-h'] = pick(15, 21) + '%';
      out['--wash-' + n + '-s'] = (bright ? pick(12, 16) : pick(16, 22)) + '%';
    }
    return out;
  }
  function washCSS(seed, selector) {
    var v = washFor(seed), lines = [];
    for (var key in v) lines.push('  ' + key + ': ' + v[key] + ';');
    return (selector || '.panel.dls.ambient') + ' {\n' + lines.join('\n') + '\n}';
  }
  function applyWash(root) {
    var seed = root.getAttribute('data-wash');
    if (!seed || root.__dlsWash === seed) return;
    var v = washFor(seed);
    for (var key in v) root.style.setProperty(key, v[key]);
    root.__dlsWash = seed;
  }

  /* ---------- 3. Sliding thumb ---------- */
  var GROUPS = [['.seg', 'aria-pressed', 'true', 'false'], ['.tabs', 'aria-selected', 'true', 'false'], ['.tabbar', 'aria-current', 'page', null]];
  function wireGroups(root) {
    GROUPS.forEach(function (g) {
      root.querySelectorAll(g[0]).forEach(function (el) {
        if (el.__dlsGroup || el.querySelector(':scope > .thumb')) return; // wired already
        el.__dlsGroup = true;
        var btns = Array.prototype.slice.call(el.querySelectorAll('button, a'));
        if (!btns.length) return;
        var th = document.createElement('span');
        th.className = 'thumb'; th.setAttribute('aria-hidden', 'true');
        el.insertBefore(th, el.firstChild);
        el.style.setProperty('--n', btns.length);
        var set = function (i) {
          btns.forEach(function (b, k) {
            if (k === i) b.setAttribute(g[1], g[2]);
            else if (g[3]) b.setAttribute(g[1], g[3]);
            else b.removeAttribute(g[1]);
          });
          el.style.setProperty('--i', i);
        };
        var cur = btns.findIndex(function (b) { return b.getAttribute(g[1]) === g[2]; });
        set(Math.max(0, cur));
        btns.forEach(function (b, i) { b.addEventListener('click', function () { set(i); }); });
      });
    });
  }

  /* ---------- 1 and 4. Motion and entrances ---------- */
  function st(root) {
    var s = state.get(root);
    if (!s) { s = { armed: false, io: null, alive: false, cards: new Set() }; state.set(root, s); }
    return s;
  }
  function animCards(root) {
    return Array.prototype.slice.call(root.querySelectorAll('.card')).filter(function (c) {
      return c.querySelector('svg[role=img], .fil') || c.hasAttribute('data-demo');
    });
  }
  function play(card) {
    var svg = card.querySelector('svg[role=img]');
    if (svg) {
      svg.classList.remove('enter'); void svg.getBoundingClientRect(); svg.classList.add('enter');
      clearTimeout(svg.__dlsT); svg.__dlsT = setTimeout(function () { svg.classList.remove('enter'); }, 1500);
    }
    card.classList.add('in');
  }
  function observe(root, s, cards) {
    cards.forEach(function (c) {
      if (s.cards.has(c)) return;
      s.cards.add(c);
      if (s.io) s.io.observe(c); else requestAnimationFrame(function () { play(c); });
    });
  }
  function arm(root) {
    var s = st(root);
    s.armed = true;
    root.classList.add('motion');
    s.cards.forEach(function (c) { c.classList.remove('in'); });
    s.cards = new Set();
    if (s.io) s.io.disconnect();
    s.io = null; s.alive = false;
    if ('IntersectionObserver' in window) {
      s.io = new IntersectionObserver(function (es) {
        s.alive = true;
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          s.io.unobserve(e.target);
          requestAnimationFrame(function () { play(e.target); });
        });
      }, { threshold: 0.25 });
      // Safety: if the viewer never reports visibility, show everything rather than leave charts hidden.
      setTimeout(function () { if (!s.alive) { s.io.disconnect(); s.io = null; s.cards.forEach(play); } }, 1500);
    }
    observe(root, s, animCards(root));
  }
  function syncNote(root) {
    root.querySelectorAll('.mnote').forEach(function (n) { n.hidden = !rm.matches; });
  }

  /* ---------- 6. Masked money ---------- */
  var DOTS = '\u2022\u2022\u2022\u2022\u2022\u2022';
  var shown = false, moneyTimer = 0;
  function paint(el) {
    if (!el.hasAttribute('data-value')) el.setAttribute('data-value', el.textContent.trim());
    var want = shown ? el.getAttribute('data-value') : DOTS;
    if (el.textContent !== want) el.textContent = want;
    el.setAttribute('aria-label', shown ? el.getAttribute('data-value') : 'Hidden amount');
  }
  function maskAll() {
    document.querySelectorAll('.dls [data-money]').forEach(paint);
    document.querySelectorAll('.dls [data-money-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(shown));
      var label = b.querySelector('[data-money-label]') || (b.querySelector('svg') ? null : b);
      if (label) label.textContent = shown ? 'Hide' : 'Show';
    });
  }
  function reveal(on) {
    clearTimeout(moneyTimer);
    shown = !!on;
    maskAll();
    if (shown) moneyTimer = setTimeout(function () { reveal(false); }, 60000);
  }

  /* ---------- Root set-up ---------- */
  function setup(root) {
    if (!root.__dlsRoot) {
      root.__dlsRoot = true;
      var s = st(root);
      // A framework re-render can rewrite the class list. Put "motion" back if it was armed.
      new MutationObserver(function () {
        if (s.armed && !root.classList.contains('motion')) root.classList.add('motion');
        if (root.getAttribute('data-wash') !== root.__dlsWash) { root.__dlsWash = null; applyWash(root); }
      }).observe(root, { attributes: true, attributeFilter: ['class', 'data-wash', 'style'] });
      syncNote(root);
      if (!rm.matches) arm(root);
    } else {
      var s2 = st(root);
      if (s2.armed) observe(root, s2, animCards(root));
    }
    applyWash(root);
    wireGroups(root);
    root.querySelectorAll('[data-money]').forEach(paint);
  }
  function outer(r) {
    var p = r.parentElement && r.parentElement.closest('.dls');
    while (p) { r = p; p = r.parentElement && r.parentElement.closest('.dls'); }
    return r;
  }
  // Only the outermost .dls element is a root.
  function scan(node) {
    node = node || document.documentElement;
    if (node.nodeType !== 1) return;
    var seen = new Set();
    var inside = node.closest ? node.closest('.dls') : null;
    if (inside) seen.add(outer(inside));
    node.querySelectorAll('.dls').forEach(function (r) { seen.add(outer(r)); });
    seen.forEach(setup);
  }

  /* ---------- 2. Icon taps ---------- */
  function playIcon(b) {
    var svg = b.querySelector('svg.i');
    if (!svg) return;
    var a = 'ic-' + b.getAttribute('data-ic');
    svg.classList.remove(a); void svg.getBoundingClientRect(); svg.classList.add(a);
    clearTimeout(svg.__dlsIc); svg.__dlsIc = setTimeout(function () { svg.classList.remove(a); }, 700);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var mt = t.closest('.dls [data-money-toggle]');
    if (mt) { reveal(mt.getAttribute('aria-pressed') !== 'true'); }
    var rp = t.closest('.dls .replay');
    if (rp) {
      var root = outer(rp.closest('.dls')), first = animCards(root)[0];
      if (first) { // bring the first animated card into view first, so the replay is seen
        var r = first.getBoundingClientRect();
        var vis = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
        if (vis < Math.min(r.height, innerHeight) * 0.6) {
          first.scrollIntoView({ behavior: rm.matches ? 'auto' : 'smooth', block: 'center' });
          setTimeout(function () { arm(root); }, 450);
        } else arm(root);
      } else arm(root);
    }
    var b = t.closest('.dls [data-ic]');
    if (!b) return;
    if (b.hasAttribute('aria-pressed')) { // a toggle: animate only when it turns on
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      if (!on) return;
    }
    playIcon(b);
  });

  // Press feedback that works the same on touch screens: .pressed while a finger or pointer is down.
  (function () {
    var cur = null;
    var up = function () { if (cur) { cur.classList.remove('pressed'); cur = null; } };
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.dls button');
      if (!b) return; up(); cur = b; b.classList.add('pressed');
    }, { passive: true });
    ['pointerup', 'pointercancel', 'dragstart', 'scroll'].forEach(function (t) {
      document.addEventListener(t, function () { setTimeout(up, t === 'pointerup' ? 90 : 0); }, { passive: true, capture: true });
    });
  })();
  document.addEventListener('touchstart', function () {}, { passive: true });
  window.addEventListener('blur', function () { reveal(false); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) reveal(false); });
  if (rm.addEventListener) rm.addEventListener('change', function () { document.querySelectorAll('.dls').forEach(syncNote); });

  /* ---------- 7. Charts ---------- */
  // Line and bar charts drawn the DLS way: greys first, one highlighted series or bar, one y axis.
  // Put <div class="chart"><svg role="img" aria-label="..."></svg></div> inside a .card, then call
  // DLS.lineChart(chartDiv, {...}) or DLS.barChart(chartDiv, {...}). Both redraw when the card resizes.
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function niceMax(v) {
    if (!(v > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    var steps = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (m <= steps[i]) return steps[i] * p;
    return 10 * p;
  }
  function fmt(v) { return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en') : String(Math.round(v * 10) / 10); }
  function prepSvg(el, label) {
    var svg = el.tagName && el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg');
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.appendChild(svg); }
    svg.setAttribute('role', 'img');
    if (!svg.getAttribute('aria-label') && label) svg.setAttribute('aria-label', label);
    return svg;
  }
  function grid(h, W, H, L, R, T, B, max, unit) {
    var y = function (v) { return T + (H - T - B) * (1 - v / max); };
    for (var k = 0; k <= 4; k++) {
      var v = max * k / 4;
      h.push('<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--chart-grid)"' + (k ? ' stroke-dasharray="3 3"' : '') + '/>' +
        '<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + esc(fmt(v) + (unit || '')) + '</text>');
    }
    return y;
  }
  function lineChart(el, o) {
    var svg = prepSvg(el, o.label || 'Line chart');
    var series = o.series || [], labels = o.labels || [];
    var lead = o.lead == null ? 0 : o.lead, pinned = lead;
    var all = []; series.forEach(function (s) { all = all.concat(s.values); });
    var max = o.max || niceMax(Math.max.apply(null, all) * 1.05);
    svg.classList.add('dim');
    function draw() {
      var W = svg.clientWidth, H = svg.clientHeight || 180, L = 34, R = 8, T = 14, B = 22;
      if (W < L + R + 60) return;
      var h = [], y = grid(h, W, H, L, R, T, B, max, o.unit);
      var n = Math.max(1, (series[0] ? series[0].values.length : 1) - 1);
      var x = function (i) { return L + (W - L - R) * i / n; };
      var every = W < 420 ? 3 : 2;
      labels.forEach(function (lab, i) {
        if ((i % every === 0 && (n - i) * (W - L - R) / n >= 56) || i === n)
          h.push('<text x="' + x(i) + '" y="' + (H - 5) + '" text-anchor="' + (i === 0 ? 'start' : i === n ? 'end' : 'middle') + '">' + esc(lab) + '</text>');
      });
      var order = series.map(function (_, k) { return k; }).filter(function (k) { return k !== lead; }).concat([lead]);
      var d = function (k) { return series[k].values.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(''); };
      order.forEach(function (k) {
        if (!series[k]) return;
        h.push('<path class="s' + (k === lead ? ' on' : '') + '" data-k="' + k + '" pathLength="1" d="' + d(k) + '" fill="none" stroke="var(--hl-' + (k + 1) + ')" style="--g:var(--glow-' + (k + 1) + ')" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><title>' + esc(series[k].name) + '</title></path>');
      });
      order.forEach(function (k) {
        if (!series[k]) return;
        h.push('<path class="hit" data-k="' + k + '" d="' + d(k) + '" fill="none" stroke="transparent" stroke-width="12" style="cursor:pointer"><title>' + esc(series[k].name) + '</title></path>');
      });
      svg.innerHTML = h.join('');
    }
    function focus(k) {
      if (k === lead) return;
      lead = k;
      var ps = svg.querySelectorAll('path.s');
      if (!ps.length) { draw(); return; }
      ps.forEach(function (q) { q.classList.toggle('on', +q.getAttribute('data-k') === k); });
      clearTimeout(svg.__dlsReo);
      svg.__dlsReo = setTimeout(function () { var on = svg.querySelector('path.s.on'); if (on) svg.insertBefore(on, svg.querySelector('path.hit')); }, 260);
    }
    // Legend: a row of pills after the chart. Picking a name brings that series forward.
    var lg = el.parentElement && el.parentElement.querySelector(':scope > .legend');
    if (o.legend !== false && series.length > 1) {
      if (!lg) { lg = document.createElement('div'); lg.className = 'legend'; el.insertAdjacentElement('afterend', lg); }
      lg.setAttribute('role', 'group'); lg.setAttribute('aria-label', 'Pick a series to highlight');
      lg.innerHTML = series.map(function (s, i) {
        return '<button type="button" data-k="' + i + '" aria-pressed="' + (i === lead) + '"><i class="sw" style="background:var(--hl-' + (i + 1) + ');--g:var(--glow-' + (i + 1) + ')"></i>' + esc(s.name) + '</button>';
      }).join('');
      var lb = Array.prototype.slice.call(lg.querySelectorAll('button'));
      lb.forEach(function (b, k) {
        b.addEventListener('click', function () { pinned = k; lb.forEach(function (x, j) { x.setAttribute('aria-pressed', String(j === k)); }); focus(k); });
        b.addEventListener('pointerenter', function () { focus(k); });
        b.addEventListener('pointerleave', function () { focus(pinned); });
      });
      svg.addEventListener('pointerover', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (k != null) focus(+k); });
      svg.addEventListener('pointerleave', function () { focus(pinned); });
    }
    if (window.ResizeObserver) new ResizeObserver(draw).observe(el); else draw();
    draw();
    return { redraw: draw, focus: focus };
  }
  function barChart(el, o) {
    var svg = prepSvg(el, o.label || 'Bar chart');
    var vals = o.values || [], labels = o.labels || [];
    var hi = o.highlight == null ? vals.length - 1 : o.highlight;
    var max = o.max || niceMax(Math.max.apply(null, vals) * 1.1);
    var uid = 'dlsb' + Math.random().toString(36).slice(2, 8);
    function draw() {
      var W = svg.clientWidth, H = svg.clientHeight || 180, L = 34, R = 4, T = 14, B = 22;
      if (W < L + R + 60) return;
      var h = [], y = grid(h, W, H, L, R, T, B, max, o.unit), n = vals.length, bw = (W - L - R) / n;
      h.push('<defs><linearGradient id="' + uid + 't" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--hl-1)" stop-opacity="1"/><stop offset="1" stop-color="var(--hl-1)" stop-opacity=".84"/></linearGradient>' +
        '<linearGradient id="' + uid + 's" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".38" stop-color="#fff" stop-opacity=".1"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>');
      vals.forEach(function (v, i) {
        var x0 = L + i * bw + 1, w = bw - 2, top = y(v), on = i === hi, r = Math.min(4, w / 2);
        var bd = 'M' + x0 + ' ' + y(0) + 'V' + (top + r) + 'Q' + x0 + ' ' + top + ' ' + (x0 + r) + ' ' + top + 'H' + (x0 + w - r) + 'Q' + (x0 + w) + ' ' + top + ' ' + (x0 + w) + ' ' + (top + r) + 'V' + y(0) + 'Z';
        var tip = esc((labels[i] || '') + ': ' + fmt(v) + (o.unit || ''));
        h.push('<path class="bar' + (on ? ' hlbar' : '') + '" style="--i:' + i + (on ? ';--g:var(--glow-1)' : '') + '" d="' + bd + '" fill="' + (on ? 'url(#' + uid + 't)' : 'var(--chart-mono-4)') + '"' + (on ? ' stroke="rgb(255 255 255 / 55%)" stroke-width="1" vector-effect="non-scaling-stroke"' : '') + '><title>' + tip + '</title></path>');
        if (on) {
          h.push('<path class="bar hlbar hlsheen" aria-hidden="true" style="--i:' + i + '" d="' + bd + '" fill="url(#' + uid + 's)" pointer-events="none"/>');
          h.push('<text class="lbl" x="' + (x0 + w) + '" y="' + (top - 5) + '" text-anchor="end">' + esc(fmt(v) + (o.unit || '')) + '</text>');
        }
        if (W >= 420 || (n - 1 - i) % 2 === 0) h.push('<text x="' + (x0 + w / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + esc(labels[i] || '') + '</text>');
      });
      svg.innerHTML = h.join('');
    }
    if (window.ResizeObserver) new ResizeObserver(draw).observe(el); else draw();
    draw();
    return { redraw: draw };
  }

  /* ---------- Audit ---------- */
  // Lists what this page breaks among the rules a script can check. Run DLS.audit() in the console.
  function audit(scope) {
    var out = [];
    var roots = scope ? [scope] : Array.prototype.slice.call(document.querySelectorAll('.dls')).filter(function (r) { return !(r.parentElement && r.parentElement.closest('.dls')); });
    if (!roots.length) out.push('No element has class "dls". Put class="panel dls ambient" on the dashboard root.');
    roots.forEach(function (root) {
      var name = root.getAttribute('data-wash');
      if (!root.classList.contains('panel') || !root.classList.contains('ambient')) out.push('The root needs class="panel dls ambient".');
      if (!name) out.push('The root has no data-wash. Set data-wash to the dashboard name so it gets its own background.');
      if (!rm.matches && !root.classList.contains('motion')) out.push('The root has no "motion" class, so nothing animates. Is dls.js loaded after the page?');
      root.querySelectorAll('button, a[role=button]').forEach(function (b) {
        var label = (b.getAttribute('aria-label') || b.textContent || '').trim() || '(no label)';
        var svg = b.querySelector('svg');
        if (b.classList.contains('replay') || b.closest('.legend')) return;
        if (svg && !b.hasAttribute('data-ic')) out.push('Button "' + label + '" has an icon but no data-ic, so its icon does not move on tap.');
        if (b.hasAttribute('data-ic')) {
          var ic = b.getAttribute('data-ic');
          if (IC.indexOf(ic) < 0) out.push('Button "' + label + '" has data-ic="' + ic + '", which is not one of: ' + IC.join(', ') + '.');
          if (!b.querySelector('svg.i')) out.push('Button "' + label + '" has data-ic but its icon is not an inline <svg class="i">. Icon fonts and <img> icons cannot animate.');
          if (ic === 'tick' && !b.querySelector('svg.i .tk[pathLength]')) out.push('Button "' + label + '" uses data-ic="tick" but its tick path needs class="tk" and pathLength="1".');
        }
      });
      root.querySelectorAll('svg[role=img]').forEach(function (s) {
        if (!s.getAttribute('aria-label')) out.push('A chart <svg role="img"> has no aria-label.');
        if (!s.closest('.card')) out.push('A chart sits outside a .card, so its entrance never plays.');
      });
      if (root.querySelector('[data-money]') && !root.querySelector('[data-money-toggle]')) out.push('Money is masked but there is no [data-money-toggle] Show button.');
    });
    return out.length ? out : ['No problems found by the script. Still go through the checklist in AGENTS.md.'];
  }

  window.DLS = {
    version: VERSION,
    init: scan,
    replay: function (root) { (root ? [root] : document.querySelectorAll('.dls')).forEach(arm); },
    washFor: washFor,
    washCSS: washCSS,
    playIcon: playIcon,
    reveal: reveal,
    lineChart: lineChart,
    barChart: barChart,
    audit: audit
  };

  function start() {
    scan();
    // Batch changes once per frame: charts that redraw often should not cost much.
    var queue = new Set(), raf = 0;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) queue.add(n); }); });
      if (queue.size && !raf) raf = requestAnimationFrame(function () {
        raf = 0; var q = queue; queue = new Set();
        q.forEach(function (n) { if (n.isConnected) scan(n); });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
