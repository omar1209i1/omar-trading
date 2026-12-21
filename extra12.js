/* Omar Trading – trading sessions: schedule in Saudi time, and pre-market / after-hours prices. */
{
const {$, esc, f2, sign} = OT;
const X = OTX;
const SK = s => OT.SESS[s];

/* ---------- schedule panel under the market label ---------- */
const mk = $('mkt');
mk.setAttribute('role', 'button'); mk.tabIndex = 0;
const pan = document.createElement('div');
pan.className = 'favp mktp'; pan.id = 'mktp'; pan.hidden = true;
document.body.append(pan);
const hm = d => d.toLocaleString('ar-u-nu-latn', {timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit'});
const dayName = d => d.toLocaleString('ar', {timeZone: 'Asia/Riyadh', weekday: 'long'});
function draw() {
  const s = OT.session();
  // the trading day to show: today while any session is running, otherwise the next one
  const base = s === 'closed' ? OT.nextSess('pre') : new Date();
  if (!base) { pan.innerHTML = '<p class="sub">ما قدرت أحسب المواعيد.</p>'; return; }
  const at = (h, m) => OT.nyAt(+base, h, m);
  const rows = [['pre', '🌅', at(4, 0), at(9, 30)], ['reg', '🔔', at(9, 30), at(16, 0)], ['post', '🌙', at(16, 0), at(20, 0)]];
  const now = Date.now();
  pan.innerHTML = `<div class="fvh"><h3>🕒 مواعيد التداول</h3><button class="fvm" data-x aria-label="إغلاق">✕</button></div>
<p class="sub">${s === 'closed' ? 'الجلسة الجاية' : 'اليوم'}: ${esc(dayName(rows[0][2]))}، بتوقيت السعودية</p>
<ul class="sesl">${rows.map(([k, ic, a, b]) => `<li class="${k === s ? 'on' : now > b ? 'done' : ''}"><span>${ic} ${SK(k)}</span><b>من <bdi>${hm(a)}</bdi> إلى <bdi>${hm(b)}</bdi></b>${k === s ? `<small>الحين · باقي ${esc(OT.dur ? OT.dur(b - now) : '')}</small>` : ''}</li>`).join('')}</ul>
<p class="sub">قبل الافتتاح وبعد الإغلاق تحتاج وسيط يدعم التداول الممتد، وحط أمر <b>محدد السعر</b> لأن السيولة أقل والفرق بين سعر البيع والشراء أكبر.</p>
<p class="sub">الأسعار برا السوق الرسمي تتحدث كل 10 دقائق تقريباً.</p>`;
}
function open() {
  draw(); pan.hidden = false;
  const r = mk.getBoundingClientRect(), pw = pan.offsetWidth;
  pan.style.top = (r.bottom + 8 + scrollY) + 'px';
  pan.style.left = Math.max(12, Math.min(innerWidth - pw - 12, r.left + r.width / 2 - pw / 2)) + 'px';
}
const close = () => { pan.hidden = true; };
mk.addEventListener('click', e => { e.stopPropagation(); pan.hidden ? open() : close(); });
mk.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mk.click(); } });
pan.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-x]')) close(); });
document.addEventListener('click', e => { if (!pan.hidden && !pan.contains(e.target)) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
addEventListener('hashchange', close);

/* ---------- pre-market / after-hours price ---------- */
// q.json entries: [price, previous close, time, extended price, extended time]
function ext(sym) {
  const a = OT.QF?.q?.[sym];
  if (!a || a.length < 5) return null;
  const s = OT.session();
  if (s === 'reg') return null;
  const age = Date.now() / 1000 - a[4];
  if (age > 18 * 3600) return null;   // too old: a new trading day has started without fresh trades
  const nm = (h => +h.hour * 60 + +h.minute)(Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(new Date(a[4] * 1000)).map(x => [x.type, x.value])));
  const kind = nm < 570 ? 'pre' : 'post';
  return {p: a[3], dp: (a[3] / a[0] - 1) * 100, kind, age};
}
const ago = s => s < 90 ? 'الحين' : s < 3600 ? `قبل ${Math.round(s / 60)}د` : `قبل ${Math.round(s / 3600)}س`;
function drawExt() {
  const el = $('ext'), sym = OT.cur; if (!el) return;
  const e = sym && !$('app').hidden ? ext(sym) : null;
  if (!e) { el.hidden = true; return; }
  el.innerHTML = `${e.kind === 'pre' ? '🌅 قبل الافتتاح' : '🌙 بعد الإغلاق'}: <b class="n">$${f2(e.p)}</b> <span class="n ${e.dp >= 0 ? 'up' : 'dn'}">${sign(e.dp)}</span> <small>${ago(e.age)}</small>`;
  el.hidden = false;
}
X.ext = ext;
X.sessUI = () => { drawExt(); if (!pan.hidden) draw(); };
const pCo = X.co;
X.co = sym => { pCo?.(sym); drawExt(); setTimeout(drawExt, 2500); };
setInterval(() => { if (document.visibilityState === 'visible') drawExt(); }, 60e3);
}
