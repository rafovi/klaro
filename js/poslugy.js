/* KLARO — сторінка «Послуги та ціни»: усі послуги картками й усі таблиці цін. */
(function () {
  'use strict';
  var K = window.KLARO, I = K.icons, fmt = K.fmt;
  var main = document.getElementById('all');
  if (!main) return;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svc = function (id) { return K.services.find(function (s) { return s.id === id; }); };
  var row = function (n, v, u) { return '<div class="p-row"><span>' + n + '</span><span class="shine"><b><small>від</small>' + fmt(v) + ' ' + u + '</b></span></div>'; };
  function card(id, title, rows, note, d) {
    var s = svc(id);
    return '<div class="p-card pc rv" data-d="' + d + '"><div class="pc-h"><h3>' + title + '</h3>' +
      (s ? '<a class="arrow-c" href="' + s.url + '" aria-label="Детальніше: ' + s.name + '">' + I.arrow + '</a>' : '') + '</div>' +
      '<div class="p-rows">' + rows + '</div>' + (note ? '<p class="p-note">' + note + '</p>' : '') + '</div>';
  }
  var cards = K.prices.map(function (p, i) {
    return card(p.id, svc(p.id).name, p.cols.map(function (c, k) { return row(c, p.vals[k], 'грн'); }).join(''), p.note, i % 3);
  });
  cards.push(card('vikna', 'Миття вікон', row('З двох боків', 280, 'грн/м²') + row('З одного боку', 160, 'грн/м²') + row('Панорамні, з двох боків', 310, 'грн/м²') + row('Панорамні, з одного боку', 180, 'грн/м²'), 'Мінімальне замовлення — 5 000 грн.', 1));
  cards.push(card('dyvany', 'Хімчистка меблів', row('Диван', 1800, 'грн') + row('Матрац', 1500, 'грн') + row('Килим', 100, 'грн/м²'), 'Чистимо на місці, у вас удома.', 2));
  cards.push(card('biznes', 'Для бізнесу', row('Офіси', 1500, 'грн') + row('Кафе, магазини, медцентри', 2300, 'грн') + row('Торгові центри', 30, 'грн/м²'), 'Договір і закриваючі документи.', 0));
  cards.push('<div class="p-card extras pc rv" data-d="1"><h3>Додаткові послуги</h3><p>Додаються до будь-якого прибирання.</p><ul>' +
    K.extras.map(function (e) { return '<li><span>' + e[0] + '</span><b>' + e[1] + ' грн</b></li>'; }).join('') + '</ul></div>');

  main.innerHTML =
    '<section class="sec calc-page">' +
      '<div class="wrap">' +
        '<div class="sec-top">' +
          '<div><nav class="crumbs" aria-label="Ви тут"><a href="index.html">Головна</a><span>/</span><b aria-current="page">Послуги та ціни</b></nav>' +
          '<h1 class="h2 page-h1 polish">Послуги та <em>ціни</em></h1></div>' +
          '<p>9 послуг для дому й бізнесу. Ціни «від» — для стандартного стану; кухня, санвузол і коридор уже входять у вартість прибирання.</p>' +
        '</div>' +
        '<div class="svc-grid" id="all-svc"></div>' +
      '</div>' +
    '</section>' +
    '<section class="sec sec-white" id="usi-ciny">' +
      '<div class="wrap">' +
        '<div class="sec-top"><div><p class="kicker rv">Ціни</p><h2 class="h2 polish">Усі ціни <em>на одній</em> сторінці</h2></div>' +
          '<a class="btn btn-dark rv" data-d="2" href="kalkulyator.html">Порахувати своє</a></div>' +
        '<div class="pc-grid">' + cards.join('') + '</div>' +
      '</div>' +
    '</section>';

  document.getElementById('all-svc').innerHTML = K.services.map(function (s) {
    return '<a class="svc" href="' + s.url + '" data-bubbles>' +
      '<div class="svc-ph" data-bubbles-in><img src="' + s.img + '" alt="' + s.name + '" loading="lazy"></div>' +
      '<div class="svc-b"><h3>' + s.name + '</h3><p>' + s.text + '</p>' +
      '<div class="svc-f"><span class="price-chip shine">від&nbsp;<b>' + fmt(s.from) + '</b>&nbsp;' + s.unit + '</span>' +
      '<span class="arrow-c">' + I.arrow + '</span></div></div></a>';
  }).join('');
  K.deal($$('#all-svc .svc'));

  var h1 = main.querySelector('.page-h1');
  K.polishPrep(h1);
  if (reduce) h1.classList.add('on'); else setTimeout(function () { K.polishRun(h1); }, 120);
})();
