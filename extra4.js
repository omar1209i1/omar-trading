/* Omar Trading – home page: greeting & brief, market indices, live news, shortcuts. */
{
const {$, esc, f2, sign} = OT;
const X = OTX;
const IDX = [['SPY', 'S&P 500', 'أكبر 500 شركة'], ['QQQ', 'ناسداك 100', 'شركات التقنية'], ['DIA', 'داو جونز', '30 شركة عملاقة'], ['GLD', 'الذهب', 'صندوق الذهب'], ['BINANCE:BTCUSDT', 'بتكوين', 'بالدولار']];
const cls = v => v >= 0 ? 'up' : 'dn';
function drawIdx() {
  const t = X.tasiQ?.();
  const cards = IDX.map(([s, n, d]) => { const q = OT.quotes[s]; return `<div class="ix"><small>${n}</small><b class="n">${q ? f2(q.c) : '…'}</b><span class="n ${q ? cls(q.dp) : ''}">${q ? sign(q.dp) : ''}</span><i>${d}</i></div>`; });
  if (t) cards.splice(3, 0, `<a class="ix" href="#saudi"><small>تاسي 🇸🇦</small><b class="n">${f2(t[0])}</b><span class="n ${cls(t[0] - t[1])}">${sign((t[0] / t[1] - 1) * 100)}</span><i>السوق السعودي</i></a>`);
  $('hidx').innerHTML = cards.join('');
}
async function loadIdx() {
  for (const [s] of IDX) {
    if ($('homev').hidden) return;
    const q0 = OT.quotes[s]; if (q0 && Date.now() - (q0._t || 0) < 25e3) continue;
    try { const q = await OT.fh('/quote', {symbol: s}); if (q && q.c) { q._t = Date.now(); OT.quotes[s] = q; drawIdx(); } } catch (e) { if (e.code === 429) break; }
  }
}
X.home = () => {
  X.brief?.($('hbrief'));
  drawIdx(); loadIdx();
  X.homeNews?.($('hnews'));
  document.title = 'Omar Trading';
};
setInterval(() => { if (!$('homev').hidden && document.visibilityState === 'visible') { loadIdx(); } }, 30e3);
setInterval(() => { if (!$('homev').hidden && document.visibilityState === 'visible') X.brief?.($('hbrief')); }, 120e3);
$('hnews').addEventListener('click', e => { const c = e.target.closest('button[data-s]'); if (c) location.hash = c.dataset.s; });
}
