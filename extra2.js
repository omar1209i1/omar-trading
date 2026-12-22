/* Omar Trading – news, daily brief, voice, portfolio share card, privacy mode.
   Uses helpers from app.js (window.OT) and extra.js (window.OTX). */
{
const {$, esc, f2, sign, store} = OT;
const X = OTX;
const name = () => String(store.get('uname', '') || '').trim();
const dayKey = () => new Date().toLocaleDateString('en-CA');

/* ================= user name ================= */
$('uname').value = name();
$('uname').addEventListener('input', e => { store.set('uname', e.target.value.trim().slice(0, 30)); if (!$('homev').hidden) brief($('hbrief')); });
function greet() {
  const h = new Date().getHours(), n = name();
  return `${h < 12 ? 'صباح الخير' : 'مساء الخير'}${n ? ' يا ' + esc(n) : ''} ${h < 12 ? '☀️' : '🌙'}`;
}

/* ================= privacy mode ================= */
function setPriv(on) {
  document.body.classList.toggle('priv', on);
  const l = on ? 'إظهار المبالغ' : 'إخفاء المبالغ';
  $('priv').setAttribute('aria-pressed', on); $('priv').setAttribute('aria-label', l); $('priv').title = l;
  store.set('priv', on);
}
setPriv(store.get('priv', false));
$('priv').addEventListener('click', () => setPriv(!document.body.classList.contains('priv')));

/* ================= portfolio stats ================= */
function pfStats() {
  let tv = 0, tc = 0, td = 0; const rows = [];
  for (const h of OT.port) {
    const q = OT.quotes[h.s], p = q?.c || OT.FUND?.f?.[h.s]?.close; if (!p) continue;
    const v = p * h.q; tv += v; tc += h.q * h.c; td += (q?.d || 0) * h.q;
    rows.push({s: h.s, v, ret: (p / h.c - 1) * 100, dp: q?.dp});
  }
  return {tv, tc, td, ret: tc ? (tv / tc - 1) * 100 : 0, dayp: tv - td ? td / (tv - td) * 100 : 0, rows: rows.sort((a, b) => b.v - a.v)};
}

/* ================= speech (read answers aloud) ================= */
const SS = window.speechSynthesis;
let speaking = null;
const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/\|/g, '، ').replace(/[#*`_>]+/g, ' ').replace(/^\s*[-•]\s+/gm, '').replace(/[ \t]+/g, ' ').trim();
function resetSpk(b) { if (b) b.textContent = b.dataset.l || '🔊 اسمع'; if (speaking === b) speaking = null; }
function speak(text, btn) {
  if (!SS) return;
  if (speaking === btn) { SS.cancel(); resetSpk(btn); return; }
  SS.cancel(); resetSpk(speaking);
  const voice = SS.getVoices().find(v => /^ar/i.test(v.lang));
  const chunks = []; let cur = '';
  for (const part of plain(text).split(/(?<=[.!؟?\n])\s+/)) {
    if ((cur + ' ' + part).length > 220 && cur) { chunks.push(cur); cur = part; } else cur = cur ? cur + ' ' + part : part;
  }
  if (cur) chunks.push(cur);
  if (!chunks.length) return;
  speaking = btn; btn.dataset.l = btn.dataset.l || btn.textContent; btn.textContent = '⏹ إيقاف';
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c); u.lang = voice?.lang || 'ar-SA'; if (voice) u.voice = voice; u.rate = 1;
    if (i === chunks.length - 1) { u.onend = () => resetSpk(btn); u.onerror = () => resetSpk(btn); }
    SS.speak(u);
  });
}
function spkBtn(text, label = '🔊 اسمع') {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost spk'; b.textContent = label; b.dataset.l = label;
  b.addEventListener('click', () => speak(text, b)); return b;
}
SS?.getVoices(); // warm up the voice list
if (!SS) $('aispeak').parentElement.hidden = true;
$('aispeak').checked = store.get('aispeak', false);
$('aispeak').addEventListener('change', e => store.set('aispeak', e.target.checked));
X.onAnswer = (box, text) => {
  if (!SS || !text) return;
  const b = spkBtn(text); box.append(b);
  if ($('aispeak').checked) speak(text, b);
};

/* ================= voice input ================= */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  $('aimic').hidden = false;
  let rec = null;
  $('aimic').addEventListener('click', () => {
    if (rec) { rec.stop(); return; }
    SS?.cancel();
    rec = new SR(); rec.lang = 'ar-SA'; rec.interimResults = true; rec.continuous = false;
    const base = $('aiq').value.trim(); let said = '', err = '';
    rec.onresult = e => { said = [...e.results].map(r => r[0].transcript).join(''); $('aiq').value = (base ? base + ' ' : '') + said; };
    rec.onerror = e => { err = e.error; };
    rec.onend = () => {
      rec = null; $('aimic').classList.remove('rec');
      $('aimic').textContent = err === 'not-allowed' || err === 'service-not-allowed' ? '🎤 اسمح للمتصفح بالمايك' : '🎤 تكلّم';
      if (said.trim()) $('aiform').requestSubmit();
    };
    try { rec.start(); $('aimic').textContent = '⏹ أسمعك… اضغط إذا خلصت'; $('aimic').classList.add('rec'); } catch { rec = null; }
  });
}

/* ================= news ================= */
let nwMode = 'mine', nwItems = [], nwRun = 0;
const tr = store.get('tr', {});
const ago = t => {
  const m = (Date.now() / 1000 - t) / 60;
  if (m < 60) return `قبل ${Math.max(1, Math.round(m))} دقيقة`;
  const h = m / 60; if (h < 24) return `قبل ${Math.round(h)} ساعة`;
  const d = Math.round(h / 24); return d === 1 ? 'أمس' : `قبل ${d} أيام`;
};
const slim = (l, n) => (l || []).filter(x => x.headline).sort((a, b) => b.datetime - a.datetime).slice(0, n)
  .map(x => ({id: x.id, t: x.datetime, h: x.headline, s: (x.summary || '').slice(0, 400), src: x.source, u: x.url, img: x.image}));
/* Finnhub's "general" feed mixes in world and political news: keep only what touches markets, companies or the economy */
const MKT_RE = new RegExp('\\b(' + [
  'stocks?', 'shares?', 'equit(y|ies)', 'markets?', 'wall street', 's&p', 'nasdaq', 'dow', 'russell', 'index(es)?', 'futures', 'trading', 'traders?', 'investors?', 'investing', 'investment',
  'earnings', 'revenue', 'profits?', 'sales', 'guidance', 'forecasts?', 'outlook', 'quarter(ly)?', 'results', 'dividends?', 'buybacks?', 'valuation', 'ipo', 'listing',
  'merger', 'acquisitions?', 'acquires?', 'acquired', 'buyout', 'takeover', 'stake',
  'analysts?', 'upgrades?', 'downgrades?', 'price target', 'selloff', 'sell-off', 'slump', 'surges?', 'tumbles?', 'plunges?', 'soars?', 'jumps?', 'slides?',
  'fed', 'federal reserve', 'powell', 'central bank', 'interest rates?', 'rate (cut|hike)s?', 'inflation', 'cpi', 'pce', 'payrolls', 'jobs report', 'jobless', 'unemployment', 'gdp', 'recession', 'econom(y|ic|ists?)',
  'treasur(y|ies)', 'yields?', 'bonds?', 'dollar', 'currenc(y|ies)', 'oil', 'crude', 'opec', 'brent', 'natural gas', 'gold', 'bitcoin', 'crypto',
  'tariffs?', 'trade (war|deal|talks)', 'export controls?', 'sanctions', 'chips?', 'semiconductors?', 'ai', 'antitrust', 'sec', 'ftc', 'bankruptcy', 'layoffs?', 'ceo', 'billion', 'banks?', 'lenders?', 'retailers?', 'automakers?', 'airlines?', 'drugmakers?',
  'apple', 'microsoft', 'nvidia', 'amazon', 'alphabet', 'google', 'meta', 'tesla', 'broadcom', 'netflix', 'intel', 'amd', 'openai', 'boeing', 'walmart', 'jpmorgan', 'berkshire'
].join('|') + ')\\b', 'i');
/* war, crime and politics headlines are dropped unless they clearly move markets */
const NOISE_RE = /\b(killed|kills|dead|deaths?|attacks?|strikes?|drones?|missiles?|militants?|troops|army|military|protests?|protesters|rally|elections?|vote|parliament|prime minister|police|arrested|court|shooting|explosion|earthquake|storm)\b/i;
const STRONG_RE = /\b(stocks?|shares|markets?|wall street|oil|crude|earnings|fed|investors?|economy|tariffs?|prices)\b/i;
const marketish = x => MKT_RE.test(x.headline + ' ' + (x.summary || '').slice(0, 300)) && (!NOISE_RE.test(x.headline) || STRONG_RE.test(x.headline));
async function loadNews(mode, force = new Set()) {
  if (mode === 'mkt') return OT.cached('nw_mkt', async () => {
    const [g, m] = await Promise.all([OT.fh('/news', {category: 'general'}), OT.fh('/news', {category: 'merger'}).catch(() => [])]);
    const seen = new Set();
    return slim([...(g || []).filter(marketish), ...(m || [])].filter(x => x.headline && !seen.has(x.headline) && seen.add(x.headline)), 30);
  }, force.has('mkt') ? 1 : 180e3);
  const syms = [...X.mine()].slice(0, 12), t0 = X.today(), all = [];
  const ymd = d => new Date(d * X.DAY).toISOString().slice(0, 10);
  for (const s of syms) {
    try {
      const l = await OT.cached('nw_' + s, async () => slim(await OT.fh('/company-news', {symbol: s, from: ymd(t0 - 4), to: ymd(t0 + 1)}), 6), force.has(s) ? 1 : 600e3);
      all.push(...l.map(x => ({...x, sym: s})));
    } catch (e) { if (e.code === 429) break; }
  }
  const seen = new Set();
  return all.filter(x => !seen.has(x.h) && seen.add(x.h)).sort((a, b) => b.t - a.t).slice(0, 40);
}
/* live updates: remember what was already shown, and mark anything that arrives later as new */
const known = {}, fresh = new Map(), openTr = new Set();
function markNew(key, list) {
  const k = known[key] ||= new Set(), first = !k.size;
  for (const x of list) { if (!k.has(x.id)) { k.add(x.id); if (!first) fresh.set(x.id, Date.now()); } }
  return list;
}
const isNew = x => fresh.has(x.id) && Date.now() - fresh.get(x.id) < 20 * 60e3;
const newB = x => isNew(x) ? '<span class="newb">جديد</span>' : '';
/* Arabic headlines: translated in small batches with the analyst key, cached on the device */
const th = store.get('th', {}), ts = store.get('ts', {}), thBusy = new Set(), thTried = new Set();
const thOn = () => !!X.clKey() && store.get('tha', true);
const AD = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const head = x => thOn() && th[x.id]
  ? `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">${esc(th[x.id])}</a><small class="en" dir="ltr">${esc(x.h)}</small>`
  : `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(x.h)}</a>`;
/* what happened: an Arabic summary when the analyst key is on, else the source's own summary */
const what = x => {
  if (thOn() && ts[x.id]) return `<p class="nws"><b>وش صار:</b> ${esc(ts[x.id])}</p>`;
  const t = (x.s || '').trim(); if (!t || t.toLowerCase().startsWith(x.h.toLowerCase().slice(0, 40))) return '';
  return `<p class="nws" dir="ltr">${esc(t.length > 280 ? t.slice(0, 277).replace(/\s+\S*$/, '') + '…' : t)}</p>`;
};
X.newsWhat = what;
async function trHeads(list, redraw) {
  if (!thOn()) return;
  const need = list.filter(x => x.id && (!th[x.id] || x.s && !ts[x.id]) && !thBusy.has(x.id) && !thTried.has(x.id)).slice(0, 15);
  if (!need.length) return;
  need.forEach(x => { thBusy.add(x.id); thTried.add(x.id); });
  try {
    const out = await X.once('لكل خبر مالي من الأخبار التالية: ترجم العنوان إلى عربية واضحة ومختصرة، ثم اكتب "وش صار" في جملة أو جملتين بالعربية البسيطة من الملخص المرفق: ماذا حدث بالضبط، ومن، وكم (الأرقام المهمة)، ولماذا يهم السوق أو السهم. لا تضف أي معلومة غير موجودة في العنوان أو الملخص، ولا تعطِ توصية شراء أو بيع. إذا لم يوجد ملخص اكتب "-" مكان وش صار. اكتب أسماء الشركات بالعربي إذا كان لها اسم عربي معروف، وأبقِ الرموز والأرقام كما هي. اكتب سطراً واحداً لكل خبر بالصيغة "الرقم: العنوان المترجم ||| وش صار" وبنفس الترتيب، ولا تكتب أي شيء آخر.',
      need.map((x, i) => `${i + 1}: ${x.h}\n   الملخص: ${(x.s || '-').slice(0, 400)}`).join('\n'), null, 'low', 5000);
    let got = 0;
    for (const m of AD(out).replace(/\*\*/g, '').matchAll(/^\s*(\d+)\s*[:：.\-–)]\s*(.+)$/gm)) { const x = need[+m[1] - 1]; const [h, w] = m[2].split('|||').map(z => z.trim()); if (x && h) { th[x.id] = h; if (w && w !== '-' && w.length > 8) ts[x.id] = w; got++; } }
    if (!got) return;
    const ks = Object.keys(th); for (const k of ks.slice(0, Math.max(0, ks.length - 400))) delete th[k];
    for (const k of Object.keys(ts)) if (!th[k]) delete ts[k];
    store.set('th', th); store.set('ts', ts); redraw();
  } catch {} finally { need.forEach(x => thBusy.delete(x.id)); }
}
function drawNews() {
  const has = !!X.clKey();
  $('nwsum').hidden = !has || !nwItems.length; $('thaw').hidden = !has;
  $('nwnote').textContent = has ? '' : 'الترجمة والتلخيص بالعربي تحتاج مفتاح المحلل الذكي.';
  $('nwl').innerHTML = nwItems.map((x, i) => `<li>
    ${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
    <div>
      ${newB(x)}${head(x)}${what(x)}
      <p class="nwm">${x.sym ? `<button class="chip" data-s="${esc(x.sym)}">${esc(OT.arName(x.sym, x.sym))}</button>` : ''}<span dir="ltr">${esc(x.src)}</span><span>${ago(x.t)}</span>${has ? `<button class="ghost sm" data-tr="${i}">${th[x.id] && thOn() ? 'التفاصيل بالعربي' : 'ترجم'}</button>` : ''}</p>
      <div class="trn" id="tr${i}" hidden></div>
    </div></li>`).join('') || `<li class="sub">${nwMode === 'mine' ? 'ما فيه أخبار جديدة لأسهمك آخر 4 أيام. أضف أسهم لمحفظتك أو قائمة المتابعة، أو جرّب "أخبار السوق".' : 'ما وصلت أخبار.'}</li>`;
  nwItems.forEach((x, i) => { if (openTr.has(x.id) && tr[x.id]) { $('tr' + i).hidden = false; $('tr' + i).innerHTML = X.md(tr[x.id]); $('nwl').querySelector(`[data-tr="${i}"]`).textContent = 'إخفاء الترجمة'; } });
  trHeads(nwItems, () => { if (!$('nwv').hidden && nwMode !== 'whale') drawNews(); });
}
async function showNews() {
  const my = ++nwRun;
  $('nwsum').hidden = nwMode === 'whale' || !X.clKey(); $('nwnote').textContent = '';
  if (nwMode === 'whale') { $('nwai').innerHTML = ''; return X.whaleFeed?.($('nwl'), () => my === nwRun); }
  $('nwl').innerHTML = OT.SK.news(6); $('nwai').innerHTML = '';
  try { const l = await loadNews(nwMode); if (my !== nwRun) return; nwItems = markNew(nwMode, l); drawNews(); liveLabel(); }
  catch (e) { if (my === nwRun) $('nwl').innerHTML = `<li class="sub">${e.code === 429 ? 'طلبات كثيرة، انتظر دقيقة.' : 'تعذر تحميل الأخبار.'}</li>`; }
}
X.seg('nwmode', 'n', v => { nwMode = v; showNews(); });
$('tha').checked = store.get('tha', true);
$('tha').addEventListener('change', e => { store.set('tha', e.target.checked); drawNews(); });

let lastLive = 0, rr = 0;
function liveLabel() {
  $('nwlive').hidden = nwMode === 'whale' || !lastLive && !nwItems.length;
  const hm = lastLive ? new Date(lastLive).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}) : '';
  $('nwlive').textContent = 'مباشر · تتحدث تلقائياً' + (hm ? ' · آخر تحديث ' + hm : '');
  $('hupd').textContent = hm ? 'آخر تحديث ' + hm : '';
}
let homeRun = 0;
async function homeNews(el) {
  const my = ++homeRun;
  const draw = (l, mark) => {
    const seen = new Set(); l = l.filter(x => !seen.has(x.h) && seen.add(x.h)).sort((a, b) => b.t - a.t).slice(0, 10);
    if (mark) markNew('home', l);
    el.innerHTML = l.map(x => `<li><div>${newB(x)}${head(x)}${what(x)}
    <p class="nwm">${x.sym ? `<button class="chip" data-s="${esc(x.sym)}">${esc(OT.arName(x.sym, x.sym))}</button>` : '<span class="chip">السوق</span>'}<span dir="ltr">${esc(x.src)}</span><span>${ago(x.t)}</span></p></div></li>`).join('') || '<li class="sub">ما وصلت أخبار. تأكد من الاتصال وحاول بعد شوي.</li>';
    return l;
  };
  let mk = [], mn = [];
  try { mk = await loadNews('mkt'); } catch {}
  if (my !== homeRun) return;
  if (mk.length && !known.home) draw(mk, false);
  try { mn = await loadNews('mine'); } catch {}
  if (my !== homeRun) return;
  /* always show the user's own stocks: their 5 newest items plus the 5 newest market items */
  const pick = [], order = [...X.mine()];   // holdings come first in mine()
  for (const sym of order) { const x = mn.find(y => y.sym === sym); if (x) pick.push(x); if (pick.length >= 5) break; }
  const l = draw([...pick, ...mk.slice(0, 10 - pick.length)], true);
  trHeads(l, () => { if (!$('homev').hidden) draw(l, false); });
}
X.homeNews = homeNews;
/* every minute while the news or home page is open: refresh market news and 3 of the user's stocks in turn */
async function liveTick() {
  if (document.visibilityState !== 'visible' || !$('setup').hidden) return;
  const onNews = !$('nwv').hidden && nwMode !== 'whale', onHome = !$('homev').hidden;
  if (!onNews && !onHome) return;
  const force = new Set();
  if (onHome || nwMode === 'mkt') force.add('mkt');
  if (onHome || nwMode === 'mine') { const syms = [...X.mine()].slice(0, 12); for (let i = 0; i < Math.min(3, syms.length); i++) force.add(syms[(rr + i) % syms.length]); rr += 3; }
  try {
    if (onNews) { const l = await loadNews(nwMode, force); if (!$('nwv').hidden && nwMode !== 'whale') { nwItems = markNew(nwMode, l); drawNews(); } }
    if (onHome) { if (!onNews) { await loadNews('mkt', force); await loadNews('mine', force); } homeNews($('hnews')); }
    lastLive = Date.now(); liveLabel();
  } catch {}
}
setInterval(liveTick, 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') liveTick(); });
/* every 10 minutes, from any page: refresh market news and all of the user's stocks, and count what's new on the news tab */
let lastFull = 0, fullBusy = false;
const unseen = new Set();
function tabBadge() { $('v-nw').innerHTML = 'الأخبار' + (unseen.size ? ` <span class="tabn">${unseen.size > 9 ? '9+' : unseen.size}</span>` : ''); }
function setRf(busy) { for (const id of ['hrf', 'nwrf']) { $(id).disabled = busy; $(id).textContent = busy ? 'جارٍ التحديث…' : '↻ تحديث الآن'; } }
async function fullRefresh(force = true) {
  if (fullBusy || !$('setup').hidden) return;
  fullBusy = true; lastFull = Date.now(); setRf(true);
  try {
    const f = new Set(force ? ['mkt', ...[...X.mine()].slice(0, 12)] : []);
    const mk = await loadNews('mkt', f).catch(() => []), mn = await loadNews('mine', f).catch(() => []);
    const k = known.all ||= new Set(), first = !k.size;
    for (const x of [...mn, ...mk]) if (!k.has(x.id)) { k.add(x.id); if (!first) { fresh.set(x.id, Date.now()); if ($('nwv').hidden) unseen.add(x.id); } }
    tabBadge();
    if (!$('nwv').hidden && nwMode !== 'whale') { nwItems = markNew(nwMode, nwMode === 'mkt' ? mk : mn); drawNews(); }
    if (!$('homev').hidden) await homeNews($('hnews'));
    lastLive = Date.now(); liveLabel();
  } finally { fullBusy = false; setRf(false); }
}
setTimeout(() => fullRefresh(false), 20e3);   // learn what's already there, without counting it as new
setInterval(() => { if (document.visibilityState === 'visible') fullRefresh(); }, 600e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && lastFull && Date.now() - lastFull > 600e3) fullRefresh(); });
$('hrf').addEventListener('click', () => fullRefresh());
$('nwrf').addEventListener('click', () => fullRefresh());
$('nwl').addEventListener('click', async e => {
  const c = e.target.closest('[data-s]'); if (c) { location.hash = c.dataset.s; return; }
  const b = e.target.closest('[data-tr]'); if (!b) return;
  const i = +b.dataset.tr, x = nwItems[i], box = $('tr' + i);
  if (!box.hidden) { box.hidden = true; b.textContent = th[x.id] && thOn() ? 'التفاصيل بالعربي' : 'ترجم'; openTr.delete(x.id); return; }
  box.hidden = false; b.textContent = 'إخفاء الترجمة'; openTr.add(x.id);
  if (tr[x.id]) { box.innerHTML = X.md(tr[x.id]); return; }
  box.innerHTML = '<p class="think">جارٍ الترجمة…</p>';
  try {
    const t = await X.once('ترجم الخبر المالي التالي إلى العربية الواضحة: اكتب العنوان مترجماً بالخط العريض، ثم جملة أو جملتين تلخصان الخبر، ثم سطراً يبدأ بـ "التأثير المحتمل:" إذا كان للخبر أثر واضح على السهم. لا تضف معلومات غير موجودة في الخبر.',
      `العنوان: ${x.h}\nالملخص: ${x.s || '—'}\nالمصدر: ${x.src}${x.sym ? '\nالسهم: ' + x.sym : ''}`, t => { box.innerHTML = X.md(t); }, 'low', 1500);
    tr[x.id] = t; const ks = Object.keys(tr); for (const k of ks.slice(0, Math.max(0, ks.length - 80))) delete tr[k]; store.set('tr', tr);
  } catch (er) { box.innerHTML = `<p class="err">${X.aiErr(er)}</p>`; }
});
$('nwsum').addEventListener('click', async () => {
  const b = $('nwsum'); if (b.disabled || !nwItems.length) return;
  b.disabled = true; $('nwai').className = 'msg ai'; $('nwai').innerHTML = '<p class="think">جارٍ قراءة الأخبار وتلخيصها…</p>';
  const list = nwItems.slice(0, 20).map((x, i) => `${i + 1}. [${x.sym || 'السوق'}] ${x.h} — ${x.s.slice(0, 250)}`).join('\n');
  try {
    const t = await X.once('أنت محرر أخبار مالية في تطبيق Omar Trading. لخّص الأخبار التالية بالعربية البسيطة في نقاط قصيرة، مجمعة حسب الشركة أو الموضوع، وابدأ بأهم خبر. اختم بسطر "يستاهل متابعة:" لأهم خبر قد يؤثر على الأسهم. لا تعطِ أوامر شراء أو بيع، ولا تضف معلومات غير موجودة في الأخبار.',
      `أسهم المستخدم: ${[...X.mine()].join(', ') || 'لا يوجد'}\n\nالأخبار:\n${list}`, t => { $('nwai').innerHTML = X.md(t); }, 'low', 3000);
    $('nwai').append(spkBtn(t));
  } catch (er) { $('nwai').innerHTML = `<p class="err">${X.aiErr(er)}</p>`; }
  b.disabled = false;
});

/* ================= daily brief ================= */
async function briefInfo() {
  const mine = [...X.mine()], t0 = X.today();
  /* best / worst today: your holdings only; the watchlist is used (and named so) only when the portfolio has fewer than 2 stocks */
  const held = [...new Set(OT.port.map(h => h.s))], mvOwn = held.length > 1;
  /* holdings that aren't on the watchlist may have no price yet on the home page: fetch them first */
  for (const t of held.filter(t => !OT.quotes[t]?.c && !FUNDS[t]).slice(0, 10)) {
    if (OT.room() < 12) break;
    try { const q = await OT.fh('/quote', {symbol: t}); if (q?.c) { q._t = Date.now(); OT.quotes[t] = q; } } catch (e) { if (e.code === 429) break; }
  }
  const dayDp = t => { const q = OT.quotes[t]; if (q?.c && q.dp != null) return q.dp; const f = OT.FUND?.f?.[t]; return f?.close && f.prev ? (f.close / f.prev - 1) * 100 : null; };
  const mv = (mvOwn ? held : OT.watch || []).map(s => ({s, dp: dayDp(s)})).filter(x => x.dp != null).sort((a, b) => b.dp - a.dp);
  let earn = [];
  try { earn = (await X.earnList()).filter(x => mine.includes(x.s) && x.d >= t0 && x.d - t0 <= 7).sort((a, b) => a.d - b.d); } catch {}
  const divs = OT.port.map(h => ({s: h.s, q: h.q, d: X.divInfo(h.s)})).filter(x => x.d && x.d.next - t0 <= 7);
  const st = pfStats();
  return {st, mv, mvOwn, earn, divs};
}
async function brief(el) {
  const {st, mv, mvOwn, earn, divs} = await briefInfo(), cls = v => v >= 0 ? 'up' : 'dn', nm = s => esc(OT.arName(s, s));
  const L = [X.occ?.(), X.zakatLine?.()].filter(Boolean).map(t => `<li>${t}</li>`);
  L.push(`<li>🏛️ ${OT.mktOpen ? 'السوق الأمريكي مفتوح الآن.' : esc(OT.closedNote())}</li>`);
  if (st.rows.length) L.push(`<li>💼 قيمة محفظتك <b class="n money">${OT.money(st.tv)}</b>، تغير اليوم <b class="n ${cls(st.td)}">${sign(st.dayp)}</b> بقيمة <span class="n money">${OT.money(st.td, true)}</span>، والعائد الكلي <b class="n ${cls(st.ret)}">${sign(st.ret)}</b>.</li>`);
  else L.push('<li>💼 محفظتك فاضية. أضف أسهمك من تبويب "محفظتي" عشان يصير الملخص عنك.</li>');
  if (mv.length > 1) {
    const hi = mv[0], lo = mv[mv.length - 1], w = mvOwn ? 'من أسهمك' : 'في قائمة متابعتك';
    const [l1, l2] = lo.dp >= 0 ? ['الأكثر ارتفاعاً', 'الأقل ارتفاعاً'] : hi.dp < 0 ? ['الأقل نزولاً', 'الأكثر نزولاً'] : ['الأفضل', 'الأضعف'];
    L.push(`<li>🚀 اليوم ${w}: ${l1} ${nm(hi.s)} <b class="n ${cls(hi.dp)}">${sign(hi.dp)}</b>، و${l2} ${nm(lo.s)} <b class="n ${cls(lo.dp)}">${sign(lo.dp)}</b>${lo.dp >= 0 ? '، وكلها طالعة اليوم' : hi.dp < 0 ? '، وكلها نازلة اليوم' : ''}.</li>`);
  }
  if (st.rows.length > 1) {   // since purchase: the stock that made the most and the one that lost (or made the least)
    const r = st.rows.slice().sort((a, b) => b.ret - a.ret), hi = r[0], lo = r[r.length - 1], losers = r.filter(x => x.ret < 0);
    L.push(`<li>📊 من سعر شرائك: الأكثر ربحاً ${nm(hi.s)} <b class="n ${cls(hi.ret)}">${sign(hi.ret)}</b>، و${lo.ret < 0 ? 'الأكثر خسارة' : 'الأقل ربحاً'} ${nm(lo.s)} <b class="n ${cls(lo.ret)}">${sign(lo.ret)}</b>${losers.length > 1 ? ` (عندك <b class="n">${losers.length}</b> أسهم خسرانة)` : ''}.</li>`);
  }
  if (earn.length) L.push(`<li>📢 إعلانات أرباح خلال أسبوع: ${earn.map(x => `${nm(x.s)} (${esc(X.dstr(x.d))})`).join('، ')}.</li>`);
  if (divs.length) L.push(`<li>💵 توزيعات متوقعة خلال أسبوع: ${divs.map(x => `${nm(x.s)} <span class="n money">${OT.money(x.d.amt * x.q)}</span> (${esc(X.dstr(x.d.next))})`).join('، ')}.</li>`);
  el.innerHTML = `<h3>${greet()}</h3><p class="sub">${esc(new Date().toLocaleDateString('ar-u-nu-latn', {weekday: 'long', day: 'numeric', month: 'long'}))}${name() ? '' : ' · <button class="lnk" data-nm>اكتب اسمك عشان أرحّب فيك</button>'}</p>
    <ul class="bl">${L.join('')}</ul>
    ${X.clKey() ? '<button class="ghost" data-ai>✨ اكتب لي ملخص اليوم بالذكاء</button><div class="bai"></div>' : ''}`;
  el._info = {st, mv, mvOwn, earn, divs};
}
document.addEventListener('click', async e => {
  if (e.target.closest('[data-nm]')) { $('bdlg').open && $('bdlg').close(); $('dlg').showModal(); $('uname').focus(); return; }
  const b = e.target.closest('[data-ai]'); if (!b) return;
  const el = b.parentElement, out = el.querySelector('.bai'), {st, mv, mvOwn, earn, divs} = el._info || {};
  b.disabled = true; out.className = 'bai msg ai'; out.innerHTML = '<p class="think">أجهّز لك ملخص اليوم…</p>';
  let heads = [];
  try { heads = (await loadNews('mine')).slice(0, 12).map(x => `[${x.sym}] ${x.h}`); } catch {}
  const data = [
    `الاسم: ${name() || 'غير معروف'}`, `الوقت: ${new Date().toLocaleString('en-GB')}`,
    OT.mktOpen ? 'السوق مفتوح' : OT.closedNote(),
    st?.rows.length ? `المحفظة: العائد الكلي ${sign(st.ret)}، تغير اليوم ${sign(st.dayp)}. المراكز (السهم، الوزن، العائد): ${st.rows.map(r => `${r.s} ${(r.v / st.tv * 100).toFixed(0)}% ${sign(r.ret)}`).join('؛ ')}` : 'المحفظة فاضية',
    mv?.length ? (mvOwn ? 'تغير أسهم محفظته اليوم: ' : 'تغير أسهم قائمة متابعته (ليست في محفظته) اليوم: ') + mv.map(x => `${x.s} ${sign(x.dp)}`).join('، ') : '',
    earn?.length ? 'إعلانات أرباح قريبة: ' + earn.map(x => `${x.s} ${X.dstr(x.d)}`).join('، ') : '',
    divs?.length ? 'توزيعات قريبة: ' + divs.map(x => `${x.s} ${X.dstr(x.d.next)}`).join('، ') : '',
    heads.length ? 'آخر العناوين:\n' + heads.join('\n') : '',
  ].filter(Boolean).join('\n');
  try {
    const t = await X.once('أنت مساعد المستخدم في تطبيق Omar Trading. اكتب له ملخصاً يومياً قصيراً بالعربية البسيطة (من 5 إلى 8 نقاط): رحّب به باسمه إن وُجد، ثم وضع السوق، ثم محفظته وأبرز تحركات أسهمه، ثم أهم الأخبار التي تخص أسهمه، ثم ما ينتظره هذا الأسبوع. لا تذكر قيمة المحفظة بالدولار، واكتفِ بالنسب. لا تعطِ أوامر شراء أو بيع، ولا تخترع أرقاماً.',
      data, t => { out.innerHTML = X.md(t); }, 'low', 2500);
    out.append(spkBtn(t, '🔊 اسمع الملخص'));
  } catch (er) { out.innerHTML = `<p class="err">${X.aiErr(er)}</p>`; }
  b.disabled = false;
});
X.nw = () => { unseen.clear(); tabBadge(); showNews(); };
X.brief = brief;
X.pfStats = pfStats;

/* show the brief once a day when the app opens */
$('bdoff').checked = store.get('brief_off', false);
$('bdoff').addEventListener('change', e => store.set('brief_off', e.target.checked));
$('bdclose').addEventListener('click', () => $('bdlg').close());
$('bdnews').addEventListener('click', () => { $('bdlg').close(); location.hash = 'news'; });
setTimeout(async () => {
  if (store.get('brief_off', false) || store.get('brief_day', '') === dayKey() || !$('setup').hidden || !$('homev').hidden) return;
  await brief($('bdbody'));
  if (document.querySelector('dialog[open]')) return;
  store.set('brief_day', dayKey()); $('bdlg').showModal();
}, 6000);

/* ================= portfolio share card ================= */
async function card() {
  const st = pfStats(); if (!st.rows.length) return null;
  try { await Promise.all([document.fonts.load('700 60px "IBM Plex Sans Arabic"'), document.fonts.load('400 30px "IBM Plex Sans Arabic"')]); } catch {}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), F = (w, s) => `${w} ${s}px "IBM Plex Sans Arabic", "Hanken Grotesk", sans-serif`;
  const T = (txt, x, y, font, color, align = 'right', dir = 'rtl') => { g.font = font; g.fillStyle = color; g.textAlign = align; g.direction = dir; g.fillText(txt, x, y); };
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a2540'); bg.addColorStop(1, '#0f2f50'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const up = '#5fe3a1', dn = '#ff5c8a', mute = '#9fb6cc', col = v => v >= 0 ? up : dn;
  T('Omar Trading', 80, 110, F(700, 44), '#8fd3ff', 'left', 'ltr');
  T(new Date().toLocaleDateString('ar-u-nu-latn', {day: 'numeric', month: 'long', year: 'numeric'}), W - 80, 110, F(400, 32), mute);
  T('أداء محفظتي', W - 80, 230, F(700, 66), '#fff');
  T(sign(st.ret), W - 80, 410, F(700, 150), col(st.ret), 'right', 'ltr');
  T('العائد الكلي', W - 80, 465, F(400, 34), mute);
  T(sign(st.dayp), 80, 410, F(700, 84), col(st.dayp), 'left', 'ltr');
  T('تغير اليوم', 80, 465, F(400, 34), mute, 'left');
  // sector donut
  const bySec = {}; for (const r of st.rows) { const s = CO[r.s]?.sec || 'أخرى'; bySec[s] = (bySec[s] || 0) + r.v; }
  const secs = Object.entries(bySec).sort((a, b) => b[1] - a[1]);
  let a0 = -Math.PI / 2; g.lineWidth = 64;
  secs.forEach(([, v], i) => { const a1 = a0 + v / st.tv * 2 * Math.PI; g.strokeStyle = OT.PAL[i % OT.PAL.length]; g.beginPath(); g.arc(270, 730, 160, a0, a1 - (secs.length > 1 ? .02 : 0)); g.stroke(); a0 = a1; });
  T(String(secs.length), 270, 740, F(700, 56), '#fff', 'center', 'ltr'); T('قطاع', 270, 785, F(400, 28), mute, 'center');
  T('التوزيع على القطاعات', W - 80, 580, F(700, 34), '#fff');
  secs.slice(0, 6).forEach(([s, v], i) => {
    const y = 640 + i * 56; g.fillStyle = OT.PAL[i % OT.PAL.length]; g.fillRect(W - 104, y - 22, 24, 24);
    T(s, W - 120, y, F(400, 30), '#fff'); T((v / st.tv * 100).toFixed(0) + '%', 520, y, F(700, 30), mute, 'left', 'ltr');
  });
  // top holdings
  T('أكبر المراكز', W - 80, 1000, F(700, 34), '#fff');
  T('الوزن', 560, 1000, F(400, 26), mute, 'center'); T('العائد', 80, 1000, F(400, 26), mute, 'left');
  st.rows.slice(0, 4).forEach((r, i) => {
    const y = 1060 + i * 56;
    T(OT.arName(r.s, r.s), W - 80, y, F(400, 32), '#fff');
    T((r.v / st.tv * 100).toFixed(0) + '%', 560, y, F(700, 32), '#fff', 'center', 'ltr');
    T(sign(r.ret), 80, y, F(700, 32), col(r.ret), 'left', 'ltr');
  });
  g.fillStyle = '#1d4469'; g.fillRect(80, H - 110, W - 160, 2);
  T('النسب فقط، بدون مبالغ · للاطلاع وليست توصية', W / 2, H - 55, F(400, 28), mute, 'center');
  return c;
}
$('shareb').addEventListener('click', async () => {
  const c = await card();
  if (!c) { alert('أضف أسهم لمحفظتك أولاً.'); return; }
  const url = c.toDataURL('image/png'); $('shimg').src = url; $('shdl').href = url;
  c.toBlob(b => {
    const f = new File([b], 'omar-trading.png', {type: 'image/png'});
    const ok = !!navigator.canShare?.({files: [f]}); $('shshare').hidden = !ok;
    $('shshare').onclick = () => navigator.share({files: [f], title: 'أداء محفظتي'}).catch(() => {});
  });
  $('shdlg').showModal();
});
$('shclose').addEventListener('click', () => $('shdlg').close());
}
