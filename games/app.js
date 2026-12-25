{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const KEY = "majlis-omar-v1", GKEY = KEY + "-game";
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || "{}") }; } catch { return d; } };
let storageOk = true;
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { storageOk = false; } };

/* P: الدائم (سجل الأسئلة المحروقة والأسئلة المضافة). S: الجلسة واللعبة الحالية. */
const P = load(KEY, { epoch: 0, seen: [], extra: [], names: ["", ""], secs: 60, box: true, fr: 0, players: ["", "", "", ""] });
// النسخة الأولى كانت تعبي أسماء جاهزة، نفضيها إذا ما غيرها المستخدم
P.names = P.names.map((n, i) => n === ["فريق النشامى", "فريق الذيابة"][i] ? "" : n);
const nm = i => P.names[i] || ["الفريق الأول", "الفريق الثاني"][i];
let seen = new Set(P.seen);
let S = load(GKEY, { view: "home", game: null, pick: [], need: 1 });
if (S.game && !["cats", "hex", "out", "feud"].includes(S.game.type)) S.game = null; // ألعاب انشالت
let hist = [], sampler = null, busy = false, resetArm = false, draft = { t: "c:" + E.CAT_NAMES[0], v: "200", q: "", a: "" };
const bank = () => E.BANK.concat(P.extra.map(E.make));
const byId = id => bank().find(q => q.id === id);
const count = w => E.left(bank(), seen, w).length;
const saveP = () => { P.seen = [...seen]; store(KEY, P); syncSoon(); };
const saveS = () => store(GKEY, S);
const T = ["a", "b"];

/* السؤال ينحرق لحظة عرضه، قبل ما يجاوب أحد. */
function take(w) {
  // جهاز فيه تبويبين مفتوحين: نقرأ السجل المحفوظ قبل السحب
  const d = load(KEY, P); if (d.epoch === P.epoch) d.seen.forEach(i => seen.add(i));
  const q = E.draw(bank(), seen, w);
  if (q) { seen.add(q.id); saveP(); }
  return q;
}

let tt; const toast = m => { const t = $("#toast"); t.textContent = m; t.className = "on"; clearTimeout(tt); tt = setTimeout(() => t.className = "", 4200); };
let ac; const beep = (...fs) => { try { ac ||= new AudioContext(); fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .14; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3); }); } catch {} };

/* ---------- رسومات ---------- */
const hexPath = (x, y, r) => "M" + [0, 1, 2, 3, 4, 5].map(k => (x + r * Math.sin(k * Math.PI / 3)).toFixed(1) + " " + (y - r * Math.cos(k * Math.PI / 3)).toFixed(1)).join("L") + "z";
const cushion = (x, c) => `<g transform="translate(${x} 214)"><rect width="150" height="96" rx="16" fill="${c}"/><path d="M0 26h150v44H0z" fill="#290c27"/><path d="${[0, 1, 2, 3, 4].map(i => `M${i * 30} 66l15-36 15 36z`).join("")}" fill="#fff7ea"/><path d="${[0, 1, 2, 3, 4].map(i => `M${i * 30 + 8} 66l7-17 7 17z`).join("")}" fill="${c}"/><path d="M0 80h150v2a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14z" fill="#0003"/></g>`;
const cup = x => `<path d="M${x} 330h34l-6 30h-22z" fill="#fff7ea"/><path d="M${x + 22} 330h12l-6 30h-10z" fill="#e3c9de"/><path d="M${x + 1} 337h32l-1 6H${x + 2}z" fill="#ff5c8a"/>`;
const SCENE = `<svg class="scene" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<path fill="#54204f" d="M0 0h1200v400H0z"/><path fill="#6b2b64" d="M0 0h1200v28L1100 74 1000 28 900 74 800 28 700 74 600 28 500 74 400 28 300 74 200 28 100 74 0 28z"/>
${[[330, 118, "س", "#ff8a1f"], [430, 90, "ج", "#fff7ea"], [770, 90, "ح", "#fff7ea"], [870, 118, "ف", "#1fbfb0"]].map(([x, y, t, c]) => `<path d="M${x} 28V${y - 38}" stroke="#290c27" stroke-width="3"/><path d="${hexPath(x, y, 40)}" fill="${c}"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-family="Lalezar" font-size="42" fill="#2b0d29">${t}</text>`).join("")}
<path d="M600 0V46" stroke="#290c27" stroke-width="4"/><path d="${hexPath(600, 122, 78)}" fill="#fff7ea"/><text x="596" y="146" text-anchor="middle" font-family="Lalezar" font-size="94" fill="#3b1438">ع</text><circle cx="641" cy="161" r="13" fill="#ff5c8a"/>
<path fill="#3b1438" d="M0 236h1200v90H0z"/>${[-10, 160, 330, 720, 890, 1060].map((x, i) => cushion(x, ["#ff8a1f", "#1fbfb0", "#ff5c8a", "#ff5c8a", "#ff8a1f", "#1fbfb0"][i])).join("")}
<path fill="#290c27" d="M0 306h1200v94H0z"/><path fill="#fff7ea" d="M0 306h1200v5H0z"/>
<ellipse cx="600" cy="368" rx="210" ry="24" fill="#160415"/><ellipse cx="600" cy="360" rx="205" ry="22" fill="#ff8a1f"/><ellipse cx="600" cy="357" rx="180" ry="16" fill="#e06f0a"/>
<g><path d="M568 236h52l10 42 22 74q-54 18-112 0l22-74z" fill="#ffd27a"/><path d="M604 236h16l10 42 22 74q-22 8-48 9 14-60 0-125z" fill="#d99a35"/><path d="M572 236q22-40 44 0z" fill="#ffd27a"/><circle cx="594" cy="211" r="7" fill="#ff5c8a"/><path d="M560 286 506 246q-14-6-18 6 34 14 60 72z" fill="#ffd27a"/><path d="M628 254q62-6 46 72l-26 12" fill="none" stroke="#d99a35" stroke-width="11"/><path d="M560 278h70l2 9h-74z" fill="#3b1438"/></g>${cup(436)}${cup(716)}
</svg>`;
const ICON_CATS = `<svg viewBox="0 0 116 110" aria-hidden="true">${[0, 1, 2].map(c => `<rect x="${c * 40}" width="36" height="22" rx="5" fill="#2b0d29"/>` + [0, 1, 2].map(r => `<rect x="${c * 40}" y="${27 + r * 28}" width="36" height="24" rx="5" fill="${(c + r) % 3 == 1 ? "#ff5c8a" : "#fff7ea"}"/><text x="${c * 40 + 18}" y="${45 + r * 28}" text-anchor="middle" font-family="Lalezar" font-size="17" fill="#2b0d29">${(r + 1) * 200}</text>`).join("")).join("")}</svg>`;
const ICON_HEX = `<svg viewBox="0 0 116 110" aria-hidden="true">${[[38, 24, "ع", "#ff8a1f"], [78, 24, "م", "#fff7ea"], [18, 57, "ر", "#fff7ea"], [58, 57, "ن", "#ff8a1f"], [98, 57, "ك", "#fff7ea"], [38, 90, "ل", "#ff8a1f"], [78, 90, "ب", "#fff7ea"]].map(([x, y, t, c]) => `<path d="${hexPath(x, y, 21)}" fill="${c}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Lalezar" font-size="22" fill="#2b0d29">${t}</text>`).join("")}</svg>`;

const ICON_OUT = `<svg viewBox="0 0 116 110" aria-hidden="true"><path d="M8 6h64a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H40L24 64V52H8A10 10 0 0 1-2 42V16A10 10 0 0 1 8 6z" transform="translate(4 0)" fill="#fff7ea"/><path d="M20 22h48M20 35h32" stroke="#54204f" stroke-width="6" stroke-linecap="round"/>${[[16, "#ff8a1f"], [44, "#1fbfb0"], [72, "#ffd27a"]].map(([x, c]) => `<circle cx="${x}" cy="80" r="10" fill="${c}"/><path d="M${x - 14} 110q0-18 14-18t14 18z" fill="${c}"/>`).join("")}<g fill="#2b0d29"><circle cx="103" cy="66" r="10"/><path d="M90 96q0-18 13-18t13 18z"/></g><text x="103" y="50" text-anchor="middle" font-family="Lalezar" font-size="28" fill="#2b0d29">؟</text></svg>`;

/* ---------- برا السالفة ----------
   المراحل: pass/see (الجوال يلف والكل يشوف السالفة إلا واحد)، ask، vpass/vote، reveal، guess، done */
const SALFA_ART = { "أكل وشرب": "أكل وطبخ", "سفر ومواصلات": "عالم الطيران", "طبيعة": "نباتات وفواكه", "مهن": "طب وصحة", "أماكن": "معالم ومدن", "رياضة وألعاب": "رياضة منوعة", "لبس وزينة": "عطور وأزياء", "مناسبات وسوالف": "أمثال بالإيموجي", "كرتون وأفلام": "أفلام وكرتون",
  "دول": "خريطة الدولة", "مدن": "عواصم وعملات", "لاعبين كرة": "نجوم الكرة", "أندية ومنتخبات": "كأس العالم", "السعودية": "السعودية والخليج", "شخصيات تاريخية": "تاريخ", "ماركات ومطاعم": "شركات وشعارات", "مسلسلات وأنمي": "أنمي", "جيل الطيبين": "مسلسلات", "مواقف محرجة": "خمّن الإيموجي", "مدرسة ودوام": "نحو وإعراب" };
const ASKS = ["متى آخر مرة شفتها أو سويتها؟", "تحبها ولا لا؟", "غالية ولا رخيصة؟", "تلقاها في بيتكم؟", "كبار السن يحبونها أكثر ولا الصغار؟", "لو اختفت من الدنيا، تفرق معك؟", "تنفع هدية؟", "وش أول شي يجي في بالك إذا سمعتها؟", "ليل ولا نهار؟", "لحالك ولا مع ناس؟", "فيها صوت؟", "تعرف أحد مهووس فيها؟", "صيف ولا شتاء؟", "وش لونها غالباً؟", "ممكن تخوّف أحد؟", "تقدر تشيلها بيدك؟"];
const sid = w => "s:" + w, salfaLeft = c => SALFA[c].filter(w => !seen.has(sid(w)));
const pnames = () => P.players.map((n, i) => n.trim() || "لاعب " + (i + 1));
function startOut(pts) {
  const d = load(KEY, P); if (d.epoch === P.epoch) d.seen.forEach(i => seen.add(i));
  const ps = pnames(), dup = ps.find((n, i) => ps.indexOf(n) !== i); if (dup) return toast(`الاسم "${dup}" مكرر، غيّروا واحد عشان ما تتلخبطون`);
  const cats = (S.salfa && SALFA[S.salfa] ? [S.salfa] : Object.keys(SALFA)).filter(c => salfaLeft(c).length);
  if (!cats.length) { S.game = null; S.kind = "out"; S.view = "setup"; render(true); return toast(S.salfa ? "خلصت سوالف هالقسم، اختاروا غيره" : "خلصت كل السوالف. تقدرون تمسحون السجل من بنك الأسئلة"); }
  const cat = mix(cats)[0], word = mix(salfaLeft(cat))[0]; seen.add(sid(word)); saveP(); hist = [];
  const n = ps.length;
  S.game = { type: "out", open: null, ps, cat, word, out: Math.floor(Math.random() * n), stage: "pass", i: 0, ring: mix(ps.map((_, i) => i)), k: 0, votes: [], opts: mix([word, ...mix(SALFA[cat].filter(w => w !== word)).slice(0, 7)]), asks: mix(ASKS), pts: pts && pts.length === n ? pts : Array(n).fill(0) };
  S.view = "play"; render(true);
}
function outSetup() {
  const n = P.players.length;
  return `<div class="stack"><h1>برا السالفة</h1>
    <ol class="rules"><li>الجوال يلف عليكم، وكل واحد يشوف السالفة. إلا واحد يطلع له "إنت برا السالفة".</li><li>تسألون بعض عنها بدون ما تفضحونها، واللي برا يمثّل إنه يعرف.</li><li>كل واحد يصوّت على اللي يشك فيه، ثم اللي برا يحاول يعرف السالفة.</li></ol>
    <div class="stack" style="gap:10px"><h2>اللاعبين (${n})</h2><div class="players">${P.players.map((x, i) => `<div><input data-p="${i}" maxlength="16" autocomplete="off" aria-label="اسم اللاعب ${i + 1}" placeholder="لاعب ${i + 1}" value="${esc(x)}">${n > 3 ? `<button class="btn" data-act="pdel" data-i="${i}" aria-label="شيل اللاعب ${i + 1}">×</button>` : ""}</div>`).join("")}</div>
    ${n < 12 ? `<button class="btn wide" data-act="padd">+ زيدوا لاعب</button>` : ""}</div>
    <h2>السالفة عن وش؟</h2><div class="cards">${["", ...Object.keys(SALFA)].map(c => { const l = c ? salfaLeft(c).length : 1; return `<button data-act="salfa" data-c="${c}" aria-pressed="${(S.salfa || "") === c}" ${l ? "" : "disabled"}>${ART(c ? SALFA_ART[c] || c : "")}<b>${c || "عشوائي"}</b>${l ? "" : "<small>خلصت سوالفها</small>"}</button>`; }).join("")}</div>
    <div class="dock"><button class="btn main big wide" data-act="start">يلا نبدأ</button></div></div>`;
}
function outView() {
  const g = S.game, n = g.ps.length, me = esc(g.ps[g.i]), who = esc(g.ps[g.out]), box = x => `<div class="stack outbox">${x}</div>`;
  const quit = `<div class="row tools"><button class="btn" data-act="outquit">إنهاء اللعبة</button></div>`;
  if (g.stage === "pass" || g.stage === "vpass") return box(`<p class="soft">${g.stage === "pass" ? "توزيع السالفة" : "التصويت"} ${g.i + 1} من ${n}</p><h1>عطوا الجوال لـ<br><span class="boom">${me}</span></h1><button class="btn main big" data-act="outnext">أنا ${me}</button>`) + quit;
  if (g.stage === "see") return box(`<p class="soft">${me}، القسم: ${g.cat}</p>${g.i === g.out ? `<h1 class="secret">إنت برا السالفة</h1><p>اسمع زين، ومثّل إنك تعرفها.</p>` : `<h1 class="secret">${esc(g.word)}</h1><p>هذي السالفة. لا تفضحها قدام اللي برا.</p>`}<button class="btn main big" data-act="outnext">فهمت، خبّها</button>`);
  if (g.stage === "ask") { const a = g.ring[g.k % n], b = g.ring[(g.k + 1) % n], done = g.k >= n; return box(`<p class="soft">السؤال ${g.k + 1}، القسم: ${g.cat}</p><h1><span class="boom">${esc(g.ps[a])}</span><br>يسأل<br><span class="boom t">${esc(g.ps[b])}</span></h1><p class="hint">فكرة سؤال: ${g.asks[g.k % g.asks.length]}</p><button class="btn main big" data-act="outnext">السؤال اللي بعده</button><button class="btn ${done ? "a big" : ""}" data-act="outvote">يلا نصوّت</button>`) + quit; }
  if (g.stage === "vote") return box(`<p class="soft">${me}، محد يشوف صوتك</p><h1>مين برا السالفة؟</h1><div class="picks">${g.ps.map((x, i) => i === g.i ? "" : `<button class="btn big" data-act="outpick" data-i="${i}">${esc(x)}</button>`).join("")}</div>`);
  const got = g.votes.filter((v, i) => i !== g.out && v === g.out).length;
  if (g.stage === "reveal") return box(`<p>اللي كان برا السالفة هو...</p><h1 class="boom">${who}</h1><p><b>${got ? `كشفه ${got} من ${n - 1}` : "محد كشفه!"}</b></p><div class="log">${g.votes.map((v, i) => `<span class="${v === g.out ? "b" : ""}">${esc(g.ps[i])} شك في ${esc(g.ps[v])}</span>`).join("")}</div><button class="btn main big" data-act="outnext">${who} يخمّن السالفة</button>`);
  if (g.stage === "guess") return box(`<p class="soft">القسم: ${g.cat}</p><h1>${who}، وش كانت السالفة؟</h1><div class="picks">${g.opts.map((w, i) => `<button class="btn big" data-act="outguess" data-i="${i}">${esc(w)}</button>`).join("")}</div>`);
  const ok = g.opts[g.g] === g.word, top = Math.max(...g.pts);
  return box(`<h1>${ok ? "كفو، عرفها!" : "ما عرفها!"}</h1><p>السالفة كانت</p><div class="ans">${esc(g.word)}</div>
    <div class="bars">${g.ps.map((x, i) => [x, g.pts[i], g.add[i]]).sort((a, b) => b[1] - a[1]).map(([x, s, a]) => `<div class="line"><b>${s && s === top ? "👑 " : ""}${esc(x)}</b><b>${s}${a ? ` <small>(+${a})</small>` : ""}</b></div>`).join("")}</div>
    <p class="soft">100 لكل من صوّت صح، و100 للي برا إذا عرف السالفة، و100 له إذا كشفه أقل من النص.</p>
    <button class="btn main big" data-act="outagain">سالفة ثانية</button><div class="row center"><button class="btn" data-act="outsetup">غيّروا اللاعبين أو القسم</button><button class="btn" data-act="quit">الرئيسية</button></div>`);
}

const ICON_FEUD = `<svg viewBox="0 0 116 110" aria-hidden="true">${[0, 1, 2].map(i => `<rect y="${i * 27}" width="116" height="23" rx="6" fill="${i === 1 ? "#2b0d29" : "#fff7ea"}"/><path d="${hexPath(100, 11.5 + i * 27, 10)}" fill="#ff8a1f"/><text x="100" y="${17 + i * 27}" text-anchor="middle" font-family="Lalezar" font-size="15" fill="#2b0d29">${i + 1}</text>${i === 1 ? "" : `<path d="M20 ${11.5 + i * 27}h58" stroke="#54204f" stroke-width="6" stroke-linecap="round"/>`}`).join("")}<g stroke="#d8412f" stroke-width="7" stroke-linecap="round">${[24, 58, 92].map(x => `<path d="M${x - 8} 88l16 16M${x + 8} 88l-16 16"/>`).join("")}</g></svg>`;

/* ---------- وش قالوا؟ (تجربة) ----------
   المراحل: buzz (مين أسرع)، face (المواجهة)، play (3 أغلاط)، steal (محاولة وحدة)، end، over */
const FROUNDS = 4, fid = q => `f${P.fr || 0}:${q}`, feudLeft = () => FEUD.map((f, i) => i).filter(i => !seen.has(fid(FEUD[i].q)));
function feudRound(g) {
  const d = load(KEY, P); if (d.epoch === P.epoch) d.seen.forEach(i => seen.add(i));
  const f = mix(feudLeft())[0]; seen.add(fid(FEUD[f].q)); saveP(); hist = [];
  Object.assign(g, { f, stage: "buzz", up: Array(6).fill(null), x: 0, miss: [], txt: "", won: null, bank: 0, last: null });
}
function startFeud() {
  if (feudLeft().length < FROUNDS) { S.kind = "feud"; S.view = "setup"; return render(true); }
  S.game = { type: "feud", open: null, r: 1, score: [0, 0], turn: 0 }; feudRound(S.game); S.view = "play"; render(true);
}
const feudMul = g => g.r === FROUNDS ? 2 : 1, feudSum = g => FEUD[g.f].a.reduce((s, a, i) => s + (g.up[i] === 1 ? a.p : 0), 0) * feudMul(g);
function feudSetup() {
  const l = feudLeft().length;
  return `<div class="stack"><h1>وش قالوا؟ <span class="tag">تجربة</span></h1>
    <div class="names"><label class="a">الفريق الأول<input id="n0" maxlength="24" placeholder="اكتب الاسم" autocomplete="off" value="${esc(P.names[0])}"></label><label class="b">الفريق الثاني<input id="n1" maxlength="24" placeholder="اكتب الاسم" autocomplete="off" value="${esc(P.names[1])}"></label></div>
    <ol class="rules"><li>خلوا الجوال في النص. يطلع السؤال، واللي يضغط لونه أول فريقه يجاوب أول.</li><li>دوّروا الأجوبة اللي يقولها أغلب الناس، واكتبوها.</li><li>كل جواب مو موجود عليه غلطة. بعد 3 أغلاط، الخصم له محاولة وحدة يسرق فيها النقاط.</li><li>${FROUNDS} جولات، والأخيرة بدبل النقاط.</li></ol>
    ${l < FROUNDS ? `<p><b>خلصت أسئلة التجربة.</b> إذا بديتوها من جديد بترجع لكم نفس الأسئلة.</p><button class="btn main big wide" data-act="refeud">ابدؤوا أسئلة التجربة من جديد</button>` : `<button class="btn main big wide" data-act="start">يلا نبدأ</button>`}
    <p class="soft">فيها ${FEUD.length} سؤال للتجربة. النقاط تقديرية، مو استبيان حقيقي.</p></div>`;
}
function feudView() {
  const g = S.game, f = FEUD[g.f], t = g.turn, end = g.stage === "end";
  const quit = `<div class="row tools">${end ? "" : `<button class="btn" data-act="undo">تراجع</button>`}<button class="btn" data-act="outquit">إنهاء اللعبة</button></div>`;
  if (g.stage === "over") { const s = g.score, w = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1; return `<div class="winner ${w < 0 ? "c" : T[w]}" style="margin-bottom:14px"><h1>${w < 0 ? "تعادل!" : "مبروك " + esc(nm(w))}</h1></div>${feudScore(g)}<div class="row center"><button class="btn main big" data-act="again">لعبة جديدة</button><button class="btn big" data-act="quit">الرئيسية</button></div>`; }
  if (g.stage === "buzz") return `<div class="buzz"><button class="a flip" data-act="buzz" data-i="0"><b>${esc(nm(0))}</b>اضغط هنا</button><div><p class="flip">${f.q}</p><p>${f.q}</p></div><button class="b" data-act="buzz" data-i="1"><b>${esc(nm(1))}</b>اضغط هنا</button></div>`;
  const msg = { face: `${esc(nm(t))} يجاوب`, play: `${esc(nm(t))} يكمّل`, steal: `${esc(nm(t))}، محاولة وحدة للسرقة!` }[g.stage];
  return feudScore(g) + `<p class="soft" style="text-align:center">الجولة ${g.r} من ${FROUNDS}${feudMul(g) > 1 ? "، دبل النقاط" : ""}</p><h2 class="fq">${f.q}</h2>
  ${end ? `<div class="winner ${T[g.won]} slim"><h2>${esc(nm(g.won))} ياخذ ${g.bank}</h2></div>` : `<form id="feudf" class="ask"><b>${msg}</b><div><input id="ftxt" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="اكتبوا الجواب" value="${esc(g.txt)}"><button class="btn big ${T[t]}">جاوب</button></div></form>`}
  <div class="strikes" aria-label="الأغلاط ${g.x} من 3">${[0, 1, 2].map(i => `<i class="${i < g.x ? "on" : ""}">×</i>`).join("")}<b>في البنك ${end ? g.bank : feudSum(g)}</b></div>
  <div class="fboard">${f.a.map((a, i) => g.up[i] || end ? `<div class="${g.up[i] ? "" : "late"} ${g.last === i ? "new" : ""}"><b>${a.t}</b><span>${a.p}</span></div>` : `<div class="shut"><svg viewBox="0 0 40 44" aria-label="جواب ${i + 1}"><path d="${hexPath(20, 22, 20)}" fill="#ff8a1f"/><text x="20" y="30" text-anchor="middle" font-family="Lalezar" font-size="24" fill="#2b0d29">${i + 1}</text></svg></div>`).join("")}</div>
  ${end && g.miss.some(m => !m.ok) && g.up.some(u => !u) ? `<div class="stack fix"><b>جوابكم كان صح وما عرفه التطبيق؟</b>${g.fix == null ? `<div class="row center">${g.miss.map((m, i) => m.ok ? "" : `<button class="btn ${T[m.t]}" data-act="ffix" data-i="${i}">${esc(m.s)}</button>`).join("")}</div>` : `<p>"${esc(g.miss[g.fix].s)}" نفس أي جواب؟</p><div class="row center">${f.a.map((a, i) => g.up[i] ? "" : `<button class="btn" data-act="ffixto" data-i="${i}">${a.t}</button>`).join("")}<button class="btn" data-act="ffix" data-i="">إلغاء</button></div>`}</div>` : ""}
  ${end ? `<button class="btn main big wide" data-act="fnext" style="margin-top:16px">${g.r < FROUNDS ? "الجولة التالية" : "النتيجة"}</button>` : ""}` + quit;
}
const feudScore = g => `<div class="score">${[0, 1].map(i => `<div class="team ${T[i]} ${g.stage === "over" || g.turn === i ? "on" : ""}"><strong>${esc(nm(i))}</strong><span class="n">${g.score[i]}</span></div>`).join("")}</div>`;
function feudEnd(w) { const g = S.game; g.bank = feudSum(g); g.won = w; g.score[w] += g.bank; g.stage = "end"; g.fix = null; beep(523, 659, 784); }
function feudAnswer(s) {
  const g = S.game, f = FEUD[g.f]; if (!s) return;
  const i = feudMatch(s, f.a); if (i >= 0 && g.up[i]) { g.txt = ""; render(); return toast(`"${f.a[i].t}" انكشف من قبل، جربوا غيره`); }
  g.txt = s; snap(); g.txt = ""; g.last = null;
  if (i >= 0) {
    g.up[i] = 1; g.last = i; beep(523, 784);
    if (g.stage === "steal") feudEnd(g.turn); else { g.stage = "play"; if (g.up.every(Boolean)) feudEnd(g.turn); }
  } else {
    g.miss.push({ t: g.turn, s, st: g.stage }); beep(220, 165); toast(`"${s}" مو موجود`);
    if (g.stage === "face") g.turn = 1 - g.turn;
    else if (g.stage === "steal") feudEnd(1 - g.turn);
    else if (++g.x === 3) { g.stage = "steal"; g.turn = 1 - g.turn; }
  }
  render(); $("#ftxt")?.focus({ preventScroll: true });
}

/* ---------- الشاشات ---------- */
// فئات الكلمة السرية: واحد يشوف الكلمة لحاله، وبعدها يبدأ الوقت
const SECRET = { "ولا كلمة": "مثّلها بدون ولا كلمة ولا صوت", "مثّل الفيلم": "مثّل اسم الفيلم أو المسلسل بدون كلام", "ارسمها": "ارسمها على ورقة، بدون حروف ولا أرقام", "كلمات ممنوعة": "اشرحها لفريقك بدون ما تقول الكلمة ولا الممنوعات" };
const BID = "مين يزيد؟", FAST = "تحدي 10 ثواني", PIC = ["وش هالظل؟", "صورة مقرّبة", "خريطة الدولة"];
const plain = c => !SECRET[c] && c !== BID && c !== FAST;
/* وسائل المساعدة: كل فريق يختار 3 قبل اللعبة. pre = تتفعل قبل فتح السؤال */
const AIDS = { dbl: ["دبل النقاط", "نقاط السؤال الجاي ضعف", 1], steal: ["الخصم", "إذا جاوبتوا صح ينقص من خصمكم نفس النقاط", 1], opts: ["أربع خيارات", "يطلع لكم الجواب بين 4 خيارات"], hint: ["تلميح", "أول حرف وعدد الحروف"],
  call: ["اتصل بصديق", "دقيقة زيادة تكلمون فيها أي أحد"], more: ["30 ثانية زيادة", "وقت إضافي"], two: ["جاوبوا مرتين", "لكم محاولتين"], mute: ["سكّتهم", "الفريق الثاني ما ياخذ فرصة في السؤال"] };
/* المربع المفاجأة: مربعين مخفيين من الـ36، ونوع المفاجأة ينسحب وقت الفتح */
const BOX = { dbl: ["دبل!", "هذا السؤال بضعف نقاطه"], steal: ["سرقة!", "تاخذون 200 نقطة من خصمكم"], gift: ["هدية!", "لكم 300 نقطة بدون سؤال"], aid: ["رجعت لكم وسيلة!", ""], swap: ["تبديل!", "تنقلب نقاط الفريقين"] };
function pickBox(g) {
  const t = g.turn, l = ["steal", "steal", "steal", "gift", "gift", "gift"];
  if (g.dbl !== t) l.push("dbl", "dbl", "dbl");
  if (kitOf(g, t).some(k => g.aids[t][k])) l.push("aid", "aid", "aid");
  if (g.score[0] !== g.score[1]) l.push("swap"); // نادر
  return mix(l)[0];
}
const KIT = ["dbl", "more", "two"], kitOf = (g, i) => (g.kit || [KIT, KIT])[i];
const noOpts = ["صح ولا خطأ", "عدّ خمسة", "سؤال بالعكس", "الدخيل"], noHint = ["صح ولا خطأ", "عدّ خمسة", "سؤال بالعكس"];
const aidFits = (k, c) => k === "opts" ? plain(c) && !noOpts.includes(c) : k === "hint" ? plain(c) && !noHint.includes(c) : k === "two" ? plain(c) : c !== FAST && c !== BID;
const bare = a => a.replace(/\(.*?\)/g, "").trim();
function hintOf(a) { const s = bare(a), n = [...s.replace(/[^\p{L}\p{N}]/gu, "")].length, w = s.split(/\s+/).length; return `يبدأ بـ "${[...s][0]}"، ${/^[\d.,%]+$/.test(s) ? "وعدد الخانات" : "وعدد الحروف"} ${n}${w > 1 ? "، في " + w + " كلمات" : ""}`; }
function optsOf(q) {
  const num = x => /\d/.test(x.a), w = x => x.q.split(" ")[0], used = new Set([E.norm(q.a)]), out = [q.a];
  const rank = x => (num(x) === num(q) ? 4 : 0) + (w(x) === w(q) ? 2 : 0) + (x.v === q.v ? 1 : 0);
  for (const x of mix(bank().filter(x => x.c === q.c)).sort((a, b) => rank(b) - rank(a))) if (out.length < 4 && !used.has(E.norm(x.a))) { used.add(E.norm(x.a)); out.push(x.a); }
  return mix(out);
}
const GROUPS = [["تحديات", ["ولا كلمة", "مثّل الفيلم", "ارسمها", "كلمات ممنوعة", "عدّ خمسة"]], ["صور", PIC], ["سرعة وحماس", [BID, FAST, "سؤال بالعكس"]], ["السعودية", ["السعودية والخليج", "الكرة السعودية", "المنطقة الوسطى", "المنطقة الغربية", "المنطقة الشرقية", "الجنوب"]], ["دول", ["جغرافيا", "عواصم وعملات", "أعلام", "معالم ومدن"]],
  ["إسلامي", ["إسلاميات", "القرآن الكريم", "السيرة والصحابة", "قصص الأنبياء", "أحاديث"]], ["عام", ["تاريخ", "اختراعات وأوائل", "شركات وشعارات", "تقنية", "سيارات", "عالم الطيران", "أكل وطبخ"]], ["ثقافة وحياة", ["رؤية 2030", "فلوس واقتصاد", "قهوة", "عطور وأزياء", "البر والإبل والصقور"]],
  ["تفكير", ["ألغاز", "مين أنا؟", "خمّن الإيموجي", "أمثال بالإيموجي", "الدخيل", "صح ولا خطأ", "رتّب الحروف", "ركّز شوي", "حساب سريع"]], ["فن وألعاب", ["أفلام وكرتون", "مسلسلات", "فن خليجي", "أنمي", "ون بيس", "ألعاب فيديو", "ماينكرافت", "أبطال خارقون", "مارفل", "هاري بوتر"]],
  ["رياضة", ["كرة قدم", "كأس العالم", "نجوم الكرة", "دوري أبطال أوروبا", "الدوري الإنجليزي", "الدوري الإسباني", "فورمولا 1", "NBA", "مصارعة", "UFC", "رياضة منوعة"]], ["علوم وطبيعة", ["علوم", "فضاء", "جسم الإنسان", "طب وصحة", "حيوانات", "نباتات وفواكه"]],
  ["لغة وأدب", ["لغة وأمثال", "شعر وأدب", "روايات", "نحو وإعراب", "لهجات"]]];
// صورة السؤال: ظل، أو جزء مقرّب، أو خريطة. وقت الجواب تطلع كاملة بألوانها
function picOf(k, id, show) {
  if (k === "m") return `<svg class="pic" viewBox="0 0 200 160" aria-hidden="true"><path fill="#ff8a1f" d="${PICS.MAPS[id]}"/></svg>`;
  const [x, y, w] = PICS.ZOOM[id] || [], z = k === "z" && !show;
  return `<svg class="pic card${k === "s" && !show ? " shade" : ""}" viewBox="${z ? `${x} ${y} ${w} ${w}` : "-2 -2 36 36"}" aria-hidden="true">${PICS.ICONS[id]}</svg>`;
}
const qText = (s, show) => { const g = s.match(/\s*\[([szm]):(.+?)\]/); if (g) return picOf(g[1], g[2], show) + `<p class="q">${esc(s.replace(g[0], ""))}</p>`;  const m = s.match(/^[^\p{L}\p{N}]*[\p{Extended_Pictographic}\p{RI}][^\p{L}\p{N}]*/u); const e = m ? [...m[0].trim()] : []; return (e.length > 20 ? `<div class="emgrid">${e.map(x => `<i>${x}</i>`).join("")}</div>` : m ? `<div class="emoji">${esc(m[0].trim())}</div>` : "") + `<p class="q">${esc(m ? s.slice(m[0].length) : s)}</p>`; };
const catOk = c => [200, 400, 600].every(v => count({ c, v }) >= 2);
const lettersOk = () => E.ABC.filter(l => count({ l }) >= 2);
/* التثبيت: يطلع فقط في نسخة الويب، ويختفي إذا انفتح كتطبيق */
const inClaude = !!window.claude || self !== top, standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
let installEv = null;
const installBox = () => inClaude || standalone || !(installEv || ios) ? "" : `<div class="resume row between" style="margin:16px 0 0"><span><b>ثبّت التطبيق على جوالك</b>${installEv ? "" : "<br>من سفاري: اضغط زر المشاركة، ثم \"إضافة إلى الشاشة الرئيسية\""}</span>${installEv ? '<button class="btn" data-act="install">تثبيت</button>' : ""}</div>`;
const timeBox = () => `<div class="stack" style="gap:8px"><b>وقت السؤال بالثواني</b><div class="seg four">${[30, 45, 60, 90].map(n => `<button data-act="secs" data-n="${n}" aria-pressed="${P.secs === n}">${n}</button>`).join("")}</div></div>`;
const V = {
  home: () => `${SCENE}<div class="hero"><h1>حيّاكم في مجلس عمر</h1><p class="soft">شاشة وحدة، وكل سؤال يطلع مرة وحدة بس</p></div>
  ${S.game ? `<div class="resume row between"><b>عندكم لعبة ما كملت: ${({ cats: "تحدي الفئات", hex: "لوحة الحروف", out: "برا السالفة", feud: "وش قالوا؟" })[S.game.type]}</b><button class="btn" data-act="resume">كمّل اللعبة</button></div>` : ""}
  <div class="games"><button class="game a" data-act="setup" data-k="cats"><span><h2>تحدي الفئات</h2>6 فئات، 36 سؤال، ونقاط من 200 إلى 600</span>${ICON_CATS}</button>
  <button class="game b" data-act="setup" data-k="hex"><span><h2>لوحة الحروف</h2>جاوب بالحرف ووصّل طرفك قبل خصمك</span>${ICON_HEX}</button>
  <button class="game c" data-act="setup" data-k="out"><span><h2>برا السالفة</h2>كلكم تعرفون السالفة إلا واحد، اكشفوه. من 3 إلى 12</span>${ICON_OUT}</button>
  <button class="game d" data-act="setup" data-k="feud"><span><h2>وش قالوا؟ <span class="tag">تجربة</span></h2>دوّروا الأجوبة اللي يقولها أغلب الناس</span>${ICON_FEUD}</button></div>${installBox()}`,
  setup: () => {
    if (S.kind === "out") return outSetup();
    if (S.kind === "feud") return feudSetup();
    const cats = S.kind === "cats"; S.kit ||= [[...KIT], [...KIT]]; const kitOk = S.kit.every(k => k.length === 3); S.pick = S.pick.filter(catOk);
    return `<div class="stack"><h1>${cats ? "تحدي الفئات" : "لوحة الحروف"}</h1>
    <div class="names"><label class="a">الفريق الأول<input id="n0" maxlength="24" placeholder="اكتب الاسم" autocomplete="off" value="${esc(P.names[0])}"></label><label class="b">الفريق الثاني<input id="n1" maxlength="24" placeholder="اكتب الاسم" autocomplete="off" value="${esc(P.names[1])}"></label></div>
    ${timeBox()}
    ${cats ? `<div class="stack" style="gap:10px"><h2>وسائل المساعدة</h2><p class="soft">كل فريق يختار 3، وكل وسيلة تنفع مرة وحدة في اللعبة.</p><div class="kits">${[0, 1].map(i => `<div class="kit ${T[i]}"><b>${esc(nm(i))} (${S.kit[i].length} من 3)</b>${Object.entries(AIDS).map(([k, [t, d]]) => `<button data-act="kit" data-i="${i}" data-k="${k}" aria-pressed="${S.kit[i].includes(k)}"><b>${t}</b><small>${d}</small></button>`).join("")}</div>`).join("")}</div></div>
    <div class="row between"><h2>اختاروا 6 فئات (${S.pick.length} من 6)</h2><button class="btn" data-act="rand">اختيار عشوائي</button></div>
    <nav class="jump" aria-label="الأقسام">${GROUPS.map(([t], i) => `<button data-act="jump" data-i="${i}">${t}</button>`).join("")}</nav>
    ${GROUPS.map(([t, cs], i) => { const shut = (S.shut || []).includes(i), n = cs.filter(c => S.pick.includes(c)).length; return `<section class="sec" id="sec${i}"><button class="sechead" data-act="fold" data-i="${i}" aria-expanded="${!shut}"><h3>${t}</h3>${n ? `<em>${n}</em>` : ""}<span aria-hidden="true">${shut ? "+" : "−"}</span></button>
      ${shut ? "" : `<div class="cards">${cs.map(c => { const ok = catOk(c); return `<button data-act="cat" data-c="${c}" aria-pressed="${S.pick.includes(c)}" ${ok ? "" : "disabled"}>${ART(c)}<b>${c}</b>${ok ? "" : "<small>خلصت أسئلتها</small>"}</button>`; }).join("")}</div>`}</section>`; }).join("")}`
      : `<div class="stack" style="gap:8px"><b>الفوز باللعبة</b><div class="seg">${[[1, "جولة وحدة"], [2, "أول من يفوز بجولتين"], [3, "أول من يفوز بثلاث"]].map(([n, t]) => `<button data-act="need" data-n="${n}" aria-pressed="${S.need === n}">${t}</button>`).join("")}</div></div>
      <p class="soft">الفريق البرتقالي يوصل من فوق لتحت، والفريق الفيروزي يوصل من الجنب للجنب. الجواب لازم يبدأ بحرف الخلية، بدون حساب "ال" التعريف.</p>`}
    <div class="${cats ? "dock" : ""}">${cats ? `<div class="tray" aria-label="الفئات المختارة">${[0, 1, 2, 3, 4, 5].map(i => S.pick[i] ? `<button data-act="cat" data-c="${S.pick[i]}" aria-label="شيل ${S.pick[i]}">${ART(S.pick[i])}</button>` : "<i></i>").join("")}</div>` : ""}<button class="btn main big wide" data-act="start" ${cats && (S.pick.length !== 6 || !kitOk) ? "disabled" : ""}>${cats && S.pick.length < 6 ? `اختاروا ${6 - S.pick.length} بعد` : cats && !kitOk ? "كمّلوا وسائل المساعدة" : "يلا نبدأ"}</button></div></div>`;
  },
  play: () => S.game ? (S.game.type === "out" ? outView() : S.game.type === "feud" ? feudView() : S.game.type === "cats" ? catsView() : hexView()) : V.home(),
  settings: () => `<div class="stack"><h1>الإعدادات</h1>${timeBox()}
    <div class="stack" style="gap:8px"><b>المربع المفاجأة</b><div class="seg">${[[1, "شغال"], [0, "طافي"]].map(([n, t]) => `<button data-act="boxes" data-n="${n}" aria-pressed="${P.box === !!n}">${t}</button>`).join("")}</div><p class="soft">مربعين مخفيين في تحدي الفئات. التغيير يبدأ من اللعبة الجاية.</p></div>
    <button class="line" data-act="bank"><span><b>بنك الأسئلة</b><br><span class="soft">باقي ${bank().filter(q => !seen.has(q.id)).length} سؤال ما طلع لكم. من هنا تزيدون أسئلة أو تمسحون السجل.</span></span><span aria-hidden="true">‹</span></button></div>`,
  bank: () => {
    const all = bank(), left = all.filter(q => !seen.has(q.id)).length;
    const [k, n] = draft.t.split(":");
    const opts = `<optgroup label="الفئات">${E.CAT_NAMES.filter(c => plain(c) && !PIC.includes(c)).map(c => `<option value="c:${c}" ${draft.t === "c:" + c ? "selected" : ""}>${c}</option>`).join("")}</optgroup><optgroup label="الحروف">${E.ABC.map(l => `<option value="l:${l}" ${draft.t === "l:" + l ? "selected" : ""}>حرف ${l}</option>`).join("")}</optgroup>`;
    return `<div class="stack"><div><button class="btn" data-act="settings" style="margin-bottom:14px">رجوع للإعدادات</button><h1>بنك الأسئلة</h1><p><span class="total">${left}</span> سؤال ما طلع لكم للحين، من أصل ${all.length}</p>
    <p class="soft">أي سؤال ينعرض ينحذف من السحب على طول، حتى لو بدلتوه أو تراجعتوا عنه أو بدأتوا لعبة جديدة.</p>${storageOk ? "" : "<p><b>المتصفح مانع الحفظ، فالسجل بيضيع إذا قفلت الصفحة.</b></p>"}</div>
    ${GROUPS.map(([t, cs]) => `<div class="stack" style="gap:10px"><h2>${t}</h2><div class="bars">${cs.map(c => { const l = count({ c }), t = all.filter(q => q.c === c).length; return `<div class="bar"><div class="row between"><b>${c}</b><span>${l} من ${t}</span></div><div class="track"><i style="width:${l / t * 100}%"></i></div></div>`; }).join("")}</div></div>`).join("")}
    <h2>الحروف</h2><div class="abc">${E.ABC.map(l => { const x = count({ l }); return `<div class="${x ? "" : "zero"}"><b>${l}</b>${x}</div>`; }).join("")}</div>
    <div class="two"><form class="stack" id="add"><h2>زيدوا أسئلة</h2>
      <label>وين تنضاف؟<select id="ft">${opts}</select></label>
      <label ${k === "l" ? "hidden" : ""}>المستوى<select id="fv">${[200, 400, 600].map(v => `<option ${draft.v == v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      ${sampler ? `<button type="button" class="btn a wide" data-act="gen" ${busy ? "disabled" : ""}>${busy ? "كلود يكتب الأسئلة..." : "خلّ كلود يكتب 10 أسئلة جديدة"}</button><p class="soft">أسئلة كلود تنفحص ضد التكرار، لكن ممكن يغلط بمعلومة.</p>` : ""}
      <label>أو اكتب سؤالك<textarea id="fq" rows="2" maxlength="300">${esc(draft.q)}</textarea></label><label>الجواب<input id="fa" maxlength="100" value="${esc(draft.a)}"></label>
      <button class="btn main">أضف السؤال</button></form>
    <div class="stack"><h2>البداية من جديد</h2><p>هذا يمسح سجل الأسئلة اللي طلعت، وبعدها ممكن ترجع لكم أسئلة شفتوها. الأسئلة اللي أضفتوها تبقى.</p>
      <button class="btn" data-act="reset">${resetArm ? "متأكد؟ اضغط مرة ثانية للمسح" : "امسح سجل الأسئلة"}</button></div></div></div>`;
  }
};

const turnTxt = g => `الدور على ${esc(nm(g.turn))}`;
function teams(g, body) { return `<div class="score">${[0, 1].map(i => `<div class="team ${T[i]} ${g.turn === i ? "on" : ""}"><strong>${esc(nm(i))}</strong>${body(i)}</div>`).join("")}</div>`; }
const tools = `<div class="row tools"><button class="btn" data-act="turn">بدّل الدور</button><button class="btn" data-act="undo">تراجع</button><button class="btn" data-act="end">إنهاء اللعبة</button></div>`;
function catsView() {
  const g = S.game;
  return teams(g, i => `<div class="row"><button class="adj" data-act="adj" data-i="${i}" data-n="100" aria-label="زد 100">+</button><span class="n">${g.score[i]}</span><button class="adj" data-act="adj" data-i="${i}" data-n="-100" aria-label="انقص 100">−</button></div>
    <div class="aids">${kitOf(g, i).map(k => AIDS[k][2] ? `<button class="aid ${g.aids[i][k] ? "gone" : ""}" data-act="arm" data-k="${k}" data-i="${i}" aria-pressed="${g[k] === i}" ${g.aids[i][k] || g.turn !== i ? "disabled" : ""}>${AIDS[k][0]}</button>` : `<span class="aid ${g.aids[i][k] ? "gone" : ""}">${AIDS[k][0]}</span>`).join("")}</div>`)
  + `<p style="text-align:center;margin-bottom:12px"><b>${turnTxt(g)}</b>${g.dbl === g.turn ? "، والسؤال الجاي بدبل النقاط" : ""}${g.steal === g.turn ? "، والخصم شغال" : ""}</p>
  <div class="board">${g.cats.map((c, ci) => `<section class="cat">${ART(c)}<h3>${c}</h3><div class="vals">${[200, 400, 600].flatMap(v => [0, 1].map(k => { const id = ci + "-" + v + "-" + k, u = g.used[id]; return `<button data-act="tile" data-id="${id}" class="w${u ?? ""}" ${u != null ? "disabled" : ""} aria-label="${c} ${v}">${v}</button>`; })).join("")}</div></section>`).join("")}</div>` + tools;
}
function hexView() {
  const g = S.game, R = 50, W = R * Math.sqrt(3), win = g.win ? E.winPath(g.b, g.win) || [] : [], w = W * 5.5 + 60, h = R * 8 + 60;
  return teams(g, i => `<div class="row"><span>${i ? "من الجنب للجنب" : "من فوق لتحت"}</span>${g.need > 1 ? `<span class="n">${g.wins[i]}</span>` : ""}</div>`)
  + `<p style="text-align:center;margin-bottom:12px"><b>${turnTxt(g)}، اختاروا حرف</b></p><div class="hexwrap"><svg viewBox="0 0 ${w} ${h}" role="group" aria-label="لوحة الحروف">
  <path d="M0 0H${w}L${w / 2} ${h / 2}zM0 ${h}H${w}L${w / 2} ${h / 2}z" fill="#ff8a1f"/><path d="M0 0V${h}L${w / 2} ${h / 2}zM${w} 0V${h}L${w / 2} ${h / 2}z" fill="#1fbfb0"/>
  ${g.letters.map((l, i) => { const r = Math.floor(i / 5), x = 30 + W * (i % 5 + .5 + (r % 2) / 2), y = 30 + R * (1 + 1.5 * r), t = g.b[i]; return `<g class="cell ${t ? "t" + t : ""} ${win.includes(i) ? "win" : ""}" data-act="cell" data-i="${i}" ${t ? "" : 'tabindex="0" role="button"'} aria-label="حرف ${l}"><path d="${hexPath(x, y, R)}"/><text x="${x}" y="${y + 15}">${l}</text></g>`; }).join("")}</svg></div>` + tools;
}

function modal() {
  const g = S.game, o = S.view === "play" && g && g.open;
  if (S.view !== "play" || !g || ["out", "feud"].includes(g.type) || !(o || g.win || g.over)) return "";
  const wrap = x => `<div class="veil" role="dialog" aria-modal="true"><div class="sadu"></div><div class="sheet" tabindex="-1">${x}</div></div>`;
  if (g.over) {
    const s = g.type === "cats" ? g.score : g.wins, w = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1;
    return wrap(`<div class="winner ${w < 0 ? "c" : T[w]}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3 91 26v48L50 97 9 74V26z" fill="#3b1438"/><path d="M30 28h40v14q0 22-20 24-20-2-20-24zM45 64h10v10h10v8H35v-8h10z" fill="#ffd27a"/><circle cx="50" cy="44" r="8" fill="#ff5c8a"/></svg><h1>${w < 0 ? "تعادل!" : "مبروك " + esc(nm(w))}</h1></div>
    <div class="score">${[0, 1].map(i => `<div class="team on ${T[i]}"><strong>${esc(nm(i))}</strong><span class="n">${s[i]}</span></div>`).join("")}</div>
    <div class="row center"><button class="btn main" data-act="again">لعبة جديدة بأسئلة جديدة</button><button class="btn" data-act="quit">الرئيسية</button></div>`);
  }
  if (g.win && !o) return wrap(`<div class="winner ${T[g.win - 1]}"><h1>${esc(nm(g.win - 1))} وصّل الطريق!</h1><p>${g.wins[0]} مقابل ${g.wins[1]}</p></div><div class="hexwrap" style="width:min(100%,360px)">${hexView().match(/<svg[\s\S]*?<\/svg>/)[0].replace(/data-act="cell"|tabindex="0"|role="button"/g, "")}</div><div class="row center"><button class="btn main" data-act="next">الجولة التالية</button></div>`);
  if (o.box) return wrap(`<svg class="gift" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 34Q30 0 24 22q-2 14 36 14Q98 36 96 22 90 0 60 34z" fill="none" stroke="#ff5c8a" stroke-width="9"/><rect x="18" y="54" width="84" height="58" rx="8" fill="#ff8a1f"/><rect x="10" y="36" width="100" height="24" rx="7" fill="#ffd27a"/><path d="M52 36h16v76H52z" fill="#ff5c8a"/></svg>
  <p><b>مربع المفاجأة طلع مع ${esc(nm(o.team))}</b></p><h1 class="boom">${BOX[o.box][0]}</h1><p class="q">${o.box === "aid" ? `تقدرون تستخدمون "${AIDS[o.aid][0]}" مرة ثانية` : BOX[o.box][1]}</p>
  <button class="btn main big" data-act="box">${o.box === "gift" ? "خذوا الـ300" : "يلا على السؤال"}</button>`);
  const q = o.q, pts = o.v * (o.dbl ? 2 : 1), who = o.phase ? 1 - o.team : o.team;
  const bid = q.c === BID, fast = q.c === FAST, from = `<div class="from"><b>${pts}</b>${esc(q.c)}${o.dbl ? " (دبل)" : ""}</div>`, swapB = `<button class="btn" data-act="swap">بدّل السؤال</button>`;
  if (bid && !o.show) return wrap(from + `<p class="q">كم تقدرون تعدّون: ${esc(q.q)}؟</p>` + (!o.go
    ? `<p>زايدوا على بعض، واللي يوقف عنده الرقم الأعلى هو اللي يعدّ.</p><div class="count"><button class="btn big" data-act="bidn" data-n="-1" aria-label="انقص">−</button><b>${o.n || 3}</b><button class="btn big" data-act="bidn" data-n="1" aria-label="زد">+</button></div><b>مين يعدّ؟</b><div class="give">${[0, 1].map(i => `<button class="btn big ${T[i]}" data-act="bid" data-i="${i}">${esc(nm(i))}</button>`).join("")}</div><div class="row center">${swapB}</div>`
    : `<b>${esc(nm(o.by))} يعدّ ${o.n}</b><div class="clock" id="clock"></div><div class="track ${T[o.by]}"><i id="fill"></i></div><button class="btn big tap ${T[o.by]}" data-act="tap">${o.k || 0} من ${o.n}<small>اضغط مع كل جواب صح</small></button><button class="btn" data-act="show">ما قدروا، خلصنا</button>`));
  if (fast && !o.show) return wrap(from + `<p class="q">${esc(q.q)}</p>` + (!o.go
    ? `<p>التحدي على ${esc(nm(o.team))}، ومعهم 10 ثواني بس.</p><button class="btn main big" data-act="go">جاهزين، ابدأ</button><div class="row center">${swapB}</div>`
    : `<div class="clock" id="clock"></div><div class="track ${T[o.team]}"><i id="fill"></i></div><button class="btn main big" data-act="show">خلصنا</button>`));
  if (bid || fast) { const ok = bid && (o.k || 0) >= o.n; return wrap(from + `<p class="q">${esc(q.q)}</p><div class="ans">${bid ? (ok ? `كفو! عدّوا ${o.n}` : `وصلوا ${o.k || 0} من ${o.n}، والنقاط للخصم`) : "نجحوا؟"}</div><b>مين ياخذ النقاط؟</b><div class="give">${[0, 1].map(i => `<button class="btn big ${T[i]}" data-act="give" data-i="${i}">${esc(nm(i))}</button>`).join("")}<button class="btn none" data-act="give" data-i="-1">ولا أحد</button></div>`); }
  const useful = kitOf(g, who).filter(k => !AIDS[k][2] && aidFits(k, q.c) && !(k === "mute" && o.phase));
  const sec = SECRET[q.c], word = sec && `<div class="ans">${esc(q.q)}</div>${q.a !== q.q ? `<p class="ban"><b>ممنوع تقول:</b> ${esc(q.a)}</p>` : ""}`;
  if (sec && (!o.go || o.look) && !o.show) return wrap(`<div class="from"><b>${pts}</b>${esc(q.c)}${o.dbl ? " (دبل)" : ""}</div>
  ${o.look ? `${word}<p>${sec}</p><button class="btn main big" data-act="${o.go ? "peek" : "go"}">${o.go ? "خبّ الكلمة" : "حفظتها، ابدأ الوقت"}</button>`
    : `<p class="q">عطوا الجوال لواحد من ${esc(nm(who))}</p><p>${sec}. الكلمة تطلع له لحاله، والباقين لا يناظرون.</p><button class="btn main big" data-act="peek">ورّني الكلمة</button>`}
  <div class="row center"><button class="btn" data-act="swap">بدّل الكلمة</button></div>${o.go ? '<div hidden><div id="clock"></div><i id="fill"></i></div>' : ""}`);
  return wrap(`<div class="from">${g.type === "cats" ? `<b>${pts}</b>${esc(q.c)}${o.dbl ? " (دبل)" : ""}` : `<b style="font-size:46px">${q.l}</b>جوابه يبدأ بهذا الحرف`}</div>
  ${sec ? (o.show ? word : `<p class="q">${sec}</p>`) : qText(q.q, o.show)}
  ${o.hint && !o.show ? `<p class="hint">${esc(hintOf(q.a))}</p>` : ""}${o.opts && !o.show ? `<div class="opts">${o.opts.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
  ${o.show ? `${sec ? "" : `<div class="ans">${esc(q.a)}</div>`}<b>مين جاوب صح؟</b><div class="give">${[0, 1].map(i => `<button class="btn big ${T[i]}" data-act="give" data-i="${i}">${esc(nm(i))}</button>`).join("")}<button class="btn none" data-act="give" data-i="-1">محد عرفها</button></div>`
    : `<div><b>${g.type === "cats" || o.phase ? "الفرصة عند " + esc(nm(who)) : "الأسرع يجاوب"}</b><div class="clock" id="clock"></div><div class="track ${g.type === "cats" || o.phase ? T[who] : ""}"><i id="fill"></i></div></div>
    <button class="btn main big" data-act="show">${sec ? "خلصنا، اكشف الكلمة" : "أظهر الجواب"}</button>
    <div class="row center">${g.type === "cats" ? `${useful.map(k => `<button class="btn ${T[who]}" data-act="aid" data-k="${k}" ${g.aids[who][k] ? "disabled" : ""}>${k === "two" && o.two ? "لهم جوابين" : k === "mute" && o.mute ? "الخصم ساكت" : AIDS[k][0]}</button>`).join("")}${o.phase || o.mute ? "" : `<button class="btn" data-act="pass">انقل للفريق الثاني</button>`}` : `<button class="btn" data-act="restart">أعد الوقت</button>`}
    ${sec ? `<button class="btn" data-act="peek">شوف الكلمة مرة ثانية</button>` : `<button class="btn" data-act="swap">بدّل السؤال</button>`}</div>`}
  ${q.ai ? '<p class="soft">هذا السؤال كتبه كلود</p>' : ""}`);
}

function render(top) {
  if (!V[S.view]) S.view = "home";
  $("#main").innerHTML = V[S.view](); $("#modal").innerHTML = modal();
  const open = !!$(".veil"); document.body.style.overflow = open ? "hidden" : ""; $("#main").inert = open;
  if (open) $(".sheet").focus({ preventScroll: true });
  if (top) scrollTo(0, 0);
  saveS(); tick();
}
function tick() {
  const o = S.game && S.game.open, c = $("#clock"); if (!o || !c) return;
  const ms = Math.max(0, o.end - Date.now()), s = Math.ceil(ms / 1000);
  c.textContent = s; c.className = "clock" + (s <= 10 ? " low" : ""); $("#fill").style.width = Math.min(100, ms / o.len / 10) + "%";
  if (!ms && !o.rang) { o.rang = true; beep(440, 330); if ([BID, FAST].includes(o.q.c) || o.mute) { o.show = true; render(); } else if (S.game.type === "cats" && !o.phase) toSecond(); else saveS(); }
}
setInterval(tick, 250);
const clock = (o, n) => { o.len = n; o.end = Date.now() + n * 1000; o.rang = false; };
function toSecond() { const o = S.game.open; o.phase = 1; o.look = false; o.two = false; clock(o, 30); render(); }

function openTile(id, x2) {
  const g = S.game, [ci, v] = id.split("-"), c = g.cats[ci], q = take({ c, v: +v }); if (!q) { render(); return noQ(`${c} ${v}`); }
  g.open = { q, tile: id, v: +v, team: g.turn, phase: 0, dbl: x2 || g.dbl === g.turn, steal: g.steal === g.turn }; clock(g.open, P.secs); render();
}
/* ---------- الأفعال ---------- */
const snap = () => { hist.push(JSON.stringify({ ...S.game, open: null })); if (hist.length > 30) hist.shift(); };
const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const noQ = where => toast(`خلصت الأسئلة الجديدة في ${where}. زيدوا أسئلة من الإعدادات، وما راح نكرر عليكم.`);
function newLetters() {
  const ok = lettersOk(); if (ok.length < 25) return null;
  // نقدّم الحروف اللي باقي فيها أسئلة أكثر عشان البنك يخلص بالتساوي
  return mix(mix(ok).sort((x, y) => count({ l: y }) - count({ l: x })).slice(0, 25));
}
function startGame(kind) {
  if (kind === "out") return startOut();
  if (kind === "feud") return startFeud();
  hist = [];
  if (kind === "cats") {
    if (S.pick.length !== 6 || !S.pick.every(catOk)) { S.kind = kind; S.view = "setup"; render(true); return; }
    S.game = { type: "cats", cats: [...S.pick], used: {}, score: [0, 0], turn: 0, dbl: null, steal: null, boxes: P.box ? mix(S.pick.flatMap((_, c) => [200, 400, 600].flatMap(v => [0, 1].map(k => `${c}-${v}-${k}`)))).slice(0, 2) : [], kit: (S.kit || [KIT, KIT]).map(k => [...k]), aids: [{}, {}], open: null };
  } else {
    const l = newLetters(); if (!l) { toast("باقي أقل من 25 حرف فيها أسئلة جديدة. زيدوا أسئلة للحروف من هنا."); S.view = "bank"; render(true); return; }
    S.game = { type: "hex", letters: l, b: Array(25).fill(0), wins: [0, 0], need: S.need, turn: 0, win: 0, open: null };
  }
  S.view = "play"; render(true);
}
const act = {
  async update() {
    const b = $("#upBtn"), t = b.querySelector("span"); b.disabled = true; t.textContent = "لحظة...";
    try {
      const urls = ["./", ...[...document.querySelectorAll("script[src],link[href='style.css']")].map(x => x.src || x.href)].map(u => new URL(u, location.href).href), stop = AbortSignal.timeout(20000);
      const olds = await Promise.all(urls.map(async u => { const h = await window.caches?.match(u); return h ? h.text() : ""; }));
      const news = await Promise.all(urls.map(async u => { const r = await fetch(u, { cache: "reload", signal: stop }); if (!r.ok) throw r; return r.text(); }));
      try { sessionStorage.setItem("majlis-up", olds.some((x, i) => x !== news[i]) ? "نزل التحديث الجديد" : "عندك آخر نسخة"); } catch {}
      location.reload();
    } catch { b.disabled = false; t.textContent = "تحديث"; toast("ما قدرنا نحدّث. تأكد من النت وجرب مرة ثانية."); }
  },
  async install() { const e = installEv; installEv = null; if (e) { e.prompt(); await e.userChoice; } render(); },
  home() { S.view = "home"; render(true); }, bank() { S.view = "bank"; render(true); }, settings() { S.view = "settings"; render(true); }, resume() { S.view = "play"; render(true); },
  setup(d) { S.kind = d.k; S.view = "setup"; render(true); },
  secs(d) { P.secs = +d.n; saveP(); render(); },
  boxes(d) { P.box = d.n === "1"; saveP(); render(); }, need(d) { S.need = +d.n; render(); },
  cat(d) { const i = S.pick.indexOf(d.c); if (i >= 0) S.pick.splice(i, 1); else if (S.pick.length < 6) S.pick.push(d.c); else return toast("اخترتوا 6، شيلوا وحدة أول"); render(); },
  jump(d) { const i = +d.i; if ((S.shut ||= []).includes(i)) { S.shut = S.shut.filter(x => x !== i); render(); } $("#sec" + i).scrollIntoView({ block: "start" }); },
  fold(d) { const i = +d.i, a = S.shut || []; S.shut = a.includes(i) ? a.filter(x => x !== i) : [...a, i]; render(); },
  rand() { S.pick = mix(E.CAT_NAMES.filter(catOk)).slice(0, 6); if (S.pick.length < 6) toast("باقي أقل من 6 فئات كاملة. زيدوا أسئلة من الإعدادات."); render(); },
  start() { startGame(S.kind); },
  refeud() { P.fr = (P.fr || 0) + 1; saveP(); render(); },
  buzz(d) { const g = S.game; g.turn = +d.i; g.stage = "face"; beep(784); render(true); $("#ftxt")?.focus({ preventScroll: true }); },
  ffix(d) { S.game.fix = d.i === "" ? null : +d.i; render(); },
  ffixto(d) {
    // جواب سرقة صح: البنك كله ينتقل. غيره: نقاط الجواب تنضاف لصاحبه
    const g = S.game, m = g.miss[g.fix], i = +d.i, p = FEUD[g.f].a[i].p * feudMul(g); g.up[i] = 2; m.ok = true; g.fix = null;
    if (m.st === "steal" && g.won !== m.t) { g.score[g.won] -= g.bank; g.won = m.t; g.bank += p; g.score[m.t] += g.bank; } else g.score[m.t] += p;
    beep(523, 784); render(); toast(`انضافت ${p} نقطة لـ ${nm(m.t)}`);
  },
  fnext() { const g = S.game; if (g.r < FROUNDS) { g.r++; feudRound(g); } else { g.stage = "over"; beep(523, 659, 784, 1047); } render(true); },
  padd() { P.players.push(""); saveP(); render(); $(`[data-p="${P.players.length - 1}"]`).focus(); }, pdel(d) { P.players.splice(+d.i, 1); saveP(); render(); }, salfa(d) { S.salfa = d.c; render(); },
  outnext() {
    const g = S.game, last = g.i === g.ps.length - 1;
    if (g.stage === "pass") g.stage = "see"; else if (g.stage === "see") { if (last) { g.stage = "ask"; g.i = 0; } else { g.stage = "pass"; g.i++; } }
    else if (g.stage === "ask") g.k++; else if (g.stage === "vpass") g.stage = "vote"; else if (g.stage === "reveal") g.stage = "guess";
    render(true);
  },
  outvote() { const g = S.game; g.stage = "vpass"; g.i = 0; g.votes = []; render(true); },
  outpick(d) { const g = S.game; g.votes[g.i] = +d.i; if (g.i === g.ps.length - 1) { g.stage = "reveal"; beep(523, 659, 784); } else { g.stage = "vpass"; g.i++; } render(true); },
  outguess(d) {
    const g = S.game, ok = g.opts[g.g = +d.i] === g.word, got = g.votes.filter((v, i) => i !== g.out && v === g.out).length;
    g.add = g.ps.map((_, i) => i !== g.out ? (g.votes[i] === g.out ? 100 : 0) : (ok ? 100 : 0) + (got * 2 < g.ps.length - 1 ? 100 : 0));
    g.pts = g.pts.map((x, i) => x + g.add[i]); g.stage = "done"; ok ? beep(523, 784) : beep(330, 262); render(true);
  },
  outagain() { startOut(S.game.pts); }, outsetup() { S.game = null; S.kind = "out"; S.view = "setup"; render(true); },
  outquit() { if (Date.now() - (act.q0 || 0) < 4000) { act.q0 = 0; return act.quit(); } act.q0 = Date.now(); toast("اضغط مرة ثانية عشان تنتهي اللعبة"); },
  tile(d) {
    const g = S.game; if (!(g.boxes || []).includes(d.id)) return openTile(d.id);
    const box = pickBox(g), t = g.turn; g.open = { box, tile: d.id, team: t };
    if (box === "aid") g.open.aid = mix(kitOf(g, t).filter(k => g.aids[t][k]))[0];
    render(); beep(523, 659, 784, 1047);
  },
  box() {
    const g = S.game, { box, tile, team: t, aid } = g.open; snap(); g.open = null; g.boxes = g.boxes.filter(x => x !== tile);
    if (box === "gift") { g.score[t] += 300; g.used[tile] = t + 1; g.turn = 1 - t; if (Object.keys(g.used).length === 36) g.over = true; return render(); }
    if (box === "steal") { g.score[t] += 200; g.score[1 - t] -= 200; }
    if (box === "swap") g.score.reverse();
    if (box === "aid") delete g.aids[t][aid];
    openTile(tile, box === "dbl");
  },
  cell(d) { const g = S.game, i = +d.i; if (g.b[i] || g.win) return; const q = take({ l: g.letters[i] }); if (!q) return noQ("حرف " + g.letters[i]); g.open = { q, i, team: g.turn, phase: 0 }; clock(g.open, P.secs); render(); },
  peek() { const o = S.game.open; o.look = !o.look; render(); }, go() { const o = S.game.open; o.go = true; o.look = false; clock(o, o.q.c === FAST ? 10 : P.secs); render(); },
  bidn(d) { const o = S.game.open; o.n = Math.max(1, Math.min(60, (o.n || 3) + +d.n)); render(); },
  bid(d) { const o = S.game.open; o.n ||= 3; o.by = +d.i; o.k = 0; act.go(); },
  tap() { const o = S.game.open; o.k = (o.k || 0) + 1; if (o.k >= o.n) { o.show = true; beep(523, 784); } render(); },
  kit(d) { const a = S.kit[+d.i]; if (a.includes(d.k)) S.kit[+d.i] = a.filter(x => x !== d.k); else if (a.length < 3) a.push(d.k); else return toast("شيلوا وحدة أول، لكل فريق 3 بس"); render(); },
  arm(d) { const g = S.game, i = +d.i; g[d.k] = g[d.k] === i ? null : i; render(); },
  aid(d) {
    const g = S.game, o = g.open, k = d.k, w = o.phase ? 1 - o.team : o.team; if (g.aids[w][k]) return; g.aids[w][k] = true;
    if (k === "more" || k === "call") clock(o, Math.max(0, o.end - Date.now()) / 1000 + (k === "call" ? 60 : 30)); else o[k] = k === "opts" ? optsOf(o.q) : true;
    render();
  },
  show() { S.game.open.show = true; render(); }, pass() { toSecond(); }, restart() { clock(S.game.open, P.secs); render(); },
  swap() { const o = S.game.open, q = take(o.q.l ? { l: o.q.l } : { c: o.q.c, v: o.v }); if (!q) return noQ(o.q.l ? "حرف " + o.q.l : `${o.q.c} ${o.v}`); o.q = q; o.phase = 0; o.look = o.go = o.hint = false; o.opts = null; o.n = o.k = 0; clock(o, P.secs); render(); },
  give(d) {
    const g = S.game, o = g.open, i = +d.i; snap(); g.open = null;
    if (g.type === "cats") {
      g.used[o.tile] = i + 1; if (g.dbl === o.team) { g.aids[o.team].dbl = true; g.dbl = null; } if (o.steal) { g.aids[o.team].steal = true; g.steal = null; if (i === o.team) g.score[1 - i] -= o.v * (o.dbl ? 2 : 1); }
      if (i >= 0) { g.score[i] += o.v * (o.dbl && i === o.team ? 2 : 1); beep(523, 784); }
      g.turn = 1 - o.team; if (Object.keys(g.used).length === 36) { g.over = true; beep(523, 659, 784, 1047); }
    } else if (i >= 0) {
      g.b[o.i] = i + 1; g.turn = i; beep(523, 784);
      if (E.winPath(g.b, i + 1)) { g.win = i + 1; g.wins[i]++; if (g.wins[i] >= g.need) g.over = true; beep(523, 659, 784, 1047); }
    } else g.turn = 1 - g.turn;
    render();
  },
  next() { const g = S.game, l = newLetters(); if (!l) { g.over = true; toast("ما بقى أسئلة تكفي جولة ثانية بدون تكرار، فانتهت اللعبة."); return render(); } hist = []; g.turn = 2 - g.win; g.letters = l; g.b = Array(25).fill(0); g.win = 0; render(true); },
  adj(d) { snap(); S.game.score[d.i] += +d.n; render(); },
  turn() { snap(); S.game.turn = 1 - S.game.turn; S.game.dbl = null; render(); },
  undo() { if (!hist.length) return toast("ما فيه شي تتراجعون عنه"); S.game = JSON.parse(hist.pop()); render(); },
  end() { snap(); S.game.over = true; render(); },
  again() { const k = S.game.type; S.game = null; S.kind = k; S.view = "setup"; render(true); }, quit() { S.game = null; act.home(); },
  reset() { if (!resetArm) { resetArm = true; render(); setTimeout(() => { resetArm = false; if (S.view === "bank") render(); }, 5000); return; } resetArm = false; P.epoch++; seen = new Set(); saveP(); render(); toast("انمسح السجل"); },
  async gen() {
    const [k, n] = draft.t.split(":"), v = +draft.v, w = k === "l" ? { l: n } : { c: n, v }; busy = true; render();
    try {
      const old = bank().filter(q => k === "l" ? q.l === n : q.c === n).map(q => q.a).slice(-250);
      const r = await sampler.json(`اكتب 10 أسئلة مسابقات عربية ${k === "l" ? `كل جواب يبدأ بحرف "${n}" (تجاهل ال التعريف)` : `في فئة "${n}" بصعوبة ${v === 200 ? "سهلة" : v === 400 ? "متوسطة" : "صعبة"}`}. لجمهور عائلي سعودي. كل سؤال له جواب واحد قصير ومؤكد وثابت لا يتغير مع الوقت، ولا تكتب معلومة لست متأكداً منها. لا يظهر الجواب في نص السؤال. هذه الأجوبة مستخدمة فلا تكررها: ${old.join("، ")}. أرجع JSON فقط: [{"q":"السؤال","a":"الجواب"}]`);
      const n0 = P.extra.length, fresh = [];
      for (const x of Array.isArray(r) ? r : []) {
        if (!x || typeof x.q !== "string" || typeof x.a !== "string" || !x.q.trim() || !x.a.trim() || x.q.length > 300 || x.a.length > 100) continue;
        const q = { ...w, q: x.q.trim(), a: x.a.trim(), ai: 1 };
        if (k === "l" && !E.startsWith(q.a, n) || E.isDup(bank(), q)) continue; P.extra.push(q); fresh.push(q);
      }
      saveP(); pushExtra(fresh); toast(P.extra.length > n0 ? `انضاف ${fresh.length} سؤال جديد إلى ${k === "l" ? "حرف " + n : n + " " + v}` : "كل الأسئلة طلعت مكررة أو ناقصة، جربوا مرة ثانية");
    } catch (e) { if (e && e.code === "not_granted") sampler = null; toast(e && e.code === "rate_limited" ? "وصلتوا الحد، جربوا بعد شوي" : "ما قدر كلود يكتب الأسئلة هالمرة"); }
    busy = false; if (S.view === "bank") render();
  }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b && !b.disabled) act[b.dataset.act](b.dataset); });
document.addEventListener("keydown", e => { const c = e.target.closest && e.target.closest(".cell[tabindex]"); if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act.cell(c.dataset); } });
document.addEventListener("input", e => { const t = e.target; if (t.id === "n0" || t.id === "n1") { const i = +t.id[1]; P.names[i] = t.value.trim(); saveP(); } if (t.id === "ftxt") { S.game.txt = t.value; saveS(); } if (t.dataset.p) { P.players[+t.dataset.p] = t.value.trim(); saveP(); } if (/^f[tvqa]$/.test(t.id)) draft[t.id[1]] = t.value; });
document.addEventListener("change", e => { if (e.target.id === "ft") render(); });
document.addEventListener("submit", e => {
  e.preventDefault(); if (e.target.id === "feudf") return feudAnswer($("#ftxt").value.trim());
  const [k, n] = draft.t.split(":"), q = { ...(k === "l" ? { l: n } : { c: n, v: +draft.v }), q: draft.q.trim(), a: draft.a.trim() };
  if (!q.q || !q.a) return toast("اكتب السؤال والجواب");
  if (k === "l" && !E.startsWith(q.a, n)) return toast(`الجواب لازم يبدأ بحرف ${n}`);
  if (E.isDup(bank(), q)) return toast("هذا السؤال أو جوابه موجود من قبل في نفس المكان");
  P.extra.push(q); saveP(); pushExtra([q]); draft.q = draft.a = ""; render(); toast("انضاف سؤالك");
});

/* ---------- مزامنة خاصة بين أجهزة نفس الحساب (داخل Claude فقط) ---------- */
let db = null, base = "", syncT, syncing = false, again = false;
function syncSoon() { clearTimeout(syncT); if (db) syncT = setTimeout(sync, 1200); }
async function sync() {
  if (!db) return; if (syncing) { again = true; return; } syncing = true;
  try {
    const ref = db.doc(base + "/seen"), s = await ref.get(), d = s.exists ? s.data() : { epoch: 0, ids: [] };
    if (!s.metadata?.fromCache) {
      const n0 = seen.size, e0 = P.epoch;
      if (d.epoch > P.epoch) { P.epoch = d.epoch; seen = new Set(d.ids); } else if (d.epoch === P.epoch) d.ids.forEach(i => seen.add(i));
      if (seen.size !== n0 || P.epoch !== e0) { P.seen = [...seen]; store(KEY, P); if (S.view === "home" || S.view === "setup" && !document.activeElement?.matches("input")) render(); }
      if (P.epoch > d.epoch || seen.size > d.ids.length) await ref.set({ epoch: P.epoch, ids: [...seen] });
    }
  } catch {} syncing = false; if (again) { again = false; syncSoon(); }
}
async function pushExtra(qs) { if (db && qs.length) try { await db.doc(base + "/x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)).set({ qs }); } catch {} }
async function connect() {
  const c = window.claude; if (!c || !c.use) return;
  c.use("sample").then(s => { sampler = s; if (s && S.view === "bank") render(); }).catch(() => {});
  try {
    const [d, u] = await Promise.all([c.use("db"), c.use("user")]), id = d && u && await u.id(); if (!id) return;
    base = "data/users/" + id; const all = await d.collection(base).get(), have = [];
    all.docs.forEach(x => { const v = x.data(); if (Array.isArray(v.qs)) have.push(...v.qs); });
    const mine = P.extra.filter(q => !have.some(h => E.make(h).id === E.make(q).id));
    have.forEach(q => { if (q && q.q && q.a && !E.isDup(bank(), q)) P.extra.push(q); });
    db = d; store(KEY, P); await sync(); if (!all.metadata?.fromCache) pushExtra(mine);
  } catch {}
}
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEv = e; if (S.view === "home") render(); });
addEventListener("appinstalled", () => { installEv = null; if (S.view === "home") render(); });
if (!inClaude) {
  $("#upBtn").hidden = false;
  try { const m = sessionStorage.getItem("majlis-up"); if (m) { sessionStorage.removeItem("majlis-up"); toast(m); } } catch {}
  navigator.serviceWorker?.register("sw.js").catch(() => {});
  navigator.storage?.persist?.().catch(() => {}); // عشان المتصفح ما يمسح سجل الأسئلة
}
render(); connect();
}
