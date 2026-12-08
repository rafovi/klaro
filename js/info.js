/* KLARO — сторінки «Про нас», «Знижки», «Контакти», 404.
   Анімації: запотіле фото, «вода» в картках цифр, табличка «Мокра підлога» на історії,
   фото команди розгортаються як рушник, печатки на талонах, наліпки-контакти, карта, відро на 404. */
(function () {
  'use strict';
  var K = window.KLARO, I = K.icons, C = K.contacts;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !reduce && !!Element.prototype.animate && 'IntersectionObserver' in window;
  I.car = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M3 12h18"/><circle cx="8" cy="17" r="1.8"/><circle cx="16" cy="17" r="1.8"/></svg>';

  /* іконки за data-ic */
  $$('[data-ic]').forEach(function (el) { el.innerHTML = I[el.dataset.ic] || ''; });

  /* заголовок першого екрана «полірується» одразу */
  var h1 = $('.page-h1');
  if (h1) { K.polishPrep(h1); if (reduce) h1.classList.add('on'); else setTimeout(function () { K.polishRun(h1); }, 120); }

  /* список контактів у блоці заявки */
  var cl = $('#c-list');
  if (cl) cl.innerHTML =
    '<li><span class="c-ic">' + I.phone + '</span><div><small>Телефон</small><a href="' + C.phoneHref + '">' + C.phone + '</a></div></li>' +
    '<li><span class="c-ic">' + I.tg + '</span><div><small>Telegram</small><a href="' + C.telegram + '" target="_blank" rel="noopener">@klaro_kyiv</a></div></li>' +
    '<li><span class="c-ic">' + I.pin + '</span><div><small>Офіс</small><span>' + C.address + '</span></div></li>' +
    '<li><span class="c-ic">' + I.clock + '</span><div><small>Працюємо</small><span>' + C.hours + '</span></div></li>';

  /* спостерігач «один раз»: fn(el) викликається, коли елемент з'явився на екрані */
  function once(els, fn, opt) {
    if (!anim) { els.forEach(function (el, i) { fn(el, i, true); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); fn(en.target, els.indexOf(en.target), false); } });
    }, opt || { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  }
  /* фото завантажені й розпаковані — тоді стартуємо анімацію */
  function decoded(imgs) {
    return Promise.race([
      Promise.all(imgs.map(function (im) {
        if (im.complete && im.naturalWidth) return im.decode ? im.decode().catch(function () {}) : 0;
        return new Promise(function (res) { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); })
          .then(function () { return im.decode ? im.decode().catch(function () {}) : 0; });
      })),
      new Promise(function (res) { setTimeout(res, 2500); })
    ]);
  }

  /* ================= ПРО НАС ================= */

  /* Запотіле фото: розмита копія з білою димкою тане, по склу стікають краплі */
  var fog = $('#ab-fog');
  if (fog) {
    if (!anim) fog.classList.add('clear');
    else decoded($$('img', fog)).then(function () {
      fog.classList.add('ready');
      setTimeout(function () { fog.classList.add('clear'); }, 350);
      /* після анімації прибираємо шар з розмиттям — прокрутка лишається легкою */
      setTimeout(function () { fog.classList.add('done'); }, 3200);
    });
  }

  /* Цифри: у картці наливається вода до свого рівня, хвиля кілька разів гойдається й зупиняється */
  var nums = $$('#ab-nums .ab-lvl');
  once(nums, function (el, i, now) {
    if (now) { el.classList.add('in', 'still'); return; }
    setTimeout(function () { el.classList.add('in'); }, i * 140);
    setTimeout(function () { el.classList.add('still'); }, i * 140 + 2600);
  });

  /* Історія: лінія «вимивається» зверху вниз, табличка «Мокра підлога» переїжджає до поточного року */
  var tl = $('#ab-tl');
  if (tl) {
    var steps = $$('.ab-st', tl), fill = $('.ab-fill', tl), sign = $('.ab-sign', tl), rail = $('.ab-rail', tl), last = -1;
    var at = function (i) {
      if (i <= last) return; last = i;
      for (var k = 0; k <= i; k++) steps[k].classList.add('on');
      place();
    };
    var place = function () {
      if (last < 0) return;
      var dot = $('.ab-dot', steps[last]), y = dot.offsetTop + steps[last].offsetTop + dot.offsetHeight / 2 - rail.offsetTop;
      fill.style.transform = 'scaleY(' + Math.min(1, y / rail.offsetHeight) + ')';
      sign.style.transform = 'translate(-50%, ' + (y - 24) + 'px)';
    };
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(tl);
    if (!anim) { tl.classList.add('static'); at(steps.length - 1); }
    else {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { if (en.isIntersecting) at(steps.indexOf(en.target)); });
      }, { rootMargin: '0px 0px -38% 0px', threshold: 0.4 });
      steps.forEach(function (s) { io.observe(s); });
    }
  }

  /* Команда: нижня половина фото складена догори, як рушник, — і розгортається */
  var towels = $$('.ab-towel');
  towels.forEach(function (ph) {
    if (!anim) return;
    var img = $('img', ph);
    ph.classList.add('folded');
    ph.insertAdjacentHTML('beforeend',
      '<div class="twl" aria-hidden="true"><div class="twl-f"><img src="' + img.getAttribute('src') + '" alt="" style="' + (img.getAttribute('style') || '') + '"></div>' +
      '<div class="twl-b"><span>KLARO</span></div></div>');
  });
  var teamRow = $('#ab-team');
  if (teamRow && anim) once([teamRow], function () {
    decoded($$('img', teamRow)).then(function () {
      towels.forEach(function (ph, i) {
        var flap = $('.twl', ph);
        var a = flap.animate([
          { transform: 'rotateX(180deg)' },
          { transform: 'rotateX(-14deg)', offset: .72 },
          { transform: 'rotateX(5deg)', offset: .88 },
          { transform: 'rotateX(0deg)' }
        ], { duration: 1100, delay: 160 + i * 150, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'both' });
        a.onfinish = function () { ph.classList.remove('folded'); ph.classList.add('unfolded'); flap.remove(); };
      });
    });
  }, { rootMargin: '0px 0px -15% 0px', threshold: 0.25 });

  /* ================= ЗНИЖКИ ================= */

  /* Печатка «падає» на талон: велика й розмита → удар, талон трохи просідає, чорнило розтікається кільцем */
  var coupons = $$('#zn-grid .zn-cp');
  once(coupons, function (cp, i, now) {
    var st = $('.zn-stamp', cp);
    cp.classList.add('in');
    if (now) { st.classList.add('down'); return; }
    var d = 380 + (i % 3) * 260;
    st.animate([
      { transform: 'translate(-50%, -50%) scale(2.3) rotate(-38deg)', opacity: 0 },
      { opacity: .9, offset: .5 },
      { transform: 'translate(-50%, -50%) scale(.94) rotate(-12deg)', opacity: 1, offset: .82 },
      { transform: 'translate(-50%, -50%) scale(1) rotate(-12deg)', opacity: 1 }
    ], { duration: 520, delay: d, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'backwards' })
      .onfinish = function () { st.classList.add('down'); };
    cp.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(.992)', offset: .35 }, { transform: 'none' }],
      { duration: 380, delay: d + 430, easing: 'ease-out' });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.3 });

  /* ================= КОНТАКТИ ================= */

  /* Зараз працюємо? (за київським часом) */
  var now = $('#kt-now');
  if (now) {
    var openNow = function () {
      var h;
      try { h = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', hour: 'numeric', hourCycle: 'h23' }).format(new Date()); }
      catch (e) { h = new Date().getHours(); }
      var on = h >= 8 && h < 21;
      now.classList.toggle('off', !on);
      $('span', now).textContent = on ? 'Зараз працюємо · до 21:00' : 'Зараз зачинено · відповімо ' + (h < 8 ? 'сьогодні' : 'завтра') + ' о 8:00';
    };
    openNow(); setInterval(openNow, 60000);
  }

  /* Наліпки: падають з поворотом, «приклеюються», загнутий кутик розпрямляється */
  var notes = $$('#kt-notes .kt-n');
  if (notes.length) {
    if (!anim) notes.forEach(function (n) { n.classList.add('stuck'); });
    else {
      notes.forEach(function (n) { n.classList.add('wait'); });
      once([$('#kt-notes')], function () {
        notes.forEach(function (n, i) {
          var r = (i % 2 ? 1 : -1) * (3 + (i % 3));
          n.classList.remove('wait');
          n.animate([
            { transform: 'translateY(-26px) rotate(' + r * 2 + 'deg) scale(1.06)', opacity: 0 },
            { opacity: 1, offset: .3 },
            { transform: 'translateY(2px) rotate(' + r * -.25 + 'deg) scale(.995)', offset: .72 },
            { transform: 'none', opacity: 1 }
          ], { duration: 720, delay: i * 110, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' })
            .onfinish = function () { n.classList.add('stuck'); };
        });
      }, { threshold: 0.1 });
    }
  }

  /* Карта: Leaflet вантажимо, коли блок наближається; маркер прив'язаний до координат */
  var box = $('#kt-map');
  if (box) {
    var LAT = 50.4329, LNG = 30.5132;
    var fail = function () { box.hidden = true; $('#kt-map-fb').hidden = false; };
    var load = function () {
      return new Promise(function (ok, no) {
        if (window.L) return ok();
        var css = document.createElement('link');
        css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.append(css);
        var s = document.createElement('script');
        s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        s.onload = ok; s.onerror = no;
        document.head.append(s);
      });
    };
    var init = function () {
      var touch = matchMedia('(hover: none)').matches;
      var map = L.map(box, { center: [LAT + .0009, LNG], zoom: 16, scrollWheelZoom: false, zoomControl: false, dragging: !touch, tap: false });
      L.control.zoom({ position: 'bottomright', zoomInTitle: 'Наблизити', zoomOutTitle: 'Віддалити' }).addTo(map);
      /* плитки OpenStreetMap (без ключа) */
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).on('tileerror', function () { if (!box.querySelector('.leaflet-tile-loaded')) fail(); }).addTo(map);
      var icon = L.divIcon({
        className: 'ktpin', iconSize: [64, 78], iconAnchor: [32, 74],
        html: '<span class="ktpin-ring"></span><span class="ktpin-in"><svg viewBox="0 0 48 58"><path d="M24 56S4 37 4 22a20 20 0 0 1 40 0c0 15-20 34-20 34z" fill="#2B2D31"/><path d="M24 9c.9 6.4 3.6 9.1 10 10-6.4.9-9.1 3.6-10 10-.9-6.4-3.6-9.1-10-10C20.4 18.1 23.1 15.4 24 9z" fill="#FFC93C"/></svg></span><b>KLARO</b>'
      });
      L.marker([LAT, LNG], { icon: icon, keyboard: false, title: 'KLARO, вул. Антоновича, 48' }).addTo(map);
      /* маркер «падає» на карту, коли її видно */
      once([box], function () { box.classList.add('pin-go'); }, { threshold: 0.4 });
      /* на телефоні карту рухають двома пальцями — прокрутка сторінки не застрягає */
      if (touch) {
        box.insertAdjacentHTML('beforeend', '<span class="kt-hint">Двома пальцями — рухати карту</span>');
        box.addEventListener('touchstart', function (e) { if (e.touches.length > 1) map.dragging.enable(); else map.dragging.disable(); }, { passive: true });
      }
      if ('ResizeObserver' in window) new ResizeObserver(function () { map.invalidateSize(); }).observe(box);
    };
    if (!('IntersectionObserver' in window)) load().then(init).catch(fail);
    else {
      var mio = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        mio.disconnect(); load().then(init).catch(fail);
      }, { rootMargin: '600px 0px' });
      mio.observe(box);
    }
  }

  /* Форма на сторінці «Контакти» */
  var form = $('#in-form');
  if (form && $('#i-svc')) {
    var svc = K.dropdown($('#i-svc'), K.services.map(function (s) { return { v: s.id, t: s.name, hint: 'від ' + K.fmt(s.from) + ' ' + s.unit }; }), 'Оберіть послугу',
      function () { $('[data-f="svc"]', form).classList.remove('bad'); });
    $('#i-svc .dd-btn').setAttribute('aria-labelledby', 'lab-isvc');
    var nameI = $('#i-name'), phoneI = $('#i-phone'), com = $('#i-com'), how = K.chips($('#i-how'));
    K.phoneMask(phoneI);
    nameI.addEventListener('input', function () { nameI.closest('.f-row').classList.remove('bad'); });
    var grow = function () { com.style.height = 'auto'; com.style.height = Math.max(52, com.scrollHeight + 3) + 'px'; };
    com.addEventListener('input', grow);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bS = !svc.get(), bN = nameI.value.trim().length < 2, bP = K.phoneDigits(phoneI.value).length !== 9;
      $('[data-f="svc"]', form).classList.toggle('bad', bS);
      nameI.closest('.f-row').classList.toggle('bad', bN);
      phoneI.closest('.f-row').classList.toggle('bad', bP);
      if (bS) { $('#i-svc .dd-btn').focus(); return; }
      if (bN) { nameI.focus(); return; }
      if (bP) { phoneI.focus(); return; }
      var h = how.get();
      $('#in-ok-t').textContent = nameI.value.trim() + ', дякуємо! ' + (h === 'Дзвінок' ? 'Менеджер зателефонує' : 'Менеджер напише в ' + h) + ' протягом 15 хвилин.';
      form.classList.add('sent');
      setTimeout(function () { $('#in-again').focus({ preventScroll: true }); }, 600);
    });
    $('#in-again').addEventListener('click', function () { form.reset(); svc.set('', true); grow(); form.classList.remove('sent'); nameI.focus(); });
  }

  /* Питання: розгортаються плавно */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var o = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', o); q.parentNode.classList.toggle('open', o);
    });
  });

  /* ================= 404 ================= */
  /* Відро перекидається, вода розтікається калюжею, з калюжі виринає «404» */
  var sc = $('#e4-scene');
  if (sc) {
    if (!anim) sc.classList.add('spilt');
    else setTimeout(function () {
      sc.classList.add('spill');
      setTimeout(function () { var p = $('.e4-pud', sc); K.bubblesAt(sc, p.offsetLeft + p.offsetWidth * .5, p.offsetTop + p.offsetHeight * .4, 7); }, 1500);
    }, 300);
  }
})();
