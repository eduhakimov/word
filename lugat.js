/* Word lug'ati: termin mini-demolari. window.WDemo(term, el, data) */
(function(){
'use strict';
var TXT="Word hujjatida matn abzaslardan iborat. Har abzas Enter bilan tugaydi. Bu qator namuna sifatida yozilgan.";
function h(html){var d=document.createElement('div');d.innerHTML=html;return d}
function btn(t,fn,cls){var b=document.createElement('button');b.type='button';b.className='dmb '+(cls||'');b.textContent=t;b.onclick=fn;return b}
function pg(inner,cls){return '<div class="dm-pg '+(cls||'')+'">'+inner+'</div>'}
function row(el,items){var r=document.createElement('div');r.className='dm-row';items.forEach(function(i){r.appendChild(i)});el.appendChild(r);return r}
function range(min,max,val,fn,label){var w=document.createElement('label');w.className='dm-rg';w.innerHTML='<span>'+label+'</span><input type="range" min="'+min+'" max="'+max+'" value="'+val+'">';var i=w.querySelector('input');i.oninput=function(){fn(+i.value)};return w}
var D={};
D.map=function(el,d,t){var w=h(d.map).firstChild;el.appendChild(w);el.classList.add('dm-map');
 var c=document.createElement('p');c.className='dm-cap';c.textContent=(d.regions[t.region]||'')+' maketda yonib turibdi';el.appendChild(c);
 window.WDLit(w,t.region,true)};
D.margin=function(el){var p=h(pg('<div class="dm-tx">'+TXT+' '+TXT+'</div>')).firstChild;el.appendChild(p);var x=p.firstChild;x.style.padding='4px';
 row(el,[range(0,40,4,function(v){x.style.padding=v+'px'},'Hoshiya')]);
 var o=document.createElement('p');o.className='dm-cap';o.textContent='Suring: matn varaq chetidan uzoqlashadi.';el.appendChild(o)};
D.paragraph=function(el){var p=h(pg('<div class="dm-tx"><span>Birinchi abzas.</span><i class="pm">¶</i><br><span>Ikkinchi abzas.</span><i class="pm">¶</i></div>')).firstChild;el.appendChild(p);
 var on=false,r=row(el,[btn('¶ belgisini ko\'rsat',function(){on=!on;p.classList.toggle('pmk',on)}),btn('Enter bosish',function(){var t=p.firstChild;t.insertAdjacentHTML('beforeend','<br><span>Yangi abzas.</span><i class="pm">¶</i>')})])};
D.linespace=function(el){var p=h(pg('<div class="dm-tx">'+TXT+' '+TXT+'</div>')).firstChild;el.appendChild(p);var x=p.firstChild;x.style.lineHeight=1.2;
 row(el,[range(10,30,12,function(v){x.style.lineHeight=v/10},'Oraliq')])};
D.font=function(el){var p=h(pg('<div class="dm-tx"><span id="fs">Shrift namunasi</span></div>')).firstChild;el.appendChild(p);var s=p.querySelector('span'),z=16;
 row(el,[btn('A−',function(){z=Math.max(10,z-2);s.style.fontSize=z+'px'}),btn('A+',function(){z=Math.min(40,z+2);s.style.fontSize=z+'px'}),btn('Qalin',function(){s.style.fontWeight=s.style.fontWeight==='800'?'400':'800'}),btn('Kursiv',function(){s.style.fontStyle=s.style.fontStyle==='italic'?'normal':'italic'})])};
D.align=function(el){var p=h(pg('<div class="dm-tx">'+TXT+'</div>')).firstChild;el.appendChild(p);var x=p.firstChild;
 row(el,[['Chap','left'],['O\'rta','center'],['O\'ng','right'],['Ikki chet','justify']].map(function(a){return btn(a[0],function(){x.style.textAlign=a[1]})}))};
D.indent=function(el){var p=h(pg('<div class="dm-tx">'+TXT+'</div>')).firstChild;el.appendChild(p);var x=p.firstChild;
 row(el,[btn('Birinchi qator',function(){x.style.textIndent=x.style.textIndent?'':'28px'}),btn('Chap chekinish',function(){x.style.marginLeft=x.style.marginLeft?'':'30px'})])};
D.list=function(el){var items=[['Asosiy band',0],['Kichik band',1],['Yana asosiy band',0]];var p=h(pg('<ul class="dm-ls"></ul>')).firstChild;el.appendChild(p);var ul=p.firstChild,sel=1;
 function draw(){ul.innerHTML='';items.forEach(function(it,i){var li=document.createElement('li');li.textContent=it[0];li.style.marginLeft=(it[1]*22)+'px';if(i===sel)li.className='sel';li.onclick=function(){sel=i;draw()};ul.appendChild(li)})}
 draw();row(el,[btn('Tab → daraja ichkariga',function(){items[sel][1]=Math.min(2,items[sel][1]+1);draw()}),btn('Shift+Tab ← chiqish',function(){items[sel][1]=Math.max(0,items[sel][1]-1);draw()})]);
 var o=document.createElement('p');o.className='dm-cap';o.textContent='Bandni tanlang, so\'ng darajani o\'zgartiring.';el.appendChild(o)};
D.style=function(el){var p=h(pg('<div class="dm-tx"><span class="st">Hisobot sarlavhasi</span></div>')).firstChild;el.appendChild(p);var s=p.querySelector('.st');
 var S={'Normal':'font:400 14px Manrope','Sarlavha 1':'font:800 24px Manrope;color:#2b579a','Sarlavha 2':'font:700 18px Manrope;color:#2b579a','Iqtibos':'font:italic 400 15px Georgia;color:#667;border-left:3px solid #2b579a;padding-left:8px'};
 row(el,Object.keys(S).map(function(k){return btn(k,function(){s.removeAttribute('style');s.style.cssText=S[k]+';display:block'})}))};
D.header=function(el){var p=h(pg('<div class="dm-hd"></div><div class="dm-bd">Asosiy matn shu yerda...</div><div class="dm-ft"></div>','dm-tall')).firstChild;el.appendChild(p);var hd=p.querySelector('.dm-hd'),ft=p.querySelector('.dm-ft');hd.dataset.l='Kolontitul';ft.dataset.l='Pastki kolontitul';
 row(el,[btn('Matn yoz',function(){hd.textContent='Hisobot — 2026';ft.textContent='Sahifa 1'}),btn('Tozalash',function(){hd.textContent='';ft.textContent=''})])};
D.pagenum=function(el){var p=h('<div class="dm-pgs"><div class="dm-pg dm-mini"><i>1</i></div><div class="dm-pg dm-mini"><i>2</i></div><div class="dm-pg dm-mini"><i>3</i></div></div>').firstChild;el.appendChild(p);
 var show=true;row(el,[btn('Raqamni o\'chir/yoq',function(){show=!show;p.classList.toggle('no',!show)})]);var o=document.createElement('p');o.className='dm-cap';o.textContent='Raqamlar o\'zi 1, 2, 3 bo\'lib ketma-ket qo\'yiladi.';el.appendChild(o)};
D.breaks=function(el){var w=h('<div class="dm-pgs"><div class="dm-pg dm-mini"><span class="ln"></span><span class="ln"></span><span class="ln s"></span></div><div class="dm-pg dm-mini" id="b2"><span class="ln"></span><span class="ln s"></span></div></div>').firstChild;el.appendChild(w);var b2=w.children[1];
 row(el,[btn('Sahifa uzilishi',function(){b2.classList.remove('land');b2.insertAdjacentHTML('afterbegin','')}),btn('Bo\'lim uzilishi (2-bo\'lim alohida yo\'nalish)',function(){b2.classList.toggle('land')})]);
 var o=document.createElement('p');o.className='dm-cap';o.textContent='Bo\'lim uzilishi keyingi varaqni mustaqil qiladi: yo\'nalishi, kolontituli boshqa bo\'lishi mumkin.';el.appendChild(o)};
D.field=function(el){var p=h(pg('<div class="dm-tx"><span class="fd">15 dekabr 2026</span></div>')).firstChild;el.appendChild(p);var f=p.querySelector('.fd'),code=false;
 var d=new Date(),M=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
 function res(){return d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()}f.textContent=res();
 row(el,[btn('Kodni ko\'rsat (Alt+F9)',function(){code=!code;f.textContent=code?'{ DATE \\@ "d MMMM yyyy" }':res();f.classList.toggle('code',code)}),btn('Yangila (F9)',function(){f.textContent=code?f.textContent:res()})])};
D.toc=function(el){var heads=['Kirish','Asosiy qism'];var p=h(pg('<div class="dm-toc"></div><div class="dm-tx"><b>Kirish</b><br><b>Asosiy qism</b></div>')).firstChild;el.appendChild(p);var toc=p.querySelector('.dm-toc');
 function draw(show){toc.innerHTML=show?heads.map(function(x,i){return '<div><span>'+x+'</span><i></i><em>'+(i*2+1)+'</em></div>'}).join(''):'<small>Mundarija hali yo\'q</small>'}draw(false);var have=false;
 var tx=p.querySelector('.dm-tx');
 row(el,[btn('Mundarija qo\'y',function(){have=true;draw(true)}),btn('Sarlavha qo\'sh',function(){heads.push('Xulosa');tx.insertAdjacentHTML('beforeend','<br><b>Xulosa</b>');if(have)draw(true)})])};
D.table=function(el){var r=2,c=2;var p=h(pg('<table class="dm-tb"></table>')).firstChild;el.appendChild(p);var t=p.firstChild;
 function draw(){t.innerHTML='';for(var i=0;i<r;i++){var tr=t.insertRow();for(var j=0;j<c;j++){var td=tr.insertCell();td.textContent=String.fromCharCode(65+j)+(i+1)}}}draw();
 row(el,[btn('+ Qator',function(){r=Math.min(6,r+1);draw()}),btn('+ Ustun',function(){c=Math.min(5,c+1);draw()}),btn('Tozalash',function(){r=2;c=2;draw()})])};
D.wrap=function(el){var p=h(pg('<div class="dm-tx"><span class="im"></span>'+TXT+' '+TXT+'</div>')).firstChild;el.appendChild(p);var im=p.querySelector('.im');
 var M={'Matn ichida':'display:inline-block;float:none','Yon tomonda (Square)':'float:left;margin:0 8px 4px 0','Orqada':'position:absolute;opacity:.35;float:none'};
 p.style.position='relative';im.style.cssText=M['Yon tomonda (Square)'];
 row(el,Object.keys(M).map(function(k){return btn(k,function(){im.style.cssText=M[k]})}))};
D.footnote=function(el){var p=h(pg('<div class="dm-tx">Word 1983-yilda chiqqan<sup class="fn">1</sup>.</div><div class="dm-note" hidden>1 Microsoft tarixi, rasmiy sahifa.</div>','dm-tall')).firstChild;el.appendChild(p);var n=p.querySelector('.dm-note');
 row(el,[btn('Snoska qo\'y',function(){n.hidden=false}),btn('O\'chirish',function(){n.hidden=true})])};
D.track=function(el){var p=h(pg('<div class="dm-tx">Hisobot <del>kech</del><ins>o\'z vaqtida</ins> topshirildi.</div>')).firstChild;el.appendChild(p);var x=p.firstChild;
 row(el,[btn('Qabul qilish',function(){x.innerHTML='Hisobot o\'z vaqtida topshirildi.'}),btn('Rad etish',function(){x.innerHTML='Hisobot kech topshirildi.'}),btn('Qayta',function(){x.innerHTML='Hisobot <del>kech</del><ins>o\'z vaqtida</ins> topshirildi.'})])};
D.template=function(el){var w=h('<div class="dm-tpl"><div class="dm-pg dm-mini"><b>Shablon</b><span class="ln"></span><span class="ln s"></span></div><span class="ar">→</span><div class="dm-pg dm-mini" id="nd" style="opacity:.2"><b>Yangi hujjat</b><span class="ln"></span></div></div>').firstChild;el.appendChild(w);var nd=w.querySelector('#nd');
 row(el,[btn('Shablondan yangi hujjat',function(){nd.style.opacity=1})]);var o=document.createElement('p');o.className='dm-cap';o.textContent='Shablon o\'zgarmaydi; nusxa ochiladi.';el.appendChild(o)};
D.context=function(el){var p=h(pg('<div class="dm-tx dm-ctx">Shu matnni bosib turing yoki o\'ng tugma bilan bosing.<div class="dm-menu" hidden><b>Kesish</b><b>Nusxa</b><b>Qo\'yish</b><b>Shrift…</b></div></div>')).firstChild;el.appendChild(p);var m=p.querySelector('.dm-menu'),a=p.firstChild;
 a.oncontextmenu=function(e){e.preventDefault();m.hidden=false};var tm;a.addEventListener('pointerdown',function(){tm=setTimeout(function(){m.hidden=false},450)});a.addEventListener('pointerup',function(){clearTimeout(tm)});
 m.onclick=function(){m.hidden=true};row(el,[btn('Menyuni ko\'rsat',function(){m.hidden=false})])};
D.zoom=function(el){var p=h(pg('<div class="dm-tx dm-z">'+TXT+'</div>')).firstChild;el.appendChild(p);var x=p.firstChild;x.style.transformOrigin='0 0';
 row(el,[range(50,200,100,function(v){x.style.transform='scale('+v/100+')';x.style.width=(100/(v/100))+'%';p.dataset.z=v},'Masshtab')])};
D.clipboard=function(el){var p=h('<div class="dm-cb"><div class="dm-pg dm-mini a"><b>Matn</b></div><div class="dm-pg dm-mini bb"><b></b></div></div>').firstChild;el.appendChild(p);var b=p.querySelector('.bb b');
 row(el,[btn('Nusxa (Ctrl+C)',function(){window.__cb='Matn'}),btn('Qo\'yish (Ctrl+V)',function(){b.textContent=window.__cb||'(bufer bo\'sh)'})])};
D.dialog=function(el){var p=h('<div class="dm-dg"><div class="dm-grp"><span>Paragraph</span><em class="la on">↘</em></div><div class="dm-win" hidden><b>Paragraph</b><div class="dm-f"><span>Left</span><span>0 sm</span></div><div class="dm-f"><span>Spacing</span><span>1,5</span></div><button class="dmb">OK</button></div></div>').firstChild;el.appendChild(p);
 var w=p.querySelector('.dm-win'),l=p.querySelector('.la');l.onclick=function(){w.hidden=false};w.querySelector('button').onclick=function(){w.hidden=true};
 var o=document.createElement('p');o.className='dm-cap';o.textContent='Kichik strelkani bosing — dialog oynasi ochiladi.';el.appendChild(o)};
window.WDemo=function(name,el,d,t){el.innerHTML='';(D[name]||D.map)(el,d,t)};
})();
