/* Omar Trading – home page: greeting & brief, market indices, live news, shortcuts. */
{
const {$, f2, sign} = OT;
const X = OTX;
/* index-tracking funds (Finnhub's free plan quotes these, not the indices themselves) */
const IDX = [['SPY', 'S&P 500', 'أكبر 500 شركة'], ['QQQ', 'ناسداك 100', 'شركات التقنية'], ['DIA', 'داو جونز', '30 شركة عملاقة'], ['GLD', 'الذهب', 'صندوق الذهب']];
const bad = new Set();
const cls = v => v >= 0 ? 'up' : 'dn';
function drawIdx() {
  $('hidx').innerHTML = IDX.filter(([s]) => !bad.has(s)).map(([s, n, d]) => {
    const q = OT.quotes[s], ok = q && q.c > 0;
    return `<div class="ix${ok ? '' : ' off'}"><small>${n}</small><b class="n ${ok ? cls(q.dp) : ''}">${ok ? sign(q.dp) : '…'}</b><span class="n">${ok ? s + ' $' + f2(q.c) : ''}</span><i>${d}</i></div>`;
  }).join('');
  const n = $('hidx').children.length; $('hidx').hidden = !n; $('hidx').dataset.n = n;
}
let idxT = 0;
async function loadIdx() {
  for (const [s] of IDX) {
    if ($('homev').hidden || bad.has(s)) continue;
    if (OT.quotes[s]?._t && Date.now() - OT.quotes[s]._t < 25e3) continue;
    if (OT.room() < 10) break;
    try {
      const q = await OT.fh('/quote', {symbol: s});
      if (q && q.c > 0) { q._t = Date.now(); OT.quotes[s] = q; } else bad.add(s);
    } catch (e) { if (e.code === 429) break; }
    drawIdx();
  }
  idxT = Date.now();
}
X.home = () => {
  X.brief?.($('hbrief'));
  drawIdx(); loadIdx();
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
