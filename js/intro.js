/* KLARO — заставка: жовтий скребок змиває мильну плівку й відкриває логотип.
   Показується один раз за візит, є кнопка «Пропустити». Підключати одразу після <body>. */
(function () {
  'use strict';
  var K = window.KLARO;
  var d = document, root = d.documentElement;
  function done() { K.introDone = true; d.dispatchEvent(new Event('klaro:intro')); }

  var seen = false;
  try { seen = sessionStorage.getItem('klaro-intro') === '1'; } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) { done(); return; }
  try { sessionStorage.setItem('klaro-intro', '1'); } catch (e) {}

  var W = innerWidth, H = innerHeight > 200 ? innerHeight : (screen.height || 800);

  var intro = d.createElement('div');
  intro.className = 'intro';
  intro.setAttribute('aria-hidden', 'true');
  intro.innerHTML =
    '<div class="intro-logo"><span class="logo">' + K.logoHTML + '</span><p class="intro-tag">клінінг у Києві</p></div>' +
    '<div class="intro-film"><div class="intro-film-in"><canvas></canvas></div></div>' +
    '<div class="intro-sq">' +
      '<svg viewBox="0 0 150 1000" preserveAspectRatio="xMaxYMid meet">' +
        /* ручка */
        '<rect x="0" y="476" width="104" height="48" rx="24" fill="#2B2D31"/>' +
        '<rect x="14" y="487" width="56" height="26" rx="13" fill="#3A3D43"/>' +
        /* тримач леза */
        '<rect x="96" y="26" width="38" height="948" rx="12" fill="#FFC93C"/>' +
        '<rect x="104" y="40" width="6" height="920" rx="3" fill="#F2B414"/>' +
        /* гумка */
        '<rect x="132" y="34" width="14" height="932" rx="5" fill="#2B2D31"/>' +
      '</svg></div>' +
    '<button class="intro-skip" type="button" tabindex="0">Пропустити</button>';
  intro.removeAttribute('aria-hidden');
  d.body.prepend(intro);
  root.classList.add('intro-lock');

  /* Мильна плівка: сріблястий фон, піна, бульбашки */
  var cv = intro.querySelector('canvas'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  var c = cv.getContext('2d');
  c.scale(dpr, dpr);
  c.fillStyle = '#E3E9EA'; c.fillRect(0, 0, W, H);
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  /* густі плями піни */
  for (var i = 0; i < Math.max(18, W * H / 26000); i++) {
    var x = rnd(0, W), y = rnd(0, H), r = rnd(40, 150);
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  /* бульбашки */
  var nb = Math.max(140, W * H / 2600);
  for (i = 0; i < nb; i++) {
    x = rnd(0, W); y = rnd(0, H); r = Math.random() < .85 ? rnd(2, 9) : rnd(10, 26);
    c.fillStyle = 'rgba(255,255,255,.32)';
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(150,165,170,.35)';
    c.beginPath(); c.arc(x, y, r, .2, 1.6); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath(); c.arc(x - r * .38, y - r * .38, Math.max(.8, r * .18), 0, 7); c.fill();
  }

  var film = intro.querySelector('.intro-film'), filmIn = intro.querySelector('.intro-film-in');
  var sq = intro.querySelector('.intro-sq'), spark = intro.querySelector('.logo-spark');
  var sqW = sq.getBoundingClientRect().width || H * .15;
  /* край плівки і гумка скребка рухаються разом: x від 0 до W + ширина скребка */
  var end = W + sqW + 20, anims = [], finished = false;
  var wipe = { duration: 1100, delay: 180, easing: 'cubic-bezier(.55,.06,.32,1)', fill: 'both' };

  anims.push(film.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(' + end + 'px)' }], wipe));
  anims.push(filmIn.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(' + (-end) + 'px)' }], wipe));
  anims.push(sq.animate([{ transform: 'translateX(' + (-sqW) + 'px)' }, { transform: 'translateX(' + (end - sqW) + 'px)' }], wipe));
  anims.push(spark.animate([
    { transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(1.9) rotate(90deg)', offset: .45 }, { transform: 'scale(1) rotate(180deg)' }
  ], { duration: 620, delay: 1180, easing: 'cubic-bezier(.3,.7,.3,1)' }));

  function leave(fast) {
    if (finished) return; finished = true;
    root.classList.remove('intro-lock');
    done();
    var a = fast
      ? intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'both' })
      : intro.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 640, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'both' });
    a.onfinish = function () { intro.remove(); };
  }
  var tm = setTimeout(function () { leave(false); }, 1700);
  intro.querySelector('.intro-skip').addEventListener('click', function () {
    clearTimeout(tm); anims.forEach(function (a) { a.pause(); }); leave(true);
  });
})();
