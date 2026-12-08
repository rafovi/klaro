/* KLARO — спільне для всіх сторінок: шапка, меню, підвал, вікно заявки,
   свій випадний список, поява блоків, бульбашки, блиск цін. */
(function () {
  'use strict';
  var K = window.KLARO, C = K.contacts;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var hoverDevice = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- Іконки ---------- */
  var I = {
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.4 3.6 2.9 10.7c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.2-15c.3-1.3-.5-1.9-1.6-1.6zM8.6 13.4l9.7-6.1c.5-.3.9-.1.5.2l-8.3 7.5-.3 3.4-1.6-5z"/></svg>',
    viber: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c5.2 0 8.5 2.4 8.5 8.2 0 5.6-3.3 8-8.5 8l-1 .1-3.2 2.7v-3.3C4.6 17 3.5 14.4 3.5 10.7 3.5 4.9 6.8 2.5 12 2.5z"/><path d="M9.3 7.6c.4-.3 1-.3 1.2.2l.6 1.3c.2.4 0 .8-.3 1.1-.3.3-.2.7 0 1 .6.9 1.3 1.6 2.2 2.1.3.2.7.2 1-.1.3-.3.7-.4 1.1-.2l1.2.7c.5.3.5.9.1 1.3-.7.7-1.6.9-2.5.5a10 10 0 0 1-4.9-5c-.4-1-.2-2 .3-2.9z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6" fill="currentColor"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    spark: '<svg class="logo-spark" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.9 6.4 3.6 9.1 10 10-6.4.9-9.1 3.6-10 10-.9-6.4-3.6-9.1-10-10C6.4 9.1 9.1 6.4 10 0z"/></svg>'
  };
  K.icons = I;

  var page = (location.pathname.split('/').pop() || 'index.html');
  var cur = function (href) { return href === page ? ' aria-current="page"' : ''; };
  var priceTxt = function (s) { return 'від ' + K.fmt(s.from) + ' ' + s.unit; };

  /* ---------- Шапка ---------- */
  var svcLinks = K.services.map(function (s) {
    return '<a href="' + s.url + '"' + cur(s.url) + '>' + s.name + '<small>' + priceTxt(s) + '</small></a>';
  }).join('');

  var head = document.createElement('header');
  head.className = 'site-head';
  head.innerHTML =
    '<div class="wrap head-in">' +
      '<a class="logo" href="index.html" aria-label="KLARO — на головну">' + K.logoHTML + '</a>' +
      '<nav class="head-nav" aria-label="Головне меню">' +
        '<div class="nav-dd"><button type="button" aria-expanded="false" aria-controls="dd-svc">Послуги ' + I.down + '</button>' +
          '<div class="dd-panel" id="dd-svc">' + svcLinks + '<a class="dd-all" href="poslugy.html">Усі послуги та ціни' + I.arrow.replace('<svg', '<svg width="16" height="16"') + '</a></div></div>' +
        '<a href="poslugy.html"' + cur('poslugy.html') + '>Ціни</a>' +
        '<a href="kalkulyator.html"' + cur('kalkulyator.html') + '>Калькулятор</a>' +
        '<a href="znyzhky.html"' + cur('znyzhky.html') + '>Знижки</a>' +
        '<a href="pro-nas.html"' + cur('pro-nas.html') + '>Про нас</a>' +
        '<a href="kontakty.html"' + cur('kontakty.html') + '>Контакти</a>' +
      '</nav>' +
      '<a class="head-phone" href="' + C.phoneHref + '">' + C.phone + '</a>' +
      '<button class="btn btn-s head-cta" type="button" data-order>Замовити прибирання</button>' +
      '<button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="m-menu"><span></span><span></span></button>' +
    '</div>';
  document.body.prepend(head);

  /* Випадне меню «Послуги» */
  var dd = $('.nav-dd', head), ddBtn = $('button', dd), ddTimer;
  function ddSet(o) { dd.classList.toggle('open', o); ddBtn.setAttribute('aria-expanded', o); }
  ddBtn.addEventListener('click', function () { ddSet(!dd.classList.contains('open')); });
  if (hoverDevice) {
    dd.addEventListener('mouseenter', function () { clearTimeout(ddTimer); ddSet(true); });
    dd.addEventListener('mouseleave', function () { ddTimer = setTimeout(function () { ddSet(false); }, 180); });
  }
  document.addEventListener('click', function (e) { if (!dd.contains(e.target)) ddSet(false); });
  dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { ddSet(false); ddBtn.focus(); } });
  dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) ddSet(false); });

  /* ---------- Мобільне меню ---------- */
  var mm = document.createElement('div');
  mm.className = 'm-menu'; mm.id = 'm-menu'; mm.setAttribute('data-lenis-prevent', '');
  mm.innerHTML =
    '<div class="m-acc"><button type="button" aria-expanded="false">Послуги ' + I.down + '</button>' +
      '<div class="m-acc-list"><div>' + svcLinks.replace(/<small>/g, '<small>') + '<a href="poslugy.html"><b>Усі послуги та ціни</b></a></div></div></div>' +
    '<a href="poslugy.html">Ціни</a><a href="kalkulyator.html">Калькулятор</a><a href="znyzhky.html">Знижки</a>' +
    '<a href="pro-nas.html">Про нас</a><a href="kontakty.html">Контакти</a>' +
    '<div class="m-menu-foot"><button class="btn" type="button" data-order>Замовити прибирання</button>' +
      '<a class="m-phone" href="' + C.phoneHref + '">' + C.phone + '</a></div>';
  head.after(mm);
  var burger = $('.burger', head), acc = $('.m-acc', mm);
  function menuSet(o) {
    document.body.classList.toggle('menu-open', o);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Закрити меню' : 'Відкрити меню');
    lockScroll(o, 'menu');
  }
  burger.addEventListener('click', function () { menuSet(!document.body.classList.contains('menu-open')); });
  $('button', acc).addEventListener('click', function () {
    var o = !acc.classList.contains('open'); acc.classList.toggle('open', o); this.setAttribute('aria-expanded', o);
  });
  mm.addEventListener('click', function (e) { if (e.target.closest('a')) menuSet(false); });
  addEventListener('resize', function () { if (innerWidth > 960 && document.body.classList.contains('menu-open')) menuSet(false); });

  /* Блокування прокрутки (меню, вікно заявки) */
  var locks = {};
  function lockScroll(on, who) {
    if (on) locks[who] = 1; else delete locks[who];
    var any = Object.keys(locks).length > 0;
    document.documentElement.classList.toggle('lock', any);
    if (K.lenis) { if (any) K.lenis.stop(); else K.lenis.start(); }
  }
  K.lockScroll = lockScroll;

  /* ---------- Підвал ---------- */
  var foot = document.createElement('footer');
  foot.className = 'site-foot';
  var half = Math.ceil(K.services.length / 2);
  var fl = function (arr) { return arr.map(function (s) { return '<li><a href="' + s.url + '">' + s.short + '</a></li>'; }).join(''); };
  foot.innerHTML =
    '<div class="wrap">' +
      '<div class="foot-top">' +
        '<div class="foot-about"><a class="logo" href="index.html" aria-label="KLARO — на головну" style="font-size:26px">' + K.logoHTML + '</a>' +
          '<p>Клінінг квартир, будинків і офісів у Києві. Працюємо за чек-листом, даємо гарантію 24 години.</p>' +
          '<button class="btn btn-s" type="button" data-order>Замовити прибирання</button></div>' +
        '<div><h4>Прибирання</h4><ul>' + fl(K.services.slice(0, half)) + '</ul></div>' +
        '<div><h4>Хімчистка і бізнес</h4><ul>' + fl(K.services.slice(half)) + '<li><a href="poslugy.html">Усі ціни</a></li></ul></div>' +
        '<div><h4>Контакти</h4><ul>' +
          '<li><a href="' + C.phoneHref + '">' + C.phone + '</a></li>' +
          '<li><a href="mailto:' + C.email + '">' + C.email + '</a></li>' +
          '<li>' + C.address + '</li><li>' + C.hours + '</li></ul>' +
          '<div class="foot-soc">' +
            '<a href="' + C.telegram + '" aria-label="Telegram" target="_blank" rel="noopener">' + I.tg + '</a>' +
            '<a href="' + C.viber + '" aria-label="Viber">' + I.viber + '</a>' +
            '<a href="' + C.instagram + '" aria-label="Instagram" target="_blank" rel="noopener">' + I.ig + '</a></div></div>' +
      '</div>' +
      '<div class="foot-big" aria-hidden="true">KLARO</div>' +
      '<div class="foot-bot"><span>© 2026 KLARO. Концепт-сайт для портфоліо, компанія вигадана.</span>' +
        '<span><a href="kalkulyator.html">Калькулятор</a> · <a href="znyzhky.html">Знижки</a> · <a href="pro-nas.html">Про нас</a></span></div>' +
    '</div>';
  document.body.append(foot);

  /* ---------- Свій випадний список ---------- */
  /* opts: [{v, t, hint}], onChange(v) */
  K.dropdown = function (root, opts, placeholder, onChange) {
    var id = 'dd' + Math.random().toString(36).slice(2, 7);
    root.classList.add('dd');
    root.innerHTML = '<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + id + '"><span class="ph">' + placeholder + '</span>' + I.down + '</button>' +
      '<ul class="dd-list" role="listbox" id="' + id + '" tabindex="-1" data-lenis-prevent>' + opts.map(function (o, i) {
        return '<li class="dd-opt" role="option" id="' + id + '-' + i + '" data-v="' + o.v + '" aria-selected="false">' + o.t + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</li>';
      }).join('') + '</ul>';
    var btn = $('.dd-btn', root), list = $('.dd-list', root), items = $$('.dd-opt', root), act = -1, value = '';
    function open(o) {
      root.classList.toggle('open', o); btn.setAttribute('aria-expanded', o);
      if (o) { highlight(Math.max(0, items.findIndex(function (it) { return it.dataset.v === value; }))); }
    }
    function highlight(i) {
      items.forEach(function (it, k) { it.classList.toggle('act', k === i); });
      act = i; if (items[i]) { btn.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView({ block: 'nearest' }); }
    }
    function set(v, silent) {
      value = v;
      var o = opts.find(function (x) { return x.v === v; });
      items.forEach(function (it) { it.setAttribute('aria-selected', it.dataset.v === v); });
      btn.firstChild.outerHTML = o ? '<span>' + o.t + '</span>' : '<span class="ph">' + placeholder + '</span>';
      if (!silent && onChange) onChange(v);
    }
    btn.addEventListener('click', function () { open(!root.classList.contains('open')); });
    items.forEach(function (it, k) {
      it.addEventListener('click', function () { set(it.dataset.v); open(false); btn.focus(); });
      it.addEventListener('mousemove', function () { if (act !== k) highlight(k); });
    });
    btn.addEventListener('keydown', function (e) {
      var o = root.classList.contains('open');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!o) { open(true); return; }
        highlight((act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length);
      } else if ((e.key === 'Enter' || e.key === ' ') && o) {
        e.preventDefault(); if (items[act]) set(items[act].dataset.v); open(false);
      } else if (e.key === 'Escape' && o) { e.preventDefault(); e.stopPropagation(); open(false); }
      else if (e.key === 'Tab' && o) open(false);
    });
    document.addEventListener('click', function (e) { if (!root.contains(e.target)) open(false); });
    return { set: set, get: function () { return value; } };
  };

  /* Чипи (вибір одного варіанта) */
  K.chips = function (root, onChange) {
    var bs = $$('.chip', root);
    bs.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true');
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        if (onChange) onChange(b.dataset.v);
      });
    });
    return { get: function () { var b = bs.find(function (x) { return x.getAttribute('aria-pressed') === 'true'; }); return b ? b.dataset.v : ''; } };
  };

  /* ---------- Вікно заявки ---------- */
  var modal = document.createElement('div');
  modal.className = 'modal'; modal.id = 'order';
  modal.innerHTML =
    '<div class="modal-bg" data-close></div>' +
    '<div class="modal-p" role="dialog" aria-modal="true" aria-labelledby="order-t">' +
      '<div class="modal-h"><h2 id="order-t">Заявка на прибирання</h2><button class="x-btn" type="button" data-close aria-label="Закрити">' + I.x + '</button></div>' +
      '<form class="modal-body" novalidate id="order-form" data-lenis-prevent>' +
        '<p class="modal-lead">Залиште контакти — менеджер передзвонить за 15 хвилин, уточнить деталі й назве точну ціну.</p>' +
        '<div class="f-row" data-f="svc"><span class="f-lab" id="lab-svc">Послуга</span><div id="order-svc"></div><span class="f-err">Оберіть послугу</span></div>' +
        '<div class="f-two">' +
          '<div class="f-row" data-f="name"><label for="o-name">Ім\'я</label><input class="inp" id="o-name" name="name" autocomplete="given-name" placeholder="Як до вас звертатися"><span class="f-err">Вкажіть ім\'я</span></div>' +
          '<div class="f-row" data-f="phone"><label for="o-phone">Телефон</label><input class="inp" id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __"><span class="f-err">Номер з 9 цифр після +380</span></div>' +
        '</div>' +
        '<div class="f-row"><span class="f-lab">Коли зручно</span><div class="chips" id="o-when">' +
          ['Сьогодні', 'Завтра', 'Цього тижня', 'Обговоримо'].map(function (t, i) { return '<button type="button" class="chip" data-v="' + t + '" aria-pressed="' + (i === 1) + '">' + t + '</button>'; }).join('') + '</div></div>' +
        '<div class="f-row"><span class="f-lab">Як з вами зв\'язатися</span><div class="chips" id="o-how">' +
          ['Дзвінок', 'Telegram', 'Viber'].map(function (t, i) { return '<button type="button" class="chip" data-v="' + t + '" aria-pressed="' + (i === 0) + '">' + t + '</button>'; }).join('') + '</div></div>' +
        '<div class="f-row"><label for="o-com">Коментар <small>— необов\'язково</small></label><textarea class="inp" id="o-com" rows="1" placeholder="Площа, адреса, побажання"></textarea></div>' +
      '</form>' +
      '<div class="modal-f"><button class="btn" type="submit" form="order-form">Надіслати заявку ' + I.arrow + '</button><p>Натискаючи кнопку, ви погоджуєтесь на обробку даних для зворотного зв\'язку.</p></div>' +
      '<div class="modal-ok" aria-live="polite"><div class="ok-sweep"></div><div class="ok-ic">' + I.check + '</div>' +
        '<h3>Заявку прийнято</h3><p id="ok-text">Менеджер зв\'яжеться з вами протягом 15 хвилин.</p>' +
        '<p class="ok-note">Це концепт-сайт: заявка нікуди не надсилається.</p>' +
        '<button class="btn btn-dark" type="button" data-close>Готово</button></div>' +
    '</div>';
  document.body.append(modal);

  var form = $('#order-form', modal), okBox = $('.modal-ok', modal), panel = $('.modal-p', modal);
  var svcDD = K.dropdown($('#order-svc', modal), K.services.map(function (s) { return { v: s.id, t: s.name, hint: priceTxt(s) }; }), 'Оберіть послугу', function () { $('[data-f="svc"]', modal).classList.remove('bad'); });
  $('#order-svc .dd-btn', modal).setAttribute('aria-labelledby', 'lab-svc');
  var whenC = K.chips($('#o-when', modal)), howC = K.chips($('#o-how', modal));
  var nameI = $('#o-name', modal), phoneI = $('#o-phone', modal), comI = $('#o-com', modal);
  var lastFocus = null;

  /* Маска телефону +380 XX XXX XX XX (спільна для всіх форм) */
  function phoneDigits(v) {
    var d = v.replace(/\D/g, '');
    if (d.indexOf('380') === 0) d = d.slice(3); else if (d.indexOf('0') === 0) d = d.slice(1);
    return d.slice(0, 9);
  }
  function phoneFmt(d) {
    if (!d) return '';
    var o = '+380 ' + d.slice(0, 2);
    if (d.length > 2) o += ' ' + d.slice(2, 5);
    if (d.length > 5) o += ' ' + d.slice(5, 7);
    if (d.length > 7) o += ' ' + d.slice(7, 9);
    return o;
  }
  K.phoneDigits = phoneDigits;
  K.phoneMask = function (inp) {
    inp.addEventListener('focus', function () { if (!inp.value) inp.value = '+380 '; });
    inp.addEventListener('blur', function () { if (inp.value.trim() === '+380') inp.value = ''; });
    inp.addEventListener('input', function () {
      var d = phoneDigits(inp.value);
      inp.value = d ? phoneFmt(d) : '+380 ';
      var r = inp.closest('.f-row'); if (r) r.classList.remove('bad');
    });
  };
  K.phoneMask(phoneI);
  nameI.addEventListener('input', function () { nameI.closest('.f-row').classList.remove('bad'); });

  /* Коментар росте під текст */
  function grow() { comI.style.height = 'auto'; comI.style.height = Math.max(52, comI.scrollHeight + 3) + 'px'; }
  comI.addEventListener('input', grow);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    if (!svcDD.get()) bad.push('svc');
    if (nameI.value.trim().length < 2) bad.push('name');
    if (phoneDigits(phoneI.value).length !== 9) bad.push('phone');
    ['svc', 'name', 'phone'].forEach(function (f) { $('[data-f="' + f + '"]', modal).classList.toggle('bad', bad.indexOf(f) > -1); });
    if (bad.length) {
      var first = bad[0] === 'svc' ? $('#order-svc .dd-btn', modal) : bad[0] === 'name' ? nameI : phoneI;
      first.focus();
      return;
    }
    var how = howC.get();
    $('#ok-text', modal).textContent = nameI.value.trim() + ', дякуємо! ' +
      (how === 'Дзвінок' ? 'Менеджер зателефонує' : 'Менеджер напише в ' + how) + ' протягом 15 хвилин.';
    okBox.classList.add('show');
    setTimeout(function () { $('[data-close]', okBox).focus(); }, 900);
  });

  /* note — текст у коментар (наприклад, розрахунок з калькулятора) */
  function openOrder(svc, note) {
    if (svc) svcDD.set(svc, true);
    if (typeof note === 'string') { comI.value = note; grow(); }
    lastFocus = document.activeElement;
    if (document.body.classList.contains('menu-open')) menuSet(false);
    modal.classList.add('open');
    lockScroll(true, 'modal');
    setTimeout(function () { (svc ? nameI : $('#order-svc .dd-btn', modal)).focus({ preventScroll: true }); }, 420);
  }
  function closeOrder() {
    modal.classList.remove('open');
    lockScroll(false, 'modal');
    if (okBox.classList.contains('show')) {
      setTimeout(function () {
        okBox.classList.remove('show'); form.reset(); svcDD.set('', true); grow();
        $$('.f-row', modal).forEach(function (r) { r.classList.remove('bad'); });
      }, 520);
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  K.openOrder = openOrder;
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-order]');
    if (t) { e.preventDefault(); openOrder(t.getAttribute('data-order')); return; }
    if (e.target.closest('[data-close]') && modal.contains(e.target)) closeOrder();
  });
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeOrder(); return; }
    if (e.key !== 'Tab') return;
    /* фокус не виходить за межі вікна */
    var f = $$('button, input, textarea, [tabindex="0"]', panel).filter(function (el) {
      return el.offsetParent !== null && !el.closest('.modal-ok:not(.show)') && !(okBox.classList.contains('show') && !okBox.contains(el));
    });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  /* Відкрити з посилання …#zayavka */
  if (location.hash === '#zayavka') setTimeout(function () { openOrder(); }, 400);

  /* ---------- «Полірування» заголовків ---------- */
  /* ділимо текст на слова (всередині em/mark теж), додаємо смугу блиску */
  K.polishPrep = function (el) {
    if (el.dataset.pp) return; el.dataset.pp = '1';
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = tw.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var parts = t.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.className = 'pw'; s.textContent = p; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
  };
  K.polishRun = function (el) {
    K.polishPrep(el);
    /* слова проявляються строго по черзі; блиск іде по кожному рядку слідом за словами */
    var words = $$('.pw', el), step = Math.min(.11, 1 / Math.max(words.length, 1)), lines = [];
    words.forEach(function (w, i) {
      var d = 0.06 + i * step, top = w.offsetTop, ln = lines[lines.length - 1];
      w.style.transitionDelay = d + 's';
      if (!ln || Math.abs(ln.top - top) > w.offsetHeight * .5) lines.push(ln = { top: top, h: w.offsetHeight, l: w.offsetLeft, r: w.offsetLeft + w.offsetWidth, d0: d, d1: d });
      else { ln.r = Math.max(ln.r, w.offsetLeft + w.offsetWidth); ln.l = Math.min(ln.l, w.offsetLeft); ln.d1 = d; }
    });
    $$('.pol-glare', el).forEach(function (g) { el.removeChild(g); });
    lines.forEach(function (ln) {
      var g = document.createElement('span'), pad = ln.h * .25;
      g.className = 'pol-glare'; g.setAttribute('aria-hidden', 'true');
      g.style.cssText = 'left:' + (ln.l - pad) + 'px;top:' + (ln.top - pad * .4) + 'px;width:' + (ln.r - ln.l + pad * 2) + 'px;height:' + (ln.h + pad * .8) + 'px;' +
        '--gl:' + Math.max(0, ln.d0 - .05) + 's;--gd:' + (ln.d1 - ln.d0 + .55) + 's';
      el.appendChild(g);
    });
    el.style.setProperty('--emd', (words.length * step + .1) + 's');
    el.classList.add('on');
    /* у кінці жовтої підкладки лопаються бульбашки */
    var em = $('em', el);
    if (em && getComputedStyle(em).backgroundImage !== 'none' && !reduce) {
      setTimeout(function () {
        var rs = em.getClientRects(), last = rs[rs.length - 1], b = el.getBoundingClientRect();
        if (last) K.bubblesAt(el, last.right - b.left, last.top - b.top + last.height * .62, 6);
      }, 1500);
    }
  };
  /* бульбашки, що злітають і лопаються, у точці x, y всередині контейнера */
  K.bubblesAt = function (box, x, y, n) {
    if (!box.animate || reduce) return;
    for (var i = 0; i < n; i++) (function (i) {
      var b = document.createElement('span'), s = 7 + Math.random() * 14;
      b.className = 'pop-bub'; b.style.setProperty('--s', s + 'px');
      b.style.left = x + 'px'; b.style.top = y + 'px';
      box.appendChild(b);
      var ang = -Math.PI / 2 + (Math.random() - .3) * 1.6, dist = 26 + Math.random() * 46;
      var dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      b.animate([
        { transform: 'translate(0,0) scale(.2)', opacity: 0 },
        { transform: 'translate(' + dx * .4 + 'px,' + dy * .4 + 'px) scale(1)', opacity: 1, offset: .3 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', opacity: 1, offset: .85 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.6)', opacity: 0 }
      ], { duration: 650 + Math.random() * 450, delay: i * 70, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }).onfinish = function () { b.remove(); };
    })(i);
  };

  /* ---------- Поява блоків ---------- */
  K.reveal = function (scope) {
    $$('.polish', scope).forEach(K.polishPrep);
    var els = $$('.rv, .wash, [data-in], .polish:not(h1)', scope);
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (el) { el.classList.add('in', 'on'); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el);
        var imgs = $$('img', el).filter(function (im) { return !im.complete; });
        var go = function () {
          if (el.classList.contains('polish')) { K.polishRun(el); return; }
          el.classList.add('in');
          $$('.shine', el).forEach(function (s, i) { setTimeout(function () { s.classList.add('go'); }, 900 + i * 120); });
        };
        if (!imgs.length) return go();
        /* чекаємо фото, щоб анімація не йшла по порожньому місцю */
        var left = imgs.length, done = false, fin = function () { if (!done && --left <= 0) { done = true; go(); } };
        imgs.forEach(function (im) { im.loading = 'eager'; im.addEventListener('load', fin, { once: true }); im.addEventListener('error', fin, { once: true }); });
        setTimeout(function () { if (!done) { done = true; go(); } }, 1600);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
    /* лениві фото підвантажуємо заздалегідь */
    var pre = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.loading = 'eager'; pre.unobserve(en.target); } });
    }, { rootMargin: '1400px 0px' });
    $$('img[loading="lazy"]', scope).forEach(function (im) { pre.observe(im); });
  };

  /* ---------- Бульбашки при наведенні ---------- */
  K.bubbles = function (el, n) {
    if (!hoverDevice || reduce || !el.animate) return;
    var r = el.getBoundingClientRect();
    for (var i = 0; i < (n || 7); i++) {
      (function (i) {
        var b = document.createElement('span'), s = 8 + Math.random() * 18;
        b.className = 'bub';
        b.style.setProperty('--s', s + 'px');
        b.style.left = (8 + Math.random() * (r.width - 16 - s)) + 'px';
        b.style.top = (r.height * (.45 + Math.random() * .45)) + 'px';
        el.appendChild(b);
        var rise = 50 + Math.random() * 90, drift = (Math.random() - .5) * 30, dur = 700 + Math.random() * 600;
        var a = b.animate([
          { transform: 'translate(0,0) scale(.3)', opacity: 0 },
          { transform: 'translate(' + drift * .4 + 'px,' + (-rise * .3) + 'px) scale(1)', opacity: 1, offset: .25 },
          { transform: 'translate(' + drift + 'px,' + (-rise) + 'px) scale(1)', opacity: 1, offset: .86 },
          { transform: 'translate(' + drift + 'px,' + (-rise - 4) + 'px) scale(1.5)', opacity: 0 }
        ], { duration: dur, delay: i * 55, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' });
        a.onfinish = function () { b.remove(); };
      })(i);
    }
  };
  function bindBubbles() {
    $$('[data-bubbles]').forEach(function (el) {
      var last = 0;
      el.addEventListener('mouseenter', function () {
        var now = Date.now(); if (now - last < 700) return; last = now;
        K.bubbles(el.querySelector('[data-bubbles-in]') || el);
      });
    });
  }

  /* ---------- «Колода»: картки ряду з'являються стопкою й розкладаються на місця ---------- */
  K.deal = function (list) {
    var cards = Array.prototype.slice.call(list);
    if (reduce || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    cards.forEach(function (c) { c.classList.add('deal-wait'); });
    var spring = 'cubic-bezier(.3,1.35,.5,1)';
    function dealRow(row) {
      var n = row.length, rs = row.map(function (c) { return c.getBoundingClientRect(); });
      var mid = (rs[0].left + rs[n - 1].right) / 2;
      /* стопку видно одразу, тому фото вантажимо наперед */
      row.forEach(function (c, k) {
        var r = rs[k], dx = mid - (r.left + r.width / 2), rot = (k - (n - 1) / 2) * 7, img = c.querySelector('img'), chip = c.querySelector('.price-chip');
        var solo = n === 1, side = (cards.indexOf(c) % 2 ? 1 : -1);
        c.classList.remove('deal-wait'); c.classList.add('dealing');
        c.style.zIndex = n - Math.abs(k - (n - 1) / 2) * 2 | 0;
        var a = solo ? c.animate([
          { transform: 'translateX(' + side * 70 + 'px) rotate(' + side * 7 + 'deg) scale(.9)', opacity: 0 },
          { opacity: 1, offset: .35 },
          { transform: 'none', opacity: 1 }
        ], { duration: 820, easing: spring, fill: 'backwards' }) : c.animate([
          { transform: 'translateX(' + dx + 'px) rotate(' + rot + 'deg) scale(.82)', opacity: 0 },
          { transform: 'translateX(' + dx + 'px) rotate(' + rot + 'deg) scale(.94)', opacity: 1, offset: .28, easing: spring },
          { transform: 'none', opacity: 1 }
        ], { duration: 1150, delay: Math.abs(k - (n - 1) / 2) * 90, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'backwards' });
        if (img) img.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        if (chip) chip.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, delay: solo ? 520 : 820, easing: spring, fill: 'backwards' })
          .onfinish = function () { chip.classList.add('go'); };
        a.onfinish = function () { c.classList.remove('dealing'); c.style.zIndex = ''; };
      });
    }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting || !en.target.classList.contains('deal-wait')) return;
        var top = Math.round(en.target.offsetTop);
        var row = cards.filter(function (c) { return c.classList.contains('deal-wait') && Math.abs(c.offsetTop - top) < 4; });
        row.forEach(function (c) { io.unobserve(c); });
        var go = function () { if (row.done) return; row.done = true; requestAnimationFrame(function () { dealRow(row); }); };
        /* фото завантажуємо й розпаковуємо до старту, щоб анімація не смикалась */
        Promise.all(row.map(function (c) {
          var im = c.querySelector('img'); im.loading = 'eager';
          return im.decode ? im.decode().catch(function () {}) : null;
        })).then(go);
        setTimeout(go, 1400);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    cards.forEach(function (c) { io.observe(c); });
  };

  /* ---------- Плавна прокрутка (лише миша/тачпад на ПК) ---------- */
  if (window.Lenis && hoverDevice && !reduce) {
    K.lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.09 });
  }

  /* Прибирання відпрацьованих шарів анімацій (піна, блиск) — прокрутка лишається легкою */
  document.addEventListener('transitionend', function (e) {
    var el = e.target;
    if (el.classList && el.classList.contains('wash') && el.classList.contains('in') && e.pseudoElement === '::after') el.classList.add('washed');
  });
  document.addEventListener('animationend', function (e) {
    var el = e.target, n = e.animationName;
    if (n === 'glare' && el.classList.contains('pol-glare') && el.parentNode) el.parentNode.removeChild(el);
    else if (n === 'shine' && el.classList.contains('shine')) el.classList.remove('go');
    else if (n === 'shine' && el.classList.contains('stp-ph')) el.parentNode.classList.add('shone');
  });

  /* запуск після того, як скрипти сторінки домалювали свої блоки */
  function init() { bindBubbles(); K.reveal(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
