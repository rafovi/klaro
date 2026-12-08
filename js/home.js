/* KLARO — головна: «брудне скло» на першому екрані, картки послуг, таблиця цін. */
(function () {
  'use strict';
  var K = window.KLARO, I = K.icons, C = K.contacts;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none)').matches;

  /* ---------- Картки послуг ---------- */
  $('#svc-grid').innerHTML = K.services.map(function (s, i) {
    return '<a class="svc" href="' + s.url + '" data-bubbles>' +
      '<div class="svc-ph" data-bubbles-in><img src="' + s.img + '" alt="' + s.name + '" loading="lazy"></div>' +
      '<div class="svc-b"><h3>' + s.name + '</h3><p>' + s.text + '</p>' +
      '<div class="svc-f"><span class="price-chip shine">від&nbsp;<b>' + K.fmt(s.from) + '</b>&nbsp;' + s.unit + '</span>' +
      '<span class="arrow-c">' + I.arrow + '</span></div></div></a>';
  }).join('');
  /* блиск ціни при наведенні на картку */
  Array.prototype.forEach.call(document.querySelectorAll('.svc'), function (card) {
    var sh = $('.shine', card);
    card.addEventListener('mouseenter', function () { sh.classList.remove('go'); void sh.offsetWidth; sh.classList.add('go'); });
  });

  K.deal(document.querySelectorAll('#svc-grid .svc'));

  /* ---------- Таблиця цін з вкладками ---------- */
  var tabs = $('#p-tabs'), pill = $('.tab-pill', tabs), rows = $('#p-rows'), note = $('#p-note'), panel = $('#p-panel');
  var curTab = 0;
  K.prices.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tab'; b.role = 'tab'; b.id = 'tab-' + p.id;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0);
    b.setAttribute('tabindex', i === 0 ? '0' : '-1');
    b.textContent = p.name;
    b.addEventListener('click', function () { selectTab(i, true); });
    tabs.appendChild(b);
  });
  var tabBtns = Array.prototype.slice.call(tabs.querySelectorAll('.tab'));
  tabs.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    var n = (curTab + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length;
    selectTab(n, true); tabBtns[n].focus();
  });
  function movePill() {
    var b = tabBtns[curTab];
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
  }
  function fill(i) {
    var p = K.prices[i];
    rows.innerHTML = p.cols.map(function (c, k) {
      return '<div class="p-row"><span>' + c + '</span><span class="shine"><b><small>від</small>' + K.fmt(p.vals[k]) + ' грн</b></span></div>';
    }).join('');
    note.textContent = p.note || '';
    panel.setAttribute('aria-labelledby', 'tab-' + p.id);
    $('#p-order').setAttribute('data-order', p.id);
  }
  function shineRows() {
    Array.prototype.forEach.call(rows.querySelectorAll('.shine'), function (s, k) {
      setTimeout(function () { s.classList.add('go'); }, 120 + k * 90);
    });
  }
  function selectTab(i, anim) {
    if (i === curTab && anim) return;
    curTab = i;
    tabBtns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.setAttribute('tabindex', k === i ? '0' : '-1'); });
    movePill();
    if (!anim || reduce) { fill(i); return; }
    panel.classList.add('out');
    setTimeout(function () { fill(i); panel.classList.remove('out'); shineRows(); }, 230);
  }
  fill(0);
  /* ширина вкладок залежить від шрифту й ширини екрана — стежимо через ResizeObserver */
  if ('ResizeObserver' in window) new ResizeObserver(movePill).observe(tabs); else addEventListener('resize', movePill);
  if (document.fonts) document.fonts.ready.then(movePill);
  movePill();

  $('#extras').innerHTML = K.extras.map(function (e) { return '<li><span>' + e[0] + '</span><b>' + e[1] + ' грн</b></li>'; }).join('');

  /* ---------- Контакти ---------- */
  $('#c-list').innerHTML =
    '<li><span class="c-ic">' + I.phone + '</span><div><small>Телефон</small><a href="' + C.phoneHref + '">' + C.phone + '</a></div></li>' +
    '<li><span class="c-ic">' + I.tg + '</span><div><small>Месенджери</small><a href="' + C.telegram + '" target="_blank" rel="noopener">Telegram</a> · <a href="' + C.viber + '">Viber</a></div></li>' +
    '<li><span class="c-ic">' + I.clock + '</span><div><small>Графік</small><span>' + C.hours + '</span></div></li>' +
    '<li><span class="c-ic">' + I.pin + '</span><div><small>Офіс</small><span>' + C.address + '</span></div></li>';

  /* =========================================================
     5 кроків: робот-пилосос їде від кроку до кроку,
     картка кроку «встає», коли він під'їжджає.
     ========================================================= */
  (function () {
    var route = $('#route'); if (!route) return;
    var road = $('.road', route), line = $('.road-line', route), fillEl = $('.road-line i', route);
    var dots = Array.prototype.slice.call(route.querySelectorAll('.road-dot'));
    var robot = $('.robot', route), cards = Array.prototype.slice.call(route.querySelectorAll('.stp'));
    var mq = matchMedia('(max-width: 1000px)'), vert = false, stops = [], cur = -1, target = -1, busy = false;

    function layout() {
      vert = mq.matches;
      stops = cards.map(function (c) {
        return vert ? c.offsetTop + Math.min(40, c.offsetHeight / 2) : c.offsetLeft + c.offsetWidth / 2;
      });
      dots.forEach(function (d, i) {
        if (vert) { d.style.top = (stops[i] - 6) + 'px'; d.style.left = ''; }
        else { d.style.left = stops[i] + 'px'; d.style.top = ''; }
      });
      if (vert) { line.style.top = stops[0] + 'px'; line.style.height = (stops[4] - stops[0]) + 'px'; line.style.left = ''; line.style.right = ''; }
      else { line.style.left = stops[0] + 'px'; line.style.right = 'auto'; line.style.width = (stops[4] - stops[0]) + 'px'; line.style.top = ''; line.style.height = ''; }
      place(Math.max(cur, 0), true);
    }
    function robotT(i) {
      return vert ? 'translate(22px,' + (stops[i] - 22) + 'px) rotate(90deg)' : 'translateX(' + stops[i] + 'px)';
    }
    function fillT(i) {
      var k = (stops[i] - stops[0]) / (stops[4] - stops[0] || 1);
      return vert ? 'scaleY(' + k + ')' : 'scaleX(' + k + ')';
    }
    function place(i, instant, dur) {
      var t = instant ? 'none' : 'transform ' + dur + 'ms cubic-bezier(.45,.05,.35,1)';
      robot.style.transition = t; fillEl.style.transition = t;
      robot.style.transform = robotT(i); fillEl.style.transform = fillT(i);
    }
    function arrive(i) {
      dots[i].classList.add('on'); cards[i].classList.add('up');
      if (i === 4) setTimeout(function () { $('.stps', route).classList.add('done'); }, 1200);
      robot.classList.remove('drive');
    }
    /* їдемо до кроку target по черзі, з короткою зупинкою на кожному */
    function step() {
      if (busy || cur >= target) return;
      busy = true;
      var next = cur + 1;
      if (next === 0) { cur = 0; arrive(0); setTimeout(function () { busy = false; step(); }, 380); return; }
      var dur = 560; /* однаковий темп на ПК і телефоні */
      robot.classList.add('drive');
      place(next, false, dur);
      setTimeout(function () { cur = next; arrive(next); setTimeout(function () { busy = false; step(); }, 260); }, dur);
    }
    function goUpTo(i) { if (i > target) { target = i; step(); } }

    if (reduce || !('IntersectionObserver' in window)) {
      layout(); cards.forEach(function (c, i) { c.classList.add('up'); dots[i].classList.add('on'); }); cur = 4; place(4, true);
      return;
    }

    /* Робот їде за прокруткою: позицію веде сам браузер (scroll-driven animations), тому без запізнень.
       Вниз — їде вперед і картки встають, вгору — їде назад і картки лягають. */
    if (window.CSS && CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: cover 10px cover 20px')) {
      route.classList.add('scrub');
      var sec = route.closest('section'), wrap = route.closest('.wrap');
      var spacer = document.createElement('div'); spacer.className = 'kr-spacer'; spacer.setAttribute('aria-hidden', 'true');
      sec.appendChild(spacer);
      var scrubLayout = function () {
        layout();
        sec.classList.remove('kr-pin'); spacer.style.height = '0px';
        var vh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vh')) * 100 || innerHeight;
        var H = route.offsetHeight, a0, a1, at = [];
        if (vert) {
          /* телефон: робот тримається на ~62% висоти екрана, поки їде вниз уздовж карток */
          var Y = vh * .62;
          a0 = stops[0] + vh - Y; a1 = stops[4] + vh - Y;
          at = stops.map(function (s) { return s + vh - Y; });
          cards.forEach(function (c, i) { c.style.setProperty('--c0', (at[i] - vh * .3) + 'px'); c.style.setProperty('--c1', (at[i] + 20) + 'px'); });
        } else {
          /* ПК: блок «завмирає» на екрані (sticky), поки робот проїжджає всі 5 кроків, потім сторінка йде далі.
             Блок ставимо так, щоб маршрут з картками був видно повністю. */
          var headH = document.querySelector('.site-head').offsetHeight;
          var routeBottom = route.getBoundingClientRect().bottom - wrap.getBoundingClientRect().top;
          var pinTop = Math.round(Math.min(headH + 12, vh - 24 - routeBottom));
          var travel = Math.round(Math.max(900, vh * 1.15));
          sec.classList.add('kr-pin');
          sec.style.setProperty('--kr-top', pinTop + 'px');
          spacer.style.height = travel + 'px';
          /* від появи секції до моменту, коли блок прилип: секція зверху на vh, обгортка — на відступ секції */
          var stick = vh + wrap.offsetTop - pinTop;
          a0 = stick + travel * .06; a1 = stick + travel * .9;
          var st = (a1 - a0) / 4;
          at = stops.map(function (s, i) { return a0 + st * i; });
          cards.forEach(function (c, i) { c.style.setProperty('--c0', (at[i] - st * .7) + 'px'); c.style.setProperty('--c1', (at[i] + st * .15) + 'px'); });
        }
        dots.forEach(function (d, i) { d.style.setProperty('--c0', (at[i] - 30) + 'px'); d.style.setProperty('--c1', (at[i] + 10) + 'px'); });
        robot.style.transition = 'none'; robot.style.transform = '';
        fillEl.style.transition = 'none'; fillEl.style.transform = '';
        var s = route.style;
        s.setProperty('--a0', a0 + 'px'); s.setProperty('--a1', a1 + 'px');
        s.setProperty('--rx0', vert ? '22px' : stops[0] + 'px'); s.setProperty('--rx1', vert ? '22px' : stops[4] + 'px');
        s.setProperty('--ry0', vert ? (stops[0] - 22) + 'px' : '0px'); s.setProperty('--ry1', vert ? (stops[4] - 22) + 'px' : '0px');
        s.setProperty('--rr', vert ? '90deg' : '0deg');
      };
      scrubLayout();
      if ('ResizeObserver' in window) new ResizeObserver(scrubLayout).observe(route); else addEventListener('resize', scrubLayout);
      /* щітка крутиться, лише поки сторінку гортають і блок на екрані */
      var seen = false, spinT;
      new IntersectionObserver(function (en) { seen = en[0].isIntersecting; }).observe(route);
      addEventListener('scroll', function () {
        if (!seen) return;
        robot.classList.add('drive'); clearTimeout(spinT);
        spinT = setTimeout(function () { robot.classList.remove('drive'); }, 160);
      }, { passive: true });
      return;
    }

    layout();
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(route); else addEventListener('resize', layout);
    /* маршрут проїжджається повністю, щойно блок з'явився на екрані — однаково на ПК і телефоні */
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target === route) goUpTo(4);
      });
    }, { rootMargin: '0px 0px -28% 0px', threshold: 0.2 });
    io.observe(route);
  })();

  /* =========================================================
     Перший екран: мильні бульбашки лопаються хвилею — і відкривається
     чиста кімната, заголовок «полірується». Без дій від відвідувача.
     ========================================================= */
  var hero = $('#hero'), cv = $('.hero-bubbles', hero), ctx = cv.getContext && cv.getContext('2d');
  var h1 = $('h1', hero);
  K.polishPrep(h1);

  function showContent() {
    hero.classList.add('clean');
    K.polishRun(h1);
    sparkle();
  }
  if (!ctx || reduce) { cv.remove(); hero.classList.add('clean', 'on'); h1.classList.add('on'); return; }

  var W, H, dpr = Math.min(devicePixelRatio || 1, 1.5), bubbles = [], drops = [], sprite = document.createElement('canvas');
  var ox, oy, maxD, WAVE = 1150, POP = 230;

  /* одна бульбашка-заготовка: прозора, з райдужним обідком і відблиском */
  function makeSprite() {
    var s = 128; sprite.width = sprite.height = s;
    var b = sprite.getContext('2d'), c = s / 2, r = s / 2 - 3;
    var g = b.createRadialGradient(c, c, r * .55, c, c, r);
    g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(.8, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,.7)');
    b.fillStyle = g; b.beginPath(); b.arc(c, c, r, 0, 7); b.fill();
    var lg = b.createLinearGradient(0, 0, s, s);
    lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(.35, 'rgba(190,215,255,.75)'); lg.addColorStop(.65, 'rgba(255,214,236,.7)'); lg.addColorStop(1, 'rgba(255,236,170,.8)');
    b.strokeStyle = lg; b.lineWidth = 2.5; b.beginPath(); b.arc(c, c, r, 0, 7); b.stroke();
    b.strokeStyle = 'rgba(120,135,140,.35)'; b.lineWidth = 1.2; b.beginPath(); b.arc(c, c, r - 2, .3, 1.9); b.stroke();
    b.fillStyle = 'rgba(255,255,255,.95)';
    b.beginPath(); b.ellipse(c - r * .42, c - r * .42, r * .2, r * .11, -Math.PI / 4, 0, 7); b.fill();
    b.beginPath(); b.arc(c + r * .45, c + r * .4, r * .06, 0, 7); b.fill();
  }

  function setup() {
    var r = hero.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    /* великий екран — менше пікселів, щоб анімація йшла рівно */
    dpr = Math.min(devicePixelRatio || 1, W * H > 1400000 ? 1 : 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* хвиля розходиться від заголовка — він відкривається першим */
    var hr = h1.getBoundingClientRect();
    ox = hr.left - r.left + Math.min(hr.width, W) * .35; oy = hr.top - r.top + hr.height * .5;
    maxD = Math.max(Math.hypot(ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, oy), Math.hypot(W - ox, H - oy));
    var rm = Math.max(16, Math.min(54, W / 30)), cell = rm * 1.45;
    bubbles = [];
    for (var y = -rm * .3; y < H + rm; y += cell * .86) {
      for (var x = -rm * .3; x < W + rm; x += cell) {
        addBubble(x + (Math.random() - .5) * cell * .7, y + (Math.random() - .5) * cell * .6, rm * (.55 + Math.random() * .7));
        if (Math.random() < .4) addBubble(x + Math.random() * cell, y + Math.random() * cell, rm * (.18 + Math.random() * .25));
      }
    }
    bubbles.sort(function (a, b) { return b.r - a.r; });
  }
  function addBubble(x, y, r) {
    var d = Math.hypot(x - ox, y - oy) / maxD;
    bubbles.push({ x: x, y: y, r: r, t: d * WAVE + Math.random() * 140, popped: false });
  }

  function frame(t) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    /* молочна піна під бульбашками: у ній «пробивається» дірка за хвилею */
    var R = Math.max(0, t / WAVE) * maxD;
    ctx.fillStyle = '#E7ECED'; ctx.fillRect(0, 0, W, H);
    if (R > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      var g = ctx.createRadialGradient(ox, oy, Math.max(0, R - 140), ox, oy, R + 10);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    var alive = 0;
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i], k = (t - b.t) / POP;
      if (k >= 1) {
        if (!b.popped) { b.popped = true; spawnDrops(b); }
        continue;
      }
      alive++;
      if (k <= 0) { ctx.globalAlpha = 1; ctx.drawImage(sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); }
      else {
        /* лопається: розширюється й тане */
        var rr = b.r * (1 + k * .45);
        ctx.globalAlpha = 1 - k;
        ctx.drawImage(sprite, b.x - rr, b.y - rr, rr * 2, rr * 2);
      }
    }
    ctx.globalAlpha = 1;
    /* бризки */
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (var j = drops.length - 1; j >= 0; j--) {
      var d = drops[j], a = (t - d.t0) / 480;
      if (a >= 1) { drops.splice(j, 1); continue; }
      var px = d.x + d.vx * a * 60, py = d.y + d.vy * a * 60 + 30 * a * a;
      ctx.globalAlpha = 1 - a;
      ctx.beginPath(); ctx.arc(px, py, d.s * (1 - a * .5), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return alive + drops.length;
  }
  function spawnDrops(b) {
    if (b.r < 12 || drops.length > 500) return;
    var n = 3 + (Math.random() * 3 | 0);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = .5 + Math.random() * .9;
      drops.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 1 + Math.random() * 1.8, t0: b.t + POP });
    }
  }

  var started = false, shown = false;
  function start() {
    if (started) return; started = true;
    setup();
    var t0 = performance.now();
    function loop(now) {
      var t = now - t0;
      var left = frame(t);
      if (!shown && t > WAVE * .5) { shown = true; showContent(); }
      if (left > 0 || t < WAVE + POP) requestAnimationFrame(loop);
      else cv.remove();
    }
    requestAnimationFrame(loop);
  }
  makeSprite(); setup(); frame(-1);
  cv.style.background = 'transparent';

  /* старт: після заставки, або коли фото готове (не довше 1,2 с) */
  function ready(cb) {
    var img = $('.hero-img', hero), done = false, go = function () { if (!done) { done = true; cb(); } };
    if (img.decode) img.decode().then(go, go); else if (img.complete) go(); else img.addEventListener('load', go);
    setTimeout(go, 1200);
  }
  if (K.introDone) ready(function () { setTimeout(start, 150); });
  else document.addEventListener('klaro:intro', function () { ready(function () { setTimeout(start, 120); }); }, { once: true });
  /* якщо сторінку відкрили не з початку — одразу показуємо */
  if (scrollY > innerHeight * .5) { cv.remove(); started = true; hero.classList.add('clean'); h1.classList.add('on'); }

  /* Іскри біля заголовка */
  function sparkle() {
    if (!Element.prototype.animate) return;
    var r1 = h1.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    var pts = [[r1.left + r1.width * .9, r1.top + 8], [r1.left + r1.width * .5, r1.bottom - 6], [r1.left - 8, r1.top + r1.height * .45]];
    pts.forEach(function (p, i) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('class', 'spark-pop');
      s.innerHTML = '<path d="M10 0c.9 6.4 3.6 9.1 10 10-6.4.9-9.1 3.6-10 10-.9-6.4-3.6-9.1-10-10C6.4 9.1 9.1 6.4 10 0z"/>';
      s.style.left = (p[0] - hr.left - 17) + 'px'; s.style.top = (p[1] - hr.top - 17) + 'px';
      hero.appendChild(s);
      s.animate([
        { transform: 'scale(0) rotate(0deg)', opacity: 1 },
        { transform: 'scale(1.1) rotate(90deg)', opacity: 1, offset: .5 },
        { transform: 'scale(0) rotate(180deg)', opacity: 0 }
      ], { duration: 900, delay: 1100 + i * 170, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }).onfinish = function () { s.remove(); };
    });
  }
})();
