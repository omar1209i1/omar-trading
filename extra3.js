/* Omar Trading – Saudi market, insider "whale" radar, monthly report, achievements,
   occasions & zakat reminder. Uses window.OT (app.js) and window.OTX (extra.js, extra2.js). */
{
const {$, esc, f2, sign, fq, store} = OT;
const X = OTX, DAY = 864e5;
const today = () => Math.floor(Date.now() / DAY);
const ymd = d => new Date(d * DAY).toISOString().slice(0, 10);
const big = v => { const a = Math.abs(v); return (a >= 1e9 ? (v / 1e9).toFixed(2) + ' مليار' : a >= 1e6 ? (v / 1e6).toFixed(1) + ' مليون' : a >= 1e3 ? (v / 1e3).toFixed(0) + ' ألف' : f2(v)); };
const cls = v => v >= 0 ? 'up' : 'dn';
const isoDay = s => Math.floor(Date.parse(s) / DAY);

/* ================= occasions & zakat reminder ================= */
const HF = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {day: 'numeric', month: 'numeric', year: 'numeric'});
const hijri = d => { const p = Object.fromEntries(HF.formatToParts(d).map(x => [x.type, x.value])); return {d: +p.day, m: +p.month, y: parseInt(p.year)}; };
const HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
X.occ = () => {
  const now = new Date(), h = hijri(now), gm = now.getMonth() + 1, gd = now.getDate();
  if (h.m === 9) return `🌙 رمضان كريم، اليوم ${h.d} رمضان. تقبّل الله صيامكم`;
  if (h.m === 10 && h.d <= 3) return '🎉 عيدكم مبارك، وكل عام وأنتم بخير';
  if (h.m === 12 && h.d === 9) return '🤲 يوم عرفة، لا تنسى الصيام والدعاء';
  if (h.m === 12 && h.d >= 10 && h.d <= 13) return '🐑 عيد أضحى مبارك، وكل عام وأنتم بخير';
  if (h.m === 1 && h.d === 1) return `🌙 سنة هجرية سعيدة، أهلاً بعام ${h.y}`;
  if (gm === 9 && gd === 23) return '🇸🇦 اليوم الوطني السعودي، كل عام والوطن بخير';
  if (gm === 2 && gd === 22) return '🇸🇦 يوم التأسيس، يوم بدينا';
  if (now.getDay() === 5) return '🕌 جمعة مباركة';
  return '';
};
const zd = store.get('zdate', null);
if (zd) { $('zday').value = zd.d; $('zmon').value = zd.m; }
const saveZ = () => { const d = +$('zday').value, m = +$('zmon').value; store.set('zdate', d && m ? {d, m} : null); };
$('zday').addEventListener('change', saveZ); $('zmon').addEventListener('change', saveZ);
function daysToHijri(d, m) {
  for (let i = 0; i < 360; i++) { const h = hijri(new Date(Date.now() + i * DAY)); if (h.m === m && h.d === d) return i; }
  return null;
}
X.zakatLine = () => {
  const z = store.get('zdate', null); if (!z || !OT.port.length) return '';
  const n = daysToHijri(z.d, z.m); if (n == null || n > 14) return '';
  return n === 0 ? `⏰ اليوم موعد زكاتك (${z.d} ${HM[z.m - 1]}). المبلغ التقديري في "محفظتي".`
    : `⏰ باقي ${n} ${n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم'} على موعد زكاتك (${z.d} ${HM[z.m - 1]}). المبلغ التقديري في "محفظتي".`;
};

/* ================= Saudi market ================= */
let SAQ = null, saSec = 'all', saOrder = 'def', saCur = null, saRng = '252';
const saName = t => SACO[t]?.n || t;
const saF = t => OT.FUND?.f?.[t + '.SR'];
function saPrice(t) {
  const q = SAQ?.q?.[t]; if (q) return {p: q[0], pc: q[1], h: q[2], l: q[3], t: q[4], dp: q[1] ? (q[0] / q[1] - 1) * 100 : 0};
  const f = saF(t); return f ? {p: f.close, pc: f.prev, dp: f.prev ? (f.close / f.prev - 1) * 100 : 0} : null;
}
function saOpen() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(new Date()).map(x => [x.type, x.value]));
  const mins = +p.hour * 60 + +p.minute;
  return /Sun|Mon|Tue|Wed|Thu/.test(p.weekday) && mins >= 600 && mins < 900;
}
async function loadSAQ() {
  try { const r = await fetch('data/sa.json', {cache: 'no-cache'}); if (r.ok) SAQ = await r.json(); } catch {}
}
function saSharia(t, price) {
  const a = SA_ACT[t], f = saF(t);
  if (a?.[0] === 'x') return {st: 'no', lab: 'غير متوافق', why: [a[1]]};
  if (a?.[0] === 'ok') return {st: 'ok', lab: 'متوافق (تقديري)', why: [a[1]]};
  if (a?.[0] === 'r') return {st: 'rev', lab: 'يحتاج مراجعة', why: [a[1]]}; // ratio screens don't apply to banks/insurers
  if (!f || !f.shares) return a ? {st: 'rev', lab: 'يحتاج مراجعة', why: [a[1]]} : {st: 'na', lab: 'لا تتوفر بيانات', why: []};
  const mc = (price || f.close) * f.shares, dr = (f.debt || 0) / mc, ir = f.intr && f.rev ? f.intr / f.rev : null, why = [];
  let st = a ? 'rev' : 'ok';
  if (a) why.push(a[1]);
  why.push(`الديون ${(dr * 100).toFixed(1)}% من القيمة السوقية، والحد الأعلى 30%${dr >= .3 ? ' (تتجاوز الحد)' : ''}.`);
  if (ir != null) why.push(`إيرادات الفوائد ${(ir * 100).toFixed(1)}% من الإيرادات، والحد الأعلى 5%${ir >= .05 ? ' (تتجاوز الحد)' : ''}.`);
  if (dr >= .3 || (ir != null && ir >= .05)) st = 'no';
  return {st, lab: {ok: 'متوافق (تقديري)', no: 'غير متوافق', rev: 'يحتاج مراجعة'}[st], why};
}
function tasiHTML() {
  const q = SAQ?.q?.TASI, open = saOpen();
  const upd = SAQ ? Math.round((Date.now() / 1000 - SAQ.updated) / 60) : null;
  return `${q ? `<div><small>مؤشر تاسي</small><b class="n">${f2(q[0])}</b><span class="n ${cls(q[0] - q[1])}">${sign((q[0] / q[1] - 1) * 100)}</span></div>` : ''}
    <div><small>حالة السوق</small><b>${open ? '🟢 مفتوح' : 'مغلق'}</b><span class="sub0">${open ? 'حتى 3:00 م' : 'يفتح الأحد إلى الخميس 10:00 ص'}</span></div>
    ${upd != null ? `<div><small>آخر تحديث للأسعار</small><b>${upd < 1 ? 'الآن' : upd < 60 ? 'قبل ' + upd + ' دقيقة' : upd < 1440 ? 'قبل ' + Math.round(upd / 60) + ' ساعة' : 'قبل ' + Math.round(upd / 1440) + ' يوم'}</b><span class="sub0">${open ? 'تتحدث كل 20 دقيقة تقريباً' : 'آخر إغلاق'}</span></div>` : ''}`;
}
function saList() {
  $('sachips').innerHTML = ['all', ...Object.keys(SA_SECTORS)].map(s => `<button data-c="${esc(s)}" aria-pressed="${s === saSec}">${s === 'all' ? 'كل القطاعات' : esc(s)}</button>`).join('');
  let l = Object.entries(SACO).filter(([, c]) => saSec === 'all' || c.sec === saSec).map(([t, c]) => ({t, n: c.n, q: saPrice(t)}));
  if (saOrder !== 'def') l.sort((a, b) => ((b.q?.dp ?? -99) - (a.q?.dp ?? -99)) * (saOrder === 'up' ? 1 : -1));
  $('salist').innerHTML = l.map(({t, n, q}) => `<button data-s="${t}"><b>${esc(n)}</b><span class="n p">${q ? f2(q.p) : '…'}</span><small class="n">${t}</small><small class="n p ${q ? cls(q.dp) : ''}">${q ? sign(q.dp) : ''}</small>${OT.FUND ? OT.badge(saSharia(t, q?.p)) : ''}</button>`).join('');
}
function lineChart(svg, pts, ref) {
  const W = svg.clientWidth || 600, H = svg.clientHeight || 220; if (pts.length < 2) { svg.innerHTML = ''; return; }
  const vs = pts.map(p => p[1]); let mn = Math.min(...vs), mx = Math.max(...vs); const pad = (mx - mn) * .1 || 1; mn -= pad; mx += pad;
  const L = 6, R = W - 60, T = 8, B = H - 8, x = t => L + (R - L) * (t - pts[0][0]) / ((pts[pts.length - 1][0] - pts[0][0]) || 1), y = v => B - (B - T) * (v - mn) / (mx - mn);
  const up = pts[pts.length - 1][1] >= (ref ?? pts[0][1]), col = up ? '#8fd3ff' : '#ff5c8a';
  const d = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1)).join('');
  const grid = [0, 1, 2, 3].map(k => { const v = mn + (mx - mn) * (k + .5) / 4; return `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${R + 6}" y="${y(v) + 4}">${f2(v)}</text>`; }).join('');
  svg.innerHTML = `${grid}<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${x(pts[pts.length - 1][0])},${B}L${L},${B}Z" fill="url(#sg)"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>`;
}
async function saDetail(t) {
  saCur = t; const q = saPrice(t), f = saF(t), c = SACO[t];
  if (!c) { $('sadet').innerHTML = '<p class="sub">الشركة غير موجودة في القائمة.</p>'; return; }
  const p = q?.p, mc = p && f?.shares ? p * f.shares : null, dv = X.divInfo(t + '.SR'), sh = OT.FUND ? saSharia(t, p) : null;
  const k = [
    ['القيمة السوقية', mc ? big(mc) + ' ر.س' : '—'],
    ['مكرر الربحية', mc && f?.ni > 0 ? (mc / f.ni).toFixed(1) : f?.ni < 0 ? 'خسارة' : '—'],
    ['هامش صافي الربح', f?.ni && f?.rev ? (f.ni / f.rev * 100).toFixed(1) + '%' : '—'],
    ['عائد التوزيعات', dv && p ? (dv.annual / p * 100).toFixed(2) + '%' : 'لا توزع بانتظام'],
    ['الديون / القيمة السوقية', mc && f?.debt != null ? (f.debt / mc * 100).toFixed(1) + '%' : '—'],
  ];
  $('sadet').innerHTML = `<button class="ghost sm" data-back>← رجوع للقائمة</button>
    <div class="idt"><div><p class="name">${esc(c.n)}</p><p class="meta"><span class="n">${t}</span> · ${esc(c.sec)}</p>${sh ? `<p class="shb">الشريعة: ${OT.badge(sh)}</p>` : ''}</div></div>
    <div class="px"><span class="big n">${p ? f2(p) : '—'}</span><span class="sub0">ر.س</span>${q ? `<span class="chg n ${cls(q.dp)}">${(p - q.pc >= 0 ? '+' : '') + f2(p - q.pc)} (${sign(q.dp)})</span>` : ''}</div>
    ${q?.h ? `<div class="day"><span>أعلى اليوم <b class="n">${f2(q.h)}</b></span><span>أدنى اليوم <b class="n">${f2(q.l)}</b></span><span>الإغلاق السابق <b class="n">${f2(q.pc)}</b></span></div>` : ''}
    <div class="rng" id="sarng">${[['22', 'شهر'], ['130', '6 شهور'], ['252', 'سنة'], ['all', '5 سنوات']].map(([r, l]) => `<button data-r="${r}" aria-pressed="${r === saRng}">${l}</button>`).join('')}</div>
    <svg class="sach" id="sach" role="img" aria-label="رسم سعر السهم"></svg>
    <p class="hint" id="sahint"></p>
    <div class="kpis">${k.map(([a, b]) => `<div class="kpi"><small>${a}</small><b class="n">${esc(b)}</b></div>`).join('')}</div>
    ${sh?.why.length ? `<div class="shcard"><h3>التوافق مع الشريعة ${OT.badge(sh)}</h3><ul>${sh.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><small>تقدير آلي، والمرجع قوائم الجهات الشرعية المعتمدة (مثل الهيئة الشرعية لمصرف الراجحي أو البلاد).</small></div>` : ''}
    ${X.clKey() ? '<button class="ghost" data-askai>اسأل المحلل الذكي عن الشركة</button>' : ''}`;
  $('sadet').hidden = false; $('salst').hidden = true; scrollTo({top: 0});
  const h = await OT.loadHist(t + '.SR'); if (saCur !== t) return;
  saChart(h, q);
}
function saChart(h, q) {
  if (!h || !h.t.length) { $('sach').innerHTML = ''; $('sahint').textContent = 'لا يتوفر سعر تاريخي.'; return; }
  const n = saRng === 'all' ? h.t.length : +saRng, i0 = Math.max(0, h.t.length - n);
  const pts = h.t.slice(i0).map((t, i) => [t, h.c[i0 + i]]);
  if (q?.t && Math.floor(q.t / 86400) > pts[pts.length - 1][0]) pts.push([Math.floor(q.t / 86400), q.p]);
  lineChart($('sach'), pts);
  const a = pts[0][1], b = pts[pts.length - 1][1];
  $('sahint').innerHTML = `التغير خلال الفترة: <span class="n ${cls(b - a)}">${sign((b / a - 1) * 100)}</span>، من <span class="n">${f2(a)}</span> إلى <span class="n">${f2(b)}</span> ر.س`;
}
X.sa = async function (t) {
  if (!SAQ) await loadSAQ();
  $('tasi').innerHTML = tasiHTML();
  $('sanote').textContent = 'أسعار السوق السعودي من Yahoo Finance، وتتحدث كل 20 دقيقة تقريباً وقت التداول، فممكن تتأخر عن تداول بدقائق.';
  if (t) return saDetail(t);
  $('sadet').hidden = true; $('salst').hidden = false; saCur = null; saList();
};
$('sachips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; saSec = b.dataset.c; saList(); });
$('sasort').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; saOrder = b.dataset.o; $('sasort').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); saList(); });
$('salist').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = 'saudi/' + b.dataset.s; });
$('sadet').addEventListener('click', async e => {
  if (e.target.closest('[data-back]')) { location.hash = 'saudi'; return; }
  if (e.target.closest('[data-askai]')) {
    const t = saCur, q = saPrice(t), f = saF(t), mc = q && f?.shares ? q.p * f.shares : null;
    X.askAI(`حلل لي سهم ${saName(t)} (${t}) في السوق السعودي، قطاع ${SACO[t].sec}. بيانات من التطبيق: السعر ${q ? f2(q.p) : '—'} ر.س، تغير اليوم ${q ? sign(q.dp) : '—'}، القيمة السوقية ${mc ? big(mc) + ' ر.س' : 'غير متوفرة'}${mc && f?.ni ? '، مكرر الربحية ' + (mc / f.ni).toFixed(1) : ''}${f?.ni && f?.rev ? '، هامش صافي الربح ' + (f.ni / f.rev * 100).toFixed(1) + '%' : ''}. وش وضعها المالي، وأهم الإيجابيات والمخاطر؟`);
    return;
  }
  const r = e.target.closest('#sarng button'); if (!r) return;
  saRng = r.dataset.r; $('sarng').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === r));
  saChart(await OT.loadHist(saCur + '.SR'), saPrice(saCur));
});
setInterval(async () => { if (!$('sav').hidden && document.visibilityState === 'visible' && saOpen()) { await loadSAQ(); $('tasi').innerHTML = tasiHTML(); if (!saCur) saList(); } }, 300e3);
loadSAQ();
X.tasiQ = () => SAQ?.q?.TASI;
X.saLine = () => { const q = SAQ?.q?.TASI; return q ? `🇸🇦 تاسي <b class="n">${f2(q[0])}</b> <b class="n ${cls(q[0] - q[1])}">${sign((q[0] / q[1] - 1) * 100)}</b>${saOpen() ? ' والسوق السعودي مفتوح' : ''}.` : ''; };
const prevFund = X.fund; X.fund = () => { prevFund?.(); if (!$('sav').hidden) X.sa(saCur); };

/* ================= whale radar (insider transactions) ================= */
function insiders(s) {
  return OT.cached('ins_' + s, async () => {
    const r = await OT.fh('/stock/insider-transactions', {symbol: s, from: ymd(today() - 183)});
    return (r.data || []).filter(x => (x.transactionCode === 'P' || x.transactionCode === 'S') && x.change && x.transactionPrice > 0)
      .map(x => ({n: x.name, c: x.change, p: x.transactionPrice, d: x.transactionDate || x.filingDate}))
      .sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 80);
  }, 12 * 3600e3);
}
const txRow = (x, sym) => `<li><span class="dt n">${esc(x.d)}</span>${sym ? `<button class="chip" data-s="${esc(sym)}">${esc(OT.arName(sym, sym))}</button>` : ''}<span class="bdg ${x.c > 0 ? 'ok' : 'no'}">${x.c > 0 ? 'شراء' : 'بيع'}</span><b dir="ltr">${esc(x.n)}</b><span class="n">${fq(Math.abs(x.c))} سهم × $${f2(x.p)} = $${big(Math.abs(x.c) * x.p)}</span></li>`;
async function whales(sym) {
  const el = $('whale'); el.innerHTML = '<p class="sub">جارٍ التحميل…</p>';
  try {
    const l = await insiders(sym); if (sym !== OT.cur) return;
    if (!l.length) { el.innerHTML = '<p class="sub">ما فيه عمليات شراء أو بيع من المدراء وكبار الملاك في السوق آخر 6 شهور.</p>'; return; }
    const buy = l.filter(x => x.c > 0), sell = l.filter(x => x.c < 0), val = a => a.reduce((s, x) => s + Math.abs(x.c) * x.p, 0);
    const bv = val(buy), sv = val(sell);
    const sig = buy.length >= 2 && bv > sv * .25 ? '🟢 فيه شراء واضح من داخل الشركة. هذي عادة إشارة ثقة، لأن المدير يشتري بفلوسه.'
      : buy.length ? '🟡 فيه شراء من الداخل، بس قليل مقارنة بالبيع.'
      : '⚪ كله بيع. البيع من المدراء شائع لأسباب شخصية أو ضريبية، وما يعني دايماً شي سلبي، لكن الشراء هو الإشارة الأقوى.';
    el.innerHTML = `<div class="pfsum mini"><div><small>عمليات الشراء</small><b class="n up">${buy.length}</b><small class="n">$${big(bv)}</small></div><div><small>عمليات البيع</small><b class="n dn">${sell.length}</b><small class="n">$${big(sv)}</small></div><div><small>الصافي</small><b class="n ${cls(bv - sv)}">${bv - sv >= 0 ? '+' : '-'}$${big(Math.abs(bv - sv))}</b></div></div>
      <p class="wsig">${sig}</p><ul class="cal wl">${l.slice(0, 10).map(x => txRow(x)).join('')}</ul>`;
  } catch (e) {
    el.innerHTML = `<p class="sub">${e.code === 403 ? 'بيانات المدراء غير متاحة في باقة Finnhub الحالية.' : e.code === 429 ? 'طلبات كثيرة، افتح الشركة بعد دقيقة.' : 'تعذر تحميل بيانات المدراء.'}</p>`;
  }
}
X.whaleFeed = async (el, alive) => {
  el.innerHTML = '<li class="sub">جارٍ تحميل عمليات المدراء لأسهمك…</li>';
  const all = [], syms = [...X.mine()].slice(0, 12);
  for (const [i, s] of syms.entries()) {
    try { (await insiders(s)).forEach(x => all.push({...x, s})); } catch (e) { if (e.code === 429) break; if (e.code === 403) { el.innerHTML = '<li class="sub">بيانات المدراء غير متاحة في باقة Finnhub الحالية.</li>'; return; } }
    if (!alive()) return;
    drawFeed(el, all, i < syms.length - 1);
  }
  drawFeed(el, all, false);
};
function drawFeed(el, all, more) {
  const l = all.filter(x => today() - isoDay(x.d) <= 90).sort((a, b) => a.d < b.d ? 1 : -1);
  const buys = l.filter(x => x.c > 0);
  el.innerHTML = l.length ? `<li class="wsum">${buys.length ? `🟢 شراء من الداخل آخر 3 شهور في: ${[...new Set(buys.map(x => x.s))].map(s => `<button class="chip" data-s="${esc(s)}">${esc(OT.arName(s, s))}</button>`).join(' ')}` : '⚪ ما فيه شراء من المدراء في أسهمك آخر 3 شهور، كله بيع.'}<small>الشراء من الداخل إشارة ثقة أقوى من البيع.</small></li>` + l.slice(0, 40).map(x => txRow(x, x.s)).join('')
    : `<li class="sub">${more ? 'جارٍ تحميل عمليات المدراء لأسهمك…' : 'ما فيه عمليات للمدراء في أسهمك آخر 3 شهور.'}</li>`;
  if (more && l.length) el.insertAdjacentHTML('beforeend', '<li class="sub">جارٍ تحميل البقية…</li>');
}
const prevCo = X.co; X.co = sym => { prevCo?.(sym); whales(sym); };

/* ================= monthly report ================= */
const monthName = (y, m) => new Date(Date.UTC(y, m, 1)).toLocaleDateString('ar-u-nu-latn', {month: 'long', year: 'numeric', timeZone: 'UTC'});
const priceBefore = (h, d) => { let v = null; for (let i = 0; i < h.t.length && h.t[i] < d; i++) v = h.c[i]; return v; };
async function monthReport() {
  const now = new Date(), y = now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear(), m = (now.getUTCMonth() + 11) % 12;
  const s0 = Date.UTC(y, m, 1) / DAY, s1 = Date.UTC(y, m + 1, 1) / DAY;
  let v0 = 0, v1 = 0, div = 0; const rows = [];
  for (const h of OT.port) {
    const hs = await OT.loadHist(h.s); if (!hs) continue;
    const a = priceBefore(hs, s0), b = priceBefore(hs, s1); if (!a || !b) continue;
    v0 += a * h.q; v1 += b * h.q; rows.push({s: h.s, r: (b / a - 1) * 100});
    for (const [d, amt] of OT.FUND?.f?.[h.s]?.divs || []) if (d >= s0 && d < s1) div += amt * h.q;
  }
  if (!rows.length) return null;
  const spy = await OT.loadHist('SPY'), sa = spy && priceBefore(spy, s0), sb = spy && priceBefore(spy, s1);
  rows.sort((a, b) => b.r - a.r);
  return {title: monthName(y, m), ret: (v1 / v0 - 1) * 100, pl: v1 - v0, spy: sa && sb ? (sb / sa - 1) * 100 : null, best: rows[0], worst: rows[rows.length - 1], div, n: rows.length};
}
async function showReport(auto) {
  const r = await monthReport();
  if (!r) { if (!auto) { $('mbody').innerHTML = '<h3>تقرير الشهر</h3><p class="sub">أضف أسهم لمحفظتك عشان يطلع لك التقرير.</p>'; $('mdlg').showModal(); } return false; }
  const beat = r.spy != null ? r.ret - r.spy : null, nm = s => esc(OT.arName(s, s));
  $('mbody').innerHTML = `<h3>📅 تقرير شهر ${esc(r.title)}</h3>${name() ? `<p class="sub">يا ${esc(name())}، هذا ملخص محفظتك الشهر اللي فات.</p>` : ''}
    <div class="pfsum mini"><div><small>أداء محفظتك</small><b class="n ${cls(r.ret)}">${sign(r.ret)}</b><small class="n money">${r.pl >= 0 ? '+' : '-'}$${f2(Math.abs(r.pl))}</small></div>
    ${r.spy != null ? `<div><small>السوق (S&P 500)</small><b class="n ${cls(r.spy)}">${sign(r.spy)}</b></div>` : ''}</div>
    <ul class="bl">
      ${beat != null ? `<li>${beat >= 0 ? `👏 تفوقت على السوق بفارق <b class="n up">${sign(beat)}</b>` : `📉 السوق تفوق عليك بفارق <b class="n dn">${sign(-beat).replace('+', '')}</b>. ما يعني إنك غلطان، الحكم على سنة أو أكثر.`}</li>` : ''}
      ${r.n > 1 ? `<li>🚀 أفضل سهم: ${nm(r.best.s)} <b class="n ${cls(r.best.r)}">${sign(r.best.r)}</b></li><li>🔻 أضعف سهم: ${nm(r.worst.s)} <b class="n ${cls(r.worst.r)}">${sign(r.worst.r)}</b></li>` : ''}
      ${r.div ? `<li>💵 توزيعات استحقت لك تقريباً: <b class="n money">$${f2(r.div)}</b></li>` : ''}
    </ul><p class="sub">محسوب على كمياتك الحالية وأسعار الإغلاق، ولا يشمل الأسهم اللي ما لها سعر في بداية الشهر.</p>`;
  $('mdlg').showModal(); return true;
}
const name = () => String(store.get('uname', '') || '').trim();
$('mrepb').addEventListener('click', () => showReport(false));
$('mclose').addEventListener('click', () => $('mdlg').close());
(async function autoReport() {
  const key = new Date().toISOString().slice(0, 7);
  if (store.get('mrep', '') === key || !OT.port.length) return;
  await new Promise(r => setTimeout(r, 9000));
  for (let i = 0; i < 40 && document.querySelector('dialog[open]'); i++) await new Promise(r => setTimeout(r, 3000));
  if (document.querySelector('dialog[open]') || !$('setup').hidden) return;
  if (await showReport(true)) store.set('mrep', key);
})();

/* ================= achievements ================= */
const days = store.get('days', []), dk = new Date().toLocaleDateString('en-CA');
if (days[days.length - 1] !== dk) { days.push(dk); store.set('days', days.slice(-60)); }
function streak() {
  let n = 0; const set = new Set(days);
  for (let i = 0; i < 60; i++) { if (set.has(new Date(Date.now() - i * DAY).toLocaleDateString('en-CA'))) n++; else break; }
  return n;
}
const padd = store.get('padd', {});
const ACH = [
  ['first', '🌱', 'أول خطوة', 'أضفت أول سهم لمحفظتك', s => s.n >= 1],
  ['five', '🧺', 'محفظة حقيقية', '5 أسهم في محفظتك', s => s.n >= 5],
  ['sec5', '🌍', 'مستثمر متنوع', 'أسهمك في 5 قطاعات أو أكثر', s => s.secs >= 5],
  ['halal', '☪️', 'محفظة نقية', 'كل أسهمك متوافقة تقديرياً (3 أسهم أو أكثر)', s => s.n >= 3 && s.halal === s.n],
  ['r5', '📈', 'بداية الربح', 'محفظتك رابحة 5%', s => s.ret >= 5],
  ['r10', '🎯', 'ربح 10%', 'محفظتك تجاوزت 10% ربح', s => s.ret >= 10],
  ['r25', '🔥', 'ربع زيادة', 'محفظتك تجاوزت 25% ربح', s => s.ret >= 25],
  ['r50', '🚀', 'نص زيادة', 'محفظتك تجاوزت 50% ربح', s => s.ret >= 50],
  ['r100', '👑', 'ضاعفتها', 'محفظتك تضاعفت 100%', s => s.ret >= 100],
  ['v10k', '💵', '10 آلاف', 'قيمة محفظتك تجاوزت 10,000$', s => s.tv >= 1e4],
  ['v100k', '💰', '100 ألف', 'قيمة محفظتك تجاوزت 100,000$', s => s.tv >= 1e5],
  ['v1m', '🏆', 'مليونير', 'قيمة محفظتك تجاوزت مليون دولار', s => s.tv >= 1e6],
  ['div1', '🎁', 'أول توزيعة', 'استحقت لك أول توزيعة أرباح', s => s.div],
  ['paper', '🎮', 'متدرب', 'نفذت أول صفقة تجريبية', s => s.paper >= 1],
  ['paper10', '🕹️', 'متداول تجريبي', '10 صفقات تجريبية', s => s.paper >= 10],
  ['streak7', '📆', 'ملتزم', 'فتحت التطبيق 7 أيام متتالية', s => s.streak >= 7],
];
let achT = 0;
function achStats() {
  const st = X.pfStats?.() || {rows: [], tv: 0, ret: 0};
  const t0 = today(); let ch = false;
  for (const h of OT.port) if (!padd[h.s]) { padd[h.s] = t0; ch = true; }
  if (ch) store.set('padd', padd);
  const div = OT.port.some(h => (OT.FUND?.f?.[h.s]?.divs || []).some(([d]) => d >= padd[h.s] && d <= t0));
  return {n: OT.port.length, tv: st.tv, ret: st.tv ? st.ret : 0, secs: new Set(OT.port.map(h => CO[h.s]?.sec || 'أخرى')).size,
    halal: OT.FUND ? OT.port.filter(h => OT.sharia(h.s, OT.quotes[h.s]?.c).st === 'ok').length : -1,
    div, paper: (store.get('paper', {log: []}).log || []).length, streak: streak()};
}
function drawAch(got) {
  $('achl').innerHTML = ACH.map(([id, e, t, d]) => `<div class="achb ${got[id] ? 'on' : ''}" title="${esc(d)}"><span>${got[id] ? e : '🔒'}</span><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('');
}
const toastQ = [];
function toast(html) {
  toastQ.push(html); if (toastQ.length > 1) return;
  const next = () => {
    if (!toastQ.length) { $('toast').hidden = true; return; }
    $('toast').innerHTML = toastQ[0]; $('toast').hidden = false; $('toast').classList.remove('in'); void $('toast').offsetWidth; $('toast').classList.add('in');
    setTimeout(() => { toastQ.shift(); next(); }, 4200);
  };
  next();
}
function checkAch() {
  if (!OT.FUND || Date.now() - achT < 4000) return; achT = Date.now();
  if (OT.port.some(h => !OT.quotes[h.s] && !OT.FUND.f[h.s])) return; // wait for prices
  const s = achStats(), got = store.get('ach', null), first = got === null, g = got || {}, fresh = [];
  for (const [id, e, t, d, ok] of ACH) if (!g[id] && ok(s)) { g[id] = dk; fresh.push([e, t, d]); }
  if (fresh.length) {
    store.set('ach', g);
    if (first && fresh.length > 1) toast(`🏆 عندك <b>${fresh.length}</b> إنجازات! شوفها في "محفظتي"`);
    else fresh.forEach(([e, t, d]) => toast(`<span class="te">${e}</span><div><b>🎉 إنجاز جديد: ${esc(t)}</b><small>${esc(d)}</small></div>`));
  } else if (first) store.set('ach', g);
  drawAch(g);
}
const prevPf = X.pf; X.pf = () => { prevPf?.(); checkAch(); };
setTimeout(checkAch, 8000);
drawAch(store.get('ach', {}) || {});
$('toast').addEventListener('click', () => { location.hash = 'portfolio'; });
}
