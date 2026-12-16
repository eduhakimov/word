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
  var order = cfg.order, ph = 'tanish', S = clone(cfg.init), HL = '', token = 0, deb = null;
  var U = { tab: 'Home', menu: '', dlg: '', pend: {} }, steps = [], si = 0, guided = false, attempts = 0, hinted = false;
  var PH = [['tanish', 'Tanish'], ['korsat', "Ko'rsat"], ['bajar', 'Bajar'], ['sina', 'Sina'], ['takror', 'Takror'], ['varaq', 'Tekshiruv']];
  var MARG = ['top', 'bottom', 'left', 'right'];
  var PRE = { normal: [2.54, 2.54, 2.54, 2.54], narrow: [1.27, 1.27, 1.27, 1.27], moderate: [2.54, 2.54, 1.91, 1.91], wide: [2.54, 2.54, 5.08, 5.08] };

  root.innerHTML = '<div class="ol-ph" role="tablist"></div><div class="ol-bar" aria-live="polite"></div><div class="ol-terms"></div>' +
    '<div class="ol-win"><div class="ol-ttl"><b>' + esc(cfg.file) + '</b><span>— Word</span></div><div class="ol-tabs2"></div><div class="ol-rib"></div>' +
    '<div class="ol-main"><div class="ol-pgw"><div class="ol-pg"></div></div><div class="ol-info"><table class="ol-tbl"></table></div></div>' +
    '<div class="ol-ov"></div></div>' +
    '<div class="ol-sheet"></div><p class="ol-note">' + cfg.note + '</p>';
  var elPh = $('.ol-ph', root), elBar = $('.ol-bar', root), elTerms = $('.ol-terms', root), elPg = $('.ol-pg', root), elTbl = $('.ol-tbl', root),
    elTabs = $('.ol-tabs2', root), elRib = $('.ol-rib', root), elOv = $('.ol-ov', root), elSheet = $('.ol-sheet', root), elWin = $('.ol-win', root);

  function view() {
    var v = clone(S);
    if (U.dlg === 'ps') MARG.forEach(function (k) { v[k] = U.pend[k]; });
    if (U.dlg === 'pa') { v.align = U.pend.align; v.indent = U.pend.indent; v.spacing = U.pend.spacing; }
    return v;
  }
  /* ---------- sahifa chizmasi ---------- */
  function drawPage() {
    var V = view(), wrap = elPg.parentNode, avail = window.innerWidth < 820 ? Math.max(120, Math.min(150, wrap.clientWidth - 76)) : Math.max(190, Math.min(260, wrap.clientWidth - 76));
    var k = avail / 210, W = 210 * k, H = 297 * k, t = V.top * 10 * k, b = V.bottom * 10 * k, l = V.left * 10 * k, r = V.right * 10 * k;
    var pitch = V.size * 1.15 * V.spacing * 25.4 / 72, n = Math.max(0, Math.min(60, Math.floor((297 - (V.top + V.bottom) * 10) / pitch)));
    var lh = pitch * k, bh = Math.max(2, V.size * 25.4 / 72 * k * 0.5), cw = Math.max(10, W - l - r), ind = V.indent * 10 * k;
    var pat = [96, 89, 98, 92, 94, 87, 99], plan = [0, 5, 7, 6, 8, 7, 6, 8], ls = '', rows = [], i;
    for (i = 0; rows.length < n; i++) { var L = plan[i % plan.length]; if (L === 0) rows.push({ h: 1 }); else for (var q = 0; q < L && rows.length < n; q++) rows.push({ f: q === 0, e: q === L - 1, c: q }); }
    rows.forEach(function (x, ix) {
      var wpx, st = '';
      if (x.h) { ls += '<div class="ol-ln h" style="height:' + lh + 'px;justify-content:center"><i style="width:' + (cw * 0.42) + 'px;height:' + (bh * 1.3) + 'px"></i></div>'; return; }
      var avl = cw - (x.f ? ind : 0);
      if (V.align === 'justify') wpx = x.e ? avl * 0.52 : avl; else wpx = avl * pat[(ix + x.c) % pat.length] / 100;
      st = V.align === 'center' ? 'justify-content:center' : V.align === 'right' ? 'justify-content:flex-end' : 'justify-content:flex-start';
      ls += '<div class="ol-ln" style="height:' + lh + 'px;' + st + '">' + (x.f && ind > 0 && V.align !== 'center' && V.align !== 'right' ? '<span class="ol-ind" style="width:' + ind + 'px"></span>' : '') + '<i style="width:' + Math.max(4, wpx) + 'px;height:' + bh + 'px"></i></div>';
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
      '<span class="ol-dim vt' + h('top') + '" style="left:-16px;top:0;height:' + t + 'px"></span>' + pill(-34, t / 2, fm(V.top * 10) + ' mm', 'top') +
      '<span class="ol-dim vt' + h('bottom') + '" style="left:-16px;top:' + (H - b) + 'px;height:' + b + 'px"></span>' + pill(-34, H - b / 2, fm(V.bottom * 10) + ' mm', 'bottom') +
      '<span class="ol-dim hz' + h('left') + '" style="top:-14px;left:0;width:' + l + 'px"></span>' + pill(l / 2, -26, fm(V.left * 10) + ' mm', 'left') +
      '<span class="ol-dim hz' + h('right') + '" style="top:-14px;left:' + (W - r) + 'px;width:' + r + 'px"></span>' + pill(W - r / 2, -26, fm(V.right * 10) + ' mm', 'right');
    elTbl.innerHTML = '<tr><th>Parametr</th><th>Qiymat</th><th>mm</th><th>px (96 dpi)</th></tr>' + order.map(function (key) {
      var c = conv(key, V[key]), mmx = c.mm, pxx = c.px;
      if (key === 'spacing') { mmx = fm(pitch) + ' mm'; pxx = fm(pitch * MM) + ' px'; }
      return '<tr' + (HL === key ? ' class="hl"' : '') + '><td>' + NM[key] + '</td><td>' + c.v + '</td><td>' + mmx + '</td><td>' + pxx + '</td></tr>';
    }).join('');
  }
  /* ---------- Word oynasi maketi ---------- */
  function lsOf(v) { return v == 1 ? 'single' : v == 1.5 ? '1.5' : v == 2 ? 'double' : 'multiple'; }
  function fld(id, lab, val, extra) { return '<label class="ol-df"><span>' + lab + '</span><input type="text" inputmode="decimal" data-id="' + id + '" value="' + val + '" autocomplete="off"' + (extra || '') + '></label>'; }
  function sel(id, lab, opts, cur) { return '<label class="ol-df"><span>' + lab + '</span><select data-id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function btn(id, ic, lab, cls) { return '<button type="button" class="ol-rb ' + (cls || '') + '" data-id="' + id + '"><i>' + ic + '</i>' + (lab ? '<span>' + lab + '</span>' : '') + '</button>'; }
  function render() {
    elTabs.innerHTML = ['File', 'Home', 'Insert', 'Layout', 'View'].map(function (t) { return '<button type="button" class="ol-tb' + (U.tab === t ? ' on' : '') + (t === 'File' ? ' fl' : '') + '" data-id="tab:' + t + '">' + t + '</button>'; }).join('');
    var rb = '';
    if (U.tab === 'Layout') rb = '<div class="ol-grp"><div class="ol-gr">' + btn('btn:margins', '▯', 'Margins ▾', U.menu ? 'act' : '') + btn('btn:orient', '⇆', 'Orientation ▾') + btn('btn:size', 'A4', 'Size ▾') + '</div><label>Page Setup</label></div>' +
      '<div class="ol-grp"><div class="ol-gr"><span class="ol-mini">Indent<br>Left: 0 cm<br>Right: 0 cm</span><span class="ol-mini">Spacing<br>Before: 0 pt<br>After: 8 pt</span></div><label>Paragraph</label></div>';
    else if (U.tab === 'Home') rb = '<div class="ol-grp"><div class="ol-gr"><select class="ol-fs" data-id="rb:font">' + FD.font.o.map(function (o) { return '<option' + (S.font === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>' +
      '<input class="ol-sz" type="text" inputmode="decimal" data-id="rb:size" value="' + fm(S.size) + '" aria-label="Font size" autocomplete="off">' + btn('x:b', 'B', '', 'sq') + btn('x:i', 'I', '', 'sq') + btn('x:u', 'U', '', 'sq') + '</div><label>Font</label></div>' +
      '<div class="ol-grp"><div class="ol-gr">' + btn('al:left', '☰', '', 'sq') + btn('al:center', '≡', '', 'sq') + btn('al:right', '☲', '', 'sq') + btn('al:justify', '☷', '', 'sq') + btn('x:ls', '↕', 'Line spacing ▾') + '</div><label>Paragraph <button type="button" class="ol-lau" data-id="btn:launch" aria-label="Paragraph dialog">⌟</button></label></div>';
    else rb = '<div class="ol-empty">Bu yorliqdagi tugmalar bu darsda kerak emas.</div>';
    elRib.innerHTML = rb;
    var ov = '';
    if (U.dlg === 'ps') ov = '<div class="ol-dlg" role="dialog" aria-label="Page Setup"><b>Page Setup</b><div class="ol-dt">Margins</div><div class="ol-dg">' + MARG.map(function (k) { return fld('ps:' + k, { top: 'Top', bottom: 'Bottom', left: 'Left', right: 'Right' }[k] + ' (sm)', fm(U.pend[k])); }).join('') + '</div><small>Orientation: Portrait · Apply to: Whole document</small><div class="ol-db"><button type="button" class="pri" data-id="ps:ok">OK</button><button type="button" data-id="ps:cancel">Cancel</button></div></div>';
    if (U.dlg === 'pa') ov = '<div class="ol-dlg" role="dialog" aria-label="Paragraph"><b>Paragraph</b><div class="ol-dt">Indents and Spacing</div><div class="ol-dg">' +
      sel('pa:align', 'Alignment', FD.align.o, U.pend.align) + sel('pa:special', 'Special', [['none', '(none)'], ['first', 'First line']], U.pend.indent > 0 ? 'first' : 'none') + fld('pa:by', 'By (sm)', fm(U.pend.indent), U.pend.indent > 0 ? '' : ' disabled') +
      sel('pa:ls', 'Line spacing', [['single', 'Single'], ['1.5', '1.5 lines'], ['double', 'Double'], ['multiple', 'Multiple']], lsOf(U.pend.spacing)) + fld('pa:at', 'At', fm(U.pend.spacing), lsOf(U.pend.spacing) === 'multiple' ? '' : ' disabled') +
      '</div><div class="ol-db"><button type="button" class="pri" data-id="pa:ok">OK</button><button type="button" data-id="pa:cancel">Cancel</button></div></div>';
    if (U.menu === 'margins') ov += '<div class="ol-menu" data-anchor="btn:margins">' + [['normal', 'Normal', 'Top 2,54 · Left 2,54'], ['narrow', 'Narrow', 'Top 1,27 · Left 1,27'], ['moderate', 'Moderate', 'Top 2,54 · Left 1,91'], ['wide', 'Wide', 'Top 2,54 · Left 5,08']].map(function (m) { return '<button type="button" data-id="menu:' + m[0] + '"><b>' + m[1] + '</b><small>' + m[2] + '</small></button>'; }).join('') + '<button type="button" class="cm" data-id="menu:custom"><b>Custom Margins…</b></button></div>';
    elOv.innerHTML = ov;
    if (U.dlg && !root._dlgOpen && window.innerWidth < 820) { try { elPg.scrollIntoView({ block: 'start' }); } catch (e) {} }
    root._dlgOpen = !!U.dlg;
    drawPage(); place();
  }
  function place() {
    var wr = elWin.getBoundingClientRect(), st = steps[si], tg = guided && st ? $('[data-id="' + st.id + '"]', elWin) : null;
    $$('.ol-pulse', elWin).forEach(function (x) { x.classList.remove('ol-pulse'); });
    var old = $('.ol-bub', elWin); if (old) old.remove();
    var menu = $('.ol-menu', elOv), anc = menu && $('[data-id="' + menu.getAttribute('data-anchor') + '"]', elRib);
    if (menu && anc) { var ar = anc.getBoundingClientRect(); menu.style.left = Math.max(4, Math.min(ar.left - wr.left, wr.width - 214)) + 'px'; menu.style.top = (ar.bottom - wr.top + 2) + 'px'; }
    if (!tg) return;
    tg.classList.add('ol-pulse'); try { tg.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    wr = elWin.getBoundingClientRect();
    var r = tg.getBoundingClientRect(), b = document.createElement('div'); b.className = 'ol-bub'; b.textContent = st.say; elWin.appendChild(b);
    var bw = Math.min(230, wr.width - 12); b.style.width = bw + 'px';
    var left = Math.max(6, Math.min(r.left - wr.left + r.width / 2 - bw / 2, wr.width - bw - 6)), top = r.bottom - wr.top + 10;
    if (tg.closest('.ol-dlg') && !tg.closest('.ol-db')) top = r.top - wr.top - 48, b.classList.add('up');
    if (top + 52 > wr.height) { top = r.top - wr.top - 54; b.classList.add('up'); }
    b.style.left = left + 'px'; b.style.top = top + 'px';
  }
  /* ---------- amallar (haqiqiy Word kabi) ---------- */
  function parse(v) { return parseFloat(String(v).replace(',', '.')); }
  function act(id, val) {
    var m;
    if (id.indexOf('tab:') === 0) { U.tab = id.slice(4); U.menu = ''; return 1; }
    if (id === 'btn:margins') { U.menu = U.menu ? '' : 'margins'; return 1; }
    if (id === 'btn:launch') { U.menu = ''; U.dlg = 'pa'; U.pend = { align: S.align, indent: S.indent, spacing: S.spacing }; return 1; }
    if (id === 'menu:custom') { U.menu = ''; U.dlg = 'ps'; U.pend = { top: S.top, bottom: S.bottom, left: S.left, right: S.right }; return 1; }
    if ((m = /^menu:(\w+)$/.exec(id)) && PRE[m[1]]) { MARG.forEach(function (k, i) { S[k] = PRE[m[1]][i]; }); U.menu = ''; return 1; }
    if (id === 'ps:ok') { MARG.forEach(function (k) { S[k] = U.pend[k]; }); U.dlg = ''; return 1; }
    if (id === 'pa:ok') { S.align = U.pend.align; S.indent = U.pend.indent; S.spacing = U.pend.spacing; U.dlg = ''; return 1; }
    if (id === 'ps:cancel' || id === 'pa:cancel') { U.dlg = ''; return 1; }
    if (/^al:/.test(id)) { S.align = id.slice(3); return 1; }
    if (m = /^ps:(\w+)$/.exec(id)) { var v = parse(val); if (!isNaN(v)) U.pend[m[1]] = v; return 0; }
    if (id === 'pa:align') { U.pend.align = val; return 0; }
    if (id === 'pa:special') { U.pend.indent = val === 'first' ? 1.27 : 0; return 1; }
    if (id === 'pa:by') { var b = parse(val); if (!isNaN(b)) U.pend.indent = b; return 0; }
    if (id === 'pa:ls') { if (val === 'multiple') U.pend.spacing = (U.pend.spacing === 1 || U.pend.spacing === 1.5 || U.pend.spacing === 2) ? 1.15 : U.pend.spacing; else U.pend.spacing = val === 'single' ? 1 : val === '1.5' ? 1.5 : 2; return 1; }
    if (id === 'pa:at') { var a = parse(val); if (!isNaN(a)) U.pend.spacing = a; return 0; }
    if (id === 'rb:font') { S.font = val; return 0; }
    if (id === 'rb:size') { var z = parse(val); if (!isNaN(z)) S.size = z; return 0; }
    return 0;
  }
  /* ---------- qadamlar (deklarativ) ---------- */
  function buildSteps() {
    var L = [], tab = 'Home', has = function (k) { return order.indexOf(k) > -1; }, say = cfg.say, to = function (t) { if (tab !== t) { L.push({ id: 'tab:' + t, t: t, say: t + " yorlig'ini bosing", k: 'click' }); tab = t; } };
    if (MARG.some(has)) {
      to('Layout');
      L.push({ id: 'btn:margins', t: 'Margins', say: 'Margins tugmasini bosing', k: 'click' });
      L.push({ id: 'menu:custom', t: 'Custom Margins', say: "Ro'yxatdan Custom Margins… ni tanlang", k: 'click' });
      MARG.filter(has).forEach(function (k) { L.push({ id: 'ps:' + k, t: NM[k], say: say[k], k: 'type', key: k }); });
      L.push({ id: 'ps:ok', t: 'OK', say: 'OK tugmasini bosing', k: 'click' });
    }
    if (has('font') || has('size')) {
      to('Home');
      if (has('font')) L.push({ id: 'rb:font', t: 'Font', say: say.font, k: 'sel', key: 'font', val: disp('font') });
      if (has('size')) L.push({ id: 'rb:size', t: 'Size', say: say.size, k: 'type', key: 'size' });
    }
    if (has('align') || has('indent') || has('spacing')) {
      to('Home');
      L.push({ id: 'btn:launch', t: 'Paragraph oynasi', say: "Paragraph guruhidagi ⌟ belgisini bosing", k: 'click' });
      if (has('align')) L.push({ id: 'pa:align', t: 'Alignment', say: say.align, k: 'sel', key: 'align', val: disp('align') });
      if (has('indent')) { L.push({ id: 'pa:special', t: 'Special', say: "Special ro'yxatidan First line ni tanlang", k: 'sel', key: 'special', val: 'first' }); L.push({ id: 'pa:by', t: 'By', say: say.indent, k: 'type', key: 'indent' }); }
      if (has('spacing')) {
        var sp = disp('spacing'), o = lsOf(sp);
        if (o !== 'multiple') L.push({ id: 'pa:ls', t: 'Line spacing', say: "Line spacing ro'yxatidan " + { single: 'Single', '1.5': '1.5 lines', double: 'Double' }[o] + ' ni tanlang', k: 'sel', key: 'ls', val: o });
        else { if (lsOf(cfg.init.spacing) !== 'multiple') L.push({ id: 'pa:ls', t: 'Line spacing', say: "Line spacing ro'yxatidan Multiple ni tanlang", k: 'sel', key: 'ls', val: 'multiple' }); L.push({ id: 'pa:at', t: 'At', say: say.spacing, k: 'type', key: 'spacing' }); }
      }
      L.push({ id: 'pa:ok', t: 'OK', say: 'OK tugmasini bosing', k: 'click' });
    }
    return L;
  }
  function stepVal(st) { return st.k === 'type' ? fm(disp(st.key)) : st.val; }
  function judge(st, val) { if (st.k === 'click') return true; if (st.k === 'sel') return String(val) === String(st.val); return ok(st.key, parse(val)); }
  function setBarStep() {
    var st = steps[si]; bar('Qadam ' + (si + 1) + '/' + steps.length + ': <b>' + esc(st.t) + '</b>', ph === 'korsat' ? [["To’xtat", 'stop', 1]] : []);
  }
  function nextStep() {
    si++; HL = '';
    if (si >= steps.length) { guided = false; steps = []; render(); fin(); return; }
    var st = steps[si]; HL = st.key && FD[st.key] ? st.key : ''; setBarStep(); render();
  }
  function fin() {
    if (ph === 'bajar') { mine.done.bajar = 1; save(); phaseBtns(); bar("<span class='ok'>Barcha qadamlar to’g’ri!</span> Endi yordamsiz sinaymiz.", [['Sina ›', 'sina']]); }
    if (ph === 'korsat') { mine.done.korsat = 1; save(); phaseBtns(); bar("<span class='ok'>Tayyor.</span> Endi o’zingiz bosib bajaring.", [['Bajar ›', 'bajar']]); }
  }
  function wrong(el) {
    el.classList.remove('ol-shake'); void el.offsetWidth; el.classList.add('ol-shake');
    var b = $('.ol-bub', elWin); if (b) { var t = b.textContent; b.textContent = "Bu yer emas. Sariq halqani bosing."; b.classList.add('bad'); setTimeout(function () { if (b.parentNode) { b.textContent = t; b.classList.remove('bad'); } }, 1400); }
  }
  /* ---------- bosqichlar ---------- */
  function bar(html, btns) {
    elBar.innerHTML = '<span>' + html + '</span><span style="display:flex;gap:8px;flex-wrap:wrap">' + (btns || []).map(function (b) { return '<button type="button" class="ol-btn' + (b[2] ? ' g' : '') + '" data-b="' + b[1] + '">' + b[0] + '</button>'; }).join('') + '</span>';
  }
  function phaseBtns() {
    elPh.innerHTML = PH.map(function (p, i) { return '<button type="button" role="tab" class="' + (ph === p[0] ? 'on ' : '') + (mine.done[p[0]] ? 'done' : '') + '" data-p="' + p[0] + '"><i>' + (mine.done[p[0]] ? '✓' : i + 1) + '</i>' + p[1] + '</button>'; }).join('');
  }
  function conText(k) { var c = conv(k, cfg.rule[k] instanceof Array ? cfg.rule[k][0] : cfg.rule[k]); return c.v + (c.mm !== '–' && k !== 'spacing' ? ' = ' + c.mm + ' ≈ ' + c.px : '') + (k === 'spacing' ? ' (14 pt da qator qadami ≈ ' + fm(14 * 1.15 * 1.5 * 25.4 / 72) + ' mm)' : ''); }
  function ruleDoc() { var d = clone(cfg.rule); KEYS.forEach(function (k) { if (Array.isArray(d[k])) d[k] = d[k][0]; }); return d; }
  function go(p) {
    token++; ph = p; si = 0; attempts = 0; hinted = false; HL = ''; guided = false; steps = [];
    U = { tab: 'Home', menu: '', dlg: '', pend: {} };
    elTerms.style.display = p === 'tanish' ? '' : 'none'; elSheet.style.display = p === 'varaq' ? '' : 'none'; elWin.style.display = p === 'varaq' ? 'none' : '';
    if (p === 'tanish') {
      S = ruleDoc(); U.tab = 'Layout';
      elTerms.innerHTML = cfg.terms.map(function (t, i) { return '<button type="button" class="olt" data-i="' + i + '"><b>' + esc(t.n) + '</b><span>' + esc(t.t) + '</span>' + (t.hl ? '<em>' + esc(conText(t.hl)) + '</em>' : '') + '</button>'; }).join('');
      bar("Termin kartasini bosing: sahifada o’sha o’lcham sariq bo’lib yonadi.", [["Ko'rsat ›", 'next']]);
    } else if (p === 'korsat') { S = clone(cfg.init); bar("Men hamma qadamni o’zim bosib ko’rsataman. <b>Boshlash</b> tugmasini bosing.", [['Boshlash', 'play']]); }
    else if (p === 'bajar') { S = clone(cfg.init); steps = buildSteps(); guided = true; var f = steps[0]; HL = f.key && FD[f.key] ? f.key : ''; setBarStep(); }
    else if (p === 'sina') { S = clone(cfg.init); bar('<b>Yordamsiz sinov.</b> ' + esc(cfg.task) + ' Oynada hech narsa ko’rsatilmaydi: hamma amalni o’zingiz toping. Tayyor bo’lsa Tekshirni bosing.', [['Tekshir', 'chk'], ['Qoida kartasi (yulduz −1)', 'hint', 1]]); }
    else if (p === 'takror') { S = ruleDoc(); breakDoc(); bar("<b>Takror: xatoni top.</b> Hujjatda 3 ta o’lcham noto’g’ri. Oyna orqali toping va to’g’rilang (OK bosishni unutmang), so’ng Tekshirni bosing.", [['Tekshir', 'chk']]); }
    else if (p === 'varaq') { buildSheet(); bar("<b>Tekshiruv varaqasi.</b> O’z hujjatingizni shu raqamlar bo’yicha tekshiring, so’ng mini testni yeching.", []); }
    phaseBtns(); if (p !== 'varaq') render();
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
  function ok(k, v) {
    var tg = cfg.rule[k], list = Array.isArray(tg) ? tg : [tg];
    return list.some(function (x) { return typeof x === 'number' ? Math.abs(+v - x) <= (FD[k].u === 'sm' ? 0.03 : 0.001) : String(v) === String(x); });
  }
  function disp(k) { var t = cfg.rule[k]; return Array.isArray(t) ? t[0] : t; }
  function check() {
    if (U.dlg) { bar("<span class='bad'>Oyna ochiq.</span> O’zgarishlar saqlanishi uchun avval OK ni bosing.", [['Tekshir', 'chk']]); return; }
    attempts++; var bad = order.filter(function (k) { return !ok(k, S[k]); });
    if (!bad.length) {
      mine.done[ph] = 1; var stars = 1;
      if (ph === 'sina') { stars = hinted ? 1 : attempts === 1 ? 3 : attempts <= 3 ? 2 : 1; mine.stars = Math.max(mine.stars || 0, stars); }
      save(); phaseBtns();
      bar("<span class='ok'>To’g’ri!</span> " + (ph === 'sina' ? '<span class="ol-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span> ' : '') + 'Hammasi qoidaga mos.', [[ph === 'sina' ? 'Takror ›' : 'Tekshiruv varaqasi ›', ph === 'sina' ? 'takror' : 'varaq']]);
    } else {
      bar("<span class='bad'>Noto’g’ri: " + esc(bad.map(function (k) { return NM[k]; }).join(', ')) + '.</span> Qayta ko’ring (urinish ' + attempts + ').', [['Tekshir', 'chk'], ph === 'sina' ? ['Qoida kartasi (yulduz −1)', 'hint', 1] : null].filter(Boolean));
    }
  }
  function showHint() {
    hinted = true;
    elBar.firstChild.insertAdjacentHTML('beforeend', '<br><span class="dim">' + order.map(function (k) { return NM[k] + ' = <b>' + esc(conv(k, disp(k)).v) + '</b>'; }).join(' · ') + '</span>');
  }
  async function play() {
    var my = ++token; S = clone(cfg.init); U = { tab: 'Home', menu: '', dlg: '', pend: {} }; steps = buildSteps(); si = 0; guided = true;
    var cur = document.createElement('div'); cur.className = 'ol-cur'; elWin.appendChild(cur);
    for (si = 0; si < steps.length; si++) {
      var st = steps[si]; HL = st.key && FD[st.key] ? st.key : ''; setBarStep(); render(); await sleep(500); if (my !== token) { cur.remove(); return; }
      var el = $('[data-id="' + st.id + '"]', elWin);
      if (el) { var wr = elWin.getBoundingClientRect(), r = el.getBoundingClientRect(); cur.style.left = (r.left - wr.left + r.width / 2) + 'px'; cur.style.top = (r.top - wr.top + r.height / 2) + 'px'; }
      await sleep(600); if (my !== token) { cur.remove(); return; }
      if (st.k === 'type') { var txt = stepVal(st); el.focus(); for (var c = 1; c <= txt.length; c++) { el.value = txt.slice(0, c); act(st.id, el.value); drawPage(); await sleep(120); if (my !== token) { cur.remove(); return; } } }
      else if (st.k === 'sel') { el.value = st.val; act(st.id, st.val); }
      else act(st.id);
      await sleep(500); if (my !== token) { cur.remove(); return; }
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
window.OlchovSim = { start: Start };
})();
