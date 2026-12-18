(function(){
var KEY='ders-takip-v1',KEEP=60;
var S={sites:[],active:null},view='gun',cur=iso(new Date());
var q='',selC='Genel',editId=null,NC=['Genel','İlerleme','Eksik','Zor Konu','Kaynak','Yapılacak'];
var CC={'Genel':['#f3f4f6','#111'],'İlerleme':['#e5e7eb','#111'],'Eksik':['#d1d5db','#111'],'Zor Konu':['#000','#fff'],'Kaynak':['#9ca3af','#000'],'Yapılacak':['#fff','#000']};
function match(d){var t=q.toLocaleLowerCase('tr');return (d.notes||[]).some(function(n){return (n.x+' '+n.c).toLocaleLowerCase('tr').indexOf(t)>-1})||(d.exp||[]).some(function(e){return e.d.toLocaleLowerCase('tr').indexOf(t)>-1})}
function iso(d){var m=d.getMonth()+1,g=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(g<10?'0':'')+g}
function parse(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(s,n){var d=parse(s);d.setDate(d.getDate()+n);return iso(d)}
function todayS(){return iso(new Date())}
function minS(){return addDays(todayS(),-(KEEP-1))}
function fmt(s){return parse(s).toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function tl(n){return (n||0).toLocaleString('tr-TR')+' soru'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function load(){try{var r=localStorage.getItem(KEY);if(r)S=JSON.parse(r)}catch(e){}
 if(!S.sites||!S.sites.length){S={sites:[{id:uid(),name:'Ders 1',days:{}}],active:null}}
 if(!S.active||!site())S.active=S.sites[0].id;S.sites.forEach(function(s){Object.keys(s.days).forEach(function(k){var d=s.days[k];if(!d.notes){d.notes=(d.note?[{id:uid(),t:'',c:'Genel',x:d.note}]:[]);delete d.note}})});prune()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function prune(){var m=minS();S.sites.forEach(function(s){Object.keys(s.days).forEach(function(k){if(k<m)delete s.days[k]})});save()}
function site(){return S.sites.filter(function(s){return s.id===S.active})[0]}
function day(){var s=site();if(!s.days[cur])s.days[cur]={notes:[],exp:[]};return s.days[cur]}
function dayTotal(d){return (d.exp||[]).reduce(function(a,e){return a+e.a},0)}

function renderTabs(){
 var h=S.sites.map(function(s){return '<button class="tab'+(s.id===S.active?' on':'')+'" data-s="'+s.id+'">'+esc(s.name)+'</button>'}).join('');
 h+='<button class="tab add" id="newsite">+ Ders</button>';
 var t=document.getElementById('tabs');t.innerHTML=h;
 t.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){S.active=b.dataset.s;save();render()}});
 document.getElementById('newsite').onclick=function(){askName('Yeni ders','',function(n){var s={id:uid(),name:n,days:{}};S.sites.push(s);S.active=s.id;save();render()})};
}
function render(){renderTabs();var a=document.getElementById('app');
 var seg='<div class="seg"><button data-v="gun" class="'+(view==='gun'?'on':'')+'">Günlük</button><button data-v="ozet" class="'+(view==='ozet'?'on':'')+'">60 Gün Özeti</button></div>';
 a.innerHTML='<div class="sec">'+seg+'<div id="body"></div></div>';
 a.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){view=b.dataset.v;render()}});
 view==='gun'?renderDay():renderSummary();
}
function renderDay(){
 var s=site(),d=s.days[cur]||{notes:[],exp:[]},b=document.getElementById('body');
 var isMin=cur<=minS(),isMax=cur>=todayS();
 var h='<div class="row"><button class="ib" id="prev"'+(isMin?' disabled':'')+'>‹</button><input type="date" id="dt" value="'+cur+'" min="'+minS()+'" max="'+todayS()+'"><button class="ib" id="next"'+(isMax?' disabled':'')+'>›</button></div>';
 h+='<div class="mu" style="margin:8px 0 12px">'+fmt(cur)+'</div>';
 h+='<div class="card"><div class="mu">Günlük toplam soru</div><div class="big">'+tl(dayTotal(d))+'</div></div>';
 h+='<h3>Çözülen Sorular</h3>';
 h+=d.exp.length?d.exp.map(function(e){return '<div class="exp"><span>'+esc(e.d)+'</span><span><b>'+tl(e.a)+'</b><button class="x" data-x="'+e.id+'" aria-label="Sil">✕</button></span></div>'}).join(''):'<div class="empty">Bu gün için soru kaydı yok</div>';
 h+='<div style="display:grid;grid-template-columns:1fr 110px;gap:8px;margin-top:12px"><input id="ed" placeholder="Konu (ör. türev)"><input id="ea" type="number" inputmode="numeric" step="1" min="1" placeholder="Soru"></div>';
 h+='<button class="pri" id="eadd" style="width:100%;margin-top:8px">Soru Ekle</button>';
 var en=editId?d.notes.filter(function(n){return n.id===editId})[0]:null;
 h+='<h3>Ders Notları'+(d.notes.length?' ('+d.notes.length+')':'')+'</h3><div class="chips">'+NC.map(function(c){return '<button class="chip'+(c===selC?' on':'')+'" data-c="'+c+'">'+c+'</button>'}).join('')+'</div>';
 h+='<textarea id="nt" style="min-height:90px" placeholder="Bugün neler çalışıldı? Eksik konular, tekrar edilecekler...">'+(en?esc(en.x):'')+'</textarea>';
 h+='<button class="pri" id="nadd" style="width:100%;margin-top:8px">'+(en?'Notu Güncelle':'Not Ekle')+'</button><div class="mu" id="sv" style="margin-top:6px"></div>';
 h+=d.notes.map(function(n){var c=CC[n.c]||CC['Genel'],td=n.c==='Yapılacak';return '<div class="note"><div class="nh"><span class="badge" style="background:'+c[0]+';color:'+c[1]+'">'+esc(n.c)+'</span><span class="mu">'+esc(n.t||'')+'</span><span class="sp"></span><button class="lk" data-en="'+n.id+'">Düzenle</button><button class="x" data-dn="'+n.id+'" aria-label="Sil">✕</button></div><label class="nx'+(n.done?' dn':'')+'" style="display:block">'+(td?'<input type="checkbox" data-ck="'+n.id+'" style="width:auto;margin-right:8px;vertical-align:middle"'+(n.done?' checked':'')+'>':'')+esc(n.x)+'</label></div>'}).join('');
 b.innerHTML=h;
 function go(n){cur=n;renderDay()}
 document.getElementById('prev').onclick=function(){go(addDays(cur,-1))};
 document.getElementById('next').onclick=function(){go(addDays(cur,1))};
 document.getElementById('dt').onchange=function(e){var v=e.target.value;if(v&&v>=minS()&&v<=todayS())go(v);else renderDay()};
 document.getElementById('eadd').onclick=function(){
  var t=document.getElementById('ed').value.trim(),a=parseInt(document.getElementById('ea').value,10);
  if(!t||isNaN(a)||a<=0){document.getElementById('sv').textContent='Konu ve soru sayısı girin';return}
  day().exp.push({id:uid(),d:t,a:a});save();renderDay()};
 b.querySelectorAll('[data-x]').forEach(function(x){x.onclick=function(){var dd=day();dd.exp=dd.exp.filter(function(e){return e.id!==x.dataset.x});save();renderDay()}});
 b.querySelectorAll('[data-c]').forEach(function(c){c.onclick=function(){selC=c.dataset.c;b.querySelectorAll('[data-c]').forEach(function(x){x.classList.toggle('on',x===c)})}});
 if(en)selC=en.c;
 document.getElementById('nadd').onclick=function(){var v=document.getElementById('nt').value.trim();if(!v){document.getElementById('sv').textContent='Önce notu yazın';return}var dd=day();if(editId){dd.notes.forEach(function(n){if(n.id===editId){n.x=v;n.c=selC}});editId=null}else{dd.notes.push({id:uid(),t:new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),c:selC,x:v})}save();renderDay()};
 b.querySelectorAll('[data-dn]').forEach(function(x){x.onclick=function(){var dd=day();dd.notes=dd.notes.filter(function(n){return n.id!==x.dataset.dn});if(editId===x.dataset.dn)editId=null;save();renderDay()}});
 b.querySelectorAll('[data-en]').forEach(function(x){x.onclick=function(){editId=x.dataset.en;renderDay();document.getElementById('nt').focus()}});
 b.querySelectorAll('[data-ck]').forEach(function(x){x.onchange=function(){day().notes.forEach(function(n){if(n.id===x.dataset.ck)n.done=x.checked});save();renderDay()}});
}
function renderSummary(){
 var s=site(),keys=Object.keys(s.days).filter(function(k){var d=s.days[k];return (d.notes&&d.notes.length)||(d.exp&&d.exp.length)}).sort().reverse().filter(function(k){return !q||match(s.days[k])});
 var tot=0;keys.forEach(function(k){tot+=dayTotal(s.days[k])});
 var h='<div class="card"><div class="mu">'+(q?'Aramadaki toplam soru':'Son 60 gün toplam soru')+'</div><div class="big">'+tl(tot)+'</div><div class="mu">'+keys.length+' gün kayıt var</div></div>';
 h+='<input id="q" type="search" placeholder="Notlarda ve konularda ara…" value="'+esc(q)+'"><div class="mu" style="margin:6px 0">60 günden eski kayıtlar otomatik silinir.</div>';
 h+=keys.length?keys.map(function(k){var d=s.days[k];return '<div class="day" data-d="'+k+'" style="cursor:pointer"><div><b>'+parse(k).toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'})+'</b><div class="mu t">'+esc((d.notes||[]).map(function(n){return n.x}).join(' · ')||'—')+'</div></div><b>'+tl(dayTotal(d))+'</b></div>'}).join(''):'<div class="empty">Henüz kayıt yok</div>';
 var b=document.getElementById('body');b.innerHTML=h;
 var qi=document.getElementById('q');qi.oninput=function(e){q=e.target.value;renderSummary();var n=document.getElementById('q');n.focus();n.setSelectionRange(q.length,q.length)};
 b.querySelectorAll('[data-d]').forEach(function(r){r.onclick=function(){cur=r.dataset.d;view='gun';render()}});
}

var modal=document.getElementById('modal'),box=document.getElementById('box');
function close(){modal.classList.remove('show')}
modal.onclick=function(e){if(e.target===modal)close()};
function askName(title,val,cb){
 box.innerHTML='<h3 style="margin-top:0">'+title+'</h3><input id="mn" value="'+esc(val)+'" placeholder="Ders adı"><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="sec2" id="mc">Vazgeç</button><button class="pri" id="mo">Kaydet</button></div>';
 modal.classList.add('show');var i=document.getElementById('mn');i.focus();
 document.getElementById('mc').onclick=close;
 document.getElementById('mo').onclick=function(){var v=i.value.trim();if(v){close();cb(v)}};
}
document.getElementById('menu').onclick=function(){
 box.innerHTML='<h3 style="margin-top:0">'+esc(site().name)+'</h3><div style="display:grid;gap:8px"><button class="sec2" id="rn">Adını değiştir</button><button class="sec2" id="dl" style="color:#000">Bu dersi sil</button><button class="sec2" id="cl">Kapat</button></div>';
 modal.classList.add('show');
 document.getElementById('cl').onclick=close;
 document.getElementById('rn').onclick=function(){close();askName('Adı değiştir',site().name,function(n){site().name=n;save();render()})};
 document.getElementById('dl').onclick=function(){
  if(S.sites.length<2){box.innerHTML='<p>En az bir ders kalmalı.</p><button class="sec2" id="ok">Tamam</button>';document.getElementById('ok').onclick=close;return}
  box.innerHTML='<p><b>'+esc(site().name)+'</b> ve tüm kayıtları silinecek. Emin misiniz?</p><div class="row" style="justify-content:flex-end"><button class="sec2" id="no">Vazgeç</button><button class="pri" id="yes" style="background:#000">Sil</button></div>';
  document.getElementById('no').onclick=close;
  document.getElementById('yes').onclick=function(){var id=S.active;S.sites=S.sites.filter(function(s){return s.id!==id});S.active=S.sites[0].id;save();close();render()}};
};
var PIN='3789',buf='',hid=0,lk=document.getElementById('lock'),dots=document.getElementById('dots'),lm=document.getElementById('lm');
 function drawDots(){dots.innerHTML=[0,1,2,3].map(function(i){return '<span class="dot'+(i<buf.length?' f':'')+'"></span>'}).join('')}
 function press(k){if(lk.classList.contains('hide'))return;lm.textContent='';
  if(k==='b'){buf=buf.slice(0,-1)}else if(buf.length<4){buf+=k}
  drawDots();
  if(buf.length===4){if(buf===PIN){buf='';lk.classList.add('hide');drawDots()}else{lm.textContent='Şifre yanlış';dots.classList.remove('shake');void dots.offsetWidth;dots.classList.add('shake');setTimeout(function(){buf='';drawDots()},350)}}}
 var pd=document.getElementById('pad');
 ['1','2','3','4','5','6','7','8','9','','0','b'].forEach(function(k){var e=document.createElement('button');e.className='k'+(k===''?' e':'');e.textContent=k==='b'?'⌫':k;if(k!=='')e.onclick=function(){press(k)};pd.appendChild(e)});
 document.addEventListener('keydown',function(e){if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('b')});
 document.addEventListener('visibilitychange',function(){if(document.hidden){hid=Date.now()}else if(hid&&Date.now()-hid>30000){buf='';drawDots();lm.textContent='';lk.classList.remove('hide')}});
 drawDots();
load();render();
})();

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
