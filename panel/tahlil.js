/* Word hujjat tahlili: OOXML (flat OPC yoki .docx ichidagi XML) -> talablar bo'yicha natija.
   Word panelida ham, saytdagi tekshirgichda ham bir xil ishlaydi. */
(function () {
  'use strict';
  var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  var CM = 567; // 1 sm = 567 twip

  var PROFIL = {
    oak: {nom: 'Dissertatsiya (OAK)', pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 1.5}, font: 'Times New Roman', sz: 14, line: 1.5, ind: 1.27, tuz: 1},
    avto: {nom: 'Avtoreferat (OAK)', pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 1.5}, font: 'Times New Roman', sz: 14, line: 1, ind: 1, tuz: 1},
    magistr: {nom: 'Magistrlik dissertatsiyasi', pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 2}, font: 'Times New Roman', sz: 14, line: 1.5, tuz: 1},
    bmi: {nom: 'BMI, kurs ishi, referat', pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 1.5}, font: 'Times New Roman', sz: 14, line: 1.5, tuz: 1},
    apa: {nom: 'APA 7 (ilmiy maqola)', m: {top: 2.54, bottom: 2.54, left: 2.54, right: 2.54}, font: 'Times New Roman', sz: 12, line: 2, ind: 1.27},
    ariza: {nom: 'Ariza', pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 1.5}, font: 'Times New Roman', sz: 14, ind: 1.25, rekv: 'ariza'},
    umumiy: {nom: 'Boshqa ish hujjati', pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 1.5}}
  };

  // rekvizitli ish hujjatlari: s = hujjat nomi (sarlavha), blok = kimga/kimdan bloki bor
  var HUJ = {
    ariza: {n: 'Ariza', s: 'ARIZA', blok: 1},
    tushuntirish: {n: 'Tushuntirish xati', s: 'TUSHUNTIRISH XATI', blok: 1},
    bildirgi: {n: 'Bildirgi', s: 'BILDIRGI', blok: 1},
    tilxat: {n: 'Tilxat', s: 'TILXAT'},
    ishonchnoma: {n: 'Ishonchnoma', s: 'ISHONCHNOMA'},
    tarjimayihol: {n: 'Tarjimayi hol', s: 'TARJIMAYI HOL'},
    tavsifnoma: {n: 'Tavsifnoma', s: 'TAVSIFNOMA'},
    // sy = sana hujjatning istalgan joyida (tepada) bo'lishi mumkin; imzosiz = familiyali imzo talab qilinmaydi
    malumotnoma: {n: "Ma'lumotnoma", s: "MA'LUMOTNOMA", sy: 1},
    tavsiyanoma: {n: 'Tavsiyanoma', s: 'TAVSIYANOMA'},
    hisobot: {n: 'Hisobot', s: 'HISOBOT'},
    elon: {n: "E'lon", s: "E'LON", sy: 1, imzosiz: 1},
    bayonnoma: {n: 'Bayonnoma', s: 'BAYONNOMA', sy: 1},
    dalolatnoma: {n: 'Dalolatnoma', s: 'DALOLATNOMA', sy: 1},
    buyruq: {n: 'Buyruq', s: 'BUYRUQ', sy: 1}
  };
  (function () {
    var um = PROFIL.umumiy; delete PROFIL.umumiy;
    Object.keys(HUJ).forEach(function (k) {
      PROFIL[k] = {nom: HUJ[k].n, pg: 'A4', m: {top: 2, bottom: 2, left: 3, right: 1.5}, font: 'Times New Roman', sz: 14, ind: 1.25, rekv: k};
    });
    PROFIL.umumiy = um;
  })();
  function sarlMi(o, D) { return o.toza.replace(/\.$/, '').replace(/[\u02BB\u02BC\u2018\u2019`]/g, "'").toUpperCase() === D.s; }

  function els(n, name) { return n.getElementsByTagNameNS(W, name); }
  function kid(n, name) {
    if (!n) return null;
    for (var c = n.firstChild; c; c = c.nextSibling) if (c.namespaceURI === W && c.localName === name) return c;
    return null;
  }
  function at(n, name) { return n ? (n.getAttributeNS(W, name) || n.getAttribute('w:' + name)) : null; }
  function num(v) { var x = parseFloat(v); return isNaN(x) ? null : x; }
  function sm(tw) { return Math.round(tw / CM * 100) / 100; }
  function uz(x) { return String(x).replace('.', ','); }
  function inside(n, name, stop) {
    for (var p = n.parentNode; p && p !== stop; p = p.parentNode) if (p.localName === name) return true;
    return false;
  }

  function pProps(pPr) {
    var o = {}; if (!pPr) return o;
    var sp = kid(pPr, 'spacing'), ind = kid(pPr, 'ind');
    if (sp && at(sp, 'line') != null) {
      var rule = at(sp, 'lineRule');
      o.line = (!rule || rule === 'auto') ? num(at(sp, 'line')) / 240 : -num(at(sp, 'line')) / 20;
    }
    if (ind) {
      if (at(ind, 'firstLine') != null) o.ind = num(at(ind, 'firstLine')) / CM;
      else if (at(ind, 'hanging') != null) o.ind = -num(at(ind, 'hanging')) / CM;
      var lf = at(ind, 'left') != null ? at(ind, 'left') : at(ind, 'start');
      if (lf != null) o.left = num(lf) / CM;
    }
    var jc = kid(pPr, 'jc'); if (jc) o.jc = at(jc, 'val');
    var ol = kid(pPr, 'outlineLvl'); if (ol) o.outline = num(at(ol, 'val'));
    return o;
  }
  function rProps(rPr) {
    var o = {}; if (!rPr) return o;
    var f = kid(rPr, 'rFonts'), s = kid(rPr, 'sz');
    if (f) {
      if (at(f, 'ascii')) o.font = at(f, 'ascii');
      else if (at(f, 'asciiTheme')) o.font = '(mavzu shrifti)';
    }
    if (s) o.sz = num(at(s, 'val')) / 2;
    return o;
  }

  function styles(docs) {
    var S = {map: {}, def: null, dp: {}, dr: {}};
    docs.forEach(function (d) {
      var roots = els(d, 'styles');
      if (!roots.length) return;
      var root = roots[0], dd = kid(root, 'docDefaults');
      if (dd) {
        S.dr = rProps(kid(kid(dd, 'rPrDefault'), 'rPr'));
        S.dp = pProps(kid(kid(dd, 'pPrDefault'), 'pPr'));
      }
      var ss = els(root, 'style');
      for (var i = 0; i < ss.length; i++) {
        var s = ss[i], id = at(s, 'styleId');
        var o = {based: at(kid(s, 'basedOn'), 'val'), name: (at(kid(s, 'name'), 'val') || '').toLowerCase(),
          p: pProps(kid(s, 'pPr')), r: rProps(kid(s, 'rPr'))};
        S.map[id] = o;
        if (at(s, 'type') === 'paragraph' && at(s, 'default') === '1') S.def = id;
      }
    });
    return S;
  }
  function chain(S, id) {
    var out = [], seen = {};
    while (id && S.map[id] && !seen[id]) { seen[id] = 1; out.push(S.map[id]); id = S.map[id].based; }
    return out;
  }
  function pick(list, key) {
    for (var i = 0; i < list.length; i++) if (list[i] && list[i][key] != null) return list[i][key];
    return null;
  }

  function turi(matn) {
    var t = matn.toUpperCase().replace(/[‘’`ʻʼ]/g, "'");
    if (/AVTOREFERAT/.test(t)) return 'avto';
    if (/MAGISTR/.test(t) && /DISSERTATSIYA/.test(t)) return 'magistr';
    if (/DISSERTATSIYA/.test(t)) return 'oak';
    if (/BITIRUV MALAKAVIY|KURS ISHI|REFERAT|MUSTAQIL ISH/.test(t)) return 'bmi';
    if (/\bABSTRACT\b|\bREFERENCES\b/.test(t)) return 'apa';
    return 'umumiy';
  }

  function tahlil(xmls, tur) {
    var docs = xmls.map(function (x) { return typeof x === 'string' ? new DOMParser().parseFromString(x, 'application/xml') : x; });
    var body = null;
    docs.forEach(function (d) { if (!body && els(d, 'body').length) body = els(d, 'body')[0]; });
    if (!body) return {xato: 'Hujjat matni topilmadi.'};
    var S = styles(docs);

    // abzaslar
    var ps = els(body, 'p'), P = [], hammasi = [], toliq = [];
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (inside(p, 'txbxContent', body)) continue;
      var pPr = kid(p, 'pPr'), sid = at(kid(pPr, 'pStyle'), 'val') || S.def, ch = chain(S, sid);
      var dir = pProps(pPr), stp = ch.map(function (c) { return c.p; });
      var rs = els(p, 'r'), text = '', fonts = {}, sizes = {}, bosh = '';
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j], tt = '', c;
        for (c = r.firstChild; c; c = c.nextSibling) {
          if (c.namespaceURI !== W) continue;
          if (c.localName === 't') tt += c.textContent;
          else if (c.localName === 'tab') { if (!text && !tt) bosh = 'tab'; tt += '\t'; }
          else if (c.localName === 'br' && at(c, 'type') !== 'page') tt += '\n';
        }
        if (!tt) continue;
        var rp = rProps(kid(r, 'rPr'));
        var chr = ch.map(function (c) { return c.r; });
        var f = pick([rp].concat(chr, [S.dr]), 'font') || '(aniqlanmadi)';
        var z = pick([rp].concat(chr, [S.dr]), 'sz') || 10;
        var len = tt.replace(/\s/g, '').length;
        fonts[f] = (fonts[f] || 0) + len; sizes[z] = (sizes[z] || 0) + len;
        text += tt;
      }
      var name = ch.length ? ch[0].name : '';
      var outline = pick([dir].concat(stp), 'outline');
      var o = {
        text: text, toza: text.replace(/\s+/g, ' ').trim(),
        jadval: inside(p, 'tbl', body),
        sarlavha: /^heading|^title|^subtitle|^toc|^sarlavha|^заголовок/.test(name) || (outline != null && outline < 9),
        font: top(fonts), sz: num(top(sizes)),
        line: pick([dir].concat(stp, [S.dp]), 'line') || 1,
        ind: pick([dir].concat(stp, [S.dp]), 'ind') || 0,
        left: pick([dir].concat(stp, [S.dp]), 'left') || 0,
        jc: pick([dir].concat(stp, [S.dp]), 'jc') || 'left',
        bosh: bosh || (/^ {2,}/.test(text) ? 'probel' : '')
      };
      hammasi.push(o);
      if (!o.jadval && !o.sarlavha && o.toza.length >= 60) P.push(o);
      if (o.toza) toliq.push(o);
    }
    var butun = hammasi.map(function (o) { return o.toza; }).join('\n');
    var aniq = Object.keys(HUJ).filter(function (k) { return hammasi.slice(0, 15).some(function (o) { return sarlMi(o, HUJ[k]); }); })[0] || turi(hammasi.slice(0, 60).map(function (o) { return o.toza; }).join('\n'));
    tur = tur || aniq;
    var R = PROFIL[tur], out = [];
    if (R.rekv) P = toliq;

    function qosh(o) { o.nk = o.nk || o.id; out.push(o); }
    function yomon(fn) { return P.filter(fn); }
    // ish hujjatida asosiy matn abzasi: jumla bilan tugaydi, o'rtada emas, o'ngga surilmagan, imzo satri emas
    function tanaMi(o) { return /[.!?]$/.test(o.toza) && o.jc !== 'center' && o.left < 6 && !/\S	/.test(o.text); }
    function parcha(list) { return list.length ? list[0].toza.slice(0, 90) : ''; }

    // 1. qog'oz va hoshiya
    var sects = els(body, 'sectPr'), sp = sects.length ? sects[sects.length - 1] : null;
    var pgSz = kid(sp, 'pgSz'), pgMar = kid(sp, 'pgMar');
    if (R.pg && pgSz) {
      var w = num(at(pgSz, 'w')), h = num(at(pgSz, 'h')), a = Math.min(w, h), b = Math.max(w, h);
      var a4 = Math.abs(a - 11906) < 30 && Math.abs(b - 16838) < 30;
      qosh({id: 'qogoz', ok: a4, nom: "Qog'oz o'lchami", topildi: uz(sm(w)) + ' × ' + uz(sm(h)) + ' sm', kerak: 'A4 (21 × 29,7 sm)',
        dars: 'a2-2.html', qadam: ["<b>Layout</b> yorlig'ini oching.", '<b>Size</b> tugmasini bosing.', "Ro'yxatdan <b>A4</b> ni tanlang."]});
    }
    if (R.m && pgMar) {
      var m = {}, xato = [];
      ['top', 'bottom', 'left', 'right'].forEach(function (k) {
        m[k] = sm(num(at(pgMar, k)) || 0);
        if (Math.abs(m[k] - R.m[k]) > 0.06) xato.push(k);
      });
      var NM = {top: 'Yuqori', bottom: 'Pastki', left: 'Chap', right: "O'ng"};
      qosh({id: 'hoshiya', ok: !xato.length, nom: 'Hoshiyalar',
        topildi: xato.map(function (k) { return NM[k].toLowerCase() + ' ' + uz(m[k]) + ' sm'; }).join(', ') || "hammasi to'g'ri",
        kerak: 'yuqori ' + uz(R.m.top) + ', pastki ' + uz(R.m.bottom) + ', chap ' + uz(R.m.left) + ", o'ng " + uz(R.m.right) + ' sm',
        viz: {m: m, r: R.m, xato: xato}, dars: 'a2-2.html#t8',
        qadam: ["<b>Layout</b> yorlig'ini oching.", '<b>Margins</b> tugmasini bosing.', "Ro'yxat pastidagi <b>Custom Margins</b> ni tanlang.",
          'Top <b>' + uz(R.m.top) + '</b>, Bottom <b>' + uz(R.m.bottom) + '</b>, Left <b>' + uz(R.m.left) + '</b>, Right <b>' + uz(R.m.right) + '</b> sm kiriting.',
          'Apply to: <b>Whole document</b> ekanini tekshirib, <b>OK</b> bosing.']});
    }

    // 2. shrift
    if (R.font && P.length) {
      var bf = yomon(function (o) { return o.font && o.font.toLowerCase() !== R.font.toLowerCase(); });
      qosh({id: 'shrift', ok: !bf.length, nom: 'Shrift', soni: bf.length, jami: P.length,
        topildi: bf.length ? bf[0].font : R.font, kerak: R.font, parcha: parcha(bf), dars: 'b1-1.html',
        qadam: ["<b>Home</b> yorlig'ida <b>Styles</b> galereyasini toping.", "<b>Normal</b> uslubi ustida o'ng tugmani bosib, <b>Modify</b> ni tanlang.",
          'Shrift maydoniga <b>' + R.font + '</b> yozing.', '<b>OK</b> bosing: butun matn birdan yangilanadi.',
          "O'zgarmagan abzas qolsa, uni belgilab <b>Ctrl+Space</b> bosing (qo'lda berilgan shrift tozalanadi)."]});
      var bs = yomon(function (o) { return o.sz && o.sz !== R.sz; });
      qosh({id: 'olcham', ok: !bs.length, nom: "Shrift o'lchami", soni: bs.length, jami: P.length,
        topildi: bs.length ? uz(bs[0].sz) + ' pt' : R.sz + ' pt', kerak: R.sz + ' pt', parcha: parcha(bs), dars: 'b1-1.html',
        qadam: ["<b>Home</b> → <b>Styles</b> → <b>Normal</b> ustida o'ng tugma → <b>Modify</b>.", "O'lcham maydoniga <b>" + R.sz + '</b> yozing.',
          '<b>OK</b> bosing.', "O'zgarmagan abzasni belgilab <b>Ctrl+Space</b> bosing."]});
    }
    // 3. qator oralig'i
    if (R.line && P.length) {
      var bl = yomon(function (o) { return Math.abs(o.line - R.line) > 0.02; });
      var lt = function (v) { return v < 0 ? 'aniq ' + uz(-v) + ' pt' : uz(Math.round(v * 100) / 100); };
      qosh({id: 'oraliq', ok: !bl.length, nom: "Qator oralig'i", soni: bl.length, jami: P.length,
        topildi: bl.length ? lt(bl[0].line) : uz(R.line), kerak: uz(R.line), parcha: parcha(bl), viz: {line: bl.length ? bl[0].line : R.line, r: R.line}, dars: 'b1-5.html',
        qadam: ['Butun matnni belgilang: <b>Ctrl+A</b>.', "<b>Home</b> yorlig'ida <b>Line and Paragraph Spacing</b> tugmasini bosing.",
          "Ro'yxatdan <b>" + (R.line === 1.5 ? '1.5' : R.line === 2 ? '2.0' : '1.0') + '</b> ni tanlang.',
          "Sarlavha va jadvallarda oraliq buzilgan bo'lsa, ularni alohida tekshiring."]});
    }
    // 4. xatboshi
    if (P.length) {
      var bt = yomon(function (o) { return o.bosh; });
      qosh({id: 'tab', ok: !bt.length, nom: 'Xatboshi Tab yoki probel bilan qilinmagan', soni: bt.length, jami: P.length,
        topildi: bt.length ? (bt[0].bosh === 'tab' ? 'Tab bilan surilgan' : 'probellar bilan surilgan') : 'toza', kerak: 'Paragraph oynasidagi First line',
        parcha: parcha(bt), dars: 'a2-1.html#t4',
        qadam: ["<b>Home</b> yorlig'ida <b>¶</b> (Show/Hide) tugmasini bosing: Tab → va probel · ko'rinadi.",
          "Abzas boshidagi → yoki · belgilarini o'chiring.", "Abzasni belgilab, <b>Paragraph</b> guruhi burchagidagi kichik strelkani bosing.",
          'Special: <b>First line</b>' + (R.ind ? ', By: <b>' + uz(R.ind) + ' sm</b>' : '') + ' qilib <b>OK</b> bosing.']});
      if (R.ind) {
        var bi = yomon(function (o) { return (!R.rekv || tanaMi(o)) && !o.bosh && Math.abs(o.ind - R.ind) > 0.03; });
        qosh({id: 'xatboshi', ok: !bi.length, nom: "Xatboshi o'lchami", soni: bi.length, jami: P.length,
          topildi: bi.length ? uz(Math.round(bi[0].ind * 100) / 100) + ' sm' : uz(R.ind) + ' sm', kerak: uz(R.ind) + ' sm', parcha: parcha(bi), dars: 'a2-2.html',
          qadam: ['Asosiy matnni belgilang.', '<b>Home</b> → <b>Paragraph</b> guruhi burchagidagi kichik strelkani bosing.',
            'Special maydonida <b>First line</b> ni tanlang.', 'By maydoniga <b>' + uz(R.ind) + ' sm</b> yozib, <b>OK</b> bosing.']});
      }
    }

    // rekvizitlar (hujjat turiga xos qismlar)
    if (R.rekv) {
      var D = HUJ[R.rekv], DS = 'hujjatlar/' + R.rekv + '.html', ti = -1;
      toliq.forEach(function (o, k) { if (ti < 0 && sarlMi(o, D)) ti = k; });
      var oldin = ti > 0 ? toliq.slice(0, ti) : [], keyin = ti >= 0 ? toliq.slice(ti + 1) : toliq;
      var ongda = oldin.length && oldin.every(function (o) { return o.left >= 6 || o.jc === 'right'; });
      var surma = oldin.some(function (o) { return o.bosh || /\t| {3,}/.test(o.text); });
      if (D.blok) qosh({id: 'kimga', nk: R.rekv + ':ong', ok: !!ongda && !surma, nom: 'Kimga va kimdan bloki',
        topildi: !oldin.length ? 'sarlavhadan oldin topilmadi' : surma ? 'Tab yoki probel bilan surilgan' : ongda ? "o'ngda" : "varaqning o'ng yarmida emas",
        kerak: "varaqning o'ng yarmida, chekinish bilan", parcha: oldin.length ? oldin[0].toza.slice(0, 90) : '', dars: DS,
        qadam: ["Varaq boshiga kimga yozilayotganini kiriting: lavozim va familiya (masalan, <b>rektori A. Karimovga</b>).",
          "Keyingi qatorga kimdan ekanini yozing: fakultet, guruh, ism-familiya, oxirida <b>-dan</b>.",
          "Shu qatorlarni belgilang, Tab va ortiqcha probellarni o'chiring.",
          "<b>Home</b> → <b>Paragraph</b> guruhi burchagidagi strelkani bosing.", "Indentation Left: <b>9 sm</b> kiriting va <b>OK</b> bosing."]});
      var tp = ti >= 0 ? toliq[ti] : null;
      qosh({id: 'nom', nk: R.rekv + ':orta', ok: !!tp && tp.jc === 'center' && tp.toza === tp.toza.toUpperCase(), nom: 'Hujjat nomi: ' + D.s,
        topildi: !tp ? 'topilmadi' : tp.jc !== 'center' ? "o'rtada emas" : tp.toza !== tp.toza.toUpperCase() ? 'kichik harflarda' : "to'g'ri",
        kerak: "alohida qatorda, o'rtada, bosh harflarda", dars: DS,
        qadam: ["Yangi qatorga hujjat nomini bosh harflarda yozing: <b>" + D.s + "</b>.", "Shu qatorga kursorni qo'ying.", "<b>Ctrl+E</b> bosing: so'z varaq o'rtasiga o'tadi.",
          "Chap chekinish qolgan bo'lsa: Paragraph oynasida Left: <b>0</b> qiling."]});
      var mt = keyin.filter(function (o) { return o.toza.length >= 40; });
      qosh({id: 'matn', nk: R.rekv + ':matn', ok: mt.length > 0, nom: 'Asosiy matn', topildi: mt.length ? 'bor' : 'topilmadi', kerak: "mazmun aniq va qisqa yozilgan", dars: DS,
        qadam: ["Hujjat nomidan keyin yangi qatordan boshlang.", "Mazmunni aniq va qisqa yozing: nima, qachon, nima sababdan.", "Matnni belgilab <b>Ctrl+J</b> bosing (ikki chetga tekislash)."]});
      var oxir = (D.sy ? toliq : keyin.slice(-2)).map(function (o) { return o.toza; }).join('\n');
      var sana = /\d{4}[- ]?yil|\b\d{1,2}[.\/]\d{1,2}[.\/]\d{4}\b/.test(oxir);
      qosh({id: 'sana', nk: R.rekv + ':past', ok: sana, nom: 'Sana', topildi: sana ? 'bor' : 'topilmadi', kerak: 'hujjat yozilgan yil, kun va oy', dars: DS,
        qadam: ["Matndan keyin yangi qatorga o'ting.", "Sanani yozing, masalan: <b>2026-yil 15-dekabr</b>."]});
      var imzo = keyin.length && /(^|\s)[A-ZʻʼO‘G‘]\.\s?([A-Z]\.\s?)?[A-Z][a-zʻʼ‘’']+/.test(keyin.slice(-3).map(function (o) { return o.toza; }).join(' '));
      if (!D.imzosiz) qosh({id: 'imzo', nk: R.rekv + ':past', ok: !!imzo, nom: 'Imzo va familiya', topildi: imzo ? 'bor' : 'topilmadi', kerak: "imzo joyi, ism bosh harfi va familiya (N. Rustamova)", dars: DS,
        qadam: ["Sana turgan qatorning oxiriga kursorni qo'ying.", "Imzo uchun joy qoldirib, ismingiz bosh harfi va familiyangizni yozing: <b>N. Rustamova</b>.",
          "Sana chapda, familiya o'ngda tursin: orasiga <b>bitta Tab</b> qo'yib, lineykada o'ng tab belgisini o'rnating."]});
      // terish qoidalari: Enter, Shift+Enter, oraliq, ajralmas probel, tekislash
      var bosh2 = hammasi.filter(function (o) { return !o.toza && !o.jadval; }).length;
      qosh({id: 'bosh', nk: 'oraliq', ok: !bosh2, nom: "Bo'sh Enter bilan joy tashlanmagan", topildi: bosh2 ? bosh2 + " ta bo'sh abzas" : 'toza',
        kerak: "oraliq Before / After bilan (bo'sh abzas yo'q)", dars: 'hujjatlar/qoidalar.html#oraliq',
        qadam: ["<b>Home</b> → <b>¶</b> tugmasini yoqing: bo'sh abzaslar yolg'iz ¶ bo'lib ko'rinadi.", "Yolg'iz turgan har bir ¶ ni o'chiring.",
          "Oraliq kerak bo'lgan abzasga kursorni qo'ying (masalan, hujjat nomi).", "<b>Paragraph</b> oynasini oching: Spacing <b>Before</b> va <b>After</b> ga qiymat kiriting (hujjat nomi: 18 va 12 pt).", "<b>OK</b> bosing."]});
      if (D.blok) qosh({id: 'satr', nk: 'shift', ok: oldin.length <= 2, nom: 'Blok satrlari Shift+Enter bilan', topildi: oldin.length <= 2 ? "to'g'ri" : 'har satr alohida abzas (' + oldin.length + ' ta)',
        kerak: 'Kimga bitta abzas, Kimdan bitta abzas', dars: 'hujjatlar/qoidalar.html#shift',
        qadam: ["<b>¶</b> tugmasini yoqing.", "Kimga blokidagi birinchi satr oxiridagi ¶ ni o'chiring: satrlar birlashadi.", "Shu joyda <b>Shift+Enter</b> bosing: ↵ belgisi chiqadi, abzas bitta qoladi.",
          "Kimdan blokida ham xuddi shunday qiling. Bloklar orasida bitta ¶ (Enter) qoladi."]});
      var an = toliq.filter(function (o) { return /[A-Z]\. (?:[A-Z]\. )?[A-Z][a-z]/.test(o.text); });
      qosh({id: 'ajralmas', ok: !an.length, nom: 'Ism va familiya orasida ajralmas probel', topildi: an.length ? 'oddiy probel (' + an.length + ' joyda)' : "to'g'ri",
        kerak: 'A.°B.°Karimov (Ctrl+Shift+Space)', parcha: parcha(an), dars: 'hujjatlar/qoidalar.html#ajralmas',
        qadam: ["Ism bosh harfi bilan familiya orasidagi probelni belgilang.", "<b>Ctrl+Shift+Space</b> bosing: ¶ rejimida u nuqta emas, kichik doira (°) bo'lib ko'rinadi.", "Hujjatdagi barcha ism-familiyalarda takrorlang."]});
      var tn = toliq.filter(function (o) { return /\S [,.;:!?](\s|$)/.test(o.text); });
      qosh({id: 'tinish', ok: !tn.length, nom: "Tinish belgisi oldida probel yo'q", topildi: tn.length ? tn.length + ' ta abzasda' : "to'g'ri", kerak: "belgi so'zga yopishib turadi",
        parcha: parcha(tn), dars: 'hujjatlar/qoidalar.html#tinish',
        qadam: ["<b>Ctrl+H</b> bosing.", "Find what: <b>probel va vergul</b>, Replace with: <b>vergul</b>. <b>Replace All</b>.", "Nuqta va ikki nuqta uchun ham takrorlang."]});
      var bd = keyin.filter(function (o) { return tanaMi(o) && o.jc !== 'both'; });
      qosh({id: 'tekis', ok: !bd.length, nom: 'Asosiy matn ikki chetga tekislangan', topildi: bd.length ? bd.length + ' ta abzas ikki chetga tekislanmagan' : "to'g'ri", kerak: 'Ctrl+J (Justify), xatboshi 1,25 sm',
        parcha: parcha(bd), dars: 'hujjatlar/qoidalar.html#tekis',
        qadam: ["Asosiy matn abzasiga kursorni qo'ying.", "<b>Ctrl+J</b> bosing: satrlar chap va o'ng hoshiyaga teng yetadi.", "Shu abzasda Paragraph oynasi → Special: <b>First line</b> → <b>1,25 sm</b>.", "Matnning har bir abzasida, qisqa bo'lsa ham, takrorlang."]});
    }
    // 5. umumiy tozalik
    var q2 = hammasi.filter(function (o) { return /\S {2,}\S/.test(o.text); });
    qosh({id: 'probel', nk: 'tinish', ok: !q2.length, nom: "Qo'sh probellar yo'q", soni: q2.length, jami: hammasi.length,
      topildi: q2.length ? q2.length + ' ta abzasda' : "yo'q", kerak: "so'zlar orasida bitta probel", parcha: parcha(q2), dars: 'a2-1.html',
      qadam: ['<b>Ctrl+H</b> bosing (Replace oynasi).', 'Find what maydoniga <b>ikkita probel</b> yozing.', 'Replace with maydoniga <b>bitta probel</b> yozing.',
        "<b>Replace All</b> ni bosing; 0 ta almashtirish chiqquncha takrorlang."]});
    var ketma = 0, eng = 0;
    hammasi.forEach(function (o) { if (!o.toza && !o.jadval) { ketma++; eng = Math.max(eng, ketma); } else ketma = 0; });
    if (!R.rekv) qosh({id: 'enter', nk: 'sahifa', ok: eng < 3, nom: 'Sahifa Enter bilan surilmagan', topildi: eng < 3 ? 'toza' : 'ketma-ket ' + eng + " ta bo'sh abzas",
      kerak: 'sahifa uzilishi (Ctrl+Enter)', dars: 'a2-3.html#t5',
      qadam: ["<b>Home</b> → <b>¶</b> tugmasini bosing: bo'sh abzaslar ¶ bo'lib ko'rinadi.", "Ketma-ket turgan bo'sh ¶ larni o'chiring.",
        "Kursorni yangi sahifadan boshlanishi kerak bo'lgan joyga qo'ying.", '<b>Ctrl+Enter</b> bosing (yoki Insert → Page Break).']});
    // 6. tuzilma
    if (R.tuz && hammasi.length > 40) {
      var sar = hammasi.filter(function (o) { return o.sarlavha; }).length;
      qosh({id: 'sarlavha', ok: sar > 0, nom: 'Sarlavha uslublari', topildi: sar ? sar + ' ta sarlavha' : 'Heading uslubi ishlatilmagan', kerak: 'boblar Heading 1, bandlar Heading 2', dars: 'b1-1.html',
        qadam: ['Bob nomi yozilgan qatorga kursorni qo\'ying.', "<b>Home</b> → <b>Styles</b> galereyasidan <b>Heading 1</b> ni bosing.",
          'Band nomlariga xuddi shunday <b>Heading 2</b> bering.', "<b>View</b> → <b>Navigation Pane</b> ni yoqing: sarlavhalar chapda ro'yxat bo'lib chiqishi kerak."]});
      var maydon = '';
      docs.forEach(function (d) {
        var a = els(d, 'instrText'), b = els(d, 'fldSimple'), k;
        for (k = 0; k < a.length; k++) maydon += ' ' + a[k].textContent;
        for (k = 0; k < b.length; k++) maydon += ' ' + (at(b[k], 'instr') || '');
      });
      qosh({id: 'mundarija', ok: /\bTOC\b/.test(maydon), nom: 'Avtomatik mundarija', topildi: /\bTOC\b/.test(maydon) ? 'bor' : 'topilmadi', kerak: 'References → Table of Contents', dars: 'b2-8.html',
        qadam: ["Avval sarlavhalarga Heading uslublari berilganini tekshiring.", "Kursorni mundarija turadigan bo'sh sahifaga qo'ying.",
          "<b>References</b> yorlig'ida <b>Table of Contents</b> ni bosing.", '<b>Automatic Table 1</b> ni tanlang.',
          "Matn o'zgarsa: mundarija ustida o'ng tugma → <b>Update Field</b> → <b>Update entire table</b>."]});
      if (docs.length > 2 || /\bPAGE\b/.test(maydon))
        qosh({id: 'raqam', ok: /\bPAGE\b/.test(maydon), nom: 'Sahifa raqami', topildi: /\bPAGE\b/.test(maydon) ? 'bor' : 'topilmadi', kerak: 'kolontitulda avtomatik raqam', dars: 'a2-2.html#t15',
          qadam: ["<b>Insert</b> yorlig'ini oching.", '<b>Page Number</b> tugmasini bosing.', 'Joyini tanlang (masalan, <b>Bottom of Page</b> → o\'rtada).',
            "Titul betda raqam ko'rinmasin desangiz: <b>Different First Page</b> ni belgilang.", '<b>Close Header and Footer</b> ni bosing.']});
    }
    return {tur: tur, aniq: aniq, profil: R.nom, abzas: hammasi.length, matn: P.length, natija: out, belgi: butun.length};
  }
  function top(o) { var b = null, m = -1; for (var k in o) if (o[k] > m) { m = o[k]; b = k; } return b; }

  // .docx (zip) ni brauzerning o'zida ochish
  async function docx(buf) {
    var v = new DataView(buf), n = buf.byteLength, e = -1, i;
    for (i = n - 22; i >= Math.max(0, n - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('Bu .docx fayl emas.');
    var cnt = v.getUint16(e + 10, true), off = v.getUint32(e + 16, true), out = [], dec = new TextDecoder();
    for (i = 0; i < cnt; i++) {
      var method = v.getUint16(off + 10, true), cs = v.getUint32(off + 20, true), nl = v.getUint16(off + 28, true),
        el = v.getUint16(off + 30, true), cl = v.getUint16(off + 32, true), lo = v.getUint32(off + 42, true);
      var name = dec.decode(new Uint8Array(buf, off + 46, nl));
      off += 46 + nl + el + cl;
      if (!/^word\/(document|styles|header\d*|footer\d*)\.xml$/.test(name)) continue;
      var ds = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = new Uint8Array(buf, ds, cs), data;
      if (method === 0) data = raw;
      else data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      (name === 'word/document.xml' ? out.unshift.bind(out) : out.push.bind(out))(dec.decode(data));
    }
    if (!out.length) throw new Error('Fayl ichida Word hujjati topilmadi.');
    return out;
  }

  window.WTahlil = {tahlil: tahlil, docx: docx, PROFIL: PROFIL};
})();
