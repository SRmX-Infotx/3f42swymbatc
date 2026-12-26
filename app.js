{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(n,d=0)=>Number(n).toLocaleString('es',{maximumFractionDigits:d,minimumFractionDigits:d});
const mm=v=>fmt(v,v%1?1:0).replace(/\./g,''),clamp=(v,[a,b])=>Math.min(b,Math.max(a,v)),money=v=>fmt(v,2)+(G.biz.cur?' '+G.biz.cur:'');
const KEY='taller-melamina-v2',OLD='taller-melamina-v1',FONDO='#cfc6b6';
let J,G,S,R,sel={c:0,z:0},tab='d',opened=false,is3=false,hist=[],hi=-1,saved={},dl=null,note='',em=null,adding=false,lab='a4',full=false,drag=null,K=1;
const M=id=>matIn(G,id),HG=id=>hingeIn(G.hinges,id,G.hw.hinge),dark=c=>parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11<125;
const nameOf=g=>(g.mat==='fondo'?'Fondo':M(g.mat).name)+` ${g.th} mm`,uid=()=>'m'+Math.random().toString(36).slice(2,9);

// ---------- Lectura segura de lo guardado y de archivos ----------
const LIM={'S.W':[200,4000],'S.H':[200,3000],'S.D':[150,1200],'S.t':[12,36],'S.b':[3,18],'S.z':[0,300],'S.q':[1,99],'I.hrs':[0,999],
 'M.tw':[50,3000],'M.SL':[600,4000],'M.SA':[600,3000],'M.price':[0,1e6],'G.fondo.SL':[600,4000],'G.fondo.SA':[600,3000],'G.fondo.price':[0,1e6],
 'G.hw.rail':[0,40],'G.hw.rear':[0,100],'G.hw.gap':[1,10],'G.hw.shelf':[0,10],'G.hw.back':[0,100],'G.hw.sup':[0,3],
 'G.cut.kerf':[0,10],'G.cut.trim':[0,50],'G.cut.canto':[0,3],'G.cut.minL':[50,2000],'G.cut.minA':[50,2000],
 'H.ang':[60,180],'H.tmin':[8,40],'H.tmax':[8,50],'H.price':[0,1e5],'G.biz.rate':[0,1e5],'G.biz.margin':[0,500],'G.biz.tax':[0,50],'G.biz.valid':[1,365],'J.extra':[0,1e7]};
for(const k in newG().pr)LIM['G.pr.'+k]=[0,1e5];
const INT=/^(S|H\.[^.]+\.(ang|tm)|M\.(tw|S)|G\.(fondo\.S|hw\.(sup|back|rear)|cut\.(trim|min)|biz\.valid))/;
const numIn=(v,l,d)=>v!==null&&v!==''&&isFinite(v)?clamp(+v,l):d,str=(v,n,d='')=>typeof v==='string'?v.slice(0,n):d,isImg=v=>typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v),isId=v=>typeof v==='string'&&v!=='undefined'&&/^[a-z0-9]{1,24}$/i.test(v);
function cleanS(o){
  if(!o||!Array.isArray(o.cols)||!o.cols.length)return null;const r=structuredClone(BASE);r.name=str(o.name,50)||'Mueble';
  for(const k of['W','H','D','t','b','z','q'])r[k]=Math.round(numIn(o[k],LIM['S.'+k],r[k]));r.hrs=numIn(o.hrs,LIM['I.hrs'],0);
  for(const k of['cb','cf'])if(isId(o[k]))r[k]=String(o[k]);r.fv=!!o.fv;r.top=o.top==='over'?'over':'in';for(const k of['ll','lr','lt'])r[k]=!!o[k];r.lc=o.lc!==false;if(isId(o.cl))r.cl=String(o.cl);
  r.cols=o.cols.slice(0,8).map(c=>({w:Math.max(0,+c?.w||0),zones:(Array.isArray(c?.zones)&&c.zones.length?c.zones:[{}]).slice(0,10).map(q=>{const s=Math.round(clamp(+q.s||0,[0,12]));return Z(['open','door','drawer'].includes(q.k)?q.k:'open',{h:Math.max(0,+q.h||0),s,n:Math.round(clamp(+q.n||1,[1,10])),d:q.d===2?2:1,side:q.side==='r'?'r':'l',rod:!!q.rod,i:Math.round(clamp(+q.i||0,[0,8])),ih:clamp(+q.ih||0,[0,3000]),dir:['up','down'].includes(q.dir)?q.dir:'side',rw:r2(clamp(+q.rw||0,[0,40])),hg:isId(q.hg)?String(q.hg):'',hn:Math.round(clamp(+q.hn||0,[0,8])),sp:Array.isArray(q.sp)&&q.sp.length===s&&q.sp.every(v=>v!==null&&isFinite(v))?q.sp.map(v=>clamp(+v,[0,3000])):[]})})}));
  for(const c of r.cols)for(const q of c.zones)if(q.dir!=='side'){q.d=1;q.i=0}
  return r;
}
function cleanJ(o,keep){
  const items=(Array.isArray(o?.items)?o.items:[]).slice(0,40).map(cleanS).filter(Boolean);if(!items.length)return null;
  return{name:str(o.name,60)||'Proyecto',client:str(o.client,200),num:str(o.num,30),extra:numIn(o.extra,LIM['J.extra'],0),items,cur:clamp(Math.round(+o.cur||0),[0,items.length-1]),frozen:keep&&o.frozen||null};
}
function cleanM(o){
  if(!o||!isId(o.id)||o.id==='fondo')return null;const r=mat(String(o.id),str(o.name,40)||'Melamina',/^#[0-9a-f]{6}$/i.test(o.color)?o.color:'#cccccc',!!o.veta);
  r.tex=isImg(o.tex)?o.tex:'';r.tw=numIn(o.tw,LIM['M.tw'],600);r.th=numIn(o.th,[10,12000],600);for(const k of['SL','SA','price'])r[k]=numIn(o[k],LIM['M.'+k],r[k]);return r;
}
function cleanH(o){
  if(!o||!isId(o.id))return null;const r=hin(String(o.id),str(o.name,40)||'Bisagra',110,15,22);for(const k of['ang','tmin','tmax','price'])r[k]=numIn(o[k],LIM['H.'+k],r[k]);
  r.cup=+o.cup===26?26:35;for(const k of['soft','push','zero'])r[k]=!!o[k];return r;
}
function cleanG(o){
  const r=newG();if(!o||typeof o!=='object')return r;const ms=(Array.isArray(o.mats)?o.mats:[]).slice(0,80).map(cleanM).filter(Boolean);if(ms.length)r.mats=ms;
  const hs=(Array.isArray(o.hinges)?o.hinges:[]).slice(0,60).map(cleanH).filter(Boolean);if(hs.length)r.hinges=hs;else for(const h of r.hinges)h.price=numIn(o.pr?.h,LIM['H.price'],0);
  for(const s of['fondo','hw','cut','pr','biz'])for(const k in r[s]){const l=LIM[`G.${s}.${k}`];if(l)r[s][k]=numIn(o[s]?.[k],l,r[s][k]);else if(k!=='logo'&&k!=='door')r[s][k]=str(o[s]?.[k],k==='info'||k==='terms'?800:120,r[s][k])}
  if(o.hw&&o.hw.rail===undefined&&isFinite(o.hw.slide))r.hw.rail=+o.hw.slide===26?12.7:r2(clamp(o.hw.slide/2,[0,40])); // antes se guardaba el descuento de los dos lados
  if(o.hw?.door==='inset')r.hw.door='inset';const lg=o.biz?.logo;if(lg&&isImg(lg.d)&&lg.w>0&&lg.h>0)r.biz.logo={d:lg.d,w:+lg.w,h:+lg.h};
  r.off=(Array.isArray(o.off)?o.off:[]).slice(0,400).filter(x=>x&&isId(x.id)&&isId(x.mat)&&x.l>0&&x.a>0&&x.t>0).map(x=>({id:String(x.id),mat:String(x.mat),t:+x.t,l:+x.l,a:+x.a,q:Math.round(clamp(+x.q||1,[1,99]))}));
  return r;
}
// Pasa lo guardado con la primera versión de la app (un mueble con sus propios ajustes).
function migrate(o){
  const c=o.cur||{},g=newG();for(const m of g.mats){m.SL=+c.SL||m.SL;m.SA=+c.SA||m.SA;m.price=+c.pr?.m||0;if(c.veta===false)m.veta=false}
  g.fondo={SL:+c.SL||2440,SA:+c.SA||1830,price:+c.pr?.f||0};g.hw.gap=+c.gap||3;for(const h of g.hinges)h.price=+c.pr?.h||0;for(const k of['kerf','trim','canto'])if(isFinite(c[k]))g.cut[k]=+c[k];for(const k of['c','s','j'])g.pr[k]=+c.pr?.[k]||0;
  const pj=s=>({name:s.name,items:[s]}),sv={};for(const n in o.saved||{})sv[n]=pj(o.saved[n]);return{J:c.cols?pj(c):null,G:g,saved:sv};
}
const newJ=(...it)=>({name:'Proyecto nuevo',client:'',num:'',extra:0,items:it,cur:0,frozen:null});
function store(){try{localStorage.setItem(KEY,JSON.stringify({J,G,saved}));full=false}catch{full=true}}
function commit(){const j=JSON.stringify(J);if(j!==hist[hi]){hist=hist.slice(Math.max(0,hi-60),hi+1);hist.push(j);hi=hist.length-1}store();btns()}
const btns=()=>{$('undo').disabled=hi<1;$('redo').disabled=hi>=hist.length-1};
const cur=()=>{sel.c=clamp(sel.c,[0,S.cols.length-1]);const c=S.cols[sel.c];sel.z=clamp(sel.z,[0,c.zones.length-1]);return[c,c.zones[sel.z]]};
const zone=()=>{cur();return R.cols[sel.c].zones[sel.z]};
function refresh(){J.cur=clamp(J.cur,[0,J.items.length-1]);S=J.items[J.cur];R=calc(S,G.hw,G.hinges);draw();if(is3){settle();build3()}live()}
function act(){note='';refresh();panel();commit()}
const plan=()=>{const Q=project(J,G),P=J.frozen?J.frozen.P:planAll(Q,G);return{Q,P,C:costs(J,G,Q,P)}};

// ---------- Texturas ----------
const IMG=new Map(); // id -> {src,img}
function syncTex(){
  const defs=$('defs');
  for(const m of G.mats){const o=IMG.get(m.id);if(o?.src===m.tex&&o.tw===m.tw&&o.th===m.th)continue;
    defs.querySelectorAll(`[data-m="${m.id}"]`).forEach(e=>e.remove());if(!m.tex){IMG.delete(m.id);continue}
    let img=o?.src===m.tex?o.img:null;if(!img){img=new Image();img.onload=()=>{if(is3)build3()};img.src=m.tex}
    IMG.set(m.id,{src:m.tex,tw:m.tw,th:m.th,img});
    for(const g of['y','x']){const p=document.createElementNS('http://www.w3.org/2000/svg','pattern'),i=document.createElementNS('http://www.w3.org/2000/svg','image');
      p.id=`t-${m.id}-${g}`;p.dataset.m=m.id;p.dataset.g=g;p.setAttribute('patternUnits','userSpaceOnUse');p.setAttribute('width',m.tw);p.setAttribute('height',m.th);
      i.setAttribute('href',m.tex);i.setAttribute('width',m.tw);i.setAttribute('height',m.th);i.setAttribute('preserveAspectRatio','none');p.append(i);defs.append(p)}}
}
function loadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}
function toJpeg(img,w,h,turn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);if(turn){x.translate(w,0);x.rotate(Math.PI/2)}x.drawImage(img,0,0,turn?h:w,turn?w:h);return c.toDataURL('image/jpeg',.86)}

const average=img=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(img,0,0,32,32);const d=x.getImageData(0,0,32,32).data;return'#'+[0,1,2].map(i=>{let s=0;for(let j=i;j<d.length;j+=4)s+=d[j];return Math.round(s/1024).toString(16).padStart(2,'0')}).join('')};

// ---------- Dibujo de frente ----------
function draw(){
  const sv=$('front'),w=sv.clientWidth,h=sv.clientHeight;if(!w||!h)return;syncTex();
  const E=R.ext,TW=E.x1-E.x0,k=Math.min((w-96)/TW,(h-78)/E.y1),ox=(w-TW*k)/2+14,fl=h-38,X=x=>ox+(x-E.x0)*k,Y=y=>fl-y*k,sq=cur()[1],seen=q=>q.k==='open'||(q.k==='door'&&opened);K=k;
  for(const p of $('defs').children)p.setAttribute('patternTransform',`translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g==='x'?' rotate(90)':''}`);
  const mb=M(S.cb),mf=M(S.cf),fill=(m,g)=>m.tex?`url(#t-${m.id}-${g})`:m.color;
  const r=(x,y,ww,hh,f,o='')=>`<rect x="${X(x).toFixed(1)}" y="${Y(y+hh).toFixed(1)}" width="${Math.max(0,ww*k).toFixed(1)}" height="${Math.max(0,hh*k).toFixed(1)}" fill="${f}" ${o}/>`;
  let o=`<rect x="0" y="${fl-1}" width="${w}" height="60" fill="var(--floor)"/>`+r(0,0,S.W,S.H,fill(mb,'y'))+r(0,0,S.W,S.H,'#000','opacity=".38"');
  const st='stroke="#0000004d" stroke-width="1"';
  R.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d).forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(mb,b.g),st));
  R.boxes.filter(b=>b.mat==='l').forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(M(S.cl||S.cf),b.g),st));
  R.boxes.filter(b=>b.inner).forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(mb,b.g),st));
  R.boxes.filter(b=>b.mat==='m').forEach(b=>o+=r(b.x,b.y,b.w,b.h,'#dfe3ea',st));
  R.boxes.filter(b=>b.mat==='f').forEach(b=>{
    if(opened){o+=r(b.x,b.y,b.w,b.h,fill(mf,b.g),`fill-opacity=".22" stroke="#fff" stroke-dasharray="5 4"`);return}
    o+=r(b.x,b.y,b.w,b.h,fill(mf,b.g),st);
    if(mf.veta&&!mf.tex)for(let i=1;i<5;i++)o+=b.g==='y'?r(b.x+b.w*i/5,b.y+4,1/k,b.h-8,'#0000001c'):r(b.x+4,b.y+b.h*i/5,b.w-8,1/k,'#0000001c');
    if(b.nopull)return;const hd=handle(b);o+=r(hd.x,hd.y,hd.w,hd.h,dark(mf.color)?'#e9e9ec':'#22252e');
  });
  R.cols.forEach((c,ci)=>c.zones.forEach((q,zi)=>{const on=ci===sel.c&&zi===sel.z;
    o+=r(q.x,q.y,q.w,q.h,'transparent',`class="z" data-c="${ci}" data-z="${zi}" ${on?'stroke="#ffd23f" stroke-width="4"':''}`)}));
  const q=zone(),vis=seen(sq)&&q.pos?.length;
  const pill=(tx,yy)=>{const tw=tx.length*7.4+14;return`<g pointer-events="none"><rect x="${X(q.x+q.w/2)-tw/2}" y="${Y(yy)-12}" width="${tw}" height="24" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${X(q.x+q.w/2)}" y="${Y(yy)+5}">${tx}</text></g>`};
  if(vis){
    const ed=[-S.t,...q.pos.slice().sort((a,b)=>a-b),q.h1],gap=ed.slice(1).map((e,i)=>({lo:ed[i]+S.t,hi:e}));
    q.pos.forEach((p,i)=>{const cy=Y(q.y1+p+S.t/2),hh=clamp(Math.min(...gap.map(g=>g.hi-g.lo))*k+S.t*k,[14,36]),cx=X(q.x+q.w/2);
      o+=`<rect x="${cx-15}" y="${cy-5}" width="30" height="10" rx="5" fill="#ffd23f" stroke="#141a33" pointer-events="none"/><rect class="g" data-s="${i}" x="${X(q.x)}" y="${cy-hh/2}" width="${q.w*k}" height="${hh}" fill="transparent"/>`});
    if(drag){const p=q.pos[drag.i];for(const g of gap)if(Math.abs(g.hi-p)<1||Math.abs(g.lo-p-S.t)<1)o+=pill(Math.round(g.hi-g.lo)+' mm',q.y1+(g.lo+g.hi)/2)}
    else{const g=gap.reduce((a,b)=>b.hi-b.lo>a.hi-a.lo+1?b:a);o+=pill(`${q.w} × ${q.h}`,q.y1+(g.lo+g.hi)/2)}
  }else o+=pill(`${q.w} × ${q.h}`,q.y+q.h/2);
  const ln=(a,b,c,d)=>`<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="1.5"/>`,yb=fl+13,xl=X(E.x0)-14;
  o+=ln(X(E.x0),yb,X(E.x1),yb)+ln(X(E.x0),yb-5,X(E.x0),yb+5)+ln(X(E.x1),yb-5,X(E.x1),yb+5)+`<text x="${X((E.x0+E.x1)/2)}" y="${yb+17}">${TW} mm de ancho${TW>S.W?' con forro':''}, ${S.D} de fondo</text>`;
  o+=ln(xl,Y(0),xl,Y(E.y1))+ln(xl-5,Y(0),xl+5,Y(0))+ln(xl-5,Y(E.y1),xl+5,Y(E.y1))+`<text transform="translate(${xl-8} ${Y(E.y1/2)}) rotate(-90)">${E.y1} mm</text>`;
  if(S.cols.length>1)R.cols.forEach(c=>o+=`<text x="${X(c.x+c.w/2)}" y="${Y(E.y1)-8}">${c.w}</text>`);
  sv.innerHTML=o;
}
function handle(b,H=S.H){ // tirador, visto de frente
  if(b.flap){const w=Math.min(180,b.w*.4);return{x:b.x+(b.w-w)/2,w,h:12,y:b.flap>0?b.y+Math.min(32,b.h*.2):b.y+b.h-12-Math.min(32,b.h*.2)}}
  if(b.door){const h=Math.min(160,b.h*.4),up=b.y+b.h/2>H*.5;return{x:b.door>0?b.x+b.w-44:b.x+32,w:12,h,y:b.h>1200?clamp(1000-h/2,[b.y+40,b.y+b.h-h-40]):up?b.y+40:b.y+b.h-h-40}}
  const w=Math.min(180,b.w*.4);return{x:b.x+(b.w-w)/2,y:b.y+b.h/2-6,w,h:12};
}
$('front').addEventListener('click',e=>{const d=e.target.dataset;if(d.c===undefined)return;sel={c:+d.c,z:+d.z};tab='d';draw();panel()});
// Arrastrar repisas: de 5 en 5 mm, sin cruzar a sus vecinas.
const own=q=>{const g=zone();if(q.sp.length!==q.s)q.sp=g.pos.map(Math.round);return g};
$('front').addEventListener('pointerdown',e=>{const i=e.target.dataset.s;if(i===undefined||drag)return;e.preventDefault();drag={i:+i,id:e.pointerId,y:e.clientY,p:zone().pos[i]};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=drag.y-e.clientY;if(!drag.on&&Math.abs(dy)<3)return;drag.on=true;
  const q=cur()[1],g=own(q),i=drag.i,lo=i?q.sp[i-1]+S.t+20:20,hh=i<q.s-1?q.sp[i+1]-S.t-20:g.h1-S.t-20;
  if(hh<lo)return;q.sp[i]=clamp(Math.round((drag.p+dy/K)/5)*5,[lo,hh]);refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!drag||e.pointerId!==drag.id)return;const m=drag.on;drag=null;draw();if(m){panel();commit()}});
const ro=new ResizeObserver(()=>{draw();if(is3)size3()});ro.observe($('view'));

// ---------- 3D ----------
let T=null,cam={a:.6,p:.28,r:1,t:[0,0,0]},solids=[],moving=false;
// Cuánto está abierta cada puerta o cajón: v = ahora, to = destino (0 cerrado, 1 abierto)
let mov=new Map(),movOf=-1,raf=0;
const amt=k=>{if(!mov.has(k))mov.set(k,{v:0,to:+opened});return mov.get(k)},ez=v=>v*v*(3-2*v);
// Posición de una pieza abierta en la proporción a. La bisagra mete la hoja hacia el hueco y, pasados 90°, la adelanta
function pose(b,a){
  if(!b.door&&!b.flap)return{x:b.x,y:b.y,z:b.z+(b.slide||0)*a,piv:null};
  const th=b.deg*Math.PI/180*a,s=(b.sh||0)*Math.sin(Math.min(th,Math.PI/2)),z=b.z+(b.thr?b.d*(th<Math.PI/2?Math.min(1,4*Math.sin(th)):1):b.ov?b.d*Math.max(0,-Math.cos(th)):0),pz=z+(b.ov?0:b.d);
  if(b.door){const x=b.x+b.door*s;return{x,y:b.y,z,piv:{x:b.door>0?x:x+b.w,z:pz,a:-b.door*th}}}
  const y=b.y-b.flap*s;return{x:b.x,y,z,piv:{ax:'x',y:b.flap>0?y+b.h:y,z:pz,a:-b.flap*th}};
}
const knob=b=>{const h=handle(b);return{ox:h.x-b.x,oy:h.y-b.y,w:h.w,h:h.h}};
// Piezas que se mueven juntas: hoja o frente con su tirador, y la caja del cajón como un solo bloque
let units=[],fixed=[],frame=0;
function makeUnits(){
  const m=new Map();fixed=R.boxes.filter(b=>b.mat==='l');
  for(const b of R.boxes){if(!b.mv)continue;let u=m.get(b.mv);if(!u)m.set(b.mv,u={id:b.mv,zone:b.mv.slice(1).replace(/-\d+$/,''),door:b.mv[0]==='p',main:null,box:null});
    if(b.door||b.flap||b.front||b.inner)u.main=b;else if(!u.box)u.box={...b};else{const q=u.box;for(const[k,l]of[['x','w'],['y','h'],['z','d']]){const e=Math.max(q[k]+q[l],b[k]+b[l]);q[k]=Math.min(q[k],b[k]);q[l]=e-q[k]}}}
  units=[...m.values()].sort((a,b)=>a.door-b.door);
}
function shapes(u,v){
  const a=ez(v),b=u.main,p=pose(b,a),L=[{...b,...p}];
  if(b.mat==='f'&&!b.nopull){const k=knob(b);L.push({x:p.x+k.ox,y:p.y+k.oy,z:p.z+b.d,w:k.w,h:k.h,d:22,piv:p.piv})}
  if(u.box)L.push({...u.box,...pose(u.box,a)});return L;
}
function blocker(u,v){
  const L=shapes(u,v);if(fixed.some(f=>L.some(s=>Vista3D.hit(s,f))))return true;
  return units.find(o=>o!==u&&(o.cur??=shapes(o,amt(o.id).v)).some(f=>L.some(s=>Vista3D.hit(s,f))));
}
// Un paso de movimiento: cada pieza avanza hasta tocar algo. Un cajón empuja la puerta vecina que le estorba.
function advance(dt){
  let more=false;frame++;const put=(u,v)=>{amt(u.id).v=v;u.cur=null;more=true};
  for(const u of units){const m=amt(u.id);if(m.v===m.to||m.hold===frame)continue;
    let w=null;for(const k of[1,.5,.25,.1,.03]){const v=m.to>m.v?Math.min(m.to,m.v+dt*k):Math.max(m.to,m.v-dt*k);w=blocker(u,v);if(!w){put(u,v);break}}
    if(w&&w!==true&&!u.door&&w.door&&w.zone!==u.zone&&amt(w.id).v>.4){const o=amt(w.id),v=Math.max(.4,o.v-dt*.5);if(!blocker(w,v)){put(w,v);o.hold=frame}}
  }
  return more;
}
// Al cambiar el diseño: vuelve a colocar todo desde cerrado, sin animación
function settle(){
  if(!T)return;if(movOf!==J.cur){mov.clear();movOf=J.cur;cam.r=1;cam.t=[0,0,0]}
  makeUnits();const ids=new Set(units.map(u=>u.id));for(const k of[...mov.keys()])if(!ids.has(k))mov.delete(k);
  for(const u of units)amt(u.id).v=0;for(let i=0;i<150&&advance(.04);i++);
}
function animate(){
  if(raf)return;const t0=performance.now();let last=t0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f=now=>{raf=0;const dt=Math.min(.05,Math.max(0,now-last)/1000)/.45;last=now;let more;
    if(calm){for(let i=0;i<150&&advance(.04);i++);more=false}else{more=advance(Math.max(.01,dt));if(now-t0>4000)more=false}
    if(is3)build3();if(more&&is3)raf=requestAnimationFrame(f)};
  raf=requestAnimationFrame(f);
}
function openAll(){for(const b of R.boxes)if(b.mv)amt(b.mv).to=+opened;if(is3)animate()}
function tap3(x,y){
  const s=T?.pick(...ndc(x,y),solids,...view3()).s;if(!s?.mv)return;
  const m=amt(s.mv);m.to=m.to?0:1;
  // Al cerrar una puerta entran también los cajones que tiene detrás
  if(s.mv[0]==='p'&&!m.to){const z='n'+s.mv.slice(1).replace(/-\d+$/,'-');for(const[k,o]of mov)if(k.startsWith(z))o.to=0}
  $('msg3').hidden=true;animate();
}
function go3(){
  is3=!is3;$('v3').setAttribute('aria-pressed',is3);$('front').toggleAttribute('hidden',is3);$('gl').hidden=!is3;$('msg3').hidden=$('tools3').hidden=!is3;
  if(!is3){draw();return}
  try{T??=new Vista3D($('gl'));$('msg3').textContent='Toca una puerta o un cajón para abrirlo. Con dos dedos acercas y mueves.';settle();build3();size3()}
  catch{is3=false;$('v3').setAttribute('aria-pressed',false);$('front').removeAttribute('hidden');$('gl').hidden=$('tools3').hidden=true;$('msg3').textContent='Este dispositivo no pudo abrir la vista 3D.';draw()}
}
function build3(){
  if(!T)return;syncTex();const L=solids=[],look=m=>{const i=IMG.get(m.id)?.img;return{color:m.color,img:i?.complete&&i.naturalWidth?i:null,tw:m.tw,th:m.th}},lk={b:look(M(S.cb)),f:look(M(S.cf)),l:look(M(S.cl||S.cf)),k:{color:FONDO},m:{color:'#dfe3ea'}};
  for(const b of R.boxes){
    const p=b.mv?pose(b,ez(amt(b.mv).v)):{piv:null};L.push({...b,...lk[b.mat],...p});
    if(b.mat==='f'&&!b.nopull){const k=knob(b);L.push({x:p.x+k.ox,y:p.y+k.oy,z:p.z+b.d,w:k.w,h:k.h,d:22,color:dark(M(S.cf).color)?'#d9dade':'#22252e',g:'y',piv:p.piv,mv:b.mv})}
  }
  T.build(L,[S.W/2,S.D/2,Math.max(S.W,S.H)*1.1,'#1f3a99']);render3();
}
const view3=()=>{const E=R.ext;return[[(E.x0+E.x1)/2+cam.t[0],E.y1/2+cam.t[1],E.d/2+cam.t[2]],Math.hypot(E.x1-E.x0,E.y1,S.D)/2,cam]},render3=()=>{T?.render(...view3());$('center').disabled=cam.r===1&&cam.t.every(v=>!v)};
const ndc=(x,y)=>{const r=gl.getBoundingClientRect();return[(x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2]};
// El centro de la vista nunca sale del mueble, para no perderlo de vista
const hold=()=>[S.W,S.H,S.D].forEach((v,i)=>cam.t[i]=clamp(cam.t[i],[-v/2,v/2]));
function pan3(dx,dy){const r=gl.getBoundingClientRect(),s=T.shift(dx/r.width*2,-dy/r.height*2,view3()[1],cam);cam.t=cam.t.map((v,i)=>v-s[i]);hold()}
// Acerca hacia el punto del mueble que está bajo los dedos o el ratón; al alejar, vuelve poco a poco al centro
function zoom3(x,y,k){
  const r=clamp(cam.r*k,[.08,2.5]),f=r/cam.r;if(f===1)return;
  if(f<1){const[c]=view3(),p=T.pick(...ndc(x,y),solids,...view3()).p;cam.t=cam.t.map((v,i)=>v+(p[i]-c[i])*(1-f))}
  else{const g=clamp((1.1-r)/(1.1-cam.r),[0,1]);cam.t=cam.t.map(v=>cam.r>=1.1?0:v*g)}
  cam.r=r;hold();
}
const center3=()=>{cam.r=1;cam.t=[0,0,0];render3()};
function size3(){if(!T)return;const v=$('view');T.size(v.clientWidth,v.clientHeight);render3()}
const pts=new Map(),gl=$('gl');let tap=null;
gl.addEventListener('webglcontextlost',e=>{e.preventDefault();T=null;if(is3)go3()});
gl.addEventListener('contextmenu',e=>e.preventDefault());
gl.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);tap=pts.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;gl.setPointerCapture(e.pointerId)});
gl.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p||!T)return;if(tap){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return;tap=null;pts.set(e.pointerId,[e.clientX,e.clientY]);return}$('msg3').hidden=true;const two=()=>{const[a,b]=[...pts.values()];return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]};
  if(pts.size===2){const a=two();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=two();pan3(b[0]-a[0],b[1]-a[1]);zoom3(b[0],b[1],a[2]/b[2])}
  else if(pts.size>2)pts.set(e.pointerId,[e.clientX,e.clientY]);
  else if(moving||e.shiftKey||e.buttons&6){pan3(e.clientX-p[0],e.clientY-p[1]);pts.set(e.pointerId,[e.clientX,e.clientY])}
  else{cam.a-=(e.clientX-p[0])*.01;cam.p=clamp(cam.p+(e.clientY-p[1])*.01,[-.1,1.5]);pts.set(e.pointerId,[e.clientX,e.clientY])}
  render3()});
for(const n of['pointerup','pointercancel'])gl.addEventListener(n,e=>{pts.delete(e.pointerId);const t=tap;tap=null;if(n==='pointerup'&&t&&!e.button&&e.timeStamp-t.t<700)tap3(t.x,t.y)});
gl.addEventListener('wheel',e=>{e.preventDefault();if(!T)return;zoom3(e.clientX,e.clientY,Math.exp(clamp(e.deltaY,[-200,200])*.0015));render3()},{passive:false});

// ---------- Campos: data-p dice qué dato cambia ----------
// S = mueble actual, I.n = mueble n, M.id = melamina, G = taller, J = proyecto, q/c = espacio y columna elegidos
function ref(p){const a=p.split('.');let o={S,G,J,I:J.items,q:cur()[1],c:cur()[0]}[a[0]];if(a[0]==='M'||a[0]==='H'){o=a[0]==='M'?M(a[1]):HG(a[1]);a.splice(1,1)}for(const k of a.slice(1,-1))o=o[k];return[o,a[a.length-1]]}
const lim=p=>LIM[p.replace(/^([MH])\.[^.]+/,'$1').replace(/^I\.\d+/,'I')],id=p=>'i-'+p.replaceAll('.','-');
const lbl=(l,s)=>`<span>${l}${s?`<small>${s}</small>`:''}</span>`;
const num=(p,l,s='',ph='')=>{const[o,k]=ref(p),z=/^(q\.(h|ih|hn|rw)|c\.w)$|price$|\.pr\.|rate$|extra$|hrs$/.test(p)&&!o[k];return`<label class="f">${lbl(l,s)}<input type="text" inputmode="decimal" autocomplete="off" id="${id(p)}" data-p="${p}" value="${z?'':o[k]}" placeholder="${ph||(z?0:'')}"></label>`};
const txt=(p,l,s='',area=0,ph='')=>{const[o,k]=ref(p);return`<label class="f w">${lbl(l,s)}${area?`<textarea rows="3" id="${id(p)}" data-p="${p}" data-t placeholder="${ph}">${esc(o[k])}</textarea>`:`<input type="text" id="${id(p)}" data-p="${p}" data-t value="${esc(o[k])}" placeholder="${ph}">`}</label>`};
const pick=(p,l,list,s='')=>{const[o,k]=ref(p);return`<label class="f">${lbl(l,s)}<select id="${id(p)}" data-p="${p}">${list.map(([v,n])=>`<option value="${v}"${v==o[k]?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`};
const chk=(p,l,s='')=>{const[o,k]=ref(p);return`<label class="f">${lbl(l,s)}<input type="checkbox" id="${id(p)}" data-p="${p}"${o[k]?' checked':''}></label>`};
const step=(a,l,v)=>`<div class="f"><span>${l}</span><span class="st"><button data-a="${a}-" aria-label="Menos: ${l}">−</button><b>${v}</b><button data-a="${a}+" aria-label="Más: ${l}">+</button></span></div>`;
const seg=(a,list,v)=>`<div class="seg">${list.map(([k,n])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k==v}">${n}</button>`).join('')}</div>`;
const btn=(a,t,v='',o='')=>`<button data-a="${a}" data-v="${v}" ${o}>${t}</button>`,off=c=>c?' disabled':'';
const say=()=>`<p class="mut" role="status">${full?'No queda espacio en este navegador: los últimos cambios no se están guardando. Descarga una copia y quita alguna textura o proyecto.':esc(note)}</p>`;
const canSave=()=>dl||!window.claude?.use,noSave='<p class="mut">En esta vista no se pueden descargar archivos.</p>';
const mats=()=>G.mats.map(m=>[m.id,m.name]);

// ---------- Diseño ----------
const warns=(L=[R])=>{const w=(r,t,c)=>r[t].map(x=>`<li class="${c}">${L.length>1?esc(J.items[L.indexOf(r)].name)+'. ':''}${x}</li>`).join('');const h=L.map(r=>w(r,'err','e')).join('')+(L.length>1?'':w(L[0],'warn',''));return h?`<ul class="warn">${h}</ul>`:''};
function shelves(q,g){
  if(!q.s)return'';
  return`<p class="mut">${q.k==='door'&&!opened?'Pulsa Abrir para ver las repisas y arrástralas':'Arrastra las repisas en el dibujo'}, o escribe su altura: el espacio libre desde ${q.k==='door'&&q.i?'la repisa que cubre los cajones':'la base'} hasta la repisa.</p>`+
  g.pos.map((p,i)=>`<div class="f"><label for="i-q-sp-${i}">Altura de la repisa ${i+1} (mm)${q.s>1&&(!i||i===q.s-1)?`<small>${i?'La de más arriba':'La de más abajo'}</small>`:''}</label><span class="st"><input type="text" inputmode="numeric" autocomplete="off" id="i-q-sp-${i}" data-p="q.sp.${i}" value="${Math.round(p)}"><button data-a="delS" data-v="${i}" aria-label="Quitar la repisa ${i+1}">✕</button></span></div>`).reverse().join('')+
  `<div class="row">${btn('even','Repartir por igual')}</div>`;
}
const boxInfo=()=>{const g=zone();return g.bw>0?`La caja mide ${g.bw} mm de ancho por fuera, y la trasera ${Math.max(0,g.bw-2*S.t)} mm.`:''},rails=()=>num('q.rw','Ancho del riel (mm)','Por lado. Vacío = el del taller',G.hw.rail)+`<p class="mut" id="binfo">${boxInfo()}</p>`;
const linfo=()=>{const E=R.ext;return`Con forro, el mueble mide ${E.x1-E.x0} × ${E.y1} mm. Las hojas tienen ${Math.round(R.ld)} mm de fondo. Atorníllalas desde dentro del cuerpo con tornillos de ${Math.floor((2*S.t-5)/5)*5} mm como máximo, para que no asomen.`};
const joinY=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a[a.length-1]:String(a[0]??'');
const lift=g=>!g.ns?'':g.q==='up'?` Lleva ${g.ns} ${g.ns>1?'pistones o elevadores':'pistón o elevador'}. Factor de potencia (alto × peso): ${g.lf}. Con pistones, entre ${Math.ceil(g.lf/180)*10} y ${Math.ceil(g.lf/90)*10} N en total, según dónde se fijen; elige con la tabla del fabricante.`:` Lleva ${g.ns} ${g.ns>1?'compases':'compás'} con freno para sostenerla abierta a 90°.`;
const hinfo=g=>g.hp?`Montaje: ${joinY(g.mt.map(m=>`${MOUNT[m][0]} (${MOUNT[m][1]})`))}. Cada hoja pesa unos ${Math.round(g.kg)} kg. ${g.ns?`Perforado desde el borde izquierdo: ${joinY(g.hp)} mm.`:`Alturas de perforado desde abajo: ${joinY(g.hp)} mm.`}${lift(g)}${HG(g.hg).push?' Se abre empujando, sin tirador.':''}${HG(g.hg).zero&&!g.ns?(g.zn?' Aquí la puerta no despeja del todo el hueco, por la puerta o el cajón de al lado, o por ir dentro del cuerpo: los cajones interiores sí llevan suplemento en ese lado.':' Los cajones interiores no necesitan suplemento.'):''}`:'';
function pDesign(){
  const[c,q]=cur(),g=zone(),n=J.items.length;
  return`<div class="chips" role="group" aria-label="Muebles del proyecto">${J.items.map((s,i)=>btn('item',esc(s.name)+(s.q>1?` × ${s.q}`:''),i,`aria-pressed="${i===J.cur}"`)).join('')}${btn('adding','+ Mueble')}</div>
  ${adding?`<div class="box"><p>Elige con qué empezar. Se suma al proyecto.</p><div class="row">${Object.keys(PRESETS).map(x=>btn('addI',x,x)).join('')}</div></div>`:''}
  <div class="add">${btn('addS','+ Repisa')}${btn('addP','+ Puerta')}${btn('addC','+ Cajón')}${btn('addD','+ División')}</div>
  <p class="mut">Se añade en el espacio marcado en amarillo. Toca otro espacio del dibujo para cambiarlo.</p><div id="warns">${warns()}</div>
  <h2>Columna ${sel.c+1}, espacio ${sel.z+1}</h2>
  ${seg('k',[['open','Abierto'],['door','Puerta'],['drawer','Cajones']],q.k)}
  ${q.k==='drawer'?step('n','Cajones',q.n)+rails():step('s','Repisas interiores',q.s)+shelves(q,g)}
  ${q.k==='door'?`<div class="f w"><span>Se abre</span>${seg('dir',[['side','De lado'],['up','Hacia arriba'],['down','Hacia abajo']],q.dir)}</div>`+(q.dir==='side'?`<div class="f"><span>Hojas</span>${seg('d',[[1,'Una'],[2,'Dos']],q.d)}</div>`:'')+(q.d===1&&q.dir==='side'?`<div class="f"><span>Lado de las bisagras</span>${seg('side',[['l','Izquierda'],['r','Derecha']],q.side)}</div>`:'')+pick('q.hg','Bisagra',[['',`La del taller (${HG('').name})`],...G.hinges.map(h=>[h.id,h.name])])+num('q.hn','Bisagras por hoja','Vacío = automático',g.hn)+`<p class="mut" id="hinfo">${hinfo(g)}</p>`+(q.dir==='side'?step('i','Cajones detrás de la puerta',q.i):'')+(q.i?num('q.ih','Alto total de esos cajones (mm)','Vacío = automático',g.ih)+rails():''):''}
  ${q.k!=='drawer'?chk('q.rod','Barra para colgar'):''}
  ${num('q.h','Alto del espacio (mm)','Vacío = automático',g.h)}${num('c.w','Ancho de la columna (mm)','Vacío = automático',R.cols[sel.c].w)}
  <div class="row">${btn('split','Dividir en dos')}${btn('up','Subir','',off(!sel.z))}${btn('down','Bajar','',off(sel.z===c.zones.length-1))}${btn('delZ','Quitar espacio','',off(c.zones.length<2))}${btn('dupC','Duplicar columna')}${btn('delC','Quitar columna','',off(S.cols.length<2))}</div>
  <h2>Medidas de ${esc(S.name)}</h2>
  ${num('S.W','Ancho (mm)')}${num('S.H','Alto (mm)')}${num('S.D','Profundidad (mm)',G.hw.door==='inset'?'Con las puertas, que van dentro del cuerpo':'Sin contar el espesor de las puertas')}${num('S.z','Zócalo (mm)','0 = sin zócalo')}<div class="f w">${lbl('Techo','La altura total no cambia')}${seg('top',[['in','Entre los costados'],['over','Encima de los costados']],S.top)}</div>${num('S.q','Cuántos muebles iguales')}
  <div class="row">${btn('dupI','Duplicar mueble')}${btn('delI','Quitar mueble','',off(n<2))}</div>
  <h2>Melamina</h2>
  ${pick('S.cb','Cuerpo',mats())}${pick('S.cf','Puertas y frentes',mats())}
  <div class="row">${btn('goM','Editar o añadir melaminas')}</div>
  <h2>Forro exterior</h2><p class="mut">Una hoja de melamina por fuera del cuerpo, del piso hasta arriba, atornillada al costado o al techo.</p>
  ${chk('S.ll','Lado izquierdo')}${chk('S.lr','Lado derecho')}${chk('S.lt','Arriba')}
  ${S.ll||S.lr||S.lt?pick('S.cl','Melamina del forro',[['','La de las puertas'],...mats()])+(G.hw.door==='inset'?'':chk('S.lc','Tapar el canto de las puertas','El forro llega hasta la cara de las puertas'))+`<p class="mut" id="linfo">${linfo()}</p>`:''}
  <h2>Tablero y fondo</h2>${chk('S.fv','Veta vertical en frentes de cajón y puertas abatibles')}${num('S.t','Espesor del tablero (mm)','Lo habitual es 15 o 18')}${num('S.b','Espesor del fondo (mm)')}
  <h2>Proyectos</h2>${txt('J.name','Nombre del proyecto')}
  <div class="row">${btn('save','Guardar proyecto')}${btn('newJ','Empezar otro')}${canSave()?btn('exp','Descargar'):''}${btn('imp','Abrir archivo')}</div>
  ${Object.keys(saved).map((n,i)=>`<div class="f"><span>${esc(n)}<small>${saved[n].items.length} mueble${saved[n].items.length>1?'s':''}</small></span><span>${btn('load','Abrir',i)} ${btn('del','Borrar',i)}</span></div>`).join('')}
  ${note||full?say():'<p class="mut">Se guardan solo en este navegador. Para conservarlos, descarga el proyecto.</p>'}`;
}
// ---------- Cortes ----------
const edges=p=>{const a=[p.el&&`${p.el} largo${p.el>1?'s':''}`,p.ea&&`${p.ea} ancho${p.ea>1?'s':''}`].filter(Boolean);return p.el===2&&p.ea===2?'canto en los 4 lados':a.length?'canto en '+a.join(' y '):'sin canto'};
function pCuts(){
  const{Q,P}=plan(),many=J.items.length>1,np=Q.parts.reduce((a,p)=>a+p.q,0);
  return`<h2>Lista de cortes: ${np} piezas</h2>${warns(Q.items.length>1?Q.items:[R])}<p class="mut">Medidas en mm. El largo sigue la veta. ${G.cut.canto?`Ya descuentan el canto de ${mm(G.cut.canto)} mm.`:'No descuentan el canto.'}</p>
  <div class="row">${btn('copy','Copiar lista')}${canSave()?btn('csv','Descargar CSV'):''}</div>
  ${canSave()?`<h2>Etiquetas</h2><p class="mut">Una por pieza, con su número, medidas y lados con canto.</p>${seg('lab',[['a4','Hoja A4, 24 de 70 × 37'],['roll','Rollo de 80 × 50']],lab)}<div class="row">${btn('labels',`Descargar ${np} etiquetas (PDF)`,'','class="big"')}</div>`:noSave}${say()}
  ${P.map(g=>`<h2>${esc(nameOf(g))}</h2><table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${Q.parts.filter(p=>p.mat===g.mat&&p.th===g.th).map(p=>`<tr><td>${p.id}</td><td>${p.name}<small>${many?esc(J.items[p.it].name)+', ':''}${edges(p)}</small></td><td class="n">${p.q}</td><td class="n"><b>${mm(p.cL)} × ${mm(p.cA)}</b></td></tr>`).join('')}</tbody></table>`).join('')}${drillHTML(Q)}`;
}
// Hojas iguales de cada mueble, con las alturas de sus bisagras
const sideOf=o=>o.dir==='up'?'se abre hacia arriba, bisagras en el borde superior':o.dir==='down'?'se abre hacia abajo, bisagras en el borde inferior':`bisagras a la ${o.left?'izquierda':'derecha'}`,fromOf=o=>o.dir==='side'?'':' desde la izquierda';
function drillRows(Q){
  const L=[];Q.items.forEach((R,it)=>R.doors.forEach(o=>{const k=[it,o.dir,o.L,o.A,o.hg,o.mt,o.left,o.pos].join('|'),r=L.find(x=>x.k===k);r?r.n+=J.items[it].q:L.push({...o,k,it,n:J.items[it].q,id:Q.parts.find(p=>p.it===it&&p.name===o.pn[0]&&p.L===o.pn[1]&&p.A===o.pn[2])?.id})}));return L;
}
const drillHTML=Q=>{const L=drillRows(Q);return L.length?`<h2>Perforado de puertas</h2><p class="mut">Del borde inferior de la hoja al centro de la cazoleta. En las que abren hacia arriba o abajo, desde el borde izquierdo, vista de frente. La distancia al borde de las bisagras depende del modelo: usa la de la ficha.</p><table><thead><tr><th>N.º</th><th>Hoja</th><th class="n">Cant.</th></tr></thead><tbody>${L.map(o=>`<tr><td>${o.id}</td><td>${o.L} × ${o.A}, ${sideOf(o)}<small>${J.items.length>1?esc(J.items[o.it].name)+'. ':''}${esc(HG(o.hg).name)}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}</small><b>A ${joinY(o.pos)} mm${fromOf(o)}</b></td><td class="n">${o.n}</td></tr>`).join('')}</tbody></table>`:''};
// ---------- Tableros ----------
function sheetsHTML(P){let nr=0;return P.map(g=>{
  const c=g.mat==='fondo'?FONDO:M(g.mat).color,ink=dark(c)?'#fff':'#141a33',nn=g.sheets.filter(s=>!s.off).length,no=g.sheets.length-nn;let i=0;
  return`<h2>${esc(nameOf(g))}: ${nn} tablero${nn===1?'':'s'}${no?` y ${no} retazo${no>1?'s':''}`:''}</h2>${g.bad.length?`<p style="color:var(--bad)">No caben en el tablero: pieza ${g.bad.join(', ')}. Usa un tablero más grande${g.mat!=='fondo'&&M(g.mat).veta?' o quita la veta de esta melamina en Taller':''}.</p>`:''}`+g.sheets.map(s=>`<p class="mut">${s.off?'Retazo':`Tablero ${++i}`} de ${mm(s.L)} × ${mm(s.A)}: ${fmt(s.put.reduce((a,p)=>a+p.l*p.a,0)/s.L/s.A*100)} % usado${s.rest.length?`. Sobran ${s.rest.map(r=>`${r.l} × ${r.a}`).join(', ')}`:''}</p><svg class="sh" viewBox="0 0 ${s.L} ${s.A}" role="img" aria-label="Plano de corte">${s.put.map(p=>{const f=Math.min(100,p.a*.8,p.l*.4),big=p.l>520&&p.a>190;return`<rect x="${p.x}" y="${p.y}" width="${p.l}" height="${p.a}" fill="${c}" stroke="#141a33" stroke-width="5"/><text x="${p.x+p.l/2}" y="${p.y+p.a/2+(big?-8:f*.35)}" font-size="${big?100:f}" font-weight="700" text-anchor="middle" fill="${ink}">${p.id}</text>${big?`<text x="${p.x+p.l/2}" y="${p.y+p.a/2+78}" font-size="74" text-anchor="middle" fill="${ink}">${mm(p.l)} × ${mm(p.a)}</text>`:''}`}).join('')}${s.rest.map(r=>`<rect x="${r.x+6}" y="${r.y+6}" width="${r.l-12}" height="${r.a-12}" fill="none" stroke="#3558cc" stroke-width="8" stroke-dasharray="40 24"/>`).join('')}</svg>`).join('')}).join('')}
function pSheets(){
  const{Q,P}=plan(),nr=P.reduce((a,g)=>a+g.sheets.reduce((b,s)=>b+s.rest.length,0),0),uo=P.reduce((a,g)=>a+g.sheets.filter(s=>s.off).length,0);
  return`<h2>Plano de corte del proyecto</h2><p class="mut">Reúne las piezas de todos los muebles. Cada número es el de la lista de cortes. Lo punteado son retazos que se pueden guardar. Es una propuesta: confírmala con quien corte.</p>
  ${J.frozen?`<div class="warn" style="padding-left:14px">Proyecto cortado el ${esc(J.frozen.date)}. El plano quedó fijo.${J.frozen.sig!==Q.sig?' <span class="e">El diseño cambió después de cortar.</span>':''}<div class="row">${btn('thaw','Volver a calcular')}</div><span class="mut">Los retazos guardados no se deshacen; revísalos en Taller.</span></div>`:
  `<div class="row">${btn('cutdone',`Ya corté: ${nr?`guardar ${nr} retazo${nr>1?'s':''}`:'cerrar el plano'}${uo?` y descontar ${uo}`:''}`)}${canSave()?btn('pdfcut','Descargar plano (PDF)'):''}</div>`}${J.frozen&&canSave()?`<div class="row">${btn('pdfcut','Descargar plano (PDF)')}</div>`:''}${say()}<div id="out">${sheetsHTML(P)}</div>`;
}
// ---------- Precio ----------
function costOut(){
  const{Q,P,C}=plan(),b=G.biz,t=C.tot,miss=C.boards.some(x=>x.n&&!x.price)||(t.edge&&!G.pr.c)||Object.keys(t.ht).some(k=>!HG(k.split('|')[0]).price)||(t.push&&!G.pr.e)||(t.lift&&!G.pr.l)||(t.stay&&!G.pr.b)||(C.nslide&&!G.pr.s)||(t.pull&&!G.pr.j);
  return`<p class="tot">${money(C.total)}</p><p class="mut">${b.tax?`Precio al cliente con ${esc(b.taxn)} de ${fmt(b.tax,b.tax%1?1:0)} %.`:'Precio al cliente, sin impuestos.'}</p>${miss?'<ul class="warn"><li class="e">Faltan precios de materiales, así que el total está incompleto.</li></ul>':''}
  <div class="sum"><span>Tableros</span><span class="n">${money(C.mat)}</span><span>Herrajes y canto</span><span class="n">${money(C.hw)}</span><span>Mano de obra</span><span class="n">${money(C.lab)}</span><b>Costo</b><b class="n">${money(C.cost)}</b><span>Ganancia, ${fmt(b.margin,b.margin%1?1:0)} % sobre el costo</span><span class="n">${money(C.profit)}</span>${J.extra?`<span>Transporte e instalación</span><span class="n">${money(J.extra)}</span>`:''}${b.tax?`<span>${esc(b.taxn)}</span><span class="n">${money(C.tax)}</span>`:''}</div>
  <p class="mut">Para comprar: ${[...C.boards.map(x=>x.n&&`${x.n} tablero${x.n>1?'s':''} de ${esc(nameOf(x))}`),t.edge&&`${Math.ceil(t.edge)} m de canto (con 10 % extra)`,...Object.entries(t.ht).map(([k,n])=>{const[h,m]=k.split('|');return`${n} bisagras ${esc(HG(h).name)}, ${MOUNT[m][0]}s`}),t.push&&`${t.push} pulsador${t.push>1?'es':''} de apertura`,t.lift&&`${t.lift} ${t.lift>1?'pistones o elevadores':'pistón o elevador'}`,t.stay&&`${t.stay} ${t.stay>1?'compases':'compás'} con freno`,...Object.entries(t.slide).map(([l,n])=>`${n} par${n>1?'es':''} de correderas de ${l} mm`),t.pull&&`${t.pull} tiradores`,t.rod&&`${t.rod} barra${t.rod>1?'s':''} con soportes`,t.pin&&`${t.pin} soportes de repisa`,`unos ${t.screw} tornillos`].filter(Boolean).join(', ')}.</p>`;
}
function pCost(){
  const{C}=plan(),t=C.tot,seen=new Set();
  return`<h2>Presupuesto</h2><div id="out">${costOut()}</div>
  ${canSave()?`<div class="row">${btn('quote','Descargar presupuesto (PDF)','','class="big"')}</div>`:noSave}${say()}<p class="mut">El PDF muestra al cliente el precio de cada mueble. No incluye tus costos ni tu ganancia.</p>
  ${txt('J.client','Cliente','Nombre y contacto')}${txt('J.num','Número de presupuesto')}
  <h2>Mano de obra y ganancia</h2>${J.items.map((s,i)=>num(`I.${i}.hrs`,`Horas para ${esc(s.name)}`,s.q>1?`Por cada uno; son ${s.q}`:'')).join('')}
  ${num('G.biz.rate','Precio por hora')}${num('G.biz.margin','Ganancia sobre el costo (%)')}${num('J.extra','Transporte e instalación','Se suma sin ganancia')}
  <h2>Precios de materiales</h2>${C.boards.filter(b=>!seen.has(b.mat)&&seen.add(b.mat)).map(b=>num(b.mat==='fondo'?'G.fondo.price':`M.${M(b.mat).id}.price`,`Tablero de ${b.mat==='fondo'?'fondo':esc(M(b.mat).name)}`,'Por tablero entero')).join('')}
  ${num('G.pr.c','Canto','Por metro')}${[...new Set(Object.keys(t.ht).map(k=>HG(k.split('|')[0]).id))].map(h=>num(`H.${h}.price`,`Bisagra ${esc(HG(h).name)}`,'Por unidad')).join('')}${t.push?num('G.pr.e','Pulsador de apertura','Por unidad'):''}${t.lift?num('G.pr.l','Pistón o elevador','Por unidad'):''}${t.stay?num('G.pr.b','Compás con freno','Por unidad'):''}${num('G.pr.s','Correderas','Por par')}${num('G.pr.j','Tirador','Por unidad')}${t.rod?num('G.pr.r','Barra con soportes','Por unidad'):''}${num('G.pr.x','Tornillería y varios','Por mueble')}
  <div class="row">${btn('goB','Logo, impuesto y condiciones')}</div>`;
}
// ---------- Taller ----------
const sw=m=>`style="background-color:${m.color}${m.tex?`;background-image:url(${m.tex})`:''}"`,used=i=>[J,...Object.values(saved)].some(j=>j.items.some(s=>s.cb===i||s.cf===i||s.cl===i));
const SHEETS=['2440x1220','2440x1830','2440x2150','2500x1830','2750x1830','2800x2070'];
const board=p=>{const[o]=ref(p+'.SL'),v=o.SL+'x'+o.SA;return`<label class="f">${lbl('Tamaño del tablero')}<select id="${id(p+'.size')}" data-p="${p}.size">${[...new Set([...SHEETS,v])].map(x=>`<option value="${x}"${x===v?' selected':''}>${x.replace('x',' × ')}</option>`).join('')}</select></label>${num(p+'.SL','Largo del tablero (mm)')}${num(p+'.SA','Ancho del tablero (mm)')}${num(p+'.price','Precio por tablero')}`};
const matEd=m=>`<div class="box"><div class="sw big" id="swbig" ${sw(m)}></div>
  ${txt(`M.${m.id}.name`,'Nombre')}<label class="f">${lbl('Color',m.tex?'Se toma de la textura. Se ve en el plano de corte y en el presupuesto':'')}<input type="color" id="${id(`M.${m.id}.color`)}" data-p="M.${m.id}.color" data-t value="${m.color}"></label>
  <div class="row">${btn('tex',m.tex?'Cambiar textura':'Cargar textura',m.id,'class="big"')}${m.tex?btn('turn','Girar textura',m.id)+btn('notex','Quitar textura',m.id):''}</div>
  <p class="mut">${m.tex?'Las líneas de la veta deben verse de arriba abajo en la imagen. Si no, gírala.':'Usa una foto del tablero tomada de frente, con luz pareja y la veta de arriba abajo.'}</p>
  ${m.tex?num(`M.${m.id}.tw`,'Ancho real de la imagen (mm)','Cuánto tablero se ve en la foto, de lado a lado'):''}
  ${chk(`M.${m.id}.veta`,'Tiene veta','No gira las piezas al cortar')}${board('M.'+m.id)}
  <div class="row">${btn('delM','Quitar melamina',m.id,off(G.mats.length<2||used(m.id)))}${btn('ed','Listo',m.id)}</div>${used(m.id)?'<p class="mut">Está en uso en un proyecto, por eso no se puede quitar.</p>':''}</div>`;
let eh=null;
const usedH=i=>G.hw.hinge===i||[J,...Object.values(saved)].some(j=>j.items.some(s=>s.cols.some(c=>c.zones.some(q=>q.hg===i))));
const hingeEd=h=>{const p='H.'+h.id;return`<div class="box">${txt(p+'.name','Nombre o modelo','Por ejemplo, la marca y la referencia')}${num(p+'.ang','Ángulo de apertura (grados)')}${pick(p+'.cup','Cazoleta',[[35,'35 mm'],[26,'26 mm']])}${num(p+'.tmin','Puerta desde (mm de espesor)')}${num(p+'.tmax','Puerta hasta (mm de espesor)')}
  ${chk(p+'.soft','Cierre suave')}${chk(p+'.push','Se abre empujando','Quita los tiradores y suma un pulsador por hoja')}${chk(p+'.zero','Protrusión cero','Al abrirse, la puerta despeja el hueco: los cajones interiores van sin suplemento, salvo junto a otra puerta o cajón')}${num(p+'.price','Precio por unidad')}
  <div class="row">${btn('delH','Quitar bisagra',h.id,off(G.hinges.length<2||usedH(h.id)))}${btn('eh','Listo',h.id)}</div>${usedH(h.id)?'<p class="mut">Está en uso, por eso no se puede quitar.</p>':''}</div>`};
const hdesc=h=>`${h.ang}°, puertas de ${h.tmin} a ${h.tmax} mm${h.soft?', cierre suave':''}${h.push?', sin tirador':''}${h.zero?', protrusión cero':''}`;
function pShop(){
  const H=G.hw;
  return`<h2 id="mats">Mis melaminas</h2><p class="mut">Toca una para cambiar su nombre, color, textura, tablero o precio.</p>${say()}
  ${G.mats.map(m=>`<button class="mat" data-a="ed" data-v="${m.id}" aria-expanded="${em===m.id}"><span class="sw" ${sw(m)}></span><span>${esc(m.name)}<br><span class="mut" style="font-weight:400">${m.tex?'Con textura, ':''}${m.SL} × ${m.SA}</span></span><span class="mut">${em===m.id?'Cerrar':'Editar'}</span></button>${em===m.id?matEd(m):''}`).join('')}
  <div class="row">${btn('addM','+ Añadir melamina','','class="big"')}</div>
  <h2>Tablero de fondo</h2>${board('G.fondo')}
  <h2>Herrajes</h2><p class="mut">Se aplican a todos los muebles. Copia los valores de la ficha de tu fabricante.</p>
  ${pick('G.hw.door','Puertas y frentes',[['over','Por fuera del cuerpo'],['inset','Dentro del cuerpo']])}
  ${num('G.hw.gap','Luz entre frentes (mm)')}${num('G.hw.rail','Ancho del riel de cajón (mm)','Por lado. Lo estándar es 12,7 (½ pulgada). La caja mide el hueco menos dos rieles')}
  ${txt('G.hw.lens','Largos de corredera que usas (mm)','Separados por comas')}${num('G.hw.rear','Espacio libre detrás del cajón (mm)')}
  ${num('G.hw.sup','Tiras de suplemento','Capas de melamina junto a la bisagra, para cajones detrás de puertas')}
  ${num('G.hw.shelf','Holgura de repisa móvil (mm)','Total, sumando los dos lados')}${num('G.hw.back','Retiro de repisa móvil (mm)','Lo que queda más atrás que el borde')}
  <h2>Bisagras</h2><p class="mut">Son bisagras de cazoleta con valores orientativos. Ajústalos con la ficha de la tuya, o añade tus modelos.</p>
  ${pick('G.hw.hinge','La que usas normalmente',G.hinges.map(h=>[h.id,h.name]),'En cada puerta puedes elegir otra')}
  ${G.hinges.map(h=>`<button class="mat" style="grid-template-columns:minmax(0,1fr) auto" data-a="eh" data-v="${h.id}" aria-expanded="${eh===h.id}"><span>${esc(h.name)}<br><span class="mut" style="font-weight:400">${hdesc(h)}</span></span><span class="mut">${eh===h.id?'Cerrar':'Editar'}</span></button>${eh===h.id?hingeEd(h):''}`).join('')}
  <div class="row">${btn('addH','+ Añadir bisagra')}</div>
  <h2>Corte</h2>${num('G.cut.kerf','Ancho de la sierra (mm)')}${num('G.cut.trim','Refilado del borde (mm)')}${pick('G.cut.canto','Descontar canto',[[0,'No (canto delgado)'],[1,'1 mm'],[2,'2 mm']])}
  <h2>Retazos</h2><p class="mut">El plano de corte los usa antes de abrir un tablero nuevo.</p>
  ${G.off.map((o,i)=>`<div class="f"><span>${mm(o.l)} × ${mm(o.a)}${o.q>1?` (${o.q})`:''}<small>${o.mat==='fondo'?'Fondo':esc(M(o.mat).name)} ${o.t} mm</small></span>${btn('delO','Quitar',i)}</div>`).join('')||'<p>Todavía no hay retazos.</p>'}
  <div class="box"><label class="f">${lbl('Material')}<select id="o-mat">${[...mats(),['fondo','Fondo']].map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('')}</select></label>
  ${[['t','Espesor (mm)',18],['l','Largo, en el sentido de la veta (mm)',''],['a','Ancho (mm)',''],['q','Cantidad',1]].map(([k,l,v])=>`<label class="f">${lbl(l)}<input type="text" inputmode="numeric" autocomplete="off" id="o-${k}" value="${v}"></label>`).join('')}<div class="row">${btn('addO','Añadir retazo')}</div></div>
  ${num('G.cut.minL','Guardar sobrantes desde (mm de largo)')}${num('G.cut.minA','y desde (mm de ancho)')}
  <h2 id="biz">Datos para el presupuesto</h2>${G.biz.logo?`<img src="${G.biz.logo.d}" alt="Logo del taller" style="max-width:200px;max-height:90px;background:#fff;padding:6px;border-radius:6px">`:''}
  <div class="row">${btn('logo',G.biz.logo?'Cambiar logo':'Cargar logo')}${G.biz.logo?btn('nologo','Quitar logo'):''}</div>
  ${txt('G.biz.name','Nombre del taller')}${txt('G.biz.info','Dirección y contacto','',1)}${txt('G.biz.cur','Moneda','',0,'CHF, €, S/…')}${txt('G.biz.taxn','Nombre del impuesto')}${num('G.biz.tax','Impuesto (%)','0 = no aparece')}${num('G.biz.valid','Días de validez')}${txt('G.biz.terms','Condiciones','Forma de pago, plazo, garantía',1)}
  ${canSave()?`<h2>Copia de seguridad</h2><p class="mut">Guarda melaminas, texturas, herrajes, retazos y proyectos en un archivo.</p><div class="row">${btn('backup','Descargar copia')}${btn('imp','Restaurar copia')}</div>`:''}
  <h2>Versión ${APP}</h2><p class="mut">Última actualización: ${new Date(VERSION).toLocaleString('es',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}</p><p>${navigator.serviceWorker?.controller?'Guardada en este dispositivo: funciona sin internet.':'Todavía no está guardada para usarla sin internet. Déjala abierta un momento con conexión.'}</p><div class="row">${newV?btn('apply','Aplicar actualización','','class="big"'):btn('upd','Buscar actualizaciones')}</div>${newV?`<p>${news[0]?`La versión ${esc(news[0].v)} está lista.`:'Hay una versión nueva lista.'} Se aplica solo cuando la confirmes.</p>${news.length?`<ul>${news.flatMap(x=>x.c).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`:''}<p class="mut" role="status" id="updmsg"></p>
  ${prevV?back?`<div class="box"><p>¿Volver a la versión ${esc(prevV.v)}? Tus diseños se conservan, pero lo que hayas usado de las funciones nuevas puede perderse. Descarga antes una copia.</p><div class="row">${btn('goback','Volver a esa versión')}${btn('noback','Cancelar')}</div></div>`:`<div class="row">${btn('askback',`Volver a la versión ${esc(prevV.v)}`)}</div>`:''}
  ${HIST.length?`<details><summary style="padding:12px 0;font-weight:600;cursor:pointer">Historial de cambios</summary>${HIST.map(x=>`<p style="margin-bottom:0"><b>${esc(x.v)}</b> <span class="mut">${/^\d{4}-\d\d-\d\d$/.test(x.f)?new Date(x.f+'T12:00').toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}):''}</span></p><ul style="margin:4px 0 12px">${x.c.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>`:''}`;
}
function panel(){
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  const p=$('panel'),y=p.scrollTop,cx=p.querySelector('.chips')?.scrollLeft||0;p.innerHTML=({d:pDesign,c:pCuts,t:pSheets,p:pCost,g:pShop})[tab]();p.scrollTop=y;const c=p.querySelector('.chips');if(c)c.scrollLeft=cx;$('name').value=S.name;btns();
}
// Actualiza resultados sin redibujar los campos, para no perder el foco al escribir.
function live(){
  if($('warns'))$('warns').innerHTML=warns();if(tab==='p'&&$('out'))$('out').innerHTML=costOut();
  if($('i-q-h')){const z=zone();$('i-q-h').placeholder=z.h;$('i-c-w').placeholder=R.cols[sel.c].w;z.pos?.forEach((p,i)=>{const e=$('i-q-sp-'+i);if(e&&e!==document.activeElement)e.value=Math.round(p)});if($('linfo'))$('linfo').textContent=linfo();if($('binfo'))$('binfo').textContent=boxInfo();if($('hinfo')){$('hinfo').textContent=hinfo(z).replace(/&\w+;/g,'');$('i-q-hn').placeholder=z.hn}if($('i-q-ih'))$('i-q-ih').placeholder=z.ih}
}

// ---------- Archivos ----------
const fname=s=>(s.normalize('NFD').replace(/[^\w -]/g,'').trim()||'proyecto'),today=()=>new Date().toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
async function give(filename,data){
  const type=filename.endsWith('.pdf')?'application/pdf':filename.endsWith('.csv')?'text/csv':'application/json',file=new File([data],filename,{type});
  // En teléfonos y tabletas se abre el menú de compartir y guardar
  if(!dl&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});note='Archivo listo.';panel();return}catch(e){if(e.name==='AbortError'){note='';panel();return}}}
  try{if(dl)await dl.save({filename,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}note='Archivo listo.'}
  catch(e){note=e?.code==='host_unavailable'?'Esta app no puede guardar archivos. Abre la página en un navegador.':e?.code==='declined'?'No se descargó el archivo.':'No se pudo descargar. Vuelve a intentarlo.'}panel()}
const list=sep=>{const{Q}=plan(),q=v=>sep===';'?`"${String(v).replace(/^([=+@-])/,"'$1").replace(/"/g,'""')}"`:String(v).replace(/[\t\n]/g,' ');return[['N.º','Mueble','Pieza','Material','Espesor mm','Cantidad','Largo mm','Ancho mm','Cantos largos','Cantos anchos'],...Q.parts.map(p=>[p.id,J.items[p.it].name,p.name,p.mat==='fondo'?'Fondo':M(p.mat).name,p.th,p.q,mm(p.cL),mm(p.cA),p.el,p.ea])].map(r=>r.map(q).join(sep)).join('\n')};
function labelsPdf(){
  const{Q}=plan(),a4=lab==='a4',W=a4?70:80,H=a4?37:50,d=new Pdf(a4?210:80,a4?297:50),s=a4?1:1.2;let i=0;
  for(const p of Q.parts)for(let c=1;c<=p.q;c++,i++){
    const n=a4?i%24:0;if(i&&!n)d.page();const x=a4?(n%3)*70+5:5,y=a4?Math.floor(n/3)*37+4:5,w=W-10,tx=w-20*s;
    d.text(x,y+5*s,`N.º ${p.id}`,14*s,{b:true});d.text(x+w,y+5*s,`${c} de ${p.q}`,9*s,{align:'r'});
    const fs=(d.width(p.name,10,true)*s>tx?8.2:10)*s;d.text(x,y+11*s,d.fit(p.name,fs,true,tx),fs,{b:true});d.text(x,y+17*s,`${mm(p.cL)} × ${mm(p.cA)} mm`,12*s,{b:true});
    d.text(x,y+21.5*s,d.fit(`${p.mat==='fondo'?'Fondo':M(p.mat).name} ${p.th} mm`,8*s,false,tx),8*s);d.text(x,y+25.2*s,edges(p).replace(/^./,z=>z.toUpperCase()),8*s);
    d.text(x,y+29*s,d.fit(`${J.items[p.it].name}, ${J.name}`,7.5*s,false,w),7.5*s,{color:'#565d78'});
    // Croquis: los lados gruesos llevan canto
    const gx=x+w-16*s,gy=y+9.5*s,gw=16*s,gh=9*s;d.rect(gx,gy,gw,gh,{stroke:'#8a90a8',lw:.2});
    if(p.el)d.line(gx,gy+gh,gx+gw,gy+gh,1);if(p.el>1)d.line(gx,gy,gx+gw,gy,1);if(p.ea)d.line(gx,gy,gx,gy+gh,1);if(p.ea>1)d.line(gx+gw,gy,gx+gw,gy+gh,1);
  }
  return d.bytes();
}
function cutPdf(){
  const{Q,P}=plan(),d=new Pdf(297,210);let first=true;
  for(const g of P){let i=0;const n=g.sheets.filter(s=>!s.off).length;for(const s of g.sheets){if(!first)d.page();first=false;
    d.text(12,14,d.fit(`${nameOf(g)}, ${s.off?'retazo':`tablero ${++i} de ${n}`}`,16,true,170),16,{b:true});d.text(285,14,`${mm(s.L)} × ${mm(s.A)} mm`,12,{align:'r'});d.text(12,20,d.fit(`${J.name}. ${today()}. Medidas en mm, propuesta por confirmar antes de cortar.`,9,false,270),9,{color:'#565d78'});
    const k=Math.min(273/s.L,174/s.A),X=12,Yy=26,c=g.mat==='fondo'?FONDO:M(g.mat).color,ink=dark(c)?'#ffffff':'#141a33';d.rect(X,Yy,s.L*k,s.A*k,{fill:'#f1f2f8',stroke:'#141a33',lw:.3});
    for(const p of s.put){const w=p.l*k,h=p.a*k;d.rect(X+p.x*k,Yy+p.y*k,w,h,{fill:c,stroke:'#141a33',lw:.25});const f=Math.max(4,Math.min(13,h*2,w*1.2)),cx=X+(p.x+p.l/2)*k,cy=Yy+(p.y+p.a/2)*k,two=w>24&&h>10;
      d.text(cx,cy+(two?-.5:f*.12),String(p.id),f,{b:true,align:'c',color:ink});if(two)d.text(cx,cy+4,`${mm(p.l)} × ${mm(p.a)}`,8,{align:'c',color:ink})}
    for(const r of s.rest){d.rect(X+r.x*k+.6,Yy+r.y*k+.6,r.l*k-1.2,r.a*k-1.2,{stroke:'#3558cc',lw:.4,dash:true});if(r.l*k>24&&r.a*k>6)d.text(X+(r.x+r.l/2)*k,Yy+(r.y+r.a/2)*k+1,`Sobra ${r.l} × ${r.a}`,8,{align:'c',color:'#3558cc'})}
  }}
  const dr=drillRows(Q);let y=999;for(const o of dr){if(y>190){d.page();d.text(12,14,'Perforado de puertas',16,{b:true});d.text(12,20,'Hojas: alto × ancho. Medidas en mm desde el borde inferior, o desde el izquierdo si se indica, al centro de la cazoleta. La distancia al otro borde, según la ficha.',9,{color:'#565d78'});y=32}
    d.text(12,y,`N.º ${o.id}`,12,{b:true});d.text(34,y,`${o.n} hoja${o.n>1?'s':''} de ${o.L} × ${o.A}, ${sideOf(o)}`,11);d.text(285,y,`A ${joinY(o.pos)}${fromOf(o)}`,12,{b:true,align:'r'});
    d.text(34,y+5,d.fit(`${J.items[o.it].name}. ${HG(o.hg).name}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}`,9,false,240),9,{color:'#565d78'});d.line(12,y+8.5,285,y+8.5,.15,'#c9cddd');y+=15}
  return d.bytes();
}
function quotePdf(){
  const{Q,C}=plan(),b=G.biz,d=new Pdf(),L=18,Rr=192,gray='#565d78';let y=18;
  if(b.logo){const k=Math.min(48/b.logo.w,22/b.logo.h);d.image(b.logo.d,b.logo.w,b.logo.h,L,y-4,b.logo.w*k,b.logo.h*k)}
  const tx=b.logo?L+54:L;d.text(tx,y+2,d.fit(b.name||'Presupuesto',15,true,70),15,{b:true});let yy=y+7;for(const l of d.wrap(b.info,9,70).slice(0,5)){if(l)d.text(tx,yy,l,9,{color:gray});yy+=4}
  d.text(Rr,y+2,b.name?'Presupuesto':'',15,{b:true,align:'r'});let y2=y+8;for(const l of[J.num&&`N.º ${J.num}`,today(),`Válido por ${b.valid} días`].filter(Boolean)){d.text(Rr,y2,d.fit(l,9.5,false,60),9.5,{align:'r'});y2+=4.6}
  y=Math.max(yy,y2,y+24)+6;if(J.client){d.text(L,y,'Cliente',9,{color:gray});y+=5;for(const l of d.wrap(J.client,11,170).slice(0,4)){d.text(L,y,l,11);y+=5}y+=2}
  d.text(L,y+3,d.fit(J.name,13,true,170),13,{b:true});y+=8;
  J.items.forEach((s,i)=>{
    if(y>232){d.page();y=20}d.line(L,y,Rr,y,.2,'#c9cddd');const bx=Q.items[i].boxes,E=Q.items[i].ext,k=Math.min(44/(E.x1-E.x0),36/E.y1),X=L+(44-(E.x1-E.x0)*k)/2-E.x0*k,Yb=y+40,rc=(o,c)=>d.rect(X+o.x*k,Yb-(o.y+o.h)*k,o.w*k,o.h*k,{fill:c,stroke:'#141a33',lw:.1}),cb=M(s.cb).color,cf=M(s.cf).color;
    d.rect(X,Yb-s.H*k,s.W*k,s.H*k,{fill:'#8d8f99'});bx.filter(o=>o.mat==='b'&&o.slide===undefined).sort((p,q)=>p.z+p.d-q.z-q.d).forEach(o=>rc(o,cb));bx.filter(o=>o.mat==='l').forEach(o=>rc(o,M(s.cl||s.cf).color));bx.filter(o=>o.mat==='f').forEach(o=>{rc(o,cf);const h=handle(o,s.H);d.rect(X+h.x*k,Yb-(h.y+h.h)*k,Math.max(.35,h.w*k),Math.max(.35,h.h*k),{fill:dark(cf)?'#e9e9ec':'#22252e'})});
    const zs=s.cols.flatMap(c=>c.zones),sm=f=>zs.reduce((a,q)=>a+f(q),0),nd=sm(q=>q.k==='door'?q.d:0),nc=sm(q=>q.k==='drawer'?q.n:q.k==='door'?q.i:0),ns=sm(q=>q.k==='drawer'?0:q.s),nb=sm(q=>q.k!=='drawer'&&q.rod?1:0),pl=(n,a,p)=>n&&`${n} ${n>1?p:a}`;
    d.text(68,y+9,d.fit(s.name,12,true,78),12,{b:true});const inf=[`${s.q>1?`${s.q} unidades, `:''}${E.x1-E.x0} × ${E.y1} × ${s.D+(G.hw.door==='inset'||!nd&&!zs.some(q=>q.k==='drawer')?0:s.t)} mm (ancho, alto, fondo)`,`Melamina de ${s.t} mm: ${M(s.cb).name}${s.cf!==s.cb&&bx.some(o=>o.mat==='f')?`, frentes en ${M(s.cf).name}`:''}`,[pl(nd,'puerta','puertas')&&pl(nd,'puerta','puertas')+(zs.filter(q=>q.k==='door').every(q=>HG(q.hg).soft)?' con cierre suave':''),pl(nc,'cajón','cajones'),pl(ns,'repisa móvil','repisas móviles'),pl(nb,'barra para colgar','barras para colgar'),(s.ll||s.lr||s.lt)&&'forro exterior'+((s.cl||s.cf)!==s.cf?` en ${M(s.cl).name}`:'')].filter(Boolean).join(', ')];
    let yl=y+15;for(const t of inf)for(const l of t?d.wrap(t,9.5,86):[]){d.text(68,yl,l,9.5,{color:gray});yl+=4.6}
    d.text(Rr,y+9,money(C.rows[i].sale),12,{b:true,align:'r'});y+=44});
  if(y>235){d.page();y=20}d.line(L,y,Rr,y,.2,'#c9cddd');y+=7;const row=(t,v,o={})=>{d.text(130,y,t,o.s||10.5,{b:o.b});d.text(Rr,y,money(v),o.s||10.5,{b:o.b,align:'r'});y+=o.s?9:6};
  if(J.extra){d.text(L,y,'Transporte e instalación',10.5);d.text(Rr,y,money(J.extra),10.5,{align:'r'});y+=8}
  if(b.tax){row('Subtotal',C.sub);row(`${b.taxn} ${fmt(b.tax,b.tax%1?1:0)} %`,C.tax);y+=2}row('Total',C.total,{b:true,s:15});
  if(b.terms){y+=4;const ls=d.wrap(b.terms,9.5,174);if(y+8+ls.length*4.6>285){d.page();y=20}d.text(L,y,'Condiciones',10.5,{b:true});y+=5.5;for(const l of ls){d.text(L,y,l,9.5);y+=4.6}}
  return d.bytes();
}

// ---------- Acciones ----------
function addShelf(q){
  if(q.s>=12)return;if(!q.s||q.sp.length!==q.s){q.s++;q.sp=[];return}
  const h=zone().h1,ed=[-S.t,...q.sp,h];let b=0;for(let i=1;i<=q.s;i++)if(ed[i+1]-ed[i]>ed[b+1]-ed[b])b=i;
  q.sp.splice(b,0,Math.round((ed[b]+ed[b+1])/2));q.s++;
}
const goto=i=>{sel={c:0,z:0};J.cur=i};
const A={ // cambian el diseño: se pueden deshacer
  delS(c,q,v){if(q.sp.length===q.s)q.sp.splice(v,1);q.s--},even(c,q){q.sp=[]},
  addS(c,q){if(q.k==='drawer')c.zones.splice(sel.z,0,Z('open',{s:1}));else addShelf(q)},
  addP(c,q){if(q.k==='drawer')c.zones.splice(sel.z,0,Z('door'));else{q.k='door';if(q.dir==='side')q.d=R.cols[sel.c].w>600?2:1}},
  addC(c,q){if(q.k==='drawer'){q.n=Math.min(10,q.n+1);if(q.h)q.h+=160}else{const h=zone().h,nh=Math.min(200,Math.max(100,Math.round((h-S.t)/2)));c.zones.splice(sel.z+1,0,Z('drawer',{h:nh,n:1}));if(q.h)q.h=Math.max(60,h-nh-S.t);sel.z++}},
  addD(){if(S.cols.length<8){S.cols.splice(sel.c+1,0,{w:0,zones:[Z('open')]});sel={c:sel.c+1,z:0}}},
  split(c,q){if(c.zones.length<10){const f=zone().h-S.t,h=Math.floor(f/2);c.zones.splice(sel.z+1,0,Z('open',{h}));if(q.h)q.h=f-h}},
  up(c){c.zones.splice(sel.z-1,0,c.zones.splice(sel.z,1)[0]);sel.z--},down(c){c.zones.splice(sel.z+1,0,c.zones.splice(sel.z,1)[0]);sel.z++},
  delZ(c){c.zones.splice(sel.z,1)},delC(){S.cols.splice(sel.c,1)},dupC(c){if(S.cols.length<8)S.cols.splice(sel.c+1,0,structuredClone(c))},
  dir(c,q,v){q.dir=v;q.i=0;q.ih=0;q.d=v==='side'&&R.cols[sel.c].w>600?2:1},
  k(c,q,v){q.k=v;if(v==='door'&&q.dir==='side')q.d=R.cols[sel.c].w>600?2:1},d(c,q,v){q.d=+v},side(c,q,v){q.side=v},
  's+'(c,q){addShelf(q)},'s-'(c,q){if(q.s){if(q.sp.length===q.s)q.sp.pop();q.s--}},'i+'(c,q){q.i=Math.min(8,q.i+1)},'i-'(c,q){q.i=Math.max(0,q.i-1);if(!q.i)q.ih=0},'n+'(c,q){q.n=Math.min(10,q.n+1)},'n-'(c,q){q.n=Math.max(1,q.n-1)},
  top(c,q,v){S.top=v},item(c,q,v){goto(+v)},addI(c,q,v){adding=false;if(J.items.length<40){const s=preset(v);s.t=S.t;s.b=S.b;for(const k of['cb','cf'])if(!G.mats.some(m=>m.id===s[k]))s[k]=S[k];if(J.items.some(x=>x.name===v))s.name=`${v} ${J.items.filter(x=>x.name.startsWith(v)).length+1}`;J.items.push(s);goto(J.items.length-1)}},
  dupI(){if(J.items.length<40){const s=structuredClone(S);s.name=(s.name+' copia').slice(0,50);J.items.splice(J.cur+1,0,s);J.cur++}},delI(){J.items.splice(J.cur,1);goto(Math.max(0,J.cur-1))},
  newJ(){J=newJ(preset('Estante'));sel={c:0,z:0}},thaw(){J.frozen=null}
};
const names=()=>Object.keys(saved),top=i=>requestAnimationFrame(()=>$(i)?.scrollIntoView());let imgFor=null;
const wipe=()=>{hist=[];hi=-1};
const B={ // no pasan por deshacer
  adding(){adding=!adding;panel()},
  async upd(){
    const m=t=>{if($('updmsg'))$('updmsg').textContent=t};if(!reg){m('Este navegador no guarda la app; recarga la página para tener la última versión.');return}
    if(!navigator.onLine){m('Sin conexión. Vuelve a intentarlo cuando tengas internet.');return}
    m('Buscando…');
    try{await reg.update();if(reg.installing||reg.waiting){m('Descargando la actualización…');return}
      if(await pending())return;const t=await(await fetch('version.js?'+Date.now(),{cache:'no-store'})).text();
      m(t.includes(VERSION)?`Ya tienes la última versión, la ${APP}.`:'Hay una versión nueva, pero todavía se está publicando. Prueba en unos minutos.')
    }catch{m('No se pudo comprobar. Revisa tu conexión.')}},
  apply(){applyUpd()},askback(){back=true;panel()},noback(){back=false;panel()},goback(){goBack()},lab(v){lab=v;panel()},goM(){tab='g';em=S.cf;note='';panel();top('mats')},goB(){tab='g';note='';panel();top('biz')},
  save(){saved[J.name]=structuredClone(J);store();note=`“${J.name}” guardado.`;panel()},load(v){J=cleanJ(saved[names()[v]],true)||J;sel={c:0,z:0};act()},del(v){delete saved[names()[v]];store();panel()},
  imp(){$('file').click()},exp(){const ids=new Set(J.items.flatMap(s=>[s.cb,s.cf,s.cl]));give(fname(J.name)+'.json',JSON.stringify({v:2,app:APP,J:{...J,frozen:null},mats:G.mats.filter(m=>ids.has(m.id)),hinges:G.hinges.filter(h=>J.items.some(s=>s.cols.some(c=>c.zones.some(q=>q.hg===h.id))))}))},
  backup(){give('Copia del taller.json',JSON.stringify({v:2,app:APP,J,G,saved}))},csv(){give(fname(J.name)+' cortes.csv','\ufeff'+list(';'))},
  labels(){give(fname(J.name)+' etiquetas.pdf',labelsPdf())},pdfcut(){give(fname(J.name)+' plano de corte.pdf',cutPdf())},quote(){give(fname(J.name)+' presupuesto.pdf',quotePdf())},
  async copy(){try{await navigator.clipboard.writeText(list('\t'));note='Lista copiada. Puedes pegarla en una hoja de cálculo.'}catch{note='No se pudo copiar.'}panel()},
  ed(v){em=em===v?null:v;note='';panel()},addM(){const m=mat(uid(),'Melamina nueva','#d8d2c6',false),l=G.mats[G.mats.length-1];m.SL=l.SL;m.SA=l.SA;G.mats.push(m);em=m.id;note='';panel();store();const e=$(`i-M-${m.id}-name`);e.focus();e.select()},
  delM(v){if(G.mats.length>1&&!used(v)){G.mats=G.mats.filter(m=>m.id!==v);G.off=G.off.filter(o=>o.mat!==v);em=null;refresh();panel();store()}},
  tex(v){imgFor=v;$('img').click()},logo(){imgFor='logo';$('img').click()},nologo(){G.biz.logo=null;panel();store()},
  notex(v){M(v).tex='';refresh();panel();store()},turn(v){const m=M(v),i=IMG.get(m.id)?.img;if(!i?.naturalWidth)return;m.tex=toJpeg(i,512,512,true);[m.tw,m.th]=[Math.round(clamp(m.th,LIM['M.tw'])),m.tw];refresh();panel();store()},
  eh(v){eh=eh===v?null:v;panel()},addH(){const h=hin(uid(),'Bisagra nueva',110,15,22);G.hinges.push(h);eh=h.id;panel();store();const e=$(`i-H-${h.id}-name`);e.focus();e.select()},
  delH(v){if(G.hinges.length>1&&!usedH(v)){G.hinges=G.hinges.filter(h=>h.id!==v);eh=null;refresh();panel();store()}},
  addO(){const g=k=>Math.round(parseFloat($('o-'+k).value.replace(',','.'))||0),o={id:uid(),mat:$('o-mat').value,t:g('t'),l:g('l'),a:g('a'),q:g('q')||1};if(o.t>0&&o.l>=50&&o.a>=50){G.off.push(o);note=''}else note='Escribe el espesor, el largo y el ancho del retazo.';const y=$('panel').scrollTop;panel();$('panel').scrollTop=y;store()},
  delO(v){G.off.splice(v,1);panel();store()},
  cutdone(){const{Q,P}=plan();for(const g of P)for(const s of g.sheets){if(s.off){const o=G.off.find(o=>o.id===s.off);if(o&&--o.q<1)G.off.splice(G.off.indexOf(o),1)}for(const r of s.rest){const e=G.off.find(o=>o.mat===g.mat&&o.t===g.th&&o.l===r.l&&o.a===r.a);e?e.q++:G.off.push({id:uid(),mat:g.mat,t:g.th,l:r.l,a:r.a,q:1})}}
    J.frozen={P,sig:Q.sig,date:today()};wipe();act();note='Retazos actualizados.';panel()}
};
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;if(B[a])return B[a](v);const[c,q]=cur();A[a](c,q,v);act()});
function setP(el,final){
  const p=el.dataset.p,[o,k]=ref(p);
  if(el.type==='checkbox'){o[k]=el.checked;return}
  if(k==='size'){[o.SL,o.SA]=el.value.split('x').map(Number);const b=p.slice(0,-5);for(const x of['SL','SA'])$(id(b+'.'+x)).value=o[x];return}
  if(k==='canto'||k==='cup'){o[k]=+el.value;return}if(el.tagName==='SELECT'){o[k]=el.value;return}
  if('t'in el.dataset){o[k]=el.value.slice(0,el.tagName==='TEXTAREA'?800:120);if(final&&k==='name'&&!o[k].trim())el.value=o[k]=p[0]==='J'?'Proyecto':p[0]==='H'?'Bisagra':'Melamina';if(final&&k==='lens'&&!lensOf(G.hw).length)el.value=o[k]=newG().hw.lens;return}
  const v=parseFloat(String(el.value).replace(',','.'));
  if(p.startsWith('q.sp.')){
    const q=cur()[1],i=+k;if(v>=0){const g=own(q);q.sp[i]=Math.round(v);if(final){q.sp[i]=clamp(q.sp[i],[0,Math.floor(g.h1-S.t)]);q.sp.sort((a,b)=>a-b)}}
    if(final)el.value=Math.round((q.sp.length===q.s?q.sp:zone().pos)[i]);return}
  if(k==='rw'){o[k]=v>0?r2(Math.min(40,v)):0;if(final&&v>0)el.value=o[k];return}
  if(/^(q\.|c\.)/.test(p)){o[k]=v>0?Math.min(k==='hn'?8:4000,Math.round(v)):0;return}
  const L=lim(p),n=INT.test(p)&&!/price/.test(p)?Math.round(v):r2(v);
  const was=o[k];if(n>=L[0]&&n<=L[1])o[k]=n;else if(final&&isFinite(n))o[k]=clamp(n,L);else if(!isFinite(n)&&L[0]===0)o[k]=0;
  if(k==='tw'&&was)o.th=o.th*o[k]/was;
  if(final&&el.value!=='')el.value=o[k];if(final&&el.value===''&&L[0]>0)el.value=o[k];
}
// Al entrar en un campo, el cursor va al final. Un segundo toque lo deja donde se toque.
let fresh=null;
const toEnd=e=>{if(document.activeElement===e&&e.selectionStart===e.selectionEnd)e.setSelectionRange(e.value.length,e.value.length)};
const isTxt=e=>e.matches?.('input[type=text],input:not([type]),textarea');
document.addEventListener('focusin',e=>{const t=e.target;if(!isTxt(t))return;fresh=t;setTimeout(()=>toEnd(t));setTimeout(()=>{if(fresh===t)fresh=null},700)});
document.addEventListener('click',e=>{const t=e.target;if(t!==fresh)return;fresh=null;toEnd(t);setTimeout(()=>toEnd(t))});
$('panel').addEventListener('input',e=>{const t=e.target;if(!t.dataset.p)return;setP(t);refresh();if($('swbig')&&t.type==='color')$('swbig').style.backgroundColor=t.value});
$('panel').addEventListener('change',e=>{const t=e.target;if(!t.dataset.p)return;setP(t,true);refresh();commit();if(/^S\.l[lrt]$/.test(t.dataset.p))panel()});
document.querySelector('nav').addEventListener('click',e=>{const t=e.target.dataset.tab;if(t){tab=t;note='';$('panel').scrollTop=0;panel()}});
$('name').maxLength=50;$('name').addEventListener('input',e=>{S.name=e.target.value});$('name').addEventListener('change',()=>{S.name=S.name.trim()||'Mueble';$('name').value=S.name;commit();const b=document.querySelector(`.chips [data-v="${J.cur}"]`);if(b)b.textContent=S.name+(S.q>1?` × ${S.q}`:'')});
const jump=d=>{if(!hist[hi+d])return;hi+=d;J=JSON.parse(hist[hi]);refresh();panel();store()};
$('undo').onclick=()=>jump(-1);$('redo').onclick=()=>jump(1);
$('open').onclick=()=>{opened=!opened;$('open').setAttribute('aria-pressed',opened);$('open').textContent=opened?'Cerrar':'Abrir';draw();if(tab==='d')panel();openAll()};
$('v3').onclick=go3;$('center').onclick=center3;$('move').onclick=()=>{moving=!moving;$('move').setAttribute('aria-pressed',moving)};
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;let o=null;try{o=JSON.parse(await f.text())}catch{}
  if(o?.v>2){note=`Ese archivo se hizo con una versión más nueva de la app${typeof o.app==='string'?` (${o.app.slice(0,12)})`:''}. Actualízala para abrirlo.`;panel();return}
  if(o?.cols){const m=migrate({cur:o});o={J:m.J}} // archivo de la primera versión
  const j=cleanJ(o?.J,!!o?.G);if(!j){note='Ese archivo no es un proyecto de esta app.';panel();return}
  if(o.G){G=cleanG(o.G);for(const n in o.saved||{}){const x=cleanJ(o.saved[n],true);if(x)saved[x.name]=x}}
  else for(const m of(Array.isArray(o.mats)?o.mats:[]).map(cleanM).filter(Boolean))if(!G.mats.some(x=>x.id===m.id))G.mats.push(m);
  if(!o.G)for(const h of(Array.isArray(o.hinges)?o.hinges:[]).map(cleanH).filter(Boolean))if(!G.hinges.some(x=>x.id===h.id))G.hinges.push(h);
  J=j;sel={c:0,z:0};wipe();act();
};
$('img').onchange=async e=>{
  const f=e.target.files[0],to=imgFor;e.target.value='';if(!f||!to)return;
  try{const i=await loadImg(f),w=i.naturalWidth,h=i.naturalHeight;
    if(to==='logo'){const k=Math.min(1,600/Math.max(w,h)),a=Math.max(1,Math.round(w*k)),b=Math.max(1,Math.round(h*k));G.biz.logo={d:toJpeg(i,a,b),w:a,h:b}}
    else{const m=M(to);m.tex=toJpeg(i,512,512);m.th=m.tw*h/w;m.color=average(i)}note='';
  }catch{note='No se pudo leer esa imagen. Prueba con una foto JPG o PNG.'}
  refresh();store();panel();
};
function start(d){
  let l=null;try{l=JSON.parse(localStorage.getItem(KEY));if(!l){const o=JSON.parse(localStorage.getItem(OLD));if(o)l=migrate(o)}}catch{}
  G=cleanG(l?.G);for(const n in l?.saved||{}){const j=cleanJ(l.saved[n],true);if(j)saved[n]=j}
  J=cleanJ(d?.J,true)||cleanJ(l?.J,true)||{...newJ(preset('Ropero')),name:'Dormitorio'};
  if('dctpg'.includes(d?.tab||'-'))tab=d.tab;if(d?.sel)sel=d.sel;refresh();panel();commit();
}
// Uso sin internet: sw.js guarda la app. Una versión nueva se descarga y espera hasta que la persona la confirme.
// Cada versión tiene su almacén; el de nombre 'estado' dice cuál se usa. Cerrar la app no cambia de versión.
const PRE='taller-melamina-',STATE=PRE+'estado';let reg=null,newV=null,news=[],HIST=[],prevV=null,back=false;
const isList=l=>Array.isArray(l)?l.filter(x=>x&&typeof x.v==='string'&&Array.isArray(x.c)):[];
const newer=(a,b)=>{const p=a.split('.').map(Number),q=b.split('.').map(Number);for(let i=0;i<3;i++)if((p[i]||0)!==(q[i]||0))return(p[i]||0)>(q[i]||0);return false};
const listOf=async n=>{try{return isList(await(await(await caches.open(n)).match('versiones.json')).json())}catch{return[]}};
const state=async(k,v)=>{const c=await caches.open(STATE);if(v!==undefined)return c.put(k,new Response(v));const x=await c.match(k);return x?x.text():null};
fetch('versiones.json').then(x=>x.json()).then(l=>{HIST=isList(l);if(tab==='g'&&S)panel()}).catch(()=>{});
// La versión anterior se conserva para poder volver a ella
async function findPrev(){const n=await state('anterior');if(!n||n===PRE+VERSION||!await caches.has(n))return;const l=await listOf(n);prevV={n,v:l[0]?.v||'anterior'};if(tab==='g')panel()}
async function goBack(){
  if(!prevV)return;commit();try{await state('omitida',VERSION);await state('activa',prevV.n);await state('anterior',PRE+VERSION);location.reload()}catch{back=false;panel()}
}
async function pending(){
  let best=null;for(const n of await caches.keys()){const v=n.slice(PRE.length);if(!n.startsWith(PRE+'2')||!(new Date(v)>new Date(best||VERSION)))continue;if(await(await caches.open(n)).match('version.js'))best=v}
  if(best&&best!==newV){
    newV=best;news=(await listOf(PRE+best)).filter(x=>newer(x.v,APP));
    $('updtxt').textContent=news[0]?`Hay una actualización lista: versión ${news[0].v}.`:'Hay una actualización lista.';$('updlist').replaceChildren(...news.flatMap(x=>x.c).slice(0,4).map(t=>{const e=document.createElement('li');e.textContent=t;return e}));
    if(await state('omitida')!==best)$('upd').hidden=false;if(tab==='g')panel()}return best;
}
async function applyUpd(){
  if(!newV)return;document.activeElement?.blur();commit();$('updgo').disabled=true;$('updgo').textContent='Actualizando…';
  try{await state('anterior',PRE+VERSION);await state('omitida','');await state('activa',PRE+newV);for(const n of await caches.keys())if(n.startsWith(PRE+'2')&&n!==PRE+newV&&n!==PRE+VERSION)await caches.delete(n);location.reload()}
  catch{$('updgo').disabled=false;$('updgo').textContent='Actualizar'}
}
$('updgo').onclick=applyUpd;$('updno').onclick=()=>{$('upd').hidden=true};
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  const sw=navigator.serviceWorker;sw.addEventListener('controllerchange',()=>{if(tab==='g')panel()});
  const watch=w=>w?.addEventListener('statechange',()=>{if(w.state==='activated')pending().catch(()=>{});if(w.state==='redundant'&&$('updmsg'))$('updmsg').textContent='No se pudo descargar completa. Vuelve a intentarlo.'});
  pending().catch(()=>{});findPrev().catch(()=>{});
  sw.register('sw.js',{updateViaCache:'none'}).then(x=>{
    reg=x;watch(x.installing);x.addEventListener('updatefound',()=>watch(x.installing));
    let last=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine&&Date.now()-last>18e5){last=Date.now();x.update().catch(()=>{})}});
  }).catch(()=>{});
  navigator.storage?.persist?.().catch(()=>{});
}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({J,tab,sel}));
hot?.ready?hot.ready(start):start(hot?.data??{});
window.claude?.use?.('downloads').then(d=>{dl=d;if(d&&S&&!$('panel').contains(document.activeElement))panel()}).catch(()=>{});
}
