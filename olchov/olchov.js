/* Hujjat o'lchamlari simulyatori: Maket (Page Setup) va Abzats (Paragraph) oynasi, aniq o'lchov chiziqlari.
   Bosqichlar: tanish > ko'rsat > bajar > sina > takror > tekshiruv varaqasi */
(function () {
'use strict';
var MM = 96 / 25.4, PT = 96 / 72;
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fm(v) { return (Math.round(v * 100) / 100).toString().replace('.', ','); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

var FD = {
  top: { lab: 'Top: yuqori maydon', tab: 'm', t: 'n', u: 'sm' },
  bottom: { lab: 'Bottom: quyi maydon', tab: 'm', t: 'n', u: 'sm' },
  left: { lab: 'Left: chap maydon', tab: 'm', t: 'n', u: 'sm' },
  right: { lab: "Right: o'ng maydon", tab: 'm', t: 'n', u: 'sm' },
  font: { lab: 'Font', tab: 'f', t: 's', o: ['Calibri', 'Arial', 'Times New Roman', 'Cambria'] },
  size: { lab: 'Size (kegl)', tab: 'f', t: 'n', u: 'pt', step: 1 },
  align: { lab: 'Alignment (tekislash)', tab: 'p', t: 's', o: [['left', 'Left (chapga)'], ['center', 'Centered (o’rtaga)'], ['right', 'Right (o’ngga)'], ['justify', 'Justified (ikki chetga)']] },
  spacing: { lab: 'Line spacing: Multiple', tab: 'p', t: 's', o: [1, 1.08, 1.15, 1.5, 2] },
  indent: { lab: 'Special: First line, By', tab: 'p', t: 'n', u: 'sm' }
};
var NM = { top: 'Yuqori maydon', bottom: 'Quyi maydon', left: 'Chap maydon', right: "O'ng maydon", font: 'Shrift', size: 'Kegl', spacing: 'Interval', indent: 'Xatboshi', align: 'Tekislash' };
var TAB = { m: ['Layout › Margins › Custom Margins…', 'Maket (Page Setup)'], p: ['Home › Paragraph ¶', 'Abzats (Paragraph)'], f: ['Home › Font', 'Shrift (Font)'] };
var KEYS = ['top', 'bottom', 'left', 'right', 'font', 'size', 'spacing', 'indent', 'align'];

function conv(k, v) {
  var d = FD[k];
  if (d.u === 'sm') return { v: fm(v) + ' sm', mm: fm(v * 10) + ' mm', px: fm(v * 10 * MM) + ' px' };
  if (d.u === 'pt') return { v: fm(v) + ' pt', mm: fm(v * 25.4 / 72) + ' mm', px: fm(v * PT) + ' px' };
  if (k === 'spacing') return { v: fm(+v), mm: '', px: '' };
  return { v: k === 'align' ? ({ left: 'chapga', center: "o'rtaga", right: "o'ngga", justify: 'ikki chetga' }[v]) : v, mm: '–', px: '–' };
}

function Start(root, cfg) {
  var KEY = 'word.olchov', P = {};
  try { P = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { P = {}; }
  var mine = P[cfg.id] = P[cfg.id] || { done: {}, stars: 0, quiz: -1 };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  var order = cfg.order, ph = 'tanish', S = clone(cfg.init), HL = '', tab = FD[order[0]].tab, token = 0;
  var step = 0, attempts = 0, hinted = false, fixOn = false, deb = null;
  var PH = [['tanish', 'Tanish'], ['korsat', "Ko'rsat"], ['bajar', 'Bajar'], ['sina', 'Sina'], ['takror', 'Takror'], ['varaq', 'Tekshiruv']];

  root.innerHTML = '<div class="ol-ph" role="tablist"></div><div class="ol-bar" aria-live="polite"></div><div class="ol-terms"></div>' +
    '<div class="ol-win"><div class="ol-ttl"><b>' + esc(cfg.file) + '</b><span>— Word</span></div><div class="ol-body"><div class="ol-pgw"><div class="ol-pg"></div></div><div class="ol-side"><div class="ol-path"></div><div class="ol-tabs"></div><div class="ol-flds"></div><table class="ol-tbl"></table></div></div></div>' +
    '<div class="ol-sheet"></div><p class="ol-note">' + cfg.note + '</p>';
  var elPh = $('.ol-ph', root), elBar = $('.ol-bar', root), elTerms = $('.ol-terms', root), elPg = $('.ol-pg', root), elTbl = $('.ol-tbl', root),
    elPath = $('.ol-path', root), elTabs = $('.ol-tabs', root), elFlds = $('.ol-flds', root), elSheet = $('.ol-sheet', root), elWin = $('.ol-win', root);

  /* ---------- sahifa chizmasi ---------- */
  function drawPage() {
    var wrap = elPg.parentNode, avail = window.innerWidth < 820 ? Math.max(120, Math.min(150, wrap.clientWidth - 76)) : Math.max(190, Math.min(300, wrap.clientWidth - 76));
    var k = avail / 210, W = 210 * k, H = 297 * k, t = S.top * 10 * k, b = S.bottom * 10 * k, l = S.left * 10 * k, r = S.right * 10 * k;
    var pitch = S.size * 1.15 * S.spacing * 25.4 / 72, n = Math.max(0, Math.min(60, Math.floor((297 - (S.top + S.bottom) * 10) / pitch)));
    var lh = pitch * k, bh = Math.max(2, S.size * 25.4 / 72 * k * 0.5), cw = W - l - r, ind = S.indent * 10 * k;
    var pat = [96, 89, 98, 92, 94, 87, 99], plan = [0, 5, 7, 6, 8, 7, 6, 8], ls = '', pi = 0, li = 0, lenp = 0, i;
    // plan: 0 = sarlavha, qolganlari abzas uzunligi
    var rows = [];
    for (i = 0; rows.length < n; i++) { var L = plan[i % plan.length]; if (L === 0) { rows.push({ h: 1 }); } else { for (var q = 0; q < L && rows.length < n; q++) rows.push({ f: q === 0, e: q === L - 1, c: q }); } }
    rows.forEach(function (x, ix) {
      var wpx, st = '';
      if (x.h) { wpx = cw * 0.42; st = 'justify-content:center'; ls += '<div class="ol-ln h" style="height:' + lh + 'px;' + st + '"><i style="width:' + wpx + 'px;height:' + (bh * 1.3) + 'px"></i></div>'; return; }
      var avl = cw - (x.f ? ind : 0);
      if (S.align === 'justify') wpx = x.e ? avl * 0.52 : avl; else wpx = avl * pat[(ix + x.c) % pat.length] / 100;
      st = S.align === 'center' ? 'justify-content:center' : S.align === 'right' ? 'justify-content:flex-end' : 'justify-content:flex-start';
      ls += '<div class="ol-ln" style="height:' + lh + 'px;' + st + '">' + (x.f && ind > 0 && S.align !== 'center' && S.align !== 'right' ? '<span class="ol-ind" style="width:' + ind + 'px"></span>' : '') + '<i style="width:' + Math.max(4, wpx) + 'px;height:' + bh + 'px"></i></div>';
    });
    function pill(x, y, txt, key) { return '<span class="ol-pill' + (HL === key ? ' hl' : '') + '" style="left:' + x + 'px;top:' + y + 'px">' + txt + '</span>'; }
    var h = function (key) { return HL === key ? ' hl' : ''; };
    elPg.style.cssText = 'width:' + W + 'px;height:' + H + 'px';
    elPg.setAttribute('data-hl', HL);
    elPg.innerHTML = '<div class="ol-band' + h('top') + '" style="left:0;top:0;width:' + W + 'px;height:' + t + 'px"></div>' +
      '<div class="ol-band' + h('bottom') + '" style="left:0;top:' + (H - b) + 'px;width:' + W + 'px;height:' + b + 'px"></div>' +
      '<div class="ol-band' + h('left') + '" style="left:0;top:' + t + 'px;width:' + l + 'px;height:' + (H - t - b) + 'px"></div>' +
      '<div class="ol-band' + h('right') + '" style="left:' + (W - r) + 'px;top:' + t + 'px;width:' + r + 'px;height:' + (H - t - b) + 'px"></div>' +
      '<div class="ol-txt" style="left:' + l + 'px;top:' + t + 'px;width:' + cw + 'px;height:' + (H - t - b) + 'px">' + ls + '</div>' +
      '<span class="ol-dim vt' + h('top') + '" style="left:-16px;top:0;height:' + t + 'px"></span>' + pill(-34, t / 2, fm(S.top * 10) + ' mm', 'top') +
      '<span class="ol-dim vt' + h('bottom') + '" style="left:-16px;top:' + (H - b) + 'px;height:' + b + 'px"></span>' + pill(-34, H - b / 2, fm(S.bottom * 10) + ' mm', 'bottom') +
      '<span class="ol-dim hz' + h('left') + '" style="top:-14px;left:0;width:' + l + 'px"></span>' + pill(l / 2, -26, fm(S.left * 10) + ' mm', 'left') +
      '<span class="ol-dim hz' + h('right') + '" style="top:-14px;left:' + (W - r) + 'px;width:' + r + 'px"></span>' + pill(W - r / 2, -26, fm(S.right * 10) + ' mm', 'right');
    elTbl.innerHTML = '<tr><th>Parametr</th><th>Qiymat</th><th>mm</th><th>px (96 dpi)</th></tr>' + order.map(function (key) {
      var c = conv(key, S[key]), mmx = c.mm, pxx = c.px;
      if (key === 'spacing') { mmx = fm(pitch) + ' mm'; pxx = fm(pitch * MM) + ' px'; }
      return '<tr' + (HL === key ? ' class="hl"' : '') + '><td>' + NM[key] + '</td><td>' + c.v + '</td><td>' + mmx + '</td><td>' + pxx + '</td></tr>';
    }).join('');
  }
  /* ---------- panel ---------- */
  var tabsUsed = [];
  order.concat(KEYS).forEach(function (k) { if (tabsUsed.indexOf(FD[k].tab) < 0) tabsUsed.push(FD[k].tab); });
  function buildPanel() {
    elTabs.innerHTML = tabsUsed.map(function (t) { return '<button type="button" data-t="' + t + '"' + (tab === t ? ' class="on"' : '') + '>' + TAB[t][1] + '</button>'; }).join('');
    elPath.textContent = TAB[tab][0];
    elFlds.innerHTML = KEYS.filter(function (k) { return FD[k].tab === tab; }).map(function (k) {
      var d = FD[k], ctl;
      if (d.t === 's') ctl = '<select data-k="' + k + '">' + d.o.map(function (o) { var v = Array.isArray(o) ? o[0] : o, lb = Array.isArray(o) ? o[1] : o; return '<option value="' + v + '"' + (String(S[k]) === String(v) ? ' selected' : '') + '>' + lb + '</option>'; }).join('') + '</select>';
      else ctl = '<input type="text" inputmode="decimal" data-k="' + k + '" value="' + fm(S[k]) + '" autocomplete="off"> ';
      var inord = order.indexOf(k) > -1;
      return '<div class="ol-fld' + (HL === k ? ' hl' : '') + '" data-f="' + k + '"><label>' + d.lab + (d.u ? ' (' + d.u + ')' : '') + '</label>' + ctl + '<small>' + (inord ? (ph === 'tanish' || ph === 'korsat' || ph === 'bajar' ? '' : '') : 'Bu hujjatda baholanmaydi') + '</small></div>';
    }).join('');
  }
  function setTab(t) { tab = t; buildPanel(); }
  function setHL(k) { HL = k || ''; if (k && FD[k].tab !== tab) setTab(FD[k].tab); else buildPanel(); drawPage(); }
  function ok(k, v) {
    var tg = cfg.rule[k], list = Array.isArray(tg) ? tg : [tg];
    return list.some(function (x) { return typeof x === 'number' ? Math.abs(+v - x) <= (FD[k].u === 'sm' ? 0.03 : 0.001) : String(v) === String(x); });
  }
  function disp(k) { var t = cfg.rule[k]; return Array.isArray(t) ? t[0] : t; }
  function parse(v) { return parseFloat(String(v).replace(',', '.')); }

  /* ---------- bosqichlar ---------- */
  function bar(html, btns) {
    elBar.innerHTML = '<span>' + html + '</span><span style="display:flex;gap:8px;flex-wrap:wrap">' + (btns || []).map(function (b, i) { return '<button type="button" class="ol-btn' + (b[2] ? ' g' : '') + '" data-b="' + b[1] + '">' + b[0] + '</button>'; }).join('') + '</span>';
  }
  function phaseBtns() {
    elPh.innerHTML = PH.map(function (p, i) { return '<button type="button" role="tab" class="' + (ph === p[0] ? 'on ' : '') + (mine.done[p[0]] ? 'done' : '') + '" data-p="' + p[0] + '"><i>' + (mine.done[p[0]] ? '✓' : i + 1) + '</i>' + p[1] + '</button>'; }).join('');
  }
  function conText(k) { var c = conv(k, cfg.rule[k] instanceof Array ? cfg.rule[k][0] : cfg.rule[k]); return c.v + (c.mm !== '–' && k !== 'spacing' ? ' = ' + c.mm + ' ≈ ' + c.px : '') + (k === 'spacing' ? ' (14 pt da qator qadami ≈ ' + fm(14 * 1.15 * 1.5 * 25.4 / 72) + ' mm)' : ''); }
  function go(p) {
    token++; ph = p; step = 0; attempts = 0; hinted = false; HL = ''; fixOn = false;
    elTerms.style.display = p === 'tanish' ? '' : 'none'; elSheet.style.display = p === 'varaq' ? '' : 'none'; elWin.style.display = p === 'varaq' ? 'none' : '';
    $$('.ol-fld', root).forEach(function (f) { f.classList.remove('okf', 'badf'); });
    if (p === 'tanish') {
      S = clone(cfg.rule); S.spacing = disp('spacing'); KEYS.forEach(function (k) { if (Array.isArray(S[k])) S[k] = S[k][0]; });
      elTerms.innerHTML = cfg.terms.map(function (t, i) { return '<button type="button" class="olt" data-i="' + i + '"><b>' + esc(t.n) + '</b><span>' + esc(t.t) + '</span>' + (t.hl ? '<em>' + esc(conText(t.hl)) + '</em>' : '') + '</button>'; }).join('');
      bar("Termin kartasini bosing: sahifada o'sha o'lcham sariq bo'lib yonadi.", [["Ko'rsat ›", 'next']]);
    } else if (p === 'korsat') {
      S = clone(cfg.init); bar("Men sizga hammasini bir-bir sozlab ko'rsataman. <b>Boshlash</b> tugmasini bosing.", [['Boshlash', 'play']]);
    } else if (p === 'bajar') {
      S = clone(cfg.init); HL = order[0]; tab = FD[order[0]].tab; promptStep();
    } else if (p === 'sina') {
      S = clone(cfg.init); bar('<b>Yordamsiz sinov.</b> ' + esc(cfg.task) + ' Hech narsa ko’rsatilmaydi. Tayyor bo’lsa Tekshirni bosing.', [['Tekshir', 'chk'], ['Qoida kartasi (yulduz −1)', 'hint', 1]]);
    } else if (p === 'takror') {
      S = clone(cfg.rule); KEYS.forEach(function (k) { if (Array.isArray(S[k])) S[k] = S[k][0]; }); breakDoc();
      bar("<b>Takror: xatoni top.</b> Hujjatda 3 ta o’lcham noto’g’ri. Toping va to’g’rilang, so’ng Tekshirni bosing.", [['Tekshir', 'chk']]);
    } else if (p === 'varaq') {
      buildSheet(); bar("<b>Tekshiruv varaqasi.</b> O’z hujjatingizni shu raqamlar bo’yicha tekshiring, so’ng mini testni yeching.", []);
    }
    phaseBtns(); buildPanel(); if (p !== 'varaq') drawPage();
  }
  function breakDoc() {
    var seed = 0; for (var i = 0; i < cfg.id.length; i++) seed = (seed * 31 + cfg.id.charCodeAt(i)) % 997;
    var ks = order.slice(), pick = [];
    while (pick.length < 3 && ks.length) { seed = (seed * 7 + 3) % 997; pick.push(ks.splice(seed % ks.length, 1)[0]); }
    pick.forEach(function (k) {
      var w = (cfg.wrong && cfg.wrong[k]) || []; var v = w.filter(function (x) { return !ok(k, x); })[0];
      if (v == null) v = typeof S[k] === 'number' ? S[k] + 1 : (FD[k].o[0] instanceof Array ? 'left' : FD[k].o[0]);
      S[k] = v;
    });
  }
  function promptStep() {
    var k = order[step]; HL = k; if (FD[k].tab !== tab) tab = FD[k].tab;
    bar('Qadam ' + (step + 1) + '/' + order.length + ': <b>' + esc(cfg.say[k]) + '</b> <span class="dim" style="opacity:.8">(' + esc(TAB[FD[k].tab][0]) + ')</span>', []);
    buildPanel(); drawPage();
  }
  function judge(k) {
    var f = $('.ol-fld[data-f="' + k + '"]', root), v = S[k];
    if (ph === 'bajar') {
      if (k !== order[step]) return;
      if (ok(k, v)) {
        if (f) { f.classList.add('okf'); f.classList.remove('badf'); }
        step++;
        if (step >= order.length) { HL = ''; mine.done.bajar = 1; save(); bar("<span class='ok'>Barcha qadamlar to’g’ri!</span> Endi yordamsiz sinaymiz.", [['Sina ›', 'sina']]); phaseBtns(); buildPanel(); drawPage(); }
        else { setTimeout(promptStep, 450); }
      } else { if (f) f.classList.add('badf'); elBar.firstChild.insertAdjacentHTML('beforeend', ' <span class="bad">→ ' + esc(cfg.hint[k]) + '</span>'); }
    }
  }
  function onInput(e) {
    var t = e.target, k = t.getAttribute('data-k'); if (!k) return;
    var v = FD[k].t === 'n' ? parse(t.value) : (FD[k].o && typeof FD[k].o[0] === 'number' ? parseFloat(t.value) : t.value);
    if (FD[k].t === 'n' && isNaN(v)) return;
    S[k] = v; drawPage();
    clearTimeout(deb); deb = setTimeout(function () { judge(k); }, e.type === 'change' ? 0 : 650);
  }
  function check() {
    attempts++; var bad = [];
    order.forEach(function (k) { var f = $('.ol-fld[data-f="' + k + '"]', root); var g = ok(k, S[k]); if (!g) bad.push(k); });
    $$('.ol-fld', root).forEach(function (f) { var k = f.getAttribute('data-f'); f.classList.remove('okf', 'badf'); if (order.indexOf(k) > -1) f.classList.add(ok(k, S[k]) ? 'okf' : 'badf'); });
    if (!bad.length) {
      mine.done[ph] = 1; var stars = 1;
      if (ph === 'sina') { stars = hinted ? 1 : attempts === 1 ? 3 : attempts <= 3 ? 2 : 1; mine.stars = Math.max(mine.stars || 0, stars); }
      save(); phaseBtns();
      bar("<span class='ok'>To’g’ri!</span> " + (ph === 'sina' ? '<span class="ol-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span> ' : '') + 'Hammasi qoidaga mos.', [[ph === 'sina' ? 'Takror ›' : 'Tekshiruv varaqasi ›', ph === 'sina' ? 'takror' : 'varaq']]);
    } else {
      var names = bad.map(function (k) { return NM[k]; });
      bar("<span class='bad'>Noto’g’ri: " + esc(names.join(', ')) + '.</span> Qiymatlarni qayta ko’ring (urinish ' + attempts + ').', [['Tekshir', 'chk'], ph === 'sina' ? ['Qoida kartasi (yulduz −1)', 'hint', 1] : null].filter(Boolean));
    }
  }
  function showHint() {
    hinted = true;
    var rows = order.map(function (k) { return NM[k] + ' = <b>' + esc(conv(k, disp(k)).v) + '</b>'; }).join(' · ');
    elBar.firstChild.insertAdjacentHTML('beforeend', '<br><span class="dim">' + rows + '</span>');
  }
  async function play() {
    var my = ++token; bar("Ko’rsatilmoqda… kuzating.", [["To’xtat", 'stop', 1]]);
    S = clone(cfg.init);
    for (var i = 0; i < order.length; i++) {
      var k = order[i]; HL = k; setTab(FD[k].tab); drawPage(); bar('<b>' + esc(NM[k]) + ':</b> ' + esc(cfg.why[k]), [["To’xtat", 'stop', 1]]); await sleep(1100); if (my !== token) return;
      var from = S[k], to = disp(k);
      if (typeof to === 'number' && typeof from === 'number') { for (var s = 1; s <= 5; s++) { S[k] = from + (to - from) * s / 5; buildPanel(); drawPage(); await sleep(260); if (my !== token) return; } S[k] = to; }
      else { S[k] = to; }
      buildPanel(); drawPage(); await sleep(900); if (my !== token) return;
    }
    HL = ''; mine.done.korsat = 1; save(); phaseBtns(); buildPanel(); drawPage();
    bar("<span class='ok'>Tayyor.</span> Ko’rdingiz: hamma o’lcham bir-biriga mos. Endi o’zingiz bajaring.", [['Bajar ›', 'bajar']]);
  }
  /* ---------- tekshiruv varaqasi ---------- */
  function buildSheet() {
    var h = '<div class="ol-card"><h3>Tekshiruv varaqasi: ' + esc(cfg.title) + '</h3><div class="ol-tw"><table class="ol-ck"><tr><th></th><th>Nimani</th><th>Talab</th><th>Word’da qayerdan</th></tr>' +
      cfg.check.map(function (r) { return '<tr><td><input type="checkbox" aria-label="' + esc(r[0]) + '"></td><td>' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</table></div></div>';
    h += '<div class="ol-card"><h3>' + esc(cfg.structTitle) + '</h3><div class="ol-struct">' + cfg.struct.map(function (s) { return '<div class="' + (s[1] || '') + '">' + esc(s[0]) + '</div>'; }).join('') + '</div><p class="ol-note">' + cfg.structNote + '</p></div>';
    h += '<div class="ol-card"><h3>Mini test</h3><div class="ol-quiz">' + cfg.quiz.map(function (q, i) {
      return '<div class="ol-q" data-q="' + i + '"><p>' + (i + 1) + '. ' + esc(q.q) + '</p><div class="o">' + q.o.map(function (o, j) { return '<button type="button" data-j="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div><p class="ol-bar" id="olres" style="margin:12px 0 0"></p></div>';
    elSheet.innerHTML = h; quizDone = 0; quizOk = 0;
  }
  var quizDone = 0, quizOk = 0;
  function answer(qi, j, btn) {
    var q = cfg.quiz[qi], box = btn.parentNode; if (box.getAttribute('data-d')) return; box.setAttribute('data-d', 1);
    quizDone++; if (j === q.a) { quizOk++; btn.classList.add('r'); } else { btn.classList.add('w'); $$('button', box)[q.a].classList.add('r'); }
    if (quizDone === cfg.quiz.length) {
      mine.quiz = Math.max(mine.quiz, quizOk); mine.done.varaq = 1; save(); phaseBtns();
      $('#olres', root).innerHTML = 'Natija: <b>' + quizOk + '/' + cfg.quiz.length + '</b> ' + (quizOk === cfg.quiz.length ? '<span class="ok">Zo’r!</span>' : "Noto’g’ri javoblarni qayta o’qing yoki Tanish bosqichiga qayting.");
    }
  }
  /* ---------- hodisalar ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-p')) return go(b.getAttribute('data-p'));
    if (b.hasAttribute('data-t')) { setTab(b.getAttribute('data-t')); return; }
    if (b.hasAttribute('data-i')) { var t = cfg.terms[+b.getAttribute('data-i')]; $$('.olt', root).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); mine.done.tanish = 1; save(); phaseBtns(); setHL(t.hl); return; }
    if (b.closest('.ol-q')) return answer(+b.closest('.ol-q').getAttribute('data-q'), +b.getAttribute('data-j'), b);
    var a = b.getAttribute('data-b'); if (!a) return;
    if (a === 'next') go('korsat'); else if (a === 'play') play(); else if (a === 'stop') { token++; go('korsat'); }
    else if (a === 'bajar') go('bajar'); else if (a === 'sina') go('sina'); else if (a === 'takror') go('takror'); else if (a === 'varaq') go('varaq');
    else if (a === 'chk') check(); else if (a === 'hint') showHint();
  });
  root.addEventListener('input', onInput); root.addEventListener('change', onInput);
  window.addEventListener('resize', function () { if (ph !== 'varaq') drawPage(); });
  go('tanish');
}
window.OlchovSim = { start: Start };
})();
