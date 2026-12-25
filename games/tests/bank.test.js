// node --test games/tests  : يفحص بنك الأسئلة ومنطق عدم التكرار
const test = require("node:test"), assert = require("node:assert");
const E = require("../engine.js");
const all = E.BANK;
test("كل سؤال مكتمل وبصمته فريدة", () => {
  for (const q of all) assert.ok(q.q && q.a, JSON.stringify(q));
  assert.equal(new Set(all.map(q => q.id)).size, all.length);
});
test("ثمانية أسئلة لكل مستوى ولكل حرف", () => {
  for (const c of E.CAT_NAMES) for (const v of [200, 400, 600]) assert.equal(all.filter(q => q.c === c && q.v === v).length, 8, c + v);
  for (const l of E.ABC) assert.equal(all.filter(q => q.l === l).length, 8, l);
});
test("جواب كل حرف يبدأ بحرفه وبدون تكرار جواب", () => {
  for (const q of all.filter(q => q.l)) assert.ok(E.startsWith(q.a, q.l), q.l + ": " + q.a);
  const s = all.filter(q => q.l).map(q => E.norm(q.a)); assert.equal(new Set(s).size, s.length);
});
test("نص السؤال لا يكشف الجواب", () => {
  for (const q of all.filter(q => q.l)) assert.ok(!E.norm(q.q).split(" ").includes(E.norm(q.a)), q.q);
});
test("السحب لا يكرر أبداً حتى ينتهي البنك ثم يرجع فاضي", () => {
  const seen = new Set(); let n = 0;
  for (const c of E.CAT_NAMES) for (const v of [200, 400, 600]) for (let q; (q = E.draw(all, seen, { c, v })); n++) { assert.ok(!seen.has(q.id)); seen.add(q.id); }
  for (const l of E.ABC) for (let q; (q = E.draw(all, seen, { l })); n++) { assert.ok(!seen.has(q.id)); seen.add(q.id); }
  assert.equal(n, all.length); assert.equal(E.draw(all, seen, { l: "ب" }), null);
});
test("السؤال المضاف المكرر ينرفض", () => {
  assert.ok(E.isDup(all, { l: "ت", q: "شيء جديد", a: "تمر" }));
  assert.ok(E.isDup(all, { c: "جغرافيا", v: 200, q: "ما عاصمة اليابان", a: "طوكيو" }));
  assert.ok(!E.isDup(all, { l: "ت", q: "فاكهة حمراء أو خضراء", a: "تفاح" }));
});
test("الفوز في لوحة الحروف: أ من فوق لتحت، ب من الجنب للجنب", () => {
  const b = Array(25).fill(0); assert.equal(E.winPath(b, 1), null);
  [2, 7, 12, 17, 22].forEach(i => b[i] = 1); assert.ok(E.winPath(b, 1)); assert.equal(E.winPath(b, 2), null);
  const h = Array(25).fill(0); [10, 11, 12, 13, 14].forEach(i => h[i] = 2); assert.ok(E.winPath(h, 2)); assert.equal(E.winPath(h, 1), null);
  const g = Array(25).fill(0); [0, 6, 12, 18, 24].forEach(i => g[i] = 1); assert.equal(E.winPath(g, 1), null);
});
test("سوالف برا السالفة فريدة وتكفي 8 خيارات", () => {
  const { SALFA } = require("../words.js"), s = {};
  for (const [c, l] of Object.entries(SALFA)) { assert.ok(l.length >= 30, c + l.length); for (const w of l) { assert.ok(w && !s[w], "مكرر: " + w); s[w] = 1; } }
});
test("وش قالوا؟: كل جواب وكلماته ترجع لنفس الخانة", () => {
  global.E = E; const { FEUD, feudMatch } = require("../feud.js");
  assert.equal(new Set(FEUD.map(f => f.q)).size, FEUD.length);
  for (const f of FEUD) { assert.equal(f.a.length, 6, f.q); f.a.forEach((a, i) => { for (const k of [a.t, ...a.k]) assert.equal(feudMatch(k.replace("+", " "), f.a), i, f.q + " " + k); }); }
});
