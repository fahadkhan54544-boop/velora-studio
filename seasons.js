/* Velora Seasons — winter snow / summer sun toggle. Services and prices stay exactly as the original site. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stored() { try { return localStorage.getItem('velora-season'); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem('velora-season', v); } catch (e) {} }
  var param = new URLSearchParams(location.search).get('season');
  var month = new Date().getMonth();
  var season = (param === 'winter' || param === 'summer') ? param
    : (stored() === 'winter' || stored() === 'summer') ? stored()
    : (month >= 5 && month <= 7) ? 'summer' : 'winter';

  var glow = document.createElement('div'); glow.id = 'season-glow'; glow.setAttribute('aria-hidden', 'true');
  var rays = document.createElement('div'); rays.id = 'season-rays'; rays.setAttribute('aria-hidden', 'true');
  var sun = document.createElement('div'); sun.id = 'season-sun'; sun.setAttribute('aria-hidden', 'true');
  var drift = document.createElement('div'); drift.id = 'season-drift'; drift.setAttribute('aria-hidden', 'true');
  var canvas = document.createElement('canvas'); canvas.id = 'season-snow'; canvas.setAttribute('aria-hidden', 'true');
  var badge = document.createElement('div'); badge.id = 'season-badge'; badge.setAttribute('aria-live', 'polite');
  var toggle = document.createElement('div'); toggle.id = 'season-toggle';
  toggle.setAttribute('role', 'group'); toggle.setAttribute('aria-label', 'Choose season');
  toggle.innerHTML = '<button type="button" data-set-season="winter" aria-pressed="false">\u2744 Winter</button>' +
                     '<button type="button" data-set-season="summer" aria-pressed="false">\u2600 Summer</button>';
  [glow, rays, sun, drift, canvas, badge, toggle].forEach(function (el) { document.body.appendChild(el); });

  /* Point canonical / social URL at this subdomain, leaving the original site untouched. */
  var canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = 'https://seasons.velorawebstores.com/';
  var og = document.querySelector('meta[property="og:url"]');
  if (og) og.setAttribute('content', 'https://seasons.velorawebstores.com/');

  /* --- Falling snowflakes with 3D depth (near flakes bigger, faster, brighter) --- */
  var ctx = canvas.getContext('2d');
  var flakes = [], raf = null, W = 0, H = 0;
  var glyphs = ['\u2744', '\u2745', '\u2746', '\u2022'];
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(170, Math.max(70, Math.round(W / 9)));
    flakes = [];
    for (var i = 0; i < count; i++) {
      var depth = Math.random();
      flakes.push({
        x: Math.random() * W, y: Math.random() * H, depth: depth,
        size: 8 + depth * 24, speed: .35 + depth * 1.25,
        sway: Math.random() * Math.PI * 2, swaySpeed: .004 + Math.random() * .01,
        spin: Math.random() * Math.PI * 2, spinSpeed: (Math.random() - .5) * .012,
        alpha: .35 + depth * .6, glyph: glyphs[Math.floor(Math.random() * glyphs.length)]
      });
    }
  }
  function drawSnow() {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    flakes.forEach(function (f) {
      f.y += f.speed; f.sway += f.swaySpeed; f.spin += f.spinSpeed;
      var x = f.x + Math.sin(f.sway) * (14 + f.depth * 26);
      if (f.y > H + 34) { f.y = -34; f.x = Math.random() * W; }
      ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.spin);
      ctx.font = f.size + 'px serif';
      ctx.fillStyle = 'rgba(255,255,255,' + f.alpha + ')';
      ctx.shadowColor = 'rgba(140,195,235,.85)'; ctx.shadowBlur = 6 + f.depth * 10;
      ctx.fillText(f.glyph, 0, 0); ctx.restore();
    });
    if (season === 'winter' && !document.hidden) raf = requestAnimationFrame(drawSnow);
    else raf = null;
  }
  function startSnow() {
    if (raf || reduced) { if (reduced) { resize(); drawSnowStatic(); } return; }
    raf = requestAnimationFrame(drawSnow);
  }
  function drawSnowStatic() { var keep = season; season = 'winter'; drawSnow(); season = keep; if (raf) { cancelAnimationFrame(raf); raf = null; } }
  function stopSnow() { if (raf) { cancelAnimationFrame(raf); raf = null; } ctx.clearRect(0, 0, W, H); }

  function setSeason(next, persist) {
    season = (next === 'summer') ? 'summer' : 'winter';
    root.setAttribute('data-season', season);
    badge.textContent = season === 'winter' ? '\u2744 Winter Edition' : '\u2600 Summer Edition';
    toggle.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-season') === season));
    });
    if (persist) save(season);
    if (season === 'winter') startSnow(); else stopSnow();
  }
  toggle.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-set-season]');
    if (btn) setSeason(btn.getAttribute('data-set-season'), true);
  });
  window.addEventListener('resize', function () { resize(); if (season === 'winter' && reduced) drawSnowStatic(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && season === 'winter') startSnow(); });
  resize();
  setSeason(season, false);
  window.VeloraSeasons = { setSeason: function (s) { setSeason(s, true); }, getSeason: function () { return season; } };
})();
