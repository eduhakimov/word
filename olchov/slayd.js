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

function StartSlide(root, cfg) {
  var KEY = 'word.olchov', P = {};
  try { P = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { P = {}; }
  var mine = P[cfg.id] = P[cfg.id] || { done: {}, stars: 0, quiz: -1 };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  var TW = 33.867, TH = 19.05, ph = 'tanish', S = { w: 25.4, h: 19.05 }, HL = '', token = 0, deb = null;
  var U = { tab: 'Design', menu: '', dlg: '', pend: {} }, steps = [], si = 0, guided = false, attempts = 0, hinted = false;
  var PH = [['tanish', 'Tanish'], ['korsat', "Ko'rsat"], ['bajar', 'Bajar'], ['sina', 'Sina'], ['takror', 'Takror'], ['varaq', 'Tekshiruv']];
  var PRE = { s43: [25.4, 19.05], s169: [33.867, 19.05] };
  root.innerHTML = '<div class="ol-ph" role="tablist"></div><div class="ol-bar" aria-live="polite"></div><div class="ol-terms"></div>' +
    '<div class="ol-win"><div class="ol-ttl"><b>' + esc(cfg.file) + '</b><span>— PowerPoint</span></div><div class="ol-tabs2"></div><div class="ol-rib"></div>' +
    '<div class="ol-main"><div class="ol-pgw"><div class="ol-pg"></div></div><div class="ol-info"><table class="ol-tbl"></table></div></div><div class="ol-ov"></div></div>' +
    '<div class="ol-sheet"></div><p class="ol-note">' + cfg.note + '</p>';
  var elPh = $('.ol-ph', root), elBar = $('.ol-bar', root), elTerms = $('.ol-terms', root), elPg = $('.ol-pg', root), elTbl = $('.ol-tbl', root),
    elTabs = $('.ol-tabs2', root), elRib = $('.ol-rib', root), elOv = $('.ol-ov', root), elSheet = $('.ol-sheet', root), elWin = $('.ol-win', root);
  function parse(v) { return parseFloat(String(v).replace(',', '.')); }
  function forOf(w, h) { return Math.abs(w - 25.4) < .02 && Math.abs(h - 19.05) < .02 ? 's43' : Math.abs(w - 33.867) < .02 && Math.abs(h - 19.05) < .02 ? 's169' : 'custom'; }
  function ratio(w, h) { var f = forOf(w, h); return f === 's43' ? '4:3' : f === 's169' ? '16:9' : fm(w / h) + ':1'; }
  function view() { return U.dlg === 'sd' ? { w: U.pend.w, h: U.pend.h } : S; }
  function drawPage() {
    var V = view(), wrap = elPg.parentNode, avail = Math.max(180, Math.min(window.innerWidth < 820 ? 230 : 330, wrap.clientWidth - 80));
    var k = avail / Math.max(V.w, 1), W = V.w * k, H = Math.min(V.h * k, 300);
    function pill(x, y, t, key) { return '<span class="ol-pill' + (HL === key ? ' hl' : '') + '" style="left:' + x + 'px;top:' + y + 'px">' + t + '</span>'; }
    var h = function (key) { return HL === key ? ' hl' : ''; };
    elPg.style.cssText = 'width:' + W + 'px;height:' + H + 'px;margin-left:' + (window.innerWidth < 820 ? 44 : 56) + 'px';
    elPg.innerHTML = '<div class="ol-sl"><div class="ol-slt"></div><div class="ol-slb"><i></i><i></i><i></i></div></div>' +
      '<span class="ol-dim hz' + h('w') + '" style="top:-14px;left:0;width:' + W + 'px"></span>' + pill(W / 2, -27, fm(V.w) + ' sm · ' + Math.round(V.w * 10 * MM) + ' px', 'w') +
      '<span class="ol-dim vt' + h('h') + '" style="left:-16px;top:0;height:' + H + 'px"></span>' + pill(-32, H / 2, fm(V.h) + ' sm', 'h');
    elTbl.innerHTML = '<tr><th>Parametr</th><th>sm</th><th>dyuym</th><th>px (96 dpi)</th></tr>' +
      '<tr' + (HL === 'w' ? ' class="hl"' : '') + '><td>Eni</td><td>' + fm(V.w) + '</td><td>' + fm(V.w / 2.54) + '</td><td>' + Math.round(V.w * 10 * MM) + '</td></tr>' +
      '<tr' + (HL === 'h' ? ' class="hl"' : '') + '><td>Bo’yi</td><td>' + fm(V.h) + '</td><td>' + fm(V.h / 2.54) + '</td><td>' + Math.round(V.h * 10 * MM) + '</td></tr>' +
      '<tr><td>Nisbat</td><td colspan="3">' + ratio(V.w, V.h) + '</td></tr>';
  }
  function btn(id, ic, lab, cls) { return '<button type="button" class="ol-rb ' + (cls || '') + '" data-id="' + id + '"><i>' + ic + '</i>' + (lab ? '<span>' + lab + '</span>' : '') + '</button>'; }
  function fld(id, lab, val) { return '<label class="ol-df"><span>' + lab + '</span><input type="text" inputmode="decimal" data-id="' + id + '" value="' + val + '" autocomplete="off"></label>'; }
  function render() {
    elTabs.innerHTML = ['File', 'Home', 'Insert', 'Design', 'View'].map(function (t) { return '<button type="button" class="ol-tb' + (U.tab === t ? ' on' : '') + (t === 'File' ? ' fl' : '') + '" data-id="tab:' + t + '">' + t + '</button>'; }).join('');
    elRib.innerHTML = U.tab === 'Design' ? '<div class="ol-grp"><div class="ol-gr"><span class="ol-mini">Themes<br>Office Theme</span></div><label>Themes</label></div><div class="ol-grp"><div class="ol-gr">' + btn('btn:slidesize', '▭', 'Slide Size ▾', U.menu ? 'act' : '') + btn('x:bg', '▨', 'Format Background') + '</div><label>Customize</label></div>' : '<div class="ol-empty">Bu yorliqdagi tugmalar bu darsda kerak emas.</div>';
    var ov = '';
    if (U.dlg === 'sd') ov = '<div class="ol-dlg" role="dialog" aria-label="Slide Size"><b>Slide Size</b><div class="ol-dg"><label class="ol-df"><span>Slides sized for</span><select data-id="sd:for"><option value="s43"' + (forOf(U.pend.w, U.pend.h) === 's43' ? ' selected' : '') + '>Standard (4:3)</option><option value="s169"' + (forOf(U.pend.w, U.pend.h) === 's169' ? ' selected' : '') + '>Widescreen</option><option value="custom"' + (forOf(U.pend.w, U.pend.h) === 'custom' ? ' selected' : '') + '>Custom</option></select></label>' + fld('sd:w', 'Width (sm)', fm(U.pend.w)) + fld('sd:h', 'Height (sm)', fm(U.pend.h)) + '</div><small>Orientation: Landscape</small><div class="ol-db"><button type="button" class="pri" data-id="sd:ok">OK</button><button type="button" data-id="sd:cancel">Cancel</button></div></div>';
    if (U.menu) ov += '<div class="ol-menu" data-anchor="btn:slidesize"><button type="button" data-id="menu:s43"><b>Standard (4:3)</b></button><button type="button" data-id="menu:s169"><b>Widescreen (16:9)</b></button><button type="button" class="cm" data-id="menu:custom"><b>Custom Slide Size…</b></button></div>';
    elOv.innerHTML = ov; drawPage(); place();
  }
  function place() {
    var wr = elWin.getBoundingClientRect(), st = steps[si], tg = guided && st ? $('[data-id="' + st.id + '"]', elWin) : null;
    $$('.ol-pulse', elWin).forEach(function (x) { x.classList.remove('ol-pulse'); });
    var old = $('.ol-bub', elWin); if (old) old.remove();
    var menu = $('.ol-menu', elOv), anc = menu && $('[data-id="btn:slidesize"]', elRib);
    if (menu && anc) { var ar = anc.getBoundingClientRect(); menu.style.left = Math.max(4, Math.min(ar.left - wr.left, wr.width - 214)) + 'px'; menu.style.top = (ar.bottom - wr.top + 2) + 'px'; }
    if (!tg) return;
    tg.classList.add('ol-pulse'); try { tg.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    wr = elWin.getBoundingClientRect();
    var r = tg.getBoundingClientRect(), b = document.createElement('div'); b.className = 'ol-bub'; b.textContent = st.say; elWin.appendChild(b);
    var bw = Math.min(230, wr.width - 12); b.style.width = bw + 'px';
    var left = Math.max(6, Math.min(r.left - wr.left + r.width / 2 - bw / 2, wr.width - bw - 6)), top = r.bottom - wr.top + 10;
    if (tg.closest('.ol-dlg') && !tg.closest('.ol-db')) { top = r.top - wr.top - 48; b.classList.add('up'); }
    if (top + 52 > wr.height) { top = r.top - wr.top - 54; b.classList.add('up'); }
    b.style.left = left + 'px'; b.style.top = top + 'px';
  }
  function act(id, val) {
    var m;
    if (id.indexOf('tab:') === 0) { U.tab = id.slice(4); U.menu = ''; return 1; }
    if (id === 'btn:slidesize') { U.menu = U.menu ? '' : 'sz'; return 1; }
    if (id === 'menu:custom') { U.menu = ''; U.dlg = 'sd'; U.pend = { w: S.w, h: S.h }; return 1; }
    if ((m = /^menu:(s\d+)$/.exec(id))) { S.w = PRE[m[1]][0]; S.h = PRE[m[1]][1]; U.menu = ''; return 1; }
    if (id === 'sd:ok') { S.w = U.pend.w; S.h = U.pend.h; U.dlg = ''; return 1; }
    if (id === 'sd:cancel') { U.dlg = ''; return 1; }
    if (id === 'sd:for') { if (PRE[val]) { U.pend.w = PRE[val][0]; U.pend.h = PRE[val][1]; } return 1; }
    if (id === 'sd:w') { var a = parse(val); if (!isNaN(a)) U.pend.w = a; return 0; }
    if (id === 'sd:h') { var b = parse(val); if (!isNaN(b)) U.pend.h = b; return 0; }
    return 0;
  }
  function ok() { return Math.abs(S.w - TW) <= 0.03 && Math.abs(S.h - TH) <= 0.03; }
  function buildSteps() {
    return [{ id: 'tab:Design', t: 'Design', say: "Design yorlig'ini bosing", k: 'click' }, { id: 'btn:slidesize', t: 'Slide Size', say: 'Slide Size tugmasini bosing', k: 'click' },
      { id: 'menu:s169', t: 'Widescreen (16:9)', say: "Ro'yxatdan Widescreen (16:9) ni tanlang", k: 'click', key: 'w' },
      { id: 'btn:slidesize', t: 'Slide Size', say: 'Qiymatlarni ko’rish uchun yana Slide Size ni bosing', k: 'click' },
      { id: 'menu:custom', t: 'Custom Slide Size', say: 'Custom Slide Size… ni tanlang: aniq sm qiymatlar shu yerda', k: 'click', key: 'h' },
      { id: 'sd:cancel', t: 'Cancel', say: 'Qiymatlarni ko’rdingiz: Cancel bilan yoping', k: 'click' }];
  }
  function setBarStep() { var st = steps[si]; bar('Qadam ' + (si + 1) + '/' + steps.length + ': <b>' + esc(st.t) + '</b>', ph === 'korsat' ? [["To’xtat", 'stop', 1]] : []); }
  function nextStep() { si++; HL = ''; if (si >= steps.length) { guided = false; steps = []; render(); fin(); return; } HL = steps[si].key || ''; setBarStep(); render(); }
  function fin() {
    if (ph === 'bajar') { mine.done.bajar = 1; save(); phaseBtns(); bar("<span class='ok'>Barcha qadamlar to’g’ri!</span> Endi yordamsiz sinaymiz.", [['Sina ›', 'sina']]); }
    if (ph === 'korsat') { mine.done.korsat = 1; save(); phaseBtns(); bar("<span class='ok'>Tayyor.</span> Endi o’zingiz bosib bajaring.", [['Bajar ›', 'bajar']]); }
  }
  function wrong(el) {
    el.classList.remove('ol-shake'); void el.offsetWidth; el.classList.add('ol-shake');
    var b = $('.ol-bub', elWin); if (b) { var t = b.textContent; b.textContent = 'Bu yer emas. Sariq halqani bosing.'; b.classList.add('bad'); setTimeout(function () { if (b.parentNode) { b.textContent = t; b.classList.remove('bad'); } }, 1400); }
  }
  function bar(html, btns) { elBar.innerHTML = '<span>' + html + '</span><span style="display:flex;gap:8px;flex-wrap:wrap">' + (btns || []).map(function (b) { return '<button type="button" class="ol-btn' + (b[2] ? ' g' : '') + '" data-b="' + b[1] + '">' + b[0] + '</button>'; }).join('') + '</span>'; }
  function phaseBtns() { elPh.innerHTML = PH.map(function (p, i) { return '<button type="button" role="tab" class="' + (ph === p[0] ? 'on ' : '') + (mine.done[p[0]] ? 'done' : '') + '" data-p="' + p[0] + '"><i>' + (mine.done[p[0]] ? '✓' : i + 1) + '</i>' + p[1] + '</button>'; }).join(''); }
  function go(p) {
    token++; ph = p; si = 0; attempts = 0; hinted = false; HL = ''; guided = false; steps = []; U = { tab: 'Design', menu: '', dlg: '', pend: {} };
    elTerms.style.display = p === 'tanish' ? '' : 'none'; elSheet.style.display = p === 'varaq' ? '' : 'none'; elWin.style.display = p === 'varaq' ? 'none' : '';
    S = { w: 25.4, h: 19.05 };
    if (p === 'tanish') {
      S = { w: TW, h: TH };
      elTerms.innerHTML = cfg.terms.map(function (t, i) { return '<button type="button" class="olt" data-i="' + i + '"><b>' + esc(t.n) + '</b><span>' + esc(t.t) + '</span>' + (t.em ? '<em>' + esc(t.em) + '</em>' : '') + '</button>'; }).join('');
      bar("Termin kartasini bosing: slaydda o’sha o’lcham sariq bo’lib yonadi.", [["Ko'rsat ›", 'next']]);
    } else if (p === 'korsat') bar('Men hamma qadamni o’zim bosib ko’rsataman. <b>Boshlash</b> tugmasini bosing.', [['Boshlash', 'play']]);
    else if (p === 'bajar') { steps = buildSteps(); guided = true; HL = steps[0].key || ''; setBarStep(); }
    else if (p === 'sina') bar('<b>Yordamsiz sinov.</b> ' + esc(cfg.task) + ' Hech narsa ko’rsatilmaydi. Tayyor bo’lsa Tekshirni bosing.', [['Tekshir', 'chk'], ['Qoida kartasi (yulduz −1)', 'hint', 1]]);
    else if (p === 'takror') { bar('<b>Takror.</b> Slayd 4:3 holatda. Uni Widescreen (16:9) qiling, so’ng Tekshirni bosing. Bu safar aniq qiymatlarni dialog orqali kiriting.', [['Tekshir', 'chk']]); }
    else if (p === 'varaq') { buildSheet(); bar('<b>Tekshiruv varaqasi.</b> O’z taqdimotingizni shu raqamlar bo’yicha tekshiring, so’ng mini testni yeching.', []); }
    phaseBtns(); if (p !== 'varaq') render();
  }
  function check() {
    if (U.dlg) { bar("<span class='bad'>Oyna ochiq.</span> O’zgarishlar saqlanishi uchun avval OK ni bosing.", [['Tekshir', 'chk']]); return; }
    attempts++;
    if (ok()) {
      mine.done[ph] = 1; var stars = 1;
      if (ph === 'sina') { stars = hinted ? 1 : attempts === 1 ? 3 : attempts <= 3 ? 2 : 1; mine.stars = Math.max(mine.stars || 0, stars); }
      save(); phaseBtns();
      bar("<span class='ok'>To’g’ri!</span> " + (ph === 'sina' ? '<span class="ol-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span> ' : '') + 'Slayd 16:9 (33,87 × 19,05 sm).', [[ph === 'sina' ? 'Takror ›' : 'Tekshiruv varaqasi ›', ph === 'sina' ? 'takror' : 'varaq']]);
    } else bar("<span class='bad'>Noto’g’ri.</span> Hozir " + fm(S.w) + ' × ' + fm(S.h) + ' sm (' + ratio(S.w, S.h) + '). Qayta ko’ring (urinish ' + attempts + ').', [['Tekshir', 'chk'], ph === 'sina' ? ['Qoida kartasi (yulduz −1)', 'hint', 1] : null].filter(Boolean));
  }
  function showHint() { hinted = true; elBar.firstChild.insertAdjacentHTML('beforeend', '<br><span class="dim">Widescreen (16:9) = <b>33,867 × 19,05 sm</b></span>'); }
  async function play() {
    var my = ++token; S = { w: 25.4, h: 19.05 }; U = { tab: 'Home', menu: '', dlg: '', pend: {} }; steps = buildSteps(); guided = true;
    var cur = document.createElement('div'); cur.className = 'ol-cur'; elWin.appendChild(cur);
    for (si = 0; si < steps.length; si++) {
      var st = steps[si]; HL = st.key || ''; setBarStep(); render(); await sleep(500); if (my !== token) { cur.remove(); return; }
      var el = $('[data-id="' + st.id + '"]', elWin);
      if (el) { var wr = elWin.getBoundingClientRect(), r = el.getBoundingClientRect(); cur.style.left = (r.left - wr.left + r.width / 2) + 'px'; cur.style.top = (r.top - wr.top + r.height / 2) + 'px'; }
      await sleep(700); if (my !== token) { cur.remove(); return; }
      act(st.id); await sleep(500); if (my !== token) { cur.remove(); return; }
    }
    guided = false; steps = []; HL = ''; cur.remove(); render(); fin();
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
  function clickId(el) {
    var id = el.getAttribute('data-id');
    if (guided) { var st = steps[si]; if (!st || st.id !== id || st.k !== 'click') { wrong(el); return; } act(id); nextStep(); return; }
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
    if (act(id)) render(); else if (/^(al:|x:|btn:orient|btn:size)/.test(id)) render();
  }
  root.addEventListener('mousedown', function (e) {
    var el = e.target.closest && e.target.closest('input[data-id],select[data-id]');
    if (!el || !guided || !elWin.contains(el)) return;
    var st = steps[si]; if (!st || st.id !== el.getAttribute('data-id')) { e.preventDefault(); wrong(el); }
  }, true);
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-id') && elWin.contains(b)) return clickId(b);
    if (b.hasAttribute('data-p')) return go(b.getAttribute('data-p'));
    if (b.hasAttribute('data-i')) { var t = cfg.terms[+b.getAttribute('data-i')]; $$('.olt', root).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); mine.done.tanish = 1; save(); phaseBtns(); HL = t.hl || ''; drawPage(); return; }
    if (b.closest('.ol-q')) return answer(+b.closest('.ol-q').getAttribute('data-q'), +b.getAttribute('data-j'), b);
    var a = b.getAttribute('data-b'); if (!a) return;
    if (a === 'next') go('korsat'); else if (a === 'play') play(); else if (a === 'stop') { token++; go('korsat'); }
    else if (a === 'bajar' || a === 'sina' || a === 'takror' || a === 'varaq') go(a);
    else if (a === 'chk') check(); else if (a === 'hint') showHint();
  });
  function onIn(e) {
    var t = e.target, id = t.getAttribute && t.getAttribute('data-id');
    if (!id || !elWin.contains(t) || (t.tagName !== 'INPUT' && t.tagName !== 'SELECT')) return;
    var structural = act(id, t.value);
    if (structural) render(); else drawPage();
    if (guided) {
      var st = steps[si];
      if (st && st.id === id) {
        clearTimeout(deb);
        var fire = function () {
          if (steps[si] !== st) return;
          var cur = $('[data-id="' + id + '"]', elWin), v = cur ? cur.value : t.value;
          if (judge(st, v)) nextStep();
          else if (String(v).trim() !== '') { var b = $('.ol-bub', elWin); if (b) { b.textContent = (cfg.hint && cfg.hint[st.key]) ? 'Hali emas: ' + cfg.hint[st.key] : "Hali emas, qiymatni tekshiring."; b.classList.add('bad'); } }
        };
        if (t.tagName === 'SELECT' || e.type === 'change') fire(); else deb = setTimeout(fire, 650);
      }
    }
  }
  root.addEventListener('input', onIn); root.addEventListener('change', onIn);
  window.addEventListener('resize', function () { if (ph !== 'varaq' && !token_busy()) render(); });
  function token_busy() { return document.activeElement && document.activeElement.tagName === 'INPUT'; }
  go('tanish');
}
window.SlaydSim = { start: StartSlide };
})();
