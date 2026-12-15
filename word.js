(function(){
'use strict';
var KEY='word.v2',LV=[0,100,300,700,1500,3000,6000],LN=['Yangi boshlovchi','Qoralama','Muharrir','Maketchi','Mutaxassis','Ekspert','Ustoz'];
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||{done:{},xp:0,q:{},days:[],pk:{},fast:0,os:''};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function streak(){var d=S.days||[],n=0,t=new Date();for(;;){var k=t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate();if(d.indexOf(k)>-1){n++;t.setDate(t.getDate()-1)}else if(n===0&&t.toDateString()===new Date().toDateString()){t.setDate(t.getDate()-1)}else break}return n}
function lvl(){var l=0;LV.forEach(function(v,i){if(S.xp>=v)l=i});return l}
function pop(t){var p=document.createElement('div');p.className='pop';p.setAttribute('role','status');p.textContent=t;document.body.appendChild(p);setTimeout(function(){p.remove()},2300)}
function touch(){var t=today();if(S.days.indexOf(t)<0){S.days.push(t);S.days=S.days.slice(-60)}}
function addXp(n,msg){var before=lvl();S.xp+=n;touch();save();pill();var a=lvl();pop('+'+n+' XP'+(a>before?' · yangi daraja: '+LN[a]:(msg?' · '+msg:'')))}
function cnt(p){var n=0;for(var k in S.done)if(k.indexOf(p)===0)n++;return n}
/* XP belgisi */
var pl;function pill(){if(!pl){pl=document.createElement('a');pl.className='xpb';pl.href=(document.body.querySelector('.w.home')?'#me':'./');document.body.appendChild(pl)}
 pl.innerHTML=LN[lvl()]+' · <b>'+S.xp+' XP</b> · '+streak()+' kun'}
pill();
/* ---------- test ---------- */
function quiz(box,qs,id,onAns){
 qs.forEach(function(q,qi){var w=document.createElement('div');w.className='qz1';
  w.innerHTML='<h5>Mini-test '+(qs.length>1?(qi+1)+'/'+qs.length:'')+'</h5><p></p><div class="qo"></div><div class="qf" aria-live="polite"></div>';
  $('p',w).textContent=q[0];var o=$('.qo',w),f=$('.qf',w);
  q[1].forEach(function(t,i){var b=document.createElement('button');b.type='button';b.textContent=t;
   b.onclick=function(){if(w.dataset.a)return;
    if(i===q[2]){b.classList.add('good');f.textContent='To\'g\'ri';f.className='qf g';w.dataset.a=1;var k=id+'#'+qi;if(!S.q[k]){S.q[k]=1;addXp(5)}if(onAns)onAns(true,qi)}
    else{b.classList.add('bad');b.disabled=true;f.textContent='Yana urinib ko\'r';f.className='qf b'}};
   o.appendChild(b)});box.appendChild(w)})}
/* ---------- modul sahifasi ---------- */
var cards=$('#cards');
if(cards){
 var all=$$('.tc',cards);
 function ring(){var r=$('.ring'),n=+r.dataset.n,d=cnt(r.dataset.ring);r.style.setProperty('--p',(n?d/n*100:0)+'%');$('b',r).textContent=d}
 function mark(c){c.classList.toggle('fin',!!S.done[c.dataset.id])}
 all.forEach(function(c){mark(c);
  var st=$('.stp',c);
  if(st){var li=$$('li',st);if(li.length){st.classList.add('js');var cur=0;
   var nx=document.createElement('div');nx.className='nx';nx.innerHTML='<button type="button">Keyingi qadam</button><span></span>';st.appendChild(nx);
   var btn=$('button',nx),sp=$('span',nx);
   var draw=function(){li.forEach(function(x,i){x.classList.toggle('dn',i<cur);x.classList.toggle('cur',i===cur);x.classList.toggle('lk',i>cur)});if(cur<li.length)stepLit(c,li[cur]);sp.textContent=cur>=li.length?'Hammasi tayyor':(cur+1)+' / '+li.length;btn.textContent=cur>=li.length?'Qaytadan':(cur===li.length-1?'Tugatdim':'Keyingi qadam')};
   btn.onclick=function(){cur=cur>=li.length?0:cur+1;draw()};li.forEach(function(x,i){x.onclick=function(){cur=i+1>li.length?li.length:i+1;if(cur>li.length)cur=li.length;draw()}});draw()}}
  var qb=$('.qz',c);var why=$('.why',c);
  if(qb){var qs=JSON.parse(qb.dataset.q);quiz(qb,qs,c.dataset.id,function(ok){if(why&&why.dataset.sab){why.textContent='Sabab: '+why.dataset.sab}});qb.querySelectorAll('h5').forEach(function(h){h.textContent=why?'Xato topish':h.textContent})}
  else if(why){why.textContent='Sabab: '+why.dataset.sab}
  $('.dnb',c).onclick=function(){if(S.done[c.dataset.id]){delete S.done[c.dataset.id];save()}else{S.done[c.dataset.id]=1;addXp(10,'mavzu bajarildi')}mark(c);ring()};
  c.addEventListener('toggle',function(){if(c.open)S.last=[location.pathname.split('/').pop(),c.id,$('.tt b',c).textContent],save()})});
 ring();
 var h=location.hash.slice(1);if(h){var t=document.getElementById(h);if(t&&t.classList.contains('tc')){t.open=true;setTimeout(function(){t.scrollIntoView()},60)}}
 var fb=$('#fast');function fastSet(v){document.body.classList.toggle('fast',!!v);fb.setAttribute('aria-pressed',!!v);S.fast=v?1:0;save()}fb.onclick=function(){fastSet(!S.fast)};fastSet(S.fast);
 var ob=$('#osb');function osSet(v){document.body.classList.toggle('os-mac',v==='mac');document.body.classList.toggle('os-win',v==='win');ob.setAttribute('aria-pressed',v==='mac');ob.textContent=v==='mac'?'Mac':'Windows';S.os=v;save()}
 ob.onclick=function(){osSet(S.os==='mac'?'win':'mac')};osSet(S.os||(/Mac|iPhone|iPad/.test(navigator.platform)?'mac':'win'));
 var op=$('#opn'),allOpen=false;op.onclick=function(){allOpen=!allOpen;all.forEach(function(c){c.open=allOpen});op.textContent=allOpen?'Hammasini yopish':'Hammasini ochish'};
 var mf=$('#mf');mf.addEventListener('input',function(){var v=mf.value.trim().toLowerCase();all.forEach(function(c){c.hidden=!!v&&c.textContent.toLowerCase().indexOf(v)<0})})}
/* chek-list sanagich */
$$('.chl').forEach(function(l){var cc=$('.cc',l),bx=$$('input',l);if(!cc)return;var u=function(){cc.textContent=bx.filter(function(b){return b.checked}).length+' / '+bx.length};bx.forEach(function(b){b.addEventListener('change',u)});u()});
/* mini-loyiha belgilari */
$$('input[data-pk]').forEach(function(b){var k=b.dataset.pk;b.checked=!!S.pk[k];b.onchange=function(){if(b.checked){S.pk[k]=1;if(!S.q['pk'+k]){S.q['pk'+k]=1;addXp(3)}}else delete S.pk[k];save()}});
/* ---------- bosh sahifa ---------- */
var me=$('#me');
if(me){
 var tot=0;$$('.lv').forEach(function(l){tot+=+l.dataset.n});
 var upd=function(){var l=lvl(),nxt=LV[l+1]||LV[l]+1,pr=(S.xp-LV[l])/(nxt-LV[l]);
  $('#lvn').textContent=LN[l];$('#lvx').textContent=S.xp+' XP'+(LV[l+1]?' / '+LV[l+1]:'');$('#xpb').style.width=Math.min(100,pr*100)+'%';
  $('#stk').textContent=streak();var d=0;for(var k in S.done)d++;$('#dn').textContent=d;
  $$('.lv').forEach(function(l){var n=0,t=+l.dataset.n;$$('[data-part]',l).forEach(function(p){var c=cnt(p.dataset.part+'-');p.querySelector('b').textContent=c;n+=c});
   $('.lp',l).textContent=Math.round(t?n/t*100:0)+'%';$('.bar i',l).style.width=(t?n/t*100:0)+'%';
   $$('a[data-m]',l).forEach(function(a){var c=cnt(a.dataset.m+'.');a.querySelector('b').textContent=c;a.classList.toggle('full',c>=+a.dataset.n)})});
  var parts=0;$$('[data-part]').forEach(function(p){if(cnt(p.dataset.part+'-')>=+p.dataset.n)parts++});
  var st=streak(),B=[['Birinchi qadam',d>=1],['10 mavzu',d>=10],['50 mavzu',d>=50],['100 mavzu',d>=100],['3 kun ketma-ket',st>=3],['7 kun ketma-ket',st>=7],['Qism tugadi',parts>=1],['Test ustasi',Object.keys(S.q).length>=20]];
  $('#bg').innerHTML=B.map(function(b){return '<span class="'+(b[1]?'on':'')+'">'+b[0]+'</span>'}).join('')};
 upd();
 if(S.last){var g=$('#go');g.href=S.last[0]+'#'+S.last[1];g.textContent='Davom et: '+S.last[2]}
 var all2=null;function idx(){return all2?Promise.resolve(all2):fetch('qidiruv.json').then(function(r){return r.json()}).then(function(j){return all2=j})}
 $('#rnd').onclick=function(){idx().then(function(d){var x=d.filter(function(e){return e[4]&&e[3].indexOf('yorliq')<0});location.href=x[Math.floor(Math.random()*x.length)][3]})};
 /* kunlik savol */
 fetch('mashq.json').then(function(r){return r.json()}).then(function(m){var n=new Date(),i=(n.getFullYear()*372+n.getMonth()*31+n.getDate())%m.length,q=m[i],box=$('#dqq'),dq=$('#dq');dq.hidden=false;
  var id='kun'+today();quiz(box,[[q[0],q[1],q[2]]],id,function(){});var a=document.createElement('a');a.href=q[3];a.textContent='Mavzuni ochish: '+q[4];a.style.cssText='display:inline-block;margin-top:8px';box.appendChild(a)}).catch(function(){});
 /* hero lenta animatsiyasi */
 var tabs=$$('#hv .rt span');if(tabs.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches){var k=1;setInterval(function(){tabs.forEach(function(t){t.classList.remove('on')});k=(k+1)%tabs.length;if(!k)k=1;tabs[k].classList.add('on')},1700)}
 /* qidiruv */
 var q=$('#q'),qr=$('#qr'),norm=function(s){return s.toLowerCase().replace(/[ʻʼ’`‘]/g,"'")};
 q.addEventListener('input',function(){var v=norm(q.value.trim());if(v.length<2){qr.hidden=true;return}
  idx().then(function(d){var w=v.split(/\s+/),r=[];d.forEach(function(x){var t=norm(x[0]+' '+x[1]+' '+x[4]);if(w.every(function(k){return t.indexOf(k)>-1}))r.push([(norm(x[0]).indexOf(v)>-1?2:0)+(norm(x[0]).indexOf(w[0])>-1?1:0),x])});
   r.sort(function(a,b){return b[0]-a[0]});r=r.slice(0,40);qr.hidden=false;var e=function(s){return s.replace(/</g,'&lt;')};
   qr.innerHTML=r.length?r.map(function(z){var x=z[1];return '<a href="'+x[3]+'"><b>'+e(x[0])+'</b><small><i>'+x[2]+'</i>'+e(x[1])+(x[4]?' — '+e(x[4]):'')+'</small></a>'}).join(''):'<div style="padding:14px;color:var(--w-mut)">Hech narsa topilmadi</div>'})})}
/* yorliqlar filtri */
var yq=$('#yq');
if(yq){var rows=$$('#ytab tbody tr'),yc=$('#yc');
 yq.addEventListener('input',function(){var v=yq.value.trim().toLowerCase(),n=0;rows.forEach(function(r){var ok=!v||r.textContent.toLowerCase().indexOf(v)>-1;r.classList.toggle('hid',!ok);if(ok)n++});
  $$('#ytab .tp').forEach(function(a){a.classList.toggle('hid',!!v&&!a.querySelector('tbody tr:not(.hid)')&&!!a.querySelector('tbody tr'))});yc.textContent=v?n+' qator':''});
 $$('#ytab table').forEach(function(t){t.parentNode.classList.add('yor')})}
var tl=$$('.toc a');
if(tl.length&&'IntersectionObserver' in window){var m={};tl.forEach(function(a){m[a.getAttribute('href').slice(1)]=a});
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){tl.forEach(function(a){a.classList.remove('on')});var a=m[e.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-80px 0px -70% 0px'});
 $$('.tp').forEach(function(t){io.observe(t)})}
if(matchMedia('(max-width:860px)').matches)$$('.toc details').forEach(function(d){d.removeAttribute('open')});

/* ---------- maket yoritish + terminlar ---------- */
var litT;
function WDLit(wm,reg,keep){if(!wm)return;$$('.lit',wm).forEach(function(e){e.classList.remove('lit')});clearTimeout(litT);
 var rs=reg.split(' ');rs.forEach(function(r){$$('[data-r~="'+r+'"]',wm).forEach(function(e){e.classList.add('lit')})});
 if(!keep)litT=setTimeout(function(){$$('.lit',wm).forEach(function(e){e.classList.remove('lit')})},4000)}
window.WDLit=WDLit;
function stepLit(card,li){var wm=$('.wm',card);if(!wm)return;var p=$('.pth',li),t=$('.term',li),tabs=$$('[data-tab]',wm);
 $$('.lit',wm).forEach(function(e){e.classList.remove('lit')});
 if(p){var f=p.firstChild.textContent.trim();tabs.forEach(function(x){if(x.dataset.tab===f){x.classList.add('lit');x.click&&0}});
  if(p.textContent.indexOf('›')>-1){$$('[data-r="group"],[data-r="btn"]',wm).forEach(function(e){e.classList.add('lit')})}}
 else if(t){WDLit(wm,LUG&&LUG.byid[t.dataset.t]?LUG.byid[t.dataset.t].region:'ribbon',true)}}
var LUG=null,lugP=null;
function lug(){if(lugP)return lugP;lugP=fetch('lugat.json').then(function(r){return r.json()}).then(function(j){j.byid={};j.terms.forEach(function(t){j.byid[t.id]=t});LUG=j;return new Promise(function(ok){var s=document.createElement('script');s.src='lugat.js?v=3';s.onload=function(){ok(j)};document.head.appendChild(s)})});return lugP}
var pop=null;
function mkpop(){if(pop)return pop;pop=document.createElement('div');pop.className='tpop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Termin tushuntirishi');document.body.appendChild(pop);return pop}
function showTerm(id,card){lug().then(function(j){var t=j.byid[id];if(!t)return;var P=mkpop();P.hidden=false;P.innerHTML='';
 var hd=document.createElement('div');hd.className='tph';var h=document.createElement('b');h.textContent=t.nom;var x=document.createElement('button');x.type='button';x.className='tpx';x.textContent='✕';x.setAttribute('aria-label','Yopish');x.onclick=function(){P.hidden=true};hd.appendChild(h);hd.appendChild(x);P.appendChild(hd);
 var g=document.createElement('p');g.className='tpg';g.textContent=t.gap;P.appendChild(g);
 var demo=document.createElement('div');demo.className='tpd';P.appendChild(demo);window.WDemo(t.demo,demo,j,t);
 if(t.req&&t.req.length){var rq=document.createElement('div');rq.className='tpr';rq.appendChild(document.createTextNode('Avval: '));t.req.forEach(function(r){var b=document.createElement('button');b.type='button';b.className='term chip';b.textContent=j.byid[r].nom;b.onclick=function(){showTerm(r,card)};rq.appendChild(b)});P.appendChild(rq)}
 var k=document.createElement('button');k.type='button';k.className='dmb ok2';k.textContent=S.kn&&S.kn[id]?'Bilaman ✓':'Tushundim';k.onclick=function(){S.kn=S.kn||{};if(!S.kn[id]){S.kn[id]=1;addXp(2,'termin')}save();k.textContent='Bilaman ✓';$$('.term[data-t="'+id+'"]').forEach(function(e){e.classList.add('kn')})};P.appendChild(k);
 var wm=card&&$('.wm',card);if(wm)window.WDLit(wm,t.region)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.term');if(!b)return;e.preventDefault();showTerm(b.dataset.t,b.closest('.tc'))});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop)pop.hidden=true});
if(S.kn)Object.keys(S.kn).forEach(function(id){$$('.term[data-t="'+id+'"]').forEach(function(e){e.classList.add('kn')})});
/* lug'at sahifasi */
$$('.lt').forEach(function(d){d.addEventListener('toggle',function(){if(!d.open||d.dataset.m)return;d.dataset.m=1;lug().then(function(j){var t=j.byid[d.dataset.t];window.WDemo(t.demo,$('.ltb',d),j,t);
 if(t.oldin){var o=document.createElement('p');o.className='dm-ba';o.innerHTML='<b>Oldin:</b> '+t.oldin.replace(/</g,'&lt;')+' &nbsp; <b>Keyin:</b> '+t.keyin.replace(/</g,'&lt;');$('.ltb',d).appendChild(o)}})})});
if($('.lt')&&location.hash){var lt=$('.lt[data-t="'+location.hash.slice(1)+'"]');if(lt){lt.open=true;lt.scrollIntoView()}}
})();
