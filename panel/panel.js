/* Word yordamchi paneli: Word ichida (Office.js) va brauzerda (.docx yuklab) ishlaydi. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var T = window.WTahlil, ilova = $('#ilova'), wordda = false, oxirgi = null, ochiq = '';
  var tur = (new URLSearchParams(location.search).get('tur') || '');
  if (!T.PROFIL[tur]) tur = '';
  var SAYT = 'https://eduhakimov.github.io/word/';

  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function holat(matn, xato) { var e = $('#holat'); e.textContent = matn || ''; e.className = 'holat' + (xato ? ' xato' : ''); }

  // ---- hujjatni olish
  async function wordXml() {
    return Word.run(async function (ctx) {
      var b = ctx.document.body.getOoxml(), out = [], ss = ctx.document.sections;
      ss.load('items'); await ctx.sync(); out.push(b.value);
      try {
        var f = ss.items.map(function (s) { return [s.getFooter('Primary').getOoxml(), s.getHeader('Primary').getOoxml()]; });
        await ctx.sync();
        f.forEach(function (p) { out.push(p[0].value, p[1].value); });
      } catch (e) { /* kolontitul o'qilmasa, asosiy matn yetarli */ }
      return out;
    });
  }
  async function tekshir(xmls) {
    try {
      holat('Tekshirilmoqda…');
      if (!xmls) xmls = wordda ? await wordXml() : oxirgi;
      if (!xmls) return holat('');
      oxirgi = xmls;
      var r = T.tahlil(xmls, tur);
      if (r.xato) return holat(r.xato, true);
      tur = r.tur; holat(''); chiz(r);
    } catch (e) { holat("Hujjatni o'qib bo'lmadi: " + (e.message || e), true); }
  }
  async function korsat(parcha) {
    if (!wordda || !parcha) return;
    try {
      await Word.run(async function (ctx) {
        var q = parcha.split(/[\^\t]/)[0].slice(0, 60), r = ctx.document.body.search(q, {matchCase: true});
        r.load('items'); await ctx.sync();
        if (r.items.length) { r.items[0].paragraphs.getFirst().select(); await ctx.sync(); }
      });
    } catch (e) { holat("Bu joyni hujjatda topa olmadim.", true); }
  }

  // ---- chizmalar
  function varaq(m, rang, nom) {
    var k = 5.2, w = 21 * k, ht = 29.7 * k, l = m.left * k, r = m.right * k, t = m.top * k, b = m.bottom * k, qat = '', y;
    for (y = t + 9; y < ht - b - 4; y += 9) qat += '<rect x="' + (l + 3) + '" y="' + y + '" width="' + Math.max(4, w - l - r - 6 - (y % 27 ? 0 : 22)) + '" height="2.6" rx="1.3" fill="#c5cee0"/>';
    function yoz(x, yy, key, anchor) { return '<text x="' + x + '" y="' + yy + '" text-anchor="' + anchor + '" fill="' + rang(key) + '">' + String(m[key]).replace('.', ',') + '</text>'; }
    return '<figure><svg class="viz" viewBox="-30 -16 ' + (w + 60) + ' ' + (ht + 32) + '" role="img" aria-label="' + nom + ': sahifa hoshiyalari">' +
      '<rect width="' + w + '" height="' + ht + '" rx="3" fill="#f6f8fc"/>' + qat +
      '<rect x="' + l + '" y="' + t + '" width="' + (w - l - r) + '" height="' + (ht - t - b) + '" fill="none" stroke="#7b8bb0" stroke-dasharray="3 3" stroke-width=".8"/>' +
      '<rect width="' + l + '" height="' + ht + '" fill="' + rang('left') + '" opacity=".28"/>' +
      '<rect x="' + (w - r) + '" width="' + r + '" height="' + ht + '" fill="' + rang('right') + '" opacity=".28"/>' +
      '<rect width="' + w + '" height="' + t + '" fill="' + rang('top') + '" opacity=".28"/>' +
      '<rect y="' + (ht - b) + '" width="' + w + '" height="' + b + '" fill="' + rang('bottom') + '" opacity=".28"/>' +
      yoz(-5, ht / 2 + 4, 'left', 'end') + yoz(w + 5, ht / 2 + 4, 'right', 'start') + yoz(w / 2, -5, 'top', 'middle') + yoz(w / 2, ht + 13, 'bottom', 'middle') +
      '</svg><figcaption>' + nom + '</figcaption></figure>';
  }
  function hoshiyaViz(v) {
    return '<div class="juft">' + varaq(v.m, function (key) { return v.xato.indexOf(key) >= 0 ? 'var(--ogoh)' : 'var(--ok)'; }, 'Hozir') +
      '<span class="oq" aria-hidden="true"></span>' + varaq(v.r, function () { return 'var(--ok)'; }, 'Kerak') + '</div>';
  }
  function oraliqViz(v) {
    function ustun(q, nom, rang) {
      var g = Math.max(3, Math.abs(q) * 7), s = '<div class="ov"><i style="--g:' + g + 'px;--r:' + rang + '">';
      for (var i = 0; i < 4; i++) s += '<b></b>';
      return s + '</i><span>' + nom + '</span></div>';
    }
    return '<div class="ovs">' + ustun(v.line < 0 ? 1 : v.line, 'Hozir', 'var(--ogoh)') + ustun(v.r, 'Kerak', 'var(--ok)') + '</div>';
  }

  // ---- natija
  function chiz(r) {
    var xato = r.natija.filter(function (x) { return !x.ok; }), ok = r.natija.filter(function (x) { return x.ok; });
    var jami = r.natija.length, foiz = jami ? ok.length / jami : 1;
    ilova.innerHTML = '';
    var bosh = h('section', 'xulosa');
    bosh.innerHTML = '<div class="halqa" style="--f:' + foiz + '"><b>' + ok.length + '</b><span>/ ' + jami + '</span></div>' +
      '<div><h2>' + (xato.length ? xato.length + ' ta joyni tuzatish kerak' : "Hammasi talabga mos") + '</h2>' +
      '<p>' + r.abzas + ' abzas tekshirildi.</p></div>';
    ilova.appendChild(bosh);

    var tanla = h('label', 'tur', '<span>Hujjat turi' + (r.tur === r.aniq ? ' (avtomatik aniqlandi)' : '') + '</span>');
    var sel = h('select');
    Object.keys(T.PROFIL).forEach(function (k) { var o = h('option', '', esc(T.PROFIL[k].nom)); o.value = k; if (k === r.tur) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { tur = sel.value; tekshir(); };
    tanla.appendChild(sel); ilova.appendChild(tanla);

    if (!xato.some(function (x) { return x.id === ochiq; })) ochiq = xato.length ? xato[0].id : '';
    xato.forEach(function (x) { ilova.appendChild(karta(x)); });

    if (ok.length) {
      var t = h('section', 'togri', '<h3>Talabga mos</h3>');
      var ul = h('ul');
      ok.forEach(function (x) { ul.appendChild(h('li', '', esc(x.nom) + (x.kerak && x.id !== 'tab' ? ' <span>' + esc(x.kerak) + '</span>' : ''))); });
      t.appendChild(ul); ilova.appendChild(t);
    }
    var past = h('div', 'past');
    var qayta = h('button', 'tugma ikkinchi', wordda ? 'Qayta tekshir' : 'Boshqa fayl tanlash');
    qayta.onclick = function () { if (wordda) tekshir(); else { oxirgi = null; boshla(); } };
    past.appendChild(qayta); ilova.appendChild(past);
  }

  function karta(x) {
    var d = h('details', 'karta'); d.open = x.id === ochiq;
    d.addEventListener('toggle', function () { if (d.open) ochiq = x.id; });
    var soni = x.soni ? '<em>' + x.soni + ' / ' + x.jami + ' abzasda</em>' : '';
    d.appendChild(h('summary', '', '<b>' + esc(x.nom) + '</b>' + soni));
    var ich = h('div', 'ich');
    ich.appendChild(h('div', 'farq', '<div><span>Hozir</span><b class="yomon">' + esc(x.topildi) + '</b></div><div><span>Kerak</span><b class="yaxshi">' + esc(x.kerak) + '</b></div>'));
    if (x.viz && x.viz.m) ich.appendChild(h('div', '', hoshiyaViz(x.viz)));
    if (x.viz && x.viz.r && x.viz.line != null) ich.appendChild(h('div', '', oraliqViz(x.viz)));
    if (x.parcha) {
      var p = h('div', 'parcha', '<q>' + esc(x.parcha) + '…</q>');
      if (wordda) { var kb = h('button', 'havola', "Hujjatda ko'rsat"); kb.onclick = function () { korsat(x.parcha); }; p.appendChild(kb); }
      ich.appendChild(p);
    }
    var ng = (window.WNega || {})[x.nk];
    if (ng) ich.appendChild(h('dl', 'nega', '<dt>Nima uchun</dt><dd>' + esc(ng[0]) + '</dd><dt>Asosi</dt><dd>' + esc(ng[1]) + '</dd>'));
    // qadamlar: bittadan
    var i = 0, q = h('div', 'qadam'), n = x.qadam.length;
    function qadam() {
      q.innerHTML = '';
      var nuq = h('div', 'nuqta');
      for (var k = 0; k < n; k++) nuq.appendChild(h('i', k < i ? 'otdi' : k === i ? 'hozir' : ''));
      q.appendChild(nuq);
      q.appendChild(h('p', 'qn', (i + 1) + '-qadam'));
      q.appendChild(h('p', 'qm', x.qadam[i]));
      var qator = h('div', 'qt');
      if (i > 0) { var or = h('button', 'tugma ikkinchi', 'Orqaga'); or.onclick = function () { i--; qadam(); }; qator.appendChild(or); }
      var ol = h('button', 'tugma', i < n - 1 ? 'Bajardim' : (wordda ? 'Bajardim, tekshir' : 'Tushundim'));
      ol.onclick = function () { if (i < n - 1) { i++; qadam(); } else if (wordda) tekshir(); else { d.open = false; } };
      qator.appendChild(ol); q.appendChild(qator);
    }
    qadam(); ich.appendChild(q);
    if (x.dars) ich.appendChild(h('a', 'dars', 'Shu mavzu darsini ochish')).setAttribute('href', SAYT + x.dars);
    ich.querySelectorAll('a.dars').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
    d.appendChild(ich);
    return d;
  }

  // ---- boshlang'ich ekran
  function boshla() {
    ilova.innerHTML = '';
    var s = h('section', 'kirish');
    if (wordda) {
      s.innerHTML = '<h2>Hujjatingiz talabga mosmi?</h2><p>Ochiq turgan hujjatni tekshiraman va har xatoni qanday tuzatishni qadam-baqadam ko\'rsataman.</p>';
      var b = h('button', 'tugma katta', 'Hujjatni tekshir'); b.onclick = function () { tekshir(); }; s.appendChild(b);
    } else {
      s.innerHTML = '<h2>Hujjatingiz talabga mosmi?</h2><p>Word faylini tanlang: hoshiya, shrift, oraliq va tuzilmani tekshirib, har xatoni qanday tuzatishni qadam-baqadam ko\'rsataman.</p>' +
        '<label class="tashla" id="tashla"><input type="file" accept=".docx" hidden><b>.docx faylni tanlang</b><span>yoki shu yerga tashlang</span></label>' +
        '<p class="izoh">Fayl kompyuteringizdan chiqmaydi: tekshiruv brauzerning o\'zida bajariladi.</p>' +
        '<a class="havola" href="ornatish.html">Word ichida panel sifatida ishlatish</a>';
      var z = $('#tashla', s), inp = $('input', z);
      async function ol(f) {
        if (!f) return;
        if (!/\.docx$/i.test(f.name)) return holat('Faqat .docx fayl tanlang (eski .doc ni Word\'da "Save As → .docx" qiling).', true);
        try { tekshir(await T.docx(await f.arrayBuffer())); } catch (e) { holat(e.message, true); }
      }
      inp.onchange = function () { ol(inp.files[0]); };
      z.ondragover = function (e) { e.preventDefault(); z.classList.add('ustida'); };
      z.ondragleave = function () { z.classList.remove('ustida'); };
      z.ondrop = function (e) { e.preventDefault(); z.classList.remove('ustida'); ol(e.dataTransfer.files[0]); };
    }
    ilova.appendChild(s);
  }

  function ishga(host) { wordda = !!host; document.body.classList.toggle('wordda', wordda); boshla(); }
  window.WPanel = {tekshir: tekshir};
  if (window.Office && Office.onReady) Office.onReady(function (info) { ishga(info && info.host === Office.HostType.Word); });
  else ishga(false);
})();
