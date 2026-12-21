/* Omar Trading – settings: font size, display currency, monthly AI spending limit. */
{
const {$, store} = OT;
const X = OTX;
const cents = v => Math.round(v * 100) + ' سنت';

/* ---------- font size ---------- */
function applyFs(f) { document.documentElement.dataset.fs = f === 'm' ? '' : f; $('fsz').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); }
applyFs(store.get('fs', 'm'));
$('fsz').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; store.set('fs', b.dataset.f); applyFs(b.dataset.f); });

/* ---------- display currency ---------- */
function ccyBtns() { $('ccys').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === OT.ccy())); }
ccyBtns();
$('ccys').addEventListener('click', e => {
  const b = e.target.closest('[data-c]'); if (!b) return;
  store.set('ccy', b.dataset.c); ccyBtns();
  dispatchEvent(new HashChangeEvent('hashchange'));   // redraw the page that is open with the new currency
});

/* ---------- paper trading tab on/off ---------- */
function applyPP() {
  const on = !!store.get('ppOn', false);
  $('ppon').checked = on; $('v-pp').hidden = !on; $('ppshort').hidden = !on;
}
applyPP();
$('ppon').addEventListener('change', () => { store.set('ppOn', $('ppon').checked); applyPP(); if (!$('ppon').checked && location.hash === '#paper') location.hash = 'home'; });

/* ---------- monthly AI spending limit ---------- */
function limUI() {
  const lim = +store.get('aiLim', 0), sp = X.monthSpent().spent;
  $('ailim').value = String(lim);
  $('limbar').style.width = lim ? Math.min(100, sp / lim * 100).toFixed(0) + '%' : '0';
  $('limbar').parentElement.classList.toggle('low', lim > 0 && sp >= lim * .8);
  $('limbar').parentElement.hidden = !lim;
  $('limst').textContent = `صرفت هذا الشهر تقريباً ${cents(sp)}` + (lim ? ` من حدك ${cents(lim)}.` + (sp >= lim ? ' وصلت الحد، والمحلل والترجمة متوقفين لين الشهر الجاي أو ترفع الحد.' : '') : '. حدد سقف عشان المحلل يوقف تلقائياً إذا وصله.');
  const n = $('limnote'); if (n) n.textContent = lim ? `هذا الشهر: ${cents(sp)} من حدك ${cents(lim)}` : '';
}
$('ailim').addEventListener('change', () => { store.set('aiLim', +$('ailim').value); limUI(); });
X.limUI = limUI;
$('gear').addEventListener('click', limUI);
const note = document.createElement('p'); note.className = 'sub'; note.id = 'limnote'; $('balnote')?.after(note);
limUI();
}
