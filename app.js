{
const API = 'https://finnhub.io/api/v1';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f2 = v => Number(v).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const sign = v => (v > 0 ? '+' : '') + Number(v).toFixed(2) + '%';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
/* loading skeletons: shimmering placeholders shaped like the content that's coming */
const SKL = '<span class="vh">جارٍ التحميل…</span>';
const SK = {
  news: (n = 4) => Array.from({length: n}, (_, i) => `<li class="skl" aria-hidden="true"><div><i class="sk" style="width:${92 - i % 3 * 14}%"></i><i class="sk" style="width:${58 + i % 2 * 16}%"></i><i class="sk sm" style="width:110px"></i></div></li>`).join('') + '<li class="vh">جارٍ التحميل…</li>',
  block: (n = 3) => `<div class="skb">${SKL}${Array.from({length: n}, (_, i) => `<i class="sk" aria-hidden="true" style="width:${96 - i * 17}%"></i>`).join('')}</div>`,
  inl: () => '<i class="sk ski" aria-hidden="true"></i>',
};
document.querySelectorAll('[data-sk]').forEach(el => { el.innerHTML = SK[el.dataset.sk](+el.dataset.n || undefined); });
let mktOpen = null;
let KEY = store.get('fh_key', '');
let watch = store.get('watch', ['AAPL','MSFT','NVDA','AMZN','GOOGL','META','TSLA','JPM']);
let rngSel = store.get('rng', '252'), histD = {}, FUND = null, port = store.get('port', []), editIdx = -1;
let cur = null, quotes = {}, ticks = [], ws = null, wsSym = null, lastPx = null, pollT = null, curLoad = 0;
const cache = {};

const calls = [];
async function slot() {
  for (;;) {
    const now = Date.now(); while (calls.length && now - calls[0] > 60e3) calls.shift();
    if (calls.length < 50) { calls.push(now); return; }
    await new Promise(r => setTimeout(r, 60e3 - (now - calls[0]) + 50));
  }
}
async function fh(path, params = {}) {
  await slot();
  const u = new URL(API + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set('token', KEY);
  const r = await fetch(u);
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error('auth'), {code: r.status});
  if (r.status === 429) throw Object.assign(new Error('limit'), {code: 429});
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
}
async function cached(k, fn, ttl = 3600e3) {
  const c = cache[k] || store.get('c_' + k, null);
  if (c && Date.now() - c.t < ttl) return c.v;
  const v = await fn();
  cache[k] = {t: Date.now(), v};
  if (ttl > 600e3) store.set('c_' + k, cache[k]);
  return v;
}
const arName = (s, name) => CO[s]?.n || FUNDS[s]?.[0] || name || s;

/* ---------- setup ---------- */
function showSetup(msg) {
  $('setup').hidden = false; for (const id of Object.values(VIEWS)) if ($(id)) $(id).hidden = true;
  $('kerr').hidden = !msg; $('kerr').textContent = msg || '';
}
$('kf').addEventListener('submit', async e => {
  e.preventDefault();
  const k = $('key').value.trim(); if (!k) return;
  KEY = k;
  try { await fh('/quote', {symbol: 'AAPL'}); store.set('fh_key', k); $('key').value = ''; start(); }
  catch (er) { KEY = ''; showSetup(er.code === 401 || er.code === 403 ? 'المفتاح غير صحيح. تأكد أنك نسخته كاملاً.' : 'تعذر الاتصال. تحقق من الإنترنت وحاول مرة ثانية.'); }
});
$('gear').addEventListener('click', () => $('dlg').showModal());
$('close').addEventListener('click', () => $('dlg').close());
$('chkey').addEventListener('click', () => { $('dlg').close(); showSetup(); $('key').focus(); });

/* ---------- watchlist ---------- */
function drawTick() {
  wsSync();
  $('tick').innerHTML = watch.map(s => {
    const q = quotes[s], p = q?.dp;
    return `<button data-s="${esc(s)}" aria-pressed="${s === cur}"><b>${esc(arName(s, s))}</b><small class="n ${p >= 0 ? 'up' : 'dn'}">${esc(s)} ${q ? '$' + f2(q.c) + ' ' + sign(p) : ''}</small></button>`;
  }).join('');
}
$('tick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.s; });
async function pollWatch() {
  for (const s of new Set([...watch, cur, ...port.map(h => h.s)].filter(Boolean))) {
    try { const q = await fh('/quote', {symbol: s}); if (q && q.c) { q._t = Date.now(); quotes[s] = q; if (s === cur && !$('app').hidden) priceUpdate(q.c, q); } } catch (e) { if (e.code === 429) break; }
  }
  drawTick(); if (!$('pfv').hidden) drawPf();
}
$('star').addEventListener('click', () => {
  watch = watch.includes(cur) ? watch.filter(s => s !== cur) : [...watch, cur];
  store.set('watch', watch); starBtn(); drawTick(); window.OTX?.favUI?.();
});
function starBtn() { const on = watch.includes(cur); $('star').setAttribute('aria-pressed', on); $('star').textContent = on ? '✓ في المتابعة' : '+ للمتابعة'; }

/* ---------- search ---------- */
let st = null, sq = 0;
$('q').addEventListener('input', e => {
  clearTimeout(st); const v = e.target.value.trim();
  if (!v) { $('res').hidden = true; return; }
  const loc = Object.entries(CO).filter(([t, c]) => c.n.includes(v) || t.startsWith(v.toUpperCase())).slice(0, 6);
  if (loc.length) { $('res').innerHTML = loc.map(([t, c]) => `<li><button data-s="${esc(t)}"><span>${esc(c.n)}</span><small class="n">${esc(t)}</small></button></li>`).join(''); $('res').hidden = false; }
  if (/[\u0600-\u06FF]/.test(v)) { if (!loc.length) { $('res').innerHTML = '<li class="sub" style="padding:8px 12px;margin:0">جرّب الاسم بالإنجليزي أو الرمز</li>'; $('res').hidden = false; } return; }
  st = setTimeout(async () => {
    const my = ++sq;
    try {
      const r = await fh('/search', {q: v, exchange: 'US'});
      if (my !== sq) return;
      const seen = new Set(loc.map(x => x[0]));
      const list = (r.result || []).filter(x => !seen.has(x.symbol)).filter(x => !x.symbol.includes('.') || x.symbol === 'BRK.B').filter(x => /Common Stock|ADR|REIT|ETP|ETF/i.test(x.type || 'Common Stock')).slice(0, 10);
      const locH = loc.map(([t, c]) => `<li><button data-s="${esc(t)}"><span>${esc(c.n)}</span><small class="n">${esc(t)}</small></button></li>`).join('');
      $('res').innerHTML = (list.length || loc.length) ? locH + list.map(x => `<li><button data-s="${esc(x.symbol)}"><span>${esc(arName(x.symbol, x.description))}</span><small class="n">${esc(x.symbol)}</small></button></li>`).join('') : '<li class="sub" style="padding:8px 12px;margin:0">لا توجد نتائج</li>';
      $('res').hidden = false;
    } catch { }
  }, 300);
});
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('res').querySelector('button'); if (b) b.click(); else if ($('q').value.trim()) location.hash = $('q').value.trim().toUpperCase(); } });
$('res').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; location.hash = b.dataset.s; $('q').value = ''; $('res').hidden = true; });
document.addEventListener('click', e => { if (!e.target.closest('.srch')) $('res').hidden = true; });

/* ---------- display currency for amounts (stock prices stay in dollars) ---------- */
const RATE = 3.75;
const ccy = () => store.get('ccy', 'USD');
function money(v, sgn) {
  const s = v < 0 ? '-' : sgn ? '+' : '', a = Math.abs(v);
  return ccy() === 'SAR' ? sarT(s + f2(a * RATE)) : s + '$' + f2(a);
}
function money2(v) { const a = Math.abs(v), s = v < 0 ? '-' : ''; return ccy() === 'SAR' ? s + '$' + f2(a) : sarT(s + f2(a * RATE)); }
/* riyal amounts read right to left like Arabic: the number (kept left-to-right with its sign) then ر.س */
function sarT(num) { return '\u2067\u2066' + num + '\u2069 ر.س\u2069'; }

function nextOpen() {
  const f = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'});
  let t = Math.ceil(Date.now() / 18e5) * 18e5;
  for (let i = 0; i < 400; i++, t += 18e5) {
    const p = Object.fromEntries(f.formatToParts(new Date(t)).map(x => [x.type, x.value]));
    if (!/Sat|Sun/.test(p.weekday) && +p.hour === 9 && +p.minute === 30) return new Date(t);
  }
  return null;
}
function closedNote() {
  const n = nextOpen();
  const when = n ? n.toLocaleString('ar', {weekday: 'long', hour: 'numeric', minute: '2-digit'}) : '';
  return `السوق الأمريكي مغلق الآن، والسعر المعروض هو آخر سعر إغلاق.${when ? ' يفتح ' + when + ' بتوقيت جهازك.' : ''}`;
}

/* ---------- live price ---------- */
function priceUpdate(p, q) {
  if (q) quotes[cur] = q;
  const base = quotes[cur]?.pc;
  const el = $('pr');
  el.textContent = '$' + f2(p);
  if (lastPx !== null && p !== lastPx) { el.classList.remove('flu', 'fld'); void el.offsetWidth; el.classList.add(p > lastPx ? 'flu' : 'fld'); }
  lastPx = p;
  if (base) { const d = p - base, dp = d / base * 100; $('ch').textContent = (d >= 0 ? '+' : '') + f2(d) + ' (' + sign(dp) + ') اليوم'; $('ch').className = 'chg n ' + (d >= 0 ? 'up' : 'dn'); }
  ticks.push([Date.now(), p]); if (ticks.length > 2000) ticks.shift();
  if (rngSel === 'live' || ticks.length < 2) drawChart();
}
let wsSubs = new Set(), wsDraw = null;
function wsSync() {
  if (!ws || ws.readyState !== 1) return;
  const want = new Set([cur, ...watch, ...port.map(h => h.s)].filter(s => s && !FUNDS[s]).slice(0, 50));
  for (const s of wsSubs) if (!want.has(s)) ws.send(JSON.stringify({type: 'unsubscribe', symbol: s}));
  for (const s of want) if (!wsSubs.has(s)) ws.send(JSON.stringify({type: 'subscribe', symbol: s}));
  wsSubs = want;
}
function liveRedraw() {
  if (wsDraw) return;
  wsDraw = setTimeout(() => { wsDraw = null; drawTick(); if (!$('pfv').hidden) drawPf(); if (!$('secv').hidden) drawList(); window.OTX?.favUI?.(); }, 3000);
}
function openWS(sym) {
  try {
    wsSym = sym;
    if (!ws || ws.readyState > 1) {
      ws = new WebSocket('wss://ws.finnhub.io?token=' + encodeURIComponent(KEY));
      ws.onopen = () => { wsSubs = new Set(); wsSync(); };
      ws.onmessage = m => {
        const d = JSON.parse(m.data);
        if (d.type !== 'trade') return;
        const last = {};
        for (const x of d.data) last[x.s] = x.p;
        for (const [s, p] of Object.entries(last)) {
          const q = quotes[s];
          if (q) { q.c = p; if (q.pc) { q.d = p - q.pc; q.dp = (p / q.pc - 1) * 100; } q._t = Date.now(); q._fb = 0; }
        }
        if (cur in last) { $('live').hidden = false; priceUpdate(last[cur]); }
        liveRedraw();
      };
      ws.onclose = () => { $('live').hidden = true; wsSubs = new Set(); setTimeout(() => KEY && document.visibilityState === 'visible' && (!ws || ws.readyState > 1) && openWS(cur), 5000); };
    } else wsSync();
  } catch {}
}

async function loadHist(sym) {
  if (sym in histD) return histD[sym];
  try { const r = await fetch('data/hist/' + encodeURIComponent(sym) + '.json'); histD[sym] = r.ok ? await r.json() : null; } catch { histD[sym] = null; }
  return histD[sym];
}
function hint(t, closed, html) { $('chint')[html ? 'innerHTML' : 'textContent'] = t; $('chint').className = 'hint' + (closed ? ' closed' : ''); }
function drawChart() {
  const svg = $('chart'), q = quotes[cur];
  let pts, ref = null, live = rngSel === 'live';
  if (live) {
    if (mktOpen === false && ticks.length < 3) { svg.style.display = 'none'; return hint(closedNote(), true); }
    pts = ticks.slice();
    if (pts.length < 2 && q) pts = [[Date.now() - 1, q.o || q.pc], [Date.now(), q.c]];
    ref = q?.pc;
  } else {
    const h = histD[cur];
    if (h === undefined) { svg.style.display = 'none'; return hint('جارٍ تحميل سجل الأسعار…'); }
    if (!h) { svg.style.display = 'none'; return hint('لا يتوفر سجل أسعار لهذه الشركة لأنها خارج قائمة الـ500 شركة. اختر "اليوم" لمتابعة السعر اللحظي.', true); }
    const n = rngSel === 'all' ? h.t.length : +rngSel;
    pts = h.t.slice(-n).map((t, i) => [t * 864e5, h.c[h.c.length - Math.min(n, h.c.length) + i]]);
    if (q?.c && q.t && Math.floor(q.t / 86400) > h.t[h.t.length - 1]) pts.push([Math.floor(q.t / 86400) * 864e5, q.c]);
    ref = pts[0]?.[1];
  }
  svg.style.display = '';
  const W = svg.clientWidth, H = svg.clientHeight; if (!W || !pts || pts.length < 2) { svg.innerHTML = ''; return; }
  const last = pts[pts.length - 1][1];
  if (live) hint('الرسم يتابع السعر لحظياً منذ فتحت الصفحة.');
  else { const ch = (last / pts[0][1] - 1) * 100; hint(`التغير خلال الفترة: <b class="n ${ch >= 0 ? 'up' : 'dn'}">${sign(ch)}</b>، من <span class="n">$${f2(pts[0][1])}</span> إلى <span class="n">$${f2(last)}</span>`, false, true); }
  const vals = pts.map(p => p[1]).concat(live && ref ? [ref] : []);
  let mn = Math.min(...vals), mx = Math.max(...vals); const pad = (mx - mn) * .1 || mn * .002 || 1; mn -= pad; mx += pad;
  const L = 8, R = W - 64, T = 10, B = H - 24, t0 = pts[0][0], t1 = pts[pts.length - 1][0];
  const x = t => L + (R - L) * (t - t0) / ((t1 - t0) || 1), y = v => B - (B - T) * (v - mn) / (mx - mn);
  const up = !ref || last >= ref, col = up ? 'var(--sky)' : 'var(--pink)', hex = up ? '#8fd3ff' : '#ff5c8a';
  const d = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ',' + y(p[1]).toFixed(1)).join('');
  const grid = [0, 1, 2, 3].map(k => { const v = mn + (mx - mn) * (k + .5) / 4; return `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${R + 6}" y="${y(v) + 4}">${f2(v)}</text>`; }).join('');
  const pc = live && ref ? `<line x1="${L}" x2="${R}" y1="${y(ref)}" y2="${y(ref)}" stroke="var(--mute)" stroke-dasharray="4 4"/><text x="${L}" y="${y(ref) - 6}">إغلاق أمس ${f2(ref)}</text>` : '';
  const lab = t => live ? new Date(t).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}) : new Date(t).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'});
  svg.innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hex}" stop-opacity=".35"/><stop offset="1" stop-color="${hex}" stop-opacity="0"/></linearGradient></defs>${grid}${pc}<path d="${d}L${R},${B}L${L},${B}Z" fill="url(#g)"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/><circle cx="${x(t1)}" cy="${y(last)}" r="5" fill="${col}"/><text x="${L}" y="${H - 4}">${lab(t0)}</text><text x="${R}" y="${H - 4}" text-anchor="end">${lab(t1)}</text><line id="vl" y1="${T}" y2="${B}" stroke="var(--mute)" stroke-dasharray="3 3" visibility="hidden"/><circle id="dot" r="5" fill="${col}" visibility="hidden"/>`;
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect(), tx = t0 + (e.clientX - r.left - L) / (R - L) * (t1 - t0);
    let i = 0; for (let k = 1; k < pts.length; k++) if (Math.abs(pts[k][0] - tx) < Math.abs(pts[i][0] - tx)) i = k;
    const px = x(pts[i][0]), py = y(pts[i][1]);
    $('vl').setAttribute('x1', px); $('vl').setAttribute('x2', px); $('vl').setAttribute('visibility', 'visible');
    $('dot').setAttribute('cx', px); $('dot').setAttribute('cy', py); $('dot').setAttribute('visibility', 'visible');
    const tp = $('tip'); tp.style.display = 'block'; tp.style.left = px + 'px'; tp.style.top = py + 'px'; tp.textContent = lab(pts[i][0]) + '  $' + f2(pts[i][1]);
  };
  svg.onpointerleave = () => { $('tip').style.display = 'none'; $('vl')?.setAttribute('visibility', 'hidden'); $('dot')?.setAttribute('visibility', 'hidden'); };
}
function rngBtns() { [...$('rng').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.r === rngSel)); }
$('rng').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; rngSel = b.dataset.r; store.set('rng', rngSel); rngBtns(); drawChart(); });
rngBtns();
const ro = new ResizeObserver(() => cur && drawChart()); ro.observe($('chart'));

/* ---------- company ---------- */
function big(m) { if (!m) return '—'; return m >= 1e6 ? (m / 1e6).toFixed(2) + ' ترليون $' : m >= 1e3 ? (m / 1e3).toFixed(1) + ' مليار $' : m.toFixed(0) + ' مليون $'; }
function kpis(m, q) {
  const v = (a, b) => (a ?? b);
  const items = [
    ['القيمة السوقية', big(m.marketCapitalization), ''],
    ['مكرر الربحية', v(m.peTTM, m.peBasicExclExtraTTM) > 0 ? v(m.peTTM, m.peBasicExclExtraTTM).toFixed(1) : '—', v(m.peTTM, m.peBasicExclExtraTTM) > 0 ? 'آخر 12 شهر' : 'الشركة خاسرة أو لا بيانات'],
    ['ربحية السهم', m.epsTTM != null ? '$' + f2(m.epsTTM) : '—', 'آخر 12 شهر'],
    ['عائد التوزيعات', m.dividendYieldIndicatedAnnual ? m.dividendYieldIndicatedAnnual.toFixed(2) + '%' : '0%', m.dividendYieldIndicatedAnnual ? 'سنوياً' : 'لا توزع أرباح'],
    ['هامش الربح الصافي', m.netProfitMarginTTM != null ? m.netProfitMarginTTM.toFixed(1) + '%' : '—', 'آخر 12 شهر'],
    ['نمو الإيرادات', m.revenueGrowthTTMYoy != null ? sign(m.revenueGrowthTTMYoy) : '—', 'مقارنة بالسنة السابقة'],
    ['العائد على حقوق المساهمين', m.roeTTM != null ? m.roeTTM.toFixed(1) + '%' : '—', 'ROE'],
    ['بيتا', m.beta != null ? m.beta.toFixed(2) : '—', 'أكثر من 1 = أكثر تذبذباً من السوق'],
  ];
  $('kpis').innerHTML = items.map(([a, b, i]) => `<div class="kpi"><small>${a}</small><b class="n">${esc(b)}</b><i>${esc(i)}</i></div>`).join('');
  const lo = m['52WeekLow'], hi = m['52WeekHigh'], p = q?.c;
  $('rng52').innerHTML = lo && hi ? `<div class="lbl"><span>نطاق 52 أسبوع</span><span class="n">$${f2(lo)} – $${f2(hi)}</span></div><div class="bar"><div class="pin" style="left:${Math.max(0, Math.min(100, (p - lo) / (hi - lo) * 100))}%"></div></div>` : '';
}
const REV = ['us-gaap_RevenueFromContractWithCustomerExcludingAssessedTax', 'us-gaap_Revenues', 'us-gaap_SalesRevenueNet', 'us-gaap_RevenuesNetOfInterestExpense', 'us-gaap_RevenueFromContractWithCustomerIncludingAssessedTax'];
const NI = ['us-gaap_NetIncomeLoss', 'us-gaap_ProfitLoss', 'us-gaap_NetIncomeLossAvailableToCommonStockholdersBasic'];
function pick(rows, tags) { for (const t of tags) { const r = rows.find(x => x.concept === t && typeof x.value === 'number'); if (r) return r.value; } return null; }
function fin(r) {
  const by = {};
  for (const d of (r.data || [])) {
    if (!/^10-K/.test(d.form || '') && !/^20-F/.test(d.form || '')) continue;
    const ic = d.report?.ic || [];
    const rev = pick(ic, REV), ni = pick(ic, NI);
    if (rev && ni != null && !(d.year in by)) by[d.year] = {rev: rev / 1e9, ni: ni / 1e9};
  }
  const yrs = Object.keys(by).sort().slice(-5);
  if (!yrs.length) { $('bars').innerHTML = '<p class="sub">لا تتوفر قوائم مالية سنوية لهذه الشركة.</p>'; $('marg').innerHTML = ''; return; }
  const mx = Math.max(...yrs.map(y => by[y].rev));
  $('bars').innerHTML = yrs.map(y => { const {rev, ni} = by[y]; return `
    <div class="row"><span class="n">${esc(y)}</span><div class="track"><div class="fill" style="width:${rev / mx * 100}%"></div></div><span class="n">${rev.toFixed(1)}</span></div>
    <div class="row"><span></span><div class="track" style="height:14px"><div class="fill ni ${ni < 0 ? 'neg' : ''}" style="width:${Math.max(1, Math.abs(ni) / mx * 100)}%"></div></div><span class="n ${ni < 0 ? 'dn' : ''}">${ni.toFixed(1)}</span></div>`; }).join('');
  const ms = yrs.map(y => by[y].ni / by[y].rev * 100), mm = Math.max(...ms.map(Math.abs), 1);
  $('marg').innerHTML = yrs.map((y, i) => `<div class="row"><span class="n">${esc(y)}</span><div class="track"><div class="fill ${ms[i] < 0 ? 'neg' : ''}" style="width:${Math.max(1, Math.abs(ms[i]) / mm * 100)}%"></div></div><span class="n ${ms[i] < 0 ? 'dn' : ''}">${ms[i].toFixed(1)}%</span></div>`).join('');
}
function news(list) {
  const items = (list || []).slice(0, 6);
  $('news').innerHTML = items.length ? items.map(n => `<li><a href="${esc(/^https?:/.test(n.url) ? n.url : '#')}" target="_blank" rel="noopener"><b>${esc(n.headline)}</b><small>${esc(n.source)} · ${esc(new Date(n.datetime * 1000).toLocaleDateString('en-GB'))}</small></a></li>`).join('') : '<li class="sub">لا توجد أخبار حديثة.</li>';
}
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

async function show(sym) {
  sym = (sym || watch[0] || 'AAPL').toUpperCase();
  const my = ++curLoad;
  view('co');
  cur = sym; ticks = []; lastPx = null; $('live').hidden = true;
  $('nm').textContent = arName(sym, sym); $('mt').textContent = sym; $('pr').textContent = '…'; $('ch').textContent = '';
  $('logo').hidden = true; $('bars').innerHTML = SK.block(4); $('marg').innerHTML = ''; $('news').innerHTML = '';
  $('shb').innerHTML = ''; $('shcard').innerHTML = '';
  loadHist(sym).then(() => { if (cur === sym) drawChart(); });
  starBtn(); drawTick(); document.title = arName(sym, sym) + ' · Omar Trading';
  try {
    let [p, q] = await Promise.all([cached('p_' + sym, () => fh('/stock/profile2', {symbol: sym}).catch(() => ({})), 7 * 864e5), fh('/quote', {symbol: sym}).catch(e => { if (!CO[sym] && !FUNDS[sym]) throw e; return null; })]);
    if (my !== curLoad) return;
    p ||= {};
    if ((!q || !q.c) && (CO[sym] || FUNDS[sym]) && fbQuote(sym)) q = {...quotes[sym], o: 0, h: 0, l: 0};   // newly listed or missing on the live feed: use our own price file
    if (!q || !q.c) { $('nm').textContent = 'لم نجد الرمز ' + sym; $('pr').textContent = '—'; return; }
    $('nm').textContent = arName(sym, p.name);
    $('mt').textContent = [sym, CO[sym]?.sec || p.finnhubIndustry, p.exchange?.split(/[ ,]/)[0]].filter(Boolean).join(' · ');
    if (p.logo) { $('logo').src = p.logo; $('logo').hidden = false; }
    quotes[sym] = q; priceUpdate(q.c, q); drawChart(); shariaUI(sym, q.c);
    $('day').innerHTML = !q.o ? '' : `<span>الافتتاح <b class="n">$${f2(q.o)}</b></span><span>أعلى اليوم <b class="n">$${f2(q.h)}</b></span><span>أدنى اليوم <b class="n">$${f2(q.l)}</b></span><span>إغلاق أمس <b class="n">$${f2(q.pc)}</b></span>`;
    openWS(sym);
    const to = new Date(), from = new Date(Date.now() - 10 * 864e5);
    const [m, f, n] = await Promise.allSettled([
      cached('m_' + sym, () => fh('/stock/metric', {symbol: sym, metric: 'all'}), 6 * 3600e3),
      cached('f_' + sym, () => fh('/stock/financials-reported', {symbol: sym, freq: 'annual'}), 7 * 864e5),
      cached('n_' + sym, () => fh('/company-news', {symbol: sym, from: ymd(from), to: ymd(to)}), 1800e3),
    ]);
    if (my !== curLoad) return;
    OT.metric = m.value?.metric || {}; OT.coName = arName(sym, p.name);
    kpis(m.value?.metric || {}, q);
    analyse(m.value?.metric || {}, q, f.value, arName(sym, p.name));
    $('revh').textContent = 'إيرادات وأرباح ' + arName(sym, p.name);
    if (f.status === 'fulfilled') fin(f.value); else $('bars').innerHTML = '<p class="sub">تعذر تحميل القوائم المالية.</p>';
    news(n.value);
    window.OTX?.co?.(sym);
  } catch (e) {
    if (e.code === 401 || e.code === 403) return showSetup('المفتاح لم يعد يعمل. أدخله مرة ثانية.');
    $('nm').textContent = e.code === 429 ? 'طلبات كثيرة، انتظر دقيقة' : 'تعذر التحميل، تحقق من الإنترنت';
  }
}

let mktHol = false, mktKnown = false;
async function market() {
  try { const m = await fh('/stock/market-status', {exchange: 'US'}); const was = mktOpen; mktOpen = !!m.isOpen; mktHol = !!m.holiday; mktKnown = true; if (was !== mktOpen) { if (cur) drawChart(); window.OTX?.mkt?.(); } mktLabel(); } catch {}
}
/* countdown to the open / close, with the time in Saudi Arabia */
const nyF = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'});
function nyClose() {   // today's 4:00 pm in New York as a Date
  const p = Object.fromEntries(nyF.formatToParts(new Date()).map(x => [x.type, x.value]));
  const nowNY = Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute), off = nowNY - Math.floor(Date.now() / 6e4) * 6e4;
  return new Date(Date.UTC(+p.year, p.month - 1, +p.day, 16, 0) - off);
}
const dur = ms => { const m = Math.max(1, Math.round(ms / 6e4)), h = Math.floor(m / 60), r = m % 60; return h ? `${h}س${r ? ' ' + r + 'د' : ''}` : `${r}د`; };
const ksa = (d, day) => d.toLocaleString('ar-u-nu-latn', {timeZone: 'Asia/Riyadh', ...(day ? {weekday: 'long'} : {}), hour: 'numeric', minute: '2-digit'});
/* trading sessions in New York: pre-market 4:00–9:30, regular 9:30–16:00, after-hours 16:00–20:00 */
const nyW = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'});
const nyP = t => Object.fromEntries(nyW.formatToParts(new Date(t)).map(x => [x.type, x.value]));
const nyDay = t => { const p = nyP(t); return p.year + '-' + p.month + '-' + p.day; };
function nyAt(t, h, m) {   // the moment it is h:m in New York on t's New York date
  const p = nyP(t), off = Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(t / 6e4) * 6e4;
  return new Date(Date.UTC(+p.year, p.month - 1, +p.day, h, m) - off);
}
function session(t = Date.now()) {
  const p = nyP(t), m = +p.hour * 60 + +p.minute, today = nyDay(t) === nyDay(Date.now());
  if (/Sat|Sun/.test(p.weekday) || (today && mktHol)) return 'closed';
  if (m >= 240 && m < 570) return today && mktOpen ? 'reg' : 'pre';
  if (m >= 570 && m < 960) return today && mktKnown && mktOpen === false && m > 600 ? 'post' : 'reg';
  if (m >= 960 && m < 1200) return 'post';
  return 'closed';
}
function nextSess(want) {   // first moment from now that the session is `want` (or simply changes, without `want`)
  let prev = session();
  for (let t = Math.ceil(Date.now() / 3e5) * 3e5, i = 0; i < 2600; i++, t += 3e5) {
    const s = session(t);
    if (s !== prev && (!want || s === want)) return new Date(t);
    prev = s;
  }
  return null;
}
const SESS = {pre: 'قبل الافتتاح', reg: 'السوق مفتوح', post: 'بعد الإغلاق', closed: 'السوق مغلق'};
function mktLabel() {
  if (!mktKnown) return;
  const el = $('mkt'), s = session(), now = Date.now();
  const left = d => d ? dur(d - now) : '';
  if (s === 'reg') { const c = nextSess(); el.innerHTML = `<span class="mk1">السوق مفتوح · </span>يقفل بعد ${left(c)}`; }
  else if (s === 'pre') { el.innerHTML = `<span class="mk1">قبل الافتتاح · </span><span class="mk2">🌅 </span>يفتح بعد ${left(nextSess('reg'))}`; }
  else if (s === 'post') { el.innerHTML = `<span class="mk1">بعد الإغلاق · </span><span class="mk2">🌙 </span>ينتهي بعد ${left(nextSess())}`; }
  else {
    const n = nextSess('pre'), r = nextSess('reg');
    el.innerHTML = !n ? 'السوق مغلق' : n - now < 864e5 ? `<span class="mk1">السوق مغلق · </span>التداول المبكر بعد ${left(n)}` : `<span class="mk1">السوق مغلق · </span>يفتح ${ksa(r || n, 1)}`;
  }
  el.title = 'اضغط لمواعيد التداول بتوقيت السعودية';
  el.className = 'mkt s-' + s + (s === 'reg' ? ' open' : '');
  window.OTX?.sessUI?.(s);
}
setInterval(() => { if (document.visibilityState === 'visible') mktLabel(); }, 30e3);

function start() {
  $('setup').hidden = true;
  route(); market(); pollWatch(); openWS(cur);
  clearInterval(pollT); pollT = setInterval(() => { if (document.visibilityState === 'visible') { pollWatch(); } }, 30000);
  setInterval(market, 300000);
}
addEventListener('hashchange', () => { $('res').hidden = true; $('q').value = ''; if (KEY) route(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && KEY) { pollWatch(); loadQF().then(applyQF); if (!ws || ws.readyState > 1) openWS(cur); } });

/* ---------- views & sectors ---------- */
const VIEWS = {home: 'homev', co: 'app', nw: 'nwv', sec: 'secv', map: 'mapv', pf: 'pfv', my: 'myv', pp: 'ppv', ai: 'aiv'};
const HASH = {home: 'home', news: 'nw', sectors: 'sec', map: 'map', portfolio: 'pf', mine: 'my', paper: 'pp', calendar: 'cal', analyst: 'ai'};
function view(v) {
  for (const [k, id] of Object.entries(VIEWS)) { if (!$(id) || !$('v-' + k)) continue; $(id).hidden = k !== v; const t = $('v-' + k); t.setAttribute('aria-selected', k === v); if (k === v) { const c = t.parentElement, r = t.getBoundingClientRect(), cr = c.getBoundingClientRect(); if (r.left < cr.left) c.scrollLeft -= cr.left - r.left + 8; else if (r.right > cr.right) c.scrollLeft += r.right - cr.right + 8; } }
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), v = HASH[h];
  if (!h || h.startsWith('saudi')) { view('home'); window.OTX?.home?.(); return; }
  if (v === 'cal') { location.replace('#portfolio'); setTimeout(() => $('pcal')?.scrollIntoView({behavior: 'smooth', block: 'start'}), 400); return; }
  if (v === 'pp' && !store.get('ppOn', false)) { location.replace('#home'); return; }
  if (v === 'sec') { view('sec'); drawSectors(); window.OTX?.sec?.(); } else if (v === 'pf') { view('pf'); drawPf(); pollPort(); window.OTX?.cal?.(); }
  else if (v) { view(v); window.OTX?.[v]?.(); } else show(h);
}
document.querySelector('.views').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const v = b.id.slice(2);
  location.hash = v === 'co' ? (cur || watch[0] || 'AAPL') : Object.keys(HASH).find(h => HASH[h] === v);
});
const secNames = Object.keys(SECTORS);
let sec = store.get('sec', secNames[0]), order = 'def', secLoad = 0;
if (!SECTORS[sec]) sec = secNames[0];
$('seccount').textContent = `${Object.keys(CO).length} شركة من أشهر وأكبر الشركات الأمريكية، مقسمة على ${secNames.length} قطاع. اضغط على أي شركة لتحليلها.`;
function drawSectors() {
  $('chips').innerHTML = secNames.map(n => `<button data-c="${esc(n)}" aria-pressed="${n === sec}">${esc(n)}</button>`).join('');
  drawList(); loadSector();
}
function drawList() {
  let l = SECTORS[sec].slice();
  if ($('halal').checked) l = l.filter(([t]) => sharia(t, quotes[t]?.c).st === 'ok');
  if (order !== 'def') l.sort((a, b) => ((quotes[b[0]]?.dp ?? -1e9 * (order === 'up' ? 1 : -1)) - (quotes[a[0]]?.dp ?? -1e9 * (order === 'up' ? 1 : -1))) * (order === 'up' ? 1 : -1));
  $('list').innerHTML = l.map(([t, n]) => { const q = quotes[t];
    return `<button data-s="${esc(t)}"><b>${esc(n)}</b><span class="n p">${q ? '$' + f2(q.c) : '…'}</span><small class="n">${esc(t)}</small><small class="n p ${q ? (q.dp >= 0 ? 'up' : 'dn') : ''}">${q ? sign(q.dp) : ''}</small>${FUND ? badge(sharia(t, q?.c)) : ''}</button>`; }).join('') || '<p class="sub">لا توجد شركات متوافقة تقديرياً في هذا القطاع.</p>';
}
async function loadSector() {
  const my = ++secLoad;
  for (const [t] of SECTORS[sec]) {
    if (my !== secLoad || $('secv').hidden) return;
    const q0 = quotes[t]; if (q0 && Date.now() - (q0._t || 0) < 60e3) continue;
    try { const q = await fh('/quote', {symbol: t}); if (q && q.c) { q._t = Date.now(); quotes[t] = q; drawList(); } } catch (e) { if (e.code === 429) break; }
  }
}
$('chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sec = b.dataset.c; store.set('sec', sec); drawSectors(); });
document.querySelector('.sort').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; order = b.dataset.o; document.querySelectorAll('.sort button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawList(); });
$('halal').checked = store.get('halal', false);
$('halal').addEventListener('change', e => { store.set('halal', e.target.checked); drawList(); });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.s; });

/* ---------- analysis ---------- */
function analyse(m, q, f, name) {
  const out = [], isFin = /البنوك|العقارات/.test(CO[cur]?.sec || '');
  const add = (t, cls, tag, txt) => out.push({t, cls, tag, txt});
  const pe = m.peTTM ?? m.peBasicExclExtraTTM;
  if (pe == null) add('التقييم', 'm', 'لا بيانات', 'لا يتوفر مكرر ربحية.');
  else if (pe <= 0) add('التقييم', 'b', 'خاسرة', 'الشركة لا تحقق أرباحاً حالياً، فلا يمكن تقييمها بمكرر الربحية.');
  else if (pe < 15) add('التقييم', 'g', 'منخفض', `مكرر الربحية ${pe.toFixed(1)}، أقل من متوسط السوق الأمريكي (حوالي 20 إلى 25). السعر رخيص نسبياً مقابل الأرباح، وأحياناً يعني توقعات نمو ضعيفة.`);
  else if (pe <= 28) add('التقييم', 'm', 'معتدل', `مكرر الربحية ${pe.toFixed(1)}، قريب من متوسط السوق الأمريكي.`);
  else if (pe <= 45) add('التقييم', 'b', 'مرتفع', `مكرر الربحية ${pe.toFixed(1)}، أعلى من متوسط السوق. المستثمرون يدفعون مقابل نمو متوقع، ولازم الأرباح تكبر لتبرر السعر.`);
  else add('التقييم', 'b', 'مرتفع جداً', `مكرر الربحية ${pe.toFixed(1)}، مرتفع جداً. السعر يعتمد على توقعات نمو كبيرة، والمخاطرة أعلى إذا خابت التوقعات.`);
  const g = m.revenueGrowthTTMYoy;
  if (g != null) {
    if (g >= 15) add('نمو المبيعات', 'g', 'قوي', `الإيرادات نمت ${g.toFixed(1)}% خلال آخر 12 شهر مقارنة بالسنة السابقة.`);
    else if (g >= 5) add('نمو المبيعات', 'm', 'جيد', `الإيرادات نمت ${g.toFixed(1)}% خلال آخر 12 شهر.`);
    else if (g >= 0) add('نمو المبيعات', 'm', 'بطيء', `نمو الإيرادات بطيء: ${g.toFixed(1)}% فقط.`);
    else add('نمو المبيعات', 'b', 'تراجع', `الإيرادات تراجعت ${Math.abs(g).toFixed(1)}% مقارنة بالسنة السابقة.`);
  }
  const nm = m.netProfitMarginTTM;
  if (nm != null) {
    if (nm >= 20) add('الربحية', 'g', 'ممتازة', `هامش الربح الصافي ${nm.toFixed(1)}%: يبقى للشركة ${nm.toFixed(0)} دولار من كل 100 دولار مبيعات.`);
    else if (nm >= 10) add('الربحية', 'm', 'جيدة', `هامش الربح الصافي ${nm.toFixed(1)}%.`);
    else if (nm >= 0) add('الربحية', 'm', 'منخفضة', `هامش الربح الصافي ${nm.toFixed(1)}%، وهذا طبيعي في قطاعات مثل التجزئة لكنه يترك مجالاً ضيقاً للخطأ.`);
    else add('الربحية', 'b', 'خسارة', `الشركة خاسرة بهامش ${nm.toFixed(1)}%.`);
  }
  const roe = m.roeTTM;
  if (roe != null) {
    if (roe >= 20) add('العائد على حقوق المساهمين', 'g', 'ممتاز', `ROE ${roe.toFixed(1)}%: الشركة تحقق ربحاً عالياً من أموال مساهميها.`);
    else if (roe >= 10) add('العائد على حقوق المساهمين', 'm', 'جيد', `ROE ${roe.toFixed(1)}%.`);
    else add('العائد على حقوق المساهمين', 'b', 'ضعيف', `ROE ${roe.toFixed(1)}%، عائد منخفض على أموال المساهمين.`);
  }
  const de = m['totalDebt/totalEquityAnnual'] ?? m['totalDebt/totalEquityQuarterly'];
  if (de != null && !isFin) {
    if (de < 0) add('الديون', 'b', 'تنبيه', 'حقوق المساهمين سالبة، غالباً بسبب إعادة شراء أسهم كبيرة أو خسائر متراكمة. راجع الميزانية.');
    else if (de < 0.5) add('الديون', 'g', 'منخفضة', `الديون ${de.toFixed(2)} مرة من حقوق المساهمين. وضع مالي مريح.`);
    else if (de <= 1.5) add('الديون', 'm', 'معتدلة', `الديون ${de.toFixed(2)} مرة من حقوق المساهمين.`);
    else add('الديون', 'b', 'مرتفعة', `الديون ${de.toFixed(2)} مرة من حقوق المساهمين. تابع قدرة الشركة على السداد إذا ارتفعت الفائدة.`);
  } else if (isFin) add('الديون', 'm', 'غير قابل للمقارنة', 'نسبة الدين لا تُقرأ بنفس الطريقة في البنوك والعقارات لأن الاقتراض جزء من نشاطها الأساسي.');
  const dy = m.dividendYieldIndicatedAnnual;
  if (dy) add('التوزيعات', dy >= 2 ? 'g' : 'm', dy >= 2 ? 'جيدة' : 'رمزية', `عائد التوزيعات ${dy.toFixed(2)}% سنوياً${m.payoutRatioTTM ? `، وتوزع ${m.payoutRatioTTM.toFixed(0)}% من أرباحها` : ''}.`);
  else add('التوزيعات', 'm', 'لا توزع', 'الشركة لا توزع أرباحاً نقدية، وغالباً تعيد استثمار أرباحها في النمو.');
  const lo = m['52WeekLow'], hi = m['52WeekHigh'];
  if (lo && hi && q?.c) { const pos = (q.c - lo) / (hi - lo) * 100, off = (1 - q.c / hi) * 100;
    add('موقع السعر', pos > 80 ? 'm' : pos < 25 ? 'b' : 'm', pos > 80 ? 'قرب القمة' : pos < 25 ? 'قرب القاع' : 'في المنتصف', (off > 0 ? `السعر أقل من أعلى مستوى في 52 أسبوع بنسبة ${off.toFixed(1)}%، ` : 'السعر عند أعلى مستوى في 52 أسبوع أو فوقه، ') + `وأعلى من أدنى مستوى بنسبة ${((q.c / lo - 1) * 100).toFixed(1)}%.`); }
  const b = m.beta;
  if (b != null) add('التذبذب', b > 1.3 ? 'b' : b < 0.8 ? 'g' : 'm', b > 1.3 ? 'عالٍ' : b < 0.8 ? 'هادئ' : 'متوسط', `بيتا ${b.toFixed(2)}: ${b > 1.3 ? 'السهم يتحرك أكثر من السوق صعوداً وهبوطاً.' : b < 0.8 ? 'السهم أهدأ من السوق عادة.' : 'حركة السهم قريبة من السوق.'}`);
  const gd = out.filter(x => x.cls === 'g').length, bd = out.filter(x => x.cls === 'b').length;
  const v = gd - bd >= 2 ? 'قوية' : bd - gd >= 2 ? 'ضعيفة' : 'متوسطة';
  $('anh').textContent = 'تحليل ' + name;
  $('verdict').innerHTML = `الصورة المالية لشركة <b>${esc(name)}</b> <b>${v}</b>. نقاط القوة: <b class="n">${gd}</b>، ونقاط تحتاج انتباه: <b class="n">${bd}</b>.`;
  $('an').innerHTML = out.map(x => `<div class="ai ${x.cls}"><h3>${esc(x.t)}<span class="tg">${esc(x.tag)}</span></h3><p>${esc(x.txt)}</p></div>`).join('');
}

/* ---------- sharia screen (estimate) ---------- */
function sharia(t, price) {
  if (FUNDS[t]) return [
    {st: 'no', lab: 'غير متوافق', why: ['صندوق مؤشر عام غير مفلتر شرعياً، ويضم شركات غير متوافقة مثل البنوك التقليدية.']},
    {st: 'ok', lab: 'متوافق (حسب الصندوق)', why: ['صندوق يتبع مؤشراً مفلتراً شرعياً، والفحص والتطهير يتمان من مُصدر الصندوق حسب نشرته.']},
    {st: 'rev', lab: 'يحتاج مراجعة', why: ['صندوق ذهب، وحكم تملك الذهب عن طريق الصناديق محل خلاف بين العلماء.']},
  ][FUNDS[t][1]];
  const a = ACT[t], f = FUND?.f?.[t];
  if (a && a[0] === 'x') return {st: 'no', lab: 'غير متوافق', why: [a[1]]};
  if (!f || !f.shares) return a ? {st: 'rev', lab: 'يحتاج مراجعة', why: [a[1]]} : {st: 'na', lab: 'لا تتوفر بيانات', why: ['الشركة خارج قائمة الشركات المفحوصة.']};
  const mc = (price || f.close) * f.shares, dr = (f.debt || 0) / mc, cr = (f.cash || 0) / mc, why = [];
  let st = a ? 'rev' : 'ok';
  if (a) why.push(a[1]);
  why.push(`الديون ${(dr * 100).toFixed(1)}% من القيمة السوقية، والحد الأعلى 30%${dr >= .3 ? ' (تتجاوز الحد)' : ''}.`);
  why.push(`النقد والاستثمارات قصيرة الأجل ${(cr * 100).toFixed(1)}% من القيمة السوقية، والحد الأعلى 30%${cr >= .3 ? ' (تتجاوز الحد)' : ''}.`);
  if (dr >= .3 || cr >= .3) st = 'no';
  if (f.intr && f.rev) { const ir = f.intr / f.rev;
    why.push(`إيرادات الفوائد ${(ir * 100).toFixed(1)}% من إجمالي الإيرادات، والحد الأعلى 5%${ir >= .05 ? ' (تتجاوز الحد)' : ''}.`);
    if (ir >= .05 && st === 'ok') st = 'rev'; }
  return {st, lab: {ok: 'متوافق (تقديري)', no: 'غير متوافق', rev: 'يحتاج مراجعة'}[st], why};
}
const badge = r => `<span class="bdg ${r.st}">${esc(r.lab)}</span>`;
function shariaUI(t, price) {
  if (!FUND) return;
  const r = sharia(t, price);
  $('shb').innerHTML = 'الشريعة: ' + badge(r);
  $('shcard').innerHTML = `<h3>التوافق مع الشريعة ${badge(r)}</h3><ul>${r.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><small>تقدير آلي مبني على نسب مالية قريبة من معيار هيئة المحاسبة والمراجعة للمؤسسات المالية الإسلامية (أيوفي)، ويفحص إيرادات الفوائد فقط من الدخل غير المباح. بيانات الميزانية بتاريخ ${esc(FUND.updated)}. للتأكد ارجع لجهة شرعية معتمدة.</small>`;
}

/* ---------- portfolio ---------- */
const PAL = ['#8fd3ff', '#ff5c8a', '#5fe3a1', '#f5c451', '#b79cff', '#ff9f5a', '#4fd1c5', '#e879f9', '#a3e635', '#fda4af', '#93c5fd', '#fcd34d', '#9fb6cc'];
const fq = v => Number(v).toLocaleString('en-US', {maximumFractionDigits: 4});
$('tickers').innerHTML = [...Object.entries(CO).map(([t, c]) => [t, c.n]), ...Object.entries(FUNDS).map(([t, f]) => [t, f[0]])].map(([t, n]) => `<option value="${esc(t)}">${esc(n)}</option>`).join('');
function savePort() { store.set('port', port); }
/* prices for every company and fund from data/q.json (Yahoo, refreshed every few minutes in market hours), else the last daily close.
   Finnhub quotes and live trades replace them as they arrive. */
let QF = null;
async function loadQF() { try { const r = await fetch('data/q.json', {cache: 'no-cache'}); if (r.ok) QF = await r.json(); } catch {} }
function fbQuote(s) {
  const a = QF?.q?.[s], f = FUND?.f?.[s], c = a?.[0] || f?.close, pc = a ? a[1] : f?.prev;
  if (!c) return false;
  const t = (a?.[2] || 0) * 1000, o = quotes[s];
  if (o && !o._fb && (o._t || 0) >= t) return false;
  quotes[s] = {c, pc, d: pc ? c - pc : 0, dp: pc ? (c / pc - 1) * 100 : 0, t: a?.[2] || 0, _t: t, _fb: 1};
  return true;
}
const applyQF = () => {
  window.OTX?.sessUI?.();
  let n = 0;
  for (const s of new Set([...Object.keys(QF?.q || {}), ...port.map(h => h.s)])) n += fbQuote(s);
  if (!n) return;
  drawTick(); if (!$('pfv').hidden) drawPf(); if (!$('secv').hidden) drawList(); if (!$('mapv').hidden) window.OTX?.mapDraw?.(); window.OTX?.favUI?.();
};
loadQF().then(applyQF);
setInterval(() => { if (document.visibilityState === 'visible') loadQF().then(applyQF); }, 120e3);
setInterval(() => { if (document.visibilityState === 'visible' && !$('secv').hidden && mktOpen !== false) loadSector(); }, 60e3);
async function pollPort() {
  for (const h of port) {
    if (quotes[h.s] && Date.now() - (quotes[h.s]._t || 0) < (quotes[h.s]._fb ? 300e3 : 30e3)) continue;
    try { const q = await fh('/quote', {symbol: h.s}); if (q && q.c) { q._t = Date.now(); quotes[h.s] = q; drawPf(); } else if (fbQuote(h.s)) drawPf(); }
    catch (e) { if (fbQuote(h.s)) drawPf(); if (e.code === 429) break; }
  }
}
function arc(cx, cy, r, a0, a1) {
  const p = a => [cx + r * Math.sin(a), cy - r * Math.cos(a)], [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0},${y0}A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1}`;
}
function drawPf() {
  let tv = 0, tc = 0, td = 0, okv = 0, missing = 0;
  const bySec = {};
  const rows = port.map((h, i) => {
    const q = quotes[h.s], p = q?.c, cost = h.q * h.c, val = p ? p * h.q : null;
    if (val != null) { tv += val; tc += cost; td += (q.d || 0) * h.q; if (FUND && sharia(h.s, p).st === 'ok') okv += val; } else missing++;
    const sc = CO[h.s]?.sec || (FUNDS[h.s] ? 'صناديق المؤشرات' : 'أخرى'); bySec[sc] = (bySec[sc] || 0) + (val ?? cost);
    const pl = val != null ? val - cost : null, plp = pl != null && cost ? pl / cost * 100 : null;
    return `<tr><td class="nm"><b>${esc(arName(h.s, h.s))}</b><small class="n">${esc(h.s)}</small></td><td data-l="الكمية"><span class="n">${fq(h.q)}</span></td><td data-l="متوسط الشراء"><span class="n">$${f2(h.c)}</span></td><td data-l="السعر الحالي">${p ? `<span class="n">$${f2(p)}</span>` : SK.inl()}</td><td data-l="القيمة">${val != null ? `<span class="n">${money(val)}</span>` : SK.inl()}</td><td data-l="الربح / الخسارة" class="${pl >= 0 ? 'up' : 'dn'}">${pl != null ? `<b class="n">${money(pl, true)}</b> <small class="n">${sign(plp)}</small>` : ''}</td><td class="ac"><div class="act"><button class="ghost" data-e="${i}">تعديل</button><button class="ghost" data-d="${i}">حذف</button></div></td></tr>`;
  });
  $('pt').innerHTML = `<thead><tr><th>السهم</th><th>الكمية</th><th>متوسط الشراء</th><th>السعر الحالي</th><th>القيمة</th><th>الربح / الخسارة</th><th></th></tr></thead><tbody>${rows.join('') || '<tr><td colspan="7" class="empty">محفظتك فاضية. أضف أول سهم من النموذج تحت: اكتب الرمز والكمية ومتوسط سعر الشراء.</td></tr>'}</tbody>`;
  const pl = tv - tc, plp = tc ? pl / tc * 100 : 0, base = tv - td;
  $('pfsum').innerHTML = port.length ? [
    ['قيمة المحفظة', money(tv), ''],
    ['الربح / الخسارة', money(pl, true), pl >= 0 ? 'up' : 'dn', sign(plp)],
    ['تغير اليوم', money(td, true), td >= 0 ? 'up' : 'dn', base ? sign(td / base * 100) : ''],
    ['المتوافق شرعياً (تقديري)', tv ? (okv / tv * 100).toFixed(0) + '%' : '—', '', 'من قيمة المحفظة'],
  ].map(([a, b, c, d]) => `<div><small>${a}</small><b class="n ${c}">${esc(b)}</b>${d ? `<small class="n">${esc(d)}</small>` : ''}</div>`).join('') + (missing ? `<div><small>جارٍ جلب أسعار ${missing} سهم…</small></div>` : '') : '';
  const tot = Object.values(bySec).reduce((a, b) => a + b, 0);
  const ent = Object.entries(bySec).sort((a, b) => b[1] - a[1]);
  let a0 = 0;
  $('pie').innerHTML = tot ? (ent.length === 1 ? `<circle cx="100" cy="100" r="70" fill="none" stroke="${PAL[0]}" stroke-width="40"/>` : ent.map(([sc, v], i) => { const a1 = a0 + v / tot * 2 * Math.PI, d = arc(100, 100, 70, a0, a1 - .01); a0 = a1; return `<path d="${d}" fill="none" stroke="${PAL[i % PAL.length]}" stroke-width="40"/>`; }).join('')) + `<text x="100" y="96" text-anchor="middle" fill="var(--ink)" font-size="22" font-family="Hanken Grotesk">${ent.length}</text><text x="100" y="118" text-anchor="middle" fill="var(--mute)" font-size="12">قطاع</text>` : '<circle cx="100" cy="100" r="70" fill="none" stroke="var(--line)" stroke-width="40"/>';
  window.OTX?.pf?.();
  $('pleg').innerHTML = ent.map(([sc, v], i) => `<li><i style="background:${PAL[i % PAL.length]}"></i><span>${esc(sc)}</span><span class="n">${(v / tot * 100).toFixed(1)}%</span></li>`).join('');
}
function resetForm() { editIdx = -1; $('pform').reset(); $('pfh').textContent = 'إضافة سهم'; $('padd').textContent = 'إضافة'; $('pcancel').hidden = true; $('ps').disabled = false; $('perr').hidden = true; }
$('pform').addEventListener('submit', async e => {
  e.preventDefault();
  const s = $('ps').value.trim().toUpperCase(), q = +$('pq').value, c = +$('pc').value;
  const err = t => { $('perr').textContent = t; $('perr').hidden = false; };
  if (!s || !(q > 0) || !(c > 0)) return err('اكتب الرمز، وكمية وسعر أكبر من صفر.');
  if (editIdx < 0 && FUNDS[s]) fbQuote(s);
  else if (editIdx < 0 && !CO[s] && !quotes[s]) {
    try { const qq = await fh('/quote', {symbol: s}); if (!qq || !qq.c) return err('لم نجد الرمز ' + s + '. تأكد منه.'); qq._t = Date.now(); quotes[s] = qq; } catch { return err('تعذر التحقق من الرمز، حاول مرة ثانية.'); }
  }
  if (editIdx >= 0) port[editIdx] = {s: port[editIdx].s, q, c};
  else { const ex = port.find(h => h.s === s); if (ex) { const nq = ex.q + q; ex.c = (ex.q * ex.c + q * c) / nq; ex.q = nq; } else port.push({s, q, c}); }
  savePort(); resetForm(); drawPf(); pollPort();
});
$('pcancel').addEventListener('click', resetForm);
$('pt').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.e != null) { const h = port[+b.dataset.e]; editIdx = +b.dataset.e; $('ps').value = h.s; $('ps').disabled = true; $('pq').value = h.q; $('pc').value = +h.c.toFixed(4); $('pfh').textContent = 'تعديل ' + arName(h.s, h.s); $('padd').textContent = 'حفظ'; $('pcancel').hidden = false; $('pq').focus(); }
  if (b.dataset.d != null) {
    if (b.dataset.sure) { port.splice(+b.dataset.d, 1); savePort(); resetForm(); drawPf(); }
    else { b.dataset.sure = 1; b.textContent = 'تأكيد الحذف'; b.classList.add('dn'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'حذف'; b.classList.remove('dn'); } }, 3000); }
  }
});
document.querySelector('.bk').addEventListener('toggle', e => { if (e.target.open) { $('bkt').value = JSON.stringify(port); $('bkmsg').textContent = ''; } });
$('bkcopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('bkt').value); $('bkmsg').textContent = 'تم النسخ.'; } catch { $('bkt').select(); $('bkmsg').textContent = 'حدد النص وانسخه يدوياً.'; } });
$('bkload').addEventListener('click', () => {
  try {
    const d = JSON.parse($('bkt').value);
    if (!Array.isArray(d) || !d.every(h => typeof h.s === 'string' && h.q > 0 && h.c > 0)) throw 0;
    port = d.map(h => ({s: h.s.toUpperCase(), q: +h.q, c: +h.c})); savePort(); drawPf(); pollPort(); $('bkmsg').textContent = 'تمت الاستعادة: ' + port.length + ' سهم.';
  } catch { $('bkmsg').textContent = 'النص غير صحيح. الصق النسخة كما هي.'; }
});

/* ---------- shared helpers for extra.js ---------- */
const OT = window.OT = {
  $, esc, f2, sign, fq, store, fh, cached, SK, money, money2, ccy, RATE, mktLabel,
  room() { const now = Date.now(); while (calls.length && now - calls[0] > 60e3) calls.shift(); return 50 - calls.length; }, arName, sharia, badge, loadHist, arc, PAL, closedNote, nextOpen,
  quotes, metric: {}, coName: '',
  get cur() { return cur; }, get port() { return port; }, get FUND() { return FUND; }, get mktOpen() { return mktOpen; }, get QF() { return QF; }, session, nextSess, nyAt, ksa, dur, SESS, get watch() { return watch; }, setWatch(l) { watch = l; store.set('watch', watch); if (cur) starBtn(); drawTick(); },
};
fetch('data/fund.json').then(r => r.ok ? r.json() : null).then(d => { FUND = d; if (!FUND) return; applyQF(); if (!$('secv').hidden) drawList(); if (cur && !$('app').hidden) shariaUI(cur, quotes[cur]?.c); if (!$('pfv').hidden) drawPf(); window.OTX?.fund?.(); }).catch(() => {});
if (KEY) start(); else showSetup();
}
