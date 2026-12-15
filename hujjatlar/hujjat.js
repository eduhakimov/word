/* Hujjat sahifasi: varaqdagi qismlar izohi va bittadan qadam. IZOH, QADAM sahifada beriladi. */
(function () {
  'use strict';
  var tush = document.getElementById('tush'), qs = document.querySelectorAll('.q');
  function tanla(i) {
    qs.forEach(function (q, k) { q.classList.toggle('tanl', k === i); });
    tush.textContent = '';
    var b = document.createElement('b'), s = document.createElement('span');
    b.textContent = (i + 1) + '. ' + IZOH[i][0]; s.textContent = IZOH[i][1];
    tush.appendChild(b); tush.appendChild(s);
    if (IZOH[i][2]) { var d = document.createElement('dl'), t = document.createElement('dt'), v = document.createElement('dd'); d.className = 'nega'; t.textContent = 'Nima uchun'; v.textContent = IZOH[i][2]; d.appendChild(t); d.appendChild(v); if (IZOH[i][3]) { var t2 = document.createElement('dt'), v2 = document.createElement('dd'); t2.textContent = 'Asosi'; v2.textContent = IZOH[i][3]; d.appendChild(t2); d.appendChild(v2); } tush.appendChild(d); }
  }
  qs.forEach(function (q, k) { q.addEventListener('click', function () { tanla(k); }); });
  if (qs.length) tanla(0);
  var bel = document.getElementById('belgi'), a4 = document.getElementById('a4');
  if (bel) bel.onchange = function () { a4.classList.toggle('belgi', bel.checked); };

  var el = document.getElementById('qadam'), i = 0, n = QADAM.length;
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function chiz() {
    el.innerHTML = '';
    var nuq = h('div', 'nuqta');
    for (var k = 0; k < n; k++) nuq.appendChild(h('i', k < i ? 'otdi' : k === i ? 'hozir' : ''));
    el.appendChild(nuq);
    el.appendChild(h('p', 'qn', (i + 1) + '-qadam / ' + n));
    el.appendChild(h('p', 'qm', QADAM[i]));
    var qt = h('div', 'qt');
    if (i > 0) { var o = h('button', 'tugma ikkinchi', 'Orqaga'); o.onclick = function () { i--; chiz(); }; qt.appendChild(o); }
    if (i < n - 1) { var b = h('button', 'tugma', 'Bajardim'); b.onclick = function () { i++; chiz(); }; qt.appendChild(b); }
    el.appendChild(qt);
  }
  if (el) chiz();
})();
