/* كشف عمر: التطبيق */
(function () {
  'use strict';
  var P = window.SmsParser;
  var CATS = P.CATS, CAT = {};
  CATS.forEach(function (c) { CAT[c.id] = c; });
  var ICON = { food: '☕', delivery: '🛵', grocery: '🛒', fuel: '⛽', transport: '🚕', shopping: '🛍️', subs: '📺', bills: '🧾', health: '💊', travel: '✈️', fun: '🎟️', cash: '💵', transfer: '↔', income: '⬇', other: '•' };
  var SRC = { rajhi: 'الراجحي', barq: 'برق', stc: 'STC Bank', urpay: 'urpay', other: 'أخرى' };
  var SRC_ORDER = ['rajhi', 'barq', 'stc', 'urpay', 'other'];
  var TYPE = { purchase: 'شراء', bill: 'فاتورة', withdrawal: 'سحب نقدي', transfer: 'تحويل صادر', refund: 'استرداد', income: 'دخل' };
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var KEY = 'mx-data', SKEY = 'mx-sync', FILE = 'masarifi.json';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- البيانات ---------- */
  var D = load();
  function load() {
    var d;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d || {};
    d.txns = d.txns || {}; d.rules = d.rules || {}; d.del = d.del || {}; d.cardRules = d.cardRules || {};
    d.settings = Object.assign({ budget: 0, cntTransfers: false, cntCash: true }, d.settings || {});
    return d;
  }
  function save(noSync) {
    localStorage.setItem(KEY, JSON.stringify(D));
    if (!noSync) queueSync();
  }
  function list() { return Object.keys(D.txns).map(function (k) { return D.txns[k]; }); }

  // نفس العملية جات من رسالة البنك ومن محفظة أبل: نفس المبلغ والمصدر وخلال 20 دقيقة
  function sameAs(tx) {
    if (!tx.raw) return null;
    var t0 = dt(tx.date).getTime();
    return list().filter(function (o) {
      return o.id !== tx.id && o.raw && !o.wallet !== !tx.wallet && o.source === tx.source &&
        Math.abs(o.amount - tx.amount) < 0.005 && Math.abs(dt(o.date).getTime() - t0) <= 20 * 60000;
    })[0] || null;
  }
  function addTx(tx) {
    if (D.txns[tx.id]) return false;
    var twin = sameAs(tx);
    if (twin) {
      // نخلي نسخة رسالة البنك (فيها التاريخ الدقيق) ونكمّل منها الناقص
      if (!twin.wallet && tx.wallet && !twin.cardName) { twin.cardName = tx.cardName; twin.u = Date.now(); }
      if (twin.wallet && !tx.wallet) { tx.cat = twin.cat; tx.note = twin.note; tx.cardName = twin.cardName; delTx(twin.id); }
      else return false;
    }
    if (D.del[tx.id]) delete D.del[tx.id];
    tx.u = Date.now();
    D.txns[tx.id] = tx;
    return true;
  }
  function delTx(id) { delete D.txns[id]; D.del[id] = Date.now(); }

  function spend(t) {
    var s = D.settings;
    switch (t.type) {
      case 'purchase': case 'bill': return t.amount;
      case 'withdrawal': return s.cntCash ? t.amount : 0;
      case 'transfer': return s.cntTransfers ? t.amount : 0;
      case 'refund': return -t.amount;
      default: return 0;
    }
  }

  /* ---------- أدوات ---------- */
  function fmt(n, d) {
    var dec = d == null ? (Math.abs(n) >= 1000 ? 0 : 2) : d;
    var s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: dec });
    return (n < 0 ? '-' : '') + s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function localISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dt(s) { return new Date(s.length === 16 ? s + ':00' : s); }
  function ym(s) { return s.slice(0, 7); }
  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ---------- التنقل ---------- */
  var now = new Date();
  var cur = { y: now.getFullYear(), m: now.getMonth() };
  var view = 'home';
  function curKey() { return cur.y + '-' + pad(cur.m + 1); }

  function go(v) {
    view = v;
    $$('.tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.v === v); });
    $$('.view').forEach(function (s) { s.hidden = s.id !== 'v-' + v; });
    render();
    window.scrollTo(0, 0);
  }
  $$('.tabs button').forEach(function (b) { b.onclick = function () { go(b.dataset.v); }; });
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) go(g.dataset.go);
    var c = e.target.closest('[data-copy]');
    if (c) { navigator.clipboard.writeText($('#' + c.dataset.copy).textContent).then(function () { toast('انتسخ'); }); }
  });
  $('#mPrev').onclick = function () { cur.m--; if (cur.m < 0) { cur.m = 11; cur.y--; } render(); };
  $('#mNext').onclick = function () { cur.m++; if (cur.m > 11) { cur.m = 0; cur.y++; } render(); };

  function render() {
    $('#mLabel').textContent = MONTHS[cur.m] + ' ' + cur.y;
    if (view === 'home') renderHome();
    if (view === 'list') renderList();
    if (view === 'set') renderSet();
    if (view === 'link') renderLink();
  }

  /* ---------- الملخص ---------- */
  function renderHome() {
    var k = curKey(), all = list();
    var mt = all.filter(function (t) { return ym(t.date) === k; });
    var total = 0, bySrc = { rajhi: 0, barq: 0 }, byCat = {}, byM = {}, inc = 0, tr = 0, rf = 0;
    var days = new Date(cur.y, cur.m + 1, 0).getDate(), daily = new Array(days).fill(0);
    mt.forEach(function (t) {
      var s = spend(t);
      if (t.type === 'income') inc += t.amount;
      if (t.type === 'transfer') tr += t.amount;
      if (t.type === 'refund') rf += t.amount;
      if (!s) return;
      total += s;
      bySrc[t.source] = (bySrc[t.source] || 0) + s;
      byCat[t.cat] = (byCat[t.cat] || 0) + s;
      var mk = P.merchantKey(t.merchant) || t.merchant;
      if (!byM[mk]) byM[mk] = { n: t.merchant, v: 0, c: 0 };
      byM[mk].v += s; byM[mk].c++;
      daily[+t.date.slice(8, 10) - 1] += s;
    });

    $('#hTotal').textContent = fmt(total);
    // مقارنة مع الشهر اللي قبل لنفس الفترة
    var isCur = cur.y === now.getFullYear() && cur.m === now.getMonth();
    var pm = cur.m === 0 ? { y: cur.y - 1, m: 11 } : { y: cur.y, m: cur.m - 1 };
    var pk = pm.y + '-' + pad(pm.m + 1), upTo = isCur ? now.getDate() : 31;
    var prev = all.filter(function (t) { return ym(t.date) === pk && +t.date.slice(8, 10) <= upTo; })
      .reduce(function (a, t) { return a + spend(t); }, 0);
    var cmp = '';
    if (prev > 0) {
      var ch = (total - prev) / prev * 100;
      cmp = (ch >= 0 ? '▲ أكثر ' : '▼ أقل ') + 'بـ ' + fmt(Math.abs(ch), 0) + '% من ' + MONTHS[pm.m] + (isCur ? ' لنفس الفترة' : '');
    }
    $('#hCmp').textContent = cmp;

    var b = +D.settings.budget || 0;
    $('#hBudget').hidden = !b;
    if (b) {
      var p = total / b * 100, bar = $('#hBudgetBar');
      bar.style.width = Math.min(100, p) + '%';
      bar.className = p > 100 ? 'over' : p > 80 ? 'warn' : '';
      $('#hBudgetTxt').textContent = fmt(p, 0) + '% من الميزانية (' + fmt(b) + ')';
      var left = b - total;
      var dl = isCur ? days - now.getDate() + 1 : 0;
      $('#hBudgetLeft').textContent = left >= 0 ? 'باقي ' + fmt(left) + (dl ? ' · ' + fmt(left / dl, 0) + ' باليوم' : '') : 'تجاوزت بـ ' + fmt(-left);
    }

    var passed = isCur ? now.getDate() : days;
    $('#srcGrid').innerHTML = SRC_ORDER.filter(function (s) { return s in bySrc; }).map(function (s) {
      return '<div class="card stat src-' + s + '"><div class="lbl">' + SRC[s] + '</div><div class="v">' + fmt(bySrc[s]) + '</div></div>';
    }).join('') + '<div class="card stat"><div class="lbl">متوسط اليوم</div><div class="v">' + fmt(total / passed, 0) + '</div></div>';

    var cats = Object.keys(byCat).filter(function (c) { return byCat[c] > 0; }).sort(function (a, c) { return byCat[c] - byCat[a]; });
    var mx = cats.length ? byCat[cats[0]] : 1;
    $('#catList').innerHTML = cats.map(function (c) {
      var C = CAT[c] || CAT.other;
      return '<li data-cat="' + c + '"><span class="dot" style="background:' + C.color + '"></span><span class="nm">' + ICON[c] + ' ' + C.name +
        '</span><span class="am">' + fmt(byCat[c]) + '<span class="pc"> · ' + fmt(byCat[c] / total * 100, 0) + '%</span></span>' +
        '<span class="tr"><i style="width:' + (byCat[c] / mx * 100) + '%;background:' + C.color + '"></i></span></li>';
    }).join('') || '<li class="hint">لا يوجد</li>';
    $$('#catList li[data-cat]').forEach(function (li) { li.onclick = function () { $('#fCat').value = li.dataset.cat; go('list'); }; });

    var tops = Object.keys(byM).sort(function (a, c) { return byM[c].v - byM[a].v; }).slice(0, 7);
    $('#topList').innerHTML = tops.map(function (k) {
      var m = byM[k];
      return '<li><span>' + esc(m.n) + ' <span class="c">' + m.c + ' مرة</span></span><b>' + fmt(m.v) + '</b></li>';
    }).join('') || '<li class="hint">لا يوجد</li>';

    var dm = Math.max.apply(null, daily.concat([1]));
    $('#daily').innerHTML = daily.map(function (v, i) {
      var today = isCur && i + 1 === now.getDate();
      return '<div class="d' + (today ? ' today' : '') + (v ? '' : ' zero') + '" data-t="' + (i + 1) + ' ' + MONTHS[cur.m] + ': ' + fmt(v) + ' ر.س"><i style="height:' + (v / dm * 100) + '%"></i><span>' + ((i + 1) % 5 === 1 || today ? i + 1 : '') + '</span></div>';
    }).join('');

    $('#oIn').textContent = fmt(inc); $('#oTr').textContent = fmt(tr); $('#oRf').textContent = fmt(rf);
    $('#emptyHome').hidden = mt.length > 0;
  }

  /* ---------- العمليات ---------- */
  function catOptions(sel) {
    $$(sel).forEach(function (s) {
      var keep = s.value;
      s.innerHTML = (s.id === 'fCat' ? '<option value="">كل التصنيفات</option>' : '') +
        CATS.map(function (c) { return '<option value="' + c.id + '">' + ICON[c.id] + ' ' + c.name + '</option>'; }).join('');
      if (keep) s.value = keep;
    });
  }
  catOptions('#fCat, #manual [name=cat], #editForm [name=cat]');
  ['#fq', '#fSrc', '#fCat'].forEach(function (s) { $(s).addEventListener('input', renderList); });

  function txRow(t) {
    var C = CAT[t.cat] || CAT.other, inc = t.type === 'income' || t.type === 'refund';
    var sign = inc ? '+' : spend(t) ? '-' : '';
    return '<div class="tx" data-id="' + t.id + '"><span class="ic" style="background:' + C.color + '">' + ICON[t.cat] + '</span>' +
      '<div class="mid"><div class="m">' + esc(t.merchant) + '</div><div class="s"><span class="tag ' + t.source + '">' + SRC[t.source] + '</span><span>' + C.name + '</span>' +
      (t.type !== 'purchase' ? '<span>· ' + TYPE[t.type] + '</span>' : '') + '<span>· ' + t.date.slice(11, 16) + '</span>' +
      (t.note ? '<span>· ' + esc(t.note) + '</span>' : '') + '</div></div>' +
      '<div class="a' + (inc ? ' in' : '') + '"><bdi dir="ltr">' + sign + fmt(t.amount) + '</bdi>' + (t.origCur ? '<div class="s">' + fmt(t.orig) + ' ' + t.origCur + '</div>' : '') + '</div></div>';
  }

  function renderList() {
    var k = curKey(), q = $('#fq').value.trim().toLowerCase(), fs = $('#fSrc').value, fc = $('#fCat').value;
    var mt = list().filter(function (t) {
      return ym(t.date) === k && (!fs || t.source === fs) && (!fc || t.cat === fc) &&
        (!q || (t.merchant + ' ' + (t.note || '')).toLowerCase().indexOf(q) !== -1);
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var html = '', lastDay = '', groups = {};
    mt.forEach(function (t) { var d = t.date.slice(0, 10); groups[d] = (groups[d] || 0) + spend(t); });
    mt.forEach(function (t) {
      var d = t.date.slice(0, 10);
      if (d !== lastDay) {
        var dd = dt(d + 'T12:00');
        html += '<div class="day"><span>' + DAYS[dd.getDay()] + ' ' + dd.getDate() + ' ' + MONTHS[dd.getMonth()] + '</span><span>' + fmt(groups[d]) + ' ر.س</span></div>';
        lastDay = d;
      }
      html += txRow(t);
    });
    $('#txList').innerHTML = html || '<div class="card empty"><p>ما فيه عمليات.</p><button class="btn" data-go="add">إضافة</button></div>';
    $$('#txList .tx').forEach(function (el) { el.onclick = function () { openEdit(el.dataset.id); }; });
  }

  /* ---------- التعديل ---------- */
  var editing = null;
  function fillForm(f, t) {
    f.amount.value = t.amount; f.merchant.value = t.merchant; f.cat.value = t.cat;
    f.source.value = t.source; f.type.value = t.type; f.date.value = t.date; f.note.value = t.note || '';
  }
  function openEdit(id) {
    var t = D.txns[id]; if (!t) return;
    editing = id;
    var f = $('#editForm'); fillForm(f, t);
    $('#dlgRaw').textContent = t.raw || 'أضيفت يدوياً';
    $('#dlgRaw').parentNode.hidden = !t.raw;
    $('#dlg').returnValue = '';
    $('#dlg').showModal();
  }
  $('#dlg').addEventListener('close', function () {
    var v = $('#dlg').returnValue, t = D.txns[editing];
    if (!t) return;
    if (v === 'del') {
      if (!confirm('تحذف هذه العملية؟')) return;
      delTx(editing); save(); render(); toast('انحذفت');
    } else if (v === 'save') {
      var f = $('#editForm'), oldCat = t.cat, oldSrc = t.source;
      t.amount = +f.amount.value; t.merchant = f.merchant.value.trim(); t.cat = f.cat.value;
      t.source = f.source.value; t.type = f.type.value; t.date = f.date.value; t.note = f.note.value.trim(); t.u = Date.now();
      var key = P.merchantKey(t.merchant), n = 0;
      if (f.remember.checked && key && t.cat !== oldCat && ['cash', 'transfer', 'income'].indexOf(t.cat) === -1) {
        D.rules[key] = t.cat;
        list().forEach(function (o) {
          if (o.id !== t.id && P.merchantKey(o.merchant) === key && o.cat !== t.cat && (o.type === 'purchase' || o.type === 'bill' || o.type === 'refund')) { o.cat = t.cat; o.u = Date.now(); n++; }
        });
      }
      var nc = 0, cardSet = false;
      if (t.cardName && t.source !== oldSrc) {
        cardSet = true;
        D.cardRules[t.cardName] = t.source;
        list().forEach(function (o) { if (o.id !== t.id && o.cardName === t.cardName && o.source !== t.source) { o.source = t.source; o.u = Date.now(); nc++; } });
      }
      save(); render();
      toast(cardSet ? 'انحفظت، وبطاقة ' + t.cardName + ' صارت تنحسب على ' + SRC[t.source] : n ? 'انحفظت، وتغيّر تصنيف ' + n + ' عملية ثانية لنفس المكان' : 'انحفظت');
    }
  });

  /* ---------- الإضافة ---------- */
  var addSource = 'rajhi';
  $$('#addSrc button').forEach(function (b) {
    b.onclick = function () { addSource = b.dataset.s; $$('#addSrc button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); };
  });
  $('#btnPaste').onclick = function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { toast('المتصفح ما يسمح، الصقها يدوياً'); return; }
    navigator.clipboard.readText().then(function (t) { $('#smsIn').value = t; $('#btnParse').click(); }).catch(function () { toast('ما قدرت أقرأ الحافظة، الصقها يدوياً'); });
  };

  var pending = [];
  function parseMany(text, src, sender) {
    return P.split(text).map(function (m) { return P.parse(m, { source: src, sender: sender, rules: D.rules, cardRules: D.cardRules }); }).filter(Boolean);
  }
  $('#btnParse').onclick = function () {
    var text = $('#smsIn').value;
    pending = parseMany(text, addSource);
    var pv = $('#preview');
    if (!pending.length) { pv.innerHTML = text.trim() ? '<p class="bad">ما لقيت مبلغ في النص. تأكد إنها رسالة عملية فيها المبلغ.</p>' : ''; return; }
    var fresh = pending.filter(function (t) { return !D.txns[t.id]; }).length;
    pv.innerHTML = pending.map(function (t, i) {
      var dup = !!D.txns[t.id];
      return '<div class="pv' + (dup ? ' dup' : '') + '"><div class="mid"><b>' + fmt(t.amount) + ' ر.س</b> · ' + esc(t.merchant) +
        '<div class="hint" style="margin:0">' + SRC[t.source] + ' · ' + TYPE[t.type] + ' · ' + t.date.replace('T', ' ') + (dup ? ' · مضافة من قبل' : '') + '</div></div>' +
        (dup ? '' : '<select data-i="' + i + '">' + CATS.map(function (c) { return '<option value="' + c.id + '"' + (c.id === t.cat ? ' selected' : '') + '>' + ICON[c.id] + ' ' + c.name + '</option>'; }).join('') + '</select>') + '</div>';
    }).join('') + (fresh ? '<div class="row"><button id="btnSave" class="btn">حفظ ' + fresh + ' عملية</button></div>' : '');
    $$('#preview select').forEach(function (s) { s.onchange = function () { pending[+s.dataset.i].cat = s.value; }; });
    var bs = $('#btnSave');
    if (bs) bs.onclick = function () {
      var n = 0;
      pending.forEach(function (t) { if (addTx(t)) n++; });
      save(); pending = []; $('#smsIn').value = ''; $('#preview').innerHTML = '';
      toast('انضافت ' + n + ' عملية'); go('list');
    };
  };

  $('#manual').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, t = {
      id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      amount: +f.amount.value, currency: 'SAR', merchant: f.merchant.value.trim(), cat: f.cat.value,
      source: f.source.value, type: f.type.value, date: f.date.value, note: f.note.value.trim()
    };
    addTx(t); save();
    f.reset(); f.date.value = localISO(new Date());
    toast('انحفظت: ' + fmt(t.amount) + ' ر.س');
  });
  $('#manual [name=date]').value = localISO(new Date());
  $('#manual [name=merchant]').addEventListener('change', function (e) {
    var key = P.merchantKey(e.target.value), f = $('#manual');
    f.cat.value = D.rules[key] || P.categorize(e.target.value, f.type.value, D.rules);
  });

  /* ---------- استقبال الرسائل تلقائياً من الرابط ---------- */
  function safeDecode(s) {
    try { return decodeURIComponent(s.replace(/\+(?=\S)/g, '%20')); } catch (e) {
      try { return decodeURIComponent(s); } catch (e2) { return s; }
    }
  }
  function incoming() {
    var text = '', src = '', sender = '';
    var h = location.hash.slice(1);
    var m = /^((?:(?:src|from)=[^&]*&)*)add=([\s\S]*)$/.exec(h);
    if (m) {
      var rest = m[2].split(/&(?=src=|from=)/);
      text = safeDecode(rest[0]);
      (m[1] + rest.slice(1).join('&')).split('&').forEach(function (p) {
        var kv = p.split('='); if (kv[0] === 'src') src = kv[1]; if (kv[0] === 'from') sender = safeDecode(kv[1] || '');
      });
    }
    var q = new URLSearchParams(location.search);
    if (!text && (q.get('text') || q.get('title') || q.get('add'))) {
      text = [q.get('add'), q.get('title'), q.get('text')].filter(Boolean).join('\n');
      src = q.get('src') || ''; sender = q.get('from') || '';
    }
    if (!text) return;
    history.replaceState(null, '', location.pathname);
    var txs = parseMany(text, src || 'other', sender);
    if (!txs.length) { $('#smsIn').value = text; go('add'); toast('ما لقيت مبلغ في الرسالة'); return; }
    var added = txs.filter(addTx);
    save();
    if (added.length) {
      var t = added[0];
      cur = { y: +t.date.slice(0, 4), m: +t.date.slice(5, 7) - 1 };
      toast(added.length === 1 ? 'انضافت: ' + fmt(t.amount) + ' ر.س · ' + t.merchant : 'انضافت ' + added.length + ' عمليات');
      go('list');
    } else toast('هذي الرسالة مضافة من قبل');
  }
  window.addEventListener('hashchange', incoming);

  /* ---------- الربط ---------- */
  function baseLink() { return location.origin + location.pathname; }
  function renderLink() {
    $('#myLink').textContent = baseLink() + '#src=rajhi&add=';
    $('#myLinkB').textContent = baseLink() + '#src=barq&add=';
    $('#myLinkW').textContent = baseLink() + '#src=barq&add=';
  }
  $('#btnDemo').onclick = function () {
    var d = new Date(), s = 'شراء عبر نقاط البيع\nبطاقة: 1234;مدى-ابل باي\nمبلغ: SAR 18.00\nلدى: BARNS COFFEE\nفي: ' +
      String(d.getFullYear()).slice(2) + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    location.hash = 'src=rajhi&add=' + encodeURIComponent(s);
  };

  /* ---------- الإعدادات ---------- */
  function renderSet() {
    $('#budget').value = D.settings.budget || '';
    $('#cntTransfers').checked = !!D.settings.cntTransfers;
    $('#cntCash').checked = !!D.settings.cntCash;
    var S = syncCfg();
    $('#ghToken').value = S.token || ''; $('#gistId').value = S.gist || '';
    var keys = Object.keys(D.rules);
    $('#rulesList').innerHTML = keys.map(function (k) {
      return '<li><span>' + esc(k) + ' ← ' + ICON[D.rules[k]] + ' ' + (CAT[D.rules[k]] || CAT.other).name + '</span><button data-rule="' + esc(k) + '" aria-label="حذف">×</button></li>';
    }).join('') || '<li class="hint">لا يوجد بعد</li>';
    $$('#rulesList [data-rule]').forEach(function (b) { b.onclick = function () { delete D.rules[b.dataset.rule]; save(); renderSet(); }; });
  }
  $('#budget').addEventListener('change', function (e) { D.settings.budget = +e.target.value || 0; save(); });
  $('#cntTransfers').addEventListener('change', function (e) { D.settings.cntTransfers = e.target.checked; save(); });
  $('#cntCash').addEventListener('change', function (e) { D.settings.cntCash = e.target.checked; save(); });

  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  $('#btnCsv').onclick = function () {
    var rows = [['التاريخ', 'المبلغ', 'العملة', 'المكان', 'التصنيف', 'المصدر', 'النوع', 'البطاقة', 'ملاحظة']];
    list().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (t) {
      rows.push([t.date.replace('T', ' '), t.amount, t.currency || 'SAR', t.merchant, (CAT[t.cat] || CAT.other).name, SRC[t.source], TYPE[t.type], t.card || '', t.note || '']);
    });
    var csv = '\ufeff' + rows.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
    download('masarifi-' + localISO(new Date()).slice(0, 10) + '.csv', csv, 'text/csv');
  };
  $('#btnJson').onclick = function () { download('masarifi-backup-' + localISO(new Date()).slice(0, 10) + '.json', JSON.stringify(D), 'application/json'); };
  $('#fileIn').onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (s) {
      var r = JSON.parse(s); merge(r); save(); render(); toast('استرجعت النسخة');
    }).catch(function () { toast('الملف غير صالح'); });
  };
  $('#btnWipe').onclick = function () {
    if (!confirm('متأكد؟ بتنحذف كل العمليات من هذا الجهاز' + (syncCfg().gist ? ' ومن المزامنة' : '') + '.')) return;
    list().forEach(function (t) { delTx(t.id); });
    save(); render(); toast('انحذفت كل البيانات');
  };

  /* ---------- المزامنة (GitHub Gist خاص) ---------- */
  function syncCfg() { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { return {}; } }
  function setSyncCfg(c) { localStorage.setItem(SKEY, JSON.stringify(c)); }
  function dot(cls, title) { var d = $('#syncDot'); d.className = 'sync ' + (cls || ''); d.title = title || ''; }

  function merge(r) {
    if (!r || typeof r !== 'object') return false;
    var changed = false;
    Object.keys(r.del || {}).forEach(function (id) {
      if (!D.del[id] || D.del[id] < r.del[id]) { D.del[id] = r.del[id]; changed = true; }
    });
    Object.keys(r.txns || {}).forEach(function (id) {
      var a = D.txns[id], b = r.txns[id];
      if (!a || (b.u || 0) > (a.u || 0)) { D.txns[id] = b; changed = true; }
    });
    Object.keys(D.del).forEach(function (id) {
      var t = D.txns[id];
      if (t && (t.u || 0) <= D.del[id]) { delete D.txns[id]; changed = true; }
    });
    Object.keys(r.rules || {}).forEach(function (k) { if (!D.rules[k]) { D.rules[k] = r.rules[k]; changed = true; } });
    Object.keys(r.cardRules || {}).forEach(function (k) { if (!D.cardRules[k]) { D.cardRules[k] = r.cardRules[k]; changed = true; } });
    if (r.settings && !D.settings.budget && r.settings.budget) { D.settings = Object.assign({}, D.settings, r.settings); changed = true; }
    return changed;
  }

  function gh(path, opts, token) {
    opts = opts || {};
    opts.headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };
    return fetch('https://api.github.com' + path, opts).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { var e = new Error(j.message || ('HTTP ' + r.status)); e.status = r.status; throw e; });
      return r.json();
    });
  }

  var syncing = false, syncTimer;
  function queueSync() { if (syncCfg().token) { clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 1500); } }

  function syncNow(manual) {
    var S = syncCfg();
    if (!S.token || syncing) return Promise.resolve();
    syncing = true; dot('busy', 'جاري المزامنة');
    var body = function () { var f = {}; f[FILE] = { content: JSON.stringify(D) }; return f; };
    var p;
    if (!S.gist) {
      p = gh('/gists', { method: 'POST', body: JSON.stringify({ description: 'كشف عمر - مزامنة خاصة', public: false, files: body() }) }, S.token)
        .then(function (g) { S.gist = g.id; setSyncCfg(S); $('#gistId').value = g.id; });
    } else {
      p = gh('/gists/' + S.gist, {}, S.token).then(function (g) {
        var f = g.files && g.files[FILE];
        if (!f) return null;
        return f.truncated ? fetch(f.raw_url).then(function (r) { return r.text(); }) : f.content;
      }).then(function (txt) {
        var remote = txt ? JSON.parse(txt) : null;
        var changed = merge(remote);
        localStorage.setItem(KEY, JSON.stringify(D));
        if (changed) render();
        if (!remote || JSON.stringify(remote) !== JSON.stringify(D)) {
          return gh('/gists/' + S.gist, { method: 'PATCH', body: JSON.stringify({ files: body() }) }, S.token);
        }
      });
    }
    return p.then(function () {
      syncing = false; dot('on', 'متزامن');
      S.last = Date.now(); setSyncCfg(S);
      $('#syncMsg').textContent = 'آخر مزامنة: ' + new Date().toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' }) + ' · رقم المزامنة: ' + S.gist;
      if (manual) toast('تمت المزامنة');
    }).catch(function (e) {
      syncing = false; dot('err', 'فشلت المزامنة');
      var msg = e.status === 401 ? 'المفتاح غير صحيح أو منتهي' : e.status === 404 ? 'رقم المزامنة غير موجود أو المفتاح ما له صلاحية gist' : 'ما قدرت أزامن: ' + e.message;
      $('#syncMsg').textContent = msg;
      if (manual) toast(msg);
    });
  }
  $('#btnSync').onclick = function () {
    var S = syncCfg();
    S.token = $('#ghToken').value.trim(); S.gist = $('#gistId').value.trim();
    if (!S.token) { toast('الصق مفتاح GitHub أول'); return; }
    setSyncCfg(S); syncNow(true);
  };
  $('#btnUnsync').onclick = function () { localStorage.removeItem(SKEY); dot(); $('#syncMsg').textContent = 'المزامنة متوقفة. بياناتك باقية في هذا الجهاز.'; renderSet(); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { now = new Date(); syncNow(); } });

  /* ---------- زر التحديث: يزامن ثم يجيب أحدث نسخة من التطبيق ---------- */
  $('#btnRefresh').onclick = function () {
    var b = this; if (b.classList.contains('busy')) return;
    b.classList.add('busy');
    var done = function () { location.reload(); };
    var wait = syncCfg().token ? syncNow() : Promise.resolve();
    Promise.race([wait, new Promise(function (r) { setTimeout(r, 6000); })]).then(done, done);
  };

  /* ---------- البداية ---------- */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  if (syncCfg().token) dot('on');
  render();
  incoming();
  syncNow();
})();
