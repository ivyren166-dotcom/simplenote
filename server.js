// 用法: npm install && npm start
// 必须设置环境变量 GATE_CODE（门禁码），见说明
const http = require('http');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const GATE_CODE = process.env.GATE_CODE || '';
if (!GATE_CODE) console.log('WARNING: GATE_CODE is not set');
const SECRET = crypto.createHash('sha256').update('k:' + GATE_CODE).digest();

// ---------- 公开页面：只有假的文献检索，没有任何聊天代码 ----------
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Scholarly</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#222;font:14px/1.5 Arial,Helvetica,sans-serif}
header{background:#f6f6f6;border-bottom:1px solid #ddd;padding:10px 16px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.logo{font-size:20px;color:#3b5b92;cursor:pointer;letter-spacing:.5px;margin-right:6px}
header a,.r a,.wrap a{color:#1a0dab;text-decoration:none}
header a{color:#444}
header a:hover,.wrap a:hover{text-decoration:underline}
.sign{margin-left:auto;font-size:13px;color:#666}
.wrap{max-width:900px;margin:0 auto;padding:18px 16px 30px;display:none}
.cols{display:flex;gap:26px}
.side{width:170px;flex:none;font-size:13px;line-height:1.9}
.main{flex:1;min-width:0}
.sh{font-weight:bold;margin:14px 0 2px;color:#666;font-size:11px;text-transform:uppercase}
#sf{display:flex;gap:6px;margin-bottom:6px}
#sf input{flex:1}
input,select{border:1px solid #ccc;border-radius:3px;padding:8px 10px;font:inherit;outline:none;background:#fff;color:#222}
input[type=checkbox]{padding:0}
.pw{-webkit-text-security:disc;text-security:disc}
button{background:#4d78cc;color:#fff;border:0;border-radius:3px;padding:8px 14px;font:inherit;cursor:pointer}
.meta{color:#777;font-size:12px;margin:10px 0 14px}
.r{margin-bottom:20px}
.r h3{margin:0;font-size:17px;font-weight:normal}
.g{color:#0d6a2b;font-size:13px}
.g a{color:#0d6a2b}
.s{color:#444}
.l{font-size:13px;margin-top:2px}
.l a{margin-right:10px}
#pg{margin:10px 0;font-size:15px}#pg a,#pg b{margin-right:10px}
footer{color:#888;font-size:12px;text-align:center;padding:20px}
h1{font-size:22px;margin:10px 0 4px;font-weight:600}
h4{margin:18px 0 6px;font-size:15px}
.by{color:#555;margin-bottom:8px}
.note{background:#fff8e1;border:1px solid #ecd48a;padding:12px;border-radius:3px;margin-top:16px}
.kw{color:#555}
ol.ref{padding-left:20px;color:#444;font-size:13px}
#disc{margin-top:26px;border-top:1px solid #ddd;padding-top:14px}
#gate{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#gate input{flex:1;min-width:160px}
#gate select{flex:none}
#gmsg{width:100%;font-size:12px;color:#b3261e}
table{border-collapse:collapse;width:100%;font-size:13px}
td,th{border-bottom:1px solid #e5e5e5;padding:6px 8px;text-align:left}
.bar{background:#7aa0e0;height:10px;display:inline-block;vertical-align:middle}
#md{display:none;position:fixed;inset:0;background:rgba(0,0,0,.35);align-items:center;justify-content:center;z-index:9}
#mdb{background:#fff;padding:18px;border-radius:4px;max-width:520px;width:92%;font-size:13px;line-height:1.7;max-height:85vh;overflow:auto}
#mdb div{margin-bottom:8px}
@media(max-width:640px){.cols{flex-direction:column;gap:0}.side{width:100%}}
</style></head><body>
<header><span class="logo" id="logo">Scholarly</span>
<a href="#" data-a="nav:home">Articles</a><a href="#" data-a="nav:lib">My library</a><a href="#" data-a="nav:alr">Alerts</a><a href="#" data-a="nav:met">Metrics</a>
<span class="sign">Sign in</span></header>

<div id="home" class="wrap">
  <form id="sf"><input id="q" type="text" placeholder="Search articles, authors, journals" autocomplete="off"><button>Search</button></form>
  <div class="cols"><div class="side" id="side"></div>
  <div class="main"><div class="meta" id="count"></div><div id="list"></div><div id="pg"></div><div id="rel"></div></div></div>
</div>

<div id="art" class="wrap">
  <a href="#" id="back" data-a="nav:home">&larr; Back to search results</a>
  <h1 id="at"></h1>
  <div class="by" id="aa"></div><div id="ac"></div>
  <h4>Abstract</h4><div id="ab"></div>
  <h4>Keywords</h4><div class="kw" id="kw"></div>
  <h4>References</h4><ol class="ref" id="rf"></ol>
  <div id="nt" class="note">Full text is not available. Sign in through your institution to access this article.</div>
  <div id="disc" style="display:none">
    <h4 style="margin-top:0">Reviewer access</h4>
    <div id="gate">
      <select id="rsel"><option value="A">Reviewer 1</option><option value="B">Reviewer 2</option></select>
      <input id="key" type="text" class="pw" placeholder="Reviewer access key" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-bwignore="true">
      <button id="unlock">Unlock</button>
      <div id="gmsg"></div>
    </div>
  </div>
  <h4>Related articles</h4><div id="rl"></div>
</div>

<div id="aw" class="wrap"></div>
<div id="vw" class="wrap"></div>
<div id="lw" class="wrap"></div>
<div id="rw" class="wrap"></div>
<div id="mw" class="wrap"></div>
<footer>Privacy &nbsp; Terms &nbsp; Help &nbsp; About &nbsp; Scholarly 2026</footer>
<div id="md"><div id="mdb"></div></div>

<script>
var $=function(id){return document.getElementById(id)};
var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function pick(a){return a[Math.floor(rnd()*a.length)]}
var TQ=['Contrastive Learning','Graph Neural Networks','Diffusion Models','Federated Learning','Low-Rank Adaptation','Retrieval-Augmented Generation','Sparse Attention','Reward Modeling','Neural Architecture Search','Knowledge Distillation','Self-Supervised Pretraining','Bayesian Optimization'];
var AP=['Medical Image Segmentation','Cross-Lingual Retrieval','Time-Series Forecasting','Code Generation','Network Anomaly Detection','Autonomous Driving Perception','Speech Recognition in Noise','Recommendation Systems','Protein Structure Prediction','Edge Devices','Tabular Data','Open-Domain Question Answering'];
var TP=['X for Y','Scaling X for Y','Efficient X: Benchmarks on Y','Towards Robust X in Y','A Survey of X Methods for Y','Rethinking X for Y','X under Distribution Shift: Evidence from Y'];
var AU=['L Hartmann','N Okafor','E Lindqvist','K Brandt','R Silva','T Adeyemi','C Moreau','H Tanaka','D Okonkwo','M Reyes','S Laurent','J Weiss','A Kowalski','S Mehta','R Doyle','P Varga','A Nilsson','Y Chen','L Ortega','B Haddad','F Rossi','I Petrov','G Mwangi','Z Huang'];
var VE=['Transactions on Applied Machine Learning','Journal of Intelligent Data Systems','Symposium on Neural Information Engineering','Computational Linguistics and Retrieval Letters','Annals of Pattern Analysis','Conference on Scalable Learning Systems','Journal of Vision and Robotics Research','Environmental Data Science Letters'];
var S2=['Experiments on 12 benchmark datasets show consistent improvements over strong baselines.','We release code and pretrained models to support reproducibility.','The proposed method reduces computational cost by up to 40% with comparable accuracy.','An ablation study isolates the contribution of each component.','Results suggest limits of current approaches under limited annotation.'];
var AF=['Department of Computer Science, Northgate University','Institute for Machine Intelligence, Lakeshore Institute of Technology','School of Informatics, University of Westmark','Centre for Data Science, Eastfield University','Faculty of Engineering, Alder College'];
var AD=['northgate.edu','lakeshore.edu','westmark.ac.uk','eastfield.edu','alder.ac.uk'];
var PS=[],seen={},lib={},alerts=['"retrieval-augmented generation"','"graph neural networks" - new articles','Author: L Hartmann - new citations'];
while(PS.length<39){
  var te=pick(TQ),ap=pick(AP),t=pick(TP).replace('X',te).replace('Y',ap);
  if(seen[t])continue;seen[t]=1;
  var n=2+Math.floor(rnd()*3),au=[];
  while(au.length<n){var a=pick(AU);if(au.indexOf(a)<0)au.push(a)}
  var y=2026-Math.floor(rnd()*7);
  PS.push({t:t,a:au,v:pick(VE.slice(0,7)),y:y,c:Math.floor(Math.pow(rnd(),2)*900)+(2026-y)*18+3,s:'We study '+te.toLowerCase()+' for '+ap.toLowerCase()+'. '+pick(S2),k:[te.toLowerCase(),ap.toLowerCase()]});
}
PS.splice(5,0,{t:'Bayesian Calibration of Sparse Sensor Networks for Urban Air Quality Estimation',a:['P Varga','A Nilsson','Y Chen'],v:VE[7],y:2025,c:46,s:'A hierarchical Bayesian model pools information across low-cost sensors and reference stations to correct drift.',k:['air quality','bayesian calibration','sensor networks'],rv:1});
PS.forEach(function(p,i){p.id=i});
var S={q:'',since:0,sort:'rel',page:1};
var VIEWS=['home','art','aw','vw','lw','rw','mw'];
function show(id){VIEWS.forEach(function(v){$(v).style.display=(v===id)?'block':'none'});$('md').style.display='none';window.scrollTo(0,0)}
function lk(a,t){return '<a href="#" data-a="'+a+'">'+t+'</a>'}
function authLinks(p){return p.a.map(function(x){return lk('au:'+x,x)}).join(', ')}
function item(p){
  return '<div class="r"><h3>'+lk('p:'+p.id,p.t)+'</h3><div class="g">'+authLinks(p)+' - '+lk('ve:'+p.v,p.v)+', '+p.y+'</div><div class="s">'+p.s+'</div><div class="l">'+lk('p:'+p.id,'Cited by '+p.c)+lk('rs:'+p.k[0],'Related articles')+lk('p:'+p.id,'All '+(2+p.id%5)+' versions')+lk('ci:'+p.id,'Cite')+lk('sv:'+p.id,lib[p.id]?'Saved':'Save')+'</div></div>';
}
function hidx(cs){cs=cs.slice().sort(function(a,b){return b-a});var h=0;while(h<cs.length&&cs[h]>=h+1)h++;return h}
function matches(){
  var ws=S.q.toLowerCase().split(' ').filter(Boolean);
  var r=PS.filter(function(p){
    if(p.y<S.since)return false;
    var h=(p.t+' '+p.a.join(' ')+' '+p.v+' '+p.s).toLowerCase();
    return ws.every(function(w){return h.indexOf(w)>=0});
  });
  if(S.sort==='date')r=r.slice().sort(function(a,b){return b.y-a.y||b.c-a.c});
  return r;
}
function home(){
  var r=matches(),pages=Math.max(1,Math.ceil(r.length/10));
  if(S.page>pages)S.page=1;
  function o(a,t,on){return '<div>'+(on?'<b>'+t+'</b>':lk(a,t))+'</div>'}
  $('side').innerHTML='<div class="sh">Articles</div>'+o('since:0','Any time',S.since===0)+o('since:2026','Since 2026',S.since===2026)+o('since:2025','Since 2025',S.since===2025)+o('since:2022','Since 2022',S.since===2022)+'<div class="sh">Sort</div>'+o('sort:rel','Sort by relevance',S.sort==='rel')+o('sort:date','Sort by date',S.sort==='date')+'<div class="sh">Options</div><div><label><input type="checkbox" checked> include citations</label></div><div><label><input type="checkbox"> include patents</label></div>';
  $('count').textContent=r.length?('About '+(r.length*37).toLocaleString()+' results ('+(0.03+r.length%7/100).toFixed(2)+' sec)'):'Your search did not match any articles.';
  $('list').innerHTML=r.slice((S.page-1)*10,S.page*10).map(item).join('');
  var pg='';for(var i=1;i<=pages;i++)pg+=(i===S.page?'<b>'+i+'</b>':lk('pg:'+i,i));
  if(S.page<pages)pg+=lk('pg:'+(S.page+1),'Next');
  $('pg').innerHTML=pages>1?pg:'';
  $('rel').innerHTML='<div class="sh">Related searches</div>'+TQ.slice(0,6).map(function(x){return '<div>'+lk('rs:'+x.toLowerCase(),x.toLowerCase())+'</div>'}).join('');
  document.title='Scholarly';show('home');
}
function paper(id){
  var p=PS[id];
  $('at').textContent=p.t;
  $('aa').innerHTML=authLinks(p)+' - '+lk('ve:'+p.v,p.v)+', '+p.y;
  $('ac').innerHTML='Cited by '+p.c+' &nbsp; '+lk('ci:'+id,'Cite')+' &nbsp; '+lk('sv:'+id,lib[id]?'Saved':'Save');
  $('ab').textContent=p.s+' '+S2[(id*3)%S2.length]+' '+S2[(id*5+1)%S2.length];
  $('kw').textContent=p.k.join('; ');
  $('rf').innerHTML=[1,2,3,4].map(function(k){var q=PS[(id+k*7)%PS.length];return '<li>'+q.a.join(', ')+' ('+q.y+'). '+q.t+'. '+q.v+'.</li>'}).join('');
  $('rl').innerHTML=[1,2,3].map(function(k){return item(PS[(id+k*5)%PS.length])}).join('');
  $('nt').style.display=p.rv?'none':'block';
  $('disc').style.display=p.rv?'block':'none';
  document.title=p.t;show('art');
}
function author(n){
  var ps=PS.filter(function(p){return p.a.indexOf(n)>=0}).sort(function(a,b){return b.c-a.c});
  var cs=ps.map(function(p){return p.c}),tot=cs.reduce(function(a,b){return a+b},0);
  var rec=ps.filter(function(p){return p.y>=2022}).reduce(function(a,p){return a+p.c},0);
  var hs=0;for(var i=0;i<n.length;i++)hs=(hs*31+n.charCodeAt(i))%9973;
  var yrs=[2020,2021,2022,2023,2024,2025,2026],by=yrs.map(function(y){return ps.filter(function(p){return p.y===y}).reduce(function(a,p){return a+p.c},0)});
  var mx=Math.max.apply(null,by.concat([1])),co={};
  ps.forEach(function(p){p.a.forEach(function(x){if(x!==n)co[x]=1})});
  $('aw').innerHTML='<a href="#" data-a="nav:home">&larr; Back to search results</a><h1>'+n+'</h1><div class="by">'+AF[hs%5]+'<br>Verified email at '+AD[hs%5]+'</div>'
  +'<table style="max-width:360px"><tr><th></th><th>All</th><th>Since 2022</th></tr><tr><td>Citations</td><td>'+tot+'</td><td>'+rec+'</td></tr><tr><td>h-index</td><td>'+hidx(cs)+'</td><td>'+hidx(ps.filter(function(p){return p.y>=2022}).map(function(p){return p.c}))+'</td></tr><tr><td>i10-index</td><td>'+cs.filter(function(c){return c>=10}).length+'</td><td>-</td></tr></table>'
  +'<h4>Cited by year</h4>'+yrs.map(function(y,i){return '<div>'+y+' <span class="bar" style="width:'+Math.round(by[i]/mx*200)+'px"></span> '+by[i]+'</div>'}).join('')
  +'<h4>Articles</h4>'+ps.map(item).join('')+'<h4>Co-authors</h4><div>'+Object.keys(co).map(function(x){return lk('au:'+x,x)}).join(', ')+'</div>';
  document.title=n+' - Scholarly';show('aw');
}
function venue(v){
  var ps=PS.filter(function(p){return p.v===v}).sort(function(a,b){return b.c-a.c});
  var h=hidx(ps.map(function(p){return p.c}));
  $('vw').innerHTML='<a href="#" data-a="nav:home">&larr; Back to search results</a><h1>'+v+'</h1><div class="by">h5-index: '+(h+14)+' &nbsp; Publisher: Meridian Academic Press &nbsp; ISSN 2468-'+(1000+v.length*37)+'</div><h4>Top articles</h4>'+ps.map(item).join('');
  document.title=v;show('vw');
}
function libv(){
  var ids=Object.keys(lib).filter(function(k){return lib[k]});
  $('lw').innerHTML='<h1>My library</h1><div class="by">Saved articles are listed here.</div>'+(ids.length?ids.map(function(k){return item(PS[+k])}).join(''):'<div class="note">Your library is empty. Use Save under a search result to add articles.</div>');
  document.title='My library - Scholarly';show('lw');
}
function alv(){
  $('rw').innerHTML='<h1>Alerts</h1><div class="by">Get email updates when new articles match your searches.</div><table>'+alerts.map(function(x){return '<tr><td>'+x+'</td><td>Active</td></tr>'}).join('')+'</table><h4>Create alert</h4><div style="display:flex;gap:6px"><input id="an" placeholder="Search terms" style="flex:1"><button id="ab2">Create alert</button></div>';
  $('ab2').onclick=function(){var v=$('an').value.trim();if(v){alerts.push(v);alv()}};
  document.title='Alerts - Scholarly';show('rw');
}
function metv(){
  var rows=VE.map(function(v){var cs=PS.filter(function(p){return p.v===v}).map(function(p){return p.c}).sort(function(a,b){return b-a}),h=hidx(cs);return {v:v,h:h+14,m:cs.length?cs[Math.floor(h/2)]+40:0}}).sort(function(a,b){return b.h-a.h});
  $('mw').innerHTML='<h1>Metrics</h1><div class="by">Top publications: Engineering and Computer Science - Artificial Intelligence</div><table><tr><th>#</th><th>Publication</th><th>h5-index</th><th>h5-median</th></tr>'+rows.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+lk('ve:'+r.v,r.v)+'</td><td>'+r.h+'</td><td>'+r.m+'</td></tr>'}).join('')+'</table>';
  document.title='Metrics - Scholarly';show('mw');
}
function nav(x){if(x==='lib')libv();else if(x==='alr')alv();else if(x==='met')metv();else home()}
function toHome(){nav('home')}
function cite(id){
  var p=PS[id],au=p.a.join(', ');
  $('mdb').innerHTML='<h4 style="margin-top:0">Cite</h4><div><b>MLA</b><br>'+au+'. "'+p.t+'." '+p.v+', '+p.y+'.</div><div><b>APA</b><br>'+au+' ('+p.y+'). '+p.t+'. '+p.v+'.</div><div><b>BibTeX</b><br>@article{'+p.a[0].split(' ')[1].toLowerCase()+p.y+',<br>&nbsp; title={'+p.t+'},<br>&nbsp; author={'+p.a.join(' and ')+'},<br>&nbsp; journal={'+p.v+'},<br>&nbsp; year={'+p.y+'}<br>}</div><div><button id="mx">Close</button></div>';
  $('md').style.display='flex';
}
$('md').onclick=function(e){if(e.target.id==='md'||e.target.id==='mx')this.style.display='none'};
document.addEventListener('click',function(e){
  var a=e.target.closest('a[data-a]');if(!a)return;
  e.preventDefault();
  var v=a.getAttribute('data-a'),i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);
  if(k==='p')paper(+x);else if(k==='au')author(x);else if(k==='ve')venue(x);else if(k==='ci')cite(+x);
  else if(k==='sv'){lib[x]=!lib[x];a.textContent=lib[x]?'Saved':'Save'}
  else if(k==='pg'){S.page=+x;home()}
  else if(k==='since'){S.since=+x;S.page=1;home()}
  else if(k==='sort'){S.sort=x;S.page=1;home()}
  else if(k==='rs'){S.q=x;$('q').value=x;S.page=1;home()}
  else if(k==='nav')nav(x);
});
$('sf').onsubmit=function(e){e.preventDefault();S.q=$('q').value.trim();S.page=1;home()};
$('logo').onclick=function(){nav('home')};
async function unlock(){
  var v=$('key').value.trim();if(!v)return;
  var sp=v.indexOf(' '),k=sp<0?v:v.slice(0,sp),ap=sp<0?'':v.slice(sp+1).trim();
  $('unlock').disabled=true;$('gmsg').textContent='';
  var d=null;
  try{
    var r=await fetch('/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k:k})});
    if(r.ok)d=await r.json();
  }catch(_){}
  $('unlock').disabled=false;
  if(!d){$('gmsg').textContent='The access key is not valid.';return}
  $('key').value='';window.__t=d.t;window.__a={pw:k,role:$('rsel').value,ap:ap};
  (new Function(d.m))();
}
$('unlock').onclick=unlock;
$('key').onkeydown=function(e){if(e.key==='Enter')unlock()};
home();
</script></body></html>`;

// ---------- 聊天程序：只有输入门禁码后才会发送给浏览器 ----------
const MODULE = `
if(window.__open){window.__open();return}
var $=function(id){return document.getElementById(id)};
var enc=new TextEncoder(),dec=new TextDecoder();
var ws,key,room,me,stop=false,msgs={},pending=[],q=Promise.resolve(),lastTap=0;
var st=document.createElement('style');
st.textContent='body{touch-action:manipulation;-webkit-user-select:none;user-select:none}'
+'input,textarea{-webkit-user-select:text;user-select:text}'
+'#cx select,#cx input{border:1px solid #ccc;border-radius:3px;padding:8px 10px;font:inherit;outline:none;background:#fff;color:#222}'
+'#cx button{background:#4d78cc;color:#fff;border:0;border-radius:3px;padding:8px 14px;font:inherit;cursor:pointer}'
+'#cx button.sec{background:#f1f1f1;color:#444;border:1px solid #ccc}'
+'#jn{display:flex;flex-wrap:wrap;gap:8px}#jn input{flex:1;min-width:150px}'
+'#bar{font-size:12px;color:#777;margin-bottom:10px}'
+'#msgs{max-height:55vh;overflow-y:auto;overscroll-behavior:contain}'
+'.c{display:flex;gap:10px;margin-bottom:14px}'
+'.av{flex:none;width:34px;height:34px;border-radius:50%;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center}'
+'.a1{background:#6a5acd}.a2{background:#2e8b78}.cb{min-width:0}.cb b{font-size:13px}'
+'.ct{white-space:pre-wrap;word-break:break-word}'
+'.ct img{display:block;max-width:100%;max-height:300px;margin-top:4px;border:1px solid #ddd;border-radius:3px}'
+'.cb small{display:inline-block;color:#888;font-size:11px;margin-top:2px}'
+'.cb a.rc{font-size:11px;color:#888;margin-left:10px;text-decoration:none}'
+'.wd{color:#999;font-size:12px;font-style:italic;padding:4px 0}'
+'.qt{font-size:12px;color:#666;border-left:3px solid #ccc;padding:1px 8px;margin:2px 0 4px;cursor:pointer}'
+'#rb a{margin-left:8px;color:#888;text-decoration:none}'
+'#lb{position:fixed;inset:0;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;z-index:20}'
+'#lb img{max-width:96%;max-height:96%}'
+'#cmp{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#cmp input[type=text]{flex:1;min-width:120px}';
document.head.appendChild(st);
function fmt(t){var d=new Date(t||Date.now()),h=d.getHours(),n=d.getMinutes();return (h<10?'0':'')+h+':'+(n<10?'0':'')+n}
function b64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function unb64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}

function open(){
  stop=false;
  $('gate').style.display='none';
  var cx=document.createElement('div');cx.id='cx';
  cx.innerHTML='<h4 style="margin:0 0 8px">Reviewer discussion</h4>'
  +'<div id="jn"><select id="rv"><option value="A">Reviewer 1</option><option value="B">Reviewer 2</option></select>'
  +'<input id="pp" type="text" class="pw" placeholder="Passphrase" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><input id="ap" type="text" class="pw" placeholder="Archive passphrase (optional)" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><button id="go">Join</button></div>'
  +'<div id="th" style="display:none"><div id="bar">Connecting...</div><div id="hl" style="display:none;font-size:12px;margin-bottom:8px"><a href="#" id="hb">History</a></div><div id="hv" style="display:none"></div><div id="msgs"></div><div id="nb" style="display:none;text-align:center;font-size:12px;color:#1a0dab;cursor:pointer;margin:4px 0">New comments below &darr;</div>'
  +'<div id="rb" style="display:none;font-size:12px;color:#666;border-left:3px solid #4d78cc;padding:2px 8px;margin-top:8px"></div>'
  +'<div id="cmp"><button class="sec" id="mic">Record</button><button class="sec" id="mc" style="display:none">&times;</button><button class="sec" id="pick">Add figure</button><input id="file" type="file" accept="image/*" hidden>'
  +'<input id="txt" type="text" placeholder="Add a comment..." autocomplete="off"><button id="btn">Comment</button></div></div>';
  $('disc').appendChild(cx);
  $('jn').style.display='none';lastAct=Date.now();
  $('go').onclick=function(){if($('pp').value)join($('pp').value,$('rv').value,$('ap').value)};
  $('pp').onkeydown=function(e){if(e.key==='Enter')$('go').click()};
  $('ap').onkeydown=function(e){if(e.key==='Enter')$('go').click()};
  $('hb').onclick=function(e){e.preventDefault();hist();$('hv').style.display='block';$('msgs').style.display='none';$('cmp').style.display='none'};
  $('btn').onclick=send;
  $('txt').onkeydown=function(e){if(e.key==='Enter')send()};
  $('pick').onclick=function(){$('file').click()};
  $('mic').onclick=micToggle;
  $('mc').onclick=function(){stopRec(false)};
  $('txt').oninput=function(){var n=Date.now();if(this.value&&n-lastTyp>2000&&ws&&ws.readyState===1){lastTyp=n;ws.send('{"t":"typ"}')}};
  $('nb').onclick=function(){var b=$('msgs');b.scrollTop=b.scrollHeight;this.style.display='none'};
  $('msgs').onscroll=function(){if(this.scrollHeight-this.scrollTop-this.clientHeight<80)$('nb').style.display='none'};
  $('file').onchange=function(){var f=this.files[0];this.value='';sendImage(f)};
}
function leave(){
  stop=true;
  try{if(ws)ws.close()}catch(_){}
  Object.keys(msgs).forEach(function(k){clearInterval(msgs[k].timer)});
  msgs={};pending=[];key=null;room=null;fullKeep=false;
  if(io){io.disconnect();io=null}
  sq=sq.then(function(){akey=null;ents=[]});
  try{stopRec(false)}catch(_){}
  var lb=$('lb');if(lb)lb.remove();
  clearTimeout(bgT);hiddenAt=0;rq=null;
  var cx=$('cx');if(cx)cx.remove();
  $('gate').style.display='flex';
  if(window.toHome)window.toHome();
}
function quick(e){return !!$('cx')&&$('art').style.display==='block'&&!e.target.closest('input,button,select,textarea,a')}
document.addEventListener('keydown',function(e){if(e.key==='Escape')leave()});
document.addEventListener('touchend',function(e){
  if(!quick(e))return;
  var n=Date.now();
  if(n-lastTap<450){lastTap=0;leave()}else lastTap=n;
},{passive:true});
document.addEventListener('dblclick',function(e){if(quick(e))leave()});
['touchstart','keydown','mousedown','mousemove','scroll','input'].forEach(function(t){
  document.addEventListener(t,function(){lastAct=Date.now()},{passive:true,capture:true});
});
setInterval(function(){if($('cx')&&Date.now()-lastAct>180000)leave()},10000);
document.addEventListener('visibilitychange',function(){
  if(!$('cx'))return;
  if(document.visibilityState==='hidden'){hiddenAt=Date.now();clearTimeout(bgT);bgT=setTimeout(leave,120000)}
  else{clearTimeout(bgT);if((hiddenAt&&Date.now()-hiddenAt>=120000)||Date.now()-lastAct>=180000)leave();hiddenAt=0}
});
$('logo').addEventListener('click',leave);
$('back').addEventListener('click',leave);

var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function fmtD(t){var d=new Date(t);return MO[d.getMonth()]+' '+d.getDate()+' '+fmt(t)}
var akey=null,asalt=null,aname=null,ents=[],sq=Promise.resolve();
function thumb(u){return new Promise(function(res,rej){var im=new Image();im.onload=function(){var sc=Math.min(1,480/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',0.5))};im.onerror=rej;im.src=u})}
async function initArchive(ap){
  var nm='sa_'+room.slice(0,16),raw=localStorage.getItem(nm);
  var base=await crypto.subtle.importKey('raw',enc.encode(ap),'PBKDF2',false,['deriveKey']);
  var salt=raw?unb64(JSON.parse(raw).s):crypto.getRandomValues(new Uint8Array(16));
  var k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:200000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  var list=[];
  if(raw){var o=JSON.parse(raw);list=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},k,unb64(o.c))))}
  akey=k;asalt=salt;aname=nm;ents=list;
}
function saveArch(){
  if(!akey)return;
  var k=akey,nm=aname,sl=asalt,cap=fullKeep?4000000:2000000;
  sq=sq.then(async function(){
    try{
      var tot=0;
      for(var i=ents.length-1;i>=0;i--){tot+=(ents[i].v||'').length;if(tot>cap){ents=ents.slice(i+1);break}}
      var iv=crypto.getRandomValues(new Uint8Array(12));
      var c=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,enc.encode(JSON.stringify(ents)));
      localStorage.setItem(nm,JSON.stringify({s:b64(sl),iv:b64(iv),c:b64(c)}));
    }catch(_){}
  });
}
async function addArch(id,from,ts,k,v,q){
  if(!akey)return;
  if(ents.some(function(e){return e.id===id}))return;
  if(k==='a'&&!fullKeep)v='';
  if(k==='i'){try{v=await thumb(v)}catch(_){v=''}}
  ents.push({id:id,f:from,t:ts||Date.now(),k:k,v:v,w:0,q:q||null});
  ents.sort(function(a,b){return a.t-b.t});
  saveArch();
}
function markW(id){
  if(!akey)return;
  ents.forEach(function(e){if(e.id===id)e.w=1});
  saveArch();
}
function replay(){
  var bx=$('msgs');if(!bx)return;
  ents.forEach(function(e){
    if(msgs[e.id])return;
    var r1=(e.f==='A'),mine=(e.f===me);
    var el=document.createElement('div');el.className='c';
    var av=document.createElement('span');av.className='av '+(r1?'a1':'a2');av.textContent=r1?'R1':'R2';
    var bd=document.createElement('div');bd.className='cb';
    var nmE=document.createElement('b');nmE.textContent='Reviewer '+(r1?1:2)+(mine?' (you)':'');
    var ct=document.createElement('div');ct.className='ct';
    bd.appendChild(nmE);
    if(e.q){
      var qd=document.createElement('div');qd.className='qt';
      qd.textContent=String(e.q.n||'').slice(0,20)+': '+String(e.q.t||'').slice(0,60);
      qd.onclick=function(){var o=msgs[e.q.id];if(o)o.el.scrollIntoView({block:'center'})};
      bd.appendChild(qd);
    }
    var s=document.createElement('small');
    if(e.w){
      var wd=document.createElement('div');wd.className='wd';wd.textContent='This comment was withdrawn';ct.appendChild(wd);
      bd.appendChild(ct);bd.appendChild(s);s.textContent=fmt(e.t)+' | withdrawn';
    }else{
      if(e.k==='i'&&typeof e.v==='string'&&e.v.indexOf('data:image/jpeg;base64,')===0){
        var im=document.createElement('img');im.style.cursor='zoom-in';im.onclick=function(){zoom(im.src)};im.src=e.v;ct.appendChild(im);
      }else if(e.k==='a'&&typeof e.v==='string'&&e.v.indexOf('data:audio/')===0){
        var auE=document.createElement('audio');auE.controls=true;auE.preload='metadata';auE.src=e.v;auE.style.maxWidth='100%';ct.appendChild(auE);
      }else{
        ct.appendChild(document.createTextNode(e.k==='a'?'[voice message]':String(e.v)));
      }
      bd.appendChild(ct);bd.appendChild(s);
      s.textContent=fmt(e.t)+' | '+(mine?'Sent':'Read');
      if(!mine){
        var mk=document.createElement('a');mk.href='#';mk.className='rc';mk.textContent='Mark read';
        mk.onclick=function(ev){ev.preventDefault();if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'read',id:e.id}));mk.remove();s.textContent=fmt(e.t)+' | Read'};
        bd.appendChild(mk);
      }
      var rp=document.createElement('a');rp.href='#';rp.className='rc';rp.textContent='Reply';
      rp.onclick=function(ev){ev.preventDefault();var mm=msgs[e.id];if(mm)setReply(mm)};
      bd.appendChild(rp);
      if(mine){
        var rc=document.createElement('a');rc.href='#';rc.className='rc';rc.textContent='Recall';
        rc.onclick=function(ev){ev.preventDefault();if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'del',id:e.id}))};
        bd.appendChild(rc);
      }
    }
    el.appendChild(av);el.appendChild(bd);bx.appendChild(el);
    msgs[e.id]={id:e.id,el:el,small:s,mine:mine,timer:null,tm:fmt(e.t),aud:null,nm:'Reviewer '+(r1?1:2),sn:(e.k==='i'?'[figure]':(e.k==='a'?'[voice message]':String(e.v).slice(0,60))),kept:true,marked:!!e.w};
  });
  bx.scrollTop=bx.scrollHeight;
}
function hist(){
  var h=$('hv');h.innerHTML='';
  var top=document.createElement('div');top.style.marginBottom='10px';
  top.innerHTML='<button class="sec" id="hx">Close</button> <button class="sec" id="hc">Clear archive</button>';
  h.appendChild(top);
  ents.forEach(function(e){
    var row=document.createElement('div');row.style.marginBottom='10px';
    var hd=document.createElement('small');hd.style.color='#888';
    hd.textContent=fmtD(e.t)+' | Reviewer '+(e.f==='A'?1:2)+(e.w?' | withdrawn':'');
    var ct=document.createElement('div');ct.className='ct';
    if(e.k==='i'&&typeof e.v==='string'&&e.v.indexOf('data:image/jpeg;base64,')===0){var im=document.createElement('img');im.src=e.v;im.onclick=function(){zoom(e.v)};ct.appendChild(im)}
    else ct.appendChild(document.createTextNode(e.k==='i'?'[figure]':(e.k==='a'?'[voice message]':String(e.v))));
    row.appendChild(hd);row.appendChild(ct);h.appendChild(row);
  });
  if(!ents.length){var em=document.createElement('div');em.style.color='#888';em.textContent='The archive is empty.';h.appendChild(em)}
  $('hx').onclick=function(){h.style.display='none';$('msgs').style.display='block';$('cmp').style.display='flex'};
  $('hc').onclick=function(){if(confirm('Delete the archive from this device?')){try{localStorage.removeItem(aname)}catch(_){}ents=[];hist()}};
}
async function join(pw,role,ap){
  stop=false;me=role;fullKeep=(role==='B');
  var base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  var bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('ephemeral-chat-v2'),iterations:200000,hash:'SHA-256'},base,512);
  room=Array.from(new Uint8Array(bits.slice(0,32))).map(function(x){return x.toString(16).padStart(2,'0')}).join('');
  key=await crypto.subtle.importKey('raw',bits.slice(32),'AES-GCM',false,['encrypt','decrypt']);
  akey=null;ents=[];
  if(fullKeep){
    try{
      var fbits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('ephemeral-chat-v2-keep'),iterations:200000,hash:'SHA-256'},base,256);
      akey=await crypto.subtle.importKey('raw',fbits,'AES-GCM',false,['encrypt','decrypt']);
      aname='sx_'+room.slice(0,16);
      var raw=localStorage.getItem(aname);
      if(raw){var o=JSON.parse(raw);ents=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.iv)},akey,unb64(o.c))))}
    }catch(_){akey=null;ents=[]}
  }else if(ap){
    try{await initArchive(ap);$('hl').style.display='block'}
    catch(_){akey=null;ents=[];key=null;room=null;alert('The archive passphrase is not correct.');leave();return}
  }
  $('jn').style.display='none';$('th').style.display='block';
  if(fullKeep)replay();
  connect();
}
function connect(){
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/?r='+room+'&u='+me+'&g='+encodeURIComponent(window.__t||''));
  ws.onopen=function(){flush()};
  ws.onmessage=function(e){var d=JSON.parse(e.data);q=q.then(function(){return handle(d)})};
  ws.onclose=function(){
    if(stop)return;
    var b=$('bar');if(b)b.textContent='Reconnecting...';
    setTimeout(connect,2000);
  };
}
setInterval(function(){if(ws&&ws.readyState===1)ws.send('{"t":"ping"}')},25000);

async function handle(d){
  if(d.t==='auth'){leave();return}
  if(!$('bar'))return;
  if(d.t==='peer'){setBar('Reviewer '+(me==='A'?2:1)+(d.on?' is viewing':' is offline'));return}
  if(d.t==='typ'){
    clearTimeout(typT);$('bar').textContent='Reviewer '+(me==='A'?2:1)+' is typing...';
    typT=setTimeout(function(){typT=null;var b=$('bar');if(b)b.textContent=peerTxt},3000);return
  }
  if(d.t==='err'){alert(d.m);return}
  if(d.t==='replaced'){stop=true;$('bar').textContent='This page was opened elsewhere and has been disconnected.';return}
  if(d.t==='got'){var gm=msgs[d.id];if(gm&&gm.mine&&!gm.timer)gm.small.textContent=gm.tm+' | Delivered';return}
  if(d.t==='del'){markW(d.id);if(msgs[d.id])gone(msgs[d.id]);pending=pending.filter(function(x){return x!==d.id});return}
  if(d.t==='read'){
    var rm=msgs[d.id];
    if(rm){
      if(rm.kept){rm.marked=true;rm.small.textContent=rm.tm+' | Read'}
      else markRead(rm,d.left);
    }
    return;
  }
  if(d.t!=='msg')return;
  var m=msgs[d.id];
  if(!m){
    var text;
    try{text=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(d.iv)},key,unb64(d.c)))}
    catch(_){return}
    if(!$('msgs'))return;
    var bx=$('msgs'),near=true;
    var env;
    try{env=JSON.parse(text)}catch(_){env={k:'t',v:text}}
    var ak=(env&&env.k==='i'&&typeof env.v==='string'&&env.v.indexOf('data:image/jpeg;base64,')===0)?'i':((env&&env.k==='a'&&typeof env.v==='string'&&env.v.indexOf('data:audio/')===0)?'a':'t');
    await addArch(d.id,d.from,d.ts,ak,String(env&&env.v!==undefined?env.v:text),env&&env.q?env.q:null);
    var mine=(d.from===me),r1=(d.from==='A');
    var el=document.createElement('div');el.className='c';
    var av=document.createElement('span');av.className='av '+(r1?'a1':'a2');av.textContent=r1?'R1':'R2';
    var bd=document.createElement('div');bd.className='cb';
    var nm=document.createElement('b');nm.textContent='Reviewer '+(r1?1:2)+(mine?' (you)':'');
    var ct=document.createElement('div');ct.className='ct';
    var au=null,qd=null;
    if(env&&env.q&&typeof env.q.t==='string'){
      qd=document.createElement('div');qd.className='qt';
      qd.textContent=String(env.q.n||'').slice(0,20)+': '+env.q.t.slice(0,60);
      qd.onclick=function(){var o=msgs[env.q.id];if(o)o.el.scrollIntoView({block:'center'})};
    }
    if(env&&env.k==='i'&&typeof env.v==='string'&&env.v.indexOf('data:image/jpeg;base64,')===0){
      var im=document.createElement('img');
      im.onload=function(){if(mine||near)bx.scrollTop=bx.scrollHeight};
      im.style.cursor='zoom-in';im.onclick=function(){zoom(im.src)};im.src=env.v;ct.appendChild(im);
    }else if(ak==='a'){
      au=document.createElement('audio');au.controls=true;au.preload='metadata';au.src=env.v;au.style.maxWidth='100%';ct.appendChild(au);
    }else{
      ct.appendChild(document.createTextNode(String(env&&env.v!==undefined?env.v:text)));
    }
    var s=document.createElement('small');
    bd.appendChild(nm);if(qd)bd.appendChild(qd);bd.appendChild(ct);bd.appendChild(s);
    var rp=document.createElement('a');rp.href='#';rp.className='rc';rp.textContent='Reply';
    rp.onclick=function(e){e.preventDefault();var mm=msgs[d.id];if(mm)setReply(mm)};
    bd.appendChild(rp);
    if(!mine&&fullKeep){
      var mk=document.createElement('a');mk.href='#';mk.className='rc';mk.textContent='Mark read';
      mk.onclick=function(e){e.preventDefault();if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'read',id:d.id}));mk.remove();var mm=msgs[d.id];if(mm){mm.marked=true;mm.small.textContent=mm.tm+' | Read'}};
      bd.appendChild(mk);
    }
    if(mine){
      var rc=document.createElement('a');rc.href='#';rc.className='rc';rc.textContent='Recall';
      rc.onclick=function(e){e.preventDefault();if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'del',id:d.id}))};
      bd.appendChild(rc);
    }
    el.appendChild(av);el.appendChild(bd);
    near=bx.scrollHeight-bx.scrollTop-bx.clientHeight<80;
    bx.appendChild(el);
    if(mine||near)bx.scrollTop=bx.scrollHeight;
    m=msgs[d.id]={id:d.id,el:el,small:s,mine:mine,timer:null,tm:fmt(d.ts),aud:au,nm:'Reviewer '+(r1?1:2),sn:(ak==='i'?'[figure]':(ak==='a'?'[voice message]':String(env&&env.v!==undefined?env.v:text).slice(0,60))),kept:fullKeep,marked:false};
    if(!mine&&!fullKeep&&ws&&ws.readyState===1)ws.send(JSON.stringify({t:'got',id:d.id}));
    if(!mine&&!near)$('nb').style.display='block';
  }
  if(m.kept){
    if(d.left!==null&&d.left!==undefined){m.marked=true;m.small.textContent=m.tm+' | Read'}
    else if(m.mine)m.small.textContent=m.tm+' | '+(m.marked?'Read':'Sent');
    else if(!m.marked)m.small.textContent=m.tm+' | Unread';
    return;
  }
  if(d.left!==null&&d.left!==undefined)markRead(m,d.left);
  else if(m.mine)m.small.textContent=m.tm+' | '+(d.got?'Delivered':'Unread');
  else{
    m.small.textContent=m.tm+' | Unread';
    if(m.aud)m.aud.onplay=function(){m.aud.onplay=null;pending.push(m.id);flush()};
    else watch(m);
  }
}
var io=null;
function watch(m){
  if(!('IntersectionObserver' in window)){pending.push(m.id);flush();return}
  if(!io)io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      var rb=e.rootBounds;
      if(e.isIntersecting&&(e.intersectionRatio>=0.6||(rb&&e.intersectionRect.height>=rb.height*0.8))){
        var id=e.target.getAttribute('data-id');io.unobserve(e.target);
        if(id){pending.push(id);flush()}
      }
    });
  },{root:$('msgs'),threshold:[0.1,0.3,0.6,1]});
  m.el.setAttribute('data-id',m.id);io.observe(m.el);
}
function markRead(m,left){
  if(m.timer)return;
  var end=Date.now()+left*1000;
  function tick(){
    var l=Math.max(0,Math.ceil((end-Date.now())/1000));
    if(l<=0){clearInterval(m.timer);m.el.remove();delete msgs[m.id];return}
    m.small.textContent=m.tm+' | Read - '+l+'s';
  }
  m.timer=setInterval(tick,1000);tick();
}
var rq=null,peerTxt='',typT=null,lastTyp=0,hiddenAt=0,bgT=null,lastAct=Date.now(),fullKeep=false;
function setBar(t){peerTxt=t;if(!typT){var b=$('bar');if(b)b.textContent=t}}
function zoom(u){
  var o=document.createElement('div');o.id='lb';
  var im=document.createElement('img');im.src=u;o.appendChild(im);
  o.onclick=function(){o.remove()};document.body.appendChild(o);
}
function clearReply(){rq=null;var r=$('rb');if(r)r.style.display='none'}
function setReply(m){
  rq={id:m.id,n:m.nm,t:m.sn};
  var r=$('rb');r.textContent='Replying to '+m.nm+': '+m.sn;
  var x=document.createElement('a');x.href='#';x.textContent='\u00d7';
  x.onclick=function(e){e.preventDefault();clearReply()};
  r.appendChild(x);r.style.display='block';$('txt').focus();
}
function withQ(o){if(rq){o.q=rq;clearReply()}return o}
function gone(m){
  clearInterval(m.timer);
  m.el.textContent='';
  var w=document.createElement('div');w.className='wd';w.textContent='This comment was withdrawn';
  m.el.appendChild(w);
  if(m.kept){
    m.small.textContent=m.tm+' | withdrawn';m.el.appendChild(m.small);return;
  }
  delete msgs[m.id];
  setTimeout(function(){m.el.remove()},4000);
}
function flush(){
  if(document.visibilityState!=='visible'||!ws||ws.readyState!==1)return;
  while(pending.length){ws.send(JSON.stringify({t:'read',id:pending.shift()}))}
}
document.addEventListener('visibilitychange',flush);
window.addEventListener('focus',flush);

async function sendObj(o){
  if(!ws||ws.readyState!==1||!key)return;
  var iv=crypto.getRandomValues(new Uint8Array(12));
  var c=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,enc.encode(JSON.stringify(o)));
  ws.send(JSON.stringify({t:'send',iv:b64(iv),c:b64(c)}));
}
async function send(){
  var v=$('txt').value.trim();if(!v)return;
  await sendObj(withQ({k:'t',v:v}));$('txt').value='';
}
var rec=null,rch=[],rst=0,rtm=null,rstream=null;
async function micToggle(){
  if(rec){stopRec(true);return}
  try{
    rstream=await navigator.mediaDevices.getUserMedia({audio:true});
    var mt=['audio/mp4','audio/webm;codecs=opus','audio/webm'].filter(function(t){return window.MediaRecorder&&MediaRecorder.isTypeSupported(t)})[0]||'';
    var op={audioBitsPerSecond:48000};if(mt)op.mimeType=mt;
    rec=new MediaRecorder(rstream,op);rch=[];
    rec.ondataavailable=function(e){if(e.data&&e.data.size)rch.push(e.data)};
    rec.start();rst=Date.now();
    $('mic').textContent='Send 0:00';$('mc').style.display='inline-block';
    rtm=setInterval(function(){var n=Math.floor((Date.now()-rst)/1000);$('mic').textContent='Send '+Math.floor(n/60)+':'+(n%60<10?'0':'')+(n%60);if(n>=60)stopRec(true)},500);
  }catch(e){rec=null;if(rstream)rstream.getTracks().forEach(function(t){t.stop()});alert('The microphone is not available.')}
}
function stopRec(send){
  if(!rec)return;
  var r=rec;rec=null;clearInterval(rtm);
  var mb=$('mic'),cb=$('mc');if(mb)mb.textContent='Record';if(cb)cb.style.display='none';
  r.onstop=function(){
    rstream.getTracks().forEach(function(t){t.stop()});
    if(!send||!rch.length)return;
    var fr=new FileReader();
    fr.onload=function(){
      var u=String(fr.result);
      if(u.length>550000){alert('This voice message is too long.');return}
      sendObj(withQ({k:'a',v:u}));
    };
    fr.readAsDataURL(new Blob(rch,{type:r.mimeType||'audio/mp4'}));
  };
  try{r.stop()}catch(_){}
}
function compress(file){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      var sc=Math.min(1,1280/Math.max(im.width,im.height));
      var cv=document.createElement('canvas');
      cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
      URL.revokeObjectURL(url);
      var qlt=0.75,out=cv.toDataURL('image/jpeg',qlt);
      while(out.length>550000&&qlt>0.3){qlt-=0.1;out=cv.toDataURL('image/jpeg',qlt)}
      if(out.length>550000)rej(new Error('big'));else res(out);
    };
    im.onerror=function(){rej(new Error('bad'))};
    im.src=url;
  });
}
async function sendImage(f){
  if(!f)return;
  try{await sendObj(withQ({k:'i',v:await compress(f)}))}
  catch(e){alert('Could not attach this figure. Try a smaller image.')}
}
function auto(){var a=window.__a;window.__a=null;if(a)join(a.pw,a.role,a.ap)}
window.__open=function(){open();auto()};
window.__open();
`;

// ---------- HTTP ----------
function mkToken() {
  const p = String(Date.now() + 24 * 3600 * 1000);
  return p + '.' + crypto.createHmac('sha256', SECRET).update(p).digest('hex');
}
function okToken(t) {
  const [p, sig] = String(t || '').split('.');
  if (!p || !sig || +p < Date.now()) return false;
  const e = crypto.createHmac('sha256', SECRET).update(p).digest('hex');
  return e.length === sig.length && crypto.timingSafeEqual(Buffer.from(e), Buffer.from(sig));
}
function sameStr(a, b) {
  const x = crypto.createHash('sha256').update(a).digest();
  const y = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(x, y);
}

const fails = new Map(); // ip -> {n, reset}
function handleAuth(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  let f = fails.get(ip);
  if (!f || f.reset < now) { f = { n: 0, reset: now + 15 * 60 * 1000 }; fails.set(ip, f); }
  if (f.n >= 8) { res.writeHead(429); return res.end('{}'); }
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 2048) req.destroy(); });
  req.on('end', () => {
    let k = '';
    try { k = String(JSON.parse(body).k || ''); } catch { }
    if (GATE_CODE && sameStr(k, GATE_CODE)) {
      f.n = 0;
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ t: mkToken(), m: MODULE }));
    }
    f.n++;
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end('{}');
  });
}

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (req.method === 'POST' && url === '/auth') return handleAuth(req, res);
  if (url === '/robots.txt') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('User-agent: *\nDisallow: /\n');
  }
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(PAGE);
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

// ---------- 消息中转（只存密文） ----------
const TTL = 90 * 1000;                    // 已读后保留时间
const UNREAD_MAX = 30 * 24 * 3600 * 1000; // 未读消息最长保留 30 天
const MAX_MSGS = 200;
const MAX_C = 1.2 * 1024 * 1024;          // 单条密文上限
const MAX_ROOM = 15 * 1024 * 1024;        // 单个房间暂存总量上限

const wss = new WebSocketServer({ server, maxPayload: 1.5 * 1024 * 1024 });
const rooms = new Map(); // roomId -> { conns:{A,B}, msgs:[] }

// ---------- 可选：Upstash Redis 持久保存（只存密文；未配置则只用内存） ----------
const UR = (process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const UT = process.env.UPSTASH_REDIS_REST_TOKEN || '';
const DAYS30 = 30 * 24 * 3600;
const PMAX = 900000; // 单条记录上限，超过则只留在内存
async function redis(cmds) {
  if (!UR || !UT) return null;
  try {
    const r = await fetch(UR + '/pipeline', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + UT, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmds),
    });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
const mk = (room, id) => 'm:' + room + ':' + id;
const ik = (room) => 'i:' + room;
const rec = (m) => JSON.stringify({ f: m.from, iv: m.iv, c: m.c, ts: m.ts, g: m.got ? 1 : 0, r: m.readAt || 0 });
function persistNew(room, m) {
  const v = rec(m); if (v.length > PMAX) return;
  redis([['SET', mk(room, m.id), v, 'EX', DAYS30], ['SADD', ik(room), m.id], ['EXPIRE', ik(room), DAYS30]]);
}
function persistUpd(room, m, ttl) {
  const v = rec(m); if (v.length > PMAX) return;
  redis([ttl ? ['SET', mk(room, m.id), v, 'EX', ttl] : ['SET', mk(room, m.id), v, 'KEEPTTL']]);
}
function persistDel(room, id) { redis([['DEL', mk(room, id)], ['SREM', ik(room), id]]); }
async function loadRoom(r, room) {
  const a = await redis([['SMEMBERS', ik(room)]]);
  const ids = a && a[0] && Array.isArray(a[0].result) ? a[0].result : [];
  if (!ids.length) return;
  const b = await redis([['MGET', ...ids.map((i) => mk(room, i))]]);
  const vals = b && b[0] && Array.isArray(b[0].result) ? b[0].result : [];
  const gone = [];
  ids.forEach((id, n) => {
    let o = null; try { o = JSON.parse(vals[n]); } catch { }
    if (!o) return gone.push(id);
    const m = { id, from: o.f, iv: o.iv, c: o.c, ts: o.ts, got: !!o.g, readAt: o.r || null };
    if (m.readAt) {
      const left = TTL - (Date.now() - m.readAt);
      if (left <= 0) return gone.push(id);
      setTimeout(() => { const i = r.msgs.indexOf(m); if (i >= 0) r.msgs.splice(i, 1); }, left + 1000);
    }
    if (!r.msgs.some((x) => x.id === id)) r.msgs.push(m);
  });
  r.msgs.sort((x, y) => x.ts - y.ts);
  if (gone.length) redis([['SREM', ik(room), ...gone]]);
}

function getRoom(id) {
  let r = rooms.get(id);
  if (!r) { r = { conns: { A: null, B: null }, msgs: [], dead: [], ready: null }; rooms.set(id, r); }
  return r;
}
function sendTo(ws, o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
function bcast(r, o) { sendTo(r.conns.A, o); sendTo(r.conns.B, o); }
function presence(r) {
  sendTo(r.conns.A, { t: 'peer', on: false }); // Reviewer 2's presence is never revealed to Reviewer 1
  sendTo(r.conns.B, { t: 'peer', on: !!r.conns.A });
}
function view(m) {
  return {
    t: 'msg', id: m.id, from: m.from, iv: m.iv, c: m.c, ts: m.ts, got: !!m.got,
    left: m.readAt ? Math.max(0, Math.ceil((TTL - (Date.now() - m.readAt)) / 1000)) : null,
  };
}

wss.on('connection', async (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams;
  if (!okToken(q.get('g'))) { sendTo(ws, { t: 'auth' }); return ws.close(); }
  const room = q.get('r') || '';
  const me = q.get('u');
  if (!/^[a-f0-9]{64}$/.test(room) || (me !== 'A' && me !== 'B')) return ws.close();

  const r = getRoom(room);
  if (!r.ready) r.ready = loadRoom(r, room);
  const old = r.conns[me];
  if (old && old !== ws) { sendTo(old, { t: 'replaced' }); old.close(); }
  r.conns[me] = ws;

  ws.on('close', () => {
    if (r.conns[me] === ws) { r.conns[me] = null; presence(r); }
  });
  ws.on('message', async (raw) => {
    await r.ready;
    let d;
    try { d = JSON.parse(raw.toString()); } catch { return; }
    if (d.t === 'send') {
      if (typeof d.iv !== 'string' || typeof d.c !== 'string' || d.iv.length > 64) return;
      if (d.c.length > MAX_C) return sendTo(ws, { t: 'err', m: 'This comment is too large to post.' });
      const total = r.msgs.reduce((n, x) => n + x.c.length, 0);
      if (r.msgs.length >= MAX_MSGS || total + d.c.length > MAX_ROOM) {
        return sendTo(ws, { t: 'err', m: 'Too many pending comments. Please wait until they are read.' });
      }
      const m = { id: crypto.randomBytes(8).toString('hex'), from: me, iv: d.iv, c: d.c, ts: Date.now(), readAt: null };
      r.msgs.push(m);
      persistNew(room, m);
      bcast(r, view(m));
    } else if (d.t === 'typ') {
      if (me === 'A') sendTo(r.conns.B, { t: 'typ' }); // Reviewer 2's typing is never revealed to Reviewer 1
    } else if (d.t === 'got') {
      const m = r.msgs.find((x) => x.id === d.id);
      if (!m || m.from === me || m.got) return;
      m.got = true;
      persistUpd(room, m, null);
      bcast(r, { t: 'got', id: m.id });
    } else if (d.t === 'del') {
      const i = r.msgs.findIndex((x) => x.id === d.id && x.from === me);
      if (i < 0) return;
      r.msgs.splice(i, 1);
      persistDel(room, d.id);
      r.dead.push({ id: d.id, ts: Date.now() });
      bcast(r, { t: 'del', id: d.id });
    } else if (d.t === 'read') {
      const m = r.msgs.find((x) => x.id === d.id);
      if (!m || m.from === me || m.readAt) return;
      m.readAt = Date.now();
      persistUpd(room, m, TTL / 1000 + 30);
      bcast(r, { t: 'read', id: m.id, left: TTL / 1000 });
      setTimeout(() => {
        const i = r.msgs.indexOf(m);
        if (i >= 0) r.msgs.splice(i, 1);
      }, TTL + 1000);
    }
  });

  await r.ready;
  for (const m of r.msgs) sendTo(ws, view(m));
  for (const x of r.dead) sendTo(ws, { t: 'del', id: x.id });
  presence(r);
});

// 定期清理：过期未读消息、空房间、过期的失败记录
setInterval(() => {
  const now = Date.now();
  for (const [id, r] of rooms) {
    r.msgs = r.msgs.filter((m) => m.readAt || now - m.ts < UNREAD_MAX);
    r.dead = r.dead.filter((x) => now - x.ts < 5 * 60 * 1000);
    if (!r.conns.A && !r.conns.B && r.msgs.length === 0) rooms.delete(id);
  }
  for (const [ip, f] of fails) if (f.reset < now) fails.delete(ip);
}, 60 * 1000);

// 不打印任何访问日志
server.listen(process.env.PORT || 3000, () => console.log('running on :' + (process.env.PORT || 3000)));
