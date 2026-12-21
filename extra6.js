/* Omar Trading – live sharia monitor, automatic purification log, "why is it moving today?". */
{
const {$, esc, f2, sign, store} = OT;
const X = OTX;
const F = t => OT.FUND?.f?.[t];
const pct = v => (v * 100).toFixed(1) + '%';
const cls = v => v >= 0 ? 'up' : 'dn';
const holdings = () => OT.port.map(h => h.s);

/* ================= 1) live sharia monitor ================= */
/* re-checks every holding & watched stock whenever prices or the balance-sheet data change, and remembers the last status */
const seen = store.get('shSeen', {});
let alerts = store.get('shAlerts', []);
function ratios(t) {
  const f = F(t); if (!f || !f.shares || FUNDS[t]) return null;
  const p = OT.quotes[t]?.c || f.close, mc = p * f.shares;
  return {d: (f.debt || 0) / mc, c: (f.cash || 0) / mc, i: f.intr && f.rev ? f.intr / f.rev : null};
}
const near = r => r && (r.d >= .25 && r.d < .3 || r.c >= .25 && r.c < .3 || r.i != null && r.i >= .04 && r.i < .05);
const LAB = {ok: 'متوافق', no: 'غير متوافق', rev: 'يحتاج مراجعة', na: 'بدون بيانات'};
function scan() {
  if (!OT.FUND) return;
  const syms = [...new Set([...holdings(), ...X.mine()])];
  let changed = false;
  for (const t of syms) {
    const st = OT.sharia(t, OT.quotes[t]?.c).st;
    if (st === 'na') continue;
    if (seen[t] && seen[t] !== st) {
      alerts.unshift({s: t, from: seen[t], to: st, at: Date.now()});
      X.toast?.(`<span class="te">🕌</span><div><b>تغيّر الحكم الشرعي: ${esc(OT.arName(t, t))}</b><small>${LAB[seen[t]]} ← ${LAB[st]} (تقديري)</small></div>`);
      if (document.visibilityState !== 'visible' && 'Notification' in window && Notification.permission === 'granted')
        try { new Notification('Omar Trading', {body: `تغيّر الحكم الشرعي لـ ${OT.arName(t, t)}: ${LAB[st]}`}); } catch {}
    }
    if (seen[t] !== st) { seen[t] = st; changed = true; }
  }
  alerts = alerts.slice(0, 20);
  if (changed) { store.set('shSeen', seen); store.set('shAlerts', alerts); }
  drawHomeSh(); drawPfSh();
}
function alertList(max) {
  return alerts.slice(0, max).map((a, i) => `<li class="sha ${a.to}"><b>${esc(OT.arName(a.s, a.s))}</b> <small class="n">${esc(a.s)}</small>
    <span>${LAB[a.from]} ← <b>${LAB[a.to]}</b></span><small>${new Date(a.at).toLocaleDateString('ar-u-nu-latn', {day: 'numeric', month: 'short'})}</small>
    <button class="ghost sm" data-shx="${i}" aria-label="إخفاء">✕</button></li>`).join('');
}
function drawHomeSh() {
  const el = $('shmon'), hs = holdings();
  if (!el || !OT.FUND || !hs.length) { if (el) el.hidden = true; return; }
  const sts = hs.map(t => OT.sharia(t, OT.quotes[t]?.c).st), ok = sts.filter(s => s === 'ok').length;
  const bad = hs.filter((t, i) => sts[i] === 'no'), rev = hs.filter((t, i) => sts[i] === 'rev'), nr = hs.filter(t => sts[hs.indexOf(t)] === 'ok' && near(ratios(t)));
  const nm = l => l.map(t => esc(OT.arName(t, t))).join('، ');
  const good = !bad.length && !rev.length;
  el.hidden = false;
  el.className = 'card2 shm ' + (bad.length ? 'no' : rev.length || nr.length ? 'rev' : 'ok');
  el.innerHTML = `<div class="anhd"><h3>🕌 الرقابة الشرعية <small class="sub">تتحدث تلقائياً</small></h3><a class="lnk2" href="#portfolio" data-shgo>التفاصيل ←</a></div>
    <p class="shline">${good ? '✓ ' : ''}<b class="n">${ok}</b> من <b class="n">${hs.length}</b> من أسهمك متوافقة (تقديري)${bad.length ? `، و<b>غير متوافق:</b> ${nm(bad)}` : ''}${rev.length ? `، و<b>يحتاج مراجعة:</b> ${nm(rev)}` : ''}.</p>
    ${nr.length ? `<p class="sub">⚠️ قريبة من الحد: ${nm(nr)}. نراقبها لك.</p>` : ''}
    ${alerts.length ? `<ul class="shal">${alertList(3)}</ul>` : ''}`;
}
function meter(v, lim, lab) {
  if (v == null) return `<td data-l="${lab}">—</td>`;
  const w = Math.min(100, v / lim * 100), c = v >= lim ? 'no' : v >= lim * .83 ? 'rev' : 'ok';
  return `<td data-l="${lab}"><span class="mtr ${c}"><i style="width:${w.toFixed(0)}%"></i></span><small class="n">${pct(v)}</small></td>`;
}
function drawPfSh() {
  const el = $('shpf'); if (!el) return;
  const hs = holdings();
  if (!hs.length || !OT.FUND) { el.innerHTML = '<h3>🕌 الرقابة الشرعية</h3><p class="sub">أضف أسهمك وتبدأ المراقبة تلقائياً.</p>'; return; }
  const rows = hs.map(t => {
    const r = OT.sharia(t, OT.quotes[t]?.c), q = ratios(t);
    return `<tr><td class="nm"><b>${esc(OT.arName(t, t))}</b><small class="n">${esc(t)}</small></td><td data-l="الحكم">${OT.badge(r)}${near(q) && r.st === 'ok' ? ' <small class="nr">قريب من الحد</small>' : ''}</td>
      ${q ? meter(q.d, .3, 'الديون (حد 30%)') + meter(q.c, .3, 'النقد (حد 30%)') + meter(q.i, .05, 'الفوائد (حد 5%)') : '<td colspan="3" data-l="النسب"><small>' + esc(r.why[0] || '') + '</small></td>'}</tr>`;
  }).join('');
  el.innerHTML = `<div class="anhd"><h3>🕌 الرقابة الشرعية الحيّة</h3>${'Notification' in window && Notification.permission === 'default' ? '<button class="ghost sm" id="shntf">🔔 نبهني بالإشعارات</button>' : ''}</div>
    ${alerts.length ? `<ul class="shal">${alertList(10)}</ul>` : ''}
    <div class="scroll"><table class="pt sht"><thead><tr><th>السهم</th><th>الحكم</th><th>الديون (حد 30%)</th><th>النقد (حد 30%)</th><th>الفوائد (حد 5%)</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="sub">يعاد الفحص تلقائياً مع تغير الأسعار (لأن نسبة الديون تُقاس على القيمة السوقية) ومع كل تحديث للقوائم المالية، ويجيك تنبيه إذا تغيّر حكم أي سهم تملكه أو تتابعه. الشريط يصير أصفر إذا اقتربت النسبة من الحد. تقدير آلي قريب من معيار أيوفي، وللتأكد ارجع لجهة شرعية معتمدة.</p>`;
}
document.addEventListener('click', e => {
  const x = e.target.closest('[data-shx]');
  if (x) { alerts.splice(+x.dataset.shx, 1); store.set('shAlerts', alerts); drawHomeSh(); drawPfSh(); return; }
  if (e.target.closest('#shntf')) Notification.requestPermission().then(drawPfSh);
  if (e.target.closest('[data-shgo]')) setTimeout(() => $('shpf')?.scrollIntoView({behavior: 'smooth', block: 'start'}), 350);
});

/* ================= 2) automatic purification log ================= */
/* impure (interest) income per share accrues day by day while you hold; each dividend shows the share to purify since the last one */
const pdate = store.get('pdate', {});
let pdKnown = store.get('pdKnown', null);
const paid = store.get('puPaid', {});
let puTot = 0;
const jan1 = y => Math.floor(Date.UTC(y, 0, 1) / X.DAY);
const yr = new Date().getUTCFullYear();
const dIn = d => new Date(d * X.DAY).toISOString().slice(0, 10);
function trackNew() {
  const hs = holdings();
  if (!pdKnown) { pdKnown = hs; store.set('pdKnown', pdKnown); return; }   // stocks held before this feature: date unknown until set
  let ch = false;
  for (const t of hs) if (!pdKnown.includes(t)) { pdKnown.push(t); if (!pdate[t]) pdate[t] = X.today(); ch = true; }
  if (ch) { store.set('pdKnown', pdKnown); store.set('pdate', pdate); }
}
function purify() {
  const el = $('puout'); if (!el) return;
  const port = OT.port;
  if (!port.length || !OT.FUND) { el.innerHTML = ''; return; }
  const y0 = jan1(yr), t0 = X.today();
  let tot = 0, ev = [], skip = [], funds = [], unk = 0; const acc = {pu: 0, n: []};
  for (const h of port) {
    if (FUNDS[h.s]) { if (FUNDS[h.s][1] === 1) funds.push(h.s); continue; }
    if (ACT[h.s]?.[0] === 'x') { skip.push(h.s); continue; }
    const f = F(h.s); if (!f || !f.shares || !f.intr) continue;
    const per = f.intr / f.shares / 365 * h.q;           // $ to purify per day held
    if (!pdate[h.s]) unk++;
    const from = Math.max(y0, pdate[h.s] || y0);
    let last = from;
    for (const [d, a] of (f.divs || [])) {
      if (d < from || d > t0) continue;
      const pu = per * (d - last); tot += pu;
      ev.push({s: h.s, d, cash: a * h.q, pu}); last = d;
    }
    const rest = per * Math.max(0, t0 - last); tot += rest;
    if (rest > 0.005) { acc.pu += rest; acc.n.push(h.s); }
  }
  ev.sort((a, b) => b.d - a.d);
  ev.splice(6);
  if (acc.pu > 0.005) ev.unshift({d: t0, pu: acc.pu, acc: acc.n});
  const done = paid[yr] || 0, left = Math.max(0, tot - done);
  puTot = tot;
  el.innerHTML = `<h4>🧾 سجل التطهير التلقائي ${yr}</h4>
  <div class="pfsum mini"><div><small>المتراكم هذه السنة</small><b class="n">${OT.money(tot)}</b><small class="n">${OT.money2(tot)}</small></div><div><small>${done ? 'باقي عليك' : 'لم تطهّر بعد'}</small><b class="n ${left > 0.01 ? '' : 'up'}">${OT.money(left)}</b><small class="n">${OT.money2(left)}</small></div></div>
  ${ev.length ? `<ul class="pul">${ev.map(e => `<li${e.acc ? ' class="acc"' : ''}><span class="dt">${e.acc ? 'حتى اليوم' : esc(X.dstr(e.d))}</span><b>${e.acc ? 'متراكم من آخر توزيع' : esc(OT.arName(e.s, e.s))}</b>${e.acc
    ? `<small>${e.acc.map(t => esc(OT.arName(t, t))).join('، ')}</small>`
    : `<small>استلمت توزيع <span class="n">${OT.money(e.cash)}</span></small>`}<span class="n pu">طهّر <b>${OT.money(e.pu)}</b></span></li>`).join('')}</ul>` : '<p class="sub">لا يوجد مبلغ تطهير لأسهمك هذه السنة حسب البيانات المتوفرة.</p>'}
  <div class="dbtn">${left > 0.01 ? `<button class="pri sm" id="pudone">✓ طهّرت ${OT.money(left)}</button>` : ''}${done ? '<button class="ghost sm" id="pureset">تصفير</button>' : ''}</div>
  <details class="pud"${unk ? ' open' : ''}><summary>📅 تواريخ شراء أسهمك${unk ? ` <small class="nr">${unk} بدون تاريخ، حطها هنا</small>` : ''}</summary>
    <p class="sub">التطهير يُحسب من تاريخ شرائك. الأسهم اللي بدون تاريخ تُحسب من أول السنة.</p>
    <div class="pdl">${port.filter(h => !FUNDS[h.s] && ACT[h.s]?.[0] !== 'x').map(h => `<label><span>${esc(OT.arName(h.s, h.s))}</span><input type="date" data-pd="${esc(h.s)}" value="${pdate[h.s] ? dIn(pdate[h.s]) : ''}" max="${dIn(t0)}"></label>`).join('')}</div>
  </details>
  <p class="sub">طريقة الحساب: نصيب كل سهم من إيرادات الفوائد في آخر قوائم سنوية × عدد أسهمك × أيام تملّكك، ويظهر عند كل توزيع كم تطهّر منه. يفترض أن الكمية الحالية ثابتة طوال المدة.${funds.length ? ` الصناديق الشرعية (${funds.map(esc).join('، ')}): نسبة التطهير يعلنها مُصدر الصندوق في تقاريره.` : ''}${skip.length ? ' الأسهم غير المتوافقة أصلاً ما تدخل في التطهير.' : ''} الأرقام تقديرية.</p>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('#pudone')) { paid[yr] = puTot; store.set('puPaid', paid); purify(); X.toast?.('<span class="te">✓</span><div><b>تم تسجيل التطهير</b><small>جزاك الله خير</small></div>'); }
  if (e.target.closest('#pureset')) { delete paid[yr]; store.set('puPaid', paid); purify(); }
});
document.addEventListener('change', e => {
  const i = e.target.closest('[data-pd]'); if (!i) return;
  if (i.value) pdate[i.dataset.pd] = Math.floor(Date.parse(i.value) / X.DAY); else delete pdate[i.dataset.pd];
  store.set('pdate', pdate); purify(); $('puout').querySelector('.pud').open = true;
});

/* purchase date in the add / edit form */
$('pdt').max = dIn(X.today());
$('pform').addEventListener('submit', () => {
  const t = $('ps').value.trim().toUpperCase(), v = $('pdt').value;
  if (!t) return;
  if (v) pdate[t] = Math.floor(Date.parse(v) / X.DAY);
  if (pdKnown && !pdKnown.includes(t)) { pdKnown.push(t); store.set('pdKnown', pdKnown); if (!pdate[t]) pdate[t] = X.today(); }
  store.set('pdate', pdate);
}, true);
$('pt').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) setTimeout(() => { const t = $('ps').value; $('pdt').value = pdate[t] ? dIn(pdate[t]) : ''; }); });
$('pcancel').addEventListener('click', () => { $('pdt').value = ''; });

/* ================= 3) why is it moving today? ================= */
/* splits today's move into: the whole market (S&P 500), the sector beyond the market, and the company itself */
const secQ = {};   // sector -> {t, avg, n}
async function q1(s) {
  const q = OT.quotes[s];
  if (q?.c && Date.now() - (q._t || 0) < 300e3 && !q._fb) return q;
  const r = await OT.fh('/quote', {symbol: s}); if (r?.c) { r._t = Date.now(); OT.quotes[s] = r; return r; }
  return null;
}
async function mkt() {
  const i = X.idx?.()?.SPY;
  if (i && !i.old) return i.dp;
  try { const q = await q1('SPY'); if (q?.c) return q.dp; } catch {}
  const h = await OT.loadHist('SPY'); if (h?.c?.length > 1) { const n = h.c.length; return (h.c[n - 1] / h.c[n - 2] - 1) * 100; }
  return null;
}
async function sector(sym) {
  const sec = CO[sym]?.sec; if (!sec) return null;
  const c = secQ[sec]; if (c && Date.now() - c.t < 300e3) return c;
  const peers = SECTORS[sec].map(x => x[0]).filter(s => s !== sym);
  const fresh = peers.filter(s => OT.quotes[s]?.c && Date.now() - (OT.quotes[s]._t || 0) < 600e3);
  const need = peers.filter(s => !fresh.includes(s)).slice(0, Math.max(0, 6 - fresh.length));   // fh() queues itself under the rate limit
  await Promise.all(need.map(s => q1(s).catch(() => null)));
  const dps = peers.map(s => OT.quotes[s]).filter(q => q?.c && q.pc).map(q => q.dp);
  if (dps.length < 3) return null;
  dps.sort((a, b) => a - b);
  const trim = dps.length > 6 ? dps.slice(1, -1) : dps;   // drop the extremes so one outlier doesn't define the sector
  return secQ[sec] = {t: Date.now(), avg: trim.reduce((a, b) => a + b, 0) / trim.length, n: dps.length, sec};
}
let whyRun = 0;
async function why(sym) {
  const el = $('why'); if (!el) return;
  const my = ++whyRun;
  el.hidden = false;
  el.innerHTML = '<h3>🔎 ليش يتحرك اليوم؟</h3><i class="sk" style="width:90%;height:14px"></i><i class="sk sm" style="width:70%"></i>';
  if (FUNDS[sym]) { el.hidden = true; return; }
  let q = OT.quotes[sym]; for (let k = 0; k < 20 && !(q?.c) && my === whyRun; k++) { await new Promise(r => setTimeout(r, 300)); q = OT.quotes[sym]; }
  if (my !== whyRun) return;
  if (!q?.c || !q.pc) { el.hidden = true; return; }
  const [m, s] = await Promise.all([mkt().catch(() => null), sector(sym).catch(() => null)]);
  if (my !== whyRun || sym !== OT.cur) return;
  const dp = q.dp, mk = m ?? 0, sc = s ? s.avg : mk;
  const parts = [['السوق كله', mk, 'mk'], [s ? 'قطاع ' + s.sec : 'القطاع (غير متوفر)', s ? sc - mk : 0, 'sc'], ['الشركة نفسها', dp - sc, 'co']];
  const big = parts.reduce((a, b) => Math.abs(b[1]) > Math.abs(a[1]) ? b : a);
  const mx = Math.max(...parts.map(p => Math.abs(p[1])), .01);
  const quiet = Math.abs(dp) < .5;
  const verdict = quiet ? 'السهم هادئ اليوم، وحركته قريبة من الصفر.'
    : big[2] === 'mk' ? `أغلب حركة السهم اليوم سببها <b>السوق كله</b>، يعني ما فيه شي خاص بالشركة غالباً.`
    : big[2] === 'sc' ? `أغلب الحركة سببها <b>${esc(big[0])}</b>، فالقطاع كله ${big[1] >= 0 ? 'أقوى' : 'أضعف'} من السوق اليوم.`
    : `أغلب الحركة <b>خاصة بالشركة نفسها</b> (${sign(big[1])})، غالباً بسبب خبر أو حدث يخصها، شف الأخبار تحت.`;
  el.innerHTML = `<div class="anhd"><h3>🔎 ليش يتحرك اليوم؟</h3><b class="n ${cls(dp)}">${sign(dp)}</b></div>
    <p class="wv">${verdict}</p>
    <div class="wbars">${parts.map(([n, v, k]) => `<div class="wb ${k}"><span>${esc(n)}</span><span class="wt"><i class="${cls(v)}" style="width:${(Math.abs(v) / mx * 50).toFixed(1)}%"></i></span><b class="n ${cls(v)}">${sign(v)}</b></div>`).join('')}</div>
    <div id="whyn"></div>
    ${X.clKey() ? '<button class="ghost sm" id="whyai">🤖 اشرح لي السبب بالذكاء الاصطناعي</button><div class="whyai" id="whyout"></div>' : ''}
    <p class="sub">التقسيم: حركة S&P 500${m == null ? ' (غير متوفرة الآن)' : ''}، ${s ? `ثم فرق القطاع عن السوق (متوسط ${s.n} شركات من قطاعها)` : 'ثم القطاع (تعذر جلب أسعار شركاته الآن)'}، والباقي خاص بالشركة.${OT.mktOpen ? '' : ' السوق مغلق، فالأرقام لآخر جلسة.'} تقدير تقريبي وليس توصية.</p>`;
  el.dataset.sym = sym;
  el._ctx = {dp, mk, sc, sec: s?.sec};
  heads(sym, my);
}
async function heads(sym, my) {
  let l = [];
  try { const t1 = new Date(), t0 = new Date(Date.now() - 3 * 864e5);
    const ymd = d => d.toISOString().slice(0, 10);
    l = await OT.cached('n_' + sym, () => OT.fh('/company-news', {symbol: sym, from: ymd(new Date(Date.now() - 10 * 864e5)), to: ymd(t1)}), 1800e3);
    l = (l || []).filter(x => x.headline && x.datetime * 1e3 > t0.getTime()).sort((a, b) => b.datetime - a.datetime).slice(0, 3);
  } catch {}
  if (my !== whyRun || !$('whyn')) return;
  const th = store.get('th', {});
  $('why')._news = l;
  $('whyn').innerHTML = l.length ? `<p class="sub">آخر أخبار الشركة (آخر 3 أيام):</p><ul class="whl">${l.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(th[x.id] || x.headline)}</a><small>${esc(x.source || '')} · ${new Date(x.datetime * 1e3).toLocaleString('ar-u-nu-latn', {weekday: 'short', hour: 'numeric', minute: '2-digit'})}</small></li>`).join('')}</ul>`
    : '<p class="sub">ما فيه أخبار للشركة في آخر 3 أيام.</p>';
}
document.addEventListener('click', async e => {
  if (!e.target.closest('#whyai')) return;
  const el = $('why'), c = el._ctx, sym = el.dataset.sym, out = $('whyout'), b = $('whyai');
  b.disabled = true; out.innerHTML = '<i class="sk" style="width:90%;height:14px"></i>';
  const news = (el._news || []).map(x => `- ${x.headline}: ${(x.summary || '').slice(0, 300)}`).join('\n') || 'لا توجد أخبار حديثة.';
  try {
    const t = await X.once('أنت محلل أسواق في تطبيق Omar Trading. اشرح للمستخدم بالعربية البسيطة في 3 إلى 5 أسطر لماذا يتحرك السهم اليوم، معتمداً فقط على الأرقام والأخبار المعطاة. ابدأ بالسبب الأرجح، وإذا لم تكفِ المعلومات لتحديد السبب فقل ذلك بوضوح ولا تخمّن. لا تعطِ توصية شراء أو بيع.',
      `السهم: ${OT.arName(sym, sym)} (${sym})، القطاع: ${c.sec || 'غير معروف'}\nحركة السهم اليوم: ${c.dp.toFixed(2)}%\nحركة S&P 500: ${c.mk.toFixed(2)}%\nمتوسط حركة القطاع: ${c.sc.toFixed(2)}%\nالسوق ${OT.mktOpen ? 'مفتوح' : 'مغلق (آخر جلسة)'}\n\nأخبار الشركة:\n${news}`,
      txt => { if ($('whyout') === out) out.innerHTML = X.md(txt); }, 'low', 1500);
    out.innerHTML = X.md(t);
  } catch (err) { out.innerHTML = `<p class="err">${esc(X.aiErr(err))}</p>`; }
  b.disabled = false;
});

/* ================= wiring into existing pages ================= */
const pPf = X.pf; X.pf = () => { pPf?.(); trackNew(); purify(); scan(); };
const pHome = X.home; X.home = () => { pHome?.(); scan(); };
const pCo = X.co; X.co = sym => { pCo?.(sym); why(sym); };
const pFund = X.fund; X.fund = () => { pFund?.(); trackNew(); scan(); if (!$('pfv').hidden) purify(); };
setInterval(() => { if (document.visibilityState === 'visible' && OT.FUND) scan(); }, 120e3);
setTimeout(() => { if (OT.FUND) { trackNew(); scan(); } }, 6e3);
Object.assign(X, {shScan: scan, why});
}
