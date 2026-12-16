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
  View: "hujjatni qanday ko'rish: ko'rinish, chizg'ich, masshtab",
  Review: "hujjatni tekshirish: imlo, qulaylik, izohlar",
  Developer: "dasturchilar uchun qo'shimcha asboblar (odatda yashirin)"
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
  Review: [
    ['Accessibility', [C('acc', 'Check Accessibility', '♿', "hujjatni nogironligi bor o'quvchilar uchun tekshiradi")]]
  ],
  View: [
    ['Views', [C('v:read', 'Read Mode', '▤', "o'qish rejimi", { ev: 'view:read' }), C('v:print', 'Print Layout', '▥', "sahifa chop etiladigandek ko'rinadi", { ev: 'view:print' }), C('v:web', 'Web Layout', '▧', "veb-sahifa ko'rinishi", { ev: 'view:web' }), C('v:draft', 'Draft', '\u2263', "faqat matn, bezaksiz", { ev: 'view:draft' }), C('switch', 'Switch Modes', '\u25D0', "qorong'i rejimda sahifa fonini yorug'/qorong'i qiladi")]],
    ['Show', [C('ruler', 'Ruler', '', "gorizontal va vertikal chizg'ichni ko'rsatadi", { chk: 'ruler' }), C('grid', 'Gridlines', '', "sahifaga to'r chiziqlarini chizadi", { chk: 'grid' }), C('navp', 'Navigation Pane', '', "chap tomonda navigatsiya panelini ochadi", { chk: 'navp' })]],
    ['Window', [C('split', 'Split', '', "oynani ikkiga bo'ladi", { chk: 'split' }), C('sbs', 'View Side by Side', '', "ikki hujjatni yonma-yon qo'yadi", { chk: 'sbs' })]],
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
NAMES['new:blank'] = ['Blank document', "bo'sh hujjat yaratadi"]; NAMES['new:tpl'] = ['Shablon', 'tayyor shablondan hujjat ochadi']; NAMES['open:f1'] = ['Hisobot.docx', 'oddiy yangi hujjatni ochadi']; NAMES['open:f2'] = ['Eski_hisobot.doc', 'eski formatdagi fayl: Compatibility Mode']; NAMES['key:alt'] = ['Alt tugmasi', "tab harflarini ko'rsatadi"];
NAMES['as:toggle'] = ['AutoSave', "avtomatik saqlashni yoqadi yoki o'chiradi"]; NAMES['title:name'] = ['Fayl nomi', "fayl menyusini ochadi (versiyalar shu yerda)"]; NAMES['title:vh'] = ['Version History', "oldingi versiyalarni ko'rsatadi"]; NAMES['info:man'] = ['Manage Document', "versiyalar va saqlanmagan hujjatlar bo'limi"]; NAMES['info:rec'] = ['Recover Unsaved Documents', "saqlanmagan hujjatlar ro'yxatini ochadi"]; NAMES['pop:close'] = ['Close', 'oynani yopadi']; NAMES['qat:menu'] = ['Tezkor panel strelkasi (▾)', "qo'shimcha buyruqlar ro'yxatini ochadi"]; NAMES['qat:add:open'] = ['Open', "panelga Open tugmasini qo'shadi"]; NAMES['qat:add:new'] = ['New', "panelga New tugmasini qo'shadi"]; NAMES['key:f1'] = ['F1', 'yordamni ochadi'];
NAMES['pv:enable'] = ['Enable Editing', 'tahrirlashni yoqadi']; NAMES['opt:marks'] = ['Show all formatting marks', 'abzas belgilarini ko’rsatadi']; NAMES['opt:dev'] = ['Developer tab', 'Developer yorlig’ini qo’shadi']; NAMES['share:link'] = ['Send a link', 'havola orqali ruxsat beradi']; NAMES['co:show'] = ['Shared belgisi', 'birga ishlayotganlarni ko’rsatadi']; NAMES['dr:open'] = ['Hujjat1 [Tiklangan]', 'tiklangan hujjatni ochadi']; NAMES['pdf:ok'] = ['OK', 'PDF ni Word hujjatiga aylantiradi']; NAMES['open:f3'] = ['Hisobot.pdf', 'PDF faylni Word’da ochadi']; NAMES['dlg:loc'] = ['Joy ro’yxati', 'saqlash joyini tanlaydi']; NAMES['prop:title'] = ['Title maydoni', 'hujjat sarlavhasi xossasi'];
NAMES['web:desktop'] = ['Open in Desktop App', 'hujjatni kompyuterdagi Word da ochadi']; NAMES['acc:about'] = ['About Word', 'versiya va nashr oynasini ochadi'];
NAMES['bs:copy'] = ["Save a Copy", "hujjat nusxasini yangi nom bilan saqlaydi"]; NAMES['bs:account'] = ["Account", "Office mavzusi va akkaunt sozlamalari"];
NAMES['search:open'] = ["Qidiruv qutisi (lupa)", "buyruqni nomi bo'yicha topadi"]; NAMES['theme'] = ["Office Theme ro'yxati", "dastur rangini tanlaydi"]; NAMES['dlg:type'] = ["Turi (Save as type)", "fayl formatini tanlaydi"];
['Info', 'New', 'Open', 'Print', 'Share', 'Options'].forEach(function (n) { NAMES['bs:' + n.toLowerCase()] = [n, "File menyusining boshqa bo'limi"]; });

/* ---------- lug'at ---------- */
var BASE = { tab: 'Home', ribbon: 'full', peek: false, ruler: false, grid: false, navp: false, zoom: 100, view: 'print',
  backstage: false, bsPage: '', dlg: false, dlgTitle: 'Save As', dlgName: 'Hujjat1', name: 'Hujjat1', saved: false, dirty: false,
  theme: 'colorful', pagelight: false, ftype: 'docx', pdf: false, search: false, sq: '', kt: false, opened: '', newdoc: '', exp: '', cloud: false, autosave: false, tmenu: false, qatm: false, qat: [], q_open: false, q_new: false, infoMan: false, pop: '', split: false, sbs: false, protected: false, marks: false, dev: false, shared: false, recovered: false, ptitle: '', loc: 'pc', lastext: '', web: false };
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
function bsPane(S) {
  var P = S.bsPage;
  if (P === 'account') return '<b>Account</b><label class="dl">Office Theme<select class="ath" data-ev="theme">' +
    [['colorful', 'Colorful'], ['darkgray', 'Dark Gray'], ['black', 'Black'], ['white', 'White'], ['system', 'Use system setting']].map(function (o) { return '<option value="' + o[0] + '"' + (S.theme === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label><small>Tanlov barcha Office dasturlariga ta\u2019sir qiladi.</small><button type="button" class="bfl" data-ev="acc:about"><b>About Word</b><span>versiya va nashr haqida</span></button>';
  if (P === 'print') return '<b>Print</b><small>Nusxalar soni: 1 \u00B7 Printer: Office printeri</small><span class="pbtn">Print</span><small>O\u2019ng tomonda chop etilishi ko\u2019rinadi (Print Preview).</small>';
  if (P === 'info') return '<b>Info</b><small>Hujjat xossalari, himoya va versiyalar shu yerda.</small><label class="dl">Title (xossa)<input type="text" class="api" data-ev="prop:title" value="' + esc(S.ptitle) + '" maxlength="40" autocomplete="off"></label><button type="button" class="bfl" data-ev="info:man"><b>Manage Document ▾</b><span>versiyalar va saqlanmagan hujjatlar</span></button>' + (S.infoMan ? '<button type="button" class="bfl" data-ev="info:rec"><b>Recover Unsaved Documents</b><span>saqlanmay qolgan hujjatlar</span></button>' : '');
  if (P === 'new') return '<b>New</b><small>Yangi hujjat: bo’sh yoki shablon.</small><button type="button" class="bfl" data-ev="new:blank"><b>Blank document</b><span>bo’sh hujjat</span></button><button type="button" class="bfl" data-ev="new:tpl"><b>Take a tour</b><span>tayyor shablon</span></button>';
  if (P === 'open') return '<b>Open</b><small>Recent: yaqinda ochilgan fayllar</small><button type="button" class="bfl" data-ev="open:f1"><b>Hisobot.docx</b><span>Hujjatlar</span></button><button type="button" class="bfl" data-ev="open:f2"><b>Eski_hisobot.doc</b><span>Hujjatlar</span></button><button type="button" class="bfl" data-ev="open:f3"><b>Hisobot.pdf</b><span>Hujjatlar</span></button>';
  if (P === 'share') return '<b>Share</b><small>Hujjatni boshqalarga yuborish yoki birga tahrirlash.</small><button type="button" class="bfl" data-ev="share:link"><b>Send a link</b><span>havola orqali ruxsat berish</span></button>';
  if (P === 'options') return '<b>Options</b><small>Word sozlamalari (soddalashtirilgan).</small><button type="button" class="bfl" data-ev="opt:marks"><b>' + (S.marks ? '✓ ' : '') + 'Show all formatting marks</b><span>Display › abzac belgilari</span></button><button type="button" class="bfl" data-ev="opt:dev"><b>' + (S.dev ? '✓ ' : '') + 'Developer tab</b><span>Customize Ribbon › yorliq qo’shish</span></button>';
  return '<b>' + (S.saved ? esc(S.name) : 'Hujjat1') + '</b><small>' + (S.saved ? 'Saqlangan hujjat' : 'Hali saqlanmagan hujjat') + '</small>';
}
function popHTML(S) {
  if (!S.pop) return '';
  var T = { vh: ['Version History', '<s>Joriy versiya</s><s>Oldingi versiya 1</s><s>Oldingi versiya 2</s><small>Versiyani ochib solishtirish yoki tiklash mumkin.</small>'], help: ['Help', '<small>Yordam: mavzuni qidiring yoki ro’yxatdan tanlang.</small><s>Word bilan tanishish</s><s>Matnni formatlash</s><s>Saqlash va chop etish</s>'], acc: ['Accessibility', '<small>Tekshiruv natijasi:</small><s>Rasmda alt matn yo’q</s><s>Jadval sarlavha qatori belgilanmagan</s>'], co: ['Birga ishlayotganlar', '<small>Hujjat OneDrive’da ochiq:</small><s>Siz (muallif)</s><s>Hamkasb: hozir tahrirlayapti</s>'], pdfq: ['Word PDF ni o’zgartiradi', '<small>Word PDF nusxasini tahrirlanadigan hujjatga aylantiradi. Maket asl PDF dan farq qilishi mumkin.</small>'], dr: ['Document Recovery', '<small>Word kutilmaganda yopilgan. Tiklash mumkin bo’lgan fayl:</small><button type="button" class="bfl" data-ev="dr:open"><b>Hujjat1 [Tiklangan]</b><span>oxirgi avtomatik nusxa</span></button>'], odtdiff: ['ODT va DOCX farqi', '<small>.odt da saqlanganda ba’zi Word imkoniyatlari to’liq, ba’zilari qisman saqlanadi yoki yo’qoladi. Aniq ro’yxat Microsoft yordam sahifasidagi jadvalda.</small><s>Muhim hujjatni asl .docx da ham saqlab qo’ying</s>'], about: ['About Word', '<small>Yordam sahifalarida «Applies to» ro’yxati bor: Microsoft 365, Word 2021, Word 2019 va boshqa nashrlar.</small><s>Sizniki: Microsoft 365 (obuna)</s><s>Imkoniyatlar nashrga qarab farq qiladi</s>'], rec: ['Unsaved Files', '<small>Saqlanmay qolgan hujjatlar (AutoRecover):</small><s>Hujjat1 (saqlanmagan).asd</s><small>Ochib, so’ng Save As bilan saqlang.</small>'] }[S.pop];
  return '<div class="ww-popw"><div class="ww-pop"><b>' + T[0] + '</b>' + T[1] + '' + (S.pop === 'pdfq' ? '<button type="button" class="pri" data-ev="pdf:ok">OK</button>' : '<button type="button" class="pri" data-ev="pop:close">Close</button>') + '</div></div>';
}
function searchHTML(S) {
  var q = S.sq.trim().toLowerCase();
  var all = [['ruler', 'Ruler', 'View \u203A Show'], ['grid', 'Gridlines', 'View \u203A Show'], ['navp', 'Navigation Pane', 'View \u203A Show'], ['zoom100', '100%', 'View \u203A Zoom'], ['bold', 'Bold', 'Home \u203A Font']];
  var res = q ? all.filter(function (r) { return r[1].toLowerCase().indexOf(q) > -1; }) : all.slice(0, 3);
  return (q ? '' : '<small>Yaqinda ishlatilgan buyruqlar:</small>') + (res.length ? res.map(function (r) {
    return '<button type="button" class="asr" data-ev="search:pick:' + r[0] + '"><b>' + r[1] + '</b><span>' + r[2] + '</span></button>'; }).join('') : '<small>Hech narsa topilmadi.</small>');
}
function winHTML(S) {
  var tabs = ['File', 'Home', 'Insert', 'Layout', 'Review', 'View'].concat(S.dev ? ['Developer'] : []).map(function (n) {
    return '<button type="button" class="wtab' + (n === 'File' ? ' file' : '') + (S.tab === n && !S.backstage ? ' on' : '') + '" data-ev="tab:' + n + '">' + n + (S.kt ? '<kbd class="kt">' + ({ File: 'F', Home: 'H', Insert: 'N', Layout: 'P', View: 'W', Review: 'R', Developer: 'L' })[n] + '</kbd>' : '') + '</button>';
  }).join('');
  var rcls = S.ribbon === 'full' ? 'full' : (S.peek ? 'peek' : 'hid');
  var doc = DOC.map(function (p, i) { return '<p' + (i === 0 ? ' class="ttl"' : '') + '>' + p + (S.marks ? ' <i class="pm">¶</i>' : '') + '</p>'; }).join('');
  var read = S.view === 'read';
  var nm = S.name + (S.saved ? ' — Saved' : ' — Word') + (S.dirty ? ' ●' : '') + (S.opened === 'doc' ? ' [Compatibility Mode]' : '');
  var svg = function (d) { return '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">' + d + '</svg>'; };
  return '' +
    '<div class="ww-title">' + (S.cloud ? '<button type="button" class="ast' + (S.autosave ? ' on' : '') + '" data-ev="as:toggle" title="AutoSave">AutoSave <i>' + (S.autosave ? 'On' : 'Off') + '</i></button>' : '') + '<span class="ww-qa"><button type="button" class="qb" data-ev="qat:save" title="Save">' + svg('<path d="M2.5 2.5h8l3 3v8h-11z"/><path d="M5 2.5v3.5h5V2.5M5 13.5V9h6v4.5"/>') + '</button>' +
      '<button type="button" class="qb dis" tabindex="-1" aria-hidden="true">' + svg('<path d="M3 6h7a3 3 0 0 1 0 6H6M3 6l3-3M3 6l3 3"/>') + '</button>' +
      '<button type="button" class="qb dis" tabindex="-1" aria-hidden="true">' + svg('<path d="M13 6H6a3 3 0 0 0 0 6h4M13 6l-3-3M13 6l-3 3"/>') + '</button></span>' +
      '<button type="button" class="qb" data-ev="qat:menu" title="Customize Quick Access Toolbar" aria-label="Qo’shimcha buyruqlar">▾</button>' + S.qat.map(function (x) { return '<span class="qb qx" title="' + x + '">' + (x === 'open' ? 'O' : 'N') + '</span>'; }).join('') + (S.shared ? '<button type="button" class="shb" data-ev="co:show" title="Birga ishlayotganlar">☺ Shared</button>' : '') + '<b' + (S.cloud ? ' class="tn" data-ev="title:name"' : '') + '>' + esc(nm) + '</b><button type="button" class="qb" data-ev="search:open" title="Search" aria-label="Qidiruv">' + svg('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>') + '</button><span class="ww-dots"><i></i><i></i><i></i></span></div>' +
    (S.web ? '<div class="ww-pv"><span>Word for the web: brauzerdagi qisqartirilgan versiya.</span><button type="button" data-ev="web:desktop">Open in Desktop App</button></div>' : '') + (S.protected ? '<div class="ww-pv"><span>Protected View: fayl internetdan kelgan. Tahrirlash o’chirilgan.</span><button type="button" data-ev="pv:enable">Enable Editing</button></div>' : '') + (read ? '<div class="ww-readbar"><span>Read Mode</span><button type="button" data-ev="view:print">Edit Document</button></div>' :
    '<div class="ww-tabs">' + tabs + '<button type="button" class="wcol" data-ev="btn:rbtn" title="' + (S.ribbon === 'full' ? 'Collapse the Ribbon' : 'Pin the ribbon') + '">' + (S.ribbon === 'full' ? '˄' : '˅') + '</button></div>' +
    '<div class="ww-rw ' + rcls + '"><div class="ww-ribbon">' + ribbonHTML(S) + '</div></div>') +
    '<div class="ww-main">' + (S.navp ? '<div class="ww-nav"><b>Navigation</b><em>Headings \u00B7 Pages \u00B7 Results</em><s>Semestr hisoboti</s><s class="s2">Davomat</s><s class="s2">Natijalar</s></div>' : '') +
    '<div class="ww-canvas v-' + S.view + '">' + (S.split ? '<div class="ww-splitbar"><span>⇕ Split</span></div>' : '') + '<div class="ww-scale"><div class="ww-zoom">' +
      (S.ruler && S.view === 'print' ? '<div class="ww-rh" title="Ruler"><span class="m l"></span><span class="m r"></span><s class="i1"></s><s class="i2"></s></div><div class="ww-rv"></div>' : '') +
      '<div class="ww-sheet' + (S.grid ? ' grid' : '') + '">' + doc + '</div></div></div></div>' + (S.sbs ? '<div class="ww-p2"><i>Hujjat2</i><s></s><s></s><s></s><s></s></div>' : '') + '</div>' +
    '<div class="ww-status"><span class="sl">Sahifa 1/1 · 62 so’z</span><span class="sr">' +
      '<button type="button" class="vi' + (S.view === 'read' ? ' on' : '') + '" data-ev="view:read" title="Read Mode">▤</button>' +
      '<button type="button" class="vi' + (S.view === 'print' ? ' on' : '') + '" data-ev="view:print" title="Print Layout">▥</button>' +
      '<button type="button" class="vi' + (S.view === 'web' ? ' on' : '') + '" data-ev="view:web" title="Web Layout">▧</button>' +
      '<span class="ww-zoomc"><button type="button" class="zb" data-ev="zoom:-" aria-label="Kichraytirish">−</button>' +
      '<input type="range" min="10" max="500" step="1" value="' + S.zoom + '" aria-label="Masshtab" data-ev="zoom">' +
      '<button type="button" class="zb" data-ev="zoom:+" aria-label="Kattalashtirish">+</button><b class="zv">' + Math.round(S.zoom) + '%</b></span></span></div>' +
    (S.backstage ? '<div class="ww-bs"><div class="bsm"><button type="button" class="bsb" data-ev="bs:back" aria-label="Orqaga">\u2190</button>' +
      ['Info', 'New', 'Open', 'Save', 'Save As', 'Save a Copy', 'Print', 'Share', 'Account', 'Options'].map(function (n) {
        var e = n === 'Save' ? 'bs:save' : n === 'Save As' ? 'bs:saveas' : n === 'Save a Copy' ? 'bs:copy' : 'bs:' + n.toLowerCase();
        return '<button type="button" class="' + (S.bsPage === n.toLowerCase() ? 'on' : '') + '" data-ev="' + e + '">' + n + '</button>';
      }).join('') + '</div><div class="bsr">' + bsPane(S) + '</div></div>' : '') +
    (S.dlg ? '<div class="ww-dlgw"><div class="ww-dlg" role="dialog" aria-label="' + S.dlgTitle + '"><b>' + S.dlgTitle + '</b><div class="dl">Saqlash joyi: <u>Bu kompyuter › Hujjatlar</u></div>' +
      '<label class="dl">Joy<select class="adl" data-ev="dlg:loc"><option value="pc"' + (S.loc === 'pc' ? ' selected' : '') + '>Bu kompyuter</option><option value="od"' + (S.loc === 'od' ? ' selected' : '') + '>OneDrive</option></select></label><label class="dl">Fayl nomi<input type="text" class="adn" data-ev="dlg:name" value="' + esc(S.dlgName) + '" maxlength="40" autocomplete="off"></label><label class="dl">Turi<select class="adt" data-ev="dlg:type"><option value="docx"' + (S.ftype === 'docx' ? ' selected' : '') + '>Word Document (*.docx)</option><option value="pdf"' + (S.ftype === 'pdf' ? ' selected' : '') + '>PDF (*.pdf)</option><option value="rtf"' + (S.ftype === 'rtf' ? ' selected' : '') + '>Rich Text Format (*.rtf)</option><option value="doc"' + (S.ftype === 'doc' ? ' selected' : '') + '>Word 97-2003 Document (*.doc)</option><option value="txt"' + (S.ftype === 'txt' ? ' selected' : '') + '>Plain Text (*.txt)</option><option value="odt"' + (S.ftype === 'odt' ? ' selected' : '') + '>OpenDocument Text (*.odt)</option></select></label>' +
      '<div class="db"><button type="button" class="pri" data-ev="dlg:save">Save</button><button type="button" data-ev="dlg:cancel">Cancel</button></div></div></div>' : '') +
    (S.qatm ? '<div class="ww-pm" style="left:8px"><small>Customize Quick Access Toolbar</small><button type="button" data-ev="qat:add:open">' + (S.q_open ? '✓ ' : '') + 'Open</button><button type="button" data-ev="qat:add:new">' + (S.q_new ? '✓ ' : '') + 'New</button></div>' : '') + (S.tmenu ? '<div class="ww-pm" style="left:30%"><button type="button" data-ev="title:vh">Version History</button><button type="button" class="dis">Rename</button></div>' : '') + popHTML(S) +
    (S.pdf ? '<div class="ww-toast">' + esc(S.name) + '.pdf yaratildi</div>' : '') + (S.exp ? '<div class="ww-toast">' + esc(S.name) + '.' + S.exp + ' saqlandi</div>' : '') +
    (S.search ? '<div class="ww-srchw"><div class="ww-srch"><input type="text" class="asi" data-ev="search:type" placeholder="Buyruqni qidiring…" value="' + esc(S.sq) + '" autocomplete="off"><div class="sres">' + searchHTML(S) + '</div><button type="button" class="sx" data-ev="search:close">Yopish</button></div></div>' : '');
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
function paint(root, S) { root.innerHTML = winHTML(S); root.classList.toggle('th-black', S.theme === 'black' || S.theme === 'darkgray'); root.classList.toggle('pd', S.theme === 'black' && !S.pagelight); scaleCanvas(root, S); }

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
    if (ev === 'theme') return $('.ath', root);
    if (ev === 'dlg:type') return $('.adt', root);
    if (ev === 'search:type') return $('.asi', root);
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
  function deriv() { var d = clone(S); d.ptitled = String(S.ptitle).trim().length > 0; d.nm = String(S.name).trim().toLowerCase().replace(/\.docx$/, ''); return d; }
  function nameOf(ev) {
    var p = ev.split(':'), k = p[0];
    if (k === 'tab') return ["«" + p[1] + "» yorlig'i", TABTIP[p[1]]];
    if (CTL[ev]) return ["«" + CTL[ev].label + "»", CTL[ev].tip];
    if (NAMES[ev]) return ["«" + NAMES[ev][0] + "»", NAMES[ev][1]];
    if (k === 'search' && p[1] === 'pick') return ["Qidiruv natijasi \u00AB" + (p[2] === 'navp' ? 'Navigation Pane' : p[2] === 'grid' ? 'Gridlines' : p[2] === 'ruler' ? 'Ruler' : p[2]) + "\u00BB", "shu buyruqni bajaradi"];
    if (k === 'search' && p[1] === 'type') return ["Qidiruv matni", "natijalarni toraytiradi"];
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
      if (a === 'switch') { if (S.theme === 'black') S.pagelight = !S.pagelight; } else if (a === 'acc') S.pop = 'acc'; else if (a === 'ruler') S.ruler = !S.ruler; else if (a === 'grid') S.grid = !S.grid; else if (a === 'navp') S.navp = !S.navp; else if (a === 'split') S.split = !S.split; else if (a === 'sbs') S.sbs = !S.sbs;
      else if (a === 'zoom100') S.zoom = 100; else if (a === 'zoom1p') S.zoom = fitOne(root); else if (a === 'zoompw') S.zoom = fitW(root); else hit = false;
      if (S.peek) S.peek = false; return;
    }
    if (k === 'view') { S.view = a; return; }
    if (k === 'theme') { S.theme = m && m.v ? m.v : S.theme; S.pagelight = false; return; }
    if (k === 'search') {
      if (a === 'open') { S.search = true; S.sq = ''; } else if (a === 'close') S.search = false; else if (a === 'type') S.sq = m && m.v != null ? m.v : S.sq;
      else if (a === 'pick') { var id = p[2]; if (id === 'ruler') S.ruler = !S.ruler; else if (id === 'grid') S.grid = !S.grid; else if (id === 'navp') S.navp = !S.navp; else if (id === 'zoom100') S.zoom = 100; S.search = false; }
      return;
    }
    if (k === 'key') { if (a === 'ctrl+f1') { S.ribbon = S.ribbon === 'full' ? 'tabs' : 'full'; S.peek = false; } else if (a === 'ctrl+s') save(); else if (a === 'f12') { S.backstage = false; openDlg(); } else if (a === 'ctrl+f') S.navp = true; else if (a === 'alt+q') { S.search = true; S.sq = ''; } else if (a === 'ctrl+n') { S.newdoc = 'blank'; S.name = 'Hujjat2'; S.saved = false; } else if (a === 'alt') S.kt = !S.kt; else if (a === 'f1') S.pop = 'help'; else if (S.kt && ({ h: 'Home', n: 'Insert', p: 'Layout', w: 'View' })[a]) { S.tab = ({ h: 'Home', n: 'Insert', p: 'Layout', w: 'View' })[a]; S.kt = false; if (S.ribbon === 'tabs') S.peek = true; } else if (S.kt && a === 'f') { S.kt = false; S.backstage = true; } return; }
    if (k === 'new') { S.backstage = false; S.newdoc = a; S.name = 'Hujjat2'; S.saved = false; return; }
    if (k === 'open' && a === 'f3') { S.backstage = false; S.pop = 'pdfq'; return; }
    if (k === 'open') { S.backstage = false; S.opened = a === 'f2' ? 'doc' : 'docx'; S.name = a === 'f2' ? 'Eski_hisobot' : 'Hisobot'; S.saved = true; return; }
    if (k === 'web') { S.web = false; return; }
    if (k === 'acc') { S.backstage = false; S.pop = 'about'; return; }
    if (k === 'pv') { S.protected = false; return; }
    if (k === 'opt') { if (a === 'marks') S.marks = !S.marks; else if (a === 'dev') S.dev = !S.dev; return; }
    if (k === 'share') { S.shared = true; S.backstage = false; return; }
    if (k === 'co') { S.pop = 'co'; return; }
    if (k === 'dr') { S.pop = ''; S.recovered = true; S.name = 'Hujjat1 (tiklandi)'; return; }
    if (k === 'pdf') { S.pop = ''; S.opened = 'pdf'; S.name = 'Hisobot (PDF)'; S.saved = true; return; }
    if (k === 'prop') return;
    if (k === 'as') { S.autosave = !S.autosave; return; }
    if (k === 'title') { if (a === 'name') S.tmenu = !S.tmenu; else if (a === 'vh') { S.tmenu = false; S.pop = 'vh'; } return; }
    if (k === 'info') { if (a === 'man') S.infoMan = !S.infoMan; else if (a === 'rec') { S.backstage = false; S.pop = 'rec'; } return; }
    if (k === 'pop') { S.pop = ''; return; }
    if (k === 'qat' && a === 'menu') { S.qatm = !S.qatm; return; }
    if (k === 'qat' && a === 'add') { var q = p[2], i = S.qat.indexOf(q); if (i > -1) S.qat.splice(i, 1); else S.qat.push(q); S.q_open = S.qat.indexOf('open') > -1; S.q_new = S.qat.indexOf('new') > -1; S.qatm = false; return; }
    if (k === 'qat') { save(); return; }
    if (k === 'bs') { if (a === 'back') S.backstage = false; else if (a === 'save') { save(); } else if (a === 'saveas') { S.backstage = false; openDlg(); } else if (a === 'copy') { S.backstage = false; openDlg('Save a Copy'); } else S.bsPage = a; return; }
    if (k === 'dlg') {
      if (a === 'save') S.lastext = S.ftype;
      if (a === 'name') S.dlgName = m && m.v != null ? m.v : S.dlgName;
      else if (a === 'save' && (S.ftype === 'rtf' || S.ftype === 'doc' || S.ftype === 'txt' || S.ftype === 'odt')) { S.exp = S.ftype; S.dlg = false; S.ftype = 'docx'; if (S.exp === 'odt') S.pop = 'odtdiff'; }
      else if (a === 'save' && S.ftype === 'pdf') { S.pdf = true; S.dlg = false; S.ftype = 'docx'; }
      else if (a === 'save') { var n = String(S.dlgName).replace(/\.docx$/i, '').trim(); if (!n) { S.dlgName = 'Hujjat1'; n = 'Hujjat1'; } S.name = n; S.saved = true; S.dirty = false; S.dlg = false; if (S.loc === 'od') S.cloud = true; }
      else if (a === 'cancel') S.dlg = false;
      else if (a === 'type') S.ftype = m && m.v ? m.v : S.ftype;
      else if (a === 'loc') S.loc = m && m.v ? m.v : S.loc;
      return;
    }
    if (k === 'zoom') { var z = m && m.z != null ? m.z : S.zoom; S.zoom = Math.max(10, Math.min(500, z)); return; }
    if (k === 'sheet') { if (S.peek) S.peek = false; }
  }
  function openDlg(t) { S.loc = 'pc'; S.dlg = true; S.dlgTitle = t || 'Save As'; S.dlgName = S.name; S.ftype = 'docx'; }
  function save() { S.backstage = false; if (!S.saved) openDlg(); else S.dirty = false; }

  function fire(ev, m, fromDemo) {
    effect(ev, m);
    if (ev !== 'dlg:name' && ev !== 'prop:title') render();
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
    if (st.renamed) return String(S.dlgName).trim().length > 0 && S.dlgName !== S.name;
    if (st.theme) return S.theme === st.theme;
    if (st.ftype) return S.ftype === st.ftype;
    if (st.loc) return S.loc === st.loc;
    if (st.ptitle) return String(S.ptitle).trim().length > 0;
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
      '<div class="am-cl"><span>‹ ' + esc(cfg.cmp.la) + '</span><span>' + esc(cfg.cmp.lb) + ' ›</span></div><div class="am-cmp"><div class="ww static" data-s="a"></div><div class="ww static wtop" data-s="b"></div><i class="aln"></i></div>' +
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
        } else if (ev.indexOf('sel:') === 0) {
          var sp = ev.slice(4), li = sp.lastIndexOf(':'), en = sp.slice(0, li), val = sp.slice(li + 1), se = targetEl(en);
          if (se) { moveTo(se); se.classList.add('tgt'); await sleep(900); if (my !== token) return; se.value = val; se.classList.remove('tgt'); }
          fire(en, { v: val }, true);
        } else if (ev.indexOf('stype:') === 0) {
          var si = $('.asi', root); moveTo(si); await sleep(700); if (my !== token) return;
          var stx = ev.slice(6); si.focus(); S.sq = '';
          for (var sq = 1; sq <= stx.length; sq++) { S.sq = stx.slice(0, sq); si.value = S.sq; var sr = $('.sres', root); if (sr) sr.innerHTML = searchHTML(S); await sleep(150); if (my !== token) return; }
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
    if (b && b.tagName !== 'INPUT' && b.tagName !== 'SELECT') {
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
    } else if (e.target.matches('.asi')) {
      S.sq = e.target.value; var sr2 = $('.sres', root); if (sr2) sr2.innerHTML = searchHTML(S);
      if (!e.target._f) { e.target._f = 1; fire('search:type', { v: e.target.value }); }
    } else if (e.target.matches('.api')) {
      S.ptitle = e.target.value; if (phase === 'bajar' || phase === 'sina' || phase === 'takror') { if (!e.target._f) { e.target._f = 1; fire('prop:title'); } }
    } else if (e.target.matches('.adn')) {
      S.dlgName = e.target.value; if (phase === 'bajar' || phase === 'sina' || phase === 'takror') { if (!e.target._f) { e.target._f = 1; fire('dlg:name', { v: e.target.value }); } }
    }
  });
  root.addEventListener('change', function (e) {
    if (e.target.matches('input[type=range]') && phase !== 'tanish' && phase !== 'korsat') { fire('zoom', { z: +e.target.value }); }
    else if (e.target.matches('select')) { fire(e.target.dataset.ev, { v: e.target.value }); }
  });
  root.addEventListener('keydown', function (e) {
    if (phase === 'tanish' || phase === 'korsat') return;
    var k = null;
    if (e.ctrlKey && e.key.toLowerCase() === 's') k = 'key:ctrl+s';
    else if (e.ctrlKey && e.key === 'F1') k = 'key:ctrl+f1';
    else if (e.ctrlKey && e.key.toLowerCase() === 'f') k = 'key:ctrl+f';
    else if (e.key === 'F12') k = 'key:f12';
    else if (e.altKey && e.key.toLowerCase() === 'q') k = 'key:alt+q';
    else if (e.ctrlKey && e.key.toLowerCase() === 'n') k = 'key:ctrl+n';
    else if (e.key === 'Alt') k = 'key:alt';
    else if (e.key === 'F1' && !e.ctrlKey) k = 'key:f1';
    else if (!e.ctrlKey && !e.altKey && ['h', 'n', 'p', 'w', 'f'].indexOf(e.key.toLowerCase()) > -1 && S && S.kt) k = 'key:' + e.key.toLowerCase();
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
