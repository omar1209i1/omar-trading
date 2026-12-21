/* قارئ رسائل البنوك (الراجحي، برق، وغيرها): يطلع المبلغ والتاجر والنوع والتاريخ من نص الرسالة */
(function (root) {
  'use strict';

  var DIG = { '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
              '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9' };

  function norm(s) {
    return String(s || '')
      .replace(/[٠-٩۰-۹]/g, function (d) { return DIG[d]; })
      .replace(/٫/g, '.').replace(/٬/g, ',')
      .replace(/[\ufdfc\u20c1]/g, ' SAR ')
      .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
      .replace(/\r\n?/g, '\n')
      .replace(/[ \t\u00a0]+/g, ' ')
      .trim();
  }

  function num(s) { return parseFloat(String(s).replace(/,/g, '')); }

  var CUR = '(SAR|SR|USD|EUR|GBP|AED|KWD|BHD|QAR|OMR|EGP|JOD|TRY|ر\\.?\\s?س\\.?|ريال(?:\\s?سعودي)?|دولار|درهم)';
  var NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
  var SKIP = /(رصيد|الرصيد|المتاح|متاح|balance|avail|limit|الحد|رسوم|fee|vat|ضريبة|نقاط|points|cashback|كاش باك)[^\n\d]{0,14}$/i;

  function curCode(c) {
    if (!c) return 'SAR';
    c = c.toUpperCase();
    if (/^(SAR|SR)$/.test(c) || /ر|ريال/.test(c)) return 'SAR';
    if (/دولار/.test(c)) return 'USD';
    if (/درهم/.test(c)) return 'AED';
    return c;
  }

  // يرجع كل المبالغ المكتوبة جنب عملة، مع موقعها، بعد استبعاد الرصيد والرسوم
  function amounts(t) {
    var out = [], m;
    var a = new RegExp(CUR + '\\s*[:：]?\\s*' + NUM, 'gi');
    var b = new RegExp(NUM + '\\s*' + CUR, 'gi');
    while ((m = a.exec(t))) out.push({ i: m.index, v: num(m[2]), c: curCode(m[1]) });
    while ((m = b.exec(t))) out.push({ i: m.index, v: num(m[1]), c: curCode(m[2]) });
    out.sort(function (x, y) { return x.i - y.i; });
    var seen = {};
    return out.filter(function (x) {
      if (seen[x.i]) return false; seen[x.i] = 1;
      var before = t.slice(Math.max(0, x.i - 22), x.i);
      // السطر الحالي فقط
      before = before.slice(before.lastIndexOf('\n') + 1);
      return x.v > 0 && !SKIP.test(before);
    });
  }

  function labeledAmount(t) {
    var re = new RegExp('(?:^|\\n|\\s)(?:مبلغ(?:\\s*العملية)?|المبلغ|بمبلغ|Amount|Amt)\\s*[:：]?\\s*(?:' + CUR + '\\s*)?' + NUM + '(?:\\s*' + CUR + ')?', 'i');
    var m = re.exec(t);
    if (!m) return null;
    return { v: num(m[2]), c: curCode(m[1] || m[3]) };
  }

  function pickAmount(t) {
    var lab = labeledAmount(t);
    var list = amounts(t);
    var sar = list.filter(function (x) { return x.c === 'SAR'; });
    if (lab && lab.c !== 'SAR' && sar.length) {
      // عملية بعملة أجنبية ومعها المقابل بالريال
      return { amount: sar[0].v, currency: 'SAR', orig: lab.v, origCur: lab.c };
    }
    if (lab) return { amount: lab.v, currency: lab.c };
    if (list.length) {
      var f = list[0];
      if (f.c !== 'SAR' && sar.length) return { amount: sar[0].v, currency: 'SAR', orig: f.v, origCur: f.c };
      return { amount: f.v, currency: f.c };
    }
    return null;
  }

  function cleanName(s) {
    if (!s) return '';
    s = s.split('\n')[0]
      .replace(/\s+(?:في|on|بتاريخ|date|بقيمة|بمبلغ|amount|المبلغ|via|عبر|من بطاقة|using)(?=[\s:.]|$).*$/i, '')
      .replace(/\s*\d{1,4}[-/]\d{1,2}[-/]\d{1,4}.*$/, '')
      .replace(/^[\s:：\-–]+|[\s:：\-–،,]+$/g, '')
      .replace(/\s{2,}/g, ' ');
    if (/^\d+$/.test(s)) return '';
    return s.slice(0, 60);
  }

  function field(t, labels) {
    var res = [new RegExp('(?:^|\\n|\\s)(?:' + labels + ')\\s*[:：]\\s*([^\\n]+)', 'gi'),
               new RegExp('(?:^|\\s)(?:' + labels + ')\\s+([^\\n]+)', 'gi')];
    for (var k = 0; k < res.length; k++) {
      var m;
      while ((m = res[k].exec(t))) { var v = cleanName(m[1]); if (v) return v; }
    }
    return '';
  }

  function merchant(t, type) {
    var m = field(t, 'لدى|لدي|عند|التاجر|المتجر|اسم التاجر|مكان السحب|Merchant|At|Store|Shop|Location');
    if (m) return m;
    if (type === 'transfer' || type === 'income') {
      m = field(t, 'إلى|الى|المستفيد|To|Beneficiary') || field(t, 'من|From|Sender|المرسل');
      if (m) return m;
    }
    var s = /(?:purchase|payment|paid|شراء)[^\n]*?\b(?:at|from|لدى)\s+([^\n]+)/i.exec(t);
    return s ? cleanName(s[1]) : '';
  }

  function detectType(t) {
    if (/استرداد|مسترد|إرجاع|ارجاع|refund|revers|عكس/i.test(t)) return 'refund';
    if (/سحب|ATM|صراف|withdraw/i.test(t)) return 'withdrawal';
    if (/(?:حوالة|تحويل)\s*(?:وارد|واردة|داخلي وارد)|إيداع|ايداع|راتب|deposit|credited|received|استلام|استلمت|أضيف|اضيف|إضافة رصيد|incoming/i.test(t)) return 'income';
    if (/سداد|فاتورة|sadad|bill/i.test(t)) return 'bill';
    if (/شحن(?:\s*ال)?\s*محفظ|top.?up|تعبئة/i.test(t)) return 'transfer';
    if (/شراء|purchase|POS|نقاط البيع|مدفوعات|دفع|paid|payment|apple pay|ابل باي|mada|مدى|اونلاين|أونلاين|انترنت|إنترنت|online|e-?commerce/i.test(t)) return 'purchase';
    if (/حوالة|تحويل|transfer|sent to|أرسلت/i.test(t)) return 'transfer';
    if (/خصم|debited|deducted|مدين/i.test(t)) return 'purchase';
    return 'purchase';
  }

  function detectSource(t, sender) {
    var s = (sender || '') + ' ' + t;
    if (/راجحي|rajhi/i.test(s)) return 'rajhi';
    if (/برق|barq/i.test(s)) return 'barq';
    return '';
  }

  /* بطاقات محفظة أبل: يعرف البنك من اسم البطاقة */
  function walletCard(t) {
    var m = /(?:^|\n)\s*البطاقة\s*[:：]?\s*([^\n]+)/.exec(t);
    return m ? m[1].trim().slice(0, 40) : '';
  }
  function cardSource(name, rules) {
    if (!name) return '';
    if (rules && rules[name]) return rules[name];
    if (/barq|برق|riyal\s*symbol/i.test(name)) return 'barq';
    if (/rajhi|راجحي|classic\s*debit|infinite\s*credit|cashback\s*digital/i.test(name)) return 'rajhi';
    if (/urpay|يور\s*باي|visitor/i.test(name)) return 'urpay';
    if (/stc|اس تي سي/i.test(name)) return 'stc';
    return '';
  }

  function detectCard(t) {
    var m = /(?:بطاقة|البطاقة|Card|By|من)\s*[:：]?\s*\*{0,4}(\d{4})(?:\s*[;؛,]\s*([^\n]+))?/i.exec(t);
    if (!m) return '';
    var label = (m[2] || '').trim().slice(0, 30);
    return '••' + m[1] + (label ? ' ' + label : '');
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function detectDate(t, now) {
    now = now || new Date();
    var m = /(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})(?:[ T،,]+(?:at\s+)?(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM|ص|م)?)?/i.exec(t);
    var d = null;
    if (m) {
      var a = +m[1], b = +m[2], c = +m[3], sep = /\//.test(m[0]) ? '/' : '-';
      var y, mo, da;
      if (m[1].length === 4) { y = a; mo = b; da = c; }
      else if (m[3].length === 4) { y = c; mo = b; da = a; }
      else if (a > 31) { y = 2000 + a; mo = b; da = c; }
      else if (c > 31) { y = 2000 + c; mo = b; da = a; }
      else if (sep === '-') { y = 2000 + a; mo = b; da = c; }
      else { y = 2000 + c; mo = b; da = a; }
      if (y < 100) y += 2000;
      var h = m[4] ? +m[4] : 12, mi = m[5] ? +m[5] : 0;
      if (m[6] && /PM|م/i.test(m[6]) && h < 12) h += 12;
      if (m[6] && /AM|ص/i.test(m[6]) && h === 12) h = 0;
      if (mo >= 1 && mo <= 12 && da >= 1 && da <= 31 && y > 2000 && y < 2100) {
        d = new Date(y, mo - 1, da, h, mi);
        if (!m[4] && sameDay(d, now)) d = new Date(now);
      }
    }
    if (!d || isNaN(d) || d - now > 36e5 * 26) d = new Date(now);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 's' + (h >>> 0).toString(36);
  }

  /* التصنيفات وكلماتها */
  var CATS = [
    { id: 'food', name: 'مطاعم وقهوة', color: '#e8743b', kw: ['starbucks','mcdonald','kfc','albaik','al baik','البيك','kudu','كودو','herfy','هرفي','burger','pizza','cafe','café','coffee','كافيه','كوفي','قهوة','مطعم','restaurant','dunkin','دانكن','tim horton','barns','بارنز','shawarma','شاورما','half million','krispy','subway','hardee','domino','papa john','maestro','shaker','dr.cafe','dr cafe','espresso','bakery','مخبز','حلويات','sweets','juice','عصير'] },
    { id: 'delivery', name: 'توصيل طلبات', color: '#f2b134', kw: ['hungerstation','hunger station','هنقرستيشن','jahez','جاهز','marsool','مرسول','keeta','كيتا','toyou','to you','chefz','talabat','طلبات','mrsool'] },
    { id: 'grocery', name: 'بقالة وسوبرماركت', color: '#3aa76d', kw: ['panda','بنده','othaim','العثيمين','danube','الدانوب','tamimi','التميمي','carrefour','كارفور','lulu','لولو','farm superstore','المزرعة','nesto','بقالة','tamween','تموينات','supermarket','hypermarket','market','ماركت','ninja','نينجا','nana','نعناع','bindawood','بن داود','manuel','مانويل','hyper'] },
    { id: 'fuel', name: 'وقود وسيارة', color: '#5b6ee1', kw: ['aldrees','al drees','الدريس','sasco','ساسكو','petromin','بترومين','naft','نفط','محطة','station','fuel','وقود','بنزين','car wash','مغسلة','ورشة','tire','كفرات','زيوت','oil change','najm','نجم'] },
    { id: 'transport', name: 'مواصلات', color: '#2f9bd6', kw: ['uber','اوبر','أوبر','careem','كريم','jeeny','جيني','bolt','saptco','سابتكو','metro','مترو','parking','مواقف','mawqif','train','قطار','sar rail','هيئة النقل'] },
    { id: 'shopping', name: 'تسوق', color: '#b5508f', kw: ['amazon','أمازون','امازون','noon','shein','شي ان','namshi','نمشي','jarir','جرير','extra','اكسترا','ikea','ايكيا','centrepoint','centerpoint','h&m','zara','زارا','aliexpress','temu','تيمو','trendyol','mall','مول','sephora','nice one','نايس ون','golden scent','بوتيك','boutique','adidas','nike','apple store','virgin megastore','saco','ساكو','abyat','ابيات','home centre','pottery','ounass'] },
    { id: 'subs', name: 'اشتراكات وتطبيقات', color: '#8a63d2', kw: ['netflix','نتفلكس','shahid','شاهد','spotify','apple.com','itunes','app store','google','youtube','osn','stc tv','jawwy','anghami','أنغامي','chatgpt','openai','anthropic','claude','playstation','steam','xbox','microsoft','adobe','icloud','disney','starzplay','tod','prime video','canva','linkedin'] },
    { id: 'bills', name: 'فواتير واتصالات', color: '#6b7a8f', kw: ['stc','mobily','موبايلي','zain','زين','سداد','sadad','كهرباء','electricity','sec ','المياه','water','salam','سلام','virgin mobile','lebara','ليبارا','redbull mobile','فاتورة','internet','انترنت','أبشر','absher','وزارة','بلدي','رسوم حكومية'] },
    { id: 'health', name: 'صحة وصيدليات', color: '#d64550', kw: ['pharmacy','صيدلية','صيدليات','nahdi','النهدي','dawaa','الدواء','whites','وايتس','hospital','مستشفى','clinic','عيادة','عيادات','مجمع طبي','medical','dental','أسنان','اسنان','sulaiman al habib','الحبيب','lab','مختبر','optic','نظارات','gym','fitness','جيم','نادي'] },
    { id: 'travel', name: 'سفر وفنادق', color: '#1f8f8a', kw: ['flynas','طيران ناس','saudia','الخطوط السعودية','flyadeal','طيران أديل','booking','airbnb','hotel','فندق','almosafer','المسافر','agoda','expedia','trip.com','wego','رحلات','airline','airways','emirates'] },
    { id: 'fun', name: 'ترفيه', color: '#e05a9a', kw: ['cinema','vox','muvi','موفي','سينما','webook','ويبوك','ملاهي','boulevard','بوليفارد','sparky','bowling','بولينج','ticket','تذاكر','event'] },
    { id: 'cash', name: 'سحب نقدي', color: '#7d8b6a', kw: [] },
    { id: 'transfer', name: 'تحويلات', color: '#9aa4b2', kw: [] },
    { id: 'income', name: 'دخل وإيداعات', color: '#2e9e5b', kw: [] },
    { id: 'other', name: 'أخرى', color: '#a7b0bb', kw: [] }
  ];

  function categorize(merchantName, type, rules, raw) {
    if (type === 'withdrawal') return 'cash';
    if (type === 'transfer') return 'transfer';
    if (type === 'income') return 'income';
    var key = merchantKey(merchantName);
    if (rules && key && rules[key]) return rules[key];
    var hay = ' ' + (merchantName || '').toLowerCase() + ' ';
    for (var i = 0; i < CATS.length; i++) {
      var kw = CATS[i].kw;
      for (var j = 0; j < kw.length; j++) if (hay.indexOf(kw[j]) !== -1) return CATS[i].id;
    }
    if (type === 'bill') return 'bills';
    if (raw && /اونلاين|أونلاين|انترنت|إنترنت|online|e-?commerce/i.test(raw)) return 'shopping';
    return 'other';
  }

  function merchantKey(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').replace(/\b\d+\b/g, '').trim().split(' ').slice(0, 3).join(' ');
  }

  function parse(raw, opts) {
    opts = opts || {};
    var t = norm(raw);
    if (!t) return null;
    var amt = pickAmount(t);
    if (!amt) return null;
    var type = detectType(t);
    var m = merchant(t, type);
    var wc = walletCard(t);
    var src = wc ? (cardSource(wc, opts.cardRules) || 'other') : (detectSource(t, opts.sender) || opts.source || 'other');
    var tx = {
      id: hash(t.replace(/\s+/g, '')),
      amount: Math.round(amt.amount * 100) / 100,
      currency: amt.currency,
      type: type,
      merchant: m || (type === 'withdrawal' ? 'صراف آلي' : type === 'transfer' ? 'تحويل' : type === 'income' ? 'إيداع' : 'بدون اسم'),
      source: src,
      card: wc || detectCard(t),
      date: detectDate(t, opts.now),
      raw: t
    };
    if (wc) { tx.wallet = true; tx.cardName = wc; }
    if (amt.orig) { tx.orig = amt.orig; tx.origCur = amt.origCur; }
    tx.cat = categorize(tx.merchant, type, opts.rules, t);
    return tx;
  }

  /* يفصل نص فيه أكثر من رسالة: كل رسالة تبدأ بكلمة نوع العملية أو يفصلها سطر فاضي */
  function split(text) {
    var t = norm(text);
    if (!t) return [];
    var blocks = t.split(/\n\s*\n+/);
    var out = [];
    var start = /^(?:شراء|سحب|حوالة|تحويل|سداد|استرداد|إيداع|ايداع|خصم|PoS|POS|Purchase|Online Purchase|Withdrawal|Transfer|Refund|Deposit|تم\s)/i;
    blocks.forEach(function (b) {
      var lines = b.split('\n'), cur = [];
      lines.forEach(function (ln) {
        if (start.test(ln.trim()) && cur.length && amounts(cur.join('\n')).length) { out.push(cur.join('\n')); cur = []; }
        cur.push(ln);
      });
      if (cur.length) out.push(cur.join('\n'));
    });
    return out.filter(function (b) { return b.trim(); });
  }

  var api = { cardSource: cardSource, parse: parse, split: split, categorize: categorize, merchantKey: merchantKey, CATS: CATS, norm: norm, hash: hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SmsParser = api;
})(this);
