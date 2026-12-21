/* Omar Trading – home page: greeting & brief, market indices, live news, shortcuts. */
{
const {$, f2, sign} = OT;
const X = OTX;
/* index-tracking funds (Finnhub's free plan quotes these, not the indices themselves) */
const IDX = [['SPY', 'S&P 500', 'أكبر 500 شركة'], ['QQQ', 'ناسداك 100', 'شركات التقنية'], ['DIA', 'داو جونز', '30 شركة عملاقة'], ['GLD', 'الذهب', 'صندوق الذهب']];
const bad = new Set(), last = {};   // last[s] = {c, dp, old}: live quote, or the last daily close when live isn't available
const cls = v => v >= 0 ? 'up' : 'dn';
X.idx = () => last;
function drawIdx() {
  $('hidx').innerHTML = IDX.filter(([s]) => !bad.has(s)).map(([s, n, d]) => {
    const q = last[s];
    return `<div class="ix${q ? '' : ' off'}"><small>${n}</small><b class="n ${q ? cls(q.dp) : ''}">${q ? sign(q.dp) : ''}</b><span class="n">${q ? s + ' $' + f2(q.c) : ''}</span>${q ? '' : '<i class="sk" style="width:60%;height:18px"></i><i class="sk sm" style="width:80%"></i>'}<i>${q?.old ? 'آخر إغلاق' : d}</i></div>`;
  }).join('');
  const n = $('hidx').children.length; $('hidx').hidden = !n; $('hidx').dataset.n = n;
}
async function daily(s) {
  const h = await OT.loadHist(s), c = h?.c;
  if (c?.length > 1) last[s] = {c: c[c.length - 1], dp: (c[c.length - 1] / c[c.length - 2] - 1) * 100, old: true};
  else bad.add(s);
}
let idxT = 0, idxBusy = false;
/* remember for a day if the Finnhub plan refuses these funds, so the daily close shows at once */
const noLive = () => Date.now() - (OT.store.get('idxNoLive', 0)) < 864e5;
async function one(s) {
  if (bad.has(s) || last[s] && !last[s].old && Date.now() - last[s].t < 25e3) return;
  if (noLive()) { if (!last[s]) await daily(s); return; }
  try {
    const q = await OT.fh('/quote', {symbol: s});
    if (q && q.c > 0) last[s] = {c: q.c, dp: q.dp ?? (q.pc ? (q.c / q.pc - 1) * 100 : 0), t: Date.now()};
    else if (!last[s]) await daily(s);
  } catch (e) {
    if (e.code === 401 || e.code === 403) OT.store.set('idxNoLive', Date.now());
    if (!last[s]) await daily(s);
  }
}
async function loadIdx() {
  if (idxBusy || $('homev').hidden) return; idxBusy = true;
  try { await Promise.all(IDX.map(([s]) => one(s).then(drawIdx))); } finally { idxBusy = false; idxT = Date.now(); }
}
X.home = () => {
  X.brief?.($('hbrief'));
  drawIdx(); loadIdx();   // queued first, so the indices load before the news
  X.homeNews?.($('hnews'));
};
/* redraw the brief, but never wipe an AI summary the user asked for */
const rb = () => { if (!$('hbrief').querySelector('.bai')?.innerHTML.trim()) X.brief?.($('hbrief')); };
X.mkt = () => { if (!$('homev').hidden) rb(); };
const onHome = () => !$('homev').hidden && document.visibilityState === 'visible' && $('setup').hidden;
setInterval(() => { if (onHome()) loadIdx(); }, 30e3);
setInterval(() => { if (onHome()) rb(); }, 120e3);
document.addEventListener('visibilitychange', () => { if (onHome() && Date.now() - idxT > 25e3) { loadIdx(); rb(); } });
$('hnews').addEventListener('click', e => { const c = e.target.closest('button[data-s]'); if (c) location.hash = c.dataset.s; });
}
