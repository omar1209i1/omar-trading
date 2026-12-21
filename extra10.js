/* Omar Trading – favourites (watchlist) panel opened from the header star. */
{
const {$, esc, f2, sign, fh, quotes, store} = OT;
const X = OTX;
const btn = $('fav');
const pan = document.createElement('div');
pan.className = 'favp'; pan.id = 'favp'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'المفضلة');
document.body.append(pan);

const name = s => OT.arName(s, s);
function px(s) {
  const q = quotes[s]; if (q?.c) return {c: q.c, dp: q.dp};
  const f = OT.FUND?.f?.[s]; if (f?.close && f.prev) return {c: f.close, dp: (f.close / f.prev - 1) * 100};
  return null;
}
function count() { const n = OT.watch.length; $('favc').textContent = n || ''; }
let fetching = false;
async function fill() {
  if (fetching) return; fetching = true;
  for (const s of OT.watch) if (!quotes[s] && !FUNDS[s]) { try { const q = await fh('/quote', {symbol: s}); if (q?.c) { q._t = Date.now(); quotes[s] = q; } } catch (e) { if (e.code === 429) break; } if (!pan.hidden) draw(); }
  fetching = false;
}
function sug(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const out = [], w = OT.watch;
  const all = [...Object.values(SECTORS).flat().map(e => e[0]), ...Object.keys(FUNDS)];
  for (const s of all) { if (w.includes(s)) continue; if (s.toLowerCase().startsWith(q) || name(s).toLowerCase().includes(q)) out.push(s); if (out.length >= 5) break; }
  return out;
}
function draw() {
  count();
  const w = OT.watch, cur = OT.cur, onCo = !$('app').hidden && cur;
  const rows = w.map((s, i) => {
    const p = px(s), sh = OT.FUND ? OT.badge(OT.sharia(s, p?.c)) : '';
    return `<li><button class="fvo" data-s="${esc(s)}"><span class="fvn"><b>${esc(name(s))}</b><small class="n">${esc(s)}</small></span>${sh}<span class="fvp"><b class="n">${p ? '$' + f2(p.c) : '…'}</b><small class="n ${p ? (p.dp >= 0 ? 'up' : 'dn') : ''}">${p ? sign(p.dp) : ''}</small>${(e => e ? `<small class="fvx n" title="${e.kind === 'pre' ? 'قبل الافتتاح' : 'بعد الإغلاق'}">${e.kind === 'pre' ? '🌅' : '🌙'} $${f2(e.p)} <span class="${e.dp >= 0 ? 'up' : 'dn'}">${sign(e.dp)}</span></small>` : '')(X.ext?.(s))}</span></button><span class="fva">${i ? `<button class="fvm" data-up="${i}" aria-label="لفوق" title="لفوق">▲</button>` : ''}<button class="fvm" data-rm="${esc(s)}" aria-label="حذف" title="حذف من المفضلة">✕</button></span></li>`;
  }).join('');
  pan.innerHTML = `<div class="fvh"><h3>★ المفضلة <small class="n">${w.length}</small></h3><button class="fvm" data-x aria-label="إغلاق">✕</button></div>
${onCo && !w.includes(cur) ? `<button class="pri fvadd" data-add="${esc(cur)}">+ أضف ${esc(name(cur))} للمفضلة</button>` : ''}
<div class="fvf"><input id="favq" placeholder="أضف شركة: اكتب الاسم أو الرمز" autocomplete="off"><div class="fvsg" id="favsg"></div></div>
${w.length ? `<ul class="fvl">${rows}</ul>` : '<p class="sub">ما عندك شركات في المفضلة. أضف من فوق أو من زر «+ للمتابعة» في صفحة أي شركة.</p>'}`;
}
function sugDraw() {
  const l = sug($('favq').value);
  $('favsg').innerHTML = l.map(s => `<button data-add="${esc(s)}"><b>${esc(name(s))}</b> <small class="n">${esc(s)}</small></button>`).join('');
}
function open() {
  draw(); pan.hidden = false; btn.setAttribute('aria-expanded', 'true');
  const r = btn.getBoundingClientRect();
  pan.style.top = (r.bottom + 8 + scrollY) + 'px';
  const pw = pan.offsetWidth; pan.style.left = Math.max(12, Math.min(innerWidth - pw - 12, r.left + r.width / 2 - pw / 2)) + 'px';
  fill();
}
function close() { pan.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
btn.addEventListener('click', e => { e.stopPropagation(); pan.hidden ? open() : close(); });
pan.addEventListener('input', e => { if (e.target.id === 'favq') sugDraw(); });
pan.addEventListener('keydown', e => { if (e.target.id === 'favq' && e.key === 'Enter') { const b = $('favsg').querySelector('[data-add]'); b?.click(); } });
pan.addEventListener('click', e => {
  e.stopPropagation();
  const t = e.target.closest('button'); if (!t) return;
  const w = OT.watch.slice();
  if ('x' in t.dataset) return close();
  if (t.dataset.add) { if (!w.includes(t.dataset.add)) OT.setWatch([...w, t.dataset.add]); draw(); fill(); X.toast?.(`<span class="te">★</span><div><b>انضافت للمفضلة</b><small>${esc(name(t.dataset.add))}</small></div>`); return; }
  if (t.dataset.rm) { OT.setWatch(w.filter(s => s !== t.dataset.rm)); draw(); return; }
  if (t.dataset.up) { const i = +t.dataset.up; [w[i - 1], w[i]] = [w[i], w[i - 1]]; OT.setWatch(w); draw(); return; }
  if (t.dataset.s) { close(); location.hash = t.dataset.s; }
});
document.addEventListener('click', e => { if (!pan.hidden && !pan.contains(e.target) && e.target !== btn) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) close(); });
addEventListener('hashchange', close);
X.favUI = () => { count(); if (!pan.hidden) draw(); };
count();
}
