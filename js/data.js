/* KLARO — спільні дані: послуги, ціни, контакти (використовуються на всіх сторінках) */
window.KLARO = {
  contacts: {
    phone: '+380 44 390 27 18',
    phoneHref: 'tel:+380443902718',
    email: 'hello@klaro.kyiv.ua',
    address: 'Київ, вул. Антоновича, 48',
    hours: 'Щодня 8:00–21:00',
    telegram: 'https://t.me/klaro_kyiv',
    viber: 'viber://chat?number=%2B380443902718',
    instagram: 'https://instagram.com/klaro.kyiv'
  },

  /* Послуги: url — сторінка послуги, from — ціна «від», unit — одиниця */
  services: [
    { id: 'bazove', name: 'Базове прибирання', short: 'Базове', url: 'bazove.html', from: 2400, unit: 'грн',
      img: 'img/s-bazove.webp', text: 'Пил, підлоги, кухня і санвузол — щоб удома знову дихалось легко.' },
    { id: 'generalne', name: 'Генеральне прибирання', short: 'Генеральне', url: 'generalne.html', from: 6000, unit: 'грн',
      img: 'img/s-generalne.webp', text: 'Від стелі до плінтусів: шафи всередині, техніка, фасади, жир і наліт.' },
    { id: 'pidtrymuyuche', name: 'Підтримуюче прибирання', short: 'Підтримуюче', url: 'pidtrymuyuche.html', from: 1700, unit: 'грн',
      img: 'img/s-pidtrymka.webp', text: 'Регулярно тримаємо чистоту після базового чи генерального.' },
    { id: 'pislya-remontu', name: 'Прибирання після ремонту', short: 'Після ремонту', url: 'pislya-remontu.html', from: 6000, unit: 'грн',
      img: 'img/s-remont.webp', text: 'Будівельний пил, затірка, фарба і скотч — заїжджайте одразу.' },
    { id: 'vikna', name: 'Миття вікон', short: 'Миття вікон', url: 'myttya-vikon.html', from: 160, unit: 'грн/м²',
      img: 'img/s-vikna.webp', text: 'Скло, рами, підвіконня й відливи — без розводів з обох боків.' },
    { id: 'dyvany', name: 'Хімчистка диванів', short: 'Хімчистка диванів', url: 'himchystka-dyvaniv.html', from: 1800, unit: 'грн',
      img: 'img/s-himchystka.webp', text: 'Виводимо плями й запахи, оновлюємо колір тканини.' },
    { id: 'matratsy', name: 'Хімчистка матраців', short: 'Хімчистка матраців', url: 'himchystka-matratsiv.html', from: 1500, unit: 'грн',
      img: 'img/s-matratsy.webp', text: 'Глибоке очищення від пилу, кліщів і слідів — з двох боків.' },
    { id: 'kylymy', name: 'Хімчистка килимів', short: 'Хімчистка килимів', url: 'himchystka-kylymiv.html', from: 100, unit: 'грн/м²',
      img: 'img/s-kylymy.webp', text: 'Чистимо на місці: ворс піднімається, кольори — яскравіші.' },
    { id: 'biznes', name: 'Прибирання для бізнесу', short: 'Для бізнесу', url: 'dlya-biznesu.html', from: 1500, unit: 'грн',
      img: 'img/s-biznes.webp', text: 'Офіси, кафе, магазини й медцентри — у зручний для вас час.' }
  ],

  /* Таблиця цін за кількістю кімнат */
  prices: [
    { id: 'bazove', name: 'Базове', cols: ['Смарт до 30 м²', '1 кімната', '2 кімнати', '3 кімнати', '4 кімнати'],
      vals: [2400, 2800, 3200, 3600, 4000] },
    { id: 'generalne', name: 'Генеральне', cols: ['1 кімната', '2 кімнати', '3 кімнати', '4 кімнати', '5 кімнат'],
      vals: [6000, 6700, 7500, 8300, 9300] },
    { id: 'pidtrymuyuche', name: 'Підтримуюче', cols: ['1 кімната', '2 кімнати', '3 кімнати', '4 кімнати'],
      vals: [1700, 1900, 2200, 2500], note: 'Не частіше ніж раз на 14 днів, після базового або генерального.' },
    { id: 'pislya-remontu', name: 'Після ремонту', cols: ['1 кімната', '2 кімнати', '3 кімнати', '4 кімнати', '5 кімнат'],
      vals: [6000, 6700, 7400, 8100, 8800], note: 'З меблями — до 9800 грн. Мінімальне замовлення — 5000 грн.' }
  ],

  extras: [
    ['Холодильник всередині', '500–600'],
    ['Духова шафа', '550–700'],
    ['Витяжка', '500–600'],
    ['Посудомийна машина', '300–400'],
    ['Мікрохвильовка', '300–400'],
    ['Пральна машина', '350–450'],
    ['Тюль (за вікно)', '300'],
    ['Тюль + штори (за вікно)', '450']
  ]
};

/* Калькулятор: що можна порахувати і як.
   rooms — ціна за кількістю кімнат (з таблиці prices), area — за м², items — поштучно */
window.KLARO.calc = {
  services: [
    { id: 'bazove', name: 'Базове', full: 'Базове прибирання', mode: 'rooms', extras: true },
    { id: 'generalne', name: 'Генеральне', full: 'Генеральне прибирання', mode: 'rooms', extras: true },
    { id: 'pidtrymuyuche', name: 'Підтримуюче', full: 'Підтримуюче прибирання', mode: 'rooms', extras: true },
    { id: 'pislya-remontu', name: 'Після ремонту', full: 'Прибирання після ремонту', mode: 'rooms', extras: true, min: 5000 },
    { id: 'vikna', name: 'Миття вікон', full: 'Миття вікон', mode: 'area', min: 5000,
      area: { min: 5, max: 120, step: 1, def: 20 },
      kinds: [ { v: 'std', t: 'Звичайні', both: 280, one: 160 }, { v: 'pano', t: 'Панорамні', both: 310, one: 180 } ] },
    { id: 'himchystka', name: 'Хімчистка меблів', full: 'Хімчистка меблів', mode: 'items',
      items: [ { id: 'dyvany', t: 'Диван', unit: 'шт', price: 1800, max: 6 },
               { id: 'matratsy', t: 'Матрац', unit: 'шт', price: 1500, max: 6 },
               { id: 'kylymy', t: 'Килим', unit: 'м²', price: 100, max: 60, step: 2 } ] }
  ],
  /* додаткові послуги: ціна «від» (нижня межа з таблиці), perWin — за кожне вікно */
  extras: [
    { id: 'fridge', t: 'Холодильник всередині', p: 500 },
    { id: 'oven', t: 'Духова шафа', p: 550 },
    { id: 'hood', t: 'Витяжка', p: 500 },
    { id: 'dish', t: 'Посудомийна машина', p: 300 },
    { id: 'micro', t: 'Мікрохвильовка', p: 300 },
    { id: 'wash', t: 'Пральна машина', p: 350 },
    { id: 'tul', t: 'Тюль', p: 300, perWin: true },
    { id: 'tulsh', t: 'Тюль + штори', p: 450, perWin: true }
  ]
};

/* Логотип — одна розмітка для шапки, заставки й підвалу (розміри в em) */
window.KLARO.logoHTML = '<span class="logo-w">KLAR<span class="logo-o">O<svg class="logo-spark" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.9 6.4 3.6 9.1 10 10-6.4.9-9.1 3.6-10 10-.9-6.4-3.6-9.1-10-10C6.4 9.1 9.1 6.4 10 0z"/></svg></span></span>';

/* Формат ціни: 2400 → «2 400» (нерозривний пробіл) */
window.KLARO.fmt = function (n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};
