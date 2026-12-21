/* Omar Trading – "about the company": what the company is and what it does, plus key facts. */
{
const {$, esc, store} = OT;
const X = OTX;
let ABOUT = null, aboutP = null;
const loadAbout = () => aboutP ||= fetch('data/about.json?v=' + (window.OTV || '')).then(r => r.json()).then(j => ABOUT = j).catch(() => ABOUT = {});

const CTRY = {US: 'أمريكا', CA: 'كندا', GB: 'بريطانيا', NL: 'هولندا', JP: 'اليابان', CN: 'الصين', TW: 'تايوان', DE: 'ألمانيا', FR: 'فرنسا', CH: 'سويسرا', DK: 'الدنمارك', IE: 'أيرلندا', IL: 'إسرائيل', IN: 'الهند', BR: 'البرازيل', SG: 'سنغافورة', AR: 'الأرجنتين', UY: 'الأوروغواي', KY: 'جزر كايمان', BM: 'برمودا', HK: 'هونغ كونغ', JE: 'جيرسي', LU: 'لوكسمبورغ', SE: 'السويد', ES: 'إسبانيا', IT: 'إيطاليا', AU: 'أستراليا', KR: 'كوريا الجنوبية', MX: 'المكسيك'};

function big(v) {
  if (v == null || !isFinite(v)) return '—';
  const sar = OT.ccy?.() === 'SAR', a = Math.abs(v) * (sar ? OT.RATE : 1);
  const [n, u] = a >= 1e12 ? [a / 1e12, 'تريليون'] : a >= 1e9 ? [a / 1e9, 'مليار'] : [a / 1e6, 'مليون'];
  const num = (v < 0 ? '-' : '') + (sar ? '' : '$') + n.toFixed(n >= 100 ? 0 : 1);
  return `<span class="n">${num}</span> ${u}${sar ? ' ر.س' : ''}`;
}
const secOf = s => { for (const [k, l] of Object.entries(SECTORS)) if (l.some(e => e[0] === s)) return k; return ''; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

async function drawAbout(sym) {
  const box = $('about'); if (!box) return;
  if (box.dataset.s !== sym) { box.hidden = true; box.dataset.s = sym; }
  const fund = FUNDS[sym];
  await loadAbout();
  if (OT.cur !== sym) return;
  let p = {};
  if (!fund) try { p = await OT.cached('p_' + sym, () => OT.fh('/stock/profile2', {symbol: sym}), 7 * 864e5) || {}; } catch {}
  if (OT.cur !== sym) return;
  const f = OT.FUND?.f?.[sym] || {};
  const name = OT.arName(sym, p.name);
  let desc = ABOUT[sym];
  if (!desc && fund) desc = `${fund[0]}: صندوق مؤشرات متداول (ETF) تشتري فيه سلة شركات بسهم واحد، بدل ما تشتري كل شركة لحالها.${fund[1] ? ' مصنّف كصندوق متوافق مع الشريعة حسب الجهة المصدرة.' : ''}`;
  if (!desc && p.finnhubIndustry) desc = `شركة تعمل في مجال ${p.finnhubIndustry}.`;
  if (!desc) { box.hidden = true; return; }

  const rows = [];
  const sec = secOf(sym);
  if (sec) rows.push(['القطاع', esc(sec)]);
  if (p.finnhubIndustry) rows.push(['المجال', `<span dir="ltr">${esc(p.finnhubIndustry)}</span>`]);
  if (p.country) rows.push(['البلد', esc(CTRY[p.country] || p.country)]);
  if (p.ipo) rows.push(['الإدراج في السوق', `<span class="n">${esc(p.ipo.slice(0, 4))}</span>`]);
  if (p.exchange) rows.push(['البورصة', `<span dir="ltr">${esc(/NASDAQ/i.test(p.exchange) ? 'NASDAQ' : /NEW YORK/i.test(p.exchange) ? 'NYSE' : p.exchange)}</span>`]);
  if (p.marketCapitalization) rows.push(['القيمة السوقية', big(p.marketCapitalization * 1e6)]);
  if (f.rev) {
    const g = f.rev1 ? (f.rev / f.rev1 - 1) * 100 : null;
    rows.push(['الإيرادات السنوية', big(f.rev) + (g != null ? ` <small class="n ${g >= 0 ? 'up' : 'dn'}" title="النمو عن السنة قبلها">${OT.sign(g)}</small>` : '')]);
  }
  if (f.ni != null && f.rev) { rows.push(['صافي الربح', big(f.ni)]); rows.push(['هامش الربح', `<span class="n">${(f.ni / f.rev * 100).toFixed(1)}%</span> من كل مبيعاتها`]); }
  if (f.divs?.length) { const y = f.divs.slice(-4).reduce((a, d) => a + d[1], 0); if (f.close) rows.push(['التوزيعات', `<span class="n">${(y / f.close * 100).toFixed(2)}%</span> سنوياً تقريباً`]); }
  else if (f.rev && !fund) rows.push(['التوزيعات', 'لا توزع أرباح نقدية']);
  const site = p.weburl && host(p.weburl);
  if (site) rows.push(['الموقع', `<a href="${esc(p.weburl)}" target="_blank" rel="noopener" dir="ltr">${esc(site)}</a>`]);

  box.innerHTML = `<div class="abh">${p.logo ? `<img src="${esc(p.logo)}" alt="" loading="lazy">` : '<span class="abi">🏢</span>'}<div><h3>عن الشركة</h3><small>${esc(name)} · <span class="n">${esc(sym)}</span></small></div></div>
<p class="abd">${esc(desc)}</p>
${rows.length ? `<dl class="abf">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
<small class="sub">وصف مختصر للتعريف بالشركة فقط، وليس توصية بالشراء أو البيع.</small>`;
  box.querySelector('.abh img')?.addEventListener('error', e => { e.target.outerHTML = '<span class="abi">🏢</span>'; });
  box.hidden = false;
}

const pCo = X.co;
X.co = sym => { pCo?.(sym); drawAbout(sym); };
X.about = drawAbout;
loadAbout();
}
addEventListener('hashchange', () => { const b = document.getElementById('about'), h = decodeURIComponent(location.hash.slice(1)).toUpperCase(); if (b && b.dataset.s !== h) b.hidden = true; });
