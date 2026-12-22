/* Omar Trading – extra features: heatmap, zakat & purification, dividends, what-if,
   paper trading, earnings/dividend calendar, AI analyst. Uses helpers exposed by app.js as window.OT. */
{
const {$, esc, f2, sign, fq, store} = OT;
const OTX = window.OTX = {};
const DAY = 864e5, SAR = 3.75;
const today = () => Math.floor(Date.now() / DAY);
const dstr = d => new Date(d * DAY).toLocaleDateString('ar-u-nu-latn', {weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC'});
const dstrY = d => new Date(d * DAY).toLocaleDateString('ar-u-nu-latn', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const usd = v => (v < 0 ? '-' : '') + '$' + f2(Math.abs(v));
const sar = v => (v < 0 ? '-' : '') + f2(Math.abs(v)) + ' ر.س';
const ymd = d => new Date(d * DAY).toISOString().slice(0, 10);
const F = t => OT.FUND?.f?.[t];
const visible = id => !$(id).hidden && document.visibilityState === 'visible';
function seg(id, attr, fn) {
  $(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    fn(b.dataset[attr]);
  });
}
const segVal = (id, attr) => $(id).querySelector('[aria-pressed="true"]')?.dataset[attr];
async function quote(s, maxAge = 30e3) {
  const q0 = OT.quotes[s];
  if (q0 && Date.now() - (q0._t || 0) < maxAge) return q0;
  const q = await OT.fh('/quote', {symbol: s});
  if (q && q.c) { q._t = Date.now(); OT.quotes[s] = q; return q; }
  return null;
}

/* ================= heatmap ================= */
let mapSec = 'all', mapRun = 0, mapHalal = OT.store.get('mapHalal', true);
function squarify(items, x, y, w, h) {
  const tot = items.reduce((a, b) => a + b.v, 0); if (!tot || w <= 0 || h <= 0) return [];
  const k = w * h / tot, out = [];
  const worst = (row, s, side) => { const th = s / side; let m = 0; for (const it of row) { const l = it.v * k / th; m = Math.max(m, th / l, l / th); } return m; };
  let i = 0;
  while (i < items.length) {
    const side = Math.min(w, h);
    let row = [items[i]], s = items[i].v * k, wr = worst(row, s, side), j = i + 1;
    while (j < items.length) {
      const nr = row.concat(items[j]), ns = s + items[j].v * k, nw = worst(nr, ns, side);
      if (nw > wr) break;
      row = nr; s = ns; wr = nw; j++;
    }
    const th = s / side; let off = 0;
    for (const it of row) {
      const l = it.v * k / th;
      out.push(w >= h ? {...it, x, y: y + off, w: th, h: l} : {...it, x: x + off, y, w: l, h: th});
      off += l;
    }
    if (w >= h) { x += th; w -= th; } else { y += th; h -= th; }
    i = j;
  }
  return out;
}
function mapItem(t) {
  const f = F(t); if (!f || !f.shares) return null;
  const q = OT.quotes[t], p = q?.c || f.close;
  if (mapHalal && OT.sharia(t, p).st === 'no') return null;
  const dp = q?.dp ?? (f.prev ? (f.close / f.prev - 1) * 100 : 0);
  return {t, v: p * f.shares, p, dp, live: !!q};
}
function tileColor(dp) {
  const a = Math.min(Math.abs(dp) / 3, 1), n = [42, 74, 107], c = dp >= 0 ? [22, 160, 98] : [205, 45, 80];
  return `rgb(${n.map((v, i) => Math.round(v + (c[i] - v) * a)).join(',')})`;
}
function drawMap() {
  const box = $('hm'), W = box.clientWidth; if (!W) return;
  const full = document.body.classList.contains('hmfull');
  const base = Math.round(W < 640 ? W * 2.6 : Math.max(W * .78, innerHeight - 120));
  const H = full ? Math.round(Math.max(innerHeight - box.getBoundingClientRect().top - 12, W < 640 ? base : 300)) : base; box.style.height = H + 'px';
  const secs = Object.keys(SECTORS).filter(s => mapSec === 'all' || s === mapSec);
  const groups = secs.map(s => { const it = SECTORS[s].map(([t]) => mapItem(t)).filter(Boolean).sort((a, b) => b.v - a.v); return {s, it, v: it.reduce((a, b) => a + b.v, 0)}; }).filter(g => g.v).sort((a, b) => b.v - a.v);
  const flip = r => ({...r, x: W - r.x - r.w});
  let html = '';
  for (const g of mapSec === 'all' ? squarify(groups, 0, 0, W, H).map(flip) : [{...groups[0], x: 0, y: 0, w: W, h: H}]) {
    if (!g || !g.it) continue;
    const head = mapSec === 'all' && g.h > 44 && g.w > 70 ? 17 : 0;
    if (head) html += `<button class="hsec" data-m="${esc(g.s)}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px">${esc(g.s)}</button>`;
    for (const r of squarify(g.it, 0, 0, g.w - 2, g.h - 2 - head)) {
      const x = g.x + 1 + (g.w - 2 - r.x - r.w), y = g.y + 1 + head + r.y, big = r.w > Math.max(42, r.t.length * 9 + 6) && r.h > 26, name = r.w > 86 && r.h > 50, tiny = !big && r.w > r.t.length * 6 + 5 && r.h > 12;
      html += `<button class="ht" data-s="${esc(r.t)}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${Math.max(r.w - 1, 0).toFixed(1)}px;height:${Math.max(r.h - 1, 0).toFixed(1)}px;background:${tileColor(r.dp)}" title="${esc(OT.arName(r.t, r.t))} · $${f2(r.p)} · ${sign(r.dp)}">${big ? `<b class="n">${esc(r.t)}</b><span class="n">${sign(r.dp)}</span>` : tiny ? `<i class="n">${esc(r.t)}</i>` : ''}${name ? `<small>${esc(OT.arName(r.t, r.t))}</small>` : ''}</button>`;
    }
  }
  box.innerHTML = html;
  if (tipS && !$('hmtip').hidden) box.querySelector(`.ht[data-s="${CSS.escape(tipS)}"]`)?.classList.add('sel');
  const n = Object.keys(CO).filter(t => OT.quotes[t]).length;
  $('mapnote').textContent = OT.FUND ? (n ? `الألوان من أسعار السوق وتتحدث كل دقيقتين تقريباً (${n} من ${Object.keys(CO).length} شركة)، والشركات الكبيرة تتحدث أسرع.` : `الألوان من آخر يوم تداول (${dstrY(OT.FUND.f.AAPL?.day || today())}).`) : '';
}
OTX.squarify = squarify; OTX.tileColor = tileColor;
OTX.mapDraw = () => { if (OT.FUND) drawMap(); };
OTX.map = async function () {
  if (!$('mapf').children[1]) $('mapf').innerHTML += Object.keys(SECTORS).map(s => `<button data-m="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('');
  if (!OT.FUND) { $('hm').innerHTML = OT.SK.block(6); return; }
  drawMap();
  if (OT.mktOpen === false) return;
  const my = ++mapRun;
  const order = Object.keys(CO).filter(t => mapSec === 'all' || CO[t].sec === mapSec).map(mapItem).filter(Boolean).sort((a, b) => b.v - a.v);
  let k = 0;
  for (const it of order) {
    if (my !== mapRun || !visible('mapv')) return;
    const q0 = OT.quotes[it.t]; if (q0 && Date.now() - (q0._t || 0) < 120e3) continue;
    while (OT.room() < 22) { await new Promise(r => setTimeout(r, 3000)); if (my !== mapRun || !visible('mapv')) return; } // leave room for the rest of the app
    try { await quote(it.t); if (++k % 6 === 0) drawMap(); } catch (e) { if (e.code === 429) break; }
  }
  if (my === mapRun) drawMap();
};
$('mapf').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mapSec = b.dataset.m; $('mapf').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); OTX.map(); });
/* tap a tile: show its name and numbers (tap again or the button to open the company); tap a sector title to zoom in */
let tipS = null;
function showTip(t) {
  const it = mapItem(t); if (!it) return;
  tipS = t;
  $('hmtip').innerHTML = `<div><b>${esc(OT.arName(t, t))}</b> <small class="n">${esc(t)}</small><br><span class="n">$${f2(it.p)}</span> <b class="n ${it.dp >= 0 ? 'up' : 'dn'}">${sign(it.dp)}</b> <small>· ${esc(CO[t]?.sec || '')}</small></div><button class="pri sm" data-go>افتح الشركة</button><button class="ghost sm" data-x aria-label="إغلاق">✕</button>`;
  $('hmtip').hidden = false;
  $('hm').querySelectorAll('.ht.sel').forEach(x => x.classList.remove('sel'));
  $('hm').querySelector(`.ht[data-s="${CSS.escape(t)}"]`)?.classList.add('sel');
}
$('hm').addEventListener('click', e => {
  const sec = e.target.closest('.hsec');
  if (sec) { $('mapf').querySelector(`[data-m="${CSS.escape(sec.dataset.m)}"]`)?.click(); return; }
  const b = e.target.closest('.ht'); if (!b) return;
  if (tipS === b.dataset.s && !$('hmtip').hidden) location.hash = b.dataset.s; else showTip(b.dataset.s);
});
$('hmtip').addEventListener('click', e => {
  if (e.target.closest('[data-go]')) location.hash = tipS;
  else if (e.target.closest('[data-x]')) { $('hmtip').hidden = true; tipS = null; $('hm').querySelectorAll('.ht.sel').forEach(x => x.classList.remove('sel')); }
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!$('mapv').hidden) drawMap(); }, 200); });

/* ================= dividends (projection from history) ================= */
function divInfo(t) {
  const d = F(t)?.divs; if (!d || d.length < 2) return null;
  const last = d.slice(-5), gaps = [];
  for (let i = 1; i < last.length; i++) gaps.push(last[i][0] - last[i - 1][0]);
  const gap = gaps.sort((a, b) => a - b)[gaps.length >> 1];
  const freq = [12, 4, 2, 1].reduce((b, f) => Math.abs(365 / f - gap) < Math.abs(365 / b - gap) ? f : b, 4);
  const step = Math.round(365 / freq), [lt, amt] = d[d.length - 1];
  if (today() - lt > step * 1.6 + 20) return null; // looks suspended
  let next = lt + step; while (next < today()) next += step;
  return {next, amt, freq, annual: amt * freq, last: lt};
}
const FREQ = {12: 'شهري', 4: 'كل 3 شهور', 2: 'كل 6 شهور', 1: 'سنوي'};

/* ================= zakat & purification + dividends in portfolio ================= */
let zmode = store.get('zmode', 'trade');
$('zmode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === zmode));
seg('zmode', 'z', v => { zmode = v; store.set('zmode', v); OTX.pf(); });
OTX.pf = function () {
  const port = OT.port;
  if (!port.length) { $('zout').innerHTML = '<p class="sub">أضف أسهمك أولاً لحساب الزكاة والتطهير.</p>'; $('dvout').innerHTML = '<p class="sub">أضف أسهمك أولاً لعرض التوزيعات المتوقعة.</p>'; return; }
  let zt = 0, pt = 0, est = 0, rows = '';
  for (const h of port) {
    const f = F(h.s), q = OT.quotes[h.s], p = q?.c || f?.close, val = p ? p * h.q : null;
    let z = null, zn = '';
    if (zmode === 'trade') z = val != null ? val * .025 : null;
    else if (f && f.shares && (f.cash || f.rec || f.inv)) { z = h.q * ((f.cash || 0) + (f.rec || 0) + (f.inv || 0)) / f.shares * .025; zn = ''; }
    else if (val != null) { z = val * .025; zn = '*'; est++; }
    const bad = ACT[h.s]?.[0] === 'x';
    const pu = !bad && f && f.shares && f.intr ? h.q * f.intr / f.shares : null;
    if (z != null) zt += z; if (pu != null) pt += pu;
    rows += `<tr><td class="nm"><b>${esc(OT.arName(h.s, h.s))}</b><small class="n">${esc(h.s)}</small></td><td data-l="الزكاة"><span class="n">${z != null ? OT.money(z) + zn : '…'}</span></td><td data-l="التطهير">${bad ? '<small>غير متوافق أصلاً</small>' : `<span class="n">${pu != null ? OT.money(pu) : '—'}</span>`}</td></tr>`;
  }
  $('zout').innerHTML = `<div class="pfsum mini"><div><small>الزكاة التقديرية</small><b class="n">${OT.money(zt)}</b><small class="n">${OT.money2(zt)}</small></div><div><small>مبلغ التطهير السنوي</small><b class="n">${OT.money(pt)}</b><small class="n">${OT.money2(pt)}</small></div></div>
  <div class="scroll"><table class="pt zt"><thead><tr><th>السهم</th><th>الزكاة</th><th>التطهير</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="sub">${zmode === 'trade'
    ? 'نية المضاربة: الزكاة 2.5% من القيمة السوقية للأسهم يوم وجوب الزكاة.'
    : 'نية الاستثمار الطويل: الزكاة 2.5% من نصيبك من الأصول الزكوية للشركة (النقد والاستثمارات قصيرة الأجل والذمم المدينة والمخزون) حسب آخر ميزانية.' + (est ? ' (*) لا تتوفر ميزانية لهذه الشركة، فحُسبت احتياطاً على القيمة السوقية.' : '')}
  التطهير = نصيب أسهمك من إيرادات الفوائد المعلنة في آخر قوائم سنوية، ويُحسب لسنة كاملة؛ إذا ملكت السهم جزءاً من السنة فاحسب بنسبة المدة.
  الزكاة تجب إذا بلغ مجموع مالك النصاب وحال عليه الحول الهجري. الأرقام تقديرية، وللتأكد ارجع لجهة شرعية معتمدة.</p>`;

  const dv = port.map(h => ({h, d: divInfo(h.s)})).filter(x => x.d).sort((a, b) => a.d.next - b.d.next);
  const inc = dv.reduce((a, x) => a + x.d.annual * x.h.q, 0), cost = port.reduce((a, h) => a + h.q * h.c, 0);
  $('dvout').innerHTML = dv.length ? `<div class="pfsum mini"><div><small>الدخل السنوي المتوقع</small><b class="n">${OT.money(inc)}</b><small class="n">${OT.money2(inc)}</small></div><div><small>العائد على تكلفتك</small><b class="n">${cost ? (inc / cost * 100).toFixed(2) + '%' : '—'}</b><small>سنوياً</small></div></div>
  <ul class="cal">${dv.map(({h, d}) => `<li><span class="dt">${esc(dstr(d.next))}</span><b>${esc(OT.arName(h.s, h.s))}</b><span class="n">$${d.amt} × ${fq(h.q)} = <b>${OT.money(d.amt * h.q)}</b></span><small>${FREQ[d.freq]} · متوقع</small></li>`).join('')}</ul>
  <p class="sub">التواريخ تقديرية مبنية على نمط التوزيعات السابقة (تاريخ الاستحقاق)، والمبلغ هو آخر توزيع. ${port.length - dv.length ? (port.length - dv.length) + ' من أسهمك ما توزع أرباح منتظمة.' : ''}</p>`
    : '<p class="sub">أسهم محفظتك ما توزع أرباح منتظمة.</p>';
};
OTX.fund = () => { if (!$('pfv').hidden) OTX.pf(); if (!$('mapv').hidden) OTX.map(); if (!$('pfv').hidden) OTX.cal(); };

/* ================= what-if on the company page ================= */
let wcur = store.get('wcur', 'SAR'), wy = 3;
$('wcur').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === wcur));
seg('wcur', 'c', v => { wcur = v; store.set('wcur', v); whatIf(); });
seg('wper', 'y', v => { wy = +v; whatIf(); });
$('wamt').addEventListener('input', () => whatIf());
async function whatIf() {
  const sym = OT.cur, h = await OT.loadHist(sym);
  if (sym !== OT.cur) return;
  if (!h || h.t.length < 2) { $('wout').innerHTML = '<p class="sub">لا يتوفر سعر تاريخي لهذه الشركة.</p>'; $('wch').innerHTML = ''; return; }
  const amt = +$('wamt').value || 0, target = today() - Math.round(wy * 365.25);
  let i0 = h.t.findIndex(t => t >= target); if (i0 < 0) i0 = 0;
  const young = h.t[0] > target + 10;
  const c0 = h.c[i0], end = OT.quotes[sym]?.c || h.c[h.c.length - 1], ret = end / c0 - 1;
  const yrs = Math.max((today() - h.t[i0]) / 365.25, .1), cagr = Math.pow(end / c0, 1 / yrs) - 1;
  const fin = amt * (1 + ret), m = wcur === 'SAR' ? sar : usd, up = ret >= 0;
  $('wout').innerHTML = `<p class="wres">لو استثمرت <b class="n">${m(amt)}</b> في ${esc(OT.arName(sym, sym))} بتاريخ ${esc(dstrY(h.t[i0]))}، كانت اليوم <b class="n ${up ? 'up' : 'dn'}">${m(fin)}</b></p>
  <div class="pfsum mini"><div><small>${up ? 'الربح' : 'الخسارة'}</small><b class="n ${up ? 'up' : 'dn'}">${m(fin - amt)}</b></div><div><small>العائد الكلي</small><b class="n ${up ? 'up' : 'dn'}">${sign(ret * 100)}</b></div><div><small>العائد السنوي المركب</small><b class="n">${sign(cagr * 100)}</b></div><div><small>سعر الشراء ← الحالي</small><b class="n">$${f2(c0)} → $${f2(end)}</b></div></div>
  ${young ? '<p class="sub">بيانات السهم المتوفرة أقصر من المدة المختارة، فبدأنا من أول سعر متوفر.</p>' : ''}`;
  const svg = $('wch'), W = svg.clientWidth || 600, H = svg.clientHeight || 160;
  const n = h.c.length - i0, st = Math.max(1, Math.floor(n / 240)), pts = [];
  for (let i = i0; i < h.c.length; i += st) pts.push([h.t[i], amt * h.c[i] / c0]);
  pts.push([today(), fin]);
  const vs = pts.map(p => p[1]).concat(amt), mn = Math.min(...vs) * .97, mx = Math.max(...vs) * 1.03;
  const x = t => 4 + (W - 8) * (t - pts[0][0]) / ((pts[pts.length - 1][0] - pts[0][0]) || 1), y = v => H - 4 - (H - 8) * (v - mn) / ((mx - mn) || 1);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(''), col = up ? '#8fd3ff' : '#ff5c8a';
  svg.innerHTML = `<defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".3"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <line x1="4" x2="${W - 4}" y1="${y(amt)}" y2="${y(amt)}" stroke="var(--mute)" stroke-dasharray="4 4"/>
    <path d="${d}L${x(pts[pts.length - 1][0])},${H}L${x(pts[0][0])},${H}Z" fill="url(#wg)"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>`;
}
OTX.co = sym => { whatIf(); };
$('askai').addEventListener('click', () => { const n = OT.coName || OT.arName(OT.cur, OT.cur); pendingQ = `حلل لي شركة ${n} (${OT.cur}): وضعها المالي، تقييمها مقارنة بالقطاع، أهم الإيجابيات والمخاطر.`; location.hash = 'analyst'; });

/* ================= paper trading ================= */
const PP0 = () => ({cash: 100000, pos: {}, log: []});
let pp = store.get('paper', PP0());
const savePP = () => store.set('paper', pp);
function drawPP() {
  let mv = 0, miss = 0;
  const rows = Object.entries(pp.pos).map(([s, h]) => {
    const p = OT.quotes[s]?.c; if (p) mv += p * h.q; else { mv += h.c * h.q; miss++; }
    const pl = p ? (p - h.c) * h.q : null;
    return `<tr><td class="nm"><b>${esc(OT.arName(s, s))}</b><small class="n">${esc(s)}</small></td><td data-l="الكمية"><span class="n">${fq(h.q)}</span></td><td data-l="متوسط الشراء"><span class="n">$${f2(h.c)}</span></td><td data-l="السعر الحالي"><span class="n">${p ? '$' + f2(p) : '…'}</span></td><td data-l="الربح / الخسارة" class="${pl >= 0 ? 'up' : 'dn'}">${pl != null ? `<b class="n">${usd(pl)}</b> <small class="n">${sign((p / h.c - 1) * 100)}</small>` : ''}</td><td class="ac"><div class="act"><button class="ghost" data-sell="${esc(s)}">بيع</button></div></td></tr>`;
  });
  const tot = pp.cash + mv, pl = tot - 100000;
  $('ppsum').innerHTML = [['إجمالي الحساب', usd(tot), ''], ['الربح / الخسارة', usd(pl), pl >= 0 ? 'up' : 'dn', sign(pl / 1000)], ['الكاش المتاح', usd(pp.cash), ''], ['قيمة الأسهم', usd(mv), '', miss ? 'جارٍ تحديث الأسعار…' : '']]
    .map(([a, b, c, d]) => `<div><small>${a}</small><b class="n ${c}">${esc(b)}</b>${d ? `<small class="n">${esc(d)}</small>` : ''}</div>`).join('');
  $('ppt').innerHTML = `<thead><tr><th>السهم</th><th>الكمية</th><th>متوسط الشراء</th><th>السعر الحالي</th><th>الربح / الخسارة</th><th></th></tr></thead><tbody>${rows.join('') || '<tr><td colspan="6" class="empty">ما عندك مراكز. اكتب رمز سهم وكمية واضغط شراء.</td></tr>'}</tbody>`;
  $('pph').innerHTML = pp.log.slice(0, 30).map(l => `<li><span class="bdg ${l.side === 'buy' ? 'ok' : 'no'}">${l.side === 'buy' ? 'شراء' : 'بيع'}</span><b>${esc(OT.arName(l.s, l.s))}</b><span class="n">${fq(l.q)} × $${f2(l.p)}</span>${l.pl != null ? `<span class="n ${l.pl >= 0 ? 'up' : 'dn'}">${usd(l.pl)}</span>` : ''}<small class="n">${new Date(l.t).toLocaleString('en-GB', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})}</small></li>`).join('') || '<li class="sub">لا توجد عمليات بعد.</li>';
}
async function refreshPP() {
  for (const s of Object.keys(pp.pos)) { if (!visible('ppv')) return; try { await quote(s); } catch (e) { if (e.code === 429) break; } }
  drawPP();
}
OTX.pp = () => { drawPP(); refreshPP(); };
setInterval(() => { if (visible('ppv')) refreshPP(); }, 30000);
let ppT;
$('pps').addEventListener('input', () => {
  clearTimeout(ppT); const s = $('pps').value.trim().toUpperCase(); $('ppquote').textContent = '';
  if (!s) return;
  ppT = setTimeout(async () => {
    try { const q = await quote(s); if ($('pps').value.trim().toUpperCase() !== s) return;
      $('ppquote').textContent = q ? `السعر الحالي $${f2(q.c)} (${sign(q.dp)}) · تقدر تشتري حتى ${fq(Math.floor(pp.cash / q.c))} سهم${pp.pos[s] ? ' · عندك ' + fq(pp.pos[s].q) + ' سهم' : ''}` : 'لم نجد الرمز.'; } catch {}
  }, 400);
});
$('ppform').addEventListener('submit', async e => {
  e.preventDefault();
  const side = e.submitter?.dataset.side || 'buy', s = $('pps').value.trim().toUpperCase(), n = +$('ppq').value;
  const err = t => { $('pperr').textContent = t; $('pperr').hidden = !t; };
  err('');
  if (!s || !(n > 0)) return err('اكتب الرمز وكمية أكبر من صفر.');
  let q; try { q = await quote(s, 10e3); } catch { return err('تعذر جلب السعر، حاول مرة ثانية.'); }
  if (!q) return err('لم نجد الرمز ' + s + '.');
  const p = q.c, h = pp.pos[s];
  if (side === 'buy') {
    if (p * n > pp.cash + 1e-6) return err(`الكاش ما يكفي. تحتاج ${usd(p * n)} وعندك ${usd(pp.cash)}.`);
    pp.cash -= p * n;
    pp.pos[s] = h ? {q: h.q + n, c: (h.q * h.c + n * p) / (h.q + n)} : {q: n, c: p};
    pp.log.unshift({t: Date.now(), s, side, q: n, p});
  } else {
    if (!h || h.q < n - 1e-9) return err(`ما عندك ${fq(n)} سهم من ${s}${h ? '، عندك ' + fq(h.q) : ''}.`);
    pp.cash += p * n;
    pp.log.unshift({t: Date.now(), s, side, q: n, p, pl: (p - h.c) * n});
    if (h.q - n < 1e-9) delete pp.pos[s]; else h.q -= n;
  }
  pp.log = pp.log.slice(0, 200); savePP();
  $('ppq').value = ''; $('ppquote').textContent = OT.mktOpen === false ? 'تم التنفيذ على آخر سعر إغلاق لأن السوق مغلق.' : 'تم التنفيذ.';
  drawPP();
});
$('ppt').addEventListener('click', e => { const b = e.target.closest('[data-sell]'); if (!b) return; const s = b.dataset.sell; $('pps').value = s; $('ppq').value = pp.pos[s].q; $('ppq').focus(); $('pps').dispatchEvent(new Event('input')); });
$('ppreset').addEventListener('click', e => {
  const b = e.currentTarget;
  if (b.dataset.sure) { pp = PP0(); savePP(); drawPP(); delete b.dataset.sure; b.textContent = 'ابدأ من جديد'; b.classList.remove('dn'); return; }
  b.dataset.sure = 1; b.textContent = 'تأكيد: مسح كل العمليات'; b.classList.add('dn');
  setTimeout(() => { delete b.dataset.sure; b.textContent = 'ابدأ من جديد'; b.classList.remove('dn'); }, 3000);
});

/* ================= calendar: earnings & dividends ================= */
let calMode = 'earn', calScope = 'mine';
seg('calmode', 'c', v => { calMode = v; OTX.cal(); });
seg('calscope', 's', v => { calScope = v; OTX.cal(); });
const mine = () => new Set([...OT.port.map(h => h.s), OT.cur, ...OT.watch].filter(Boolean));
const HOUR = {bmo: 'قبل الافتتاح', amc: 'بعد الإغلاق', dmh: 'خلال التداول'};
function group(items, day, row) {
  const by = {}; for (const it of items) (by[day(it)] ||= []).push(it);
  return Object.keys(by).sort((a, b) => a - b).map(d => `<h4 class="calh">${esc(dstr(+d))}${+d === today() ? ' · اليوم' : ''}</h4><ul class="cal">${by[d].map(row).join('')}</ul>`).join('');
}
function earnList() {
  const keep = new Set([...Object.keys(CO), ...mine()]), t0 = today();
  return OT.cached('earn_' + t0, async () => {
    const r = await OT.fh('/calendar/earnings', {from: ymd(t0 - 10), to: ymd(t0 + 45)});
    return (r.earningsCalendar || []).filter(x => keep.has(x.symbol)).map(x => ({s: x.symbol, d: Math.floor(Date.parse(x.date) / DAY), h: x.hour, ea: x.epsActual, ee: x.epsEstimate, ra: x.revenueActual, re: x.revenueEstimate, q: x.quarter, y: x.year}));
  }, 6 * 3600e3);
}
OTX.cal = async function () {
  const out = $('calout'), set = calScope === 'mine' ? mine() : new Set(Object.keys(CO));
  if (calMode === 'div') {
    if (!OT.FUND) { out.innerHTML = OT.SK.block(4); return; }
    const it = [...set].map(t => ({t, d: divInfo(t)})).filter(x => x.d && x.d.next - today() <= 95).sort((a, b) => a.d.next - b.d.next);
    out.innerHTML = it.length ? group(it, x => x.d.next, ({t, d}) => { const p = OT.quotes[t]?.c || F(t)?.close; return `<li><button class="lnk" data-s="${esc(t)}"><b>${esc(OT.arName(t, t))}</b><small class="n">${esc(t)}</small></button><span class="n">$${d.amt} للسهم</span><small>${FREQ[d.freq]}${p ? ' · عائد ' + (d.annual / p * 100).toFixed(2) + '%' : ''}</small></li>`; })
      + '<p class="sub">تواريخ الاستحقاق متوقعة من نمط التوزيعات السابقة، وقد تعلن الشركة تاريخاً مختلفاً.</p>'
      : `<p class="sub">ما فيه توزيعات متوقعة خلال 3 شهور${calScope === 'mine' ? ' لأسهم محفظتك والمتابعة. جرّب "كل الشركات".' : '.'}</p>`;
    return;
  }
  out.innerHTML = OT.SK.block(5);
  try {
    const list = await earnList();
    if (calMode !== 'earn') return;
    const it = list.filter(x => set.has(x.s));
    const up = it.filter(x => x.d >= today()).sort((a, b) => a.d - b.d), past = it.filter(x => x.d < today()).sort((a, b) => b.d - a.d);
    const row = x => {
      const beat = x.ea != null && x.ee != null ? (x.ea >= x.ee ? '<span class="bdg ok">فاق التوقعات</span>' : '<span class="bdg no">أقل من التوقعات</span>') : '';
      return `<li><button class="lnk" data-s="${esc(x.s)}"><b>${esc(OT.arName(x.s, x.s))}</b><small class="n">${esc(x.s)}</small></button>${x.ea != null ? `<span class="n">ربح السهم $${f2(x.ea)} مقابل توقع $${x.ee != null ? f2(x.ee) : '—'}</span>${beat}` : `<span>${x.ee != null ? 'التوقع: <span class="n">$' + f2(x.ee) + '</span> للسهم' : ''}</span>`}<small>${HOUR[x.h] || ''}${x.q ? ' · الربع ' + x.q + ' ' + x.y : ''}</small></li>`;
    };
    out.innerHTML = (up.length ? '<h3>القادمة</h3>' + group(up, x => x.d, row) : `<p class="sub">ما فيه إعلانات أرباح خلال 45 يوم${calScope === 'mine' ? ' لأسهم محفظتك والمتابعة. جرّب "كل الشركات".' : '.'}</p>`)
      + (past.length ? '<h3>آخر النتائج</h3>' + group(past, x => x.d, row) : '')
      + '<p class="sub">المواعيد من Finnhub وقد تتغير. "فاق التوقعات" يعني ربح السهم الفعلي أعلى من متوسط توقعات المحللين.</p>';
  } catch (e) {
    out.innerHTML = `<p class="sub">${e.code === 429 ? 'طلبات كثيرة، انتظر دقيقة وحاول مرة ثانية.' : e.code === 403 ? 'تقويم الأرباح غير متاح في باقة Finnhub الحالية.' : 'تعذر تحميل تقويم الأرباح.'}</p>`;
  }
};
$('calout').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) location.hash = b.dataset.s; });

/* ================= AI analyst (Claude) ================= */
const MODEL = 'claude-opus-5-5';
const SYS = `أنت المحلل الذكي داخل تطبيق Omar Trading، وهو تطبيق شخصي لمستخدم سعودي يتابع الأسهم الأمريكية.
- أجب بالعربية البسيطة الواضحة، باختصار ودقة، وبعناوين قصيرة ونقاط عند الحاجة. تجنب الجداول العريضة لأن الشاشة قد تكون جوال.
- اعتمد أولاً على بيانات التطبيق المرفقة مع السؤال واذكر تاريخها عند الحاجة. إذا استخدمت معرفتك العامة فوضّح أنها قد لا تكون محدثة. لا تخترع أرقاماً غير موجودة.
- لا تعطِ أمراً مباشراً بالشراء أو البيع ولا سعراً مستهدفاً مؤكداً؛ اعرض الإيجابيات والمخاطر والسيناريوهات واترك القرار للمستخدم.
- مؤشر التوافق الشرعي في التطبيق تقديري؛ في الأسئلة الشرعية وضّح ذلك وانصح بالرجوع لجهة شرعية معتمدة.`;
let msgs = [], lastCtx = '', busy = false, sdk = null, pendingQ = '', forceSetup = false;
const clKey = () => store.get('cl_key', '');
function md(s) {
  const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const out = []; let list = null, tbl = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } if (tbl) { out.push('</table></div>'); tbl = null; } };
  for (const raw of s.split('\n')) {
    const l = raw.trim(); let m;
    if (/^\|.*\|$/.test(l)) { if (/^\|[\s:|-]+\|$/.test(l)) continue; if (!tbl) { close(); out.push('<div class="scroll"><table class="mdt">'); tbl = 1; } out.push('<tr>' + l.slice(1, -1).split('|').map(c => `<td>${inl(c.trim())}</td>`).join('') + '</tr>'); continue; }
    if ((m = l.match(/^#{1,4}\s+(.*)/))) { close(); out.push(`<h4>${inl(m[1])}</h4>`); }
    else if ((m = l.match(/^[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inl(m[1])}</li>`); }
    else if ((m = l.match(/^\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inl(m[1])}</li>`); }
    else if (!l) close();
    else if (/^-{3,}$/.test(l)) { close(); out.push('<hr>'); }
    else { close(); out.push(`<p>${inl(l)}</p>`); }
  }
  close(); return out.join('');
}
function bubble(role, html) {
  const d = document.createElement('div'); d.className = 'msg ' + role; d.innerHTML = html;
  $('chat').append(d); d.scrollIntoView({block: 'end', behavior: 'smooth'}); return d;
}
function context() {
  const L = [`تاريخ اليوم: ${new Date().toISOString().slice(0, 10)}. السوق الأمريكي ${OT.mktOpen ? 'مفتوح' : 'مغلق'} الآن.`];
  const s = OT.cur;
  if (s) {
    const q = OT.quotes[s], m = OT.metric || {}, h = OT.FUND && OT.sharia(s, q?.c);
    const v = k => m[k] != null ? (+m[k]).toFixed(2) : 'غير متوفر';
    L.push(`الشركة المفتوحة في التطبيق: ${OT.coName || OT.arName(s, s)} (${s})، القطاع: ${CO[s]?.sec || 'غير محدد'}.`);
    if (q) L.push(`السعر $${f2(q.c)}، تغير اليوم ${sign(q.dp)}، إغلاق أمس $${f2(q.pc)}.`);
    L.push(`مؤشرات Finnhub: القيمة السوقية (مليون $) ${v('marketCapitalization')}، مكرر الربحية ${v('peTTM')}، السعر/المبيعات ${v('psTTM')}، السعر/القيمة الدفترية ${v('pbQuarterly')}، نمو الإيرادات السنوي % ${v('revenueGrowthTTMYoy')}، هامش صافي الربح % ${v('netProfitMarginTTM')}، العائد على حقوق الملكية % ${v('roeTTM')}، الدين/حقوق الملكية ${v('totalDebt/totalEquityAnnual')}، عائد التوزيعات % ${v('dividendYieldIndicatedAnnual')}، بيتا ${v('beta')}، أعلى 52 أسبوع ${v('52WeekHigh')}، أدنى 52 أسبوع ${v('52WeekLow')}.`);
    if (h) L.push(`التوافق الشرعي التقديري في التطبيق: ${h.lab}. ${h.why.join(' ')}`);
  }
  const port = OT.port;
  if (port.length) L.push('محفظة المستخدم: ' + port.map(x => { const p = OT.quotes[x.s]?.c; return `${x.s} ${fq(x.q)} سهم بمتوسط $${f2(x.c)}${p ? `، السعر الآن $${f2(p)} (${sign((p / x.c - 1) * 100)})` : ''}`; }).join('؛ ') + '.');
  return L.join('\n');
}
function aiUI() {
  const has = !!clKey() && !forceSetup;
  $('aisetup').hidden = has; $('aidel').hidden = !clKey(); $('aiform').hidden = !has; $('sugg').hidden = !has;
  const n = OT.cur ? (OT.coName || OT.arName(OT.cur, OT.cur)) : '';
  $('aictx').textContent = `اسأل بالعربي عن أي شركة أو عن محفظتك. مع كل سؤال يُرسل للمحلل ملخص من التطبيق${n ? ' عن ' + n : ''}${OT.port.length ? ' وعن محفظتك' : ''} عشان تكون الإجابة مبنية على أرقام حقيقية.`;
  const S = [n && `حلل لي ${n}`, n && `وش أكبر المخاطر على ${n}؟`, OT.port.length && 'قيّم محفظتي: التنويع والمخاطر', 'اشرح لي مكرر الربحية ببساطة', 'وش الفرق بين النمو والقيمة في الأسهم؟'].filter(Boolean);
  $('sugg').innerHTML = S.map(t => `<button>${esc(t)}</button>`).join('');
  if (!$('chat').children.length) $('chat').innerHTML = '<p class="sub empty">ابدأ بسؤال، أو اختر من الاقتراحات.</p>';
}
OTX.ai = () => {
  drawBal();
  aiUI();
  if (pendingQ && clKey()) { $('aiq').value = pendingQ; pendingQ = ''; $('aiq').focus(); }
  else if (!clKey()) $('aikey').focus();
};
$('aikf').addEventListener('submit', e => {
  e.preventDefault(); const k = $('aikey').value.trim();
  if (!/^sk-ant-/.test(k)) { $('aikey').setCustomValidity('المفتاح يبدأ بـ sk-ant-'); $('aikey').reportValidity(); return; }
  store.set('cl_key', k); $('aikey').value = ''; forceSetup = false; OTX.ai();
});
$('aidel').addEventListener('click', () => { store.set('cl_key', ''); forceSetup = false; OTX.ai(); });
$('aikey').addEventListener('input', () => $('aikey').setCustomValidity(''));
$('sugg').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !busy) { $('aiq').value = b.textContent; ask(); } });
$('aiform').addEventListener('submit', e => { e.preventDefault(); ask(); });
$('aiq').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(); } });
$('ainew').addEventListener('click', () => { if (busy) return; msgs = []; lastCtx = ''; $('chat').innerHTML = ''; aiUI(); });
function aiErr(e) {
  const st = e?.status, m = String(e?.message || '');
  if (e?.refusal) return 'اعتذر المحلل عن هذا الطلب. جرّب صياغة ثانية.';
  if (e?.limit) return `وصلت حد الصرف الشهري اللي حددته (${Math.round(store.get('aiLim', 0) * 100)} سنت). تقدر ترفعه من الإعدادات، أو تنتظر الشهر الجاي.`;
  if (st === 401) { store.set('cl_key', ''); return 'مفتاح Claude غير صحيح. أدخله من جديد من الإعدادات.'; }
  return /credit|billing/i.test(m) ? 'رصيدك في Anthropic ما يكفي. اشحن الرصيد من console.anthropic.com.' : st === 429 ? 'طلبات كثيرة، انتظر شوي وحاول مرة ثانية.' : st === 529 || st >= 500 ? 'خدمة المحلل مضغوطة الآن، حاول بعد دقيقة.' : 'تعذر الاتصال بالمحلل. تحقق من الإنترنت.';
}
async function claude() {
  if (overLimit()) throw Object.assign(new Error('limit'), {limit: true});
  if (!sdk) sdk = await import('./vendor/anthropic-sdk-1.17.0.mjs');
  return new sdk.Anthropic({apiKey: clKey(), dangerouslyAllowBrowser: true});
}
/* one-shot request used by news translation and the daily brief */
/* ---------- estimated remaining Claude credit ----------
   Anthropic has no balance endpoint for a normal API key, so: the user enters the balance shown in the Console once,
   and every request made from this device subtracts its cost, worked out from the token counts Anthropic returns. */
const PRICE = {'claude-opus-5-5': [4, 20], 'claude-opus-5': [5, 25], 'claude-opus-4-8': [5, 25], 'claude-opus-4-7': [5, 25], 'claude-sonnet-5-5': [2, 10], 'claude-sonnet-5': [2, 10], 'claude-haiku-5-5': [0.1, 0.5]};
const cents = v => (v * 100 < 10 ? (v * 100).toFixed(1) : Math.round(v * 100)) + ' سنت';
function spend(fin) {
  const u = fin?.usage; if (!u) return;
  const [pi, po] = PRICE[fin.model] || PRICE[Object.keys(PRICE).find(k => fin.model?.startsWith(k))] || [5, 25];
  const cost = ((u.input_tokens || 0) * pi + (u.cache_creation_input_tokens || 0) * pi * 1.25 + (u.cache_read_input_tokens || 0) * pi * 0.1 + (u.output_tokens || 0) * po) / 1e6;
  const b = store.get('aiBal', null) || {start: null, spent: 0, n: 0};
  b.spent += cost; b.n++; b.last = cost; store.set('aiBal', b);
  const mo = monthSpent(); mo.spent += cost; store.set('aiMon', mo); drawBal(); window.OTX?.limUI?.();
}
/* monthly spending limit (set in Settings): stop asking Claude once this month's estimated cost reaches it */
const ym = () => new Date().toISOString().slice(0, 7);
function monthSpent() { const m = store.get('aiMon', null); return m && m.m === ym() ? m : {m: ym(), spent: 0}; }
function overLimit() { const l = +store.get('aiLim', 0); return l > 0 && monthSpent().spent >= l; }
function drawBal() {
  $('aibal').hidden = !clKey();
  const b = store.get('aiBal', null);
  if (!b || b.start == null) {
    $('balv').textContent = '—'; $('balc').textContent = ''; $('balbar').style.width = '0';
    $('balnote').textContent = 'اكتب رصيدك الحالي من console.anthropic.com (صفحة Billing)، وأحسب لك كم يتبقى بعد كل سؤال.';
    $('balset').textContent = 'أدخل الرصيد'; return;
  }
  const left = Math.max(0, b.start - b.spent), pct = b.start ? left / b.start * 100 : 0;
  $('balv').textContent = '$' + left.toFixed(2); $('balc').innerHTML = `يعني تقريباً <span class="n">${Math.round(left * 100)}</span> سنت، من أصل <span class="n">$${b.start.toFixed(2)}</span>`;
  $('balbar').style.width = pct.toFixed(1) + '%'; $('aibal').classList.toggle('low', left < 0.5);
  $('balnote').textContent = (left < 0.5 ? '⚠️ رصيدك قرب يخلص، اشحنه من console.anthropic.com. ' : '') +
    (b.last != null ? `آخر طلب كلّف ${cents(b.last)} · ` : '') + `${b.n} طلب منذ آخر تعديل (الأسئلة والترجمة والملخصات). ` +
    'الرقم تقديري ويحسب طلبات هذا الجهاز فقط؛ الرصيد الأكيد في console.anthropic.com.';
  $('balset').textContent = 'تعديل الرصيد';
}
$('balset').addEventListener('click', () => { $('balf').hidden = !$('balf').hidden; if (!$('balf').hidden) { const b = store.get('aiBal', null); $('balin').value = b?.start != null ? Math.max(0, b.start - b.spent).toFixed(2) : ''; $('balin').focus(); } });
$('balf').addEventListener('submit', e => {
  e.preventDefault(); const v = parseFloat($('balin').value);
  if (!(v >= 0)) return;
  store.set('aiBal', {start: v, spent: 0, n: 0, at: Date.now()}); $('balf').hidden = true; drawBal();
});
OTX.drawBal = drawBal;
async function once(system, user, onText, effort = 'low', max = 4000) {
  const client = await claude();
  const stream = client.beta.messages.stream({
    model: MODEL, max_tokens: max, system, messages: [{role: 'user', content: user}],
    thinking: {type: 'adaptive'}, output_config: {effort},
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
  });
  let acc = ''; stream.on('text', t => { acc += t; onText?.(acc); });
  const fin = await stream.finalMessage(); spend(fin);
  if (fin.stop_reason === 'refusal') throw Object.assign(new Error('refusal'), {refusal: true});
  return acc;
}
async function ask() {
  const q = $('aiq').value.trim(); if (!q || busy) return;
  if (!clKey()) return OTX.ai();
  busy = true; $('aisend').disabled = true; $('aiq').value = '';
  $('chat').querySelector('.empty')?.remove();
  bubble('me', esc(q).replace(/\n/g, '<br>'));
  const ctx = context(), text = ctx !== lastCtx ? `<بيانات_التطبيق>\n${ctx}\n</بيانات_التطبيق>\n\n${q}` : q;
  msgs.push({role: 'user', content: text});
  const box = bubble('ai', '<p class="think">المحلل يفكر…</p>');
  let acc = '';
  try {
    const client = await claude();
    const stream = client.beta.messages.stream({
      model: MODEL, max_tokens: 8000, system: SYS, messages: msgs,
      thinking: {type: 'adaptive'}, output_config: {effort: 'medium'},
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    });
    stream.on('text', t => { acc += t; box.innerHTML = md(acc); });
    const fin = await stream.finalMessage(); spend(fin);
    if (fin.stop_reason === 'refusal') {
      msgs.pop();
      box.innerHTML = md(acc) + '<p class="sub">اعتذر المحلل عن إكمال الإجابة على هذا السؤال. جرّب صياغة ثانية.</p>';
    } else {
      msgs.push({role: 'assistant', content: fin.content});
      lastCtx = ctx;
      box.innerHTML = md(acc || fin.content.filter(b => b.type === 'text').map(b => b.text).join('\n')) + (fin.stop_reason === 'max_tokens' ? '<p class="sub">(الإجابة طويلة وانقطعت. اكتب "كمل" للمتابعة.)</p>' : '');
      OTX.onAnswer?.(box, acc);
    }
  } catch (e) {
    msgs.pop();
    box.innerHTML = `<p class="err">${aiErr(e)}</p>`;
  } finally {
    busy = false; $('aisend').disabled = false;
  }
}
/* settings dialog */
const clStatus = () => { $('clst').textContent = clKey() ? 'مفتاح المحلل الذكي محفوظ في هذا الجهاز.' : 'المحلل الذكي يحتاج مفتاح Claude (اختياري).'; };
$('gear').addEventListener('click', clStatus);
$('clkey').addEventListener('click', () => {
  $('dlg').close();
  forceSetup = true;
  if (location.hash === '#analyst') OTX.ai(); else location.hash = 'analyst';
});
clStatus();
OTX.askAI = q => { pendingQ = q; if (location.hash === '#analyst') OTX.ai(); else location.hash = 'analyst'; };
Object.assign(OTX, {monthSpent, overLimit, md, divInfo, earnList, clKey, once, aiErr, today, dstr, usd, sar, mine, FREQ, quote, seg, DAY});

/* map: hide non-compliant companies (default on) and a full-screen mode */
{
  const hb = $('maphal'); hb.checked = mapHalal;
  hb.addEventListener('change', () => { mapHalal = hb.checked; OT.store.set('mapHalal', mapHalal); $('hmtip').hidden = true; drawMap(); });
  const fs = $('mapfs');
  const setFull = on => { document.body.classList.toggle('hmfull', on); fs.textContent = on ? '✕ تصغير' : '⛶ ملء الشاشة'; fs.setAttribute('aria-pressed', on); $('hmtip').hidden = true; if (on) scrollTo(0, 0); requestAnimationFrame(drawMap); };
  fs.addEventListener('click', () => setFull(!document.body.classList.contains('hmfull')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('hmfull')) setFull(false); });
  addEventListener('hashchange', () => { if (document.body.classList.contains('hmfull')) setFull(false); });
}
}
