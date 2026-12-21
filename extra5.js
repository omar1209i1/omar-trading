/* Omar Trading – look & feel: the background breathes with the market (green when it's up, red when it's down). */
{
const X = OTX;
let spyDaily = null;
OT.loadHist('SPY').then(h => { const c = h?.c; if (c?.length > 1) spyDaily = (c[c.length - 1] / c[c.length - 2] - 1) * 100; mood(); });
function marketMove() {
  const spy = X.idx?.()?.SPY?.dp ?? OT.quotes.SPY?.dp;
  if (spy != null && isFinite(spy)) return spy;
  const l = [...new Set([...OT.watch, ...OT.port.map(h => h.s)])].map(s => OT.quotes[s]?.dp).filter(v => v != null && isFinite(v));
  if (l.length >= 3) return l.reduce((a, b) => a + b, 0) / l.length;
  return spyDaily;
}
function mood() {
  const dp = marketMove();
  const m = dp == null ? '' : dp > 0.2 ? 'up' : dp < -0.2 ? 'down' : '';
  if (document.body.dataset.mood !== m) document.body.dataset.mood = m;
}
setTimeout(mood, 4000);
setInterval(() => { if (document.visibilityState === 'visible') mood(); }, 30e3);
X.mood = mood;
}
