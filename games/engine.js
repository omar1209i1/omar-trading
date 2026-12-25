/* منطق اللعبة بدون واجهة: البنك، السحب بدون تكرار، وفحص الفوز. */
(function (root) {
  const C = root.CATS_DATA || { ...require("./questions.js").CATS, ...require("./questions2.js").CATS2, ...require("./questions3.js").CATS3, ...require("./questions4.js").CATS4, ...require("./questions5.js").CATS5 }, L = root.LETTERS_DATA || require("./letters.js").LETTERS;
  const norm = s => String(s).replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").map(w => w.length > 3 ? w.replace(/^ال/, "") : w).join(" ");
  const hash = s => { let h = 5381, g = 52711; for (const ch of s) { const k = ch.codePointAt(0); h = (h * 33 ^ k) >>> 0; g = (g * 31 + k) >>> 0; } return h.toString(36) + g.toString(36); };
  const pic = s => (s.match(/[\p{Extended_Pictographic}\p{RI}]/gu) || []).join(""); // الإيموجي جزء من البصمة
  const idOf = q => hash(norm(q.q) + pic(q.q));
  const make = q => ({ ...q, id: idOf(q) });
  const lines = t => t.trim().split("\n").map(x => { const i = x.lastIndexOf("|"); if (i < 0) return { q: x.trim(), a: x.trim() }; return { q: x.slice(0, i).trim(), a: x.slice(i + 1).trim() }; });
  const ABC = Object.keys(L), CAT_NAMES = Object.keys(C), BANK = [];
  for (const c of CAT_NAMES) C[c].forEach((t, i) => lines(t).forEach(x => BANK.push(make({ ...x, c, v: (i + 1) * 200 }))));
  for (const l of ABC) lines(L[l]).forEach(x => BANK.push(make({ ...x, l })));

  const fits = (q, w) => w.l ? q.l === w.l : q.c === w.c && (!w.v || q.v === w.v);
  const left = (bank, seen, w) => bank.filter(q => fits(q, w) && !seen.has(q.id));
  // يرجع سؤالاً لم يُعرض من قبل، أو null إذا خلصت. ما يرجّع سؤالاً مكرراً أبداً.
  const draw = (bank, seen, w) => { const p = left(bank, seen, w); return p.length ? p[Math.floor(Math.random() * p.length)] : null; };
  const startsWith = (a, l) => { const s = String(a).replace(/[\u064B-\u0652]/g, "").replace(/[أإآٱ]/g, "ا").trim(); return s.replace(/^ال/, "")[0] === l || s[0] === l; };
  const SAME = ["صح ولا خطأ", "ركّز شوي", "حساب سريع"]; // فئات جوابها يتكرر طبيعياً
  const isDup = (bank, q) => { const id = idOf(q), a = norm(q.a); return bank.some(x => x.id === id || (q.l ? x.l === q.l && norm(x.a) === a : x.c === q.c && !SAME.includes(q.c) && norm(x.a) === a)); };

  const N = 5;
  const near = i => { const r = Math.floor(i / N), c = i % N, o = r % 2; return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]].filter(([y, x]) => y >= 0 && y < N && x >= 0 && x < N).map(([y, x]) => y * N + x); };
  // الفريق 1 يوصل فوق بتحت، والفريق 2 يوصل الجنبين. يرجع المسار أو null.
  function winPath(b, t) {
    const start = [], end = i => t === 1 ? i >= N * (N - 1) : i % N === N - 1, from = {};
    for (let k = 0; k < N; k++) { const i = t === 1 ? k : k * N; if (b[i] === t) { start.push(i); from[i] = -1; } }
    for (let i; (i = start.shift()) !== undefined;) {
      if (end(i)) { const p = []; for (let j = i; j !== -1; j = from[j]) p.push(j); return p; }
      for (const j of near(i)) if (b[j] === t && !(j in from)) { from[j] = i; start.push(j); }
    }
    return null;
  }
  const api = { BANK, ABC, CAT_NAMES, norm, make, left, draw, startsWith, isDup, winPath, N };
  if (typeof module !== "undefined") module.exports = api; else root.E = api;
})(typeof window !== "undefined" ? window : { });
