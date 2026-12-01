/* Globfinex demo: общие данные и функции. Данные хранятся в localStorage браузера. */
var GLF = (function () {
  var KEY = 'glf_demo_v2';
  var REGIONS = [['AG', 'Ашхабад'], ['AH', 'Ахалский велаят'], ['BN', 'Балканский велаят'], ['DZ', 'Дашогузский велаят'], ['LB', 'Лебапский велаят'], ['MR', 'Марыйский велаят']];
  var PHONE_RE = /^\+993(6[1-5]|7[12])\d{6}$/;
  var mem = null;

  function ago(days, hour) { var x = new Date(Date.now() - days * 864e5); x.setHours(hour == null ? 11 : hour, 0, 0, 0); return x.toISOString(); }

  function seed() {
    var c = function (id, code, name, phone, email, region, city, login) { return { id: id, code: code, name: name, phone: phone, email: email, region: region, city: city, login: login, pass: '123456', created: ago(70 - id.length * 5) }; };
    var clients = [
      c('c1', 'GLFAG0482', 'Аманов Мерген', '+99365123456', 'mergen@example.com', 'AG', 'Ашхабад', 'mergen'),
      c('c2', 'GLFMR1937', 'Байрамова Огулджан', '+99362345678', 'ogul@example.com', 'MR', 'Мары', 'ogul'),
      c('c3', 'GLFLB5520', 'Сапаров Довлет', '+99364987654', 'dovlet@example.com', 'LB', 'Туркменабат', 'dovlet'),
      c('c4', 'GLFDZ0315', 'Гурбанова Айна', '+99361555777', 'aina@example.com', 'DZ', 'Дашогуз', 'aina'),
      c('c5', 'GLFAG7741', 'Нурыев Сердар', '+99371222333', 'serdar@example.com', 'AG', 'Ашхабад', 'serdar')
    ];
    clients[0].erkCode = 'E377676'; clients[1].erkCode = 'E512094';
    var ev = function (d, t, fin) { return { at: ago(d), text: t, final: !!fin }; };
    var full = function (d0) { return [ev(d0, 'Принят на склад в Китае (Иу)'), ev(d0 - 3, 'Отправлен из Китая'), ev(d0 - 9, 'Прошёл границу'), ev(d0 - 14, 'Прибыл в пункт выдачи (Ашхабад)', true)]; };
    var tracker = {
      'YT2611000101': full(30),
      'YT2611000233': full(22),
      'SF1489002375': [ev(12, 'Принят на склад в Китае (Гуанчжоу)'), ev(9, 'Отправлен из Китая')],
      'JT3020118845': full(20),
      'JT3020118846': full(20),
      'YT2611000412': full(26),
      'YT2611000555': full(35),
      'SF1489003001': [ev(6, 'Принят на склад в Китае (Иу)'), ev(3, 'Отправлен из Китая'), ev(1, 'Прошёл границу')],
      'YT2611000690': full(24),
      'YT2611000777': [],
      'YT2611000888': full(25)
    };
    var p = function (track, places, weight, volume, rec) { return { track: track, places: places, weight: weight, volume: volume, receivedAt: rec == null ? null : ago(rec, 15) }; };
    var pay = function (d, amount, cur) { return { at: ago(d, 14), amount: amount, currency: cur }; };
    var o = function (code, cid, created, desc, parcels, delivery, buyout, payments, issued, notes) {
      return { code: code, clientId: cid, created: ago(created, 10), description: desc, parcels: parcels, delivery: delivery, buyout: buyout, payments: payments, issuedAt: issued == null ? null : ago(issued, 16), notes: notes || '' };
    };
    var orders = [
      o('GLFAG0482-0005', 'c1', 34, 'Детская одежда', [p('YT2611000101', 2, 4.2, 0.03, 12)], { amount: 34, currency: 'USD' }, null, [pay(10, 34, 'USD')], 10),
      o('GLFAG0482-0006', 'c1', 28, 'Кроссовки Nike, 2 пары', [p('YT2611000412', 1, 2.5, 0.02, 1)], { amount: 120, currency: 'TMT' }, { enabled: true, details: 'Кроссовки Nike Air, 2 пары, размеры 42 и 43', amount: 850, currency: 'CNY' }, [pay(27, 850, 'CNY')], null),
      o('GLFAG0482-0007', 'c1', 14, 'Чехлы и аксессуары для телефона', [p('YT2611000233', 1, 1.1, 0.01, null), p('SF1489002375', 1, 0.8, 0.01, null)], { amount: 18, currency: 'USD' }, null, [], null),
      o('GLFMR1937-0001', 'c2', 22, 'Текстиль для дома', [p('JT3020118845', 3, 18.4, 0.12, null), p('JT3020118846', 2, 11.0, 0.08, null)], { amount: 260, currency: 'TMT' }, null, [pay(21, 260, 'TMT')], null),
      o('GLFMR1937-0002', 'c2', 2, 'Посуда', [p('YT2611000777', 1, 6.0, 0.05, null)], { amount: 75, currency: 'TMT' }, null, [], null, 'Посылка ещё не поступила к подрядчику'),
      o('GLFLB5520-0001', 'c3', 38, 'Автозапчасти', [p('YT2611000555', 4, 32.0, 0.21, 2)], { amount: 45, currency: 'USD' }, null, [], null),
      o('GLFLB5520-0002', 'c3', 33, 'Инструменты', [p('YT2611000690', 1, 7.5, 0.04, 8)], { amount: 300, currency: 'TMT' }, null, [], 6),
      o('GLFDZ0315-0001', 'c4', 8, 'Косметика', [p('SF1489003001', 1, 3.2, 0.02, null)], { amount: 22, currency: 'USD' }, { enabled: true, details: 'Набор уходовой косметики, ссылка на 1688', amount: 410, currency: 'CNY' }, [pay(7, 410, 'CNY'), pay(7, 10, 'USD')], null),
      o('GLFAG7741-0001', 'c5', 27, 'Светильники', [p('YT2611000888', 2, 9.6, 0.09, 3)], { amount: 40, currency: 'USD' }, null, [pay(26, 40, 'USD')], null)
    ];
    var products = [
      { id: 'p1', title: 'Детские комбинезоны, зима', description: 'Размеры 80–122, несколько расцветок. Под заказ из Китая.', price: 290, currency: 'TMT', photos: [], video: '' },
      { id: 'p2', title: 'Беспроводные наушники', description: 'Шумоподавление, до 30 часов работы. Под заказ.', price: 35, currency: 'USD', photos: [], video: '' },
      { id: 'p3', title: 'Органайзеры для кухни', description: 'Набор из 6 контейнеров. Под заказ.', price: 120, currency: 'TMT', photos: [], video: '' }
    ];
    var requests = [{ id: 'r1', phone: '+99364987654', login: 'dovlet', newPass: 'dovlet2026', at: ago(0, 9), status: 'new' }];
    return { v: 2, clients: clients, tracker: tracker, orders: orders, products: products, requests: requests, chats: seedChats(), currencies: ['TMT', 'USD', 'CNY'], warehouse: { name: 'Склад Иу (Китай)', address: '[АДРЕС СКЛАДА НА КИТАЙСКОМ]', phone: '[ТЕЛЕФОН СКЛАДА]' } };
  }
  function seedChats() {
    var m = function (d, h, from, text) { var x = new Date(Date.now() - d * 864e5); x.setHours(h, 0, 0, 0); return { at: x.toISOString(), from: from, text: text }; };
    return {
      c1: { unreadOp: 1, unreadClient: 0, msgs: [m(1, 10, 'client', 'Здравствуйте! Когда придёт заказ GLFAG0482-0007?'), m(1, 10, 'bot', 'Заказ GLFAG0482-0007 — в пути: одна посылка уже на складе в Ашхабаде, вторая прошла отправку из Китая. Как только обе будут в пункте выдачи, пришлём уведомление.'), m(0, 9, 'client', 'Спасибо. А можно забрать первую посылку отдельно?')] },
      c3: { unreadOp: 0, unreadClient: 1, msgs: [m(2, 15, 'client', 'Сколько я должен за инструменты?'), m(2, 15, 'bot', 'По заказу GLFLB5520-0002 остаток к оплате: 300 TMT.'), m(2, 16, 'op', 'Довлет, оплату можно внести в пункте выдачи в любой рабочий день. Ждём вас!')] }
    };
  }

  function load() {
    if (mem) return mem;
    try { var s = localStorage.getItem(KEY); if (s) { mem = JSON.parse(s); if (!mem.chats) { mem.chats = seedChats(); save(); } if (!mem.erkSeeded) { mem.erkSeeded = 1; mem.clients.forEach(function (c) { if (c.id === 'c1' && !c.erkCode) c.erkCode = 'E377676'; if (c.id === 'c2' && !c.erkCode) c.erkCode = 'E512094'; }); save(); } return mem; } } catch (e) {}
    mem = seed(); save(); return mem;
  }

  /* ---------- Чат: автоответчик (демо вместо ИИ) и операторы ---------- */
  function chatOf(cid) { var db = load(); if (!db.chats[cid]) db.chats[cid] = { unreadOp: 0, unreadClient: 0, msgs: [] }; return db.chats[cid]; }
  function botReply(cid, text) {
    var t = String(text).toLowerCase(), c = client(cid), list = ordersOf(cid).filter(function (o) { return !o.issuedAt; });
    if (/склад|адрес/.test(t)) { var w = load().warehouse; return 'Адрес склада в Китае: ' + w.address + ', получатель: ' + c.code + ' ' + c.name + ', тел. ' + w.phone + '. Полный адрес с кнопкой копирования — в разделе «Склад».'; }
    if (/оплат|долг|сколько|стоим|цена/.test(t)) {
      var debts = ordersOf(cid).filter(function (o) { return !totals(o).isPaid; });
      if (!debts.length) return 'По вашим заказам задолженности нет.';
      return 'Остаток к оплате: ' + debts.map(function (o) { return o.code + ' — ' + moneyMap(totals(o).rest); }).join('; ') + '.';
    }
    if (/груз|заказ|статус|где|когда|посылк|трек/.test(t)) {
      if (!list.length) return 'Сейчас у вас нет активных заказов.';
      return 'Ваши активные заказы: ' + list.map(function (o) { return o.code + ' — ' + status(o).text.toLowerCase(); }).join('; ') + '. Подробности — в разделе «Мои грузы».';
    }
    if (/оператор|человек|сотрудник|менеджер/.test(t)) return 'Передал разговор оператору. Он ответит здесь в рабочее время.';
    return 'Спасибо за сообщение! Я передал его оператору — он ответит здесь. Я могу сразу подсказать статус заказа, адрес склада или сумму к оплате.';
  }
  function sendClient(cid, text) { var ch = chatOf(cid), now = new Date().toISOString(); ch.msgs.push({ at: now, from: 'client', text: text }); ch.msgs.push({ at: now, from: 'bot', text: botReply(cid, text) }); ch.unreadOp++; save(); }
  function sendOp(cid, text) { var ch = chatOf(cid); ch.msgs.push({ at: new Date().toISOString(), from: 'op', text: text }); ch.unreadClient++; ch.unreadOp = 0; save(); }
  function chatHtml(msgs, viewer) {
    if (!msgs.length) return '<div class="muted" style="text-align:center;padding:20px">Сообщений пока нет. Задайте вопрос — помощник ответит сразу.</div>';
    var who = { client: viewer === 'client' ? 'Вы' : 'Клиент', bot: 'Помощник (автоответ)', op: viewer === 'client' ? 'Оператор Globfinex' : 'Оператор' };
    return msgs.map(function (m) { var mine = (viewer === 'client' && m.from === 'client') || (viewer === 'op' && m.from !== 'client'); return '<div class="bub ' + (mine ? 'me' : '') + (m.from === 'bot' ? ' bot' : '') + '"><div class="who">' + esc(who[m.from]) + ' · ' + fdate(m.at, true) + '</div>' + esc(m.text) + '</div>'; }).join('');
  }
  function reload() { mem = null; return load(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function reset() { mem = seed(); save(); }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  function fdate(iso, withTime) { if (!iso) return '—'; var d = new Date(iso); var p2 = function (n) { return (n < 10 ? '0' : '') + n; }; var s = p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear(); return withTime ? s + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) : s; }
  function money(n) { var v = Math.round(n * 100) / 100; return String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function normPhone(v) { var d = String(v || '').replace(/\D/g, ''); if (d.indexOf('993') === 0) d = d.slice(3); if (d.length === 9 && d[0] === '8') d = d.slice(1); return '+993' + d; }
  function phoneOk(v) { return PHONE_RE.test(normPhone(v)); }
  function fmtPhone(p) { var d = p.replace('+993', ''); return '+993 ' + d.slice(0, 2) + ' ' + d.slice(2, 4) + ' ' + d.slice(4, 6) + ' ' + d.slice(6); }
  function regionName(code) { for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i][0] === code) return REGIONS[i][1]; return code; }

  function client(id) { var db = load(); for (var i = 0; i < db.clients.length; i++) if (db.clients[i].id === id) return db.clients[i]; return null; }
  function clientByCode(code) { var db = load(); code = String(code || '').trim().toUpperCase(); for (var i = 0; i < db.clients.length; i++) if (db.clients[i].code === code) return db.clients[i]; return null; }
  function order(code) { var db = load(); code = String(code || '').trim().toUpperCase(); for (var i = 0; i < db.orders.length; i++) if (db.orders[i].code === code) return db.orders[i]; return null; }
  function ordersOf(cid) { return load().orders.filter(function (o) { return o.clientId === cid; }).sort(function (a, b) { return a.created < b.created ? 1 : -1; }); }
  /* Поиск по нашему коду заказа или трек-номеру подрядчика */
  /* Клиент по отсканированному коду: код ERK (QR с наклейки поставщика, например E377676), наш код GLF… или прежний код */
  function clientByScan(code) {
    code = String(code || '').trim().toUpperCase(); if (!code) return null;
    var m = code.match(/\bE\d{4,8}\b/); var erk = m ? m[0] : code;
    return load().clients.filter(function (c) { return (c.erkCode && c.erkCode.toUpperCase() === erk) || c.code === code || (c.codeHistory || []).some(function (h) { return h.code === code; }); })[0] || null;
  }
  function findByAnyCode(code) {
    code = String(code || '').trim().toUpperCase(); if (!code) return null;
    var o = order(code); if (o) return { order: o, parcel: null };
    var db = load();
    for (var i = 0; i < db.orders.length; i++) for (var j = 0; j < db.orders[i].parcels.length; j++) if (db.orders[i].parcels[j].track.toUpperCase() === code) return { order: db.orders[i], parcel: db.orders[i].parcels[j] };
    return null;
  }
  function nextOrderCode(cid) {
    var c = client(cid); var max = 0;
    load().orders.forEach(function (o) { if (o.clientId === cid) { var n = parseInt(o.code.split('-')[1], 10); if (n > max) max = n; } });
    var s = String(max + 1); while (s.length < 4) s = '0' + s; return c.code + '-' + s;
  }
  function newClientCode(region) {
    var db = load(), code;
    do { var n = String(Math.floor(Math.random() * 10000)); while (n.length < 4) n = '0' + n; code = 'GLF' + region + n; } while (db.clients.some(function (c) { return c.code === code; }));
    return code;
  }

  /* Трекинг подрядчика (в демо — локальные данные вместо API) */
  function trackEvents(track) { var t = load().tracker[track]; return t || []; }
  function parcelArrived(p) { return trackEvents(p.track).some(function (e) { return e.final; }); }

  /* Посылка выдана: своя отметка или (для старых данных) отметка всего заказа */
  function parcelIssued(o, p) { return !!(p.issuedAt || o.issuedAt); }
  function readyParcels(o) { return o.parcels.filter(function (p) { return p.receivedAt && !parcelIssued(o, p); }); }
  function status(o) {
    if (o.issuedAt) return { key: 'issued', text: 'Выдан', cls: 'b-ok' };
    var iss = o.parcels.filter(function (p) { return p.issuedAt; }).length;
    if (iss > 0) return { key: 'partialIssued', text: 'Выдан частично · ' + iss + ' из ' + o.parcels.length, cls: 'b-blue' };
    var rec = o.parcels.filter(function (p) { return p.receivedAt; }).length;
    if (rec === o.parcels.length && rec > 0) return { key: 'received', text: 'В пункте выдачи', cls: 'b-blue' };
    if (rec > 0) return { key: 'partial', text: 'Принят частично', cls: 'b-blue' };
    if (o.parcels.length && o.parcels.every(parcelArrived)) return { key: 'arrived', text: 'На складе в Ашхабаде', cls: 'b-way' };
    if (o.parcels.some(function (p) { return trackEvents(p.track).length; })) return { key: 'transit', text: 'В пути', cls: 'b-way' };
    return { key: 'created', text: 'Заказ создан', cls: 'b-gray' };
  }

  function totals(o) {
    var due = {}, paid = {};
    var add = function (m, cur, a) { m[cur] = (m[cur] || 0) + Number(a || 0); };
    if (o.delivery && o.delivery.amount) add(due, o.delivery.currency, o.delivery.amount);
    if (o.buyout && o.buyout.enabled && o.buyout.amount) add(due, o.buyout.currency, o.buyout.amount);
    o.payments.forEach(function (p) { add(paid, p.currency, p.amount); });
    var rest = {}, isPaid = true;
    Object.keys(due).forEach(function (cur) { var r = due[cur] - (paid[cur] || 0); if (r > 0.004) { rest[cur] = r; isPaid = false; } });
    return { due: due, paid: paid, rest: rest, isPaid: isPaid };
  }
  function moneyMap(m) { var k = Object.keys(m); if (!k.length) return '—'; return k.map(function (cur) { return money(m[cur]) + ' ' + cur; }).join(' + '); }
  function payStatus(o) { var t = totals(o); return t.isPaid ? { text: 'Оплачен', cls: 'b-ok' } : { text: 'Ожидает оплаты', cls: 'b-bad' }; }

  /* Единая лента: финальная точка подрядчика показывается как «Прибыл на склад в Ашхабаде» (предпоследний этап) */
  function timeline(o) {
    var items = [{ at: o.created, text: 'Заказ создан', sub: 'Globfinex', kind: 'ours' }];
    var multi = o.parcels.length > 1;
    o.parcels.forEach(function (p, i) {
      var label = multi ? 'Посылка ' + (i + 1) + ' из ' + o.parcels.length : '';
      trackEvents(p.track).forEach(function (e) {
        items.push({ at: e.at, text: e.final ? 'Прибыл на склад в Ашхабаде' : e.text, sub: label, kind: 'ext' });
      });
      if (p.receivedAt) items.push({ at: p.receivedAt, text: 'Принят в пункте выдачи Globfinex', sub: label, kind: 'ours' });
    });
    var anyP = false;
    o.parcels.forEach(function (p, i) { if (p.issuedAt) { anyP = true; items.push({ at: p.issuedAt, text: 'Выдан клиенту', sub: multi ? 'Посылка ' + (i + 1) + ' из ' + o.parcels.length : '', kind: 'ours' }); } });
    if (o.issuedAt && !anyP) items.push({ at: o.issuedAt, text: 'Выдан клиенту', sub: '', kind: 'ours' });
    items.sort(function (a, b) { return a.at < b.at ? -1 : 1; });
    var st = status(o).key, next = [];
    if (st !== 'issued') {
      if (st !== 'received' && !(st === 'partialIssued' && o.parcels.every(function (p) { return p.receivedAt; }))) next.push('Принят в пункте выдачи Globfinex');
      next.push(st === 'partialIssued' ? 'Выданы остальные посылки' : 'Выдан клиенту');
      if (['created', 'transit'].indexOf(st) >= 0) next.unshift('Прибыл на склад в Ашхабаде');
    }
    return { items: items, next: next };
  }

  function timelineHtml(o, reverse) {
    var t = timeline(o), list = t.items.slice();
    var h = '<ol class="tl">';
    list.forEach(function (it) { h += '<li><span class="dot' + (it.kind === 'ours' ? ' ours' : '') + '"></span><div><b>' + esc(it.text) + '</b><div class="muted">' + fdate(it.at, true) + (it.sub ? ' · ' + esc(it.sub) : '') + (it.kind === 'ext' ? ' · данные подрядчика' : '') + '</div></div></li>'; });
    t.next.forEach(function (n) { h += '<li><span class="dot off"></span><div><b class="off-t">' + esc(n) + '</b></div></li>'; });
    return h + '</ol>';
  }

  function sumParcels(o) { var r = { places: 0, weight: 0, volume: 0 }; o.parcels.forEach(function (p) { r.places += Number(p.places || 0); r.weight += Number(p.weight || 0); r.volume += Number(p.volume || 0); }); return r; }

  /* Штрих-код (Code128) и QR через подключённые библиотеки; без них — просто текст */
  function barcodeSvg(text) {
    try { var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); JsBarcode(el, text, { format: 'CODE128', height: 56, width: 1.6, fontSize: 13, margin: 0, displayValue: true }); return el.outerHTML; } catch (e) { return '<div style="font:700 16px monospace">' + esc(text) + '</div>'; }
  }
  function qrSvg(text, cell) {
    try { var q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag(cell || 3, 0); } catch (e) { return ''; }
  }

  /* Документ выдачи (чек / счёт) */
  function receiptHtml(orders, cl, docNo, at, items) {
    var due = {}, paid = {}, rows = '';
    orders.forEach(function (o) {
      var tracks = items && items[o.code], ps = tracks ? o.parcels.filter(function (p) { return tracks.indexOf(p.track) >= 0; }) : o.parcels;
      var s = sumParcels({ parcels: ps }), t = totals(o), part = ps.length < o.parcels.length;
      Object.keys(t.due).forEach(function (k) { due[k] = (due[k] || 0) + t.due[k]; });
      Object.keys(t.paid).forEach(function (k) { paid[k] = (paid[k] || 0) + t.paid[k]; });
      rows += '<tr><td>' + esc(o.code) + '</td><td>' + esc(o.description) + '<div style="color:#666">' + (part ? 'выдано посылок: ' + ps.length + ' из ' + o.parcels.length + ' (частичная выдача)' : 'посылок: ' + o.parcels.length) + '<br>' + ps.map(function (p) { return esc(p.track); }).join(', ') + '</div></td><td>' + s.places + '</td><td>' + money(s.weight) + '</td><td>' + money(s.volume) + '</td><td>' + (o.delivery && o.delivery.amount ? money(o.delivery.amount) + ' ' + o.delivery.currency : '—') + '</td><td>' + (o.buyout && o.buyout.enabled ? money(o.buyout.amount) + ' ' + o.buyout.currency : '—') + '</td></tr>';
    });
    var rest = {}, ok = true;
    Object.keys(due).forEach(function (k) { var r = due[k] - (paid[k] || 0); if (r > 0.004) { rest[k] = r; ok = false; } });
    return '<div class="doc print-area">' +
      '<div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start"><div><div style="font-size:20px;font-weight:800;color:#1A2B6D">Globfinex</div><div style="color:#666">Доставка Китай → Туркменистан<br>[РЕКВИЗИТЫ КОМПАНИИ]</div></div>' +
      '<div style="text-align:right"><div style="font-size:16px;font-weight:800">Документ выдачи № ' + esc(docNo) + '</div><div>' + fdate(at, true) + '</div></div></div>' +
      '<hr style="border:0;border-top:1px solid #ddd;margin:16px 0">' +
      '<div><b>Клиент:</b> ' + esc(cl.name) + ' · код ' + esc(cl.code) + '<br><b>Телефон:</b> ' + esc(fmtPhone(cl.phone)) + ' · <b>Email:</b> ' + esc(cl.email) + '<br><b>Город:</b> ' + esc(cl.city) + ', ' + esc(regionName(cl.region)) + '</div>' +
      '<table style="width:100%;border-collapse:collapse;margin-top:14px"><thead><tr><th>Заказ</th><th>Описание</th><th>Мест</th><th>Вес, кг</th><th>Объём, м³</th><th>Доставка</th><th>Выкуп</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="margin-top:14px;display:grid;grid-template-columns:auto 1fr;gap:4px 14px;max-width:460px"><b>Итого к оплате:</b><span>' + moneyMap(due) + '</span><b>Оплачено:</b><span>' + moneyMap(paid) + '</span><b>Остаток:</b><span>' + (ok ? '0' : moneyMap(rest)) + '</span><b>Статус оплаты:</b><span>' + (ok ? 'Оплачен' : 'Ожидает оплаты') + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;gap:24px;margin-top:36px"><div>Выдал: ____________ (оператор)</div><div>Получил: ____________ ' + esc(cl.name) + '</div></div>' +
      '<div style="margin-top:18px;display:flex;align-items:center;gap:12px;color:#666">' + qrSvg(docNo, 2) + '<span>Документ сформирован системой Globfinex (демо). Не является фискальным чеком.</span></div>' +
      '</div>';
  }

  /* Выдача посылок одним документом: items = { кодЗаказа: [трек, ...] } */
  function issueParcels(cid, items) {
    var db = load(), now = new Date().toISOString(), seq = (db.issues || []).length + 1, s = String(seq); while (s.length < 4) s = '0' + s;
    var doc = { no: 'R-' + now.slice(2, 10).replace(/-/g, '') + '-' + s, at: now, clientId: cid, items: items };
    Object.keys(items).forEach(function (code) {
      var o = order(code); o.parcels.forEach(function (p) { if (items[code].indexOf(p.track) >= 0) p.issuedAt = now; });
      if (o.parcels.every(function (p) { return p.issuedAt; })) o.issuedAt = now;
    });
    if (!db.issues) db.issues = []; db.issues.push(doc); save(); return doc;
  }
  function issuesOf(code) {
    var o = order(code); if (!o) return [];
    var list = (load().issues || []).filter(function (d) { return d.items[code]; });
    if (!list.length && o.issuedAt) list = [{ no: code.replace('GLF', 'R-'), at: o.issuedAt, clientId: o.clientId, items: (function () { var m = {}; m[code] = o.parcels.map(function (p) { return p.track; }); return m; })() }];
    return list;
  }
  function issueDocHtml(doc) { return receiptHtml(Object.keys(doc.items).map(order), client(doc.clientId), doc.no, doc.at, doc.items); }

  /* ---------- Медиа витрины (фото и видео) — хранятся локально, без внешних ссылок.
     В демо — в IndexedDB этого браузера; в рабочей версии — в хранилище на нашем сервере. ---------- */
  var mediaDb = null, mediaUrls = {};
  function idb() {
    if (mediaDb) return mediaDb;
    mediaDb = new Promise(function (res, rej) { var r = indexedDB.open('glf_media', 1); r.onupgradeneeded = function () { r.result.createObjectStore('files'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; });
    return mediaDb;
  }
  function mediaPut(file) {
    var id = 'm' + Date.now() + Math.floor(Math.random() * 1e6);
    return idb().then(function (d) { return new Promise(function (res, rej) { var tx = d.transaction('files', 'readwrite'); tx.objectStore('files').put({ blob: file, type: file.type, name: file.name, size: file.size }, id); tx.oncomplete = function () { res(id); }; tx.onerror = function () { rej(tx.error); }; tx.onabort = function () { rej(tx.error || new Error('Нет места для файла')); }; }); });
  }
  function mediaUrl(id) {
    if (mediaUrls[id]) return Promise.resolve(mediaUrls[id]);
    return idb().then(function (d) { return new Promise(function (res) { var r = d.transaction('files').objectStore('files').get(id); r.onsuccess = function () { var v = r.result; if (!v) return res(''); mediaUrls[id] = URL.createObjectURL(v.blob); res(mediaUrls[id]); }; r.onerror = function () { res(''); }; }); });
  }
  function mediaDel(ids) {
    ids = (ids || []).filter(Boolean); if (!ids.length) return Promise.resolve();
    return idb().then(function (d) { var tx = d.transaction('files', 'readwrite'); ids.forEach(function (id) { tx.objectStore('files').delete(id); if (mediaUrls[id]) { URL.revokeObjectURL(mediaUrls[id]); delete mediaUrls[id]; } }); });
  }
  /* Подставляет локальные файлы в элементы с data-media — только когда они подходят к экрану (ленивая загрузка) */
  var mediaObs = null;
  function loadMediaEl(el) {
    var id = el.getAttribute('data-media'); if (!id) return; el.removeAttribute('data-media');
    mediaUrl(id).then(function (u) { if (u) el.src = u; else el.alt = 'Файл недоступен в этом браузере'; });
  }
  function hydrateMedia(root) {
    var list = (root || document).querySelectorAll('[data-media]');
    if (!('IntersectionObserver' in window)) { list.forEach(loadMediaEl); return; }
    if (!mediaObs) mediaObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { mediaObs.unobserve(e.target); loadMediaEl(e.target); } }); }, { rootMargin: '400px 400px' });
    list.forEach(function (el) { mediaObs.observe(el); });
  }

  /* Сжатие фото прямо в браузере: большая версия до 2048 px (визуально без потери качества) и превью 640 px для карточек */
  function canvasBlob(bmp, maxSide, q) {
    var k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp, 0, 0, w, h);
    return new Promise(function (res) { cv.toBlob(function (b) { if (b && b.type === 'image/webp') return res(b); cv.toBlob(function (j) { res(j); }, 'image/jpeg', q); }, 'image/webp', q); });
  }
  function compressImage(file) {
    if (!window.createImageBitmap) return Promise.resolve({ full: file, thumb: file });
    return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(file); }).then(function (bmp) {
      return Promise.all([canvasBlob(bmp, 2048, 0.88), canvasBlob(bmp, 640, 0.8)]).then(function (r) {
        var small = Math.max(bmp.width, bmp.height) <= 2048, full = r[0];
        if (!full || (small && full.size >= file.size)) full = file;   // если сжатие не дало выигрыша — оставляем оригинал
        return { full: full, thumb: r[1] && r[1].size < full.size ? r[1] : full };
      });
    });
  }
  function productPhotos(p) { return (p.photos || []).concat(p.image && !(p.photos || []).length ? ['legacy:' + p.image] : []); }

  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function modal(html, wide) {
    var bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"' + (wide ? ' style="max-width:980px"' : '') + '><button class="x noprint" type="button" aria-label="Закрыть">×</button>' + html + '</div>';
    var close = function () { bg.remove(); };
    bg.querySelector('.x').onclick = close;
    bg.addEventListener('mousedown', function (e) { if (e.target === bg) close(); });
    document.body.appendChild(bg); return { el: bg.querySelector('.modal'), close: close };
  }
  function beep(ok) { try { var C = window.AudioContext || window.webkitAudioContext; var ac = new C(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = ok ? 1250 : 320; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (ok ? 0.12 : 0.35)); } catch (e) {} }

  return { load: load, reload: reload, save: save, reset: reset, REGIONS: REGIONS, esc: esc, fdate: fdate, money: money, moneyMap: moneyMap, normPhone: normPhone, phoneOk: phoneOk, fmtPhone: fmtPhone, regionName: regionName, client: client, clientByCode: clientByCode, order: order, ordersOf: ordersOf, findByAnyCode: findByAnyCode, clientByScan: clientByScan, nextOrderCode: nextOrderCode, newClientCode: newClientCode, trackEvents: trackEvents, status: status, totals: totals, payStatus: payStatus, timelineHtml: timelineHtml, sumParcels: sumParcels, barcodeSvg: barcodeSvg, qrSvg: qrSvg, receiptHtml: receiptHtml, parcelIssued: parcelIssued, readyParcels: readyParcels, issueParcels: issueParcels, issuesOf: issuesOf, issueDocHtml: issueDocHtml, mediaPut: mediaPut, mediaUrl: mediaUrl, mediaDel: mediaDel, hydrateMedia: hydrateMedia, compressImage: compressImage, productPhotos: productPhotos, toast: toast, modal: modal, beep: beep, chatOf: chatOf, sendClient: sendClient, sendOp: sendOp, chatHtml: chatHtml };
})();
