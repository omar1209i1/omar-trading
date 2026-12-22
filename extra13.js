/* Omar Trading – "أسهمي": a live screen with only the user's holdings, plus a map of the portfolio. */
{
const {$, esc, f2, sign, fq, store} = OT;
const X = OTX;
let sortBy = store.get('mySort', 'val'), prev = {}, timer = null, lastChange = 0;
const spark = {};   // symbol -> last ~30 daily closes, for the small chart

function price(s) {
  const q = OT.quotes[s];
  if (q?.c) return {p: q.c, dp: q.dp ?? 0, d: q.d ?? 0, live: !q._fb};
  const f = OT.FUND?.f?.[s];
  if (f?.close) return {p: f.close, dp: f.prev ? (f.close / f.prev - 1) * 100 : 0, d: f.prev ? f.close - f.prev : 0, live: false};
  return null;
}
function rows() {
  const by = {};
  for (const h of OT.port) {   // merge repeated buys of the same symbol
    const r = by[h.s] ||= {s: h.s, q: 0, cost: 0};
    r.q += h.q; r.cost += h.q * h.c;
  }
  return Object.values(by).map(r => {
    const pr = price(r.s), val = pr ? pr.p * r.q : null;
    return {...r, pr, val, pl: val != null ? val - r.cost : null, plp: val != null && r.cost ? (val / r.cost - 1) * 100 : null, day: pr ? pr.d * r.q : 0};
  });
}
function sparkSvg(s, p) {
  const c = spark[s]; if (!c || c.length < 2) return '<svg class="mysp"></svg>';
  const v = [...c, p].filter(x => x), lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 34;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * W).toFixed(1)},${(H - 2 - (hi > lo ? (x - lo) / (hi - lo) : .5) * (H - 4)).toFixed(1)}`).join(' ');
  const up = v[v.length - 1] >= v[0];
  return `<svg class="mysp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${up ? 'var(--up)' : 'var(--pink)'}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
async function loadSpark(list) {
  for (const s of list) {
    if (spark[s]) continue;
    spark[s] = [];
    const h = await OT.loadHist(s);
    if (h?.c) spark[s] = h.c.slice(-30);
  }
  draw();
}

function drawMap(rs) {
  const box = $('myhm');
  const it = rs.filter(r => r.val > 0).map(r => ({t: r.s, v: r.val, dp: r.pr?.dp ?? 0, p: r.pr?.p})).sort((a, b) => b.v - a.v);
  if (!it.length) { box.hidden = true; return; }
  box.hidden = false;
  const W = box.clientWidth; if (!W) return;
  const H = Math.round(W < 640 ? W * .9 : Math.min(W * .42, 420)); box.style.height = H + 'px';
  const tot = it.reduce((a, b) => a + b.v, 0);
  const html = X.squarify(it, 0, 0, W, H).map(r => {
    const x = W - r.x - r.w, big = r.w > 70 && r.h > 44, mid = r.w > 44 && r.h > 26;
    return `<button class="ht" data-s="${esc(r.t)}" style="left:${x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${Math.max(r.w - 2, 0).toFixed(1)}px;height:${Math.max(r.h - 2, 0).toFixed(1)}px;background:${X.tileColor(r.dp)}" title="${esc(OT.arName(r.t, r.t))} · ${sign(r.dp)} · ${(r.v / tot * 100).toFixed(1)}% من المحفظة">${mid ? `<b class="n">${esc(r.t)}</b><span class="n">${sign(r.dp)}</span>` : `<i class="n">${esc(r.t)}</i>`}${big ? `<small><bdi class="n">${(r.v / tot * 100).toFixed(0)}%</bdi> من المحفظة</small>` : ''}</button>`;
  }).join('');
  if (html !== box._h) box.innerHTML = box._h = html;
}

function draw() {
  if ($('myv').hidden) return;
  const rs = rows();
  if (!rs.length) {
    $('mysum').innerHTML = ''; $('myhm').hidden = true; $('mytools').hidden = true;
    $('mycards').innerHTML = `<div class="card2 myempty"><h3>ما عندك أسهم في محفظتك للحين</h3><p class="sub">أضف أسهمك من تبويب «محفظتي»، وبعدها تطلع هنا وتتحدث لحالها.</p><a class="pri" href="#portfolio">افتح محفظتي</a></div>`;
    return;
  }
  $('mytools').hidden = false;
  let tv = 0, tc = 0, td = 0, miss = 0, live = 0;
  for (const r of rs) { if (r.val == null) { miss++; continue; } tv += r.val; tc += r.cost; td += r.day; if (r.pr.live) live++; }
  const pl = tv - tc, base = tv - td, s = OT.session?.() || 'reg';
  const stat = s === 'reg' ? `<span class="mylive"><i></i>مباشر</span>` : `<span class="mylive off">${esc(OT.SESS?.[s] || '')}</span>`;
  $('mysum').innerHTML = `<div class="mybig"><small>قيمة أسهمي ${stat}</small><b class="n">${esc(OT.money(tv))}</b></div>
<div class="mybig ${td >= 0 ? 'up' : 'dn'}"><small>اليوم</small><b class="n">${esc(OT.money(td, true))}</b><span class="n">${base ? sign(td / base * 100) : ''}</span></div>
<div class="mybig ${pl >= 0 ? 'up' : 'dn'}"><small>من سعر الشراء</small><b class="n">${esc(OT.money(pl, true))}</b><span class="n">${tc ? sign(pl / tc * 100) : ''}</span></div>
${miss ? `<p class="sub">جارٍ جلب أسعار ${miss} سهم…</p>` : ''}`;
  drawMap(rs);
  const key = {val: r => -(r.val ?? 0), day: r => -(r.pr?.dp ?? -1e9), dayAbs: r => -Math.abs(r.pr?.dp ?? 0), pl: r => -(r.plp ?? -1e9), plLow: r => r.plp ?? 1e9}[sortBy] || (r => 0);
  rs.sort((a, b) => key(a) - key(b));
  const box = $('mycards'), now = Date.now();
  const html = rs.map(r => {
    const p = r.pr?.p, was = prev[r.s], fl = was != null && p != null && p !== was ? (p > was ? 'flu' : 'fld') : '';
    const ex = X.ext?.(r.s);
    return `<button class="card2 myc ${fl}" data-s="${esc(r.s)}">
  <span class="myh"><span><b>${esc(OT.arName(r.s, r.s))}</b><small class="n">${esc(r.s)}</small></span><span class="pill n ${(r.pr?.dp ?? 0) >= 0 ? 'up' : 'dn'}">${r.pr ? sign(r.pr.dp) : '…'}</span></span>
  <span class="myp"><b class="n">${p != null ? '$' + f2(p) : '…'}</b>${sparkSvg(r.s, p)}</span>
  ${ex ? `<small class="myx n">${ex.kind === 'pre' ? '🌅 قبل الافتتاح' : '🌙 بعد الإغلاق'} $${f2(ex.p)} <span class="${ex.dp >= 0 ? 'up' : 'dn'}">${sign(ex.dp)}</span></small>` : ''}
  <span class="myf"><span><small>تملك</small><b class="n">${fq(r.q)}</b></span><span><small>القيمة</small><b class="n">${r.val != null ? esc(OT.money(r.val)) : '—'}</b></span><span><small>اليوم</small><b class="n ${r.day >= 0 ? 'up' : 'dn'}">${esc(OT.money(r.day, true))}</b></span><span><small>من الشراء</small><b class="n ${(r.pl ?? 0) >= 0 ? 'up' : 'dn'}">${r.pl != null ? esc(OT.money(r.pl, true)) : '—'}</b><small class="n ${(r.plp ?? 0) >= 0 ? 'up' : 'dn'}">${r.plp != null ? sign(r.plp) : ''}</small></span></span>
</button>`;
  }).join('');
  if (html !== box._h) box.innerHTML = box._h = html;
  for (const r of rs) { if (r.pr && prev[r.s] !== r.pr.p) lastChange = now; prev[r.s] = r.pr?.p; }
  $('myupd').textContent = lastChange ? `آخر تغيّر في الأسعار ${new Date(lastChange).toLocaleTimeString('ar-u-nu-latn', {hour: 'numeric', minute: '2-digit', second: '2-digit'})}` : '';
  const need = rs.map(r => r.s).filter(s => !spark[s]);
  if (need.length) loadSpark(need);
}

/* fetch prices for holdings that have none yet (the rest arrive by the live feed and the regular refresh) */
let fetching = false;
async function fill() {
  if (fetching) return; fetching = true;
  for (const r of rows()) {
    const q = OT.quotes[r.s];
    if (FUNDS[r.s] || (q && Date.now() - (q._t || 0) < 60e3)) continue;
    try { const n = await OT.fh('/quote', {symbol: r.s}); if (n?.c) { n._t = Date.now(); OT.quotes[r.s] = n; draw(); } } catch (e) { if (e.code === 429) break; }
  }
  fetching = false;
}

X.my = () => {
  draw(); fill();
  clearInterval(timer);
  timer = setInterval(() => { if ($('myv').hidden) { clearInterval(timer); return; } if (document.visibilityState === 'visible') draw(); }, 2000);
};
setInterval(() => { if (!$('myv').hidden && document.visibilityState === 'visible') fill(); }, 30e3);

$('mysort').addEventListener('click', e => {
  const b = e.target.closest('[data-o]'); if (!b) return;
  sortBy = b.dataset.o; store.set('mySort', sortBy);
  $('mysort').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  draw();
});
$('mysort').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.o === sortBy));
$('mycards').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) location.hash = b.dataset.s; });
$('myhm').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) location.hash = b.dataset.s; });
const fs = $('myfs');
const setFull = on => { document.body.classList.toggle('myfull', on); fs.textContent = on ? '✕ تصغير' : '⛶ ملء الشاشة'; fs.setAttribute('aria-pressed', on); if (on) scrollTo(0, 0); requestAnimationFrame(draw); };
fs.addEventListener('click', () => setFull(!document.body.classList.contains('myfull')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('myfull')) setFull(false); });
addEventListener('hashchange', () => { if (document.body.classList.contains('myfull')) setFull(false); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(draw, 200); });
if (!$('myv').hidden) X.my();   // the page was opened before this script loaded
}
