/* Word simulyatori: soxta Word oynasida bosib o'rganish.  Bosqichlar: tanish > ko'rsat > bajar > sina > takrorla */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function h(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/* ---------- lenta tarkibi (haqiqiy Word nomlari bilan) ---------- */
var TABTIP = {
  File: "hujjat bilan ishlash menyusi: saqlash, ochish, chop etish",
  Home: "matn va abzasni formatlash asboblari",
  Insert: "rasm, jadval va boshqa obyektlar qo'shish",
  Layout: "sahifa tuzilishi: maydonlar, yo'nalish, o'lcham",
  View: "hujjatni qanday ko'rish: ko'rinish, chizg'ich, masshtab"
};
function C(id, label, ic, tip, o) { o = o || {}; o.id = id; o.label = label; o.ic = ic; o.tip = tip; return o; }
var RB = {
  Home: [
    ['Clipboard', [C('paste', 'Paste', '⎘', "nusxalangan matnni joylaydi"), C('cut', 'Cut', '✂', "belgilangan matnni kesib oladi"), C('copy', 'Copy', '⧉', "belgilangan matnni nusxalaydi")]],
    ['Font', [C('bold', 'Bold', 'B', "matnni qalin qiladi"), C('italic', 'Italic', 'I', "matnni qiya qiladi"), C('underline', 'Underline', 'U', "matn tagiga chizadi")]],
    ['Paragraph', [C('alignl', 'Left', '☰', "abzasni chapga tekislaydi"), C('alignc', 'Center', '≡', "abzasni o'rtaga qo'yadi"), C('bullets', 'Bullets', '•≡', "markerli ro'yxat tuzadi")]],
    ['Styles', [C('normal', 'Normal', 'Aa', "oddiy matn uslubi"), C('h1', 'Heading 1', 'H1', "sarlavha uslubi")]]
  ],
  Insert: [
    ['Pages', [C('blankpg', 'Blank Page', '□', "bo'sh sahifa qo'shadi"), C('pgbrk', 'Page Break', '⇩', "keyingi sahifaga o'tkazadi")]],
    ['Tables', [C('table', 'Table', '▦', "jadval qo'shadi")]],
    ['Illustrations', [C('pic', 'Pictures', '▣', "rasm qo'shadi"), C('shapes', 'Shapes', '△', "shakllar qo'shadi")]],
    ['Links', [C('link', 'Link', '⚓', "havola qo'shadi")]]
  ],
  Layout: [
    ['Page Setup', [C('margins', 'Margins', '▯', "sahifa maydonlarini o'zgartiradi"), C('orient', 'Orientation', '⇆', "sahifa yo'nalishini (tik/yotiq) o'zgartiradi"), C('psize', 'Size', 'A4', "qog'oz o'lchamini tanlaydi")]],
    ['Paragraph', [C('indent', 'Indent', '⇥', "abzas bo'shlig'ini o'zgartiradi"), C('spacing', 'Spacing', '↕', "abzas oralig'ini o'zgartiradi")]]
  ],
  View: [
    ['Views', [C('v:read', 'Read Mode', '▤', "o'qish rejimi", { ev: 'view:read' }), C('v:print', 'Print Layout', '▥', "sahifa chop etiladigandek ko'rinadi", { ev: 'view:print' }), C('v:web', 'Web Layout', '▧', "veb-sahifa ko'rinishi", { ev: 'view:web' }), C('v:draft', 'Draft', '≣', "faqat matn, bezaksiz", { ev: 'view:draft' })]],
    ['Show', [C('ruler', 'Ruler', '', "gorizontal va vertikal chizg'ichni ko'rsatadi", { chk: 'ruler' }), C('grid', 'Gridlines', '', "sahifaga to'r chiziqlarini chizadi", { chk: 'grid' }), C('navp', 'Navigation Pane', '', "chap tomonda navigatsiya panelini ochadi", { chk: 'navp' })]],
    ['Zoom', [C('zoomdlg', 'Zoom', '⌕', "masshtab oynasini ochadi (bu simulyatorda foizni slayder bilan belgilang)"), C('zoom100', '100%', '1:1', "masshtabni 100% ga qaytaradi"), C('zoom1p', 'One Page', '▯', "butun sahifani sig'diradi"), C('zoompw', 'Page Width', '↔', "sahifa enini oynaga moslaydi")]]
  ]
};
var CTL = {};
Object.keys(RB).forEach(function (t) { RB[t].forEach(function (g) { g[1].forEach(function (c) { c.ev = c.ev || ('btn:' + c.id); c.tab = t; CTL[c.ev] = c; }); }); });
var NAMES = {
  'btn:rbtn': ["Lentani yig'ish tugmasi (˄)", "lentani yig'adi yoki qaytaradi"],
  'qat:save': ["Tezkor kirish panelidagi Save", "hujjatni saqlaydi"],
  'bs:save': ["Save", "hujjatni saqlaydi"], 'bs:saveas': ["Save As", "hujjatni boshqa nom yoki joyga saqlaydi"],
  'bs:back': ["Orqaga strelka", "File menyusini yopadi"],
  'dlg:save': ["Save tugmasi", "nomni tasdiqlab saqlaydi"], 'dlg:cancel': ["Cancel", "saqlashni bekor qiladi"],
  'view:print': ["Print Layout", "sahifa chop etiladigandek ko'rinadi"], 'view:read': ["Read Mode", "o'qish rejimi"],
  'view:web': ["Web Layout", "veb-sahifa ko'rinishi"], 'view:draft': ["Draft", "faqat matn"]
};
['Info', 'New', 'Open', 'Print', 'Share', 'Options'].forEach(function (n) { NAMES['bs:' + n.toLowerCase()] = [n, "File menyusining boshqa bo'limi"]; });

/* ---------- lug'at ---------- */
var BASE = { tab: 'Home', ribbon: 'full', peek: false, ruler: false, grid: false, navp: false, zoom: 100, view: 'print',
  backstage: false, dlg: false, dlgName: 'Hujjat1', name: 'Hujjat1', saved: false, dirty: false };
var DOC = ['<b>Semestr hisoboti</b>',
  "Ushbu hisobotda 2026-yil kuzgi semestrda bajarilgan ishlar qisqacha bayon qilinadi.",
  "Guruhda 16 hafta davomida dars o'tildi, davomat o'rtacha 94 foizni tashkil etdi.",
  "Talabalar fakultet miqyosidagi ikkita tadbirda ishtirok etdi va natijalarini taqdim etdi.",
  "Keyingi semestrda davomatni yanada oshirish va o'zlashtirishi past talabalar bilan ishlash rejalashtirilgan."];

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function assign(a, b) { for (var k in b) a[k] = b[k]; return a; }

/* ---------- oynani chizish ---------- */
function ribbonHTML(S) {
  var t = RB[S.tab];
  if (!t) return '<div class="rempty">Bu yorliqdagi tugmalar bu darsda kerak emas.</div>';
  return t.map(function (g) {
    return '<div class="rgrp" data-g="' + g[0] + '"><div class="rbs">' + g[1].map(function (c) {
      var on = c.chk && S[c.chk];
      return '<button type="button" class="rbn' + (c.chk ? ' chk' : '') + (on ? ' on' : '') + '" data-ev="' + c.ev + '" title="' + esc(c.label) + '">' +
        (c.chk ? '<i class="bx">' + (on ? '✓' : '') + '</i>' : '<i>' + esc(c.ic) + '</i>') + '<span>' + esc(c.label) + '</span></button>';
    }).join('') + '</div><label>' + g[0] + '</label></div>';
  }).join('');
}
function winHTML(S) {
  var tabs = ['File', 'Home', 'Insert', 'Layout', 'View'].map(function (n) {
    return '<button type="button" class="wtab' + (n === 'File' ? ' file' : '') + (S.tab === n && !S.backstage ? ' on' : '') + '" data-ev="tab:' + n + '">' + n + '</button>';
  }).join('');
  var rcls = S.ribbon === 'full' ? 'full' : (S.peek ? 'peek' : 'hid');
  var doc = DOC.map(function (p, i) { return '<p' + (i === 0 ? ' class="ttl"' : '') + '>' + p + '</p>'; }).join('');
  var read = S.view === 'read';
  var nm = S.name + (S.saved ? ' — Saved' : ' — Word') + (S.dirty ? ' ●' : '');
  var svg = function (d) { return '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">' + d + '</svg>'; };
  return '' +
    '<div class="ww-title"><span class="ww-qa"><button type="button" class="qb" data-ev="qat:save" title="Save">' + svg('<path d="M2.5 2.5h8l3 3v8h-11z"/><path d="M5 2.5v3.5h5V2.5M5 13.5V9h6v4.5"/>') + '</button>' +
      '<button type="button" class="qb dis" tabindex="-1" aria-hidden="true">' + svg('<path d="M3 6h7a3 3 0 0 1 0 6H6M3 6l3-3M3 6l3 3"/>') + '</button>' +
      '<button type="button" class="qb dis" tabindex="-1" aria-hidden="true">' + svg('<path d="M13 6H6a3 3 0 0 0 0 6h4M13 6l-3-3M13 6l-3 3"/>') + '</button></span>' +
      '<b>' + esc(nm) + '</b><span class="ww-dots"><i></i><i></i><i></i></span></div>' +
    (read ? '<div class="ww-readbar"><span>O’qish rejimi</span><button type="button" data-ev="view:print">Tahrirlashga qaytish</button></div>' :
    '<div class="ww-tabs">' + tabs + '<button type="button" class="wcol" data-ev="btn:rbtn" title="' + (S.ribbon === 'full' ? 'Collapse the Ribbon' : 'Pin the ribbon') + '">' + (S.ribbon === 'full' ? '˄' : '˅') + '</button></div>' +
    '<div class="ww-rw ' + rcls + '"><div class="ww-ribbon">' + ribbonHTML(S) + '</div></div>') +
    '<div class="ww-main">' + (S.navp ? '<div class="ww-nav"><b>Navigation</b><u></u><u></u><u></u></div>' : '') +
    '<div class="ww-canvas v-' + S.view + '"><div class="ww-scale"><div class="ww-zoom">' +
      (S.ruler && S.view === 'print' ? '<div class="ww-rh" title="Ruler"><span class="m l"></span><span class="m r"></span><s class="i1"></s><s class="i2"></s></div><div class="ww-rv"></div>' : '') +
      '<div class="ww-sheet' + (S.grid ? ' grid' : '') + '">' + doc + '</div></div></div></div></div>' +
    '<div class="ww-status"><span class="sl">Sahifa 1/1 · 62 so’z</span><span class="sr">' +
      '<button type="button" class="vi' + (S.view === 'read' ? ' on' : '') + '" data-ev="view:read" title="Read Mode">▤</button>' +
      '<button type="button" class="vi' + (S.view === 'print' ? ' on' : '') + '" data-ev="view:print" title="Print Layout">▥</button>' +
      '<button type="button" class="vi' + (S.view === 'web' ? ' on' : '') + '" data-ev="view:web" title="Web Layout">▧</button>' +
      '<span class="ww-zoomc"><button type="button" class="zb" data-ev="zoom:-" aria-label="Kichraytirish">−</button>' +
      '<input type="range" min="10" max="500" step="1" value="' + S.zoom + '" aria-label="Masshtab" data-ev="zoom">' +
      '<button type="button" class="zb" data-ev="zoom:+" aria-label="Kattalashtirish">+</button><b class="zv">' + Math.round(S.zoom) + '%</b></span></span></div>' +
    (S.backstage ? '<div class="ww-bs"><div class="bsm"><button type="button" class="bsb" data-ev="bs:back" aria-label="Orqaga">←</button>' +
      ['Info', 'New', 'Open', 'Save', 'Save As', 'Print', 'Share', 'Options'].map(function (n) {
        var e = n === 'Save' ? 'bs:save' : n === 'Save As' ? 'bs:saveas' : 'bs:' + n.toLowerCase();
        return '<button type="button" data-ev="' + e + '">' + n + '</button>';
      }).join('') + '</div><div class="bsr"><b>' + (S.saved ? esc(S.name) : 'Hujjat1') + '</b><small>' + (S.saved ? 'Saqlangan hujjat' : "Hali saqlanmagan hujjat") + '</small></div></div>' : '') +
    (S.dlg ? '<div class="ww-dlgw"><div class="ww-dlg" role="dialog" aria-label="Save As"><b>Save As</b><div class="dl">Saqlash joyi: <u>Bu kompyuter › Hujjatlar</u></div>' +
      '<label class="dl">Fayl nomi<input type="text" class="adn" data-ev="dlg:name" value="' + esc(S.dlgName) + '" maxlength="40" autocomplete="off"></label><div class="dl">Turi: Word Document (*.docx)</div>' +
      '<div class="db"><button type="button" class="pri" data-ev="dlg:save">Save</button><button type="button" data-ev="dlg:cancel">Cancel</button></div></div></div>' : '');
}
function dims(root) {
  var c = $('.ww-canvas', root);
  return { cw: (c ? c.clientWidth : root.clientWidth) || 320, ch: (c ? c.clientHeight : 280) || 280 };
}
function K(root) { return Math.max(.3, (root.clientWidth || 320) / 640); }
function fitW(root) { var d = dims(root); return Math.max(10, Math.min(500, (d.cw - 18) / (560 * K(root)) * 100)); }
function fitOne(root) { var d = dims(root); return Math.max(10, Math.min(fitW(root), (d.ch - 16) / (792 * K(root)) * 100)); }
function scaleCanvas(root, S) {
  var sc = $('.ww-scale', root), zm = $('.ww-zoom', root);
  if (!sc) return;
  var k = K(root) * S.zoom / 100, rv = (S.ruler && S.view === 'print') ? 18 : 0;
  var w = (560 + rv) * k, hh = (792 + rv) * k;
  zm.style.transform = 'scale(' + k + ')';
  sc.style.width = w + 'px'; sc.style.height = hh + 'px';
  var cv = $('.ww-canvas', root); if (cv && cv.classList.contains('v-web')) { sc.style.width = '100%'; }
}
function paint(root, S) { root.innerHTML = winHTML(S); scaleCanvas(root, S); }

/* ---------- dars ---------- */
function Lesson(box, cfg) {
  var S, phase = 'tanish', step = 0, mistakes = 0, hints = 0, token = 0, curTarget = null, stars = 0, termSeen = {};
  var PH = [['tanish', 'Tanish'], ['korsat', "Ko'rsat"], ['bajar', 'Bajar'], ['sina', "Sinab ko'r"], ['takror', 'Takrorla']];
  box.innerHTML = '<div class="am-ph" role="tablist" aria-label="Bosqichlar"></div>' +
    '<div class="am-stage"><div class="ww" tabindex="0" aria-label="Word simulyatori"></div><div class="am-ghost" hidden></div><div class="am-keycap" hidden></div></div>' +
    '<div class="am-keys" hidden></div><div class="am-terms" hidden></div>' +
    '<div class="am-coach" aria-live="polite"><div class="act"></div><div class="acb"></div></div><div class="am-end" hidden></div>';
  var phEl = $('.am-ph', box), root = $('.ww', box), ghost = $('.am-ghost', box), keycap = $('.am-keycap', box), keysEl = $('.am-keys', box),
    termsEl = $('.am-terms', box), ct = $('.act', box), cb = $('.acb', box), endEl = $('.am-end', box);

  phEl.innerHTML = PH.map(function (p, i) { return '<button type="button" role="tab" data-p="' + p[0] + '"><i>' + (i + 1) + '</i>' + p[1] + '</button>'; }).join('');
  phEl.onclick = function (e) { var b = e.target.closest('[data-p]'); if (b) go(b.dataset.p); };

  function say(t, kind) { ct.className = 'act ' + (kind || ''); ct.innerHTML = t; }
  function btn(label, cls, fn) { var b = h('button', cls || '', label); b.type = 'button'; b.onclick = fn; cb.appendChild(b); return b; }
  function render() { paint(root, S); markTarget(); }
  function markTarget() {
    $$('.tgt', box).forEach(function (e) { e.classList.remove('tgt'); });
    if (!curTarget) return;
    var e = targetEl(curTarget); if (e) e.classList.add('tgt');
  }
  function targetEl(ev) {
    if (ev.indexOf('key:') === 0) return $('.am-keys [data-kev="' + ev + '"]', box);
    if (ev === 'zoom') return $('input[type=range]', root);
    if (ev === 'sheet') return $('.ww-canvas', root);
    if (ev === 'dlg:name') return $('.adn', root);
    return $('[data-ev="' + ev + '"]', root);
  }
  function match(want) {
    var d = deriv();
    for (var k in want) {
      var w = want[k], v = d[k];
      if (w === 'fit1') { if (Math.abs(S.zoom - fitOne(root)) > 5) return false; }
      else if (w === 'fitw') { if (Math.abs(S.zoom - fitW(root)) > 5) return false; }
      else if (Array.isArray(w)) { if (v < w[0] || v > w[1]) return false; }
      else if (v !== w) return false;
    }
    return true;
  }
  function deriv() { var d = clone(S); d.nm = String(S.name).trim().toLowerCase().replace(/\.docx$/, ''); return d; }
  function nameOf(ev) {
    var p = ev.split(':'), k = p[0];
    if (k === 'tab') return ["«" + p[1] + "» yorlig'i", TABTIP[p[1]]];
    if (CTL[ev]) return ["«" + CTL[ev].label + "»", CTL[ev].tip];
    if (NAMES[ev]) return ["«" + NAMES[ev][0] + "»", NAMES[ev][1]];
    if (k === 'key') return ["Bu tugmalar birikmasi", "hozir kerak emas"];
    if (k === 'zoom') return ["Masshtab", "hozir " + Math.round(S.zoom) + "%"];
    return [ev, ''];
  }
  function explain(ev) { var n = nameOf(ev); return '<b>' + n[0] + '</b>' + (n[1] ? ' — ' + n[1] + '.' : '.'); }

  /* ---- hodisa ---- */
  function effect(ev, m) {
    var p = ev.split(':'), k = p[0], a = p[1];
    if (k === 'tab') { if (a === 'File') { S.backstage = true; return; } S.tab = a; if (S.ribbon === 'tabs') S.peek = true; return; }
    if (k === 'btn') {
      if (a === 'rbtn') { S.ribbon = S.ribbon === 'full' ? 'tabs' : 'full'; S.peek = false; return; }
      var hit = true;
      if (a === 'ruler') S.ruler = !S.ruler; else if (a === 'grid') S.grid = !S.grid; else if (a === 'navp') S.navp = !S.navp;
      else if (a === 'zoom100') S.zoom = 100; else if (a === 'zoom1p') S.zoom = fitOne(root); else if (a === 'zoompw') S.zoom = fitW(root); else hit = false;
      if (S.peek) S.peek = false; return;
    }
    if (k === 'view') { S.view = a; return; }
    if (k === 'key') { if (a === 'ctrl+f1') { S.ribbon = S.ribbon === 'full' ? 'tabs' : 'full'; S.peek = false; } else if (a === 'ctrl+s') save(); return; }
    if (k === 'qat') { save(); return; }
    if (k === 'bs') { if (a === 'back') S.backstage = false; else if (a === 'save') { save(); } else if (a === 'saveas') { S.backstage = false; openDlg(); } return; }
    if (k === 'dlg') {
      if (a === 'name') S.dlgName = m && m.v != null ? m.v : S.dlgName;
      else if (a === 'save') { var n = String(S.dlgName).replace(/\.docx$/i, '').trim(); if (!n) { S.dlgName = 'Hujjat1'; n = 'Hujjat1'; } S.name = n; S.saved = true; S.dirty = false; S.dlg = false; }
      else if (a === 'cancel') S.dlg = false;
      return;
    }
    if (k === 'zoom') { var z = m && m.z != null ? m.z : S.zoom; S.zoom = Math.max(10, Math.min(500, z)); return; }
    if (k === 'sheet') { if (S.peek) S.peek = false; }
  }
  function openDlg() { S.dlg = true; S.dlgName = S.name; }
  function save() { S.backstage = false; if (!S.saved) openDlg(); else S.dirty = false; }

  function fire(ev, m, fromDemo) {
    effect(ev, m);
    if (ev !== 'dlg:name') render();
    if (fromDemo) return;
    after(ev, m);
  }

  /* ---- bosqichlar mantig'i ---- */
  function after(ev, m) {
    if (ev === 'sheet') return;
    if (phase === 'bajar') {
      var st = cfg.bajar[step];
      if (st && ev === st.ev && stepOk(st)) {
        step++;
        if (step >= cfg.bajar.length) { curTarget = null; markTarget(); done('bajar'); return; }
        showStep();
      } else if (st && ev === st.ev) {
        say(st.low || "Biroz yetarli emas — yana urinib ko'ring.", 'bad');
      } else {
        say(explain(ev) + ' Hozir kerak: <b>' + esc(st.need || nameOf(st.ev)[0].replace(/[«»]/g, '')) + '</b>.', 'bad');
      }
    } else if (phase === 'sina' || phase === 'takror') {
      var C0 = cfg[phase];
      if (match(C0.want)) { curTarget = null; markTarget(); finishTask(); return; }
      var okEv = C0.ok.indexOf(ev) > -1;
      if (okEv) { say(C0.goal + ' <span class="dim">Yaxshi, davom eting.</span>', 'info'); }
      else { mistakes++; say(explain(ev) + ' Maqsad: ' + C0.goal, 'bad'); }
      if (mistakes >= 2 && !$('.hint', cb)) addHintBtn();
    }
  }
  function stepOk(st) {
    if (st.z) return S.zoom >= st.z[0] && S.zoom <= st.z[1];
    if (st.renamed) return String(S.dlgName).trim().length > 0 && S.dlgName !== 'Hujjat1';
    return true;
  }

  function addHintBtn() {
    var b = btn("Maslahat", 'hint', function () {
      var C0 = cfg[phase]; hints++; say('<b>Maslahat:</b> ' + C0.help, 'info'); curTarget = C0.need; markTarget();
      setTimeout(function () { if (curTarget === C0.need) { curTarget = null; markTarget(); } }, 4000);
    });
    return b;
  }

  /* ---- fazalar ---- */
  function newState(p) {
    var s = assign(clone(BASE), cfg.init || {});
    if (p === 'sina' || p === 'takror') assign(s, cfg[p].from || {});
    if (s.dlg) s.dlgName = s.name;
    return s;
  }
  function stopAll() { token++; ghost.hidden = true; keycap.hidden = true; curTarget = null; }
  function go(p) {
    stopAll(); phase = p; step = 0; mistakes = 0; hints = 0;
    S = newState(p); endEl.hidden = true;
    $('.am-stage', box).classList.toggle('watch', p === 'tanish' || p === 'korsat');
    $$('[data-p]', phEl).forEach(function (b) { var on = b.dataset.p === p; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    cb.innerHTML = ''; termsEl.hidden = p !== 'tanish';
    keysEl.hidden = !(cfg.keys && cfg.keys.length && p !== 'tanish' && p !== 'korsat');
    buildKeys();
    render();
    if (p === 'tanish') introTerms();
    else if (p === 'korsat') { say("Avval qarab turing: men hammasini o'zim bosib ko'rsataman.", 'info'); btn("▶ Ko'rsat", 'pri', function () { demo(); }); btn("Bajarishga o'tish ›", '', function () { go('bajar'); }); }
    else if (p === 'bajar') { showStep(); btn("Boshidan ↻", '', function () { go('bajar'); }); }
    else { var C0 = cfg[p]; say('<b>' + (p === 'sina' ? 'Sinov. ' : 'Takrorlash. ') + '</b>' + C0.goal + ' <span class="dim">Yordam yo’q — o’zingiz bajaring.</span>', 'info'); btn("Boshidan ↻", '', function () { go(p); }); }
  }
  function buildKeys() {
    keysEl.innerHTML = '<small>Klaviatura (telefonda shu tugmalar):</small>' + (cfg.keys || []).map(function (k) { return '<button type="button" class="akc" data-kev="' + k[1] + '">' + esc(k[0]) + '</button>'; }).join('');
    keysEl.onclick = function (e) { var b = e.target.closest('[data-kev]'); if (b) { root.focus(); fire(b.dataset.kev); } };
  }
  function introTerms() {
    termsEl.innerHTML = '<div class="th">Avval shu so’zlarni bilib oling — bosing, oynada ko’rsataman:</div>' + cfg.terms.map(function (t, i) { return '<button type="button" class="aterm" data-i="' + i + '">' + esc(t.n) + '</button>'; }).join('');
    termsEl.onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) showTerm(+b.dataset.i, b); };
    say("Bu darsda nima qilamiz: <b>" + esc(cfg.goal) + "</b>", 'info');
    btn("Keyingi: ko’rsat ›", 'pri', function () { go('korsat'); });
  }
  function showTerm(i, b) {
    var t = cfg.terms[i]; termSeen[i] = 1;
    $$('.aterm', termsEl).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); b.classList.add('seen');
    S = newState('tanish'); assign(S, t.st || {}); render();
    $$('.hl', root).forEach(function (e) { e.classList.remove('hl'); });
    var e = $(t.sel, root); if (e) { e.classList.add('hl'); }
    say('<b>' + esc(t.n) + '</b> — ' + esc(t.t), 'info');
  }
  function showStep() {
    var st = cfg.bajar[step];
    curTarget = st.ev; render();
    say('<span class="stn">' + (step + 1) + '/' + cfg.bajar.length + '</span> ' + st.say, 'info');
  }
  function done(p) {
    if (p === 'bajar') {
      say("<b>Zo’r!</b> Hammasini o’zingiz bajardingiz. Endi yordamsiz sinab ko’ring.", 'good');
      cb.innerHTML = ''; btn("Sinovga o’tish ›", 'pri', function () { go('sina'); }); btn("Qayta mashq ↻", '', function () { go('bajar'); });
    }
  }
  function finishTask() {
    cb.innerHTML = '';
    if (phase === 'sina') {
      stars = mistakes === 0 && hints === 0 ? 3 : (mistakes <= 2 && hints <= 1 ? 2 : 1);
      say('<b>To’g’ri!</b> ' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + ' Endi yana bir marta, boshqa holatdan.', 'good');
      btn("Takrorlash ›", 'pri', function () { go('takror'); }); btn("Qayta sinash ↻", '', function () { go('sina'); });
    } else {
      say("<b>Dars tugadi.</b> " + esc(cfg.recap), 'good');
      saveProgress(stars || 2); showEnd();
    }
  }
  function saveProgress(s) {
    try {
      var d = new Date(), key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      var A = JSON.parse(localStorage.getItem('word.v2')) || { done: {}, xp: 0, q: {}, days: [], pk: {}, fast: 0, os: '' };
      A.done = A.done || {}; A.q = A.q || {}; A.am = A.am || {}; A.days = A.days || [];
      A.am[cfg.id] = Math.max(A.am[cfg.id] || 0, s); A.done[cfg.id] = 1;
      if (!A.q['am' + cfg.id]) { A.q['am' + cfg.id] = 1; A.xp = (A.xp || 0) + 15; }
      if (A.days.indexOf(key) < 0) A.days.push(key);
      localStorage.setItem('word.v2', JSON.stringify(A));
    } catch (e) { }
  }
  function showEnd() {
    endEl.hidden = false;
    var a = assign(clone(BASE), cfg.init || {}), b = assign(assign(clone(BASE), cfg.init || {}), cfg.cmp.b), a2 = assign(a, cfg.cmp.a);
    endEl.innerHTML = '<h3>Oldin va keyin</h3><p class="dim">Chiziqni suring — natija hujjatda shunday o’zgaradi.</p>' +
      '<div class="am-cl"><span>‹ ' + esc(cfg.cmp.la) + '</span><span>' + esc(cfg.cmp.lb) + ' ›</span></div><div class="am-cmp"><div class="ww static" data-s="a"></div><div class="ww static top" data-s="b"></div><i class="aln"></i></div>' +
      '<input class="am-cr" type="range" min="0" max="100" value="50" aria-label="Oldin va keyin">' +
      '<div class="rc"><b>Eslab qoling</b><p>' + esc(cfg.recap) + '</p></div>' +
      '<div class="ln-row"><a class="wbtn pri" href="' + esc(cfg.link) + '">To’liq matn va manba</a><a class="wbtn" href="./">Boshqa amaliy darslar</a></div>';
    var ra = $('[data-s=a]', endEl), rb = $('[data-s=b]', endEl), rg = $('.am-cr', endEl), cmp = $('.am-cmp', endEl);
    paint(ra, a2); paint(rb, b);
    var set = function () { var v = rg.value; rb.style.clipPath = 'inset(0 0 0 ' + v + '%)'; $('.aln', cmp).style.left = v + '%'; };
    rg.oninput = set; set();
    endEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---- ko'rsat (avtomatik namoyish) ---- */
  function moveTo(el) {
    var st = $('.am-stage', box).getBoundingClientRect(), r = el.getBoundingClientRect();
    ghost.hidden = false;
    ghost.style.transform = 'translate(' + (r.left + r.width / 2 - st.left - 4) + 'px,' + (r.top + r.height / 2 - st.top - 2) + 'px)';
  }
  function demo() {
    stopAll(); var my = ++token; S = newState('korsat'); render(); cb.innerHTML = '';
    var run = async function () {
      for (var i = 0; i < cfg.show.length; i++) {
        var st = cfg.show[i]; if (my !== token) return;
        say('<span class="stn">' + (i + 1) + '/' + cfg.show.length + '</span> ' + st.say, 'info');
        await sleep(900); if (my !== token) return;
        var ev = st.ev;
        if (ev.indexOf('key:') === 0) {
          keycap.textContent = st.cap || ev.slice(4).toUpperCase(); keycap.hidden = false; await sleep(1000); keycap.hidden = true;
          if (my !== token) return; fire(ev, null, true);
        } else if (ev.indexOf('zoomto:') === 0) {
          var rg = $('input[type=range]', root); moveTo(rg); await sleep(750); if (my !== token) return;
          var to = +ev.split(':')[1], from = S.zoom, n = 14;
          for (var j = 1; j <= n; j++) { S.zoom = from + (to - from) * j / n; var rg2 = $('input[type=range]', root); if (rg2) rg2.value = S.zoom; scaleCanvas(root, S); var zv = $('.zv', root); if (zv) zv.textContent = Math.round(S.zoom) + '%'; await sleep(45); if (my !== token) return; }
          fire('zoom', { z: to }, true);
        } else if (ev.indexOf('type:') === 0) {
          var inp = $('.adn', root); moveTo(inp); await sleep(700); if (my !== token) return;
          var txt = ev.slice(5); inp.focus(); inp.value = ''; S.dlgName = '';
          for (var q = 1; q <= txt.length; q++) { inp.value = txt.slice(0, q); S.dlgName = inp.value; await sleep(120); if (my !== token) return; }
        } else {
          var el = targetEl(ev); if (el) { moveTo(el); el.classList.add('tgt'); await sleep(800); if (my !== token) return; el.classList.remove('tgt'); }
          fire(ev, null, true);
        }
        await sleep(1300);
      }
      if (my !== token) return;
      ghost.hidden = true;
      say("Ko’rdingiz. Endi o’zingiz bosib ko’ring — men yordam beraman.", 'good');
      cb.innerHTML = ''; btn("Bajarishga o’tish ›", 'pri', function () { go('bajar'); }); btn("Qayta ko’rsat ↻", '', function () { demo(); });
    };
    run();
  }

  /* ---- foydalanuvchi hodisalari ---- */
  root.addEventListener('click', function (e) {
    if (phase === 'tanish' || phase === 'korsat') return;
    var b = e.target.closest('[data-ev]');
    if (b && b.tagName !== 'INPUT') {
      var ev = b.dataset.ev, m = null;
      if (ev === 'zoom:-' || ev === 'zoom:+') { m = { z: Math.round(S.zoom / 10) * 10 + (ev === 'zoom:+' ? 10 : -10) }; ev = 'zoom'; }
      fire(ev, m); return;
    }
    if (e.target.closest('.ww-canvas')) fire('sheet');
  });
  root.addEventListener('input', function (e) {
    if (e.target.matches('input[type=range]')) {
      if (phase === 'tanish' || phase === 'korsat') return;
      S.zoom = +e.target.value; scaleCanvas(root, S); var zv = $('.zv', root); if (zv) zv.textContent = Math.round(S.zoom) + '%';
    } else if (e.target.matches('.adn')) {
      S.dlgName = e.target.value; if (phase === 'bajar' || phase === 'sina' || phase === 'takror') { if (!e.target._f) { e.target._f = 1; fire('dlg:name', { v: e.target.value }); } }
    }
  });
  root.addEventListener('change', function (e) {
    if (e.target.matches('input[type=range]') && phase !== 'tanish' && phase !== 'korsat') { fire('zoom', { z: +e.target.value }); }
  });
  root.addEventListener('keydown', function (e) {
    if (phase === 'tanish' || phase === 'korsat') return;
    var k = null;
    if (e.ctrlKey && e.key.toLowerCase() === 's') k = 'key:ctrl+s';
    else if (e.ctrlKey && e.key === 'F1') k = 'key:ctrl+f1';
    if (k) { e.preventDefault(); fire(k); }
    else if (e.key === 'Enter' && e.target.matches('.adn')) { e.preventDefault(); fire('dlg:save'); }
  });
  root.addEventListener('wheel', function (e) {
    if (!e.ctrlKey || phase === 'tanish' || phase === 'korsat') return; e.preventDefault();
    fire('zoom', { z: S.zoom + (e.deltaY < 0 ? 10 : -10) });
  }, { passive: false });
  window.addEventListener('resize', function () { if (S) scaleCanvas(root, S); });

  go('tanish');
}

window.WordSim = { start: function (box, cfg) { return new Lesson(box, cfg); } };
})();
