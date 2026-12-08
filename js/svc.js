/* KLARO — сторінка послуги: збирає блоки з KLARO.pages за id з <main data-svc>.
   Перший екран з повзунком «Було / Стало», чек-лист, ціни, питання, форма заявки, інші послуги. */
(function () {
  'use strict';
  var K = window.KLARO, I = K.icons, C = K.contacts;
  var main = document.querySelector('main[data-svc]');
  if (!main) return;
  var id = main.dataset.svc, P = K.pages[id], S = K.services.find(function (s) { return s.id === id; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = K.fmt;
  var ck = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  var priceTable = P.price.table && K.prices.find(function (p) { return p.id === P.price.table; });
  var calcHref = P.calc ? 'kalkulyator.html?s=' + P.calc : null;

  /* ---------- Розмітка ---------- */
  var visual = P.ba
    ? '<div class="ba" id="ba" style="--x:100%">' +
        '<img class="ba-after" src="img/ba-' + P.ba + '-1.webp" alt="Після прибирання: ' + S.name.toLowerCase() + '" fetchpriority="high">' +
        '<div class="ba-before" aria-hidden="true"><img src="img/ba-' + P.ba + '-0.webp" alt=""></div>' +
        '<span class="ba-tag ba-tag-0">Було</span><span class="ba-tag ba-tag-1">Стало</span>' +
        '<div class="ba-line" role="slider" tabindex="0" aria-label="Порівняння: було і стало" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' +
          '<span class="ba-knob"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></span></div>' +
      '</div>'
    : '';
  var photo = '<div class="sp-photo"' + (P.ba ? ' hidden' : '') + '><img src="' + (P.img || S.img) + '" alt="' + S.name + '"></div>';

  var html =
    '<section class="sp-hero">' +
      '<div class="wrap sp-hero-in">' +
        '<div class="sp-txt">' +
          '<nav class="crumbs" aria-label="Ви тут"><a href="index.html">Головна</a><span>/</span><a href="poslugy.html">Послуги та ціни</a><span>/</span><b aria-current="page">' + S.short + '</b></nav>' +
          '<h1 class="h2 page-h1 polish">' + P.h1 + '</h1>' +
          '<p class="sp-lead">' + P.lead + '</p>' +
          '<ul class="sp-facts">' + P.facts.map(function (f) { return '<li><b>' + f[0] + '</b><span>' + f[1] + '</span></li>'; }).join('') + '</ul>' +
          '<div class="sp-btns">' +
            '<button class="btn" type="button" data-order="' + id + '">' + (id === 'biznes' ? 'Отримати пропозицію' : 'Замовити') + ' ' + I.arrow + '</button>' +
            (calcHref ? '<a class="btn btn-line" href="' + calcHref + '">Розрахувати ціну</a>' : '<a class="btn btn-line" href="' + C.phoneHref + '">' + C.phone + '</a>') +
          '</div>' +
        '</div>' +
        '<div class="sp-vis">' + visual + photo + '</div>' +
      '</div>' +
    '</section>' +

    /* Чек-лист */
    '<section class="sec sec-white" id="cheklist">' +
      '<div class="wrap">' +
        '<div class="sec-top"><div><p class="kicker rv">Чек-лист</p><h2 class="h2 polish">Що <em>входить</em> у послугу</h2></div>' +
          '<p class="rv" data-d="2">Працюємо за цим списком — клінер відмічає кожен пункт, а менеджер перевіряє результат.</p></div>' +
        '<div class="chk-wrap">' +
          '<div class="chk-card rv">' +
            (P.list.length > 1 ? '<div class="tabs" role="tablist" aria-label="Зона" id="chk-tabs"><span class="tab-pill" aria-hidden="true"></span>' +
              P.list.map(function (z, i) { return '<button type="button" class="tab" role="tab" id="chk-t' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i ? -1 : 0) + '">' + z.t + '</button>'; }).join('') + '</div>' : '') +
            '<ul class="chk" id="chk" role="tabpanel"></ul>' +
          '</div>' +
          '<div class="not-card rv" data-d="1"><h3>Не входить</h3><ul>' + P.not.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' +
            (calcHref ? '<a class="u-link" href="' + calcHref + '">Додати в калькуляторі</a>' : '') + '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +

    /* Ціни */
    '<section class="sec" id="ciny">' +
      '<div class="wrap">' +
        '<div class="sec-top"><div><p class="kicker rv">Ціни</p><h2 class="h2 polish">Скільки <em>коштує</em></h2></div>' +
          '<p class="rv" data-d="2">Ціни «від» — для стандартного стану. Точну суму менеджер назве після короткої розмови або фото.</p></div>' +
        '<div class="prices' + (P.price.extras ? '' : ' prices-1') + '">' +
          '<div class="p-card rv">' +
            '<div class="p-rows">' + (priceTable
              ? priceTable.cols.map(function (c, k) { return row(c, priceTable.vals[k], 'грн'); }).join('')
              : P.price.rows.map(function (r) { return row(r[0], r[1], r[2]); }).join('')) + '</div>' +
            '<p class="p-note">' + ((priceTable && priceTable.note) || P.price.note || 'Кухня, санвузол і коридор уже входять у вартість.') + '</p>' +
            '<div class="p-foot">' + (calcHref ? '<a class="btn btn-dark" href="' + calcHref + '">Розрахувати точно</a>' : '') +
              '<button class="btn btn-line" type="button" data-order="' + id + '">Замовити</button></div>' +
          '</div>' +
          (P.price.extras ? '<div class="p-card extras rv" data-d="1"><h3>Додаткові послуги</h3><p>Додаються до прибирання.</p><ul>' +
            K.extras.map(function (e) { return '<li><span>' + e[0] + '</span><b>' + e[1] + ' грн</b></li>'; }).join('') + '</ul></div>' : '') +
        '</div>' +
      '</div>' +
    '</section>' +

    /* Питання */
    '<section class="sec sec-white" id="pytannya">' +
      '<div class="wrap faq-wrap">' +
        '<div><p class="kicker rv">Питання</p><h2 class="h2 polish">Часто <em>питають</em></h2>' +
          '<p class="faq-side rv" data-d="1">Не знайшли відповідь? Напишіть у <a class="u-link" href="' + C.telegram + '" target="_blank" rel="noopener">Telegram</a> або зателефонуйте: <a class="u-link" href="' + C.phoneHref + '">' + C.phone + '</a>.</p></div>' +
        '<div class="faq">' + P.faq.map(function (f, i) {
          return '<div class="faq-it rv" data-d="' + Math.min(i, 3) + '"><button type="button" class="faq-q" aria-expanded="false" aria-controls="fa' + i + '" id="fq' + i + '"><span>' + f[0] + '</span><i aria-hidden="true"></i></button>' +
            '<div class="faq-a" id="fa' + i + '" role="region" aria-labelledby="fq' + i + '"><div><p>' + f[1] + '</p></div></div></div>';
        }).join('') + '</div>' +
      '</div>' +
    '</section>' +

    /* Заявка */
    '<section class="sec" id="zamovyty">' +
      '<div class="wrap">' +
        '<div class="cta-box order-box rv">' +
          '<div>' +
            '<p class="kicker">Заявка</p>' +
            '<h2 class="h2 polish">' + (id === 'biznes' ? 'Отримайте <em>пропозицію</em>' : 'Замовте — <em>передзвонимо</em> за 15 хвилин') + '</h2>' +
            '<p>Менеджер уточнить деталі, назве точну ціну й підбере зручний час.</p>' +
            '<ul class="c-list" id="c-list"></ul>' +
          '</div>' +
          '<form class="in-form" id="in-form" novalidate>' +
            '<div class="in-svc"><span>Послуга</span><b>' + S.name + '</b></div>' +
            '<div class="f-two">' +
              '<div class="f-row" data-f="name"><label for="i-name">Ім\'я</label><input class="inp" id="i-name" autocomplete="given-name" placeholder="Як до вас звертатися"><span class="f-err">Вкажіть ім\'я</span></div>' +
              '<div class="f-row" data-f="phone"><label for="i-phone">Телефон</label><input class="inp" id="i-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __"><span class="f-err">Номер з 9 цифр після +380</span></div>' +
            '</div>' +
            '<div class="f-row"><span class="f-lab">Коли зручно</span><div class="chips" id="i-when">' +
              ['Сьогодні', 'Завтра', 'Цього тижня', 'Обговоримо'].map(function (t, i) { return '<button type="button" class="chip" data-v="' + t + '" aria-pressed="' + (i === 1) + '">' + t + '</button>'; }).join('') + '</div></div>' +
            '<div class="f-row"><label for="i-com">Коментар <small>— необов\'язково</small></label><textarea class="inp" id="i-com" rows="1" placeholder="' + (id === 'biznes' ? 'Тип приміщення, площа, графік' : 'Площа, адреса, побажання') + '"></textarea></div>' +
            '<button class="btn in-send" type="submit">Надіслати заявку ' + I.arrow + '</button>' +
            '<p class="in-note">Це концепт-сайт: заявка нікуди не надсилається.</p>' +
            '<div class="in-ok" aria-live="polite"><div class="ok-ic">' + I.check + '</div><h3>Заявку прийнято</h3><p id="in-ok-t"></p><button class="btn btn-dark" type="button" id="in-again">Нова заявка</button></div>' +
          '</form>' +
        '</div>' +
      '</div>' +
    '</section>' +

    /* Інші послуги */
    '<section class="sec sec-white">' +
      '<div class="wrap">' +
        '<div class="sec-top"><div><p class="kicker rv">Ще послуги</p><h2 class="h2 polish">Часто <em>замовляють</em> разом</h2></div>' +
          '<a class="btn btn-dark rv" data-d="2" href="poslugy.html">Усі послуги та ціни</a></div>' +
        '<div class="svc-grid" id="rel"></div>' +
      '</div>' +
    '</section>';

  function row(name, val, unit) {
    return '<div class="p-row"><span>' + name + '</span><span class="shine"><b><small>від</small>' + fmt(val) + ' ' + unit + '</b></span></div>';
  }
  main.innerHTML = html;

  /* Інші послуги — ті самі картки, що й на головній */
  $('#rel').innerHTML = P.rel.map(function (rid) {
    var s = K.services.find(function (x) { return x.id === rid; });
    return '<a class="svc" href="' + s.url + '" data-bubbles>' +
      '<div class="svc-ph" data-bubbles-in><img src="' + s.img + '" alt="' + s.name + '" loading="lazy"></div>' +
      '<div class="svc-b"><h3>' + s.name + '</h3><p>' + s.text + '</p>' +
      '<div class="svc-f"><span class="price-chip shine">від&nbsp;<b>' + fmt(s.from) + '</b>&nbsp;' + s.unit + '</span>' +
      '<span class="arrow-c">' + I.arrow + '</span></div></div></a>';
  }).join('');
  K.deal($$('#rel .svc'));

  $('#c-list').innerHTML =
    '<li><span class="c-ic">' + I.phone + '</span><div><small>Телефон</small><a href="' + C.phoneHref + '">' + C.phone + '</a></div></li>' +
    '<li><span class="c-ic">' + I.tg + '</span><div><small>Месенджери</small><a href="' + C.telegram + '" target="_blank" rel="noopener">Telegram</a> · <a href="' + C.viber + '">Viber</a></div></li>' +
    '<li><span class="c-ic">' + I.clock + '</span><div><small>Працюємо</small><span>' + C.hours + '</span></div></li>';

  /* ---------- Заголовок першого екрана ---------- */
  var h1 = $('.page-h1', main);
  K.polishPrep(h1);
  if (reduce) h1.classList.add('on'); else setTimeout(function () { K.polishRun(h1); }, 120);

  /* ---------- «Було / Стало»: шкребок сам проходить по фото, далі можна тягнути ---------- */
  var ba = $('#ba');
  if (ba) (function () {
    var line = $('.ba-line', ba), imgs = $$('img', ba), x = 100, dragging = false, auto = null;
    function set(v) {
      x = Math.max(0, Math.min(100, v));
      ba.style.setProperty('--x', x + '%');
      line.setAttribute('aria-valuenow', Math.round(x));
      ba.classList.toggle('all-clean', x < 12); ba.classList.toggle('all-dirty', x > 88);
    }
    /* немає пари фото — показуємо звичайне фото */
    var bad = false;
    function fail() { if (bad) return; bad = true; ba.remove(); $('.sp-photo').hidden = false; }
    imgs.forEach(function (im) { im.addEventListener('error', fail); });
    function ready() {
      return Promise.all(imgs.map(function (im) {
        return im.complete && im.naturalWidth ? (im.decode ? im.decode().catch(function () {}) : 0) :
          new Promise(function (res) { im.addEventListener('load', function () { (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(res); }, { once: true }); im.addEventListener('error', res, { once: true }); });
      }));
    }
    /* автопрохід: 100% (брудно) → 6% (майже все чисто) → 50% */
    function play() {
      if (reduce) { set(50); return; }
      var keys = [[0, 100], [400, 100], [1900, 6], [2300, 6], [3200, 50]], t0 = performance.now();
      var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
      ba.classList.add('wiping');
      (function step(now) {
        if (dragging) { ba.classList.remove('wiping'); return; }
        var t = now - t0, k = 1;
        while (k < keys.length - 1 && t > keys[k][0]) k++;
        var a = keys[k - 1], b = keys[k], p = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
        set(a[1] + (b[1] - a[1]) * ease(p));
        if (t < keys[keys.length - 1][0]) auto = requestAnimationFrame(step);
        else ba.classList.remove('wiping');
      })(t0);
    }
    set(100);
    ready().then(function () {
      if (bad) return;
      ba.classList.add('ready');
      setTimeout(play, 500);
    });

    /* тягнути: лише якщо палець пішов убік більше ніж на 8px, інакше це прокрутка сторінки */
    var sx = 0, sy = 0, moved = false, pid = null;
    function pos(e) { var r = ba.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    ba.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      sx = e.clientX; sy = e.clientY; moved = false; pid = e.pointerId;
      if (e.pointerType === 'mouse') { dragging = true; moved = true; cancelAnimationFrame(auto); ba.classList.add('drag'); ba.setPointerCapture(pid); set(pos(e)); e.preventDefault(); }
    });
    ba.addEventListener('pointermove', function (e) {
      if (e.pointerId !== pid) return;
      if (!dragging) {
        var dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
        if (dx > 8 && dx > dy) { dragging = true; moved = true; cancelAnimationFrame(auto); ba.classList.add('drag'); ba.setPointerCapture(pid); }
        else return;
      }
      set(pos(e));
    });
    function up(e) { if (e.pointerId !== pid) return; pid = null; if (dragging) { ba.classList.remove('drag', 'wiping'); } dragging = false; }
    ba.addEventListener('pointerup', up); ba.addEventListener('pointercancel', up);
    line.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : e.key === 'Home' ? -100 : e.key === 'End' ? 100 : 0;
      if (!d) return; e.preventDefault(); dragging = true; cancelAnimationFrame(auto); set(x + d); dragging = false;
    });
  })();

  /* ---------- Чек-лист: галочки ставляться одна за одною ---------- */
  var chk = $('#chk'), cur = 0, chkSeen = false;
  function fillList(i) {
    chk.innerHTML = P.list[i].items.map(function (t, k) { return '<li style="--i:' + k + '"><span class="ck">' + ck + '</span>' + t + '</li>'; }).join('');
    if (P.list.length > 1) chk.setAttribute('aria-labelledby', 'chk-t' + i);
    if (chkSeen) requestAnimationFrame(function () { requestAnimationFrame(function () { chk.classList.add('ticked'); }); });
  }
  fillList(0);
  if (reduce || !('IntersectionObserver' in window)) { chkSeen = true; chk.classList.add('ticked'); }
  else {
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; io.disconnect(); chkSeen = true;
      setTimeout(function () { chk.classList.add('ticked'); }, 350);
    }, { threshold: 0.3 });
    io.observe(chk);
  }
  var tabs = $('#chk-tabs');
  if (tabs) {
    var pill = $('.tab-pill', tabs), tb = $$('.tab', tabs);
    var movePill = function () { var b = tb[cur]; pill.style.width = b.offsetWidth + 'px'; pill.style.transform = 'translateX(' + b.offsetLeft + 'px)'; };
    var pick = function (i) {
      if (i === cur) return; cur = i;
      tb.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.setAttribute('tabindex', k === i ? '0' : '-1'); });
      movePill();
      chk.classList.remove('ticked'); chk.classList.add('out');
      setTimeout(function () { chk.classList.remove('out'); fillList(i); }, reduce ? 0 : 200);
    };
    tb.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault();
      var n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + tb.length) % tb.length; pick(n); tb[n].focus();
    });
    if ('ResizeObserver' in window) new ResizeObserver(movePill).observe(tabs);
    if (document.fonts) document.fonts.ready.then(movePill);
    movePill();
  }

  /* ---------- Питання: розгортаються плавно ---------- */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', open); q.parentNode.classList.toggle('open', open);
    });
  });

  /* ---------- Форма на сторінці ---------- */
  var form = $('#in-form'), nameI = $('#i-name'), phoneI = $('#i-phone'), com = $('#i-com');
  K.phoneMask(phoneI);
  nameI.addEventListener('input', function () { nameI.closest('.f-row').classList.remove('bad'); });
  var when = K.chips($('#i-when'));
  var grow = function () { com.style.height = 'auto'; com.style.height = Math.max(52, com.scrollHeight + 3) + 'px'; };
  com.addEventListener('input', grow);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var badN = nameI.value.trim().length < 2, badP = K.phoneDigits(phoneI.value).length !== 9;
    nameI.closest('.f-row').classList.toggle('bad', badN);
    phoneI.closest('.f-row').classList.toggle('bad', badP);
    if (badN) { nameI.focus(); return; }
    if (badP) { phoneI.focus(); return; }
    $('#in-ok-t').textContent = nameI.value.trim() + ', дякуємо! Менеджер зателефонує протягом 15 хвилин' + (when.get() === 'Обговоримо' ? '' : ' — щодо часу «' + when.get().toLowerCase() + '»') + '.';
    form.classList.add('sent');
    setTimeout(function () { $('#in-again').focus({ preventScroll: true }); }, 600);
  });
  $('#in-again').addEventListener('click', function () { form.reset(); grow(); form.classList.remove('sent'); nameI.focus(); });
})();
