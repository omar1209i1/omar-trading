/* Omar Trading – hunt center: ready screens, a score out of 100 for every company,
   an Arabic AI search that turns a request into a filter, and a hunt list with entry-price alerts. */
{
const {$, esc, f2, store} = OT;
const X = OTX;
const sg = (v, d = 1) => v == null ? '—' : (v > 0 ? '+' : '') + v.toFixed(d) + '%';
const F = t => OT.FUND?.f?.[t];
let SC = null, scP = null, U = null;   // scan.json, its loader, the computed universe

function loadScan() {
  return scP ||= fetch('data/scan.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return null;
    SC = {};
    for (const [t, a] of Object.entries(d.d)) SC[t] = Object.fromEntries(d.k.map((k, i) => [k, a[i]]));
    SC._u = d.updated; return SC;
  }).catch(() => null);
}

/* ---------- metrics and the score ---------- */
function metrics(t) {
  const s = SC[t], f = F(t); if (!s || !f) return null;
  const q = OT.quotes[t], live = q?.c && !q._fb && Date.now() - (q._t || 0) < 900e3;
  const p = live ? q.c : s.p, mc = f.shares ? p * f.shares : null;
  const dv = f.divs || [], last = dv.length ? dv[dv.length - 1][0] : 0;
  const yr = dv.filter(d => d[0] > last - 365).reduce((a, d) => a + d[1], 0), yr0 = dv.filter(d => d[0] <= last - 365 && d[0] > last - 730).reduce((a, d) => a + d[1], 0);
  const fresh = last > X.today() - 400;
  return {t, n: OT.arName(t, t), sec: CO[t]?.sec || '', p, live,
    r1m: s.r1m, r3m: s.r3m, r6m: s.r6m, r1y: s.r1y, off: s.off, a200: s.a200, gx: s.gx, vol: s.vol, sp: s.sp,
    margin: f.ni != null && f.rev ? f.ni / f.rev * 100 : null,
    growth: f.rev && f.rev1 > 0 ? (f.rev / f.rev1 - 1) * 100 : null,
    pe: mc && f.ni > 0 ? mc / f.ni : null, ps: mc && f.rev > 0 ? mc / f.rev : null,
    debt: mc ? (f.debt || 0) / mc * 100 : null,
    dy: fresh && yr && p ? yr / p * 100 : 0, dg: fresh && yr0 ? (yr / yr0 - 1) * 100 : null,
    sh: OT.sharia(t, p).st};
}
/* percentile rank (0-100) of each value inside the universe; missing values get a low default */
function rank(list, key, inv, miss = 25) {
  const v = list.filter(m => m[key] != null && isFinite(m[key])).map(m => m[key]).sort((a, b) => a - b), n = v.length;
  const pos = x => { let lo = 0, hi = n; while (lo < hi) { const md = lo + hi >> 1; if (v[md] < x) lo = md + 1; else hi = md; } return lo; };
  return m => { const x = m[key]; if (x == null || !isFinite(x) || n < 2) return miss; const r = pos(x) / (n - 1) * 100; return inv ? 100 - r : r; };
}
function build() {
  if (!SC || !OT.FUND) return null;
  const L = Object.keys(CO).map(metrics).filter(Boolean);
  const rM = rank(L, 'margin'), rD = rank(L, 'debt', 1, 50), rG = rank(L, 'growth'), rPE = rank(L, 'pe', 1, 10), rPS = rank(L, 'ps', 1), r6 = rank(L, 'r6m'), rA = rank(L, 'a200'), rO = rank(L, 'off', 1);
  for (const m of L) {
    m.quality = Math.round((rM(m) * 2 + rD(m)) / 3);
    m.grow = Math.round(rG(m));
    m.value = Math.round((rPE(m) + rPS(m)) / 2);
    m.mom = Math.round((r6(m) + rA(m) + rO(m)) / 3);
    m.raw = (m.quality + m.grow + m.value + m.mom) / 4;
  }
  const rS = rank(L, 'raw');   // final score = rank of the combined score, so the best company is near 100
  for (const m of L) m.score = Math.max(1, Math.round(rS(m)));
  return U = Object.fromEntries(L.map(m => [m.t, m]));
}

/* ---------- ready screens ---------- */
const PRE = [
  {id: 'top', l: '🏆 الأعلى درجة', d: 'أعلى الشركات في الدرجة الكلية', f: () => true, s: 'score'},
  {id: 'dip', l: '🕌 متوافقة ونازلة عن قمتها', d: 'متوافقة شرعياً ونازلة 20% أو أكثر عن أعلى سعر في سنة', f: m => m.off >= 20, s: 'score', why: m => `نازلة ${m.off.toFixed(0)}% عن قمتها`, hal: 1},
  {id: 'mom', l: '🚀 زخم قوي', d: 'قريبة من أعلى سعر في سنة (أقل من 5%)، وفوق متوسط 200 يوم، وطالعة 15% أو أكثر في 6 شهور', f: m => m.off <= 5 && m.a200 > 0 && m.r6m >= 15, s: 'mom', why: m => `${sg(m.r6m, 0)} في 6 شهور`},
  {id: 'qual', l: '💎 ربحية عالية وديون قليلة', d: 'هامش ربح صافي 20% أو أكثر، وديون أقل من 10% من قيمتها السوقية', f: m => m.margin >= 20 && m.debt < 10, s: 'quality', why: m => `هامش ربح ${m.margin.toFixed(0)}%`},
  {id: 'grow', l: '🌱 نمو سريع', d: 'إيراداتها نمت 20% أو أكثر في آخر سنة', f: m => m.growth >= 20, s: 'growth', why: m => `نمو الإيرادات ${sg(m.growth, 0)}`},
  {id: 'div', l: '💵 توزيعات متزايدة', d: 'عائد توزيعات 1.5% أو أكثر، وتوزيعات آخر سنة أعلى من اللي قبلها', f: m => m.dy >= 1.5 && m.dg > 0, s: 'dy', why: m => `عائد ${m.dy.toFixed(1)}% وزادت ${sg(m.dg, 0)}`},
  {id: 'fall', l: '📉 قوية ونزلت', d: 'درجة جودة 70 أو أكثر، ونزلت 8% أو أكثر في آخر شهر', f: m => m.quality >= 70 && m.r1m <= -8, s: 'r1m', why: m => `${sg(m.r1m, 0)} في شهر`},
  {id: 'cheap', l: '🏷️ مكرر ربحية منخفض', d: 'شركات رابحة مكرر ربحيتها 15 أو أقل', f: m => m.pe > 0 && m.pe <= 15, s: 'pe', why: m => `مكرر الربحية ${m.pe.toFixed(1)}`},
];
const SORTS = {score: ['الدرجة', m => -m.score], quality: ['الجودة', m => -m.quality], growth: ['نمو الإيرادات', m => -(m.growth ?? -1e9)], mom: ['الزخم', m => -m.mom],
  value: ['التقييم (الأرخص)', m => -m.value], pe: ['مكرر الربحية (الأقل)', m => m.pe ?? 1e9], dy: ['عائد التوزيعات', m => -m.dy], off: ['الأكثر نزولاً عن القمة', m => -m.off],
  r1m: ['الأكثر نزولاً في شهر', m => m.r1m ?? 1e9], r6m: ['الأكثر صعوداً في 6 شهور', m => -(m.r6m ?? -1e9)]};

let st = {pre: store.get('hpre', 'dip'), hal: store.get('hhal', true), sec: '', sort: '', ai: null}, shown = 24;

/* ---------- drawing ---------- */
const ring = v => { const c = v >= 75 ? '#5fe3a1' : v >= 55 ? '#8fd3ff' : v >= 40 ? '#f5c451' : '#ff5c8a', L = 2 * Math.PI * 21;
  return `<svg class="ring" viewBox="0 0 50 50" aria-label="الدرجة ${v} من 100"><circle cx="25" cy="25" r="21" class="rb"/><circle cx="25" cy="25" r="21" stroke="${c}" stroke-dasharray="${(v / 100 * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 25 25)"/><text x="25" y="30" fill="${c}">${v}</text></svg>`; };
const spark = (sp, up) => { const w = 120, h = 34, pts = sp.map((v, i) => `${(i / (sp.length - 1) * w).toFixed(1)},${(h - 2 - v / 99 * (h - 4)).toFixed(1)}`).join(' ');
  return `<svg class="hsp ${up ? 'up' : 'dn'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>`; };
const bar = (l, v) => `<div class="pb"><span>${l}</span><i><b style="width:${v}%"></b></i><small class="n">${v}</small></div>`;
function card(m, why) {
  const hunted = hunt.some(h => h.s === m.t);
  return `<article class="hc" data-t="${esc(m.t)}">
    <header>${ring(m.score)}<div><b>${esc(m.n)}</b><small class="n">${esc(m.t)} · ${esc(m.sec)}</small></div>${OT.badge(OT.sharia(m.t, m.p))}</header>
    <div class="hmid"><div><b class="n">$${f2(m.p)}</b><small class="n ${m.r6m >= 0 ? 'up' : 'dn'}">${sg(m.r6m)} 6 شهور</small></div>${spark(m.sp, m.r6m >= 0)}</div>
    ${why ? `<p class="hwhy">${esc(why)}</p>` : ''}
    <div class="pbs">${bar('الجودة', m.quality)}${bar('النمو', m.grow)}${bar('التقييم', m.value)}${bar('الزخم', m.mom)}</div>
    <dl class="hst"><div><dt>عن القمة</dt><dd class="n">${m.off != null ? '-' + m.off.toFixed(1) + '%' : '—'}</dd></div><div><dt>نمو الإيرادات</dt><dd class="n">${sg(m.growth, 0)}</dd></div><div><dt>هامش الربح</dt><dd class="n">${m.margin != null ? m.margin.toFixed(0) + '%' : '—'}</dd></div><div><dt>مكرر الربحية</dt><dd class="n">${m.pe ? m.pe.toFixed(1) : '—'}</dd></div></dl>
    <footer><button class="ghost sm" data-open="${esc(m.t)}">التحليل الكامل</button><button class="${hunted ? 'ghost' : 'pri'} sm" data-hunt="${esc(m.t)}">${hunted ? '✓ في قائمة الصيد' : '🎯 أضف للصيد'}</button></footer>
    <form class="hadd" hidden><label>نبهني إذا نزل السعر إلى<input type="number" step="any" min="0" inputmode="decimal" value="${(m.p * .95).toFixed(2)}" dir="ltr"></label><div class="dbtn"><button type="button" class="ghost sm" data-hx>إلغاء</button><button class="pri sm">حفظ</button></div></form>
  </article>`;
}
function results() {
  if (!U) return [];
  const pre = PRE.find(p => p.id === st.pre) || PRE[0], ai = st.ai;
  let l = Object.values(U).filter(m => ai ? aiMatch(m, ai) : pre.f(m));
  if (st.hal || (!ai && pre.hal) || ai?.sharia) l = l.filter(m => m.sh === 'ok');
  if (st.sec) l = l.filter(m => m.sec === st.sec);
  const k = SORTS[st.sort || (ai ? ai.sort : pre.s)] || SORTS.score;
  return l.sort((a, b) => k[1](a) - k[1](b));
}
function draw() {
  const box = $('hres'); if (!box) return;
  if (!U) { box.innerHTML = Array(6).fill('<div class="hc skc"><i class="sk" style="width:60%;height:18px"></i><i class="sk" style="height:34px"></i><i class="sk sm"></i><i class="sk sm" style="width:80%"></i></div>').join(''); return; }
  const pre = PRE.find(p => p.id === st.pre) || PRE[0], l = results();
  $('hpre').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !st.ai && b.dataset.p === st.pre));
  $('hdesc').innerHTML = st.ai
    ? `<b>🤖 فهمت طلبك:</b> ${esc(st.ai.explain || '')} <button class="ghost sm" id="haiclr">✕ إلغاء البحث الذكي</button>`
    : esc(pre.d) + (pre.hal && !st.hal ? ' (هذي القائمة تعرض المتوافقة فقط)' : '');
  $('hcount').textContent = l.length ? `${l.length} شركة` : '';
  box.innerHTML = l.length ? l.slice(0, shown).map(m => card(m, st.ai ? '' : pre.why?.(m))).join('')
    : '<p class="sub hnone">ما فيه شركات تنطبق عليها الشروط حالياً. جرّب فلتر ثاني أو شيل خيار القطاع.</p>';
  $('hmore').hidden = l.length <= shown;
}

/* ---------- AI search: Arabic request -> filter (results always come from our data) ---------- */
const AIK = {min: ['score', 'quality', 'grow', 'value', 'mom', 'growth', 'margin', 'r1m', 'r3m', 'r6m', 'r1y', 'off', 'dy', 'dg', 'a200'], max: ['pe', 'ps', 'debt', 'off', 'r1m', 'r6m', 'vol', 'margin', 'growth']};
function aiMatch(m, a) {
  if (a.sectors?.length && !a.sectors.includes(m.sec)) return false;
  for (const [k, v] of Object.entries(a.min || {})) if (AIK.min.includes(k) && typeof v === 'number' && !(m[k] != null && m[k] >= v)) return false;
  for (const [k, v] of Object.entries(a.max || {})) if (AIK.max.includes(k) && typeof v === 'number' && !(m[k] != null && m[k] <= v)) return false;
  return true;
}
async function aiSearch(q) {
  const b = $('haib'); b.disabled = true; b.textContent = '…يفكر';
  try {
    const sys = `أنت تحوّل طلب مستثمر بالعربي إلى فلتر أسهم بصيغة JSON فقط، بدون أي نص آخر.
الحقول المتاحة لكل شركة (النسب بالمئة):
score, quality, grow, value, mom: درجات من 0 إلى 100 (الكلية، الجودة، النمو، التقييم حيث الأعلى أرخص، الزخم)
growth: نمو الإيرادات السنوي %، margin: هامش الربح الصافي %، pe: مكرر الربحية، ps: السعر إلى المبيعات
debt: الديون % من القيمة السوقية، dy: عائد التوزيعات %، dg: نمو التوزيعات %
r1m, r3m, r6m, r1y: تغير السعر % خلال شهر/3 شهور/6 شهور/سنة، off: النزول % عن أعلى سعر في سنة، a200: البعد % عن متوسط 200 يوم، vol: التذبذب السنوي %
القطاعات المسموحة بالضبط: ${Object.keys(SECTORS).join('، ')}
الصيغة: {"sharia": true|false, "sectors": [], "min": {"حقل": رقم}, "max": {"حقل": رقم}, "sort": "واحد من: ${Object.keys(SORTS).join(', ')}", "explain": "جملة عربية قصيرة تشرح الفلتر للمستخدم"}
استخدم قيماً معقولة: "تنمو بسرعة" تعني growth ≥ 20، "ما عليها ديون" تعني debt ≤ 5، "رخيصة" تعني pe ≤ 18 أو value ≥ 65، "نازلة" تعني off ≥ 20، "زخم" تعني mom ≥ 70. اجعل sharia صحيحة إذا ذكر الشريعة أو الحلال أو التوافق.`;
    const t = await X.once(sys, q, null, 'low', 2500);
    const j = JSON.parse((t.match(/\{[\s\S]*\}/) || ['{}'])[0]);
    if (j.sectors) j.sectors = j.sectors.filter(s => SECTORS[s]);
    if (!SORTS[j.sort]) j.sort = 'score';
    st.ai = j; st.sort = ''; $('hsort').value = ''; if (j.sharia) { st.hal = true; $('hhal').checked = true; }
    shown = 24; draw();
  } catch (e) { $('hdesc').innerHTML = `<span class="err">${esc(e instanceof SyntaxError ? 'ما قدرت أفهم الطلب، جرّب تكتبه بطريقة ثانية.' : X.aiErr(e))}</span>`; }
  b.disabled = false; b.textContent = '🔍 صيد';
}

/* ---------- hunt list with entry-price alerts ---------- */
let hunt = store.get('hunt', []);
const saveHunt = () => store.set('hunt', hunt);
function hPrice(s) { const q = OT.quotes[s]; return q?.c && !q._fb ? q.c : SC?.[s]?.p || F(s)?.close || null; }
function drawHunt() {
  const el = $('hlist'); if (!el) return;
  if (!hunt.length) { el.innerHTML = '<p class="sub hemp">🎯 قائمة الصيد فاضية. اضغط «أضف للصيد» على أي شركة وحدد السعر اللي تبي تدخل فيه، وننبهك إذا وصل.</p>'; return; }
  el.innerHTML = `<h3>🎯 قائمة الصيد <small class="sub">ننبهك إذا وصل السعر</small></h3><div class="hlr">${hunt.map((h, i) => {
    const p = hPrice(h.s), gap = p ? (p / h.p - 1) * 100 : null, hit = gap != null && gap <= 0;
    const prog = gap == null ? 0 : hit ? 100 : Math.max(4, 100 - gap * 5);   // 20% away = empty bar
    return `<div class="hli${hit ? ' hit' : ''}"><button class="hln" data-open="${esc(h.s)}"><b>${esc(OT.arName(h.s, h.s))}</b><small class="n">${esc(h.s)}</small></button>
      <div class="hlp"><span class="n">$${p ? f2(p) : '…'}</span><small>سعرك <b class="n">$${f2(h.p)}</b></small></div>
      <div class="hlg"><i><b style="width:${prog.toFixed(0)}%"></b></i><small>${hit ? '🎯 وصل لسعرك!' : gap != null ? `باقي <b class="n">${gap.toFixed(1)}%</b>` : ''}</small></div>
      <button class="ghost sm" data-hdel="${i}" aria-label="حذف من قائمة الصيد">✕</button></div>`; }).join('')}</div>`;
}
async function checkHunt() {
  if (!hunt.length) return;
  for (const h of hunt) {
    const q = OT.quotes[h.s];
    if (!(q?.c && Date.now() - (q._t || 0) < 120e3) && OT.room() > 20) try { const r = await OT.fh('/quote', {symbol: h.s}); if (r?.c) { r._t = Date.now(); OT.quotes[h.s] = r; } } catch (e) { if (e.code === 429) break; }
    const p = hPrice(h.s); if (!p) continue;
    if (p <= h.p && !h.hit) {
      h.hit = Date.now();
      X.toast?.(`<span class="te">🎯</span><div><b>${esc(OT.arName(h.s, h.s))} وصل لسعر صيدك</b><small>السعر الآن <span class="n" dir="ltr">$${f2(p)}</span>، وهدفك <span class="n" dir="ltr">$${f2(h.p)}</span></small></div>`);
      if ('Notification' in window && Notification.permission === 'granted') try { new Notification('🎯 Omar Trading', {body: `${OT.arName(h.s, h.s)} وصل لسعر صيدك: $${f2(p)}`}); } catch {}
    } else if (p > h.p * 1.03 && h.hit) h.hit = 0;   // re-arm once it moves clearly back above
  }
  saveHunt(); if (!$('secv').hidden) drawHunt();
}
function addHunt(s, p) {
  hunt = hunt.filter(h => h.s !== s); hunt.push({s, p, at: Date.now()}); saveHunt();
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  drawHunt(); draw(); huntBtn();
}

/* ---------- company page button ---------- */
function huntBtn() {
  const b = $('huntb'); if (!b) return; const h = hunt.find(x => x.s === OT.cur);
  b.textContent = h ? `🎯 صيد عند $${f2(h.p)}` : '🎯 صيد'; b.setAttribute('aria-pressed', !!h);
}
$('huntb')?.addEventListener('click', () => {
  const s = OT.cur, h = hunt.find(x => x.s === s), p = OT.quotes[s]?.c;
  const v = prompt(`نبهني إذا نزل سعر ${OT.arName(s, s)} إلى (دولار)${h ? '\nاتركه فاضي عشان تحذفه من قائمة الصيد' : ''}`, h ? h.p : p ? (p * .95).toFixed(2) : '');
  if (v === null) return;
  if (!v.trim() && h) { hunt = hunt.filter(x => x.s !== s); saveHunt(); huntBtn(); return; }
  const n = +v; if (n > 0) addHunt(s, n);
});

/* ---------- events ---------- */
function setup() {
  if ($('hpre').children.length) return;
  $('hpre').innerHTML = PRE.map(p => `<button data-p="${p.id}">${esc(p.l)}</button>`).join('');
  $('hsec').innerHTML = '<option value="">كل القطاعات</option>' + Object.keys(SECTORS).map(s => `<option>${esc(s)}</option>`).join('');
  $('hsort').innerHTML = '<option value="">الترتيب المناسب</option>' + Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${esc(v[0])}</option>`).join('');
  $('hhal').checked = st.hal;
  $('hpre').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.pre = b.dataset.p; st.ai = null; st.sort = ''; $('hsort').value = ''; store.set('hpre', st.pre); shown = 24; draw(); });
  $('hhal').addEventListener('change', () => { st.hal = $('hhal').checked; store.set('hhal', st.hal); shown = 24; draw(); });
  $('hsec').addEventListener('change', () => { st.sec = $('hsec').value; shown = 24; draw(); });
  $('hsort').addEventListener('change', () => { st.sort = $('hsort').value; draw(); });
  $('hmore').addEventListener('click', () => { shown += 24; draw(); });
  $('haif').addEventListener('submit', e => { e.preventDefault(); const q = $('haiq').value.trim(); if (!q) return;
    if (!X.clKey()) { $('hdesc').innerHTML = 'البحث الذكي يحتاج مفتاح Claude. أضفه من <a href="#analyst">المحلل الذكي</a>، أو استخدم الفلاتر الجاهزة.'; return; }
    aiSearch(q); });
  $('hunt').addEventListener('click', e => {
    if (e.target.closest('#haiclr')) { st.ai = null; $('haiq').value = ''; draw(); return; }
    const o = e.target.closest('[data-open]'); if (o) { location.hash = o.dataset.open; return; }
    const d = e.target.closest('[data-hdel]'); if (d) { hunt.splice(+d.dataset.hdel, 1); saveHunt(); drawHunt(); draw(); return; }
    const hb = e.target.closest('[data-hunt]'); if (hb) { const f = hb.closest('.hc').querySelector('.hadd'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').select(); return; }
    if (e.target.closest('[data-hx]')) e.target.closest('.hadd').hidden = true;
  });
  $('hunt').addEventListener('submit', e => { const f = e.target.closest('.hadd'); if (!f) return; e.preventDefault();
    const v = +f.querySelector('input').value; if (v > 0) addHunt(f.closest('.hc').dataset.t, v); });
}
/* the sectors tab has two parts: the sector lists (default) and the hunt center */
let sub = store.get('secsub', 'list');
function showSub() {
  $('hunt').hidden = sub !== 'hunt'; $('seclist').hidden = sub === 'hunt';
  $('secsub').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === sub));
}
$('secsub').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; sub = b.dataset.v; store.set('secsub', sub); showSub(); if (sub === 'hunt') X.sec(); });
X.huntOpen = () => { sub = 'hunt'; store.set('secsub', sub); location.hash = 'sectors'; };
document.addEventListener('click', e => { if (e.target.closest('[data-hopen]')) { sub = 'hunt'; store.set('secsub', sub); if (location.hash === '#sectors') X.sec(); } }, true);
X.sec = async () => {
  showSub();
  if (sub !== 'hunt') return;
  setup(); drawHunt(); draw();
  await loadScan();
  for (let i = 0; i < 20 && !OT.FUND; i++) await new Promise(r => setTimeout(r, 300));
  build(); draw(); drawHunt(); checkHunt();
};
const pFund = X.fund; X.fund = () => { pFund?.(); if (SC) { build(); if (!$('secv').hidden) draw(); } };
const pCo = X.co; X.co = s => { pCo?.(s); huntBtn(); };
setInterval(() => { if (document.visibilityState === 'visible' && hunt.length) loadScan().then(checkHunt); }, 90e3);
setTimeout(() => { if (hunt.length) loadScan().then(checkHunt); }, 8e3);
}
