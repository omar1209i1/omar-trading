/* Omar Trading – insider "whale" radar, monthly report, achievements,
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
