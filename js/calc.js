/* KLARO — калькулятор ціни: розрахунок, «чек» з цифрами-лічильником.
   Працює на сторінці kalkulyator.html (#calc) і в міні-версії на головній (#mini-calc). */
(function () {
  'use strict';
  var K = window.KLARO, CC = K.calc, I = K.icons;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = K.fmt;
  var svcById = function (id) { return CC.services.find(function (s) { return s.id === id; }); };
  var priceRow = function (id) { return K.prices.find(function (p) { return p.id === id; }); };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };

  /* ---------- Розрахунок ---------- */
  /* st: { svc, room, area, kind, sides, items:{}, ex:{} } → { lines, total, min, svcId } */
  K.calcCompute = function (st) {
    var s = svcById(st.svc), lines = [], sum = 0, orderId = s.id;
    if (s.mode === 'rooms') {
      var pr = priceRow(s.id), i = Math.min(st.room, pr.vals.length - 1);
      lines.push({ k: 'base', t: s.full, sub: pr.cols[i], p: pr.vals[i] });
    } else if (s.mode === 'area') {
      var kd = s.kinds.find(function (x) { return x.v === st.kind; }) || s.kinds[0];
      var rate = st.sides === 'one' ? kd.one : kd.both;
      lines.push({ k: 'base', t: s.full, sub: st.area + ' м² × ' + rate + ' грн · ' + kd.t.toLowerCase() + ', ' + (st.sides === 'one' ? 'з одного боку' : 'з двох боків'), p: st.area * rate });
    } else {
      var first = '';
      s.items.forEach(function (it) {
        var n = st.items[it.id] || 0; if (!n) return;
        if (!first) first = it.id;
        lines.push({ k: 'it-' + it.id, t: it.t, sub: n + ' ' + it.unit + ' × ' + fmt(it.price) + ' грн', p: n * it.price });
      });
      orderId = first || 'dyvany';
    }
    if (s.extras) CC.extras.forEach(function (e) {
      var n = st.ex[e.id] || 0; if (!n) return;
      lines.push({ k: 'ex-' + e.id, t: e.t, sub: e.perWin ? n + ' ' + plural(n, 'вікно', 'вікна', 'вікон') : '', p: e.p * n, ex: true });
    });
    lines.forEach(function (l) { sum += l.p; });
    var min = s.min && sum > 0 && sum < s.min ? s.min : 0;
    return { lines: lines, total: Math.max(sum, min), min: min, svc: s, orderId: orderId };
  };

  K.calcNote = function (r) {
    var base = r.lines.filter(function (l) { return !l.ex; }).map(function (l) { return l.t + (l.sub ? ' (' + l.sub + ')' : ''); });
    var ex = r.lines.filter(function (l) { return l.ex; }).map(function (l) { return l.t + (l.sub ? ' — ' + l.sub : ''); });
    return 'Розрахунок з калькулятора: ' + (r.svc.mode === 'items' ? r.svc.full + ': ' : '') + base.join(', ') +
      (ex.length ? '. Додатково: ' + ex.join(', ') : '') + '. Разом від ' + fmt(r.total) + ' грн.';
  };

  /* ---------- Лічильник: кожна цифра — стрічка 0–9, що прокручується ---------- */
  K.Odometer = function (el) {
    el.classList.add('odo');
    el.setAttribute('aria-hidden', 'true');
    var cur = '';
    var strip = function () { var h = '<span class="odo-s">'; for (var i = 0; i < 10; i++) h += '<span>' + i + '</span>'; return h + '</span>'; };
    function set(n) {
      var str = fmt(n);
      if (str === cur) return;
      var cells = $$('.odo-c', el);
      if (str.length !== cur.length) {
        /* нова кількість цифр: будуємо заново, цифри «докручуються» від попередніх */
        var old = cur.replace(/\D/g, '');
        el.innerHTML = str.split('').map(function (ch) {
          return /\d/.test(ch) ? '<span class="odo-c">' + strip() + '</span>' : '<span class="odo-g">' + ch + '</span>';
        }).join('');
        cells = $$('.odo-c', el);
        var dig = str.replace(/\D/g, ''), off = dig.length - old.length;
        cells.forEach(function (c, i) { var o = old[i - off]; c.firstChild.style.transform = 'translateY(' + (-(o ? +o : 0) * 10) + '%)'; });
        void el.offsetWidth;
      }
      var d = str.replace(/\D/g, '');
      cells.forEach(function (c, i) {
        c.firstChild.style.transitionDelay = (reduce ? 0 : (cells.length - 1 - i) * 0.04) + 's';
        c.firstChild.style.transform = 'translateY(' + (-d[i] * 10) + '%)';
      });
      cur = str;
    }
    return { set: set };
  };

  /* ---------- Чек: рядки «допечатуються», зайві згортаються ---------- */
  K.Receipt = function (list) {
    function row(l) {
      var li = document.createElement('li');
      li.className = 'r-line'; li.dataset.k = l.k;
      li.innerHTML = '<div class="r-in"><div class="r-t"><span></span><small></small></div><b></b></div>';
      fill(li, l);
      return li;
    }
    function fill(li, l) {
      $('.r-t span', li).textContent = l.t;
      $('.r-t small', li).textContent = l.sub || '';
      var b = $('b', li), txt = fmt(l.p) + ' грн';
      if (b.textContent && b.textContent !== txt) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
      b.textContent = txt;
    }
    return {
      set: function (lines, first) {
        var have = {};
        $$('.r-line', list).forEach(function (li) { have[li.dataset.k] = li; });
        var keep = {};
        lines.forEach(function (l, i) {
          keep[l.k] = 1;
          var li = have[l.k];
          if (li && !li.classList.contains('out')) { fill(li, l); }
          else {
            if (li) li.remove();
            li = row(l);
            if (!first && !reduce) li.classList.add('new');
          }
          /* порядок як у розрахунку */
          var at = list.children[i];
          if (at !== li) list.insertBefore(li, at || null);
          if (li.classList.contains('new')) { void li.offsetWidth; requestAnimationFrame(function () { li.classList.remove('new'); }); }
        });
        Object.keys(have).forEach(function (k) {
          var li = have[k];
          if (keep[k] || li.classList.contains('out')) return;
          if (reduce) { li.remove(); return; }
          li.classList.add('out');
          li.addEventListener('transitionend', function () { if (li.classList.contains('out')) li.remove(); }, { once: true });
          setTimeout(function () { if (li.parentNode && li.classList.contains('out')) li.remove(); }, 600);
        });
        /* рядки, що згортаються, — у кінець, щоб не плутали порядок */
        $$('.r-line.out', list).forEach(function (li) { list.appendChild(li); });
      }
    };
  };

  /* «Друк» чека при появі на екрані */
  function printOnView(wrap) {
    if (reduce || !('IntersectionObserver' in window)) { wrap.classList.add('printed'); return; }
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      wrap.classList.add('printed');
    }, { threshold: 0.25 });
    io.observe(wrap);
  }

  /* Група чипів, перемальовується при зміні послуги */
  function chipRow(root, opts, val, onPick, label) {
    root.innerHTML = '<div class="chips" role="group"' + (label ? ' aria-label="' + label + '"' : '') + '>' + opts.map(function (o) {
      return '<button type="button" class="chip" data-v="' + o.v + '" aria-pressed="' + (String(o.v) === String(val)) + '">' + o.t + '</button>';
    }).join('') + '</div>';
    $$('.chip', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.chip', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        onPick(b.dataset.v);
      });
    });
  }

  /* Лічильник − n + */
  function stepper(label, val, min, max, step, onCh, unit) {
    var w = document.createElement('div');
    w.className = 'qty';
    w.innerHTML = '<button type="button" class="qty-b" data-d="-1" aria-label="Менше: ' + label + '">−</button>' +
      '<output aria-live="polite"></output><button type="button" class="qty-b" data-d="1" aria-label="Більше: ' + label + '">+</button>';
    var out = $('output', w), v = val;
    function draw() {
      out.textContent = v + (unit ? ' ' + unit : '');
      w.firstChild.disabled = v <= min; w.lastChild.disabled = v >= max;
    }
    $$('.qty-b', w).forEach(function (b) {
      b.addEventListener('click', function () { v = Math.max(min, Math.min(max, v + step * +b.dataset.d)); draw(); onCh(v); });
    });
    draw();
    return w;
  }

  /* =========================================================
     Повний калькулятор (kalkulyator.html)
     ========================================================= */
  var root = $('#calc');
  if (root) (function () {
    var h1 = $('.page-h1');
    if (h1) { K.polishPrep(h1); if (reduce) h1.classList.add('on'); else setTimeout(function () { K.polishRun(h1); }, 120); }
    var q = new URLSearchParams(location.search);
    var st = { svc: svcById(q.get('s')) ? q.get('s') : 'bazove', room: 1, area: 20, kind: 'std', sides: 'both', items: { dyvany: 1, matratsy: 0, kylymy: 0 }, ex: {} };
    var pick = $('#svc-pick'), vol = $('#vol'), volT = $('#vol-t'), exBox = $('#ex'), exStep = $('#st-ex');
    var odo = K.Odometer($('#r-total')), odoBar = K.Odometer($('#bar-total')), rc = K.Receipt($('#r-lines'));
    var minNote = $('#r-min'), srTotal = $('#r-sr');
    var first = true, last;

    /* 1. Послуга */
    var fromTxt = function (s) {
      if (s.mode === 'rooms') return 'від ' + fmt(priceRow(s.id).vals[0]) + ' грн';
      if (s.mode === 'area') return 'від ' + s.kinds[0].one + ' грн/м²';
      return 'від ' + fmt(Math.min.apply(null, s.items.filter(function (i) { return i.unit === 'шт'; }).map(function (i) { return i.price; }))) + ' грн';
    };
    pick.innerHTML = CC.services.map(function (s) {
      return '<button type="button" class="pick" data-v="' + s.id + '" aria-pressed="' + (s.id === st.svc) + '"><span>' + s.name + '</span><small>' + fromTxt(s) + '</small><i aria-hidden="true">' + I.check + '</i></button>';
    }).join('');
    $$('.pick', pick).forEach(function (b) {
      b.addEventListener('click', function () {
        if (st.svc === b.dataset.v) return;
        $$('.pick', pick).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        st.svc = b.dataset.v;
        drawVol(); upd();
      });
    });

    /* 2. Обсяг */
    function drawVol() {
      var s = svcById(st.svc);
      vol.innerHTML = '';
      vol.classList.remove('swap'); void vol.offsetWidth; vol.classList.add('swap');
      if (s.mode === 'rooms') {
        volT.textContent = 'Розмір квартири';
        var pr = priceRow(s.id); st.room = Math.min(st.room, pr.cols.length - 1);
        var box = document.createElement('div'); vol.appendChild(box);
        chipRow(box, pr.cols.map(function (c, i) { return { v: i, t: c }; }), st.room, function (v) { st.room = +v; upd(); }, 'Кількість кімнат');
        var n = document.createElement('p'); n.className = 'c-note';
        n.textContent = 'Кухня, санвузол і коридор уже входять у ціну.' + (pr.note ? ' ' + pr.note : '');
        vol.appendChild(n);
      } else if (s.mode === 'area') {
        volT.textContent = 'Площа вікон';
        var a = s.area;
        var rg = document.createElement('div'); rg.className = 'range';
        rg.innerHTML = '<div class="range-top"><label for="area">Площа скла</label><output id="area-o"></output></div>' +
          '<input type="range" id="area" min="' + a.min + '" max="' + a.max + '" step="' + a.step + '" value="' + st.area + '">' +
          '<div class="range-lim"><span>' + a.min + ' м²</span><span>' + a.max + ' м²</span></div>';
        vol.appendChild(rg);
        var inp = $('input', rg), o = $('output', rg);
        var paint = function () { o.textContent = inp.value + ' м²'; rg.style.setProperty('--p', ((inp.value - a.min) / (a.max - a.min) * 100) + '%'); };
        inp.addEventListener('input', function () { st.area = +inp.value; paint(); upd(); });
        paint();
        var hint = document.createElement('p'); hint.className = 'c-note';
        hint.textContent = 'Стандартне вікно — приблизно 2 м², балконний блок — 3–4 м².';
        vol.appendChild(hint);
        var k1 = document.createElement('div'); k1.className = 'c-sub'; k1.innerHTML = '<span class="f-lab">Тип вікон</span><div></div>'; vol.appendChild(k1);
        chipRow(k1.lastChild, s.kinds.map(function (k) { return { v: k.v, t: k.t }; }), st.kind, function (v) { st.kind = v; upd(); }, 'Тип вікон');
        var k2 = document.createElement('div'); k2.className = 'c-sub'; k2.innerHTML = '<span class="f-lab">Миємо</span><div></div>'; vol.appendChild(k2);
        chipRow(k2.lastChild, [{ v: 'both', t: 'З двох боків' }, { v: 'one', t: 'З одного боку' }], st.sides, function (v) { st.sides = v; upd(); }, 'Сторони');
      } else {
        volT.textContent = 'Що чистимо';
        var ul = document.createElement('div'); ul.className = 'items';
        s.items.forEach(function (it) {
          var r = document.createElement('div'); r.className = 'item';
          r.innerHTML = '<div><b>' + it.t + '</b><small>' + fmt(it.price) + ' грн/' + it.unit + '</small></div>';
          r.appendChild(stepper(it.t, st.items[it.id] || 0, 0, it.max, it.step || 1, function (v) { st.items[it.id] = v; upd(); }, it.unit === 'м²' ? 'м²' : ''));
          ul.appendChild(r);
        });
        vol.appendChild(ul);
        var n2 = document.createElement('p'); n2.className = 'c-note';
        n2.textContent = 'Чистимо на місці, у вас удома. Сушіння — 4–8 годин.';
        vol.appendChild(n2);
      }
      exStep.hidden = !s.extras;
    }

    /* 3. Додатково */
    exBox.innerHTML = '';
    CC.extras.forEach(function (e) {
      var d = document.createElement('div'); d.className = 'ex' + (e.perWin ? ' ex-w' : '');
      d.innerHTML = '<button type="button" class="ex-t" aria-pressed="false"><i aria-hidden="true">' + I.check + '</i><span>' + e.t + '</span><small>від ' + fmt(e.p) + ' грн' + (e.perWin ? ' / вікно' : '') + '</small></button>';
      var b = d.firstChild;
      var sp = null;
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on); d.classList.toggle('on', on);
        st.ex[e.id] = on ? (sp ? sp.v : 1) : 0;
        upd();
      });
      if (e.perWin) {
        sp = { v: 1 };
        var w = stepper(e.t + ', кількість вікон', 1, 1, 12, 1, function (v) { sp.v = v; if (st.ex[e.id]) { st.ex[e.id] = v; upd(); } });
        w.insertAdjacentHTML('afterbegin', '<span class="qty-l">вікон</span>');
        d.appendChild(w);
      }
      exBox.appendChild(d);
    });

    /* Підсумок */
    function upd() {
      var r = K.calcCompute(st); last = r;
      rc.set(r.lines, first);
      $('#r-empty').hidden = r.lines.length > 0;
      odo.set(r.total); odoBar.set(r.total);
      minNote.hidden = !r.min;
      if (r.min) minNote.textContent = 'Мінімальне замовлення для цієї послуги — ' + fmt(r.min) + ' грн.';
      srTotal.textContent = 'Разом від ' + fmt(r.total) + ' гривень';
      $$('[data-calc-order]').forEach(function (b) { b.disabled = !r.lines.length; });
      first = false;
    }
    $$('[data-calc-order]').forEach(function (b) {
      b.addEventListener('click', function () { if (last && last.lines.length) K.openOrder(last.orderId, K.calcNote(last)); });
    });

    var d = new Date();
    $('#r-date').textContent = ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear();
    drawVol(); upd();
    printOnView($('.rc-wrap'));

    /* Телефон: внизу смужка з сумою, поки чек не на екрані */
    var bar = $('#calc-bar');
    if (bar && 'IntersectionObserver' in window) {
      /* смужку ховаємо, коли видно заголовок сторінки, сам чек або підвал */
      var watch = [$('#calc-top'), $('.rc-wrap'), $('.site-foot')].filter(Boolean), seen = new Map();
      var io2 = new IntersectionObserver(function (en) {
        en.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
        var any = false; seen.forEach(function (v) { if (v) any = true; });
        bar.classList.toggle('show', !any);
      });
      watch.forEach(function (w) { seen.set(w, true); io2.observe(w); });
      $('#bar-go').addEventListener('click', function () {
        var y = $('.rc-wrap').getBoundingClientRect().top + scrollY - 90;
        if (K.lenis) K.lenis.scrollTo(y); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      });
    }
  })();

  /* =========================================================
     Міні-калькулятор на головній
     ========================================================= */
  var mini = $('#mini-calc');
  if (mini) (function () {
    var st = { svc: 'bazove', room: 1, ex: {} };
    var quick = ['fridge', 'oven', 'hood', 'micro'];
    var odo = K.Odometer($('#m-total')), rc = K.Receipt($('#m-lines')), last, first = true;
    var svcBox = $('#m-svc'), roomBox = $('#m-room'), exBox = $('#m-ex');
    var rooms = CC.services.filter(function (s) { return s.mode === 'rooms'; });
    chipRow(svcBox, rooms.map(function (s) { return { v: s.id, t: s.name }; }), st.svc, function (v) { st.svc = v; drawRooms(); upd(); }, 'Вид прибирання');
    function drawRooms() {
      var pr = priceRow(st.svc); st.room = Math.min(st.room, pr.cols.length - 1);
      chipRow(roomBox, pr.cols.map(function (c, i) { return { v: i, t: c }; }), st.room, function (v) { st.room = +v; upd(); }, 'Кількість кімнат');
    }
    exBox.innerHTML = '<div class="chips" role="group" aria-label="Додатково">' + quick.map(function (id) {
      var e = CC.extras.find(function (x) { return x.id === id; });
      return '<button type="button" class="chip chip-ex" data-v="' + id + '" aria-pressed="false"><i aria-hidden="true">+</i>' + e.t.replace(' всередині', '') + '</button>';
    }).join('') + '</div>';
    $$('.chip', exBox).forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', on); st.ex[b.dataset.v] = on ? 1 : 0; upd();
      });
    });
    function upd() {
      var r = K.calcCompute(st); last = r;
      rc.set(r.lines, first); odo.set(r.total);
      $('#m-sr').textContent = 'Разом від ' + fmt(r.total) + ' гривень';
      $('#m-full').href = 'kalkulyator.html?s=' + st.svc;
      first = false;
    }
    $('#m-order').addEventListener('click', function () { K.openOrder(last.orderId, K.calcNote(last)); });
    drawRooms(); upd();
    printOnView($('.rc-wrap', mini));
  })();
})();
