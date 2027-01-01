{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=(n,d=0)=>Number(n).toLocaleString('es',{maximumFractionDigits:d,minimumFractionDigits:d});
const mm=v=>fmt(v,v%1?1:0).replace(/\./g,''),clamp=(v,[a,b])=>Math.min(b,Math.max(a,v)),money=v=>fmt(v,2)+(G.biz.cur?' '+G.biz.cur:'');
const KEY='taller-melamina-v2',OLD='taller-melamina-v1',FONDO='#cfc6b6';
let newV=null,news=[];
const LEGC='#2b2f3a'; // color de las patas
let fdrag=null; // repisa fija que se está arrastrando
let hdrag=null; // agarradera que se está arrastrando
let play=null,recP=false,spd=1,praf=0; // reproducción de la secuencia
let J,G,S,R,sel={c:0,z:0},tab='d',opened=false,is3=false,hist=[],hi=-1,saved={},dl=null,note='',em=null,adding=false,lab='a4',full=false,drag=null,K=1;
const M=id=>matIn(G,id),HG=id=>hingeIn(G.hinges,id,G.hw.hinge),dark=c=>parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11<125;
const nameOf=g=>(g.mat==='fondo'?'Fondo':M(g.mat).name)+` ${g.th} mm`,uid=()=>'m'+Math.random().toString(36).slice(2,9);

// ---------- Lectura segura de lo guardado y de archivos ----------
const LIM={'D.t':[12,36],'D.b':[3,18],'D.z':[20,300],'D.ph':[20,400],'D.W':[200,4000],'D.H':[200,3000],'D.D':[150,1200],'S.hg':[20,50],'X.x':[-3000,6000],'X.y':[-400,4000],'X.z':[0,2000],'X.w':[30,4000],'X.h':[30,4000],'X.d':[30,2000],'CT.th':[6,120],'CT.ov':[0,400],'CT.sd':[0,400],'CT.bs':[0,700],'CT.pr':[0,1e6],'U.x':[0,20000],'U.y':[0,4000],'W.w':[0,20000],'V.w':[0,20000],'O.x':[0,20000],'O.xr':[0,20000],'O.y':[0,3500],'O.w':[20,6000],'O.h':[20,3500],'O.d':[0,1200],'Q.h':[0,4000],'Q.fr':[0,20000],'Q.hg':[0,100],'Q.dl':[300,1200],'Q.dh':[150,800],'Q.pas':[600,2000],'Q.c.f':[0,200],'Q.c.e':[600,1400],'S.bw':[60,1500],'S.skw':[250,1300],'S.skd':[200,700],'S.skh':[80,350],'S.skx':[0,4000],'S.skp':[0,1e6],'S.W':[200,4000],'S.H':[200,3000],'S.D':[150,1200],'S.t':[12,36],'S.b':[3,18],'S.z':[0,300],'S.ph':[20,400],'S.pn':[0,24],'S.tot':[220,3400],'S.dr':[0,12],'S.ps':[1,12],'S.q':[1,99],'I.hrs':[0,999],
 'M.tw':[50,3000],'M.SL':[600,4000],'M.SA':[600,3000],'M.price':[0,1e6],'G.fondo.SL':[600,4000],'G.fondo.SA':[600,3000],'G.fondo.price':[0,1e6],
 'G.hw.rail':[0,40],'G.hw.rear':[0,100],'G.hw.gap':[1,12],'G.hw.gapc':[1,12],'G.hw.gapm':[1,12],'S.gd':[0,12],'S.gc':[0,12],'S.gm':[0,12],'G.hw.shelf':[0,10],'G.hw.back':[0,100],'G.hw.sup':[0,3],
 'G.cut.kerf':[0,10],'G.cut.trim':[0,50],'G.cut.canto':[0,3],'G.cut.minL':[50,2000],'G.cut.minA':[50,2000],
 'H.ang':[60,180],'H.tmin':[8,40],'H.tmax':[8,50],'H.price':[0,1e5],'G.biz.rate':[0,1e5],'G.biz.margin':[0,500],'G.biz.tax':[0,50],'G.biz.valid':[1,365],'G.biz.wm':[0,3],'J.extra':[0,1e7],'J.mn.w':[0,500],'J.mn.c':[0,200],'J.rt':[0,1e5],'J.mg':[0,500]};
for(const k in newG().pr)LIM['G.pr.'+k]=[0,1e5];
const INT=/^(S\.(?!g)|D|U|W|V|Q|O|H\.[^.]+\.(ang|tm)|M\.(tw|S)|G\.(fondo\.S|hw\.(sup|back|rear)|cut\.(trim|min)|biz\.valid))/;
const numIn=(v,l,d)=>v!==null&&v!==''&&isFinite(v)?clamp(+v,l):d,str=(v,n,d='')=>typeof v==='string'?v.slice(0,n):d,isImg=v=>typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v),isId=v=>typeof v==='string'&&v!=='undefined'&&/^[a-z0-9]{1,24}$/i.test(v);
// tot > 0: el alto que se conserva es el total con patas, y el cuerpo (H) se ajusta a lo que queda. Sin tot, se conserva el del cuerpo
const fixH=s=>{if(s.pat&&s.tot)s.H=clamp(s.tot-s.ph,LIM['S.H'])};
function cleanS(o){
  if(!o||!Array.isArray(o.cols)||!o.cols.length)return null;const r=structuredClone(BASE);r.name=str(o.name,50)||'Mueble';
  for(const k of['W','H','D','t','b','z','q'])r[k]=Math.round(numIn(o[k],LIM['S.'+k],r[k]));r.hrs=numIn(o.hrs,LIM['I.hrs'],0);
  for(const k of['cb','cf'])if(isId(o[k]))r[k]=String(o[k]);r.vg=['v','h'].includes(o.vg)?o.vg:o.fv?'v':'';for(const k of['gd','gc','gm'])r[k]=r2(numIn(o[k],LIM['S.'+k],0));r.top=['over','l','r'].includes(o.top)?o.top:'in';r.bot=o.bot==='under'?'under':'in';r.dpos=['over','inset'].includes(o.dpos)?o.dpos:'';r.fo=o.fo!==false;r.bg=!!o.bg;r.bk=o.bk==='in'?'in':'out';r.dl=o.dl==='in'?'in':'out';r.db=o.db==='in'?'in':'out';r.sc=['y','n'].includes(o.sc)?o.sc:'';r.hs=['g','p'].includes(o.hs)?o.hs:'';r.hg=Math.round(numIn(o.hg,LIM['S.hg'],35));r.hb=o.hb==='b'?'b':'';r.tv=!!o.tv;r.dr=Math.round(numIn(o.dr,LIM['S.dr'],8));r.pat=!!o.pat;if(+o.zp>0)r.zp=Math.round(clamp(+o.zp,[0,300]));for(const k of['ph','pn','ps'])r[k]=Math.round(numIn(o[k],LIM['S.'+k],r[k]));if(r.pat){r.z=0;r.tot=+o.tot>0?Math.round(numIn(o.tot,LIM['S.tot'],0)):0;fixH(r)}for(const k of['ll','lr','lt','lb'])r[k]=!!o[k];r.lc=o.lc!==false;if(isId(o.cl))r.cl=String(o.cl);
  r.sk=!!o.sk;for(const k of['skw','skd','skh','skx'])r[k]=Math.round(numIn(o[k],LIM['S.'+k],r[k]));r.skp=r2(numIn(o.skp,LIM['S.skp'],0));r.skn=+o.skn===2?2:1;r.skm=o.skm==='e'?'e':'s';r.skt=o.skt==='c'?'c':'r';for(const k of['skf','skb'])r[k]=o[k]!==false;
  r.xp=cleanXp(o.xp);if(isId(o.id))r.id=o.id;r.bs=['l','r'].includes(o.bs)?o.bs:'';r.bw=Math.round(numIn(o.bw,LIM['S.bw'],0));if(r.bs&&!r.bw)r.bw=650;
  if(o.seq&&Object.hasOwn(MODES,o.seq.m)){const l=a=>(Array.isArray(a)?a:[]).filter(k=>typeof k==='string'&&/^[\w:-]{1,24}$/.test(k)).slice(0,300);r.seq={m:o.seq.m,o:l(o.seq.o),ok:l(o.seq.ok)}}
  r.cols=o.cols.slice(0,8).map(c=>({w:Math.max(0,+c?.w||0),zones:(Array.isArray(c?.zones)&&c.zones.length?c.zones:[{}]).slice(0,10).map(q=>{const s=Math.round(clamp(+q.s||0,[0,12]));return Z(['open','door','drawer'].includes(q.k)?q.k:'open',{h:Math.max(0,+q.h||0),s,n:Math.round(clamp(+q.n||1,[1,10])),d:q.d===2?2:1,side:q.side==='r'?'r':'l',rod:!!q.rod,i:Math.round(clamp(+q.i||0,[0,8])),ih:clamp(+q.ih||0,[0,3000]),dir:['up','down'].includes(q.dir)?q.dir:'side',to:['v','h'].includes(q.to)?q.to:'',tp:['t','m','b'].includes(q.tp)?q.tp:'',tq:['l','c','r'].includes(q.tq)?q.tq:'',tx:Math.round(clamp(+q.tx||0,[0,4000])),ty:Math.round(clamp(+q.ty||0,[0,4000])),rw:r2(clamp(+q.rw||0,[0,40])),hg:isId(q.hg)?String(q.hg):'',hn:Math.round(clamp(+q.hn||0,[0,8])),...(q.ff?{ff:true}:{}),...(['a','g','p'].includes(q.os)?{os:q.os}:{}),...(['t','b'].includes(q.ob)?{ob:q.ob}:{}),...(+q.oh>0?{oh:Math.round(clamp(+q.oh,LIM['S.hg']))}:{}),sp:Array.isArray(q.sp)&&q.sp.length===s&&q.sp.every(v=>v!==null&&isFinite(v))?q.sp.map(v=>clamp(+v,[0,3000])):[]})})}));
  for(const c of r.cols)for(const q of c.zones)if(q.dir!=='side'){q.d=1;q.i=0}
  return fixB(r);
}
// Con frente ciego, la puerta de esa columna es una sola hoja y se abre hacia el lado libre
function fixB(s){if(s.bs)for(const q of s.cols[s.bs==='l'?0:s.cols.length-1].zones)if(q.k==='door'){q.d=1;q.side=s.bs==='l'?'r':'l'}return s}
function cleanRoom(o){
  if(!o||!Object.hasOwn(RF,o.f))return undefined;const r=newRoom(o.f);for(const k of['h','fr','hg','dl','dh','pas'])r[k]=Math.round(numIn(o[k],LIM['Q.'+k],r[k]));
  r.c.forEach((c,i)=>{const x=o.c?.[i];if(!x)return;if(Object.hasOwn(CT,x.t))c.t=x.t;if(x.o==='a'||x.o==='b')c.o=x.o;for(const k of['f','e'])c[k]=Math.round(numIn(x[k],LIM['Q.c.'+k],c[k]))});if(r.f==='L'&&o.s==='l')r.s='l';return r;
}
function cleanMon(o){
  const walls=(Array.isArray(o?.walls)?o.walls:[]).slice(0,6).map((w,i)=>({name:str(w?.name,30)||`Pared ${i+1}`,w:Math.round(numIn(w?.w,LIM['W.w'],0)),o:cleanO(w?.o)}));if(!walls.length)return undefined;const cs=new Set();
  const K=a=>(Array.isArray(a)?a:[]).filter(k=>typeof k==='string'&&k.length<90).slice(0,400);
  return{room:cleanRoom(o.room),ct:cleanCt(o.ct),fix:!!o.fix,seq:o.seq&&Object.hasOwn(EMODES,o.seq.m)?{m:o.seq.m,o:K(o.seq.o)}:undefined,nj:K(o.nj),aj:(Array.isArray(o.aj)?o.aj:[]).slice(0,12).filter(a=>a&&walls[a.w]).map(a=>({w:+a.w,row:a.row==='h'?'h':'f',m:a.m==='e'?'e':'s',no:(Array.isArray(a.no)?a.no:[]).slice(0,400).map(Number).filter(n=>n>0)})),walls,pl:(Array.isArray(o.pl)?o.pl:[]).slice(0,400).filter(p=>p&&isId(p.id)&&p.n>0&&p.c>0&&p.c<1e4&&!cs.has(+p.c)&&cs.add(+p.c)).map(p=>({id:p.id,n:Math.round(+p.n),c:Math.round(+p.c),w:clamp(Math.round(+p.w||0),[0,walls.length-1]),x:Math.round(numIn(p.x,LIM['U.x'],0)),y:Math.round(numIn(p.y,LIM['U.y'],0)),ok:!!p.ok,arm:!!p.arm}))};
}
// Nombre para una copia: el mismo con el siguiente número libre. 'Mueble' → 'Mueble 2'; 'Mueble 2' → 'Mueble 3'
function numNm(name,used,max=50){
  const m=name.replace(/( copia)+$/,'').match(/^(.*?)(?: (\d{1,3}))?$/),b=m[1].trim()||name;for(let i=m[2]?+m[2]+1:2;;i++){const t=b.slice(0,max-1-String(i).length)+' '+i;if(!used.includes(t))return t}
}
// Las copias hechas con versiones anteriores ('Mueble copia') pasan a llevar número
const noCopy=L=>{for(const s of L)if(/ copia$/.test(s.name))s.name=numNm(s.name,L.map(x=>x.name));return L};
const mnL=L=>(Array.isArray(L)?L:[]).filter(k=>typeof k==='string'&&/^[a-z]{3,4}$|^xm[a-z0-9]{1,10}$/.test(k)).slice(0,60),cleanEd=o=>{const r={};if(o&&typeof o==='object')for(const k of mnL(Object.keys(o))){const d=o[k]||{},n={},e={},a=(Array.isArray(d.a)?d.a:[]).slice(0,20).filter(x=>x&&/^m[a-z0-9]{1,10}$/.test(x.i)).map(x=>({i:x.i,x:str(x.x,400),...(x.g?{g:str(x.g,40)}:{})}));if(str(d.t,80))n.t=str(d.t,80);if(d.e&&typeof d.e==='object')for(const q of Object.keys(d.e).slice(0,60))if(/^\d{1,2}$|^m[a-z0-9]{1,10}$/.test(q))e[q]=str(d.e[q],400);if(Object.keys(e).length)n.e=e;if(a.length)n.a=a;if(Object.keys(n).length)r[k]=n}return r};
const cleanMn=o=>({t:str(o?.t,800),w:Math.round(numIn(o?.w,LIM['J.mn.w'],0)),c:Math.round(numIn(o?.c,LIM['J.mn.c'],0)),off:mnL(o?.off),on:mnL(o?.on),ed:cleanEd(o?.ed)}); // manual: notas, kg por repisa y por cajón, temas quitados
function cleanJ(o,keep){
  const items=(Array.isArray(o?.items)?o.items:[]).slice(0,40).map(cleanS).filter(Boolean);if(!items.length)return null;noCopy(items);
  return{name:str(o.name,60)||'Proyecto',client:str(o.client,200),num:str(o.num,30),extra:numIn(o.extra,LIM['J.extra'],0),rt:o.rt==null?null:numIn(o.rt,LIM['J.rt'],null),mg:o.mg==null?null:numIn(o.mg,LIM['J.mg'],null),items,cur:clamp(Math.round(+o.cur||0),[0,items.length-1]),frozen:keep&&o.frozen||null,mon:cleanMon(o.mon),asg:cleanA(o.asg),wn:str(o.wn,800),wc:!!o.wc,key:isId(o.key)?o.key:uid(),upd:numIn(o.upd,[0,1e14],0),done:typeof o.done==='boolean'?o.done:undefined,cm:['c','s'].includes(o.cm)?o.cm:'',demo:o.demo===true||undefined,mn:cleanMn(o.mn)};
}
function cleanM(o){
  if(!o||!isId(o.id)||o.id==='fondo')return null;const r=mat(String(o.id),str(o.name,40)||'Melamina',/^#[0-9a-f]{6}$/i.test(o.color)?o.color:'#cccccc',!!o.veta);
  r.tex=isImg(o.tex)?o.tex:'';if(o.liso)r.liso=true;r.tw=numIn(o.tw,LIM['M.tw'],600);r.th=numIn(o.th,[10,12000],600);for(const k of['SL','SA','price'])r[k]=numIn(o[k],LIM['M.'+k],r[k]);return r;
}
function cleanH(o){
  if(!o||!isId(o.id))return null;const r=hin(String(o.id),str(o.name,40)||'Bisagra',110,15,22);for(const k of['ang','tmin','tmax','price'])r[k]=numIn(o[k],LIM['H.'+k],r[k]);
  r.cup=+o.cup===26?26:35;for(const k of['soft','push','zero'])r[k]=!!o[k];return r;
}
const DEFS={fo:[true,false],bk:['out','in'],bg:[false,true],sup:['','z','p','n'],top:['in','over'],bot:['in','under'],dl:['out','in'],db:['out','in'],hs:['','g','p'],sc:['','y','n']};
function cleanD(o){const r=newG().def;if(!o||typeof o!=='object')return r;for(const k in DEFS)if(DEFS[k].includes(o[k]))r[k]=o[k];for(const k of['t','b','ph','W','H','D'])r[k]=Math.round(numIn(o[k],LIM['D.'+k],r[k]));if(+o.z>0)r.z=Math.round(clamp(+o.z,LIM['D.z']));for(const k of['cb','cf'])if(isId(o[k]))r[k]=String(o[k]);return r}
// Pone en un mueble recién creado los valores del taller. Lo que distingue a cada modelo se respeta: un colgado no recibe zócalo y uno sin agarraderas sigue así
function withD(s,n){
  const d=G.def,P=PRESETS[n]||{},has=k=>Object.hasOwn(P,k);for(const k of['t','b','bg','fo','bk','bot','dl','db','sc'])s[k]=d[k];for(const k of['top','hs'])if(!has(k))s[k]=d[k];if(s.sk)s.top='in';
  if(s.hs==='g'&&s.top==='over'&&!s.sk)s.tv=true;for(const k of['cb','cf'])if(d[k]&&G.mats.some(m=>m.id===d[k]))s[k]=d[k];
  if(s.z>0){if(d.z)s.z=d.z;if(d.sup==='n')s.z=0;else if(d.sup==='p'){s.z=0;s.pat=true;s.ph=d.ph;s.tot=s.H;fixH(s)}}
  return s;
}
const newS=n=>withD(preset(n),n),setTot=s=>{if(s.pat){s.tot=s.H;fixH(s)}},hTot=s=>s.H+(s.pat?s.ph:0);
function cleanG(o){
  const r=newG();if(!o||typeof o!=='object')return r;const ms=(Array.isArray(o.mats)?o.mats:[]).slice(0,80).map(cleanM).filter(Boolean);if(ms.length)r.mats=ms;
  const hs=(Array.isArray(o.hinges)?o.hinges:[]).slice(0,60).map(cleanH).filter(Boolean);if(hs.length)r.hinges=hs;else for(const h of r.hinges)h.price=numIn(o.pr?.h,LIM['H.price'],0);
  for(const s of['fondo','hw','cut','pr','biz'])for(const k in r[s]){const l=LIM[`G.${s}.${k}`];if(l)r[s][k]=numIn(o[s]?.[k],l,r[s][k]);else if(k!=='logo'&&k!=='door')r[s][k]=str(o[s]?.[k],k==='info'||k==='terms'||k==='care'?800:120,r[s][k])}
  if(o.hw&&o.hw.rail===undefined&&isFinite(o.hw.slide))r.hw.rail=+o.hw.slide===26?12.7:r2(clamp(o.hw.slide/2,[0,40])); // antes se guardaba el descuento de los dos lados
  if(o.hw&&isFinite(o.hw.gap))for(const k of['gapc','gapm'])if(o.hw[k]===undefined)r.hw[k]=r.hw.gap; // antes había una sola luz
  if(o.hw?.door==='inset')r.hw.door='inset';const lg=o.biz?.logo;if(lg&&isImg(lg.d)&&lg.w>0&&lg.h>0)r.biz.logo={d:lg.d,w:+lg.w,h:+lg.h};r.biz.wm=Math.round(r.biz.wm);
  r.off=(Array.isArray(o.off)?o.off:[]).slice(0,400).filter(x=>x&&isId(x.id)&&isId(x.mat)&&x.l>0&&x.a>0&&x.t>0).map(x=>({id:String(x.id),mat:String(x.mat),t:+x.t,l:+x.l,a:+x.a,q:Math.round(clamp(+x.q||1,[1,99]))}));
  r.man={ed:cleanEd(o.man?.ed),off:mnL(o.man?.off)};r.def=cleanD(o.def);r.emp=(Array.isArray(o.emp)?o.emp:[]).slice(0,100).map(cleanE).filter(Boolean);return r;
}
// Pasa lo guardado con la primera versión de la app (un mueble con sus propios ajustes).
function migrate(o){
  const c=o.cur||{},g=newG();for(const m of g.mats){m.SL=+c.SL||m.SL;m.SA=+c.SA||m.SA;m.price=+c.pr?.m||0;if(c.veta===false)m.veta=false}
  g.fondo={SL:+c.SL||2440,SA:+c.SA||1830,price:+c.pr?.f||0};g.hw.gap=g.hw.gapc=g.hw.gapm=+c.gap||3;for(const h of g.hinges)h.price=+c.pr?.h||0;for(const k of['kerf','trim','canto'])if(isFinite(c[k]))g.cut[k]=+c[k];for(const k of['c','s','j'])g.pr[k]=+c.pr?.[k]||0;
  const pj=s=>({name:s.name,items:[s]}),sv={};for(const n in o.saved||{})sv[n]=pj(o.saved[n]);return{J:c.cols?pj(c):null,G:g,saved:sv};
}
const newJ=(...it)=>({name:'Proyecto nuevo',client:'',num:'',extra:0,rt:null,mg:null,asg:[],wn:'',wc:false,items:it,cur:0,frozen:null,key:uid(),upd:Date.now(),mn:cleanMn()});
function store(){if(wk){wkStore();return}try{localStorage.setItem(KEY,JSON.stringify({J,G,saved}));full=false}catch{full=true}}
function commit(){if(wk?.j&&finger(J)!==wk.h)wkBack();let j=JSON.stringify(J);if(j!==hist[hi]){if(hist.length){J.upd=Date.now();delete J.demo;j=JSON.stringify(J)}hist=hist.slice(Math.max(0,hi-60),hi+1);hist.push(j);hi=hist.length-1}store();btns()}
const btns=()=>{$('undo').disabled=hi<1;$('redo').disabled=hi>=hist.length-1};
const cur=()=>{sel.c=clamp(sel.c,[0,S.cols.length-1]);const c=S.cols[sel.c];sel.z=clamp(sel.z,[0,c.zones.length-1]);return[c,c.zones[sel.z]]};
const zone=()=>{cur();return R.cols[sel.c].zones[sel.z]};
function refresh(){stopPlay();PID=[];SC=null;J.cur=clamp(J.cur,[0,J.items.length-1]);J.items.forEach(fixB);S=J.items[J.cur];R=calc(S,G.hw,G.hinges);syncMon();wall();if(inR&&!room())inR=false;if(inRoom()&&curU()?.id!==S.id){const p=J.mon.pl.find(p=>p.id===S.id);if(p)selU(pkey(p))}if(sst>=0)sst=isSet()?Math.min(sst,setSteps().length-1):-1;if(stp>=0)stp=Math.min(stp,stepsOf(J.cur).length-1);draw();if(is3){settle();build3()}live()}
function act(keep){if(!keep)note='';refresh();panel();commit()}
const plan=()=>{const Q=project(J,G),P=J.frozen?J.frozen.P:planAll(Q,G,J.cm);return{Q,P,C:costs(J,G,Q,P)}};

// ---------- Texturas ----------
const IMG=new Map(); // id -> {src,img}
// Veta dibujada: líneas de arriba abajo que casan al repetirse
const GRN=new Map();
function grainT(c){
  if(GRN.has(c))return GRN.get(c);const N=512,v=document.createElement('canvas');v.width=v.height=N;const x=v.getContext('2d');x.fillStyle=c;x.fillRect(0,0,N,N);let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<46;i++){const X=rnd()*N,A=3+rnd()*9,f=1+(rnd()*2|0),h=rnd()*6.283,A2=rnd()*4;x.strokeStyle=rnd()<.62?`rgba(40,20,5,${.06+rnd()*.13})`:`rgba(255,240,215,${.05+rnd()*.12})`;x.lineWidth=1+rnd()*rnd()*9;
    for(const o of[-N,0,N]){x.beginPath();for(let y=0;y<=N;y+=8){const t=y/N*6.283,q=X+o+A*Math.sin(f*t+h)+A2*Math.sin(3*t+h*2);y?x.lineTo(q,y):x.moveTo(q,y)}x.stroke()}}
  const d=v.toDataURL('image/jpeg',.85);if(GRN.size>30)GRN.clear();GRN.set(c,d);return d;
}
function syncTex(){
  const defs=$('defs');
  for(const m of G.mats){const tx=m.tex||(m.veta?grainT(m.color):''),o=IMG.get(m.id);if(o?.src===tx&&o.tw===m.tw&&o.th===m.th)continue;
    defs.querySelectorAll(`[data-m="${m.id}"]`).forEach(e=>e.remove());if(!tx){IMG.delete(m.id);continue}
    let img=o?.src===tx?o.img:null;if(!img){img=new Image();img.onload=()=>{if(is3)build3()};img.src=tx}
    IMG.set(m.id,{src:tx,tw:m.tw,th:m.th,img});
    for(const g of['y','x']){const p=document.createElementNS('http://www.w3.org/2000/svg','pattern'),i=document.createElementNS('http://www.w3.org/2000/svg','image');
      p.id=`t-${m.id}-${g}`;p.dataset.m=m.id;p.dataset.g=g;p.setAttribute('patternUnits','userSpaceOnUse');p.setAttribute('width',m.tw);p.setAttribute('height',m.th);
      i.setAttribute('href',tx);i.setAttribute('width',m.tw);i.setAttribute('height',m.th);i.setAttribute('preserveAspectRatio','none');p.append(i);defs.append(p)}}
}
function loadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}
function toJpeg(img,w,h,turn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);if(turn){x.translate(w,0);x.rotate(Math.PI/2)}x.drawImage(img,0,0,turn?h:w,turn?w:h);return c.toDataURL('image/jpeg',.86)}

const average=img=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(img,0,0,32,32);const d=x.getImageData(0,0,32,32).data;return'#'+[0,1,2].map(i=>{let s=0;for(let j=i;j<d.length;j+=4)s+=d[j];return Math.round(s/1024).toString(16).padStart(2,'0')}).join('')};

// ---------- Dibujo de frente ----------
// La tarja vista de frente: contorno de la tina y su ceja
const sinkF=(R,r,dx=0,dy=0,up=0)=>{const k=R.sink;dy+=up;return k?r(k.x-k.bw/2+dx,k.yb+dy,k.bw,k.y1-k.yb,'none','stroke="#ffd23f" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"')+r(k.x-k.bw/2-20+dx,k.y1+dy,k.bw+40,8,'#d3d9e1','pointer-events="none"'):''};
function draw(){
  const sv=$('front'),w=sv.clientWidth,h=sv.clientHeight;if(!w||!h||!S)return;syncTex();if(isSet()){drawMon();return}
  const E=R.ext,TW=E.x1-E.x0,k=Math.min((w-96)/TW,(h-78)/(E.y1+R.lg)),ox=(w-TW*k)/2+14,gd=h-38,fl=gd-R.lg*k,X=x=>ox+(x-E.x0)*k,Y=y=>fl-y*k,sq=cur()[1],seen=q=>q.k==='open'||(q.k==='door'&&opened);K=k;
  for(const p of $('defs').children)p.setAttribute('patternTransform',`translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g==='x'?' rotate(90)':''}`);
  const mb=M(S.cb),mf=M(S.cf),fill=(m,g)=>m.tex?`url(#t-${m.id}-${g})`:m.color;
  const r=(x,y,ww,hh,f,o='')=>`<rect x="${X(x).toFixed(1)}" y="${Y(y+hh).toFixed(1)}" width="${Math.max(0,ww*k).toFixed(1)}" height="${Math.max(0,hh*k).toFixed(1)}" fill="${f}" ${o}/>`;
  let o=`<rect x="0" y="${gd-1}" width="${w}" height="60" fill="var(--floor)"/>`+R.legs.map(b=>r(b.x,b.y,b.w,b.h,LEGC)).join('')+r(0,0,S.W,S.H,fill(mb,'y'))+r(0,0,S.W,S.H,'#000','opacity=".38"');
  const st='stroke="#0000004d" stroke-width="1"';
  R.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d).forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(mb,b.g),st));
  const xc=b=>o+=r(b.x,b.y,b.w,b.h,fill(M(b.cm),b.g),st);xpF(R,false,xc);
  R.boxes.filter(b=>b.mat==='l').forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(FCL(S,b),b.g),st));
  R.boxes.filter(b=>b.inner).forEach(b=>o+=r(b.x,b.y,b.w,b.h,fill(mb,b.g),st));
  R.boxes.filter(b=>b.mat==='m').forEach(b=>o+=r(b.x,b.y,b.w,b.h,'#dfe3ea',st));
  R.boxes.filter(b=>b.mat==='f').forEach(b=>{
    if(opened){o+=r(b.x,b.y,b.w,b.h,fill(mf,b.g),`fill-opacity=".22" stroke="#fff" stroke-dasharray="5 4"`);return}
    o+=r(b.x,b.y,b.w,b.h,fill(mf,b.g),st);
    if(mf.veta&&!mf.tex)for(let i=1;i<5;i++)o+=b.g==='y'?r(b.x+b.w*i/5,b.y+4,1/k,b.h-8,'#0000001c'):r(b.x+4,b.y+b.h*i/5,b.w-8,1/k,'#0000001c');
    if(b.nopull)return;const hd=handle(b,S.H);o+=r(hd.x,hd.y,hd.w,hd.h,dark(mf.color)?'#e9e9ec':'#22252e');
  });
  xpF(R,true,xc);o+=sinkF(R,r);
  const gn=gapN();
  if(!wk){R.cols.forEach((c,ci)=>c.zones.forEach((q,zi)=>{const on=ci===sel.c&&zi===sel.z&&(gn<0||!seen(sq)),qs=S.cols[ci].zones[zi];
    o+=r(q.x,q.y,q.w,q.h,'transparent',`class="z" data-c="${ci}" data-z="${zi}" ${on?'stroke="#ffd23f" stroke-width="4"':''}`);
    if(seen(qs))gapsQ(qs,q).forEach((g,i)=>{const on=ci===sel.c&&zi===sel.z&&i===gn;o+=r(q.x,q.y1+g.lo,q.w,g.hi-g.lo,'transparent',`class="z" data-c="${ci}" data-z="${zi}" data-g="${i}" ${on?'stroke="#ffd23f" stroke-width="4"':''}`)})}));
  // repisas fijas junto al espacio elegido: también se arrastran
  if(!hdrag)R.cols[sel.c].zones.forEach((z,i,Q)=>{if(i===Q.length-1||i!==sel.z&&i!==sel.z-1)return;const cy=Y(z.y-S.t/2),cx=X(z.x+z.w/2);
    o+=`<rect x="${cx-15}" y="${cy-5}" width="30" height="10" rx="5" fill="#ffd23f" stroke="#141a33" pointer-events="none"/><rect class="g" data-f="${i}" x="${X(z.x)}" y="${cy-11}" width="${z.w*k}" height="22" fill="transparent"/>`});
  const q=zone(),vis=seen(sq)&&q.pos?.length;
  const pill=(tx,yy,px=q.x+q.w/2)=>{const tw=tx.length*7.4+14;return`<g pointer-events="none"><rect x="${X(px)-tw/2}" y="${Y(yy)-12}" width="${tw}" height="24" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${X(px)}" y="${Y(yy)+5}">${tx}</text></g>`};
  if(fdrag)for(const z of R.cols[sel.c].zones.slice(fdrag.a,fdrag.a+2))o+=pill(z.h+' mm',z.y+z.h/2);
  else if(vis){
    const ed=[-S.t,...q.pos.slice().sort((a,b)=>a-b),q.h1],gap=ed.slice(1).map((e,i)=>({lo:ed[i]+S.t,hi:e}));
    q.pos.forEach((p,i)=>{const cy=Y(q.y1+p+S.t/2),hh=clamp(Math.min(...gap.map(g=>g.hi-g.lo))*k+S.t*k,[14,36]),cx=X(q.x+q.w/2);
      o+=`<rect x="${cx-15}" y="${cy-5}" width="30" height="10" rx="5" fill="#ffd23f" stroke="#141a33" pointer-events="none"/><rect class="g" data-s="${i}" x="${X(q.x)}" y="${cy-hh/2}" width="${q.w*k}" height="${hh}" fill="transparent"/>`});
    if(drag){const p=q.pos[drag.i];for(const g of gap)if(Math.abs(g.hi-p)<1||Math.abs(g.lo-p-S.t)<1)o+=pill(Math.round(g.hi-g.lo)+' mm',q.y1+(g.lo+g.hi)/2)}
    else if(gn>=0)o+=pill(`${q.w} × ${Math.round(gap[gn].hi-gap[gn].lo)}`,q.y1+(gap[gn].lo+gap[gn].hi)/2);
    else{const g=gap.reduce((a,b)=>b.hi-b.lo>a.hi-a.lo+1?b:a);o+=pill(`${q.w} × ${q.h}`,q.y1+(g.lo+g.hi)/2)}
  }else{
    const F=sq.k==='open'||opened?[]:fronts(),hs=F.map(b=>[b,handle(b,S.H)]),pc=q.x+q.w/2,clr=y=>hs.every(([,h])=>Math.abs(pc-h.x-h.w/2)>h.w/2+44/k||Math.abs(y-h.y-h.h/2)>h.h/2+14/k),yy=[.5,.3,.7,.15,.85].map(f=>q.y+q.h*f).find(clr),side=yy===undefined&&(q.w-hs[0][1].w)*k>210,px=side?q.x+(hs[0][1].x+hs[0][1].w/2>pc-q.w*.2?50/k:q.w-50/k):pc;
    if(!hdrag&&(side||yy!==undefined))o+=pill(`${q.w} × ${q.h}`,yy??q.y+q.h/2,px);
    hs.forEach(([b,h],i)=>{const ww=Math.max(h.w*k+16,36),hh=Math.max(h.h*k+16,Math.min(36,b.h*k)),cx=X(h.x+h.w/2),cy=Y(h.y+h.h/2),on=hdrag?.i===i;
      o+=`<rect x="${X(h.x)-3}" y="${Y(h.y+h.h)-3}" width="${h.w*k+6}" height="${h.h*k+6}" rx="4" fill="none" stroke="#ffd23f" stroke-width="${on?3:2}" pointer-events="none"/><rect class="g h" data-h3="${i}" x="${cx-ww/2}" y="${cy-hh/2}" width="${ww}" height="${hh}" fill="transparent"/>`;
      if(on){const t=`${Math.round(h.cx)} del ${b.door?'canto':'borde'}, ${Math.round(h.cy)} de abajo`,tw=t.length*7.2+16,tx=clamp(cx,[tw/2+4,w-tw/2-4]),ty=cy-hh/2-20<16?cy+hh/2+18:cy-hh/2-18;o+=`<g pointer-events="none"><rect x="${tx-tw/2}" y="${ty-13}" width="${tw}" height="26" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${tx}" y="${ty+5}">${t}</text></g>`}});
  }
  o+=xpHit(X,Y,k);}
  const ln=(a,b,c,d)=>`<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="1.5"/>`,yb=gd+13,xl=X(E.x0)-14;
  o+=ln(X(E.x0),yb,X(E.x1),yb)+ln(X(E.x0),yb-5,X(E.x0),yb+5)+ln(X(E.x1),yb-5,X(E.x1),yb+5)+`<text x="${X((E.x0+E.x1)/2)}" y="${yb+17}">${TW} mm de ancho${TW>S.W?S.xp?.length?' en total':' con forro':''}, ${S.D} de fondo</text>`;
  o+=ln(xl,gd,xl,Y(E.y1))+ln(xl-5,gd,xl+5,gd)+ln(xl-5,Y(E.y1),xl+5,Y(E.y1))+`<text transform="translate(${xl-8} ${(gd+Y(E.y1))/2}) rotate(-90)">${E.y1+R.lg} mm${S.pat?' con patas':''}</text>`;
  if(S.cols.length>1)R.cols.forEach(c=>o+=`<text x="${X(c.x+c.w/2)}" y="${Y(E.y1)-8}">${c.w}</text>`);
  sv.innerHTML=o;
}
// En el enlace del empleado el dibujo es solo para ver. Lo único que se puede tocar es un mueble de la pared, para saber cuál es
for(const n of['pointerdown','click'])$('front').addEventListener(n,e=>{if(wk&&e.target.dataset.u===undefined)e.stopImmediatePropagation()},true);
$('front').addEventListener('click',e=>{const d=e.target.dataset;if(d.c===undefined)return;const G=d.g===undefined?-1:+d.g;sel={c:+d.c,z:+d.z,g:G>=0&&sel.c===+d.c&&sel.z===+d.z&&sel.g===G?-1:G};tab='d';ds='e';draw();panel();const p=$('panel');p.scrollTop+=$('esp').getBoundingClientRect().top-p.getBoundingClientRect().top-66});
// ---------- Huecos entre repisas ----------
// Cada repisa móvil parte el espacio en huecos, contados de abajo hacia arriba. sel.g es el elegido; -1, todo el espacio
const gapsQ=(q,g)=>q.k==='drawer'||!q.s||q.i?[]:[-S.t,...g.pos.slice().sort((a,b)=>a-b),g.h1].reduce((L,e,i,E)=>i?[...L,{lo:E[i-1]+S.t,hi:e}]:L,[]);
const gapN=()=>{const q=cur()[1];return q.k!=='drawer'&&q.s&&!q.i&&sel.g<=q.s?sel.g:-1};
const gapName=(i,n)=>n===2?['Abajo','Arriba'][i]:n===3?['Abajo','En medio','Arriba'][i]:String(i+1);
// Convierte el hueco j en un espacio propio: las repisas que lo limitan pasan a ser fijas, en el mismo sitio
function carve(c,q,j,v,o={}){
  const g=zone(),t=S.t,ps=g.pos.slice().sort((a,b)=>a-b).map(Math.round),h1=Math.round(g.h1),own=q.sp.length===q.s,L=[],piece=(h,s,sp)=>({...noTr(structuredClone(q)),h,s,sp:own&&s?sp:[],rod:false});
  if(c.zones.length+(j<q.s)+(j>0)>10){note='Esta columna ya tiene 10 espacios. Quita uno para poder dividir otro.';return false}
  if(j<q.s)L.push(piece(h1-ps[j]-t,q.s-j-1,ps.slice(j+1).map(p=>p-ps[j]-t)));
  const lo=j?ps[j-1]+t:0,h=(j<q.s?ps[j]:h1)-lo,m=v==='drawer'?Z('drawer',{n:clamp(Math.round(h/190),[1,6])}):v==='door'?Z('door',{d:R.cols[sel.c].w>600?2:1}):Z('open');Object.assign(m,{h,...o});L.push(m);
  if(j>0)L.push(piece(ps[j-1],j-1,ps.slice(0,j-1)));
  if(q.rod&&L[0].k!=='drawer')L[0].rod=true;
  if(!q.h&&c.zones.every(z=>z===q||z.h))L.filter(z=>z!==m).reduce((a,b)=>b.h>a.h?b:a).h=0; // si cambia el alto del mueble, se ajusta el hueco más grande y no el nuevo
  c.zones.splice(sel.z,1,...L);sel={c:sel.c,z:sel.z+L.indexOf(m)};return true;
}
// Mueve d mm hacia arriba la repisa fija entre el espacio a y el de abajo. Las demás repisas no se mueven
const minH=(q,g)=>q.k==='drawer'?Math.min(g.h,100*q.n):q.i?Math.min(g.h,(g.ih||0)+S.t+60):60;
function fixLim(c,a){
  const Q=R.cols[sel.c].zones,U=c.zones[a],L=c.zones[a+1],u=Q[a],l=Q[a+1],own=q=>q.k!=='drawer'&&q.s&&!q.i&&q.sp.length===q.s;
  return[-(own(L)?l.h-Math.max(...L.sp)-S.t-20:l.h-Math.max(minH(L,l),L.s*(S.t+40))),own(U)?Math.min(...U.sp)-20:u.h-Math.max(minH(U,u),U.s*(S.t+40))].map(Math.round);
}
function fixPut(c,a,b,d){
  const U=c.zones[a],L=c.zones[a+1],rest=c.zones.some((z,i)=>i!==a&&i!==a+1&&!z.h);
  if(rest||b.U.h)U.h=b.hu-d;if(rest||b.L.h||!b.U.h)L.h=b.hl+d;
  if(b.U.sp.length&&!U.i&&U.k!=='drawer')U.sp=b.U.sp.map(p=>p-d);
}
// Arrastrar repisas: de 5 en 5 mm, sin cruzar a sus vecinas.
const own=q=>{const g=zone();if(q.sp.length!==q.s)q.sp=g.pos.map(Math.round);return g};
$('front').addEventListener('pointerdown',e=>{const i=e.target.dataset.s;if(i===undefined||drag)return;e.preventDefault();drag={i:+i,id:e.pointerId,y:e.clientY,p:zone().pos[i]};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dy=drag.y-e.clientY;if(!drag.on&&Math.abs(dy)<3)return;drag.on=true;
  const q=cur()[1],g=own(q),i=drag.i,lo=i?q.sp[i-1]+S.t+20:20,hh=i<q.s-1?q.sp[i+1]-S.t-20:g.h1-S.t-20;
  if(hh<lo)return;q.sp[i]=clamp(Math.round((drag.p+dy/K)/5)*5,[lo,hh]);refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!drag||e.pointerId!==drag.id)return;const m=drag.on;drag=null;draw();if(m){panel();commit()}});
$('front').addEventListener('pointerdown',e=>{const a=e.target.dataset.f;if(a===undefined||drag||hdrag||fdrag)return;e.preventDefault();const c=cur()[0],Q=R.cols[sel.c].zones;fdrag={a:+a,id:e.pointerId,y:e.clientY,lim:fixLim(c,+a),b:{U:structuredClone(c.zones[+a]),L:structuredClone(c.zones[+a+1]),hu:Q[+a].h,hl:Q[+a+1].h}};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!fdrag||e.pointerId!==fdrag.id)return;const dy=fdrag.y-e.clientY,[lo,hi]=fdrag.lim;if(!fdrag.on&&Math.abs(dy)<3||hi<lo)return;fdrag.on=true;fixPut(cur()[0],fdrag.a,fdrag.b,clamp(Math.round((fdrag.b.hl+dy/K)/5)*5-fdrag.b.hl,[Math.min(0,lo),Math.max(0,hi)]));refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!fdrag||e.pointerId!==fdrag.id)return;const m=fdrag.on;fdrag=null;draw();if(m){panel();commit()}});
// Arrastrar agarraderas: de 5 en 5 mm; se detiene en el centro. Mueve todas las del espacio.
$('front').addEventListener('pointerdown',e=>{const i=e.target.dataset.h3;if(i===undefined||drag||hdrag)return;e.preventDefault();const b=fronts()[+i],h=handle(b,S.H);hdrag={i:+i,id:e.pointerId,x:e.clientX,y:e.clientY,cx:h.cx,cy:h.cy,s:b.door>0?-1:1};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!hdrag||e.pointerId!==hdrag.id)return;const dx=e.clientX-hdrag.x,dy=hdrag.y-e.clientY;if(!hdrag.on&&Math.hypot(dx,dy)<4)return;hdrag.on=true;
  const b=fronts()[hdrag.i];if(!b)return;const h=handle(b,S.H),q=cur()[1],put=(v,m,[a,z])=>z<a?0:Math.max(1,Math.round(clamp(Math.abs(v-m)<Math.min(8,6/K)?m:Math.round(v/5)*5,[a,z])));
  q.tx=put(hdrag.cx+hdrag.s*dx/K,b.w/2,h.X);q.ty=put(hdrag.cy+dy/K,b.h/2,h.Y);refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!hdrag||e.pointerId!==hdrag.id)return;const m=hdrag.on;hdrag=null;draw();if(m){panel();commit()}});
const ro=new ResizeObserver(()=>{draw();if(is3)size3()});ro.observe($('view'));

// ---------- 3D ----------
let T=null,cam={a:.6,p:.28,r:1,t:[0,0,0]},solids=[],moving=false;
// Cuánto está abierta cada puerta o cajón: v = ahora, to = destino (0 cerrado, 1 abierto)
let mov=new Map(),movOf=-1,raf=0;
const amt=k=>{const m=k.includes('#')?rmv:mov;if(!m.has(k))m.set(k,{v:0,to:m===mov?+opened:0});return m.get(k)},ez=v=>v*v*(3-2*v);
// Posición de una pieza abierta en la proporción a. La bisagra mete la hoja hacia el hueco y, pasados 90°, la adelanta
function pose(b,a){
  if(!b.door&&!b.flap)return{x:b.x,y:b.y,z:b.z+(b.slide||0)*a,piv:null};
  const th=b.deg*Math.PI/180*a,s=(b.sh||0)*Math.sin(Math.min(th,Math.PI/2)),z=b.z+(b.thr?b.d*(th<Math.PI/2?Math.min(1,4*Math.sin(th)):1):b.ov?b.d*Math.max(0,-Math.cos(th)):0),pz=z+(b.ov?0:b.d);
  if(b.door){const x=b.x+b.door*s;return{x,y:b.y,z,piv:{x:b.door>0?x:x+b.w,z:pz,a:-b.door*th}}}
  const y=b.y-b.flap*s;return{x:b.x,y,z,piv:{ax:'x',y:b.flap>0?y+b.h:y,z:pz,a:-b.flap*th}};
}
const knob=(b,s=S)=>{const h=handle(b,s.H);return{ox:h.x-b.x,oy:h.y-b.y,w:h.w,h:h.h}};
// Piezas que se mueven juntas: hoja o frente con su agarradera, y la caja del cajón como un solo bloque
let units=[],fixed=[],frame=0;
function unitsMv(B,pre='',s,o){
  const m=new Map();
  for(const b of B){if(!b.mv)continue;let u=m.get(b.mv);if(!u)m.set(b.mv,u={id:pre+b.mv,zone:pre+b.mv.slice(1).replace(/-\d+$/,''),door:b.mv[0]==='p',main:null,box:null,s,o});
    if(b.door||b.flap||b.front||b.inner)u.main=b;else if(!u.box)u.box={...b};else{const q=u.box;for(const[k,l]of[['x','w'],['y','h'],['z','d']]){const e=Math.max(q[k]+q[l],b[k]+b[l]);q[k]=Math.min(q[k],b[k]);q[l]=e-q[k]}}}
  return[...m.values()].sort((a,b)=>a.door-b.door);
}
function makeUnits(){fixed=R.boxes.filter(b=>b.mat==='l'||b.mat==='c');units=unitsMv(R.boxes)}
function shapes(u,v){
  const a=ez(v),b=u.main,p=pose(b,a),L=[{...b,...p}];
  if(b.mat==='f'&&!b.nopull){const k=knob(b,u.s);L.push({x:p.x+k.ox,y:p.y+k.oy,z:p.z+b.d,w:k.w,h:k.h,d:22,piv:p.piv})}
  if(u.box)L.push({...u.box,...pose(u.box,a)});return u.o?L.map(q=>placeR(q,u.o)):L;
}
function blocker(u,v){
  const L=shapes(u,v);if(u.o&&!u.fx){const C=shapes(u,0),k=u.id.split('#')[0];u.fx=fixed.filter(f=>f.own!==k&&!C.some(s=>Vista3D.hit(s,f)))} // lo que ya toca cerrada no cuenta
  if((u.fx||fixed).some(f=>L.some(s=>Vista3D.hit(s,f))))return true;
  return units.find(o=>o!==u&&(o.cur??=shapes(o,amt(o.id).v)).some(f=>L.some(s=>Vista3D.hit(s,f))));
}
// Un paso de movimiento: cada pieza avanza hasta tocar algo. Un cajón empuja la puerta vecina que le estorba.
const softD=(s,z)=>s.sc?s.sc==='y':opOf(s,z)==='p'?false:(L=>L.length?L.some(q=>HG(q.hg).soft):HG('').soft)(s.cols.flatMap(c=>c.zones.filter(q=>q.k==='door')));
const softU=u=>{const s=u.s||S,k=u.id.slice(u.id.indexOf('#')+1);const[c,z]=k.slice(1).split('-');if(k[0]!=='p')return softD(s,s.cols[c]?.zones[z]);return HG(pushH(s,s.cols[c]?.zones[z]||{},G.hinges)).soft};
// Al cerrar: con cierre suave frena en el último tramo; sin él llega a la misma velocidad y golpea
const braking=(u,m)=>m.to>=m.v||m.v>.42?1:(u.sf??=softU(u))?Math.max(.17,m.v/.42*.6):Math.min(5,.24/Math.max(.01,m.v*(1-m.v)));
function advance(dt0){
  let more=false;frame++;const put=(u,v)=>{amt(u.id).v=v;u.cur=null;more=true};
  for(const u of units){const m=amt(u.id);if(m.v===m.to||m.hold===frame)continue;const dt=dt0*braking(u,m);
    let w=null;for(const k of[1,.5,.25,.1,.03]){const v=m.to>m.v?Math.min(m.to,m.v+dt*k):Math.max(m.to,m.v-dt*k);w=blocker(u,v);if(!w){put(u,v);break}}
    if(w&&w!==true&&!u.door&&w.door&&w.zone!==u.zone&&amt(w.id).v>.4){const o=amt(w.id),v=Math.max(.4,o.v-dt*.5);if(!blocker(w,v)){put(w,v);o.hold=frame}}
  }
  return more;
}
// Al cambiar el diseño: vuelve a colocar todo desde cerrado, sin animación
function settle(){
  shutR();if(!T)return;if(movOf!==J.cur){mov.clear();movOf=J.cur;cam.r=1;cam.t=[0,0,0]}
  makeUnits();const ids=new Set(units.map(u=>u.id));for(const k of[...mov.keys()])if(!ids.has(k))mov.delete(k);
  for(const u of units)amt(u.id).v=0;for(let i=0;i<150&&advance(.04);i++);
}
let aniT=0;
function animate(){
  aniT=performance.now();if(raf)return;let last=aniT;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f=now=>{raf=0;const dt=Math.min(.05,Math.max(0,now-last)/1000)/.45;last=now;let more;
    if(calm){for(let i=0;i<150&&advance(.04);i++);more=false}else{more=advance(Math.max(.01,dt));if(now-aniT>6000)more=false}
    if(is3)build3();if(more&&is3)raf=requestAnimationFrame(f)};
  raf=requestAnimationFrame(f);
}
function openAll(){makeUnits();for(const b of R.boxes)if(b.mv)amt(b.mv).to=+opened;if(is3)animate()}
// ---------- Puertas y cajones en el lugar completo ----------
let rmv=new Map(),opR=false; // como mov, con clave 'mueble#pieza'
const canOp=()=>isSet()&&is3&&!inst()&&!wk&&sst<0;
function shutR(){rmv.clear();opR=false}
// Todo lo que se mueve en el lugar, con lo que puede estorbarle: otros muebles, sus forros, paredes y aparatos
function makeR(){
  units=[];fixed=[];const LU=isLU();
  for(const w of LU?J.mon.walls.keys():[mw]){const wv=relW(w);
    for(const u of onWall(w)){const k=pkey(u.p),o={x:u.p.x-u.E.x0,y:u.p.y+u.r.lg,wv};fixed.push({x:u.p.x,y:u.p.y,z:0,w:u.w,h:u.h,d:u.s.D,wv,own:k});for(const b of u.r.boxes)if(b.mat==='l'||b.mat==='c')fixed.push(placeR(b,o));units.push(...unitsMv(u.r.boxes,k+'#',u.s,o))}
    if(room()&&LU)fixed.push({x:-1e3,y:0,z:-14,w:(wid(w)||4e3)+2e3,h:4e3,d:12,wv,wall:1});
    for(const f of feats(w))if(f.d>100)fixed.push({x:f.x,y:f.y,z:0,w:f.w,h:f.h,d:f.d,wv});
  }
  units.sort((a,b)=>a.door-b.door);
}
const placeR=(q,o)=>({...q,x:q.x+o.x,y:q.y+o.y,piv:q.piv?q.piv.ax?{...q.piv,y:q.piv.y+o.y}:{...q.piv,x:q.piv.x+o.x}:null,wv:o.wv});
function tapR(s){
  const id=s.u+'#'+s.mu,m=amt(id);m.to=m.to?0:1;
  if(s.mu[0]==='p'&&!m.to){const z=s.u+'#n'+s.mu.slice(1).replace(/-\d+$/,'-');for(const[k,o]of rmv)if(k.startsWith(z))o.to=0}
  $('msg3').hidden=true;makeR();animate();
}
function openR(){opR=!opR;makeR();for(const u of units)amt(u.id).to=+opR;syncView();animate()}
// Elige un mueble del lugar y muestra sus detalles
function pickR(k){selU(k);inR=true;if(ds==='l')ds='m';const i=J.items.findIndex(s=>s.id===curU().id);if(i!==J.cur)goto(i);act();$('panel').scrollTop=0}
// Sin nada elegido, el panel vuelve a los detalles del lugar
function freeR(){inR=false;ds='l';os=-1;note='';build3();panel();$('panel').scrollTop=0}
// Con el mueble ya elegido, otro toque elige el espacio tocado
function zoneR(P){const u=unit(curU()),x=P[0]-u.p.x+u.E.x0,y=P[1]-u.p.y-u.r.lg,C=u.r.cols;let c=C.findIndex(q=>x<=q.x+q.w+u.s.t/2);if(c<0)c=C.length-1;let z=C[c].zones.findIndex(q=>y>=q.y-u.s.t/2);if(z<0)z=C[c].zones.length-1;const g=gapAt(c,z,y,u.s,u.r);sel={c,z,g};ds='e';note='';panel();render3()}
// Hueco de ese espacio a la altura y
const gapAt=(c,z,y,s,r)=>{const q=s.cols[c].zones[z],g=r.cols[c].zones[z];return q.k==='drawer'||!q.s||q.i?-1:g.pos.filter(p=>y>g.y1+p+s.t/2).length};
function tap3(x,y){
  const hit=T?.pick(...ndc(x,y),ghost()?solids.filter(s=>!s.gh):solids,...view3()),s=hit?.s; // lo transparente deja pasar el toque
  if(s?.xi!==undefined&&tab==='d'&&ds!=='l'&&des()&&(!s.u||s.u===mk)){xi=s.xi;ds='e';OPEN.lib=true;build3();panel();$('s-lib')?.scrollIntoView({block:'start'});return}
  if(isSet()&&tab==='d'&&des()){if(s?.ob){inR=false;ds='l'}else{if(s?.u){if(inRoom()&&s.u===mk)zoneR(hit.p);else pickR(s.u)}else if(inR||os>=0)freeR();return}}
  if(s?.mu&&canOp()&&!des()&&!inst()){tapR(s);return}
  if(s?.ob&&lug()&&!document.body.classList.contains('show')){goW(s.ob[0]);os=s.ob[1];setV=null;build3();panel();return}if(s?.u){os=-1;if(document.body.classList.contains('show'))return;if(selU(s.u)){setV=null;build3()}else render3();panel();if(tab==='m')$('panel').scrollTop=0;return}
  if(s&&!isSet()&&(des()||tab==='d'&&ds==='e'&&!inst()&&!document.body.classList.contains('show'))){ // la columna y el espacio tocados son los que muestran sus altos
    let c=-1,z=-1;if(s.mv)[c,z]=s.mv.slice(1).split('-').map(Number);else{c=R.cols.findIndex(q=>hit.p[0]<=q.x+q.w+S.t/2);if(c<0)c=R.cols.length-1;z=R.cols[c].zones.findIndex(q=>hit.p[1]-R.lg>=q.y-S.t/2);if(z<0)z=R.cols[c].zones.length-1}
    const g=s.mv?-1:gapAt(c,z,hit.p[1]-R.lg,S,R);if(c!==sel.c||z!==sel.z||g!==(sel.g??-1)){sel={c,z,g};if(tab==='d'){ds='e';panel()}dims3()}}
  if(s?.pc){shown=s.pc.id;$('msg3').textContent=pcText(s.pc);$('msg3').hidden=false;tags3()}if(track()&&s?.un){pk=s.un;panel();$('panel').scrollTop=0;if(!s.mv)build3()}if(!s?.mv||des()||inst())return; // solo se abren al tocarlas en la vista de cliente
  makeUnits();const m=amt(s.mv);m.to=m.to?0:1;
  // Al cerrar una puerta entran también los cajones que tiene detrás
  if(s.mv[0]==='p'&&!m.to){const z='n'+s.mv.slice(1).replace(/-\d+$/,'-');for(const[k,o]of mov)if(k.startsWith(z))o.to=0}
  $('msg3').hidden=true;animate();
}
function go3(){
  if(bigCut()){cutOn=false;if(is3){panel();return}setTimeout(panel)}
  stopPlay();  is3=!is3;$('v3').setAttribute('aria-pressed',is3);$('front').toggleAttribute('hidden',is3);$('gl').hidden=!is3;$('msg3').hidden=$('tools3').hidden=$('tags3').hidden=!is3;if(!is3)$('dims3').setAttribute('hidden','');
  if(!is3){syncView();draw();return}
  try{T??=new Vista3D($('gl'));syncView();settle();build3();size3()}
  catch{is3=false;$('v3').setAttribute('aria-pressed',false);$('front').removeAttribute('hidden');$('gl').hidden=$('tools3').hidden=true;$('msg3').textContent='Este dispositivo no pudo abrir la vista 3D.';draw()}
}
function build3(){
  if(!T)return;syncTex();const floor=inst()?'#1f3a99':des()?'#d3daec':'#d9d0c3';
  if(isSet()){
    const seen=setSeen(),st=seen&&setSteps()[sst],fz=u=>st?.un.includes(pkey(u.p))&&play?flyOf(pkey(u.p)):0,pair=st?.j&&[st.j.a.p,st.j.b.p],q=rm3(),tp=!st||st.top?tops():[],wc=inst()?'#2f4db8':des()?'#eaeefa':'#efe9df';solids=[];VK=visK();
    for(const w of isLU()?J.mon.walls.keys():[mw]){
      const pv=relW(w),U=onWall(w).filter(u=>(!seen||seen.has(pkey(u.p)))&&fz(u)!==null);if(room()&&slab(w))solids.push({x:0,y:0,z:-14,w:wid(w)||q.x1,h:q.y1,d:12,color:wc,g:'y',piv:pv});if(showW(w)&&slab(w)||deep(w).length&&showW(w))solids.push(...featS(w,pv,wc));
      if(!showW(w)){for(const u of U)if(rowOf(u)==='f')solids.push({x:u.p.x,y:0,z:0,w:u.w,h:3,d:u.d,color:mix(floor,'#141a33',.18),g:'y',piv:pv});continue}
      solids.push(...U.flatMap(u=>pieces(u.s,u.r,{put:b=>{const m=b.mv&&!st&&rmv.get(pkey(u.p)+'#'+b.mv);if(m?.v){const q=placeR(pose(b,ez(m.v)),{x:u.p.x-u.E.x0,y:u.p.y+u.r.lg,wv:pv});return q.piv?q:{...q,piv:pv,wv:null}}return{x:b.x+u.p.x-u.E.x0,y:b.y+u.p.y+u.r.lg+(b.sk&&tp.length?sinkUp(b,u,topOf(u,tp)):0),z:b.z+fz(u)*1400,piv:pv}},pale:pair&&!pair.includes(u.p),u:pkey(u.p),gh:ghost()})));
      for(const t of tp)if(t.w===w)solids.push(...topS(t,pv));
      if(!st||st.top||st.end&&st.w>=w)for(const f of strips())if(f.w===w){const m=M(f.u.s.cf),i=IMG.get(m.id)?.img;solids.push({x:f.x,y:f.y,z:f.z,w:f.wd,h:f.h,d:f.d,color:m.color,img:i?.complete&&i.naturalWidth?i:null,tw:m.tw,th:m.th,g:'y',piv:pv})}
    }
    T.build(solids,[(q.x0+q.x1)/2,(q.z0+q.z1)/2,Math.max(q.x1-q.x0,q.y1,q.z1-q.z0)*(perOn()&&!isLU()?1.05:.9),floor]);render3();return}
  const up=(p,l)=>l?{...p,y:p.y+l,piv:p.piv&&p.piv.y!==undefined?{...p.piv,y:p.piv.y+l}:p.piv}:p;if(isArm())unitsOf(S,R);const st=isArm()&&stp>=0,done=play&&stp===stepsOf(J.cur).length-1,lg=st&&!done?R.lb:R.lg;solids=pieces(S,R,{put:b=>up(st||!b.mv?{x:b.x,y:b.y,z:b.z,piv:null}:pose(b,ez(amt(b.mv).v)),lg),inst:inst()||des(),hinges:true,gh:ghost(),ids:inst()||des()?pids(J.cur):null,steps:st&&!done?stepsOf(J.cur):null,step:stp,fly:play?flyOf:null,...(isArm()&&stp<0?{noF:noF&&track(),gone:track()?goneOf():null,pk:track()?pk:null}:{})});
  const q=stBox(),low=Math.min(0,...solids.map(s=>s.y));T.build(solids,q?[q.c[0],q.c[2],q.r*1.3,floor]:[S.W/2,S.D/2,Math.max(S.W,S.H,perOn()?S.W/2+1000:0)*1.1,floor,st&&!q&&R.lb?low:0]);render3(); // el piso baja si el forro de abajo se separa
}
const stBox=()=>{const st=isArm()&&stp>=0?stepsOf(J.cur)[stp]:null;return st?.box?boxView(R,st):null},ext3=()=>isSet()?setExt():{...R.ext,y1:R.ext.y1+R.lg},view3=()=>{if(isSet()){if(m3?.on)return m3.v;const g=setV||setGoal();return[[g[0]+cam.t[0],g[1]+cam.t[1],g[2]+cam.t[2]],g[3],cam]}const E=grow(ext3()),q=stBox();if(!(isArm()&&stp>=0))E.y1+=R.sink?.up||0;if(q)return[q.c.map((v,i)=>v+cam.t[i]),q.r,cam];return[[(E.x0+E.x1)/2+cam.t[0],E.y1/2+cam.t[1],E.d/2+cam.t[2]],Math.hypot(E.x1-E.x0,E.y1,E.d)/2*(des()&&dz.cot?1.08:1),cam]},render3=()=>{if(T&&isSet()&&(room()||isLU())&&visK()!==VK){build3();return}if(T){if(perOn()){if(!T.fig)T.figure(perMesh());T.at=perAt()}else T.at=null}T?.render(...view3());tags3();dims3();$('center').disabled=cam.r===1&&cam.t.every(v=>!v)};
const ndc=(x,y)=>{const r=gl.getBoundingClientRect();return[(x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2]};
// El centro de la vista nunca sale del mueble, para no perderlo de vista
const hold=()=>(isSet()?(q=>[q.x1-q.x0,q.y1,q.z1-q.z0])(rm3()):[ext3().x1-ext3().x0,ext3().y1,ext3().d]).forEach((v,i)=>cam.t[i]=clamp(cam.t[i],[-v/2,v/2]));
function pan3(dx,dy){const r=gl.getBoundingClientRect(),s=T.shift(dx/r.width*2,-dy/r.height*2,view3()[1],cam);cam.t=cam.t.map((v,i)=>v-s[i]);hold()}
// Acerca hacia el punto del mueble que está bajo los dedos o el ratón; al alejar, vuelve poco a poco al centro
function zoom3(x,y,k){
  const r=clamp(cam.r*k,[.08,2.5]),f=r/cam.r;if(f===1)return;
  if(f<1){const[c]=view3(),p=T.pick(...ndc(x,y),solids,...view3()).p;cam.t=cam.t.map((v,i)=>v+(p[i]-c[i])*(1-f))}
  else{const g=clamp((1.1-r)/(1.1-cam.r),[0,1]);cam.t=cam.t.map(v=>cam.r>=1.1?0:v*g)}
  cam.r=r;hold();
}
const center3=()=>{cam.r=1;cam.t=[0,0,0];if(isSet()&&isLU())aimC();render3()};
function size3(){const v=gl;if(!T||!v.clientWidth||!v.clientHeight)return;T.size(v.clientWidth,v.clientHeight);render3()}
const pts=new Map(),gl=$('gl');let tap=null;
gl.addEventListener('webglcontextlost',e=>{e.preventDefault();T=null;if(is3)go3()});
gl.addEventListener('contextmenu',e=>e.preventDefault());
gl.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);tap=pts.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null;gl.setPointerCapture(e.pointerId);
  if(m3){const m=m3.on;m3=null;if(m){if(inRoom()&&curU().id!==S.id)pickR(mk);else{build3();panel();commit()}}} // un segundo dedo suelta el mueble
  if(pdg&&pts.size>1)pdg=null;if(T)perDown(e);if(pdg)return;
  if(T&&mvOn&&canMv()&&pts.size===1&&!moving&&!e.shiftKey&&!e.button&&(isLU()||Math.abs(Math.cos(cam.a))>.3)){let h=T.pick(...ndc(e.clientX,e.clientY),solids,...view3());const pw=h.s?.u&&J.mon.pl.find(p=>pkey(p)===h.s.u)?.w;if(pw!==undefined&&pw!==mw&&isLU()){goW(pw);setV=null;build3();h=T.pick(...ndc(e.clientX,e.clientY),solids,...view3())}if(h.s?.ob&&lug()&&h.s.ob[0]===mw){os=h.s.ob[1];const o=feats()[os];m3={id:e.pointerId,x:e.clientX,y:e.clientY,p:h.p,px:o.x,py:o.y,o:true,v:view3().map((v,i)=>i===2?{...v,t:[...v.t]}:v)}}else{const p=h.s?.u&&J.mon.pl.find(p=>pkey(p)===h.s.u);if(p&&p.w===mw&&Math.abs(Math.cos(cam.a))>.3)m3={k:h.s.u,id:e.pointerId,x:e.clientX,y:e.clientY,p:h.p,px:p.x,py:p.y,v:view3().map((v,i)=>i===2?{...v,t:[...v.t]}:v)}}}});
gl.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p||!T)return;if(tap){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return;tap=null;pts.set(e.pointerId,[e.clientX,e.clientY]);return}$('msg3').hidden=true;const two=()=>{const[a,b]=[...pts.values()];return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]};
  if(pdg&&e.pointerId===pdg.id){perMove(e);return}
  if(m3&&e.pointerId===m3.id){ // el punto que se tocó sigue al dedo, en el plano del frente
    const q=T.onPlane(...ndc(e.clientX,e.clientY),m3.p[2],...m3.v);if(!q)return;if(!m3.on&&m3.k&&m3.k!==mk){mk=m3.k;os=-1}const d=T.shift(28/Math.max(1,gl.clientHeight),0,m3.v[1],m3.v[2]);m3.on=true;const sx=Math.abs(e.clientX-m3.x),sy=Math.abs(e.clientY-m3.y);if(sy>24&&sy>sx*.6)m3.up=true; // de lado no cambia de altura, aunque la perspectiva engañe
    const ny=m3.up?m3.py+q[1]-m3.p[1]:m3.py;if(m3.o)moveO(m3.px+q[0]-m3.p[0],ny,m3.py,Math.max(8,Math.hypot(...d)));else moveU(m3.px+q[0]-m3.p[0],ny<120?0:ny,m3.py,Math.max(8,Math.hypot(...d)));
    if(!m3.raf)m3.raf=requestAnimationFrame(()=>{if(m3){m3.raf=0;build3();m3.o?oLive():monLive()}});return}
  if(pts.size===2){const a=two();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=two();pan3(b[0]-a[0],b[1]-a[1]);zoom3(b[0],b[1],a[2]/b[2])}
  else if(pts.size>2)pts.set(e.pointerId,[e.clientX,e.clientY]);
  else if(moving||e.shiftKey||e.buttons&6){pan3(e.clientX-p[0],e.clientY-p[1]);pts.set(e.pointerId,[e.clientX,e.clientY])}
  else{cam.a-=(e.clientX-p[0])*.01;cam.p=clamp(cam.p+(e.clientY-p[1])*.01,[-.1,1.5]);pts.set(e.pointerId,[e.clientX,e.clientY])}
  render3()});
for(const n of['pointerup','pointercancel'])gl.addEventListener(n,e=>{pts.delete(e.pointerId);const t=tap;tap=null;if(perEnd(e))return;if(m3&&m3.id===e.pointerId){const m=m3.on;m3=null;if(m){if(inRoom()&&curU().id!==S.id)pickR(mk);else{build3();panel();commit()}return}}if(n==='pointerup'&&t&&!e.button&&e.timeStamp-t.t<700)tap3(t.x,t.y)});
gl.addEventListener('wheel',e=>{e.preventDefault();if(!T)return;zoom3(e.clientX,e.clientY,Math.exp(clamp(e.deltaY,[-200,200])*.0015));render3()},{passive:false});

// ---------- Campos: data-p dice qué dato cambia ----------
// S = mueble actual, I.n = mueble n, M.id = melamina, G = taller, J = proyecto, q/c = espacio y columna elegidos
function ref(p){const a=p.split('.');let o={S,G,J,U:curU(),W:wall(),V:J.mon.walls,Q:room(),CT:J.mon.ct,X:cxp(),O:oRef(),D:G.def,I:J.items,q:cur()[1],c:cur()[0]}[a[0]];if(a[0]==='M'||a[0]==='H'||a[0]==='E'){o=a[0]==='M'?M(a[1]):a[0]==='H'?HG(a[1]):EM(a[1]);a.splice(1,1)}for(const k of a.slice(1,-1))o=o?.[k];return[o,a[a.length-1]]}
const lim=p=>LIM[p.replace(/^([MH])\.[^.]+/,'$1').replace(/^I\.\d+/,'I').replace(/^V\.\d+/,'V').replace(/^Q\.c\.\d+/,'Q.c')],id=p=>'i-'+p.replaceAll('.','-');
const lbl=(l,s)=>`<span>${l}${s?`<small>${s}</small>`:''}</span>`;
const num=(p,l,s='',ph='')=>{if(pinLk()&&PMON.test(p))return'';const[o,k]=ref(p),z=/^(q\.(h|ih|hn|rw|tx|ty|oh)|c\.w)$|price$|\.pr\.|rate$|extra$|hrs$|^CT\.pr$|^J\.mn\.[wc]$|^S\.(g[dcm]|pn|skx|skp)$|^W\.w$|^V\.\d+\.w$|^Q\.(h|fr)$/.test(p)&&!o[k]||o[k]==null;return`<label class="f">${lbl(l,s)}<input type="text" inputmode="decimal" autocomplete="off" id="${id(p)}" data-p="${p}" value="${z?'':o[k]}" placeholder="${ph||(z?0:'')}"></label>`};
const txt=(p,l,s='',area=0,ph='')=>{const[o,k]=ref(p);return`<label class="f w">${lbl(l,s)}${area?`<textarea rows="3" id="${id(p)}" data-p="${p}" data-t placeholder="${ph}">${esc(o[k])}</textarea>`:`<input type="text" id="${id(p)}" data-p="${p}" data-t value="${esc(o[k])}" placeholder="${ph}">`}</label>`};
const pick=(p,l,list,s='')=>{const[o,k]=ref(p);return`<label class="f">${lbl(l,s)}<select id="${id(p)}" data-p="${p}">${list.map(([v,n])=>`<option value="${v}"${v==o[k]?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`};
const chk=(p,l,s='')=>{const[o,k]=ref(p);return`<label class="f">${lbl(l,s)}<input type="checkbox" id="${id(p)}" data-p="${p}"${o[k]?' checked':''}></label>`};
const step=(a,l,v)=>`<div class="f"><span>${l}</span><span class="st"><button data-a="${a}-" aria-label="Menos: ${l}">−</button><b>${v}</b><button data-a="${a}+" aria-label="Más: ${l}">+</button></span></div>`;
const seg=(a,list,v)=>`<div class="seg">${list.map(([k,n])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k==v}">${n}</button>`).join('')}</div>`;
const btn=(a,t,v='',o='')=>`<button data-a="${a}" data-v="${v}" ${o}>${t}</button>`,off=c=>c?' disabled':'';
const say=()=>`<p class="mut" role="status">${full?'No queda espacio en este navegador: los últimos cambios no se están guardando. Descarga una copia y quita alguna textura o proyecto.':esc(note)}</p>`;
const canSave=()=>dl||!window.claude?.use,noSave='<p class="mut">En esta vista no se pueden descargar archivos.</p>';
const mats=()=>G.mats.map(m=>[m.id,m.name]);

// ---------- Categorías plegables ----------
// Cada una recuerda si está abierta y, cerrada, resume lo que contiene
const OKEY='taller-melamina-secciones';let OPEN={};try{OPEN=JSON.parse(localStorage.getItem(OKEY))||{}}catch{}
const FCL=(s,b)=>M(b.bf?s.cf:s.cl||s.cf); // color de una hoja exterior: el frente ciego va como las puertas
const plus=a=>a.filter(Boolean).join(', ');
const mil=v=>fmt(v,v%1?1:0),lights=(a,b,c)=>a===b&&b===c?`${mil(a)} mm`:`${mil(a)}, ${mil(b)} y ${mil(c)} mm`;
const isIn=(s=S)=>(s.dpos||G.hw.door)==='inset',posSeg=()=>seg('dpos',[['over','Por fuera'],['inset','Por dentro']],isIn()?'inset':'over'); // frentes por fuera del cuerpo o entre las paredes
const SUM={
  def:()=>`Tablero de ${G.def.t} mm, ${G.def.fo?`fondo de ${G.def.bg?G.def.t:G.def.b} mm`:'sin fondo'}`,
  lib:()=>S.xp?.length?`${S.xp.length} pieza${S.xp.length>1?'s':''}`:'Repisas y paneles',
  cub:()=>J.mon?.ct?`${J.mon.ct.n}, ${ctM(J.mon.ct.mm)}`:'No lleva',
  pin:()=>!cnd?'Sin candado':pinLk()?'Cerrado':'Abierto ahora',
  luz:()=>`${isIn()?'Por dentro':'Por fuera'}, luz `+lights(S.gd||G.hw.gap,S.gc||G.hw.gapc,S.gm||G.hw.gapm),
  med:()=>`${S.W} × ${S.pat&&S.tot?S.H+S.ph:S.H} × ${S.D} mm${S.q>1?`, ${S.q} iguales`:''}`,mel:()=>`${M(S.cb).name}${S.cf!==S.cb?` y ${M(S.cf).name}`:''}, ${S.t} mm`,for:()=>plus([S.ll&&'izquierdo',S.lr&&'derecho',S.lt&&'arriba',lbOn(S)&&'abajo'])+(hasF(S)&&S.cl&&S.cl!==S.cf?`, ${M(S.cl).name}`:'')||'Sin forro',
  tar:()=>S.sk?`${S.skn===2?'Dos tinas':'Una tina'}, ${S.skw} × ${S.skd} mm`:'No lleva',
  fon:()=>S.fo?`Por ${S.bk==='in'?'dentro':'fuera'}, ${S.bg?'igual que el cuerpo, ':''}${bfOf(S)} mm`:'Sin fondo',
  cjs:()=>`Laterales por ${S.dl==='in'?'dentro':'fuera'}, base ${S.db==='in'?'interna':'externa'}`,
  tir:()=>{const q=cur()[1];return hasTr(q)?'A tu medida':'Automática'},
  bis:()=>`${HG(pushH(S,cur()[1],G.hinges)).name}, ${zone().hp?.length||0} por hoja`,pro:()=>J.name,
  ver:()=>newV?'Hay una nueva':APP,mats:()=>`${G.mats.length} melaminas`,puer:()=>`${G.hw.door==='inset'?'Dentro del cuerpo':'Por fuera'}, luz ${lights(G.hw.gap,G.hw.gapc,G.hw.gapm)}`,hin:()=>HG('').name,caj:()=>`Riel de ${fmt(G.hw.rail,G.hw.rail%1?1:0)} mm`,rep:()=>`Holgura ${fmt(G.hw.shelf,G.hw.shelf%1?1:0)} mm, retiro ${G.hw.back} mm`,
  cut:()=>`Sierra ${fmt(G.cut.kerf,G.cut.kerf%1?1:0)} mm, refilado ${G.cut.trim} mm`,ret:()=>{const n=G.off.reduce((a,o)=>a+o.q,0);return n?`${n} guardado${n>1?'s':''}`:'Ninguno'},biz:()=>G.biz.name||'Sin completar',logo:()=>G.biz.logo?['Sin marca de agua','Marca suave','Marca media','Marca fuerte'][G.biz.wm]:'Sin logo',
  cor:()=>`${{over:'Techo encima',in:'Techo entre costados',l:'Techo sobre el izquierdo',r:'Techo sobre el derecho'}[S.top]}, ${S.bot==='under'?'base debajo':'base entre costados'}`,ord:()=>{const g=zone();return`${S.cols.length>1?S.cols.length+' columnas':'Una columna'}, ${g.w} mm`},
  man:()=>{const n=careOf().filter(t=>!mnOn(t.k)).length,e=Object.keys(J.mn.ed).length||Object.keys(G.man.ed).length;return[e&&'Con tus cambios',n&&`${n} tema${n>1?'s':''} sin incluir`].filter(Boolean).join(', ')||'Textos, temas y garantía'},cli:()=>[J.name,J.client.split('\n')[0]].filter(Boolean).join(', '),mano:()=>`${fmt(J.items.reduce((a,s)=>a+s.hrs*s.q,0),1)} h, ganancia ${fmt(mgOf(J,G),mgOf(J,G)%1?1:0)} %`,gan:()=>`${G.biz.rate?money(G.biz.rate)+' por hora, ':''}${fmt(G.biz.margin,G.biz.margin%1?1:0)} %`,copia:()=>'Todo en un archivo',prec:()=>{const n=[...G.mats,...G.hinges,G.fondo].filter(x=>!x.price).length+['c','s','j','p'].filter(k=>!G.pr[k]).length;return n?`${n} sin precio`:'Completos'},
  cie:()=>S.bs?`${S.bw} mm a la ${S.bs==='l'?'izquierda':'derecha'}`:'No lleva',esq0:()=>CT[room()?.c[0].t]||'',esq1:()=>CT[room()?.c[1].t]||'',hol:()=>`${room()?.hg} mm contra la pared`,
  seq:()=>MODES[seqOf(S)][0],ens:()=>EMODES[eMode()][0],uni:()=>{const n=Object.values(joinN()).reduce((a,b)=>a+b,0);return n?`${n} tornillos`:'Ninguna'},lista:()=>`${J.mon.pl.length} mueble${J.mon.pl.length>1?'s':''}`,org:()=>J.mon.walls.length>1?`${J.mon.walls.length} paredes`:wall().w?`${wall().w} mm de ancho`:'1 pared',traer:()=>'Nuevo o de otro proyecto'
};
const sec=(id,t,html,def)=>`<details class="sec" id="s-${id}" data-sec="${id}"${OPEN[id]??def?' open':''}><summary><span>${t}</span>${SUM[id]?`<small data-sum="${id}">${esc(SUM[id]())}</small>`:''}</summary>${html}</details>`;
$('panel').addEventListener('toggle',e=>{const k=e.target.dataset?.sec;if(!k||OPEN[k]===e.target.open)return;OPEN[k]=e.target.open;try{localStorage.setItem(OKEY,JSON.stringify(OPEN))}catch{}},true);
// ---------- Diseño ----------
const warns=(L=[R])=>{const w=(r,t,c)=>r[t].map(x=>`<li class="${c}">${L.length>1?esc(J.items[L.indexOf(r)].name)+'. ':''}${x}</li>`).join('');const h=L.map(r=>w(r,'err','e')).join('')+(L.length>1?'':w(L[0],'warn',''));return h?`<ul class="warn">${h}</ul>`:''};
function shelves(q,g){
  if(!q.s)return'';
  return`<p class="mut">${q.k==='door'&&!opened?'Pulsa Puertas, arriba, para abrirlas y arrastra las repisas':'Arrastra las repisas en el dibujo'}, o escribe su altura: el espacio libre desde ${q.k==='door'&&q.i?'la repisa que cubre los cajones':'la base'} hasta la repisa.</p>`+
  g.pos.map((p,i)=>`<div class="f"><label for="i-q-sp-${i}">Altura de la repisa ${i+1} (mm)${q.s>1&&(!i||i===q.s-1)?`<small>${i?'La de más arriba':'La de más abajo'}</small>`:''}</label><span class="st"><input type="text" inputmode="numeric" autocomplete="off" id="i-q-sp-${i}" data-p="q.sp.${i}" value="${Math.round(p)}"><button data-a="delS" data-v="${i}" aria-label="Quitar la repisa ${i+1}">✕</button></span></div>`).reverse().join('')+
  `<div class="row">${btn('even','Repartir por igual')}</div>`;
}
const boxInfo=()=>{const g=zone();return g.bw>0?`La caja mide ${g.bw} mm de ancho por fuera, y la trasera ${Math.max(0,g.bw-(S.dl==='in'?0:2*S.t))} mm.`:''},rails=()=>num('q.rw','Ancho del riel (mm)','Por lado. Vacío = el del taller',G.hw.rail)+`<p class="mut" id="binfo">${boxInfo()}</p>`;
const pinfo=()=>`Lleva ${R.hw.leg} pata${R.hw.leg>1?'s':''} y ${R.hw.ls} tornillo${R.hw.ls>1?'s':''} para fijarlas. Elige tornillos más cortos que el tablero de ${S.t} mm. El cuerpo mide ${R.ext.y1+R.lb} mm de alto; con las patas, ${R.ext.y1+R.lg} mm.`;
const linfo=()=>{const E=R.ext;return`Con forro, el mueble mide ${E.x1-E.x0} × ${E.y1+R.lb} mm${S.pat?', sin contar las patas':''}. Las hojas tienen ${Math.round(R.ld)} mm de fondo. Atorníllalas desde dentro del cuerpo con tornillos de ${Math.floor((2*S.t-5)/5)*5} mm como máximo, para que no asomen.`};
const joinY=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a[a.length-1]:String(a[0]??'');
const lift=g=>!g.ns?'':g.q==='up'?` Lleva ${g.ns} ${g.ns>1?'pistones o elevadores':'pistón o elevador'}. Factor de potencia (alto × peso): ${g.lf}. Con pistones, entre ${Math.ceil(g.lf/180)*10} y ${Math.ceil(g.lf/90)*10} N en total, según dónde se fijen; elige con la tabla del fabricante.`:` Lleva ${g.ns} ${g.ns>1?'compases':'compás'} con freno para sostenerla abierta a 90°.`;
const hinfo=g=>g.hp?`Montaje: ${joinY(g.mt.map(m=>`${MOUNT[m][0]} (${MOUNT[m][1]})`))}. Cada hoja pesa unos ${Math.round(g.kg)} kg. ${g.ns?`Perforado desde el borde izquierdo: ${joinY(g.hp)} mm.`:`Alturas de perforado desde abajo: ${joinY(g.hp)} mm.`}${lift(g)}${HG(g.hg).push?' Se abre empujando, sin agarradera.':''}${HG(g.hg).zero&&!g.ns?(g.zn?' Aquí la puerta no despeja del todo el hueco, por la puerta o el cajón de al lado, o por ir dentro del cuerpo: los cajones interiores sí llevan suplemento en ese lado.':' Los cajones interiores no necesitan suplemento.'):''}`:'';
// ---------- Agarraderas ----------
const fronts=()=>R.boxes.filter(b=>b.mat==='f'&&!b.nopull&&b.mv.slice(1).startsWith(`${sel.c}-${sel.z}-`)),tinfo=()=>{const b=fronts()[0];return b?`Para perforar: ${handleAt(b,S.H)}.`:''};
const TR=['to','tp','ty','tq','tx'],hasTr=q=>TR.some(k=>q[k]),noTr=q=>Object.assign(q,{to:'',tp:'',ty:0,tq:'',tx:0}),likeTr=q=>S.cols.flatMap(c=>c.zones).filter(z=>z!==q&&z.k===q.k&&z.dir===q.dir);
// Cómo se abren puertas y cajones: en todo el mueble (Detalles) o solo en el espacio q
const hsT={g:'Sin agarraderas: queda un hueco sobre cada frente, con una tira de melamina metida detrás',p:'Sin agarraderas: un pulsador por cada puerta y cajón'},HSL=[['','Agarradera'],['g','Hueco para la mano'],['p','Al empujar']];
const ownO=q=>!!(q.os||q.ob||q.oh),clrO=q=>{delete q.os;delete q.ob;delete q.oh},segO=(a,t,s,L,v)=>`<div class="f w">${lbl(t,s)}${seg(a,L,v)}</div>`;
function pRoof(){const ov=S.top==='over'&&S.tv;return S.sk||isIn()?'':segO('tv','Techo',ov?`Va encima de los costados y sale ${S.t+1} mm, al ras con los frentes`:'Hasta la cara de los frentes, tapa por arriba el hueco',[['0','Normal'],['1','Hasta los frentes']],ov?'1':'0')}
function pOpen(q){
  if(q){const m=opOf(S,q),dr=q.k==='drawer',side=!dr&&q.dir==='side',Z=zsOf(S).filter(z=>z.k!=='open'),key=z=>opOf(S,z)+(opOf(S,z)==='g'?ghOf(S,z)+'|'+hbOf(S,z):'');
    return segO('zhs',dr?'Cómo se abren estos cajones':q.d===2&&side?'Cómo se abren estas puertas':'Cómo se abre esta puerta',hsT[m]||'Solo cambia este espacio',HSL,m)+
    (m==='g'?num('q.oh','Alto del hueco (mm)','De 20 a 50. Lo cómodo es de 30 a 40',S.hg)+(side?q.i?'<p class="mut">Con cajones detrás, el hueco va arriba.</p>':segO('zhb','Hueco de esta puerta'.replace('esta puerta',q.d===2?'estas puertas':'esta puerta'),'En lo alto conviene abajo',[['t','Arriba'],['b','Abajo']],hbOf(S,q)||'t'):'')+(sel.z?'':pRoof()):'')+
    (Z.some(z=>key(z)!==key(q))?`<div class="row">${btn('zAll','Usar en todo el mueble')}</div>`:'')}
  const n=zsOf(S).filter(z=>z.k!=='open'&&ownO(z)).length;
  return segO('hs','Cómo se abren',hsT[S.hs]||'Para un solo espacio, tócalo en el dibujo',HSL,S.hs)+(n?`<p class="mut">${n>1?`${n} espacios tienen`:'Un espacio tiene'} su propio ajuste. Lo que elijas aquí cambia todos.</p>`:'')+
  (S.hs==='g'?num('S.hg','Alto del hueco (mm)','De 20 a 50. Lo cómodo es de 30 a 40')+(zsOf(S).some(q=>q.k==='door'&&q.dir==='side')?segO('hb','Hueco de las puertas','En muebles colgados conviene abajo',[['','Arriba'],['b','Abajo']],S.hb):''):'')+(anyG(S)?pRoof():'')+
  (J.items.some(s=>s.hs!==S.hs||S.hs==='g'&&(s.hg!==S.hg||s.hb!==S.hb))?`<div class="row">${btn('hsAll','Usar en todos los muebles')}</div>`:'');
}
function pHandle(q){
  const b=fronts()[0];if(!b)return'';const h=handle(b,S.H),dr=q.k==='drawer',side=!!b.door,many=likeTr(q).length;
  return sec('tir',dr?'Agarraderas de estos cajones':q.d===2?'Agarraderas de estas puertas':'Agarradera de esta puerta',`<p class="mut">${opened?'Pulsa Puertas, arriba, para cerrarlas y arrástrala':'Arrástrala en el dibujo'}, o elige su sitio aquí.</p>
  <div class="f w"><span>Altura</span>${seg('tp',[...(dr?[]:[['','Auto']]),['t','Arriba'],['m','Centro'],['b','Abajo']],q.ty?'-':q.tp||(dr?'m':''))}</div>
  ${num('q.ty','Altura exacta (mm)',`Del borde de abajo ${dr?'del frente':'de la puerta'} al centro de la agarradera`,Math.round(h.cy))}
  ${side?'':`<div class="f w"><span>De lado a lado</span>${seg('tq',[['l','Izquierda'],['c','Centro'],['r','Derecha']],q.tx?'-':q.tq||'c')}</div>`}
  ${num('q.tx',side?'Distancia al canto (mm)':'Desde la izquierda (mm)',side?'Del canto que se abre al centro de la agarradera':'Del borde izquierdo al centro de la agarradera',Math.round(h.cx))}
  <div class="f w"><span>Cómo va puesta</span>${seg('to',[['v','Vertical'],['h','Horizontal']],h.o)}</div><p class="mut" id="tinfo">${tinfo()}</p>
  <div class="row">${many?btn('trAll',dr?'Usar en todos los cajones':'Usar en todas las puertas'):''}${btn('trNo','Volver a la automática','',off(!hasTr(q)))}</div>`);
}
const warnE=()=>R.err.length?`<ul class="warn">${R.err.map(x=>`<li class="e">${x}</li>`).join('')}</ul>`:'',warnT=()=>R.warn.length?`<h3>Ten en cuenta</h3><ul class="warn">${R.warn.map(x=>`<li>${x}</li>`).join('')}</ul>`:''; // errores arriba, consejos al final
let ds='m',cs='l'; // parte abierta de Diseño y de Cortes
const sub=(a,L,v)=>`<div class="sub" role="group" style="grid-template-columns:repeat(${L.length},auto)">${L.map(([k,n])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`,nxt=(t,a,v)=>`<div class="nxt">${btn(a,t,v)}</div>`;
const icn=p=>`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${p}</svg>`,IC={s:icn('<path d="M4 3h16v18H4zM4 12h16"/>'),p:icn('<path d="M4 3h16v18H4zM15.500 10v4"/>'),c:icn('<path d="M4 3h16v18H4zM4 12h16M10 7.500h4M10 16.500h4"/>'),d:icn('<path d="M4 3h16v18H4zM12 3v18"/>')};
const subC=()=>sub('cs',[['l','Piezas'],['t','Plano de corte'],['e','Etiquetas']],tab==='t'?'t':cs);
const isB=()=>!!S.bs&&sel.c===(S.bs==='l'?0:S.cols.length-1);
// Qué parte se cambia: todo el espacio o uno de los huecos que dejan sus repisas
function pGaps(q,g){
  const L=gapsQ(q,g),n=L.length;if(!n)return'';const O=[[-1,'Todo'],...L.map((_,i)=>[i,gapName(i,n)]).reverse()],i=gapN();
  return`<h3>Qué parte quieres cambiar</h3><div class="gaps">${O.map(([k,t])=>`<button data-a="gp" data-v="${k}" aria-pressed="${k===i}">${t}${k<0?'':`<small>${Math.round(L[k].hi-L[k].lo)} mm</small>`}</button>`).join('')}</div>
  <p class="mut">${i<0?`Cada repisa separa dos huecos. Elige uno para ponerle puerta o cajones y dejar ${n>2?'los demás':'el otro'} como ${n>2?'están':'está'}.${n>3?' El 1 es el de más abajo.':''}`:'Al ponerle puerta o cajones, las repisas que lo limitan pasan a ser fijas.'}</p>`;
}
// Encabezado fijo de Diseño: el lugar, los muebles en dos filas (arriba los colgados, abajo los del piso) y las partes del mueble
function pHead(){
  const row={h:[],f:[]};J.items.forEach((s,i)=>{for(const k of['h','f']){const L=J.mon.pl.filter(p=>p.id===s.id&&(p.y>=1?'h':'f')===k);if(L.length)row[k].push({s,i,n:L.length,at:Math.min(...L.map(p=>p.w*1e6+p.x))})}});
  const two=row.h.length&&row.f.length,fila=(k,t)=>{const L=row[k].sort((a,b)=>a.at-b.at||a.i-b.i);return L.length?`<div class="mrow">${row.h.length?`<small>${t}</small>`:''}<div class="chips" role="group" aria-label="${t}">${L.map(({s,i,n})=>btn('item',esc(s.name)+(n>1?` × ${n}`:''),i,`data-n="${n}" aria-pressed="${ds!=='l'&&i===J.cur}"`)).join('')}</div></div>`:''};
  return`<div class="dhead"><div class="dnav"><button data-a="ds" data-v="l" class="lug" aria-pressed="${ds==='l'}"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 23V6l10-3 10 3v17M3 18l6-3h8l6 3M9 15V5M17 15V5"/></svg>Lugar</button><div class="mrows">${fila('h','Colgados')}${fila('f','En el piso')}</div>${btn('adding','<b aria-hidden="true">+</b>','','class="mas" aria-label="Añadir un mueble" aria-expanded="'+adding+'"')}</div>
  ${ds==='l'?'':`${des()&&is3&&room()?`<div class="dver">${[['solo','Ver solo este mueble',!inRoom()],['toR','Verlo en el lugar',inRoom()]].map(([a,t,on])=>btn(a,t,'',`aria-pressed="${on}"`)).join('')}</div>`:''}${sub('ds',[['m','Medidas'],['e','Espacios'],['a','Materiales'],['x','Detalles']],ds)}`}</div>`;
}
// Con poca altura (teléfono) solo quedan fijas las partes del mueble; lo demás del encabezado se va con el desplazamiento
function headY(){const p=$('panel'),h=p.querySelector('.dhead');if(!h){p.style.removeProperty('--sm');return}const s=h.querySelector('.sub')?.offsetHeight||0,all=p.clientHeight>=540,H=h.offsetHeight;h.style.top=all?'0px':`${s-H}px`;p.style.setProperty('--sm',(all?H:s)+12+'px')}
// Color del forro. Vacío = el de las puertas
const hasF=s=>s.ll||s.lr||s.lt||lbOn(s),clP=()=>pick('S.cl','Forro exterior',[['','Igual que las puertas'],...mats()]);
const clAll=()=>J.items.filter(s=>s!==S&&hasF(s)&&s.cl!==S.cl).length?`<div class="row">${btn('clAll','Usar este color de forro en todos')}</div>`:'';
const pCl=()=>hasF(S)?clP()+clAll():`<div class="f"><span>Forro exterior<small>Este mueble no lleva</small></span>${btn('goF','Poner forro')}</div>`;
// Tarja: dónde va, qué hueco pide y qué cambia en el mueble
const skI=()=>{const k=R.sink;if(!k)return'';const m=Math.round;return`Hueco de unos ${m(k.cw)} × ${m(k.cd)} mm, con el centro a ${m(k.x)} mm de la izquierda y el borde a ${m(S.D-k.cz-k.cd)} mm del frente. Antes de cortar, usa la plantilla que trae tu tarja.`};
const pSink=()=>sec('tar','Tarja',`${seg('skO',[['0','Sin tarja'],['1','Con tarja']],S.sk?'1':'0')}${S.sk?`
  <div class="f w"><span>Tinas</span>${seg('skn',[[1,'Una'],[2,'Dos']],S.skn)}</div>
  ${num('S.skw','Ancho (mm)','De lado a lado, con la ceja. Viene en la ficha de tu tarja')}${num('S.skd','Fondo (mm)','De adelante hacia atrás')}${num('S.skh','Profundidad de la tina (mm)')}${num('S.skx','Centro desde la izquierda (mm)','Vacío = centrada',R.sink?Math.round(R.sink.x):'')}
  <p class="mut" id="skinfo">${skI()}</p>
  <div class="f w">${lbl('Montaje',S.skm==='e'?'Se fija por debajo de una cubierta de piedra o similar':'La ceja se apoya encima')}${seg('skm',[['s','Sobrepuesta'],['e','Bajo cubierta']],S.skm)}</div>
  ${S.cols.length===1?`<div class="f w">${lbl('Techo del mueble',S.skt==='c'?'Una hoja entera; el hueco se corta con caladora':'Dos tiras de canto, adelante y atrás. Es lo habitual con cubierta')}${seg('skt',[['r','Dos amarres'],['c','Con hueco']],S.skt)}</div>`:'<p class="mut">Con varias columnas, el techo va completo y con hueco.</p>'}
  ${chk('S.skf','Con llave','Solo cambia el dibujo y la lista de compra')}${S.fo?chk('S.skb','Hueco en el fondo para la tubería','De 400 × 300 mm como máximo'):''}${num('S.skp','Precio de la tarja y la llave','Vacío = no se incluye en el presupuesto')}`:'<p class="mut">Al ponerla, el mueble se adapta: cambia el techo, y el cajón de arriba pasa a ser un frente falso.</p>'}`);
// ---------- Piezas a medida ----------
// xi: la elegida, o -1. Las medidas se guardan con el tamaño que tenía el mueble; si el mueble cambia, la pieza lo sigue (xpEff)
let xi=-1,xdrag=null;const XPN={h:'Repisa a medida',v:'Panel vertical',f:'Panel de frente'},XPI={h:'M4 15h20',v:'M14 4v20',f:'M6 5h16v18H6z'},xic=o=>`<svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="${XPI[o]}"/></svg>`;
const cxp=()=>S.xp?.[xi],xpDes=()=>tab==='d'&&ds==='e';
function cleanXp(L){return(Array.isArray(L)?L:[]).slice(0,30).filter(p=>p&&Object.hasOwn(XPN,p.o)).map(p=>{const r={n:str(p.n,40)||XPN[p.o],o:p.o};for(const k of'xyzwhd')r[k]=Math.round(numIn(p[k],LIM['X.'+k],k<'h'||k>'w'?0:300));r.m=isId(p.m)?String(p.m):'';r.c=['0','1','4'].includes(p.c)?p.c:'1';r.gr=!!p.gr;r.nt=str(p.nt,120);if(Array.isArray(p.rf)&&p.rf.length===3&&p.rf.every(v=>v>0&&v<1e4)&&/^[lrs]{3}$/.test(p.an)){r.rf=p.rf.map(Number);r.an=p.an}return r})}
// Pone la pieza en el espacio marcado, o por fuera del mueble
function xpPut(p,at){
  const q=cur()[1],g=zone(),c=R.cols[sel.c],t=S.t,G0=gapN(),gp=G0>=0?gapsQ(q,g)[G0]:null,b0=g.y1??g.y,lo=b0+(gp?gp.lo:0),hi=b0+(gp?gp.hi:g.h1??g.h),z0=S.fo?bfOf(S):0,d=S.D-z0-(isIn()&&q.k!=='open'?t:0),xl=S.ll?-t:0,xr=S.W+(S.lr?t:0),yt=S.H+(S.lt?t:0);
  if(at==='e')Object.assign(p,p.o==='h'?{x:c.x,w:c.w,y:(lo+hi)/2-t/2,z:z0,d}:p.o==='v'?{x:c.x+c.w/2-t/2,y:lo,h:hi-lo,z:z0,d}:{x:c.x,w:c.w,y:lo,h:hi-lo,z:z0});
  else if(at==='t')Object.assign(p,{y:yt},p.o==='h'?{x:0,w:S.W,z:0,d:S.D}:p.o==='v'?{x:0,z:0,d:S.D,h:300}:{x:0,w:S.W,z:S.D-t,h:300});
  else{const w=p.o==='v'?t:p.w>S.W/2?300:p.w;Object.assign(p,{w,x:at==='l'?xl-w:xr},p.o==='h'?{z:0,d:S.D,y:S.H/2}:p.o==='v'?{z:0,d:S.D,y:0,h:yt}:{z:S.D-t,y:0,h:S.H})}
  for(const k of'xyzwhd')p[k]=Math.round(p[k]);delete p.rf;delete p.an;
}
function pXp(){
  const L=S.xp||[];if(xi>=L.length)xi=-1;const p=cxp(),veta=p&&M(p.m||S.cb).veta;
  const at={h:['x','y','z','w','d'],v:['x','y','z','h','d'],f:['x','y','z','w','h']}[p?.o],T={x:['Desde la izquierda (mm)','Desde el borde del cuerpo. Negativo = por fuera'],y:['Desde abajo (mm)',S.pat?'Desde la base del cuerpo, sin las patas':''],z:['Desde atrás (mm)',''],w:['Ancho (mm)',''],h:['Alto (mm)',''],d:['Fondo (mm)','']};
  return sec('lib','Piezas a medida',`<p class="mut">Repisas y paneles sueltos, del tamaño y en el lugar que quieras. Entran en cortes, precio y armado.</p>
  <div class="add x3">${Object.keys(XPN).map(o=>btn('xpA',xic(o)+{h:'+ Repisa',v:'+ Panel vertical',f:'+ Panel de frente'}[o],o,off(L.length>29))).join('')}</div>
  ${L.length?`<div class="chips">${L.map((q,i)=>btn('xpS',esc(q.n),i,`aria-pressed="${i===xi}"`)).join('')}</div>`:''}${p?`
  ${txt('X.n','Nombre')}<div class="f w">${lbl('Colocar','La ajusta de tamaño. Después puedes cambiar las medidas o arrastrarla en el dibujo de frente')}<div class="row">${btn('xpP','En el espacio marcado','e',off(cur()[1].k==='drawer'&&!cur()[1].ff))}${btn('xpP','A la izquierda','l')}${btn('xpP','A la derecha','r')}${btn('xpP','Arriba','t')}</div></div>
  ${at.map(k=>num('X.'+k,...T[k])).join('')}
  ${pick('X.m','Melamina',[['',`La del cuerpo (${M(S.cb).name})`],...mats()])}
  <div class="f w"><span>Canto</span>${seg('xpC',[['0','Sin canto'],['1',p.o==='f'?'Arriba':'Al frente'],['4','Los 4 lados']],p.c)}</div>
  ${veta?`<div class="f w"><span>Veta</span>${seg('xpG',p.o==='h'?[['0','De lado a lado'],['1','De frente a fondo']]:p.o==='v'?[['0','Vertical'],['1','De frente a fondo']]:[['0','Vertical'],['1','Horizontal']],p.gr?'1':'0')}</div>`:''}
  ${txt('X.nt','Nota para el taller','Sale en la lista de cortes. Por ejemplo: esquina redondeada de 50')}
  <div class="row">${btn('xpD','Duplicar',xi,off(L.length>29))}${btn('xpX','Quitar pieza',xi)}${btn('xpS','Listo',xi)}</div>`:''}`,L.length>0)}
// Arrastrar una pieza en el dibujo de frente. Se pega a los bordes de lo que tiene cerca
$('front').addEventListener('pointerdown',e=>{const i=e.target.dataset.xp;if(i===undefined||drag||hdrag||fdrag||xdrag)return;e.preventDefault();xi=+i;const b=xpEff(cxp(),S);xdrag={id:e.pointerId,x:e.clientX,y:e.clientY,b};$('front').setPointerCapture(e.pointerId);draw()});
$('front').addEventListener('pointermove',e=>{if(!xdrag||e.pointerId!==xdrag.id)return;const dx=e.clientX-xdrag.x,dy=xdrag.y-e.clientY;if(!xdrag.on&&Math.hypot(dx,dy)<5)return;xdrag.on=true;const p=cxp(),b=xdrag.b,O=R.boxes.filter(o=>o.xi!==xi&&'LRTPSVXG'.includes(o.sp[0]));
  const snap=(v,s,a,n)=>{let m=9/K,r=Math.round(v);for(const o of O)for(const c of[o[a],o[a]+o[n]])for(const w of[c,c-s])if(Math.abs(w-v)<m){m=Math.abs(w-v);r=Math.round(w)}return r};
  p.x=clamp(snap(b.x+dx/K,b.w,'x','w'),LIM['X.x']);p.y=clamp(snap(b.y+dy/K,b.h,'y','h'),LIM['X.y']);refresh()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!xdrag||e.pointerId!==xdrag.id)return;const m=xdrag.on;xdrag=null;if(tab!=='d'||ds!=='e'){tab='d';ds='e'}OPEN.lib=true;panel();draw();if(m)commit()});
// Vista de frente: las que quedan delante se dibujan al final
const xpF=(R,fr,f)=>{for(const b of R.boxes)if(b.mat==='c'&&!!b.out===fr)f(b)};
function xpHit(X,Y,k){
  if(tab!=='d'||ds==='l')return'';let o='';for(const b of R.boxes)if(b.mat==='c'){const on=b.xi===xi&&xpDes();if(b.o==='f'&&!on&&!b.out)continue;const w=Math.max(b.w*k,22),h=Math.max(b.h*k,22),cx=X(b.x+b.w/2),cy=Y(b.y+b.h/2);
    o+=`<rect x="${X(b.x)-1}" y="${Y(b.y+b.h)-1}" width="${b.w*k+2}" height="${b.h*k+2}" fill="${on?'#ffd23f55':'none'}" stroke="#ffd23f" stroke-width="${on?3:1.5}"${on?'':' stroke-dasharray="5 4"'} pointer-events="none"/><rect class="g" style="cursor:move" data-xp="${b.xi}" x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}" fill="transparent"/>`;
    if(on&&xdrag?.on){const t=`${Math.round(b.x)} de la izquierda, ${Math.round(b.y)} de abajo`,tw=t.length*7.2+16,tx=clamp(cx,[tw/2+4,$('front').clientWidth-tw/2-4]);o+=`<g pointer-events="none"><rect x="${tx-tw/2}" y="${cy-h/2-34}" width="${tw}" height="26" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${tx}" y="${cy-h/2-16}">${t}</text></g>`}}
  return o;
}
// ---------- Orden de los espacios ----------
// Una fila por espacio, de arriba abajo. En los abiertos, cada hueco entre repisas es una fila
const zRows=()=>S.cols[sel.c].zones.flatMap((q,z)=>{const g=R.cols[sel.c].zones[z],L=q.k==='open'?gapsQ(q,g):[];return L.length?L.map((e,i)=>({q,z,g:i,h:e.hi-e.lo})).reverse():[{q,z,g:-1,h:g.h}]});
const zName=({q,g})=>q.k==='drawer'?q.ff?'Frente falso':q.n>1?`${q.n} cajones`:'Un cajón':q.k==='door'?(q.dir==='up'?'Puerta hacia arriba':q.dir==='down'?'Puerta hacia abajo':q.d===2?'Dos puertas':'Puerta')+(q.i?`, ${q.i>1?q.i+' cajones':'un cajón'} dentro`:'')+(q.s?`, ${q.s>1?q.s+' repisas':'una repisa'} dentro`:''):q.rod&&(g<0||g===q.s)?'Abierto con barra':'Abierto';
// Convierte cada hueco del espacio abierto z en un espacio propio, sin mover nada de sitio
function zBoom(z){
  const c=S.cols[sel.c],q=c.zones[z],L=q.k==='open'?gapsQ(q,R.cols[sel.c].zones[z]):[];if(!L.length)return;
  const N=L.map(e=>Z('open',{h:Math.round(e.hi-e.lo)})).reverse();N[0].rod=q.rod;
  if(!q.h){if(q.sp.length!==q.s&&c.zones.length===1)for(const n of N)n.h=0;else if(c.zones.every(v=>v===q||v.h))N.reduce((a,b)=>b.h>a.h?b:a).h=0}
  c.zones.splice(z,1,...N);
}
// Separa las filas indicadas si son huecos. Devuelve false si la columna pasaría de 10 espacios
function zSplit(ix){
  const L=zRows(),zs=[...new Set(ix.map(i=>L[i]).filter(r=>r?.g>=0).map(r=>r.z))].sort((a,b)=>b-a);
  if(S.cols[sel.c].zones.length+zs.reduce((a,z)=>a+S.cols[sel.c].zones[z].s,0)>10){note='Una columna admite hasta 10 espacios. Quita alguna repisa para poder moverlos.';return false}
  for(const z of zs)zBoom(z);R=calc(S,G.hw,G.hinges);return true;
}
const zAt=()=>zRows().findIndex(r=>r.z===sel.z&&(r.g<0||r.g===gapN()));
function zMove(i,d){
  const n=zRows().length;if(i<0||i+d<0||i+d>=n||!zSplit([i,i+d]))return;
  const L=zRows(),a=L[i].z,b=L[i+d].z,Q=S.cols[sel.c].zones;[Q[a],Q[b]]=[Q[b],Q[a]];sel={c:sel.c,z:b,g:-1};
}
function zAdd(k){
  let i=zAt();if(i<0)i=zRows().length-1;if(!zSplit([i]))return;const Q=S.cols[sel.c].zones,z=zRows()[i].z,q=Q[z],H=R.cols[sel.c].zones[z].h;if(Q.length>=10){note='Una columna admite hasta 10 espacios.';return}
  const o=k==='drawer'?{n:1}:k==='door'?{d:R.cols[sel.c].w>600?2:1}:{},hd=k==='drawer'?Math.min(200,Math.max(100,Math.round((H-S.t)/2))):0;
  if(Q.every(v=>v.h)){const f=q.h-S.t,h=hd||Math.floor(f/2);o.h=h;q.h=Math.max(60,f-h)}else o.h=hd;
  Q.splice(z+1,0,Z(k,o));sel={c:sel.c,z:z+1,g:-1};
}
function zDel(i){
  const r=zRows()[i],c=S.cols[sel.c];if(!r)return;
  if(r.g>=0){const q=r.q,p=R.cols[sel.c].zones[r.z].pos.map(Math.round).sort((a,b)=>a-b);if(q.sp.length===q.s){p.splice(Math.min(r.g,q.s-1),1);q.sp=p}q.s--;sel={c:sel.c,z:r.z,g:-1}}
  else if(c.zones.length>1){c.zones.splice(r.z,1);if(c.zones.every(q=>q.h))(c.zones.filter(q=>q.k!=='drawer').sort((a,b)=>b.h-a.h)[0]||c.zones[Math.min(r.z,c.zones.length-1)]).h=0;sel={c:sel.c,z:Math.min(r.z,c.zones.length-1),g:-1}}
}
function pZones(){
  const L=zRows(),n=L.length,on=gapN(),ic={open:IC.s,door:IC.p,drawer:IC.c},many=L.filter(r=>r.z===sel.z).length>1;
  return`<h3>Orden de los espacios</h3>${S.cols.length>1?`<div class="chips">${S.cols.map((c,i)=>btn('zc',`Columna ${i+1}`,i,`aria-pressed="${i===sel.c}"`)).join('')}</div>`:''}
  <p class="mut">De arriba abajo, como en el mueble. Toca uno para cambiarlo y muévelo con las flechas.</p>
  <ol class="zl">${L.map((r,i)=>{const p=r.z===sel.z&&(r.g<0||on<0||r.g===on),t=zName(r),w=`${t}, lugar ${i+1} de ${n}`;return`<li${p?' class="on"':''}>${btn(r.g>=0&&r.z===sel.z?'gp':'zs',`${ic[r.q.k]}<span>${t}<small>${Math.round(r.h)} mm</small></span>`,r.g>=0&&r.z===sel.z?r.g:r.z+'.'+r.g,`class="zn" aria-pressed="${p}"`)}${btn('zu','↑',i,`aria-label="Subir: ${w}"${off(!i)}`)}${btn('zd','↓',i,`aria-label="Bajar: ${w}"${off(i===n-1)}`)}${btn('zx','×',i,`aria-label="Quitar: ${w}"${off(n<2)}`)}</li>`}).join('')}</ol>
  ${many?`<div class="row">${btn('gp',on<0?`Los ${L.filter(r=>r.z===sel.z).length} huecos marcados cambian juntos`:'Marcar juntos los huecos de estas repisas',-1,`aria-pressed="${on<0}"`)}</div>${on<0?'':'<p class="mut">Al moverlo o ponerle puerta o cajones, sus repisas pasan a ser fijas.</p>'}`:''}
  <div class="f w"><span>Agregar debajo del marcado</span><div class="row">${btn('za','Abierto','open')}${btn('za','Puerta','door')}${btn('za','Cajón','drawer')}</div></div>
  ${on<0?num('q.h','Alto del marcado (mm)','Vacío = automático',zone().h):''}`;
}
function pDesign(){
  if(aj&&(ds!=='l'||aj.key!==J.key))aj=null;
  const[c,q]=cur(),g=zone(),n=J.items.length,A=IC;
  const P={
  m:()=>`${num('S.W','Ancho (mm)')}<div id="fit">${fitH()}</div>${(S.pat&&S.tot?num('S.tot','Alto total (mm)','Contando las patas'):num('S.H','Alto (mm)',S.pat?'Sin contar las patas':''))}${num('S.D','Profundidad (mm)',isIn()?'Con las puertas, que van dentro del cuerpo':'Sin contar el espesor de las puertas')}<div class="f w"><span>Apoyo en el piso</span>${seg('sup',[['z','Zócalo'],['p','Patas'],['n','Sin nada']],S.pat?'p':S.z?'z':'n')}</div>${S.pat?`<div class="f w">${lbl('Al cambiar las patas, mantener el alto',S.tot?'El cuerpo se ajusta y sus cortes cambian':'El cuerpo no cambia, ni sus cortes; sube el alto total')}${seg('hm',[['m','Del mueble'],['t','Total, con patas']],S.tot?'t':'m')}</div>`+num('S.ph','Alto de las patas (mm)')+num('S.pn','Cuántas patas','Vacío = automático',R.hw.leg)+num('S.ps','Tornillos por pata')+`<p class="mut" id="pinfo">${pinfo()}</p>`:S.z?num('S.z','Alto del zócalo (mm)','Va incluido en el alto del mueble'):''}${num('S.q','Cuántos muebles iguales')}
  <div class="row">${btn('dupI','Duplicar mueble')}${btn('delI','Quitar mueble','',off(n<2))}</div>${nxt('Siguiente: espacios','ds','e')}`,
  e:()=>`<h2 id="esp">${S.cols.length>1||c.zones.length>1?`Columna ${sel.c+1}, espacio ${sel.z+1}`:'Interior del mueble'}</h2>
  <p class="mut">${S.cols.length>1||c.zones.length>1?'Es el marcado en amarillo. Toca otro en el dibujo para cambiarlo.':'Añade lo que lleva dentro. Después toca cada espacio del dibujo para cambiarlo.'}</p>
  <div class="add">${btn('addS',A.s+'+ Repisa')}${btn('addP',A.p+'+ Puerta')}${btn('addC',A.c+'+ Cajón')}${btn('addD',A.d+'+ Columna')}</div>
  ${fx?.key===J.key?`<div class="row">${btn('fxo','Volver a la foto')}</div>`:''}${pZones()}${q.k==='door'?pGaps(q,g):''}<h3>${gapN()<0?'Este espacio es':'Este hueco es'}</h3>${seg('k',[['open','Abierto'],['door','Con puerta'],['drawer','Cajones']],q.k)}
  ${q.k==='door'?`<h3>Puerta</h3><div class="f w">${lbl('Posición','Cambia todas las puertas y cajones de este mueble')}${posSeg()}</div>${pOpen(q)}<div class="f w"><span>Se abre</span>${seg('dir',[['side','De lado'],['up','Hacia arriba'],['down','Hacia abajo']],q.dir)}</div>`+(isB()?`<p class="mut">Junto al frente ciego va una sola hoja, que se abre hacia el lado libre.</p>`:q.dir==='side'?`<div class="f"><span>Hojas</span>${seg('d',[[1,'Una'],[2,'Dos']],q.d)}</div>`:'')+(!isB()&&q.d===1&&q.dir==='side'?`<div class="f"><span>Lado de las bisagras</span>${seg('side',[['l','Izquierda'],['r','Derecha']],q.side)}</div>`:'')
    +sec('bis','Bisagras de esta puerta',pick('q.hg','Bisagra',[['',pushH(S,{...q,hg:''},G.hinges)?`Automática (${HG(pushH(S,{...q,hg:''},G.hinges)).name})`:`La del taller (${HG('').name})`],...G.hinges.map(h=>[h.id,h.name])])+num('q.hn','Bisagras por hoja','Vacío = automático',g.hn)+`<p class="mut" id="hinfo">${hinfo(g)}</p>`):''}
  ${q.k==='door'?pHandle(q):''}
  ${q.k==='drawer'?`<div class="f w">${lbl('Frente',q.ff?'Va fijo y parece un cajón. Detrás queda libre, por ejemplo para la tarja':'Se abre, con su caja')}${seg('ff',[['0','Cajones'],['1','Frente falso']],q.ff?'1':'0')}</div>`+(q.ff?'':pOpen(q))+(q.ff?'':'<h3>Cajones</h3>'+step('n','Cajones',q.n)+rails()+pHandle(q)):q.k==='door'&&q.dir==='side'?'<h3>Cajones interiores</h3>'+step('i','Cajones detrás de la puerta',q.i)+(q.i?num('q.ih','Alto total de esos cajones (mm)','Vacío = automático',g.ih)+rails():''):''}
  ${q.k!=='drawer'?'<h3>Repisas y barra</h3>'+step('s','Repisas interiores',q.s)+shelves(q,g)+chk('q.rod','Barra para colgar'):''}
  ${pXp()}
  ${sec('ord','Columnas',`${num('c.w','Ancho de la columna (mm)','Vacío = automático',R.cols[sel.c].w)}
  <div class="row">${btn('split','Dividir en dos alturas')}${btn('dupC','Duplicar columna')}${btn('delC','Quitar columna','',off(S.cols.length<2))}</div>`)}
  ${nxt('Siguiente: materiales','ds','a')}`,
  a:()=>`${pick('S.cb','Cuerpo',mats())}${pick('S.cf','Puertas y frentes',mats())}${pCl()}${num('S.t','Espesor del tablero (mm)','Lo habitual es 15 o 18')}${M(S.cf).veta?`<div class="f w">${lbl('Veta de puertas y frentes',{v:'Todo de arriba abajo',h:'Todo de lado a lado'}[S.vg]||'Puertas de arriba abajo; cajones y abatibles de lado a lado')}${seg('vg',[['','Mixta'],['v','Vertical'],['h','Horizontal']],S.vg)}</div>${J.items.some(s=>s.vg!==S.vg&&M(s.cf).veta)?`<div class="row">${btn('vgAll','Usar esta veta en todos')}</div>`:''}`:''}
  <div class="row">${btn('goM','Añadir o editar melaminas del taller')}</div>${nxt('Siguiente: detalles','ds','x')}`,
  x:()=>`<p class="mut">Cómo se construye el mueble. Ya viene con lo habitual: cambia solo lo que necesites.</p>
  ${sec('cor','Techo, costados y base',`<div class="f w">${lbl('Techo',S.top==='l'||S.top==='r'?'Ahora es distinto en cada costado':'La altura total no cambia')}${seg('top',[['in','Entre los costados'],['over','Encima de los costados']],S.top)}</div>${[['l','Costado izquierdo'],['r','Costado derecho']].map(([d,n])=>`<div class="f w">${lbl(n,topOn(S,d)?'Queda debajo del techo':'Llega hasta arriba, junto al techo')}${seg('cst',[[d+'|0','Por fuera del techo'],[d+'|1','Por dentro']],d+'|'+ +topOn(S,d))}</div>`).join('')}<div class="f w">${lbl('Base',S.bot==='under'&&S.z?'Los costados se apoyan en ella y el zócalo pasa a ser un marco':'El piso del mueble. La altura total no cambia')}${seg('bot',[['in','Entre los costados'],['under','Debajo de los costados']],S.bot)}</div>`)}
  ${sec('fon','Fondo del mueble',`<div class="f w"><span>Usar fondo</span>${seg('fo',[['1','Con fondo'],['0','Sin fondo']],S.fo?'1':'0')}</div>${S.fo?`<div class="f w">${lbl('Posición',S.bk==='in'?'Entre los costados, el techo y el piso, que llegan hasta atrás':'Por detrás, tapa el canto de los costados, el techo y el piso')}${seg('bk',[['out','Por fuera'],['in','Por dentro']],S.bk)}</div>`:''}${S.fo?chk('S.bg','Mismo espesor que lo demás',S.bg?`Fondo de ${S.t} mm, de la melamina del cuerpo: ${esc(M(S.cb).name)}`:`Haz el fondo de la misma melamina del cuerpo, de ${S.t} mm`):''}${num('S.b',S.fo&&!S.bg?'Espesor del fondo (mm)':'Base de los cajones (mm)',S.fo&&!S.bg?'También el de la base de los cajones':'Espesor del tablero delgado')}<p class="mut">La profundidad del mueble no cambia.</p>`)}
  ${pSink()}
  ${sec('for','Forro exterior',`<p class="mut">Una hoja de melamina por fuera del cuerpo, del piso hasta arriba, atornillada al costado, al techo o a la base.</p>
  ${chk('S.ll','Lado izquierdo')}${chk('S.lr','Lado derecho')}${chk('S.lt','Arriba')}${chk('S.lb','Abajo','Para muebles colgados, con patas o sin zócalo')}${S.lb&&!lbOn(S)?`<p class="mut">Con zócalo no se ve la base y este forro no se pone. Si el mueble va colgado, quita el zócalo.</p><div class="row">${btn('sup','Quitar el zócalo','n')}</div>`:''}
  ${S.ll||S.lr||S.lt||lbOn(S)?clP()+clAll()+(isIn()?'':chk('S.lc','Tapar el canto de las puertas','El forro llega hasta la cara de las puertas'))+`<p class="mut" id="linfo">${linfo()}</p>`:''}`)}
  ${sec('cie','Frente ciego para esquina',`<p class="mut">Una tira fija tapa la parte del mueble que queda detrás del vecino. La puerta va en la parte libre.</p>${seg('bs',[['','No'],['l','A la izquierda'],['r','A la derecha']],S.bs||'')}${S.bs?num('S.bw','Ancho ciego (mm)','Fondo del mueble vecino, con sus puertas, más el relleno'):''}`)}
  ${sec('luz','Puertas y frentes',`<div class="f w">${lbl('Posición',isIn()?'Entre las paredes, al ras con el frente. Vale también para los cajones':'Tapan el canto de las paredes. Vale también para los cajones')}${posSeg()}</div>${n>1?`<div class="row">${btn('dpAll','Usar en todos los muebles')}</div>`:''}${pOpen()}<h3>Luces</h3><p class="mut">Vacío = la del taller. Puertas y cajones cambian de tamaño para dejar esa separación.</p>${num('S.gd','Entre puertas (mm)','También en sus bordes de fuera',mil(G.hw.gap))}${num('S.gc','Entre cajones (mm)','También en sus bordes de fuera',mil(G.hw.gapc))}${isIn()?'':num('S.gm','Entre cajón y puerta (mm)','Cuando uno va encima del otro',mil(G.hw.gapm))}`)}
  ${S.cols.some(c=>c.zones.some(q=>q.k==='drawer'&&!q.ff||q.k==='door'&&q.i))?sec('cjs','Armado y cierre de los cajones',`<div class="f w">${lbl('Cierre de los cajones',S.sc?'':`Ahora: ${softD(S)?'suave':'normal'}, igual que las bisagras de este mueble`)}${seg('sc',[['','Como las puertas'],['y','Suave'],['n','Normal']],S.sc)}</div><div class="f w">${lbl('Laterales de la caja',S.dl==='in'?'El frente y la trasera pasan de lado a lado':'El frente y la trasera van entre los dos')}${seg('dl',[['out','Por fuera'],['in','Por dentro']],S.dl)}</div><div class="f w">${lbl('Base de la caja',S.db==='in'?'Entre las cuatro piezas, a 10 mm del borde de abajo':'Clavada por debajo, de borde a borde')}${seg('db',[['out','Externa'],['in','Interna']],S.db)}</div>${S.db==='in'?num('S.dr','Ranura para la base (mm)',`Lo que entra en cada pieza, hasta ${Math.floor(S.t/2)}. 0 = sin ranura, sobre listones`):''}<p class="mut">El ancho y el fondo de la caja no cambian; los cortes de sus piezas, sí.</p>${J.items.length>1?`<div class="row">${btn('djAll','Usar en todos los muebles')}</div>`:''}`):''}
<div class="row">${btn('dfS','Usar estos valores en los proyectos nuevos')}</div>${pinLk()?nxt('Siguiente: ver los cortes','tab','c'):nxt('Siguiente: ver el precio','tab','p')}`};
  return`${pHead()}
  ${adding?`<div class="box"><p>Elige con qué empezar. Se suma al proyecto.</p><div class="row">${Object.keys(PRESETS).map(x=>btn('addI',x,x)).join('')}</div></div>`:''}
  ${inRoom()?`<div class="fed"><h3>${code(curU())}, en ${esc(wall().name)}</h3>${S.q>1?`<p class="mut">Es uno de ${S.q} iguales: lo que cambies vale para todos.</p><div class="row">${btn('sepU','Cambiar solo este')}</div>`:''}</div>`:''}
  ${ds==='l'?aj?pAdj():pRoom():''}`+(ds==='l'?'':`<div id="warns">${warnE()}</div>${say()}${P[ds]()}<div id="tips">${warnT()}</div>`);
}
// ---------- Cortes ----------
const edges=p=>{const a=[p.el&&`${p.el} largo${p.el>1?'s':''}`,p.ea&&`${p.ea} ancho${p.ea>1?'s':''}`].filter(Boolean);return(p.el===2&&p.ea===2?'canto en los 4 lados':a.length?'canto en '+a.join(' y '):'sin canto')+(p.nt?`, ${p.nt}`:'')};
function pCuts(){
  const{Q,P}=plan(),many=J.items.length>1,np=Q.parts.reduce((a,p)=>a+p.q,0);
  if(cs==='e')return subC()+`<h2>${np} etiquetas</h2>${canSave()?`<p class="mut">Una por pieza, con su número, medidas y lados con canto.</p>${seg('lab',[['a4','Hoja A4, 24 de 70 × 37'],['roll','Rollo de 80 × 50']],lab)}<div class="row">${btn('labels',`Ver ${np} etiquetas (PDF)`,'','class="big"')}</div>`:noSave}${say()}${nxt('Siguiente: armar el mueble','tab','m')}`;
  return subC()+`<h2>${np} piezas</h2>${warns(Q.items.length>1?Q.items:[R])}<p class="mut">Medidas en mm. En las melaminas con veta, el largo de la pieza va siempre con ella. ${G.cut.canto?`Ya descuentan el canto de ${mm(G.cut.canto)} mm.`:'No descuentan el canto.'}</p>
  <div class="row">${btn('copy','Copiar lista')}${canSave()?btn('csv','Descargar CSV'):''}</div>
  ${say()}
  ${P.map((g,gi)=>`<h2 id="cutg${gi}">${esc(nameOf(g))}</h2>${vetaQ(g)}<table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${Q.parts.filter(p=>p.mat===g.mat&&p.th===g.th).map(p=>`<tr data-a="cvp" data-v="${p.id}"${cpk===p.id&&bigCut()?' class="on"':''}><td><button class="pid" data-a="cvp" data-v="${p.id}" aria-label="Ver la pieza ${p.id} en el tablero">${p.id}</button></td><td>${p.name}<small>${many||J.mon.pl.length>1?esc(named(p.it))+', ':''}${edges(p)}${vetaM(g)?`, veta ${vetaP(Q,p)}`:''}</small></td><td class="n">${p.q}</td><td class="n"><b>${mm(p.cL)} × ${mm(p.cA)}</b></td></tr>`).join('')}</tbody></table>`).join('')}${recHTML()}<div id="drill">${drillHTML(Q)}</div>${nxt('Siguiente: plano de corte','cs','t')}`;
}
// Hojas iguales de cada mueble, con las alturas de sus bisagras
const sideOf=o=>o.dir==='up'?'se abre hacia arriba, bisagras en el borde superior':o.dir==='down'?'se abre hacia abajo, bisagras en el borde inferior':`bisagras a la ${o.left?'izquierda':'derecha'}`,fromOf=o=>o.dir==='side'?'':' desde la izquierda';
function drillRows(Q){
  const L=[];Q.items.forEach((R,it)=>R.doors.forEach(o=>{const k=[it,o.dir,o.L,o.A,o.hg,o.mt,o.left,o.pos].join('|'),r=L.find(x=>x.k===k);r?r.n+=J.items[it].q:L.push({...o,k,it,n:J.items[it].q,id:Q.parts.find(p=>p.it===it&&p.name===o.pn[0]&&p.L===o.pn[1]&&p.A===o.pn[2])?.id})}));return L;
}
const drillHTML=Q=>{const L=drillRows(Q);return L.length?`<h2>Perforado de puertas</h2><p class="mut">Del borde inferior de la hoja al centro de la cazoleta. En las que abren hacia arriba o abajo, desde el borde izquierdo, vista de frente. La distancia al borde de las bisagras depende del modelo: usa la de la ficha.</p><table><thead><tr><th>N.º</th><th>Hoja</th><th class="n">Cant.</th></tr></thead><tbody>${L.map(o=>`<tr><td>${o.id}</td><td>${o.L} × ${o.A}, ${sideOf(o)}<small>${J.items.length>1?esc(named(o.it))+'. ':''}${esc(HG(o.hg).name)}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}</small><b>A ${joinY(o.pos)} mm${fromOf(o)}</b></td><td class="n">${o.n}</td></tr>`).join('')}</tbody></table>`:''};
// ---------- Veta ----------
const vetaM=g=>g.mat!=='fondo'&&M(g.mat).veta;
// Cómo se ve la veta de una pieza ya puesta en el mueble. El largo de corte siempre va con ella
const vetaP=(Q,p)=>({y:'vertical',x:'horizontal',z:'de frente a fondo'})[Q.items[p.it].boxes.find(b=>b.k===p.k)?.g]||'a lo largo';
// Con textura y sin marcar: puede ser madera (con veta) o un color liso, y de eso depende que se giren las piezas
const vetaQ=g=>{if(g.mat==='fondo')return'';const m=M(g.mat);return m.tex&&!m.veta&&!m.liso?`<div class="warn vq"><p>¿${esc(m.name)} tiene veta? Ahora está sin veta y sus piezas pueden salir giradas.</p><div class="row">${btn('vetaS','Sí, no girar las piezas',m.id)}${btn('vetaN','No, es lisa',m.id)}</div></div>`:''};
const vetaT=g=>g.mat==='fondo'?'':`<p class="vt">${vetaM(g)?'<svg width="46" height="12" viewBox="0 0 46 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 6h42M7 1.500 2 6l5 4.500M39 1.500 44 6l-5 4.500"/></svg>La veta va a lo largo del tablero. No se gira ninguna pieza.':'Sin veta: las piezas se giran para aprovechar mejor el tablero.'}</p>`;
// Relleno del plano: la textura acostada, a su tamaño real, o líneas a lo largo
function vetaDef(g,i,c,ink){
  const m=M(g.mat),k='vt'+i;return m.tex?`<pattern id="${k}" width="${m.th}" height="${m.tw}" patternUnits="userSpaceOnUse"><image href="${m.tex}" width="${m.tw}" height="${m.th}" preserveAspectRatio="none" transform="translate(${m.th} 0) rotate(90)"/></pattern>`
    :`<pattern id="${k}" width="900" height="150" patternUnits="userSpaceOnUse"><rect width="900" height="150" fill="${c}"/><g fill="none" stroke="${ink}" stroke-opacity=".2" stroke-width="5"><path d="M0 22h900M0 74C220 74 250 58 450 58S680 74 900 74M0 122h900"/></g></pattern>`;
}
// ---------- Orden de cortes ----------
const QKEY='taller-melamina-cortes',DIRC={l:'A lo largo',a:'A lo ancho'};let cq=null,cqN={};try{cqN=JSON.parse(localStorage.getItem(QKEY))||{}}catch{}
// La marca de por dónde va el corte se guarda con el dibujo del tablero: si el plano cambia, empieza de nuevo
const cqId=s=>{let h=7;for(const c of JSON.stringify([s.L,s.A,s.put.map(p=>[p.id,p.x,p.y,p.l,p.a])]))h=(h*31+c.charCodeAt(0))|0;return'c'+(h>>>0).toString(36)};
const cqSave=(id,n)=>{delete cqN[id];if(n>0)cqN[id]=n;const k=Object.keys(cqN);for(const x of k.slice(0,Math.max(0,k.length-60)))delete cqN[x];try{localStorage.setItem(QKEY,JSON.stringify(cqN))}catch{}};
const cutQ=s=>cutSeq(s,G.cut.kerf),pzs=a=>{const u=[...new Set(a)].sort((p,q)=>p-q),c=u.map(i=>{const n=a.filter(x=>x===i).length;return n>1?`${i} (×${n})`:String(i)});return`${a.length>1?'piezas':'pieza'} ${c.length>6?c.slice(0,5).join(', ')+` y ${c.length-5} más`:joinY(c)}`};
const whatT=o=>!o?'':o.k==='p'?`la pieza ${o.ids[0]}, ya a su medida`:o.k==='w'?'desperdicio':o.k==='r'?`un sobrante de ${mm(o.l)} × ${mm(o.a)}, para guardar`:`un trozo con la${o.ids.length>1?'s':''} ${pzs(o.ids)}`;
const blkT=b=>b.d?`Trozo de ${mm(b.l)} × ${mm(b.a)}, con la${b.ids.length>1?'s':''} ${pzs(b.ids)}`:'Tablero completo';
// Renglones: los cortes seguidos con la misma medida y el mismo resultado van juntos
const cutRows=b=>{const R=[];for(const c of b.cuts){const o=R[R.length-1],k=c.d+c.m+c.out.k;if(o&&o.k===k)o.L.push(c);else R.push({k,L:[c]})}return R.map(({L})=>{const c=L[0],z=L[L.length-1],p=L.flatMap(x=>x.out.k==='p'?x.out.ids:[]);
  return{n:L.map(x=>x.n),d:c.d,m:c.m,t:(p.length?`Sale${p.length>1?'n':''} la${p.length>1?'s':''} ${pzs(p)}`:c.out.k==='w'?'Se quita desperdicio':L.length>1?`Salen ${L.length} trozos`:`Sale ${whatT(c.out)}`)+(z.left&&z.left.k!=='w'?`. Queda ${whatT(z.left)}`:'')}})};
const nR=n=>n.length>2?`${n[0]} a ${n[n.length-1]}`:n.join(' y ');
// Números de corte sobre el dibujo: al inicio de cada línea, corridos si chocan con otro
function cutTags(q,r){const T=[];for(const b of q.blocks)for(const c of b.cuts){const h=c.d==='l',len=h?c.x2-c.x1:c.y2-c.y1;let u=Math.min(r*1.15,len/2),best=null;for(;u<=Math.max(len-r*.8,len/2);u+=r*.7){const x=h?c.x1+u:c.x1,y=h?c.y1:c.y1+u,d=T.reduce((m,t)=>Math.min(m,Math.hypot(t.x-x,t.y-y)),9e9);if(!best||d>best.d)best={x,y,d};if(d>=r*2.02)break}T.push({n:c.n,x:best.x,y:best.y})}return T}
// En un corte corto el número va al lado, para no tapar la línea
const tagAt=(s,c,f)=>{const h=c.d==='l',X=(c.x1+c.x2)/2,Y=(c.y1+c.y2)/2,o=(h?c.x2-c.x1:c.y2-c.y1)<f*5?f*1.4:0,side=(v,m)=>v+o+f>m?v-o:v+o,cl=(v,m)=>Math.min(m-f,Math.max(f,v));return[cl(h?X:side(X,s.L),s.L),cl(h?side(Y,s.A):Y,s.A)]};
const cqAt=(gi,si)=>cq&&cq.g===gi&&cq.s===si;
function cutOv(s,gi,si,t=100){
  if(!cqAt(gi,si))return'';const q=cutQ(s);if(!q)return'';const C=q.blocks.flatMap(b=>b.cuts.map(c=>({c,b}))),r=Math.max(s.L*.021,34)*(t<100?.72:1),ln=(c,w,col,o='')=>`<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="${col}" stroke-width="${w}" ${o}/>`,tag=(x,y,n,f)=>`<circle cx="${x}" cy="${y}" r="${f}" fill="#ffd23f" stroke="#141a33" stroke-width="5"/><text x="${x}" y="${y+f*.37}" font-size="${f*(n>99?.9:1.1)}" font-weight="700" text-anchor="middle" fill="#141a33">${n}</text>`;
  if(!cq.n)return C.map(({c})=>ln(c,10,'#c22a1f')).join('')+cutTags(q,r).map(t=>tag(t.x,t.y,t.n,r)).join('');
  if(cq.n>q.n)return'';const{c,b}=C[cq.n-1],h=c.d==='l',e=c.at-G.cut.kerf/2,o=h?{x:b.x,y:e-c.m,l:b.l,a:c.m}:{x:e-c.m,y:b.y,l:c.m,a:b.a},f=r*1.6;
  if(h){o.x=c.x1;o.l=c.x2-c.x1}else{o.y=c.y1;o.a=c.y2-c.y1}
  return`<path d="M0 0H${s.L}V${s.A}H0ZM${b.x} ${b.y}V${b.y+b.a}H${b.x+b.l}V${b.y}Z" fill="#fff" fill-opacity=".78"/><rect x="${o.x}" y="${o.y}" width="${o.l}" height="${o.a}" fill="#ffd23f" fill-opacity=".45"/>${ln(c,24,'#c22a1f')}${tag(...tagAt(s,c,f),c.n,f)}`;
}
function cutBox(s,gi,si){
  const q=cutQ(s),k=gi+'-'+si;if(!q)return s.put.length?'<p class="mut">Este tablero no necesita más cortes que emparejar los bordes.</p>':'';const id=cqId(s),at=cqN[id]||0;
  if(!cqAt(gi,si))return`<div class="row">${btn('cqo',at?at>q.n?`Orden de cortes (${q.n}), terminado`:`Seguir los cortes: vas en el ${at} de ${q.n}`:`Orden de cortes (${q.n})`,k)}</div>`;
  const pre=q.t?`Antes de empezar, empareja los cuatro bordes: ${mm(q.t)} mm por lado. El tablero queda de ${mm(s.L-2*q.t)} × ${mm(s.A-2*q.t)}.`:'Es un retazo: revisa que sus bordes estén rectos antes de empezar.';
  if(!cq.n)return`<div class="cqb"><p><b>${q.n} cortes, en el orden de los números.</b> ${pre}</p><p class="mut">La medida es la de la parte que sale, ya sin contar el disco. Mide siempre desde un borde recién cortado.</p><div class="row">${btn('cqn',at&&at<=q.n?`Seguir en el corte ${at}`:'Empezar paso a paso',at&&at<=q.n?at:1,'class="pri"')}${btn('cqx','Cerrar')}</div>${q.blocks.map(b=>`<h4>${blkT(b)}</h4><ol>${cutRows(b).map(r=>`<li><button data-a="cqn" data-v="${r.n[0]}"><b>${nR(r.n)}</b><span><b>${DIRC[r.d]}, a ${mm(r.m)} mm</b><small>${r.t}</small></span></button></li>`).join('')}</ol>`).join('')}</div>`;
  if(cq.n>q.n)return`<div class="cqb"><p class="cqt">Tablero terminado</p><p>Hiciste los ${q.n} cortes. Revisa las medidas y marca cada pieza con su número.</p><div class="row">${btn('cqn','Anterior',q.n)}${btn('cqx','Cerrar','','class="pri"')}</div><div class="row">${btn('cqn','Ver todos los cortes',0)}</div></div>`;
  const L=q.blocks.flatMap(b=>b.cuts.map((c,i)=>({c,b,i}))),{c,b,i}=L[cq.n-1],p=i?b.cuts[i-1]:null,same=p&&p.d===c.d&&p.m===c.m;
  return`<div class="cqb" aria-live="polite"><p class="mut">Corte ${c.n} de ${q.n}</p><p class="cqt">${DIRC[c.d]}, a ${mm(c.m)} mm</p>${same?'<p><b>Misma medida que el anterior:</b> no muevas el tope.</p>':''}${c.n===1?`<p>${pre}</p>`:i?`<p>Sigue con el mismo trozo.</p>`:`<p><b>Toma este trozo:</b> ${mm(b.l)} × ${mm(b.a)}, con la${b.ids.length>1?'s':''} ${pzs(b.ids)}.</p>`}<p>Sale ${whatT(c.out)}.${c.left?` Queda ${whatT(c.left)}.`:''}</p><div class="cqn">${btn('cqn','Anterior',c.n-1,c.n<2?'disabled':'')}${btn('cqn',c.n===q.n?'Terminar':'Siguiente corte',c.n+1,'class="pri"')}</div><div class="row">${btn('cqn','Ver todos los cortes',0)}${btn('cqx','Cerrar')}</div></div>`;
}
// ---------- Tableros ----------
// Las tres formas de acomodar, con lo que da cada una en este proyecto
const CMS=[['','Retazos grandes','Junta el sobrante para poder guardarlo'],['c','Menos cortes','Los mismos tableros con menos pasadas de sierra'],['s','Tiras a lo largo','Primero tiras completas y luego los cortes a lo ancho']];
function cmsH(Q){
  return`<h3>Cómo acomodar las piezas</h3><div class="cms" role="group" aria-label="Cómo acomodar las piezas">${CMS.map(([v,n,t])=>{const o=packSum(planAll(Q,G,v)),on=(J.cm||'')===v;
    return`<button data-a="cm" data-v="${v}" aria-pressed="${on}"><b>${n}</b><small>${t}</small><span>${o.n} tablero${o.n===1?'':'s'}${o.off?` y ${o.off} retazo${o.off>1?'s':''}`:''}, ${o.cuts} cortes</span><span>${o.big?`Sobrante mayor: ${o.big.l} × ${o.big.a}`:'Sin sobrante para guardar'}</span></button>`}).join('')}</div><p class="mut">Los cortes no cuentan emparejar los bordes del tablero.</p>`;
}
function sheetsHTML(P){const on=bigCut();return P.map((g,gi)=>{const nn=g.sheets.filter(s=>!s.off).length,no=g.sheets.length-nn;let i=0;
  return`<h2 id="cutg${gi}">${esc(nameOf(g))}: ${nn} tablero${nn===1?'':'s'}${no?` y ${no} retazo${no>1?'s':''}`:''}</h2>${g.bad.length?`<p style="color:var(--bad)">No caben en el tablero: pieza ${g.bad.join(', ')}. Usa un tablero más grande${g.mat!=='fondo'&&M(g.mat).veta?' o cambia el sentido de la veta de ese mueble':''}.</p>`:''}${vetaT(g)}${vetaQ(g)}`+g.sheets.map((s,si)=>{const nm=s.off?'Retazo':`Tablero ${++i}`,rs=s.rest.length?`Sobran ${s.rest.map(r=>`${r.l} × ${r.a}`).join(', ')}`:'';
    return on?`<div id="cq${gi}-${si}"><button class="shb" data-a="cvs" data-v="${gi}-${si}" aria-pressed="${cvw.g===gi&&cvw.s===si}"><b>${nm}</b><span>${mm(s.L)} × ${mm(s.A)}, ${useP(s)}</span>${rs?`<small>${rs}</small>`:''}</button>${cutBox(s,gi,si)}</div>`
      :`<p class="mut" id="cq${gi}-${si}">${nm} de ${mm(s.L)} × ${mm(s.A)}: ${useP(s)}${rs?'. '+rs:''}</p>${boardSvg(g,gi,s,si)}${cutBox(s,gi,si)}`}).join('')}).join('')}
// Un tablero dibujado. t es el tamaño de letra en mm: menor en la ventana grande, donde caben más datos
function boardSvg(g,gi,s,si,t=100,cls='sh',extra=''){
  const vt=vetaM(g),c=g.mat==='fondo'?FONDO:M(g.mat).color,ink=dark(c)?'#fff':'#141a33',id=`${cls}${gi}-${si}`,halo=f=>vt?` stroke="${c}" stroke-width="${f*.28}" paint-order="stroke" stroke-linejoin="round"`:'';
  const tx=p=>{const X=p.x+p.l/2,Y=p.y+p.a/2,fit=(l,a)=>l>t*5.2&&a>t*1.9,up=!fit(p.l,p.a)&&fit(p.a,p.l),big=up||fit(p.l,p.a),f=Math.min(t,p.a*.8,p.l*.4);
    return`<g${up?` transform="rotate(-90 ${X} ${Y})"`:''}><text x="${X}" y="${Y+(big?-t*.08:f*.35)}" font-size="${big?t:f}" font-weight="700" text-anchor="middle" fill="${ink}"${halo(big?t:f)}>${p.id}</text>${big?`<text x="${X}" y="${Y+t*.78}" font-size="${t*.74}" text-anchor="middle" fill="${ink}"${halo(t*.74)}>${mm(p.l)} × ${mm(p.a)}</text>`:''}</g>`};
  return`<svg class="${cls}" viewBox="0 0 ${s.L} ${s.A}" role="img" aria-label="Plano de corte${vt?', con la veta a lo largo':''}">${vt?`<defs>${vetaDef(g,id,c,ink)}</defs>`:''}${s.put.map(p=>`<rect data-p="${p.id}" x="${p.x}" y="${p.y}" width="${p.l}" height="${p.a}" fill="${vt?`url(#vt${id})`:c}" stroke="#141a33" stroke-width="5"/>${tx(p)}`).join('')}${s.rest.map(r=>`<rect x="${r.x+6}" y="${r.y+6}" width="${Math.max(1,r.l-12)}" height="${Math.max(1,r.a-12)}" fill="none" stroke="#3558cc" stroke-width="8" stroke-dasharray="40 24"/>`).join('')}${extra}${cutOv(s,gi,si,t)}</svg>`;
}
// ---------- Tablero en la ventana grande ----------
// En Cortes, la ventana del modelo muestra el tablero elegido; el botón 3D vuelve al mueble
let cutOn=true,cvw={g:0,s:0},cvK='',cpk=0,cz={k:1,x:0,y:0};
// En el teléfono la lista de piezas ocupa toda la pantalla hasta que se toca una
const phone=matchMedia('(max-width:859px)'),bigCut=()=>cutOn&&!wk&&(tab==='t'||tab==='c'&&cs!=='e'&&(!phone.matches||cpk>0));phone.addEventListener('change',()=>panel());
const allSh=P=>P.flatMap((g,gi)=>g.sheets.map((s,si)=>({g,gi,s,si})));
const shName=(g,si)=>{const s=g.sheets[si],L=g.sheets.filter(x=>!x.off===!s.off);return`${s.off?'retazo':'tablero'} ${L.indexOf(s)+1} de ${L.length}`};
const useP=s=>`${fmt(s.put.reduce((a,p)=>a+p.l*p.a,0)/s.L/s.A*100)} % usado`;
const pieceT=(Q,P,id)=>{const p=Q.parts.find(p=>p.id===id);if(!p)return'';const on=allSh(P).filter(o=>o.s.put.some(q=>q.id===id)).map(o=>shName(o.g,o.si).split(' ')),wh=k=>{const n=on.filter(o=>o[0]===k).map(o=>o[1]);return n.length?`${n.length>1?`los ${k}s`:`el ${k}`} ${joinY(n)}`:''},e0=edges(p);return`<b>Pieza ${id}: ${esc(p.name)}, ${mm(p.cL)} × ${mm(p.cA)}</b><span>${J.items.length>1||J.mon.pl.length>1?esc(named(p.it))+', ':''}${J.items.length>1||J.mon.pl.length>1?e0:e0[0].toUpperCase()+e0.slice(1)}. ${p.q>1?`Son ${p.q}, en `:'Va en '}${[wh('tablero'),wh('retazo')].filter(Boolean).join(' y en ')}.</span>`};
function cutView(){
  const on=bigCut(),el=$('cutv');$('cutb').hidden=wk||!(tab==='t'||tab==='c'&&cs!=='e'&&(!phone.matches||on));$('cutb').setAttribute('aria-pressed',on);$('stage').classList.toggle('cut',on);document.body.classList.toggle('bcut',on);$('view').inert=on;$('v3').setAttribute('aria-pressed',is3&&!on);
  if(!on){if(!el.hidden){el.hidden=true;$('cutd').replaceChildren()}return}
  const{Q,P}=plan(),A=allSh(P);el.hidden=false;if(cvK!==J.key){cvK=J.key;cvw={g:0,s:0};cpk=0;cz={k:1,x:0,y:0}}
  if(cq)cvw={g:cq.g,s:cq.s};let i=A.findIndex(o=>o.gi===cvw.g&&o.si===cvw.s);if(i<0)i=0;const o=A[i];$('cutp').disabled=i<1;$('cutn').disabled=i>=A.length-1;
  if(!o){$('cutm').hidden=true;$('cutt').textContent='Sin piezas para cortar';$('cutd').replaceChildren();$('cuti').textContent='';return}
  cvw={g:o.gi,s:o.si};matRow(P);const{g,gi,s,si}=o,n=cqAt(gi,si)?cq.n:0,q=n?cutQ(s):null,pc=cpk&&!cq?cpk:0;
  $('cutt').innerHTML=`<b>${esc(nameOf(g))}, ${shName(g,si)}</b><span>${mm(s.L)} × ${mm(s.A)}, ${useP(s)}</span>`;
  const mk=pc?s.put.filter(p=>p.id===pc).map(p=>`<rect x="${p.x}" y="${p.y}" width="${p.l}" height="${p.a}" fill="#ffd23f" fill-opacity=".5" stroke="#c22a1f" stroke-width="16" pointer-events="none"/>`).join(''):'';
  $('cutd').innerHTML=boardSvg(g,gi,s,si,$('cutd').clientWidth>560?62:100,'bsh',mk);cutZ();
  const c=q&&q.blocks.flatMap(b=>b.cuts)[n-1];
  $('cuti').innerHTML=c?`<b>Corte ${n} de ${q.n}: ${DIRC[c.d].toLowerCase()}, a ${mm(c.m)} mm</b><span>Sale ${whatT(c.out)}.</span>`:q?'<b>Tablero terminado</b>':pc?pieceT(Q,P,pc):cq?`<span>Los números son el orden de los cortes.</span>`:'<span>Toca una pieza para ver cuál es. Usa dos dedos para acercar.</span>';
}
// Un botón por melamina, con su color, para saltar a sus tableros
function matRow(P){
  const L=P.map((g,gi)=>({g,gi,n:g.sheets.length})).filter(o=>o.n),el=$('cutm');el.hidden=L.length<2;
  const h=el.hidden?'':L.map(({g,gi,n})=>{const m=g.mat==='fondo'?null:M(g.mat);return`<button data-m="${gi}" aria-pressed="${cvw.g===gi}"><i style="background:${m?m.color:FONDO}${m?.tex?` url('${m.tex}') center/cover`:''}"></i><b>${esc(nameOf(g))}</b><span>${n} tablero${n>1?'s':''}</span></button>`}).join('');
  if(el.dataset.h!==h){const x=el.scrollLeft;el.innerHTML=h;el.dataset.h=h;el.scrollLeft=x;const b=el.querySelector('[aria-pressed=true]');if(b){const l=b.offsetLeft-el.offsetLeft;if(l<el.scrollLeft)el.scrollLeft=l-12;else if(l+b.offsetWidth>el.scrollLeft+el.clientWidth)el.scrollLeft=l+b.offsetWidth-el.clientWidth+12}}
}
// Lleva la lista de la derecha a esa melamina
const toMat=(g,s)=>{const e=tab==='c'?$('cutg'+g):s?$(`cq${g}-${s}`):$('cutg'+g);e?.scrollIntoView({block:'start'})};
// En el teléfono, la lista de piezas solo muestra el tablero con una pieza elegida: se elige la primera
const keepP=s=>phone.matches&&tab==='c'?s?.put[0]?.id||0:0;
function cutZ(){const v=$('cutd').firstElementChild;if(!v)return;const w=$('cutd').clientWidth,h=$('cutd').clientHeight;cz.k=clamp(cz.k,[1,8]);const mx=w*(cz.k-1),my=h*(cz.k-1);cz.x=clamp(cz.x,[-mx,0]);cz.y=clamp(cz.y,[-my,0]);v.style.transform=`translate(${cz.x}px,${cz.y}px) scale(${cz.k})`;$('cutc').hidden=cz.k<1.02}
const goSh=(g,s)=>{if(cq&&(cq.g!==g||cq.s!==s))cq=null;if(cvw.g!==g||cvw.s!==s)cz={k:1,x:0,y:0};cvw={g,s}};
function pickPc(id,go){cpk=cpk===id&&!go?0:id;if(!cpk)return;const A=allSh(plan().P),has=o=>o.s.put.some(p=>p.id===id);if(!A.some(o=>o.gi===cvw.g&&o.si===cvw.s&&has(o))){const o=A.find(has);if(o)goSh(o.gi,o.si)}}
{
  const d=$('cutd'),pt=new Map();let mv=false,st=null;const at=e=>{const r=d.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const zoom=(k,x,y)=>{const n=clamp(cz.k*k,[1,8]),f=n/cz.k;cz={k:n,x:x-(x-cz.x)*f,y:y-(y-cz.y)*f};cutZ()};
  d.addEventListener('pointerdown',e=>{pt.set(e.pointerId,at(e));if(pt.size===1){mv=false;st=at(e)}else mv=true;try{d.setPointerCapture(e.pointerId)}catch{}});
  d.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const p=at(e);if(!mv&&Math.hypot(p.x-st.x,p.y-st.y)<8)return;mv=true;
    if(pt.size===2){const z=[...pt].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o.x-z.x,o.y-z.y),b=Math.hypot(p.x-z.x,p.y-z.y);cz.x+=(p.x-o.x)/2;cz.y+=(p.y-o.y)/2;if(a>10)zoom(b/a,(p.x+z.x)/2,(p.y+z.y)/2)}
    else if(pt.size===1){cz.x+=p.x-o.x;cz.y+=p.y-o.y;cutZ()}pt.set(e.pointerId,p)});
  const end=e=>{if(!pt.delete(e.pointerId)||mv||e.type!=='pointerup'||cq)return;const t=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset?.p&&d.contains(x));if(t)pickPc(+t.dataset.p);else cpk=0;panel();if(cpk&&tab==='c')$('panel').querySelector('tr.on')?.scrollIntoView({block:'nearest'})};
  d.addEventListener('pointerup',end);d.addEventListener('pointercancel',end);
  d.addEventListener('wheel',e=>{e.preventDefault();const p=at(e);zoom(Math.exp(-e.deltaY*.002),p.x,p.y)},{passive:false});
  const step=k=>{const A=allSh(plan().P),o=A[A.findIndex(o=>o.gi===cvw.g&&o.si===cvw.s)+k];if(!o)return;const g0=cvw.g;goSh(o.gi,o.si);cpk=keepP(o.s);panel();if(tab==='t'||g0!==o.gi)toMat(o.gi,o.si)};
  $('cutm').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const g=+b.dataset.m;if(g!==cvw.g){goSh(g,0);cpk=keepP(plan().P[g].sheets[0])}panel();toMat(g,0)};
  $('cutp').onclick=()=>step(-1);$('cutn').onclick=()=>step(1);$('cutc').onclick=()=>{cz={k:1,x:0,y:0};cutZ()};$('cutb').onclick=()=>{if(!phone.matches)cutOn=true;else if(tab==='c')cpk=0;else cutOn=!cutOn;panel()};
  new ResizeObserver(()=>{if(!$('cutv').hidden)cutView()}).observe($('cutv'));
}
function pSheets(){
  const{Q,P}=plan(),nr=P.reduce((a,g)=>a+g.sheets.reduce((b,s)=>b+s.rest.length,0),0),uo=P.reduce((a,g)=>a+g.sheets.filter(s=>s.off).length,0);
  return subC()+`<h2>Plano de corte</h2><p class="mut">Reúne las piezas de todos los muebles. Cada número es el de la lista de cortes. Lo punteado son retazos que se pueden guardar. Es una propuesta: confírmala con quien corte.</p>
  ${J.frozen?`<div class="warn" style="padding-left:14px">Proyecto cortado el ${esc(J.frozen.date)}. El plano quedó fijo.${J.frozen.sig!==Q.sig?' <span class="e">El diseño cambió después de cortar.</span>':''}<div class="row">${btn('thaw','Volver a calcular')}</div><span class="mut">Los retazos guardados no se deshacen; revísalos en Ajustes.</span></div>`:
  `<div class="row">${btn('cutdone',`Ya corté: ${nr?`guardar ${nr} retazo${nr>1?'s':''}`:'cerrar el plano'}${uo?` y descontar ${uo}`:''}`)}${canSave()?btn('pdfcut','Ver plano (PDF)'):''}</div>`}${J.frozen&&canSave()?`<div class="row">${btn('pdfcut','Ver plano (PDF)')}</div>`:''}${J.frozen?'':cmsH(Q)}${say()}<div id="out">${sheetsHTML(P)}</div>${nxt('Siguiente: etiquetas','cs','e')}`;
}
// ---------- Candado de precios ----------
// Oculta precios, costos y ganancia en un dispositivo que comparten el encargado y los ayudantes.
// Solo se guarda la huella del PIN, aparte de los proyectos, así que no viaja en copias ni enlaces.
const NKEY='taller-melamina-candado',PMON=/(^|\.)(price|rate|margin|extra|rt|mg|skp|hrs)$|\.pr\.|^CT\.pr$/;let cnd=null,pinA=false,pinT=0,pinR='',pinM='',pinF=false,pinW=false;
try{const o=JSON.parse(localStorage.getItem(NKEY));if(o&&typeof o.s==='string'&&typeof o.h==='string'&&typeof o.r==='string')cnd={s:o.s,h:o.h,r:o.r,f:+o.f||0,u:+o.u||0}}catch{}
const pinLk=()=>!!cnd&&!pinA&&!wk,pinSv=()=>{try{cnd?localStorage.setItem(NKEY,JSON.stringify(cnd)):localStorage.removeItem(NKEY);return true}catch{return false}};
const hex=u=>[...new Uint8Array(u)].map(b=>b.toString(16).padStart(2,'0')).join('');
async function pinH(t,s){const e=new TextEncoder();try{const k=await crypto.subtle.importKey('raw',e.encode(t),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(s),iterations:200000},k,256))}catch{let a=7,b=11;for(let n=0;n<20000;n++)for(const c of s+t+n%7){a=Math.imul(a^c.charCodeAt(0),16777619);b=Math.imul(b+c.charCodeAt(0),2654435761)^a>>>5}return'f'+(a>>>0).toString(16)+(b>>>0).toString(16)}}
const pinI=(i,l,s='',a='')=>`<label class="f">${lbl(l,s)}<input type="text" class="pin" id="${i}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" ${a||'inputmode="numeric"'}></label>`,pinE=()=>pinM?`<p class="pine" role="alert">${pinM}</p>`:'';
const pLock=()=>`<h2>Precios con candado</h2><p>Solo los ve el encargado del taller. El diseño, los cortes y el armado siguen abiertos.</p>
  ${pinF?`${pinI('pinc','Código de rescate','El que anotaste al poner el candado','inputmode="text"')}${pinE()}<div class="row">${btn('pinO','Abrir y quitar el PIN','','class="big"')}${btn('pinB','Volver')}</div>`:`${pinI('pini','PIN del encargado')}${pinE()}<div class="row">${btn('pinO','Abrir','','class="big"')}${btn('pinB','Olvidé el PIN')}</div>`}`;
const pinNew=t=>`${pinI('pin1',cnd?'PIN nuevo':'PIN','De 4 a 8 números')}${pinI('pin2','Repite el PIN')}${pinE()}<div class="row">${btn('pinS',t,'','class="big"')}</div>`;
const pPin=()=>pinR?`<div class="box"><p><b>Anota este código de rescate</b></p><p class="pinr">${pinR}</p><p>Es la única forma de entrar si olvidas el PIN. Guárdalo fuera de este dispositivo: no se vuelve a mostrar.</p><div class="row">${btn('pinK','Ya lo anoté','','class="big"')}</div></div>`
  :!cnd?`<p class="mut">Para un iPad que usan varios. Con candado, solo quien tenga el PIN ve Precio, los precios de materiales, las horas y la ganancia, y puede hacer presupuestos y copias.</p>${pinNew('Poner candado')}`
  :pinLk()?`<p>Está cerrado.</p><div class="row">${btn('pinG','Abrir con el PIN')}</div>`
  :`<p>Está abierto ahora. Se cierra solo tras 5 minutos sin tocar la app, al dejarla un minuto o al cerrarla.</p><div class="row">${btn('pinL','Cerrar ahora','','class="big"')}${btn('pinX','Quitar el candado')}</div><h3>Cambiar el PIN</h3>${pinNew('Cambiar PIN')}`;
// Aviso arriba de Precio: cerrar el candado, o cómo ponerlo
const pinTop=()=>cnd?`<div class="row">${btn('pinL','Cerrar candado')}</div>`:'',pinTip=()=>cnd?'':`<h3>¿Comparten este dispositivo?</h3><p class="mut">Ponle un PIN a los precios para que solo los vea el encargado.</p><div class="row">${btn('pinN','Poner candado a los precios')}</div>`;
const pinBody=()=>document.body.classList.toggle('plk',pinLk());
function pinShut(){if(!cnd||!pinA)return;pinA=false;pinM='';pinF=false;pinR='';if($('pv').open)$('pv').close();pinBody();if(!$('home').hidden)home();panel()}
const pinAsk=()=>{note='';edit();setTab('p')};
async function pinOpen(){
  if(pinW||!cnd)return;const t=($(pinF?'pinc':'pini')?.value||'').toUpperCase().replace(/[^0-9A-Z]/g,''),left=Math.ceil((cnd.u-Date.now())/1000);
  if(left>0){pinM=`Demasiados intentos. Espera ${left} segundos.`;panel();return}if(!t)return;
  pinW=true;const h=await pinH(t,cnd.s);pinW=false;if(!cnd)return;
  if(h===(pinF?cnd.r:cnd.h)){cnd.f=0;cnd.u=0;pinM='';pinA=true;pinT=Date.now();if(pinF){cnd=null;pinF=false;pinSv();pinBody();goShop('pin','p');note='Candado quitado. Pon un PIN nuevo.';panel();return}pinSv();pinBody();panel();return}
  cnd.f++;if(cnd.f>=5){cnd.u=Date.now()+Math.min(900,30*2**(cnd.f-5))*1000;pinM='Demasiados intentos. Espera antes de probar otra vez.'}else pinM=pinF?'Ese código no es.':'Ese PIN no es.';pinSv();panel();
}
async function pinSet(){
  if(pinW||pinLk())return;const a=$('pin1').value.trim(),b=$('pin2').value.trim();if(!/^\d{4,8}$/.test(a)){pinM='Usa de 4 a 8 números.';panel();return}if(a!==b){pinM='Los dos no son iguales.';panel();return}
  pinW=true;const r=crypto.getRandomValues(new Uint8Array(24)),A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s=hex(r.slice(8)),c=[...r.slice(0,8)].map(x=>A[x%32]).join(''),h=await pinH(a,s),rh=await pinH(c,s);pinW=false;
  const old=cnd;cnd={s,h,r:rh,f:0,u:0};if(!pinSv()){cnd=old;pinM='No se pudo guardar en este dispositivo.';panel();return}pinM='';pinA=true;pinT=Date.now();pinR=c.slice(0,4)+'-'+c.slice(4);pinBody();panel();
}
{
  const hit=()=>{if(pinA)pinT=Date.now()};for(const e of['pointerdown','keydown','input','wheel'])addEventListener(e,hit,{capture:true,passive:true});let hid=0;
  setInterval(()=>{if(cnd&&pinA&&Date.now()-pinT>3e5)pinShut()},5000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(cnd&&pinA&&(Date.now()-hid>6e4||Date.now()-pinT>3e5))pinShut()});
  $('panel').addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='pini'||e.target.id==='pinc'){e.preventDefault();pinOpen()}else if(e.target.id==='pin2'){e.preventDefault();pinSet()}});
}
// ---------- Precio ----------
function costOut(){
  const{Q,P,C}=plan(),b=G.biz,t=C.tot,miss=noPrice(C);
  return`<p class="tot">${money(C.total)}</p><p class="mut">${b.tax?`Precio al cliente con ${esc(b.taxn)} de ${fmt(b.tax,b.tax%1?1:0)} %.`:'Precio al cliente, sin impuestos.'}</p>${miss.length?`<ul class="warn"><li class="e">El total está incompleto. Falta el precio de: ${esc(joinY(miss))}.</li></ul><div class="row">${btn('goP','Poner los precios','','class="big"')}</div>`:''}
  <div class="sum"><span>Tableros</span><span class="n">${money(C.mat)}</span><span>Herrajes y canto</span><span class="n">${money(C.hw)}</span><span>Mano de obra</span><span class="n">${money(C.lab)}</span>${C.top.cost?`<span>Cubierta</span><span class="n">${money(C.top.cost)}</span>`:''}<b>Costo</b><b class="n">${money(C.cost)}</b><span>Ganancia, ${fmt(mgOf(J,G),mgOf(J,G)%1?1:0)} % sobre el costo</span><span class="n">${money(C.profit)}</span>${J.extra?`<span>Transporte e instalación</span><span class="n">${money(J.extra)}</span>`:''}${b.tax?`<span>${esc(b.taxn)}</span><span class="n">${money(C.tax)}</span>`:''}</div>
  <p class="mut">Para comprar: ${[...C.boards.map(x=>x.n&&`${x.n} tablero${x.n>1?'s':''} de ${esc(nameOf(x))}`),t.edge&&`${Math.ceil(t.edge)} m de canto (con 10 % extra)`,...Object.entries(t.ht).map(([k,n])=>{const[h,m]=k.split('|');return`${n} bisagras ${esc(HG(h).name)}, ${MOUNT[m][0]}s`}),t.push&&`${t.push} pulsador${t.push>1?'es':''} de apertura`,t.lift&&`${t.lift} ${t.lift>1?'pistones o elevadores':'pistón o elevador'}`,t.stay&&`${t.stay} ${t.stay>1?'compases':'compás'} con freno`,...Object.entries(t.slide).map(([l,n])=>`${n} par${n>1?'es':''} de correderas de ${l} mm`),(L=>L.length&&`correderas con cierre suave para ${esc(joinY(L.map(s=>s.name)))}`)(J.items.filter(s=>s.sc==='y'&&s.cols.some(c=>c.zones.some(q=>q.k==='drawer'&&!q.ff||q.i)))),t.pull&&`${t.pull} agarradera${t.pull>1?'s':''}`,t.rod&&`${t.rod} barra${t.rod>1?'s':''} con soportes`,...Object.entries(t.leg).map(([l,n])=>`${n} pata${n>1?'s':''} de ${l} mm`),t.ls&&`${t.ls} tornillos para las patas`,...t.sink.map(({q,S})=>`${q} tarja${q>1?'s':''} de ${S.skw} × ${S.skd} mm, ${S.skn===2?'dos tinas':'una tina'}${S.skf?', con llave':''}`),t.sink.length&&'cespol, desagüe y silicón',J.mon?.ct?.mm&&`${ctM(J.mon.ct.mm)} de cubierta de ${esc(J.mon.ct.n)}${J.mon.ct.pr?'':', sin precio'}`,t.pin&&`${t.pin} soportes de repisa`,`unos ${t.screw} tornillos`,...Object.entries(joinN()).map(([l,n])=>`${n} tornillos de ${l} mm para unir los muebles`)].filter(Boolean).join(', ')}.</p>`;
}
function pCost(){
  if(pinLk())return pLock();
  return`${pinTop()}<h2>Presupuesto</h2><div id="out">${costOut()}</div>
  ${canSave()?`<div class="row">${btn('quote','Ver presupuesto (PDF)','','class="big"')}</div>`:noSave}${say()}<p class="mut">El PDF muestra al cliente el precio de cada mueble. No incluye tus costos ni tu ganancia.</p>
  ${sec('cli','Proyecto y cliente',`${txt('J.name','Nombre del proyecto')}${txt('J.client','Cliente','Nombre y contacto')}${txt('J.num','Número de presupuesto')}`)}
  ${sec('mano','Mano de obra y ganancia',`${J.items.map((s,i)=>num(`I.${i}.hrs`,`Horas para ${esc(s.name)}`,s.q>1?`Por cada uno; son ${s.q}`:'')).join('')}
  ${num('J.rt','Precio por hora','Vacío = el de tu taller',String(G.biz.rate))}${num('J.mg','Ganancia sobre el costo (%)','Vacío = la de tu taller',String(G.biz.margin))}${num('J.extra','Transporte e instalación','Se suma sin ganancia')}`,1)}
  ${pCare()}
  <h3>Del taller, para todos los proyectos</h3><div class="row">${btn('goP','Precios de materiales')}${btn('goG','Hora y ganancia normales')}${btn('goB','Logo, impuesto y condiciones')}</div>${pinTip()}${nxt('Siguiente: ver los cortes','tab','c')}`;
}
// ---------- Montaje: todos los muebles en su sitio, pared por pared ----------
// J.mon.pl: un registro por mueble físico. id+n = mueble y unidad; c = número fijo (M1, M2…); x = desde la izquierda, y = desde el piso
let RS=[],mw=0,mk='',md=null;
const wall=()=>J.mon.walls[mw=clamp(mw,[0,J.mon.walls.length-1])],pkey=p=>p.id+'|'+p.n,code=p=>'M'+p.c,curU=()=>J.mon?.pl.find(p=>pkey(p)===mk);
const unit=p=>{const i=J.items.findIndex(s=>s.id===p.id),r=RS[i],E=r.ext;return{p,i,s:J.items[i],r,E,w:E.x1-E.x0,h:E.y1+r.lg,d:E.d}},onWall=(w=mw)=>J.mon.pl.filter(p=>p.w===w).map(unit);
const weight=u=>Math.round(u.r.parts.reduce((a,p)=>a+p.q*p.L*p.A*(p.mat==='fondo'?u.s.b:u.s.t),0)*6.8e-7);
function syncMon(){
  const m=J.mon??={walls:[{name:'Pared 1',w:0}],pl:[]},ids=new Set(),have=new Set();
  for(const s of J.items){if(!s.id||ids.has(s.id))s.id=uid();ids.add(s.id)}
  RS=J.items.map(s=>s===S?R:calc(s,G.hw,G.hinges));syncRoom();
  m.pl=m.pl.filter(p=>{const s=J.items.find(s=>s.id===p.id),k=pkey(p);if(!s||p.n>s.q||have.has(k))return false;have.add(k);if(!m.walls[p.w])p.w=0;return true});
  for(const s of J.items)for(let n=1;n<=s.q;n++)if(!have.has(s.id+'|'+n))m.pl.push({id:s.id,n,c:Math.max(0,...m.pl.map(p=>p.c))+1,w:0,x:Math.max(0,...onWall(0).map(u=>u.p.x+u.w)),y:0,ok:false});
  if(m.room){for(const p of m.pl)if(!have.has(pkey(p))){const s=J.items.find(s=>s.id===p.id),w=clamp(mw,[0,m.walls.length-1]);p.y=hangs(s)?hangY(unit(p).h):0;place(p,[w,...m.walls.map((_,i)=>i).filter(i=>i!==w)])}}
  // Mientras nadie haya colocado ni impreso nada, siguen en fila y numerados en el orden del proyecto
  if(!m.fix){m.pl.sort((a,b)=>J.items.findIndex(s=>s.id===a.id)-J.items.findIndex(s=>s.id===b.id)||a.n-b.n);let x=0;m.pl.forEach((p,i)=>{p.c=i+1;p.x=x;x+=unit(p).w})}
  if(!curU())mk=m.pl[0]?pkey(m.pl[0]):'';if(os>=feats().length)os=-1;
  const F=strips();m.fill=F.length?F.map(f=>({id:f.u.s.id,L:Math.round(f.h),A:f.wd,cd:code(f.u.p)})):undefined;if(m.ct)m.ct.mm=topMm(tops());
}
const codes=i=>J.mon.pl.filter(p=>p.id===J.items[i].id).sort((a,b)=>a.n-b.n).map(code),named=i=>J.items[i].name+(J.mon.pl.length>1?` (${codes(i).join(', ')})`:'');
const setExt=(w=mw)=>{const U=onWall(w),W=wid(w);return{x0:0,x1:Math.max(W,...U.map(u=>u.p.x+u.w))||1000,y1:Math.max(0,...U.map(u=>u.p.y+u.h))||1000,d:Math.max(0,...U.map(u=>u.d))||600}};
const clash=(a,b)=>a.p.x<b.p.x+b.w-1&&b.p.x<a.p.x+a.w-1&&a.p.y<b.p.y+b.h-1&&b.p.y<a.p.y+a.h-1;
function monWarns(){
  const U=onWall(),L=[],W=room()?0:wall().w;if(!room())U.forEach((a,i)=>U.slice(i+1).forEach(b=>{if(clash(a,b))L.push(`${code(a.p)} y ${code(b.p)} se enciman.`)}));
  if(W)for(const u of U)if(u.p.x+u.w>W+.5)L.push(`${code(u.p)} se sale ${Math.round(u.p.x+u.w-W)} mm de la pared.`);
  const top=U.some(u=>u.p.y>0&&!U.some(o=>o!==u&&Math.abs(o.p.y+o.h-u.p.y)<2&&o.p.x<u.p.x+u.w&&u.p.x<o.p.x+o.w));
  return warnL(roomWarns())+(L.length?`<ul class="warn">${L.map(x=>`<li class="e">${x}</li>`).join('')}</ul>`:'')+(top?'<ul class="warn"><li>Los muebles colgados van fijados a la pared con anclajes para su tipo de muro y para el peso del mueble cargado, no solo vacío.</li></ul>':'');
}
// Muebles del piso de izquierda a derecha y, debajo, sus anchos y los huecos entre ellos
const floorRow=(U,x1)=>{const L=[];let x=0;for(const u of U.filter(u=>u.p.y<1).sort((a,b)=>a.p.x-b.p.x)){if(u.p.x-x>.5)L.push([x,u.p.x,1]);L.push([u.p.x,u.p.x+u.w,0]);x=Math.max(x,u.p.x+u.w)}if(x1-x>.5)L.push([x,x1,1]);return L};
function drawMon(){
  const sv=$('front'),w=sv.clientWidth,h=sv.clientHeight,E=setExt(),W=wid(),U=onWall(),rh=room()?room().h||2300:0,k=Math.min((w-72)/E.x1,(h-96)/Math.max(E.y1,rh)),ox=(w-E.x1*k)/2+10,fl=h-62,X=x=>ox+x*k,Y=y=>fl-y*k;K=k;
  for(const p of $('defs').children)p.setAttribute('patternTransform',`translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g==='x'?' rotate(90)':''}`);
  const r=(x,y,ww,hh,f,o='')=>`<rect x="${X(x).toFixed(1)}" y="${Y(y+hh).toFixed(1)}" width="${Math.max(0,ww*k).toFixed(1)}" height="${Math.max(0,hh*k).toFixed(1)}" fill="${f}" ${o}/>`,fill=(m,g)=>m.tex?`url(#t-${m.id}-${g})`:m.color,st='stroke="#0000004d" stroke-width="1"';
  let o=`<rect x="0" y="${fl-1}" width="${w}" height="80" fill="var(--floor)"/>`;if(W)o+=r(0,0,W,rh||E.y1,'#ffffff14','stroke="#ffffff80" stroke-dasharray="6 5"');
  for(const sd of['l','r']){const c=cor(mw,sd);if(!c)continue;if(c.c.t==='esq'){const e=c.c.e;o+=r(sd==='l'?0:W-e,0,e,rh,'#ffd23f1f','stroke="#ffd23f" stroke-dasharray="3 4"')}for(const u of onWall(c.w))if((c.sd==='l'?u.p.x:wid(c.w)-u.p.x-u.w)<700){const d=depU(u),x=sd==='l'?0:W-d;o+=r(x,u.p.y,d,u.h,'#0f1c5266','stroke="#ffffff66"');if(d*k>28)o+=`<text x="${X(x+d/2)}" y="${Y(u.p.y+u.h/2)+5}" opacity=".8">${code(u.p)}</text>`}}
  for(const f of feats())o+=feat2(f,r);
  const TP=tops();U.sort((a,b)=>(pkey(a.p)===mk)-(pkey(b.p)===mk));
  for(const u of U){
    const dx=u.p.x-u.E.x0,dy=u.p.y+u.r.lg,mb=M(u.s.cb),mf=M(u.s.cf),ml=M(u.s.cl||u.s.cf);for(const b of u.r.legs)o+=r(b.x+dx,b.y+dy,b.w,b.h,LEGC);o+=r(dx,dy,u.s.W,u.s.H,fill(mb,'y'))+r(dx,dy,u.s.W,u.s.H,'#000','opacity=".38"');
    for(const b of u.r.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d))o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(mb,b.g),st);
    const xc=b=>o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(M(b.cm),b.g),st);xpF(u.r,false,xc);
    for(const b of u.r.boxes)if(b.mat==='l')o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(b.bf?mf:ml,b.g),st);
    for(const b of u.r.boxes)if(b.mat==='f'){o+=r(b.x+dx,b.y+dy,b.w,b.h,fill(mf,b.g),st);if(!b.nopull){const t=handle(b,u.s.H);o+=r(t.x+dx,t.y+dy,t.w,t.h,dark(mf.color)?'#e9e9ec':'#22252e')}}
    xpF(u.r,true,xc);o+=sinkF(u.r,r,dx,dy,u.r.sink&&u.s.skm!=='e'?topOf(u,TP):0);
  }
  for(const t of TP)if(t.w===mw){const C=J.mon.ct;o+=r(t.x,t.y,t.l,C.th,C.c,st+' pointer-events="none"');if(C.bs)o+=r(t.bx,t.y+C.th,t.be-t.bx,C.bs,C.c,st+' opacity=".85" pointer-events="none"')}
  for(const f of strips())if(f.w===mw)o+=r(f.x,f.y,f.wd,f.h,fill(M(f.u.s.cf),'y'),st);
  for(const u of U){const on=pkey(u.p)===mk&&!(lug()&&os>=0),bad=U.some(v=>v!==u&&clash(u,v))||(W&&u.p.x+u.w>W+.5)||!!clashO(u),cx=X(u.p.x+u.w/2),cy=Y(u.p.y+u.h/2),t=code(u.p),tw=t.length*11+14;
    o+=`<g pointer-events="none"><rect x="${cx-tw/2}" y="${cy-15}" width="${tw}" height="30" rx="6" fill="${on?'#ffd23f':'#fff'}" stroke="#141a33"/><text style="fill:#141a33;font-size:18px;font-weight:700" x="${cx}" y="${cy+6}">${t}</text></g>`+r(u.p.x,u.p.y,u.w,u.h,'transparent',`class="u" data-u="${pkey(u.p)}" ${bad?'stroke="#ff6b5e" stroke-width="4"':on?'stroke="#ffd23f" stroke-width="4"':''}`)}
  // tomas y tubos detrás de un mueble se marcan encima; en Lugar todo se puede arrastrar
  feats().forEach((f,i)=>{const sl=lug()&&i===os;if(f.k==='rec'||sl)o+=r(f.x,f.y,f.w,f.h,'#ffffff30',`stroke="${sl?'#ffd23f':'#fff'}" stroke-width="${sl?4:1.5}"${sl?'':' stroke-dasharray="4 3"'} pointer-events="none"`);if(lug()){const e=Math.max(0,(36/k-f.w)/2),g=Math.max(0,(36/k-f.h)/2);o+=r(f.x-e,f.y-g,f.w+2*e,f.h+2*g,'transparent',`class="u" data-o="${i}"`)}
    if(sl){const L=(x,y,t)=>{const w=t.length*8+12;o+=`<g pointer-events="none"><rect x="${X(x)-w/2}" y="${Y(y)-11}" width="${w}" height="22" rx="4" fill="#ffd23f"/><text style="fill:#141a33;font-size:14px;font-weight:700" x="${X(x)}" y="${Y(y)+5}">${t}</text></g>`},m=f.y+f.h/2,z=f.r?W-f.x-f.w:f.x,x0=f.r?f.x+f.w:0;if(z>0){o+=r(x0,m,z,2/k,'#ffd23f','pointer-events="none"');L(x0+z/2,m,String(Math.round(z)))}if(f.y>0){o+=r(f.x+f.w/2,0,2/k,f.y,'#ffd23f','pointer-events="none"');L(f.x+f.w/2,f.y/2,String(Math.round(f.y)))}}});
  const yb=fl+13,ln=(a,b,c,d,s='#fff')=>`<path d="M${a} ${b}L${c} ${d}" stroke="${s}" stroke-width="1.5"/>`;
  for(const[a,b,g]of floorRow(U,E.x1)){o+=ln(X(a),yb,X(b),yb,g?'#ffffff70':'#fff')+ln(X(a),yb-5,X(a),yb+5)+ln(X(b),yb-5,X(b),yb+5);const t=String(Math.round(b-a));if((b-a)*k>t.length*7.5+4)o+=`<text x="${X((a+b)/2)}" y="${yb+17}" ${g?'opacity=".75"':''}>${t}</text>`}
  o+=`<text x="${X(E.x1/2)}" y="${yb+38}">${esc(wall().name)}: ${Math.round(E.x1)} mm de ancho, ${Math.round(E.y1)} de alto</text>`;sv.innerHTML=o;
}
$('front').addEventListener('pointerdown',e=>{const f=e.target.dataset.o;if(f!==undefined&&!md){e.preventDefault();os=+f;const o=feats()[os];md={id:e.pointerId,x:e.clientX,y:e.clientY,px:o.x,py:o.y,o:true};$('front').setPointerCapture(e.pointerId);drawMon()}});
$('front').addEventListener('pointerdown',e=>{const u=e.target.dataset.u;if(u===undefined||md)return;if(wk){mk=u;drawMon();return}if(tab!=='d'){selU(u);drawMon();panel();return}e.preventDefault();mk=u;os=-1;const p=curU();md={id:e.pointerId,x:e.clientX,y:e.clientY,px:p.x,py:p.y};$('front').setPointerCapture(e.pointerId);drawMon()});
$('front').addEventListener('pointermove',e=>{
  if(!md||e.pointerId!==md.id)return;const mx=e.clientX-md.x,my=md.y-e.clientY;if(!md.on&&Math.hypot(mx,my)<5)return;md.on=true;
  if(md.o){moveO(md.px+mx/K,md.py+my/K,md.py,10/K);drawMon();oLive();return}moveU(md.px+mx/K,md.py+my/K,md.py,14/K);drawMon();monLive()});
for(const n of['pointerup','pointercancel'])$('front').addEventListener(n,e=>{if(!md||e.pointerId!==md.id)return;const m=md.on;md=null;drawMon();panel();if(m)commit()});
function monLive(){SC=null;const p=curU();if(!p)return;for(const k of['x','y']){const e=$('i-U-'+k);if(e&&e!==document.activeElement)e.value=Math.round(p[k])}if($('mwarn'))$('mwarn').innerHTML=monWarns();if($('mlist'))$('mlist').innerHTML=monList()}
const byPlace=L=>L.sort((a,b)=>(a.p.y>=1)-(b.p.y>=1)||a.p.x-b.p.x);
const monList=()=>J.mon.walls.map((w,i)=>{const U=byPlace(onWall(i));return U.length?`<h3>${esc(w.name)}</h3>${U.map(u=>`<div class="f"><button class="mat" style="grid-template-columns:52px minmax(0,1fr)" data-a="mpick" data-v="${pkey(u.p)}"><b class="tag"${pkey(u.p)===mk?' style="background:var(--tape);color:#141a33"':''}>${code(u.p)}</b><span>${esc(u.s.name)}<br><span class="mut" style="font-weight:400">${Math.round(u.p.x)} mm desde la izquierda, ${u.p.y<1?'en el piso':`a ${Math.round(u.p.y)} mm del piso`}. ${u.w} × ${u.h} mm, unos ${weight(u)} kg</span></span></button><label class="done"><input type="checkbox" data-ok="${pkey(u.p)}"${u.p.ok?' checked':''}><small>Colocado</small></label></div>`).join('')}`:''}).join('');
// ---------- Lugar: forma, medidas y esquinas ----------
// J.mon.room = {f: I|L|U, h: alto del techo, fr: ancho en la boca de la U, hg: holgura contra la pared, dl y dh: fondo previsto de los del piso y los colgados, pas: paso mínimo, c: esquinas}
// Las paredes van de izquierda a derecha, mirando desde dentro. La esquina i une el final de la pared i con el principio de la i+1.
// c[i] = {t: ciego|cer|esq, o: a|b (pared que ocupa la esquina), f: relleno, e: lo que se reserva para un esquinero}
const RF={I:['Recta',1],L:['En L',2],U:['En U',3]},CT={ciego:'Mueble ciego',cer:'Cerrada',esq:'Esquinero'},FL=[0,500],HU=[1450,1800];
const room=()=>J.mon?.room,isLU=()=>'LU'.includes(room()?.f||'-'),rowOf=u=>u.p.y>=1?'h':'f';
const newRoom=f=>({f,h:0,fr:0,hg:10,dl:600,dh:350,pas:1000,c:[{t:'ciego',o:'a',f:50,e:900},{t:'ciego',o:'b',f:50,e:900}]});
// En L, s:'l' es la esquina a la izquierda: la pared 0 es la del lado y la 1 la del fondo. Sin s, la 0 es la del fondo y la 1 queda a la derecha
const sideL=()=>room()?.f==='L'&&room().s==='l',backW=()=>room()?.f==='U'||sideL()?1:0,posW=i=>{const f=room()?.f;return f==='U'?['A la izquierda','Al fondo','A la derecha'][i]:f==='L'?(sideL()?['A la izquierda','Al fondo']:['Al fondo','A la derecha'])[i]:''};
// Pasa la esquina de la L al otro lado: todo queda como en un espejo, a la misma distancia de la esquina
function flipL(){
  const m=J.mon,r=room(),U=m.pl.map(p=>unit(p)),W=[wid(0),wid(1)];for(const u of U)u.nx=Math.max(0,Math.round(W[u.p.w]-u.p.x-u.w));
  m.walls.forEach((w,i)=>{for(const o of w.o||[]){o.x=Math.max(0,Math.round(W[i]-o.x-o.w));if(o.r)delete o.r;else o.r=1}});for(const u of U){u.p.x=u.nx;u.p.w=1-u.p.w}
  for(const s of J.items)if(s.top==='l'||s.top==='r')s.top=s.top==='l'?'r':'l';
  for(const s of J.items)if(s.bs){s.bs=s.bs==='l'?'r':'l';s.cols.reverse();fixB(s)}
  m.walls.reverse();m.walls.forEach((w,i)=>{if(/^Pared [AB]$/.test(w.name))w.name='Pared '+'AB'[i]});if(m.walls[0].name===m.walls[1].name)m.walls[1].name='Pared B';
  const c=r.c[0];c.o=c.o==='a'?'b':'a';if(r.s)delete r.s;else r.s='l';mw=1-mw;os=-1;SC=null;
}
const wid=(w=mw)=>{const r=room(),v=J.mon.walls[w].w;return r?.f==='U'&&w===1&&r.fr?Math.min(v||r.fr,r.fr):v||(isLU()?1000:0)};
const depU=u=>Math.max(u.s.D,...u.r.boxes.filter(b=>b.mat==='f'||b.bf||b.mat==='c').map(b=>b.z+b.d)),frontD=s=>isIn(s)?s.D:s.D+s.t+1;
// Esquina de un extremo de la pared: la otra pared, de qué extremo de ella se trata y si esta pared la ocupa
const cor=(w,sd)=>{if(!isLU())return null;const i=sd==='l'?w-1:w;return i<0||i>J.mon.walls.length-2?null:{c:room().c[i],i,w:sd==='l'?w-1:w+1,sd:sd==='l'?'r':'l',own:room().c[i].o===(sd==='l'?'b':'a')}};
const yOv=(u,a,b)=>u.p.y<b-1&&u.p.y+u.h>a+1,atEnd=(w,sd,a,b)=>[...onWall(w),...deep(w)].filter(u=>yOv(u,a,b)&&(sd==='l'?u.p.x:wid(w)-u.p.x-u.w)<700);
const cdep=(w,sd,a,b)=>{const U=atEnd(w,sd,a,b);return U.length?Math.max(...U.map(depU)):a>=1000?room().dh:room().dl};
// Lo que no se puede usar en cada extremo, para un mueble entre las alturas a y b
function resv(w,sd,a,b){const r=room(),k=cor(w,sd);if(!r)return 0;if(!k||k.c.t==='ciego'&&k.own)return r.hg;if(k.c.t==='esq')return a>=1000?Math.max(300,k.c.e-250):k.c.e;return cdep(k.w,k.sd,a,b)+k.c.f}
// Tramos libres entre L y R, quitando lo que ocupan los de occ
function freeSeg(L,R,occ){const G=[];let x=L;for(const u of[...occ].sort((p,q)=>p.p.x-q.p.x)){if(Math.min(R,u.p.x)-x>.5)G.push([x,Math.min(R,u.p.x)]);x=Math.max(x,u.p.x+u.w)}if(R-x>.5)G.push([x,R]);return G}
const gaps=(w,a,b,skip)=>freeSeg(resv(w,'l',a,b),wid(w)-resv(w,'r',a,b),[...onWall(w).filter(u=>u.p!==skip&&yOv(u,a,b)),...blk(w,a,b)]);
// Tramos de una fila sin contar sus propios muebles, y a cuál pertenece cada uno
const rowSeg=(w,row,a,b)=>{const G=freeSeg(resv(w,'l',a,b),wid(w)-resv(w,'r',a,b),[...blk(w,a,b),...(row==='h'?onWall(w).filter(v=>rowOf(v)==='f'&&yOv(v,a,b)):[])]);return G.length?G:[[resv(w,'l',a,b),resv(w,'l',a,b)]]},segOf=(G,u)=>{const c=u.p.x+u.w/2,d=g=>c<g[0]?g[0]-c:c>g[1]?c-g[1]:0;return G.reduce((p,g)=>d(g)<d(p)?g:p)};
const big=L=>L.reduce((a,g)=>g[1]-g[0]>a[1]-a[0]?g:a,[0,0]),hangs=s=>s.z===0&&!s.pat&&s.H<=1100&&s.D<=400,hangY=h=>room()?.h?clamp(1400,[1,Math.max(1,room().h-h)]):1400;
// Coloca el mueble p en el primer hueco donde cabe
function place(p,W){
  const u=unit(p);for(const w of W){const L=gaps(w,p.y,p.y+u.h,p).filter(g=>g[1]-g[0]>=u.w-1);if(!L.length)continue;p.w=w;p.x=u.s.bs==='r'?L[L.length-1][1]-u.w:L[0][0];return true}
  p.w=W[0];p.x=Math.max(0,...onWall(p.w).filter(v=>v.p!==p&&yOv(v,p.y,p.y+u.h)).map(v=>v.p.x+v.w));return false;
}
function syncRoom(){
  const r=room(),W=J.mon.walls;if(!r)return;if(!isLU())return;const n=RF[r.f][1];J.mon.fix=true;
  while(W.length<n)W.push({name:'Pared '+'ABC'[W.length],w:2400});while(W.length>n){W.pop();for(const p of J.mon.pl)if(p.w>=W.length)p.w=W.length-1}
}
function setForm(f){
  if(room()?.f===f)return;if(sideL()&&f==='I')flipL();const m=J.mon,had=!!m.room,n=RF[f][1],was=m.room?.f;(m.room??=newRoom(f)).f=f;delete m.room.s;if(was==='U'&&f==='L')m.room.s='l';m.fix=true;
  if(f!=='I'||m.walls.length===1||isLU())m.walls.forEach((w,i)=>{if(/^Pared \d+$/.test(w.name)&&i<3)w.name='Pared '+'ABC'[i]});
  const gone=m.pl.filter(p=>p.w>=n);while(m.walls.length>n)m.walls.pop();m.walls.forEach((w,i)=>{if(!w.w)w.w=Math.max(3000,...onWall(i).map(u=>Math.ceil(u.p.x+u.w+20)))});syncRoom();mw=clamp(mw,[0,n-1]);
  for(const p of gone){p.w=0;place(p,m.walls.map((_,i)=>i))}if(!had)m.walls.forEach((_,i)=>{packRow(i,'f');packRow(i,'h')});
}
// Junta los muebles de una fila desde la izquierda; los ciegos quedan en su esquina
function packRow(w,row){
  const U=onWall(w).filter(u=>rowOf(u)===row).sort((a,b)=>(b.s.bs==='l')-(a.s.bs==='l')||a.p.x-b.p.x);if(!U.length)return;const a=Math.min(...U.map(u=>u.p.y)),b=Math.max(...U.map(u=>u.p.y+u.h)),G=rowSeg(w,row,a,b),R0=U.filter(u=>u.s.bs==='r').pop(),L=[];
  const own=U.map(u=>u.s.bs==='l'?G[0]:segOf(G,u));U.forEach((u,i)=>{if(u===R0){u.p.x=Math.max(0,Math.round(G[G.length-1][1]-u.w));return}const x=Math.max(own[i][0],...L.filter(v=>v.g===own[i]&&yOv(v.u,u.p.y,u.p.y+u.h)).map(v=>v.u.p.x+v.u.w));u.p.x=Math.round(x);L.push({u,g:own[i]})});
}
// Al cambiar el ancho de un mueble, los que siguen en su fila se corren lo mismo
function shiftW(id,was){
  for(const p of J.mon.pl.filter(p=>p.id===id).sort((a,b)=>b.x-a.x)){const u=unit(p),d=u.w-was;if(!d)continue;if(u.s.bs==='r'){p.x=Math.max(0,p.x-d);continue}
    for(const v of onWall(p.w))if(v.p!==p&&rowOf(v)===rowOf(u)&&v.s.bs!=='r'&&v.p.x>=p.x+was-1)v.p.x=Math.max(0,v.p.x+d)}
}
// Cuánto puede medir el mueble abierto para llenar lo que sobra en su pared
function fitOf(){
  if(!room())return null;let best=null;const done=new Set();
  for(const p of J.mon.pl.filter(p=>p.id===S.id)){const u=unit(p),w=p.w,row=rowOf(u);if(!wid(w))continue;const G=rowSeg(w,row,p.y,p.y+u.h),g=segOf(G,u),k=w+row+G.indexOf(g);if(done.has(k))continue;done.add(k);
    const U=onWall(w).filter(v=>rowOf(v)===row&&yOv(v,p.y,p.y+u.h)&&segOf(G,v)===g),n=U.filter(v=>v.p.id===S.id).length,fr=g[1]-g[0]-U.reduce((t,v)=>t+v.w,0),W=S.W+Math.floor(fr/n);if(!best||W<best.W)best={W,fr:Math.round(fr),w,n,row}}
  return best;
}
const fitH=()=>{const f=fitOf();if(!f)return'';const nm=esc(J.mon.walls[f.w].name),ok=f.W>=LIM['S.W'][0]&&f.W<=LIM['S.W'][1]&&f.W!==S.W&&(f.fr<0||f.fr>=10),ea=f.n>1?`cada uno de los ${f.n}`:'este';
  return`<div class="free${f.fr<0?' bad':''}"><p>${f.fr>=10?`En ${nm} sobran <b>${f.fr} mm</b>.`:f.fr<0?`En ${nm} faltan <b>${-f.fr} mm</b>: los muebles no caben.`:`En ${nm} queda justo.`}${ok?` Para llenarla, ${ea} mediría ${f.W} mm.`:''}</p>${ok?btn('fitW',`Usar ${f.W} mm de ancho`):''}</div>`};
// Medidas normales de cada tipo: mínimo, máximo e ideal
const TW={'Bajo de cocina':[300,1000,700],'Mueble para tarja':[620,1200,900],'Alacena':[300,1000,700],'Ropero':[900,2400,1500],'Cómoda':[600,1400,1000],'Cómoda sin agarraderas':[600,1400,800],'Estante':[400,1000,800],'Mueble de TV':[1000,2600,1700],'Velador':[350,700,450]};
let rrow='f',rty={f:'Bajo de cocina',h:'Alacena'};
const optsW=(g,ty)=>{const[a,b,i]=TW[ty],L=[];for(let n=1;n<=12;n++){const w=Math.floor(g/n);if(w>=a&&w<=b)L.push([n,w])}return L.sort((p,q)=>Math.abs(p[1]-i)-Math.abs(q[1]-i)).slice(0,3).sort((p,q)=>p[0]-q[0])};
function freeH(){
  const[a,b]=rrow==='h'?HU:FL,W=wid();if(!W)return'<p>Escribe el ancho de la pared para saber cuánto cabe.</p>';const L=gaps(mw,a,b).filter(g=>g[1]-g[0]>=20),g=big(L),s=Math.floor(g[1]-g[0]),ty=rty[rrow],O=optsW(s,ty),nm=esc(wall().name),re=[['l','izquierda'],['r','derecha']].map(([d,t])=>{const k=cor(mw,d),v=Math.round(resv(mw,d,a,b));return k&&!(k.c.t==='ciego'&&k.own)?`${v} mm en la ${t} para la esquina`:''}).filter(Boolean);
  return`<div class="free"><p>${s>0?`Libre en ${nm}: <b>${s} mm</b>${L.length>1?` en el hueco más grande, de ${L.length}`:''}.`:`${nm} está llena en esta fila.`}</p>${re.length?`<p class="mut">Ya están descontados ${joinY(re)}.</p>`:''}</div>
  ${s>0?`${rrow==='f'?`<label class="f">${lbl('Mueble')}<select id="rty">${Object.keys(TW).filter(k=>k!=='Alacena').map(k=>`<option${k===ty?' selected':''}>${k}</option>`).join('')}</select></label>`:''}${O.length?`<p>Para llenarla con ${ty==='Alacena'?'alacenas':'este mueble'}:</p><div class="row">${O.map(([n,w])=>btn('addF',`${n>1?`${n} de `:'Uno de '}${w} mm`,`${ty}|${n}|${w}`)).join('')}</div>`:`<p class="mut">No queda sitio para ${ty==='Alacena'?'una alacena':'ese mueble'} de medida normal: necesita al menos ${TW[ty][0]} mm.</p>`}`:''}`;
}
// Problemas de esquina, techo y paso
const nmU=u=>u.ob?FT[u.ob.t].g:code(u.p);
function roomWarns(){
  const r=room(),L=[],add=(e,t)=>{if(!L.some(x=>x[1]===t))L.push([e,t])};if(!r)return L;
  const n=J.mon.walls.length;for(let w=0;w<n;w++){const U=onWall(w);U.forEach((a,i)=>U.slice(i+1).forEach(b=>{if(clash(a,b))add(1,`${code(a.p)} y ${code(b.p)} se enciman.`)}))}
  for(let w=0;w<n;w++)for(const u of onWall(w)){const v=clashO(u);if(v)add(1,`${code(u.p)} tapa ${FT[v.ob.t].g} de ${J.mon.walls[w].name}.`);for(const c of cutsOf(u))if(c.hit)add(1,`${code(u.p)}: una repisa, división o costado cae sobre ${FT[c.o.t].g}. Mueve una de las dos cosas.`);for(const d of['l','r'])if(cor(w,d)?.c.t==='esq'){const e=resv(w,d,u.p.y,u.p.y+u.h);if(d==='l'?u.p.x<e-1:u.p.x+u.w>wid(w)-e+1)add(1,`${code(u.p)} ocupa el espacio reservado para el esquinero.`)}const over=u.p.x+u.w-wid(w);if(wid(w)&&over>.5)add(1,`${code(u.p)} se sale ${Math.round(over)} mm de ${J.mon.walls[w].name}.`);if(r.h&&u.p.y+u.h>r.h)add(1,`${code(u.p)} llega a ${Math.round(u.p.y+u.h)} mm y el techo está a ${r.h}.`)}
  if(!isLU())return L;
  const hit=new Set();for(let i=0;i<n-1;i++)for(const a of[...onWall(i),...deep(i)])for(const b of[...onWall(i+1),...deep(i+1)]){if(a.ob&&b.ob)continue;
    if(!yOv(a,b.p.y,b.p.y+b.h))continue;const W=wid(i),da=depU(a),db=depU(b),A1=a.p.x+a.w,A=nmU(a),B=nmU(b);
    if(A1>W-db+1&&b.p.x<da-1){add(1,`${A} y ${B} chocan en la esquina. Mueve uno o cambia su medida.`);hit.add(a.p).add(b.p);continue}
    if(hit.has(a.p)||hit.has(b.p))continue;
    const see=(u,v,f,g)=>u.r.boxes.filter(q=>q.mat==='f'&&g<(q.door?q.w:u.s.D-40)&&q.y+u.p.y+u.r.lg<v.p.y+v.h-1&&q.y+q.h+u.p.y+u.r.lg>v.p.y+1).reduce((m,q)=>Math.max(m,f(q)),-1e9),say=(d,x,y)=>{if(d>2)add(1,`${x} no puede abrir del todo: ${y} tapa parte de su frente. ${/^M\d/.test(y)?'Usa un mueble ciego en la esquina':'Sepáralos un poco más'}.`);else if(d>-30)add(0,`${x} puede rozar las agarraderas de ${y}. Deja al menos 30 mm de relleno.`)};
    if(b.p.x<da+600)say(see(a,b,q=>a.p.x-a.E.x0+q.x+q.w,b.p.x-da)-(W-db),A,B);if(A1>W-db-600)say(da+see(b,a,q=>-(b.p.x-b.E.x0+q.x),W-db-A1),B,A);
  }
  if(r.f==='U'){const m=w=>Math.max(0,...[...onWall(w),...deep(w)].filter(u=>yOv(u,...FL)).map(depU)),a=m(0),c=m(2),p=Math.round(wid(1)-a-c);if(a&&c&&p<r.pas)add(1,`Entre los muebles de ${J.mon.walls[0].name} y ${J.mon.walls[2].name} quedan ${p} mm de paso; quieres al menos ${r.pas}.`)}
  return L;
}
const warnL=L=>L.length?`<ul class="warn">${L.slice(0,5).map(([e,t])=>`<li${e?' class="e"':''}>${esc(t)}</li>`).join('')}${L.length>5?`<li>Y ${L.length-5} aviso${L.length>6?'s':''} más.</li>`:''}</ul>`:'';
// Tiras que cierran la esquina entre el mueble y el frente de la otra pared
function strips(){
  const L=[];if(!isLU())return L;const r=room();
  J.mon.walls.slice(1).forEach((_,i)=>{const c=r.c[i];if(c.t==='esq'||!c.f)return;for(const[w,sd,ow,os]of[[i,'r',i+1,'l'],[i+1,'l',i,'r']]){if(c.t==='ciego'&&(sd==='r'?'a':'b')===c.o)continue;
    for(const u of onWall(w)){const N=atEnd(ow,os,u.p.y,u.p.y+u.h).filter(v=>!v.ob);if(!N.length)continue;const d=Math.max(...N.map(depU)),g=Math.round(sd==='r'?wid(w)-d-u.p.x-u.w:u.p.x-d);if(g<5||g>200)continue;
      const y=u.p.y+u.r.lg+(u.s.pat?0:u.s.z),ex=c.t==='cer'&&sd==='r'?u.s.t:0;L.push({w,u,x:sd==='r'?u.p.x+u.w:d,wd:g+ex,y,h:u.p.y+u.h-y,z:depU(u)-u.s.t,d:u.s.t})}}});return L;
}
// ---------- Cubierta ----------
// J.mon.ct = {n: material, c: color, th: grueso, ov: vuelo al frente, sd: vuelo en los lados libres, bs: alto del zoclo, br: pasar sobre huecos, pr: precio por metro, mm: largo total ya calculado}
// Va sobre los muebles apoyados en el piso, de hasta TOPH de alto. Los seguidos del mismo alto comparten una pieza.
const TOPH=1100,CTM=[['Granito gris','#85888c'],['Granito negro','#2b2c30'],['Cuarzo blanco','#ece9e2'],['Mármol beige','#d6c8ae'],['Madera','#a8733f']];
const newCt=()=>({n:CTM[0][0],c:CTM[0][1],th:20,ov:20,sd:10,bs:100,br:false,pr:0,mm:0}),isTop=u=>u.p.y<1&&u.h<=TOPH&&u.h>=300;
function cleanCt(o){if(!o||typeof o!=='object')return undefined;const r=newCt();r.n=str(o.n,40)||r.n;if(/^#[0-9a-f]{6}$/i.test(o.c))r.c=o.c;for(const k of['th','ov','sd','bs','pr'])r[k]=numIn(o[k],LIM['CT.'+k],r[k]);r.br=!!o.br;r.mm=Math.round(numIn(o.mm,[0,2e5],0));return r}
// Piezas: {w: pared, x, l: largo, d: fondo, y: alto donde se apoya, U: muebles, ho: huecos de tarja, bx: desde dónde va el zoclo, j: se une a la pieza de la otra pared}
function tops(C=J.mon?.ct){
  const T=[];T.no=[];if(!C)return T;const LU=isLU();
  J.mon.walls.forEach((_,w)=>{
    const U=onWall(w).filter(isTop).sort((a,b)=>a.p.x-b.p.x),W=wid(w),block=[...onWall(w).filter(u=>!isTop(u)),...deep(w)];let t=null;
    for(const u of U){
      const g=t?u.p.x-t.e:0,hit=t&&g>1&&block.some(v=>v.p.y<t.y&&v.p.x<u.p.x-1&&v.p.x+v.w>t.e+1);
      if(t&&Math.abs(u.h-t.y)>2&&g<=100)T.no.push([t.U[t.U.length-1],u]);
      if(!t||Math.abs(u.h-t.y)>2||hit||g>(C.br?700:100)){t={w,x:u.p.x,e:u.p.x+u.w,y:u.h,U:[u]};T.push(t)}else{if(g>100)t.gap=true;t.U.push(u);t.e=Math.max(t.e,u.p.x+u.w)}
    }
    const L=T.filter(t=>t.w===w);L.forEach((t,i)=>{t.d=Math.round(Math.max(...t.U.map(depU))+C.ov);const near=(a,b)=>[...block,...U.filter(u=>!t.U.includes(u))].some(v=>v.p.y<t.y+C.th&&v.p.x<b&&v.p.x+v.w>a);
      // Hasta la pared si está cerca; si el lado queda libre, sobresale un poco
      if(t.x<=60)t.x=0;else if(!near(t.x-C.sd-20,t.x))t.x-=C.sd;if(W&&W-t.e<=60&&W-t.e>=-1)t.e=W;else if(!near(t.e,t.e+C.sd+20))t.e+=C.sd});
  });
  if(LU)for(let i=0;i<J.mon.walls.length-1;i++){
    const A=T.filter(t=>t.w===i).pop(),B=T.find(t=>t.w===i+1),W=wid(i);if(!A||!B||Math.abs(A.y-B.y)>2)continue;const c=room().c[i];
    const ra=W-A.U[A.U.length-1].p.x-A.U[A.U.length-1].w,rb=B.U[0].p.x;if(ra>B.d+250||rb>A.d+250)continue; // no llegan a la esquina
    if(c.t!=='ciego')A.cor=true;
    if(c.o==='b'){B.x=0;A.e=W-B.d;A.j=B;A.be=W}else{A.e=W;B.x=A.d;B.j=A;B.bx=0}
  }
  for(const t of T){t.x=Math.round(t.x);t.l=Math.round(t.e-t.x);t.bx??=t.x;t.be??=t.e;t.ho=t.U.filter(u=>u.r.sink).map(u=>{const k=u.r.sink,x=u.p.x-u.E.x0+k.x;return{x:x-k.cw/2,z:k.cz,w:k.cw,d:k.cd,u}})}
  return T;
}
const topOf=(u,T=tops())=>T.some(t=>t.U.some(v=>v.p===u.p))?J.mon.ct.th:0,topMm=T=>T.reduce((a,t)=>a+t.l,0),topC=i=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]||String(i+1),ctM=mm=>`${fmt(mm/1000,2)} m`;
const holesOf=(b,H)=>H.reduce((L,h)=>L.flatMap(q=>holed({...q,ho:h})),[b]);
// La tarja sube con la cubierta. Bajo cubierta, la tina se queda y solo sube la llave
const sinkUp=(b,u,th)=>th&&b.sk&&(u.s.skm!=='e'||b.sk===2)?th:0;
function topS(t,pv){const C=J.mon.ct,z={color:C.c,g:'x',piv:pv,top:1},L=holesOf({x:t.x,y:t.y,z:0,w:t.l,h:C.th,d:t.d,...z},t.ho);if(C.bs)L.push({x:t.bx,y:t.y+C.th,z:0,w:t.be-t.bx,h:C.bs,d:Math.min(C.th,25),...z});return L}
function topW(T){
  const C=J.mon.ct,L=[],add=(e,t)=>L.push([e,t]);
  for(const[a,b]of T.no)add(0,`${code(a.p)} mide ${Math.round(a.h)} mm de alto y ${code(b.p)}, ${Math.round(b.h)}: la cubierta se corta entre los dos.`);
  for(const t of T){const y1=t.y+C.th,nm=J.mon.walls[t.w].name;
    for(const u of onWall(t.w))if(u.p.y>=1&&u.p.x<t.e&&u.p.x+u.w>t.x&&u.p.y<y1+(C.bs||0))add(1,`${code(u.p)} choca con la cubierta${u.p.y<y1?'':' o su zoclo'}. Súbelo.`);
    for(const f of featU(t.w)){if(f.p.x>=t.e||f.p.x+f.w<=t.x||f.ob.t==='est'||f.ob.t==='ref')continue;const g=FT[f.ob.t].g;if(f.p.y<y1&&f.p.y+f.h>y1&&f.ob.k!=='rec')add(1,`La cubierta tapa parte de ${g} de ${nm}.`);else if(C.bs&&f.p.y>=y1&&f.p.y<y1+C.bs)add(0,`El zoclo tapa parte de ${g} de ${nm}.`)}
    if(t.gap)add(0,'La cubierta pasa sobre un hueco sin mueble: pon refuerzo o un apoyo ahí.');if(t.cor)add(0,'En la esquina cerrada no hay mueble debajo: pon un listón en la pared para apoyar la cubierta.');
  }
  return L;
}
const topInfo=()=>{const T=tops(),C=J.mon.ct;return!T.length?`<p>No hay muebles donde ponerla. Va sobre los apoyados en el piso de entre 300 y ${TOPH} mm de alto.</p>`:`${warnL(topW(T))}${T.no.length?`<div class="row">${btn('ctE','Igualar los altos')}</div>`:''}<h3>Piezas para pedir</h3>${T.map((t,i)=>`<div class="f"><span>${topC(i)}, ${esc(J.mon.walls[t.w].name)}<small>Sobre ${joinY(t.U.map(u=>code(u.p)))}${t.ho.length?`. Con ${t.ho.length>1?t.ho.length+' huecos':'hueco'} de tarja`:''}</small></span><b>${t.l} × ${t.d}</b></div>`).join('')}<p class="mut">En total ${ctM(topMm(T))}, a ${Math.round(T[0].y+C.th)} mm del piso${T.some(t=>Math.abs(t.y-T[0].y)>2)?' en la primera pieza':''}. Las medidas salen también en la guía de montaje.</p>`};
function pTop(){
  const C=J.mon.ct;return sec('cub','Cubierta',`${seg('ctO',[['0','Sin cubierta'],['1','Con cubierta']],C?'1':'0')}${C?`
  <div class="chips">${CTM.map(([n,c],i)=>btn('ctM',`<i class="ctc" style="background:${c}"></i>${n}`,i,`aria-pressed="${C.n===n&&C.c===c}"`)).join('')}</div>
  ${txt('CT.n','Material')}<label class="f">${lbl('Color')}<input type="color" id="i-CT-c" data-p="CT.c" data-t value="${C.c}"></label>
  ${num('CT.th','Grueso (mm)')}${num('CT.ov','Vuelo al frente (mm)','Lo que sobresale de las puertas')}${num('CT.sd','Vuelo a los lados (mm)','Solo donde el lado queda libre')}${num('CT.bs','Alto del zoclo (mm)','La tira contra la pared. 0 = sin zoclo')}
  ${chk('CT.br','Pasar sobre huecos','De hasta 700 mm, por ejemplo para una lavavajillas. En la estufa siempre se corta')}${num('CT.pr','Precio por metro','Lo que te cuesta. Vacío = no se incluye en el presupuesto')}<div id="ctinfo">${topInfo()}</div>`:'<p class="mut">Una cubierta corrida sobre los muebles del piso que tienen el mismo alto.</p>'}`)}
// ---------- Lo que ya hay en la pared: ventanas, tomas, estufa… ----------
// J.mon.walls[i].o = [{t, x, y, w, h, d: cuánto sale de la pared, r: se mide desde la derecha, k: ev (dejar libre) | rec (recortar el fondo del mueble)}]
// m: aire a cada lado al dejarlo libre; c: margen del recorte; e: se puede elegir entre dejar libre y recortar; b: siempre en el piso
const FT={
  ven:{n:'Ventana',g:'la ventana',w:1200,h:1000,y:1100,m:10,s:'Mide con el marco'},pue:{n:'Puerta',g:'la puerta',w:900,h:2100,m:10,b:1,s:'Mide con el marco'},
  tom:{n:'Toma',g:'la toma',w:80,h:120,y:1100,m:30,c:15,k:'rec',e:1},apa:{n:'Apagador',g:'el apagador',w:80,h:120,y:1200,m:30,c:15,e:1},caj:{n:'Centro de carga',g:'el centro de carga',w:350,h:450,y:1350,m:20,c:20,e:1},
  agu:{n:'Agua y desagüe',g:'el agua y desagüe',w:300,h:300,y:300,m:20,c:20,k:'rec',e:1},est:{n:'Estufa',g:'la estufa',w:760,h:900,d:650,m:3,b:1,s:'La medida del aparato'},ref:{n:'Refrigerador',g:'el refrigerador',w:900,h:1800,d:700,m:20,b:1,s:'La medida del aparato'},col:{n:'Columna o tubo',g:'la columna',w:300,h:2400,d:200,m:5,b:1}};
const FI2={ven:'M5 5h18v18H5zM14 5v18M5 14h18',pue:'M8 24V4h12v20M4 24h20M16.5 14v1',tom:'M6 6h16v16H6zM11.5 12v4M16.5 12v4',apa:'M8 4h12v20H8zM12 9h4v10h-4z',caj:'M6 4h16v20H6zM15 8l-4 7h6l-4 6',agu:'M14 4c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z',est:'M5 7h18v17H5zM5 12h18M9 9.5h0M14 9.5h0M19 9.5h0M9 16h10v4H9z',ref:'M7 3h14v22H7zM7 11h14M10 6.5v2M10 14v4',col:'M10 3h8v22h-8zM10 10l8-5M10 17l8-5M10 24l8-5'};
const ftI=t=>`<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FI2[t]}"/></svg>`;
let os=-1; // lo elegido en la pared mw, o -1
const lug=()=>tab==='d'&&ds==='l',feats=(w=mw)=>room()&&J.mon.walls[w]?.o||[],featU=w=>feats(w).map((o,i)=>({ob:o,i,p:{x:o.x,y:o.y,w},w:o.w,h:o.h,d:o.d||0,s:{D:o.d||0,t:0},r:{boxes:[],lg:0,legs:[]},E:{x0:0}}));
// Lo que no se puede tapar entre las alturas a y b, con su aire a los lados
const blk=(w,a,b)=>featU(w).filter(u=>u.ob.k!=='rec'&&yOv(u,a,b)).map(u=>{const m=FT[u.ob.t].m;return{...u,p:{...u.p,x:u.p.x-m},w:u.w+2*m}});
const deep=w=>featU(w).filter(u=>u.d>100),clashO=u=>blk(u.p.w,u.p.y,u.p.y+u.h).find(v=>u.p.x<v.p.x+v.w-1&&u.p.x+u.w>v.p.x+1),anyClash=()=>J.mon.walls.some((_,w)=>onWall(w).some(clashO));
const cleanO=L=>{const A=(Array.isArray(L)?L:[]).slice(0,30).filter(o=>o&&Object.hasOwn(FT,o.t)).map(o=>{const f=FT[o.t],n=k=>Math.round(numIn(o[k],LIM['O.'+k],f[k]||0)),r={t:o.t,x:n('x'),y:f.b?0:n('y'),w:n('w'),h:n('h')};if(f.d)r.d=n('d');if(o.r)r.r=1;if(f.e?o.k==='rec':f.k)r.k='rec';return r});return A.length?A:undefined};
// Lo elegido, con la distancia a cualquiera de los dos lados
const oRef=()=>{const o=feats()[os];return o&&{get x(){return o.x},set x(v){o.x=v},get xr(){return Math.round(wid()-o.x-o.w)},set xr(v){o.x=Math.max(0,wid()-v-o.w)},get y(){return o.y},set y(v){o.y=v},get w(){return o.w},set w(v){if(o.r)o.x=Math.max(0,o.x+o.w-v);o.w=v},get h(){return o.h},set h(v){o.h=v},get d(){return o.d},set d(v){o.d=v}}};
// Lo nuevo cae centrado en el tramo más ancho que no tiene nada a su altura
function newO(t,w,L=feats(w)){
  const f=FT[t],W=wid(w),fy=f.y||0,S0=L.filter(o=>o.y<fy+f.h&&o.y+o.h>fy).sort((a,b)=>a.x-b.x);let x=0,g=[0,W],bw=0;for(const o of[...S0,{x:W,w:0}]){if(o.x-x>bw){bw=o.x-x;g=[x,o.x]}x=Math.max(x,o.x+o.w)}
  const ww=Math.min(f.w,Math.max(80,W)),o={t,x:Math.round(clamp((g[0]+g[1]-ww)/2,[0,Math.max(0,W-ww)])/10)*10,y:f.y||0,w:ww,h:t==='col'&&room()?.h||f.h};if(f.d)o.d=f.d;if(f.k)o.k=f.k;return o;
}
function moveO(x,y,y0,E){
  const o=feats()[os],W=wid(),O=feats().filter(v=>v!==o),near=(v,L)=>{let b=null;for(const c of L)if(Math.abs(c-v)<=E&&(b===null||Math.abs(c-v)<Math.abs(b-v)))b=c;return b??Math.round(v/10)*10};
  o.x=clamp(near(x,[0,W-o.w,(W-o.w)/2,...O.flatMap(v=>[v.x,v.x+v.w,v.x-o.w])]),[0,Math.max(0,W-o.w)]);if(!FT[o.t].b)o.y=clamp(near(y,[y0,...O.map(v=>v.y)]),LIM['O.y']);o.x=Math.round(o.x);SC=null;
}
function oLive(){for(const k of['x','xr','y']){const e=$('i-O-'+k);if(e&&e!==document.activeElement)e.value=Math.round(oRef()[k])}same('rplan',planSVG);same('rfree',freeH);same('rwarn',()=>warnL(roomWarns()));same('rfix',tapaH)}
// Recortes en el fondo de un mueble, en mm desde la esquina de abajo a la izquierda del fondo, visto de frente
function cutsOf(u){
  const F=u.r.boxes.find(b=>b.sp==='F'&&b.mat==='k'),dx=u.p.x-u.E.x0,dy=u.p.y+u.r.lg;
  return featU(u.p.w).filter(v=>v.ob.k==='rec').flatMap(v=>{const c=FT[v.ob.t].c,x0=v.p.x-c-dx,x1=v.p.x+v.w+c-dx,y0=v.p.y-c-dy,y1=v.p.y+v.h+c-dy;if(x1<=u.E.x0+1||x0>=u.E.x0+u.w-1||y1<=1||y0>=u.s.H-1)return[];
    const hit=u.r.boxes.filter(b=>b.mat==='b'&&b.slide===undefined&&!b.inner&&b.z<80&&b.x<x1-1&&b.x+b.w>x0+1&&b.y<y1-1&&b.y+b.h>y0+1).length>0;let r=null;
    if(F){const X0=Math.max(0,x0-F.x),X1=Math.min(F.w,x1-F.x),Y0=Math.max(0,y0-F.y),Y1=Math.min(F.h,y1-F.y);if(X1-X0>5&&Y1-Y0>5)r={x:Math.round(X0),y:Math.round(Y0),w:Math.round(X1-X0),h:Math.round(Y1-Y0)}}return r||hit?[{o:v.ob,r,hit}]:[]});
}
const cutT=c=>`${c.r.w} × ${c.r.h} mm, a ${c.r.x} mm de la izquierda y ${c.r.y} mm de abajo, para ${FT[c.o.t].g}`;
const allCuts=()=>J.mon.walls.flatMap((_,w)=>onWall(w).flatMap(u=>cutsOf(u).filter(c=>c.r).map(c=>({u,c}))));
const recHTML=()=>{const L=room()?allCuts():[];return L.length?`<h2>Recortes en los fondos</h2><p class="mut">Se miden desde la esquina de abajo a la izquierda del fondo, visto de frente. Comprueba la posición en la obra antes de cortar.</p><table><thead><tr><th>Mueble</th><th>Para</th><th class="n">Recorte</th><th class="n">Izq. / abajo</th></tr></thead><tbody>${L.map(({u,c})=>`<tr><td>${code(u.p)}</td><td>${FT[c.o.t].n}</td><td class="n"><b>${c.r.w} × ${c.r.h}</b></td><td class="n">${c.r.x} / ${c.r.y}</td></tr>`).join('')}</tbody></table>`:''};
const backTxt=(i,A)=>{if(!room())return A;const L=allCuts().filter(x=>x.u.s===J.items[i]);if(!L.length)return A;const many=J.items[i].q>1;let k=A.findIndex(s=>s.back);if(k<0)k=A.findIndex(s=>/fondo/i.test(s.t));if(k<0)k=0;return A.map((s,j)=>j===k?{...s,tx:[...L.map(({u,c})=>`${many?`Solo en ${code(u.p)}: r`:'R'}ecorta el fondo antes de ponerlo: ${cutT(c)}.`),...s.tx]}:s)};
// Rehace las filas que tapan algo: conserva el estilo de los muebles y los reparte en los tramos libres
function refit(){
  let n=0;const keepId=S.id;
  J.mon.walls.forEach((_,w)=>{for(const row of['f','h']){
    const U=onWall(w).filter(u=>rowOf(u)===row).sort((a,b)=>a.p.x-b.p.x);if(!U.some(clashO))continue;
    const bl=U.filter(u=>u.s.bs&&!clashO(u)),A=U.filter(u=>!bl.includes(u));if(!A.length)continue;n++;
    const a=Math.min(...A.map(u=>u.p.y)),b=Math.max(...A.map(u=>u.p.y+u.h)),lo=Math.min(...A.map(u=>u.p.x)),hi=Math.max(...A.map(u=>u.p.x+u.w)),src=A.map(u=>({s:structuredClone(u.s),c:u.p.x+u.w/2,y:u.p.y,w:u.w,bs:u.s.bs}));
    for(const u of A){const s=u.s;J.mon.pl.splice(J.mon.pl.indexOf(u.p),1);s.q--;J.mon.pl.filter(p=>p.id===s.id).sort((p,q)=>p.n-q.n).forEach((p,i)=>p.n=i+1)}
    // si se quitó un ciego, su esquina queda libre hasta pasar el mueble de la otra pared
    let L=resv(w,'l',a,b),X=wid(w)-resv(w,'r',a,b);for(const d of['l','r'])if(src.some(v=>v.bs===d)){const c=cor(w,d),e=c?cdep(c.w,c.sd,a,b)+c.c.f:0;d==='l'?L=Math.max(L,e):X=Math.min(X,wid(w)-e)}
    const reg=src.filter(v=>!v.bs),pool=reg.length?reg:src.map(v=>({...v,s:{...v.s,bs:''},w:700})),avg=pool.reduce((t,v)=>t+v.w,0)/pool.length,got=new Map();
    for(let[x,e]of freeSeg(L,X,[...blk(w,a,b),...onWall(w).filter(u=>yOv(u,a,b))])){x=Math.max(x,lo);e=Math.min(e,hi);const f=e-x;if(f<250)continue;let m=Math.max(1,Math.round(f/avg));while(f/m>Math.max(900,avg*1.25))m++;while(m>1&&f/m<300)m--;const q=Math.floor(f/m);
      for(let i=0;i<m;i++){const c=x+(i+.5)*q,v=pool.reduce((p,z)=>Math.abs(z.c-c)<Math.abs(p.c-c)?z:p),k=v.s.id+'|'+q;if(!got.has(k))got.set(k,{v,q,ws:[]});got.get(k).ws.push([w,x+i*q,v.y])}}
    for(const{v,q,ws}of got.values()){if(J.items.length>=40)break;const s=structuredClone(v.s),dw=v.w-v.s.W;s.W=Math.max(200,q-dw);s.name=s.name.replace(/ \d+$/,'');if(Math.abs(s.W-v.s.W)>1){if(s.W<v.s.W*.7&&s.cols.length>1&&s.W/s.cols.length<350)s.cols=s.cols.slice(0,1);for(const c of s.cols){c.w=0;for(const z of c.zones)if(z.k==='door'&&z.dir==='side')z.d=s.W/s.cols.length<500?1:2}}
      const same=J.items.find(t=>t.q>0&&t.W===s.W&&t.name.replace(/ \d+$/,'')===s.name&&JSON.stringify({...t,id:0,q:0,name:0})===JSON.stringify({...s,id:0,q:0,name:0}));
      if(same){for(const[pw,px,py]of ws)J.mon.pl.push({id:same.id,n:++same.q,c:Math.max(0,...J.mon.pl.map(p=>p.c))+1,w:pw,x:Math.round(px),y:py,ok:false})}else pushI(s,ws)}
    RS=J.items.map(s=>calc(s,G.hw,G.hinges));
  }});
  const L=J.items.filter(s=>s.q>0);if(L.length)J.items=L;else J.items[0].q=1;J.cur=Math.max(0,J.items.findIndex(s=>s.id===keepId));return n;
}
const tapaH=()=>{if(!anyClash())return'';const T=[...new Set(J.mon.walls.flatMap((_,w)=>onWall(w).map(clashO).filter(Boolean).map(v=>FT[v.ob.t].g)))];return`<div class="free bad"><p>Hay muebles que tapan ${joinY(T)}.</p>${btn('refit','Acomodar los muebles alrededor','','class="big"')}</div>`};
function pFeat(){
  const L=feats(),o=L[os],f=o&&FT[o.t],cnt={},nm=L.map(v=>{const n=L.filter(z=>z.t===v.t).length;cnt[v.t]=(cnt[v.t]||0)+1;return FT[v.t].n+(n>1?` ${cnt[v.t]}`:'')});
  return`<h2>Qué hay en ${esc(wall().name)}</h2><p class="mut">Toca para añadir y arrástralo en el dibujo hasta su lugar.</p><div class="ftg">${Object.entries(FT).map(([k,v])=>btn('feA',ftI(k)+v.n,k,off(L.length>29))).join('')}</div>
  <div id="rfix">${tapaH()}</div>${L.length?`<div class="chips">${nm.map((n,i)=>btn('feS',n,i,`aria-pressed="${i===os}"`)).join('')}</div>`:''}
  ${o?`<div class="fed"><h3>${nm[os]}</h3>${seg('feR',[[0,'Desde la izquierda'],[1,'Desde la derecha']],o.r?1:0)}${num(o.r?'O.xr':'O.x',`Distancia a la ${o.r?'derecha':'izquierda'} (mm)`,'Hasta el borde más cercano')}${f.b?'':num('O.y','Del piso al borde de abajo (mm)')}${num('O.w','Ancho (mm)',f.s||'')}${num('O.h','Alto (mm)')}${f.d?num('O.d','Cuánto sale de la pared (mm)'):''}
  ${f.e?`<div class="f w"><span>Si coincide con un mueble</span>${seg('feK',[['ev','Dejarlo libre'],['rec','Recortar el fondo']],o.k||'ev')}</div>${o.t==='caj'?'<p class="mut">El centro de carga debe quedar siempre accesible. Confirma con tu electricista el espacio libre que pide la norma de tu zona.</p>':''}`:''}
  <div class="row">${btn('feC','Otra igual','',off(L.length>29))}${btn('feD','Quitar')}</div></div>`:''}`;
}
// Cómo se ven en el 3D: cajas simples por cada tipo
function featS(w,pv,wc){
  return featU(w).flatMap(({ob:o,i})=>{const B=(x,y,z,ww,h,d,color)=>({x:o.x+x,y:o.y+y,z,w:ww,h,d,color,g:'y',piv:pv,ob:[w,i]}),{w:a,h:b,d}=o,s=(k)=>Math.min(a,b)*k;
    switch(o.t){
      case'ven':return[B(0,0,0,a,b,18,'#ffffff'),B(50,50,18,Math.max(10,a/2-75),Math.max(10,b-100),4,'#a9d3f5'),B(a/2+25,50,18,Math.max(10,a/2-75),Math.max(10,b-100),4,'#a9d3f5')];
      case'pue':return[B(0,0,0,a,b,16,'#ffffff'),B(60,0,16,Math.max(10,a-120),Math.max(10,b-60),6,'#b98a5a'),B(a-130,b*.47,22,30,30,40,'#8b8f99')];
      case'caj':return[B(0,0,0,a,b,30,'#aeb4bf'),B(a*.12,b*.1,30,a*.76,b*.8,5,'#c9ced7')];
      case'tom':return[B(0,0,0,a,b,10,'#ffffff'),B(a*.28,b*.35,10,a*.12,b*.3,2,'#3a3f4d'),B(a*.6,b*.35,10,a*.12,b*.3,2,'#3a3f4d')];
      case'apa':return[B(0,0,0,a,b,10,'#ffffff'),B(a*.3,b*.25,10,a*.4,b*.5,6,'#d5d9e2')];
      case'agu':return[B(0,0,0,a,b,3,'#cfe3f7'),B(a*.15,b*.6,3,s(.16),s(.16),40,'#3b76c9'),B(a*.69,b*.6,3,s(.16),s(.16),40,'#c94b3b'),B(a*.4,b*.15,3,s(.2),s(.2),50,'#8b8f99')];
      case'est':return[B(0,0,0,a,b,d,'#d3d6dc'),B(20,b,40,a-40,8,d-80,'#22252e'),B(a*.12,b*.2,d,a*.76,b*.45,6,'#22252e')];
      case'ref':return[B(0,0,0,a,b,d-40,'#c3c8d0'),B(0,0,d-40,a,b*.62,40,'#dde1e7'),B(0,b*.63,d-40,a,b*.37,40,'#dde1e7'),B(40,b*.4,d,20,b*.18,25,'#7d828d'),B(40,b*.67,d,20,b*.14,25,'#7d828d')];
      default:return[B(0,0,0,a,b,d,mix(wc,'#141a33',.12))]}});
}
// Dibujo de frente de cada cosa; r dibuja un rectángulo en mm
function feat2(o,r){
  const{w:a,h:b,x,y}=o,p='stroke="#141a3399" stroke-width="1"';
  switch(o.t){case'ven':return r(x,y,a,b,'#ffffff',p)+r(x+40,y+40,Math.max(5,a/2-60),Math.max(5,b-80),'#a9d3f5')+r(x+a/2+20,y+40,Math.max(5,a/2-60),Math.max(5,b-80),'#a9d3f5');case'pue':return r(x,y,a,b,'#ffffff',p)+r(x+50,y,Math.max(5,a-100),Math.max(5,b-50),'#b98a5a')+r(x+a-120,y+b*.47,40,40,'#ffffffcc');
    case'est':return r(x,y,a,b,'#d3d6dc',p)+r(x+a*.12,y+b*.2,a*.76,b*.45,'#22252e');case'ref':return r(x,y,a,b*.62,'#dde1e7',p)+r(x,y+b*.63,a,b*.37,'#dde1e7',p);case'col':return r(x,y,a,b,'#9aa3bd',p);
    case'caj':return r(x,y,a,b,'#aeb4bf',p)+r(x+a*.12,y+b*.1,a*.76,b*.8,'#c9ced7');case'agu':return r(x,y,a,b,'#cfe3f7',p)+r(x+a*.15,y+b*.6,a*.16,a*.16,'#3b76c9')+r(x+a*.69,y+b*.6,a*.16,a*.16,'#c94b3b')+r(x+a*.4,y+b*.15,a*.2,a*.2,'#8b8f99');
    case'apa':return r(x,y,a,b,'#ffffff',p)+r(x+a*.3,y+b*.25,a*.4,b*.5,'#c3c8d0');default:return r(x,y,a,b,'#ffffff',p)+r(x+a*.25,y+b*.35,a*.15,b*.3,'#22252e')+r(x+a*.6,y+b*.35,a*.15,b*.3,'#22252e')}
}
// ---------- Las paredes en el espacio ----------
// Todo se dibuja en el marco de la pared elegida (mw): las demás giran 90° alrededor de su esquina
const relW=(w,b=mw)=>{const k=w-b;if(!k||!isLU())return null;if(k===1){const h=wid(b)/2;return{x:h,z:h,a:-Math.PI/2}}if(k===-1){const h=wid(w)/2;return{x:h,z:h,a:Math.PI/2}}return{x:wid(0)/2,z:wid(1)/2,a:Math.PI}};
// Las paredes que dan la espalda a la cámara se ocultan, para ver dentro
let VK='';const showW=w=>w===mw||Math.cos(cam.a+(w-mw)*Math.PI/2)>-.15,slab=w=>Math.cos(cam.a+(isLU()?(w-mw)*Math.PI/2:0))>-.05,visK=()=>J.mon.walls.map((_,w)=>+showW(w)+''+ +slab(w)).join();
function rm3(){
  const E=setExt(),h=Math.max(E.y1,room()?.h||(room()?2300:0));if(!isLU())return{x0:0,x1:E.x1,z0:0,z1:E.d,y1:h};
  const P=J.mon.walls.flatMap((_,w)=>[[0,0,0],[wid(w),0,600]].map(p=>spin(p,relW(w))));return{x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),z0:Math.min(...P.map(p=>p[2])),z1:Math.max(...P.map(p=>p[2])),y1:h};
}
const aim=()=>!isLU()?[.6,.28]:J.mon.walls.length===3&&mw===1?[0,.62]:mw===0?[-.55,.45]:[.55,.45],aimC=()=>{[cam.a,cam.p]=aim();cam.r=1;cam.t=[0,0,0]};
// Elige un mueble; si está en otra pared, el marco cambia sin que la vista salte
function selU(k){mk=k;os=-1;return goW(curU().w)}
function goW(w){
  const d=w-mw;if(!d)return false;if(isLU()){const q=-d*Math.PI/2,c=Math.cos(q),s=Math.sin(q),[x,y,z]=cam.t;cam.a=Math.atan2(Math.sin(cam.a-q),Math.cos(cam.a-q));cam.t=[x*c-z*s,y,x*s+z*c]}mw=w;if(isLU()&&Math.abs(Math.cos(cam.a))<=.3)aimC();return true; // si se ve de canto, gira para poder moverlo
}
// Planta: rectángulos vistos desde arriba, con la pared del fondo arriba
function planO(){
  const b=backW(),n=isLU()?J.mon.walls.length:1,W=[...Array(n).keys()].map(w=>isLU()?w:mw),q=(w,x0,z0,x1,z1)=>{const P=[[x0,0,z0],[x1,0,z1]].map(p=>spin(p,isLU()?relW(w,b):null));return{x:Math.min(P[0][0],P[1][0]),z:Math.min(P[0][2],P[1][2]),w:Math.abs(P[1][0]-P[0][0]),d:Math.abs(P[1][2]-P[0][2])}};
  const walls=W.map(w=>({...q(w,0,-90,wid(w)||setExt(w).x1,0),k:w,len:Math.round(wid(w)||setExt(w).x1)})),units=W.flatMap(w=>{const U=onWall(w).sort((a,b)=>a.p.y-b.p.y);return U.map(u=>({u,hung:rowOf(u)==='h',
    // Sitio del nombre: si hay colgados sobre muebles de piso, el colgado lo lleva junto a la pared y el de piso junto a su frente. t = margen en mm
    at:t=>{const d=depU(u),both=U.some(v=>rowOf(v)!==rowOf(u)&&v.p.x<u.p.x+u.w-1&&v.p.x+v.w>u.p.x+1);return spin([u.p.x+u.w/2,0,!both?d/2:rowOf(u)==='h'?Math.min(t,d/2):Math.max(d-t,d/2)],isLU()?relW(w,b):null)},up:isLU()&&(w-b)%2!==0,...q(w,u.p.x,0,u.p.x+u.w,depU(u)),sk:u.r.sink&&(k=>{const x=u.p.x-u.E.x0+k.x-k.bw/2;return q(w,x,k.z,x+k.bw,k.z+k.bd)})(u.r.sink)}))}),fe=W.flatMap(w=>featU(w).map(u=>({o:u.ob,...(u.d>100?q(w,u.p.x,0,u.p.x+u.w,u.d):q(w,u.p.x,-90,u.p.x+u.w,['ven','pue'].includes(u.ob.t)?0:40))}))),fill=strips().map(s=>q(s.w,s.x,s.z,s.x+s.wd,s.z+s.d));
  const res=isLU()?room().c.slice(0,n-1).flatMap((c,i)=>c.t==='esq'?[q(i,wid(i)-c.e,0,wid(i),c.e)]:[]):[],A=[...walls,...units,...fe.filter(f=>f.o.d>100)];
  return{walls,units,fill,res,fe,tops:tops().map((t,i)=>({t,i})).filter(o=>W.includes(o.t.w)).map(({t,i})=>({t,i,...q(t.w,t.x,0,t.e,t.d)})),x0:Math.min(...A.map(a=>a.x)),x1:Math.max(...A.map(a=>a.x+a.w)),z0:Math.min(...A.map(a=>a.z)),z1:Math.max(1100,...A.map(a=>a.z+a.d))};
}
// Busca sitio para un nombre sin tapar otro: lo corre a lo largo de su pared
function spot(L,x,y,w,h,up){for(const i of[0,1,-1,2,-2,3,-3]){const p=up?[x,y+i*h]:[x+i*w,y];if(!L.some(s=>Math.abs(s[0]-p[0])<w&&Math.abs(s[1]-p[1])<h)){L.push(p);return p}}L.push([x,y]);return[x,y]}
let plv='a'; // qué se ve en la planta: a = todo, f = en el piso, h = colgados
function planSVG(pick=true){
  const P=planO(),X=P.x1-P.x0,Z=P.z1-P.z0,k=Math.min(330/X,230/Z),f=v=>v.toFixed(1),px=x=>(x-P.x0)*k+26,pz=z=>(z-P.z0)*k+26,rc=(r,a)=>`<rect x="${f(px(r.x))}" y="${f(pz(r.z))}" width="${f(r.w*k)}" height="${f(r.d*k)}" ${a}/>`;let o='';
  for(const r of P.res)o+=rc(r,'class="re"');const v=pick&&P.units.some(u=>u.hung)&&P.units.some(u=>!u.hung)?plv:'a',off=u=>v!=='a'&&(v==='h')!==u.hung,on=u=>pick&&pkey(u.u.p)===mk&&!(des()&&is3&&lug()),pk=u=>pick&&!off(u)?` data-a="mpick2" data-v="${pkey(u.u.p)}"`:'',ord=[...P.units.filter(u=>!u.hung),...P.units.filter(u=>u.hung)];
  for(const u of ord)o+=rc(u,`class="${u.hung?'hu':'fu'}${off(u)?' dim':''}"${pk(u)}`);for(const u of ord)if(u.sk&&!off(u))o+=rc(u.sk,'rx="3" fill="#b9c0ca" stroke="#141a33" pointer-events="none"');for(const u of ord)if(on(u)&&!off(u))o+=rc(u,'class="sl"');for(const r of P.fill)o+=rc(r,'class="fi"');if(v!=='h')for(const t of P.tops)o+=rc(t,'fill="none" stroke="#141a33" stroke-width="2" pointer-events="none"');
  const f0=f;for(const f of P.fe)if(f.o.d>100)o+=rc(f,'class="fe dp"');
  const seen=[];for(const f of P.fe)if(f.o.d>100){const x=px(f.x+f.w/2),y=pz(f.z+f.d/2);seen.push([x,y]);o+=`<text x="${f0(x)}" y="${f0(y+4)}">${{est:'Est.',ref:'Refri',col:''}[f.o.t]}</text>`}for(const u of ord){if(off(u))continue;const t=code(u.u.p),w=t.length*8+8,a=u.at(v==='a'?(u.up?w/2+4:12)/k:1e9),[x,y]=spot(seen,px(a[0]),pz(a[2]),w+2,18,u.up);o+=`<g class="pt ${u.hung?'h':'f'}${on(u)?' on':''}"${pk(u)}><rect x="${f(x-w/2)}" y="${f(y-8.5)}" width="${f(w)}" height="17" rx="4"/><text x="${f(x)}" y="${f(y+4)}">${t}</text></g>`}
  for(const w of P.walls){const v=w.d>w.w,cx=px(w.x+w.w/2),cy=pz(w.z+w.d/2),n=J.mon.walls[w.k];o+=rc(w,`class="wa${pick&&(w.k===mw)?' on':''}"${pick?` data-a="mwall" data-v="${w.k}"`:''}`);const t=`${n?.name||''}: ${w.len}`;o+=v?`<text class="wt" transform="translate(${f(cx+(w.x<=P.x0+1?-9:17))} ${f(cy)}) rotate(-90)">${esc(t)}</text>`:`<text class="wt" x="${f(cx)}" y="${f(cy-9)}">${esc(t)}</text>`}
  for(const q of P.fe)if(!(q.o.d>100))o+=rc(q,`class="fe ${q.o.t}"`);
  return`<svg class="plan" viewBox="0 0 ${f(X*k+52)} ${f(Z*k+34)}" role="img" aria-label="Planta del lugar">${o}</svg>`;
}
const shI=(f,sd)=>`<svg width="44" height="36" viewBox="0 0 44 36" fill="none" stroke="currentColor" stroke-width="7" aria-hidden="true"><path d="${{I:'M3 8h38',L:sd==='l'?'M41 8H7v26':'M3 8h34v26',U:'M7 34V8h30v26'}[f]}"/></svg>`;
const SDL=[['l','Esquina a la izquierda'],['r','Esquina a la derecha']];
// ---------- Ajustar los muebles al ancho de la pared ----------
let aj=null; // {row, m: s = sumar lo mismo, e = mismo ancho, no: números (M1…) que no cambian, au: repetir si cambia la pared}
const rowU=(w,row)=>{const o=u=>u.s.bs==='l'?0:u.s.bs==='r'?2:1;return onWall(w).filter(u=>rowOf(u)===row).sort((a,b)=>o(a)-o(b)||a.p.x-b.p.x)};
const ajHas=(w,row)=>J.mon.aj?.find(a=>a.w===w&&a.row===row);
function ajNew(row,m=aj?.m||'s'){
  const U=onWall();row??=U.some(u=>rowOf(u)==='f')?'f':'h';const k=ajHas(mw,row);aj={key:J.key,w:mw,row,m:k?.m||m,no:new Set(k?k.no:U.filter(u=>u.s.bs).map(u=>u.p.c)),au:!!k};
}
// Mueble s con otro ancho; las columnas de ancho fijo cambian en proporción
const wider=(s,W)=>{const r=structuredClone(s);for(const c of r.cols)if(c.w)c.w=Math.max(60,Math.round(c.w*W/s.W));r.W=W;return r};
// Ancho nuevo de cada mueble. Ventanas y aparatos parten la fila en tramos: cada tramo se llena por separado
function ajPlan({w,row,m,no}){
  const U=rowU(w,row);if(!U.length||!wid(w))return null;
  if(U.some((u,i)=>U.slice(i+1).some(v=>!yOv(u,v.p.y,v.p.y+v.h)&&u.p.x<v.p.x+v.w-1&&v.p.x<u.p.x+u.w-1)))return{stack:true};
  const G=rowSeg(w,row,Math.min(...U.map(u=>u.p.y)),Math.max(...U.map(u=>u.p.y+u.h))),T=[];
  for(const g of G){
    const V=U.filter(u=>segOf(G,u)===g);if(!V.length)continue;const x0=Math.ceil(g[0]),x1=Math.floor(g[1]),sum=V.reduce((t,u)=>t+u.w,0),C=V.filter(u=>!no.has(u.p.c)),av=x1-x0-V.filter(u=>no.has(u.p.c)).reduce((t,u)=>t+u.w,0);
    const wd=(u,k)=>{const e=u.w-u.s.W;return clamp((m==='e'?0:u.w)+k,[LIM['S.W'][0]+e,LIM['S.W'][1]+e])},tot=k=>C.reduce((t,u)=>t+wd(u,k),0);let a=-20000,b=20000;while(a<b){const k=Math.ceil((a+b)/2);tot(k)<=av?a=k:b=k-1}
    T.push({x0,x1,fr:x1-x0-sum,rest:C.length?av-tot(a):x1-x0-sum,L:V.map(u=>({u,W:no.has(u.p.c)?u.s.W:wd(u,a)-(u.w-u.s.W)}))});
  }
  return{T,parts:G.filter(g=>g[1]-g[0]>50).length};
}
function ajDo(o){
  const P=ajPlan(o);if(!P||P.stack)return'';const N=new Map(P.T.flatMap(t=>t.L.map(l=>[l.u.p,l.W]))),sel=curU(),cu=J.items[J.cur],D=[];
  for(const s of J.items){const M=new Map();for(const p of J.mon.pl.filter(p=>p.id===s.id).sort((a,b)=>a.n-b.n)){const W=N.get(p)??s.W;M.has(W)||M.set(W,[]);M.get(W).push(p)}if(M.size>1||M.size&&!M.has(s.W))D.push([s,M])}
  if(J.items.length+D.reduce((t,[,M])=>t+M.size-1,0)>40)return'El proyecto llegó a 40 muebles distintos. Elige que todos cambien igual.';
  for(const[s,M]of D){
    const keep=M.has(s.W)?s.W:[...M].sort((a,b)=>b[1].length-a[1].length)[0][0],n0=s.name.replace(/ \d+$/,'');
    for(const[W,L]of M){if(W===keep)continue;const c=wider(s,W);c.id=uid();c.q=L.length;for(let i=2;J.items.some(x=>x.name===c.name);i++)c.name=`${n0} ${i}`;L.forEach((p,i)=>{p.id=c.id;p.n=i+1});J.items.push(c)}
    const L=M.get(keep);L.forEach((p,i)=>p.n=i+1);s.q=L.length;if(keep!==s.W){const c=wider(s,keep);s.W=c.W;s.cols=c.cols}
  }
  J.mon.fix=true;if(sel)mk=pkey(sel);J.cur=Math.max(0,J.items.indexOf(cu));refresh();
  for(const t of P.T){let x=t.x0;for(const{u:{p}}of t.L){const u=unit(p);p.x=u.s.bs==='r'?Math.max(0,t.x1-u.w):x;x+=u.w}}
  refresh();return'';
}
const ajAuto=()=>{const L=(J.mon?.aj||[]).filter(a=>J.mon.walls[a.w]);for(const a of L)ajDo({...a,no:new Set(a.no)});return L.length>0};
function ajBody(){
  const P=ajPlan({...aj,w:mw}),nm=esc(wall().name);if(!wid())return'<p>Escribe el ancho de la pared para ajustar los muebles.</p>';if(!P)return`<p>No hay muebles en esta fila de ${nm}.</p>`;
  if(P.stack)return'<p>En esta fila hay muebles colgados uno encima de otro. Cambia su ancho en Medidas.</p>';
  const L=P.T.flatMap(t=>t.L),fr=P.T.reduce((t,s)=>t+s.fr,0),rest=P.T.reduce((t,s)=>t+s.rest,0),ch=L.filter(l=>l.W!==l.u.s.W),none=L.every(l=>aj.no.has(l.u.p.c));let bad=false;
  const sp=new Set(L.map(l=>l.u.s).filter(s=>new Set(J.mon.pl.filter(p=>p.id===s.id).map(p=>L.find(l=>l.u.p===p)?.W??s.W)).size>1)),li=L.map(({u,W})=>{
    const no=aj.no.has(u.p.c),r=W!==u.s.W&&calc(wider(u.s,W),G.hw,G.hinges),w=r&&(r.err[0]||r.warn.find(t=>!u.r.warn.includes(t)));if(r&&r.err.length)bad=true;
    return`<label class="f"><span>${code(u.p)}, ${esc(u.s.name)}<small>${W===u.s.W?`Se queda en ${W} mm`:`${u.s.W} → <b>${W} mm</b>`}</small>${w?`<small${r.err.length?' class="e"':''}>${esc(w)}</small>`:''}</span><input type="checkbox" data-aj="${u.p.c}"${no?'':' checked'} aria-label="${code(u.p)} cambia de ancho"></label>`}).join('');
  return`<div class="free${fr<0?' bad':''}"><p>${fr>0?`Sobran <b>${fr} mm</b> en ${nm}.`:fr<0?`Faltan <b>${-fr} mm</b> en ${nm}: los muebles no caben.`:`En ${nm} los muebles ya llenan el ancho.`}</p>${P.T.length>1||P.parts>1?'<p class="mut">Lo que hay en la pared la divide en tramos. Cada tramo se llena por separado.</p>':''}</div>
  <h3>Cómo repartir</h3>${seg('ajm',[['s','Sumar igual'],['e','Mismo ancho']],aj.m)}<p class="mut">${aj.m==='s'?'Cada mueble elegido crece o se reduce los mismos milímetros.':'Los muebles elegidos quedan todos del mismo ancho.'}</p>
  <h3>Cuáles cambian</h3><div class="row">${btn('ajall','Todos','1')}${btn('ajall','Ninguno','0')}</div>${li}
  ${none?'<p class="mut">Elige al menos un mueble.</p>':rest<0?`<p class="e">Aun así faltan ${-rest} mm. Elige más muebles o quita uno.</p>`:rest>=1?`<p class="mut">${rest===1?'Quedará 1 mm libre':`Quedarán ${rest} mm libres`}.</p>`:''}${sp.size&&!none?'<p class="mut">Los muebles iguales que terminen con otro ancho se separan, con sus propios cortes.</p>':''}
  <label class="f"><span>Repetir si cambio la pared<small>Al cambiar su medida, estos muebles se ajustan solos</small></span><input type="checkbox" data-ajau${aj.au?' checked':''}></label>
  <div class="row">${btn('ajA','Ajustar los muebles','',`class="big"${off(none||bad||rest<0||!ch.length&&aj.au===!!ajHas(mw,aj.row)&&P.T.every(t=>ajPut(t)))}`)}${btn('ajX','Volver')}</div>`;
}
const ajPut=t=>{let x=t.x0;return t.L.every(({u})=>{const k=u.s.bs==='r'||Math.abs(u.p.x-x)<1;x+=u.w;return k})}; // ya están juntos y en su sitio
function pAdj(){
  if(aj.w!==mw)ajNew(aj.row);const W=J.mon.walls,n=W.length,rows=['f','h'].filter(r=>onWall().some(u=>rowOf(u)===r));if(rows.length&&!rows.includes(aj.row))ajNew(rows[0]);
  return`<h2>Ajustar a la pared</h2>${say()}${n>1?`<div class="chips">${W.map((w,i)=>btn('mwall',esc(w.name),i,`aria-pressed="${i===mw}"`)).join('')}</div>`:''}${rows.length>1?seg('ajr',[['f','En el piso'],['h','Colgados']],aj.row):''}
  ${room()?`<div id="rplan">${planSVG()}</div>`:''}${num(`V.${mw}.w`,`${esc(wall().name)} (mm)`)}<div id="ajb">${ajBody()}</div>`;
}
// Con muebles arriba y abajo: leyenda y botones para ver las dos filas o una sola
function pRow(){
  const n=isLU()?J.mon.walls.length:1,U=[...Array(n).keys()].flatMap(w=>onWall(isLU()?w:mw)),h=U.filter(u=>rowOf(u)==='h').length;if(!h||h===U.length)return'';
  return`<h3>Vista desde arriba</h3>${seg('plv',[['a','Todo'],['f','En el piso'],['h','Colgados']],plv)}<p class="pleg"><span><i class="f"></i>En el piso</span><span><i class="h"></i>Colgado</span></p>`;
}
function pRoom(){
  const r=room(),W=J.mon.walls;if(!r)return`<h2>¿Dónde va?</h2><p>Con la forma y las medidas del lugar, la app te dice qué ancho puede tener cada mueble y revisa las esquinas.</p><div class="shp">${Object.entries(RF).map(([k,[n]])=>btn('rf',shI(k)+n,k)).join('')}</div>${say()}`;
  const nm=i=>esc(W[i].name),n=isLU()?W.length:1,has=(i,row)=>{const c=r.c[i],w=c.o==='a'?i:i+1;return onWall(w).some(u=>rowOf(u)===row&&u.s.bs===(c.o==='a'?'r':'l'))};
  return`<div id="rwarn">${warnL(roomWarns())}</div>${say()}
  <h2>Medidas del lugar</h2>${seg('rf',Object.entries(RF).map(([k,[t]])=>[k,t]),r.f)}${r.f==='L'?seg('rs',SDL,r.s||'r'):''}${pRow()}<div id="rplan">${planSVG()}</div>${onWall().length?`<div class="row">${btn('ajO','Ajustar muebles a la pared','','class="big"')}</div>`:''}
  ${W.slice(0,isLU()?n:W.length).map((w,i)=>num(`V.${i}.w`,`${nm(i)} (mm)`,r.f==='U'&&i===1?'Al fondo, de pared a pared':posW(i))).join('')}
  ${r.f==='U'?num('Q.fr','Ancho en la boca de la U (mm)','Vacío = igual que al fondo. Se usa el menor'):''}${num('Q.h','Alto del techo (mm)','Vacío = no comprobar')}
  <p class="mut">Mide cada pared a dos alturas y usa la menor.</p>
  ${n>1?`<div class="chips wch">${W.map((w,i)=>btn('mwall',nm(i),i,`aria-pressed="${i===mw}"`)).join('')}</div>`:''}${pFeat()}
  ${pTop()}
  <h2>Qué ancho cabe</h2>${n>1?`<div class="chips">${W.map((w,i)=>btn('mwall',nm(i),i,`aria-pressed="${i===mw}"`)).join('')}</div>`:''}
  ${seg('rrow',[['f','En el piso'],['h','Colgados']],rrow)}<div id="rfree">${freeH()}</div>
  ${n>1?'<h2>Esquinas</h2>'+r.c.slice(0,n-1).map((c,i)=>sec('esq'+i,`${nm(i)} con ${nm(i+1)}`,`${seg('ct',Object.entries(CT).map(([k,t])=>[i+'|'+k,t]),i+'|'+c.t)}
  <p class="mut">${{ciego:'Un mueble entra hasta el fondo de la esquina y solo abre por el lado libre. Es lo más habitual.',cer:'Ningún mueble entra en la esquina. Se pierde ese espacio, pero todo abre bien.',esq:'Deja libre un cuadrado para un mueble esquinero. La app todavía no diseña el esquinero en sí.'}[c.t]}</p>
  ${c.t==='ciego'?`<div class="f w"><span>Quién ocupa la esquina</span>${seg('co',[[i+'|a',nm(i)],[i+'|b',nm(i+1)]],i+'|'+c.o)}</div>`:''}${c.t==='esq'?num(`Q.c.${i}.e`,'Espacio por lado (mm)','En los colgados se reservan 250 mm menos'):num(`Q.c.${i}.f`,'Relleno (mm)','Para que puertas y agarraderas no choquen. Se suma a los cortes')}
  ${c.t==='ciego'?`<div class="row">${has(i,'f')?'':btn('addB','+ Mueble ciego de piso',i+'|f')}${has(i,'h')?'':btn('addB','+ Alacena ciega',i+'|h')}</div>`:''}`,1)).join(''):''}
  ${sec('hol','Holguras y fondos',`${num('Q.hg','Holgura contra la pared (mm)','Las paredes no son rectas. Se tapa con un tapajuntas')}${n>1?num('Q.dl','Fondo de los muebles de piso (mm)','Con puertas. Se usa mientras no haya un mueble junto a la esquina')+num('Q.dh','Fondo de los colgados (mm)'):''}${r.f==='U'?num('Q.pas','Paso mínimo en el centro (mm)'):''}<div class="row">${btn('delR','Quitar el lugar')}</div>`)}
  ${nxt('Siguiente: los muebles','ds','m')}`;
}
// ---------- Llenar el lugar ----------
const looks=s=>{for(const k of['cb','cf'])if(!G.mats.some(m=>m.id===s[k]))s[k]=S?.[k]&&G.mats.some(m=>m.id===S[k])?S[k]:G.mats[0].id;return s};
const blindOf=(n,sd,bw,W)=>looks({...newS(n),name:{'Bajo de cocina':'Bajo ciego','Alacena':'Alacena ciega'}[n]||n+' ciego',W:Math.round(W),bs:sd,bw:Math.round(bw),cols:[{w:0,zones:n==='Ropero'?[Z('open',{h:300}),Z('door',{d:1,rod:true})]:[Z('door',{d:1,s:1})]}]});
function pushI(s,ws){ // añade un mueble con sus lugares: ws = [[pared, x, y]]
  s.id=uid();s.q=ws.length;const n=s.name;for(let i=2;J.items.some(x=>x.name===s.name);i++)s.name=`${n} ${i}`;fixB(s);J.items.push(s);ws.forEach(([w,x,y],i)=>J.mon.pl.push({id:s.id,n:i+1,c:Math.max(0,...J.mon.pl.map(p=>p.c))+1,w,x:Math.round(x),y,ok:false}));
}
// Propone todos los muebles: ciegos en las esquinas y el resto repartido en partes iguales
function fillRoom(kind){
  const r=room(),n=J.mon.walls.length,rows=kind==='co'?[['Bajo de cocina','f'],['Alacena','h']]:[['Ropero','f']],dp={},P={};
  for(const[p,k]of rows){const s=P[k]=looks(newS(p));if(p==='Ropero'&&r.h){s.H=clamp(r.h-100,[1200,2400]);setTot(s)}dp[k]=frontD(s)}r.dl=dp.f;if(dp.h)r.dh=dp.h;const bl=k=>dp[k]+50+450,B=bl('f');
  if(isLU())for(let i=0;i<n-1;i++){const c=r.c[i],a=wid(i),b=wid(i+1),mid=n===3&&wid(1)>=2*B+20;c.f=50;c.t='ciego';c.o=n===3?(mid?(i?'a':'b'):(i?'b':'a')):a>=b?'a':'b';if((c.o==='a'?a:b)<B+20)c.t='cer'}
  const got=new Map(),put=(key,mk,w,x,y)=>{if(!got.has(key))got.set(key,{mk,ws:[]});got.get(key).ws.push([w,x,y])};
  for(const[p,k]of rows){const y=k==='h'?hangY(hTot(P.h)):0,a=y,b=y+hTot(P[k]),ide=kind==='co'?750:1500,mx=kind==='co'?900:1800,bw=bl(k);
    for(let w=0;w<n;w++){
      const x0=resv(w,'l',a,b),x1=wid(w)-resv(w,'r',a,b);let E=['l','r'].filter(d=>{const c=cor(w,d);return c&&c.c.t==='ciego'&&c.own});
      const cut=()=>{let L=x0,X=x1;for(const d of['l','r']){const c=cor(w,d);if(c&&c.c.t==='ciego'&&c.own&&!E.includes(d)){const e=cdep(c.w,c.sd,a,b)+c.c.f;d==='l'?L=Math.max(L,e):X=Math.min(X,wid(w)-e)}}return freeSeg(L,X,blk(w,a,b))};
      // el ciego solo va si la esquina está despejada y cabe
      for(const d of[...E]){const G=cut(),g=d==='l'?G[0]:G[G.length-1],ok=g&&(d==='l'?g[0]<=x0+1:g[1]>=x1-1),m=E.filter(e=>{const h=e==='l'?G[0]:G[G.length-1];return h===g}).length;if(!ok||g[1]-g[0]<(bw-200)*m)E=E.filter(e=>e!==d)}
      const G=cut();G.forEach((g,gi)=>{let[x,X]=g;const e=E.filter(d=>d==='l'?gi===0:gi===G.length-1),rest=X-x-e.length*bw;let ex=0;if(e.length&&rest<300)ex=Math.max(-200,Math.floor(rest/e.length));
        for(const d of e){const q=bw+ex;put(`${p}|${d}|${q}`,()=>({...blindOf(p,d,bw-450,q),H:P[k].H}),w,d==='l'?x:X-q,y);d==='l'?x+=q:X-=q}
        const f=X-x;if(f<300)return;let m=Math.max(1,Math.round(f/ide));while(f/m>mx)m++;const q=Math.floor(f/m);for(let i=0;i<m;i++)put(`${p}||${q}`,()=>({...structuredClone(P[k]),W:q,...(p==='Ropero'&&q<1000?{cols:[{w:0,zones:[Z('open',{h:300}),Z('door',{d:q<500?1:2,rod:true,i:q<600?0:2})]}]}:p!=='Ropero'&&q<500?{cols:[{w:0,zones:P[k].cols[0].zones.map(z=>({...z,d:1}))}]}:{})}),w,x+i*q,y)});
    }
  }
  J.items=[];J.mon.pl=[];for(const{mk:f,ws}of got.values())pushI(f(),ws);
}
// ---------- Asistente: del lugar a los muebles ----------
let wz=null;
// En el asistente basta con el tipo, la pared, la posición y el ancho; lo demás sale de las medidas normales
const wzO=i=>{const L=(wz.o||[]).filter(o=>o.p===i&&o.p<RF[wz.f][1]).map(({p,...o})=>({...o,w:clamp(o.w||FT[o.t].w,LIM['O.w']),x:clamp(o.x,[0,Math.max(0,(wz.w[i]||1000)-(o.w||0))])}));return L.length?L:undefined};
const wzF=()=>`<div class="ftg">${Object.entries(FT).map(([k,v])=>hb('wzadd',ftI(k)+v.n,k)).join('')}</div>${(wz.o||[]).map((o,i)=>o.p>=wzN()?'':`<div class="wzo"><b>${FT[o.t].n}</b><button data-h="wzdel" data-v="${i}" aria-label="Quitar ${FT[o.t].n}">Quitar</button>${wzN()>1?`<div class="seg">${Array.from({length:wzN()},(_,p)=>hb('wzp',`Pared ${'ABC'[p]}`,i+'|'+p,`aria-pressed="${p===o.p}"`)).join('')}</div>`:''}<div class="wzn">${[['x','Desde la izquierda'],['w','Ancho'],...(FT[o.t].b?[]:[['y','Desde el piso']])].map(([k,l])=>`<label><small>${l}</small><input type="text" inputmode="numeric" autocomplete="off" data-wzo="${i}|${k}" value="${o[k]}"></label>`).join('')}</div></div>`).join('')}`;const withJ=(f)=>{const j=J,r=RS,m=mw;J={items:[],mon:{walls:wz.w.slice(0,RF[wz.f][1]).map((v,i)=>({name:'Pared '+'ABC'[i],w:v||1000,o:wzO(i)})),pl:[],room:{...newRoom(wz.f),h:wz.h,fr:wz.fr,...(wz.f==='L'&&wz.s==='l'?{s:'l'}:{})}}};mw=0;try{return f()}finally{J=j;RS=r;mw=m}};
const wzN=()=>RF[wz.f][1],wzOk=()=>wz.w.slice(0,wzN()).every(v=>v>=600&&v<=20000)&&(!wz.h||wz.h>=1500&&wz.h<=4000)&&(wz.f!=='U'||!wz.fr||wz.fr>=600);
function wiz(){
  const n=wzN(),fld=(k,l,s,v)=>`<label class="f">${lbl(l,s)}<input type="text" inputmode="numeric" autocomplete="off" data-wz="${k}" value="${v||''}"></label>`;
  return`<header class="wzh"><div class="in"><button data-h="wzno">← Volver</button><h1>El lugar</h1></div></header><main class="in"><section class="wz"><div><h2>Forma</h2><div class="shp">${Object.entries(RF).map(([k,[t]])=>hb('room',shI(k,wz.s)+t,k,`aria-pressed="${k===wz.f}"`)).join('')}</div>${wz.f==='L'?`<div class="seg">${SDL.map(([k,t])=>hb('wzs',t,k,`aria-pressed="${k===(wz.s||'r')}"`)).join('')}</div>`:''}<div id="wzp">${withJ(()=>planSVG(false))}</div></div>
  <div><h2>Medidas</h2>${Array.from({length:n},(_,i)=>fld(i,`Pared ${'ABC'[i]} (mm)`,n>1?['A la izquierda','Al fondo','A la derecha'][n===2&&wz.s!=='l'?i+1:i]:'De lado a lado',wz.w[i])).join('')}${wz.f==='U'?fld('fr','Ancho en la boca de la U (mm)','Si es distinto que al fondo. Se usa el menor',wz.fr):''}${fld('h','Alto del techo (mm)','Vacío = no comprobar',wz.h)}<p class="mut">Mide cada pared a dos alturas y usa la menor. Puedes corregirlas después.</p></div></section>
  <section><h2>¿Qué hay en las paredes?</h2><p class="mut">Opcional. Toca lo que haya y corrige su posición, en mm. También puedes añadirlo después, sobre el dibujo.</p><div id="wzf">${wzF()}</div></section>
  <section><h2>¿Qué va ahí?</h2><p id="wzm" class="mut" role="status">${wzT()}</p><div class="big2">${hb('mkr','<b>Cocina completa</b><span>Muebles bajos y alacenas repartidos en todo el lugar</span>','co')}${hb('mkr','<b>Clóset de pared a pared</b><span>Roperos al ancho de cada pared</span>','cl')}</div><p>O empieza por uno y sigue tú:</p><div class="tpl">${['Desde cero',...Object.keys(PRESETS)].map(k=>`<button data-h="mkr" data-v="${k}"><span class="th">${thumb([blank(k)])}</span>${k}</button>`).join('')}</div></section></main>`;
}
const wzT=()=>wzOk()?'Todo queda ajustado a tus medidas y lo puedes cambiar después.':'Revisa las medidas: cada pared va de 600 a 20000 mm, y el techo de 1500 a 4000.';
// ---------- Conjunto: uniones y secuencia de instalación ----------
// J.mon.seq = {m, o}: orden en que entran los muebles; J.mon.nj = pares que no se unen; sst = paso abierto (-1 = conjunto completo)
let sst=-1,SC=null,m3=null,setV=null; // m3: mueble que se arrastra en el 3D; setV: encuadre suave al reproducir
const EMODES={rec:['Recomendada','Primero los colgados, que se fijan mejor sin nada delante. Después los del piso, de izquierda a derecha.'],base:['Primero los del piso','Los bajos quedan nivelados y sirven de apoyo para los colgados.'],lr:['De izquierda a derecha','Uno tras otro desde la izquierda.'],rl:['De derecha a izquierda','Uno tras otro desde la derecha.'],own:['Propia','El jefe de instalación decide qué mueble entra primero.']};
const eMode=()=>J.mon.seq?.m||'rec',SCREW=[16,20,25,30,35,40,45,50,60,70,80];
const under=(u,U)=>U.filter(o=>o!==u&&Math.abs(o.p.y+o.h-u.p.y)<2&&o.p.x<u.p.x+u.w-1&&u.p.x<o.p.x+o.w-1);
// Uniones entre vecinos que se tocan: de costado, o uno encima de otro. pts = [x,y,z] de cada tornillo
function joints(w){
  const U=onWall(w).sort((a,b)=>a.p.x-b.p.x||a.p.y-b.p.y),L=[],len=t=>SCREW.filter(v=>v<=t-4).pop()||16,row=(a,b,n)=>Array.from({length:n},(_,i)=>a+i*(b-a)/(n-1));
  for(const a of U)for(const b of U){
    if(a===b)continue;const k=[pkey(a.p),pkey(b.p)].sort().join('/'),off=!!J.mon.nj?.includes(k),dm=Math.min(a.s.D,b.s.D),zs=dm>200?[60,dm-60]:[dm/2];
    if(Math.abs(a.p.x+a.w-b.p.x)<=2){ // costado con costado
      const lo=u=>u.p.y+u.r.lg+(u.s.pat?0:u.s.z)+u.s.t,hi=u=>u.p.y+u.r.lg+u.s.H-u.s.t,y0=Math.max(lo(a),lo(b)),y1=Math.min(hi(a),hi(b));if(y1-y0<120)continue; // entre el piso y el techo, donde entra el taladro
      const T=a.s.t*(a.s.lr?2:1)+b.s.t*(b.s.ll?2:1),X=b.p.x,n=Math.ceil((y1-y0)/700)+1,bad=[];
      // Se apartan de las repisas fijas y de las bisagras de los dos lados
      for(const[u,right]of[[a,1],[b,0]]){const dy=u.p.y+u.r.lg,ex=right?u.s.W-u.s.t:u.s.t;for(const q of u.r.boxes){const near=right?Math.abs(q.x+q.w-ex)<25:Math.abs(q.x-ex)<25;if(near&&(q.sp?.[0]==='S'||'PT'.includes(q.sp||'-')))bad.push([q.y+dy-15,q.y+q.h+dy+15]);if(near&&q.hinge)bad.push([q.y+dy-25,q.y+q.h+dy+25])}}
      const free=y=>!bad.some(([p,q])=>y>p&&y<q),mg=Math.min(60,(y1-y0)/4),ys=row(y0+mg,y1-mg,y1-y0<400?2:n).map(y=>{for(let d=0;d<=120;d+=10)for(const v of[y+d,y-d])if(v>y0+25&&v<y1-25&&free(v))return Math.round(v);return Math.round(y)});
      L.push({k,a,b,off,side:true,len:len(T),T,ys:[...new Set(ys)],zs,pts:[...new Set(ys)].flatMap(y=>zs.map(z=>[X,y,z]))});
    }else if(Math.abs(a.p.y+a.h-b.p.y)<2&&!b.s.z&&!b.s.pat){ // b apoyado sobre a
      const x0=Math.max(a.p.x,b.p.x),x1=Math.min(a.p.x+a.w,b.p.x+b.w);if(x1-x0<150)continue;const T=a.s.t*(a.s.lt?2:1)+b.s.t,xs=row(x0+70,x1-70,x1-x0>900?3:2).map(Math.round);
      L.push({k,a,b,off,side:false,len:len(T),T,xs,zs,pts:xs.flatMap(x=>zs.map(z=>[x,b.p.y,z]))});
    }
  }
  return L;
}
const joinT=j=>j.side?`Unir ${code(j.a.p)} con ${code(j.b.p)}`:`Fijar ${code(j.b.p)} sobre ${code(j.a.p)}`;
const joinTx=j=>j.side?[`Aprieta los dos costados con sargentos, con los frentes ${Math.abs(j.a.d-j.b.d)<2?'al ras':'como se ven en el dibujo'} y los pisos a nivel.`,
  `Pon ${j.pts.length} tornillos de ${j.len} mm: a ${j.ys.join(', ')} mm del piso${j.zs.length>1?`, uno a ${j.zs[0]} y otro a ${j.zs[1]} mm de la pared`:''}.`,`Los dos costados juntos miden ${j.T} mm: un tornillo más largo podría salir por el otro lado.`,'Perfora antes, desde el interior, y comprueba que ninguno caiga sobre un riel o una bisagra.']
  :[`Alinea ${code(j.b.p)} sobre ${code(j.a.p)}, por el frente y por los lados.`,`Pon ${j.pts.length} tornillos de ${j.len} mm desde el piso de ${code(j.b.p)} hacia abajo: a ${j.xs.join(', ')} mm de la izquierda${j.zs.length>1?`, uno a ${j.zs[0]} y otro a ${j.zs[1]} mm de la pared`:''}.`,'Perfora antes para no abrir la melamina.'];
// Tornillos de unión de todo el proyecto: {largo: cantidad}
function joinN(){const n={};J.mon?.walls.forEach((_,w)=>{for(const j of joints(w))if(!j.off)n[j.len]=(n[j.len]||0)+j.pts.length});return n}
function setOrder(){
  const m=eMode(),A=J.mon.walls.flatMap((_,w)=>{const U=onWall(w);return U.map(u=>({u,w,sup:under(u,U).map(o=>pkey(o.p)),hang:u.p.y>=1&&!under(u,U).length}))}),o=J.mon.seq?.o||[],ix=e=>{const i=o.indexOf(pkey(e.u.p));return i<0?999:i},base=(a,b)=>a.w-b.w||b.hang-a.hang||a.u.p.x-b.u.p.x||a.u.p.y-b.u.p.y;
  A.sort({rec:base,base:(a,b)=>a.w-b.w||a.hang-b.hang||a.u.p.x-b.u.p.x||a.u.p.y-b.u.p.y,lr:(a,b)=>a.w-b.w||a.u.p.x-b.u.p.x||a.u.p.y-b.u.p.y,rl:(a,b)=>a.w-b.w||b.u.p.x+b.u.w-a.u.p.x-a.u.w||a.u.p.y-b.u.p.y,own:(a,b)=>ix(a)-ix(b)||base(a,b)}[m]);
  // Lo que se apoya en otro mueble espera a que ese esté puesto
  const out=[],on=new Set();while(A.length){let i=A.findIndex(e=>e.sup.every(k=>on.has(k)));if(i<0)i=0;const[e]=A.splice(i,1);out.push(e);on.add(pkey(e.u.p))}return out;
}
function setSteps(){
  if(SC)return SC;const L=[],on=new Set(),O=setOrder(),many=J.mon.walls.length>1,JW=J.mon.walls.map((_,w)=>joints(w)),left=J.mon.walls.map((_,w)=>O.filter(e=>e.w===w).length),seen=new Set();
  for(const{u,w,sup,hang}of O){
    const W=J.mon.walls[w],k=pkey(u.p),c=code(u.p),y=Math.round(u.p.y),kg=weight(u);
    if(!seen.has(w)){seen.add(w);const H=[...new Set(O.filter(e=>e.w===w&&e.hang).map(e=>Math.round(e.u.p.y)))].sort((a,b)=>a-b);
      L.push({t:`Preparar ${many?W.name:'la pared'}`,w,un:[],tx:['Despeja la pared y busca tubos, cables y los puntos firmes donde vas a fijar.','Con un nivel largo o láser, encuentra la parte más alta del piso. Todos los muebles se nivelan a partir de ese punto.',H.length&&`Marca una línea a nivel a ${H.join(', ')} mm del piso: ahí va la parte de abajo de los colgados.`,W.w&&`Comprueba que la pared mida ${wid(w)} mm.`].filter(Boolean)})}
    const J1=JW[w].filter(j=>!j.off&&(j.a.p===u.p?on.has(pkey(j.b.p)):j.b.p===u.p&&on.has(pkey(j.a.p)))),first=![...on].some(q=>onWall(w).some(o=>pkey(o.p)===q));
    L.push({t:`Colocar ${c}, ${u.s.name}`,w,un:[k],tx:[`Su lado izquierdo va a ${Math.round(u.p.x)} mm de la izquierda${y>=1?` y su parte de abajo a ${y} mm del piso`:''}.`,...cutsOf(u).filter(c=>c.r).map(c=>`Antes de colocarlo, recorta el fondo: ${cutT(c)}.`),
      sup.length?`Apóyalo sobre ${O.filter(e=>sup.includes(pkey(e.u.p))).map(e=>code(e.u.p)).join(' y ')}.`:hang?'Sujétalo sobre un listón o un soporte a la altura marcada mientras lo fijas a la pared.':`Nivélalo de lado a lado y de frente a fondo con ${u.s.pat?'las patas':'cuñas'}.`,
      hang&&'Usa anclajes para tu tipo de muro y para el peso del mueble cargado, no solo vacío.',first&&'Es el primero de esta pared: los demás se alinean con él, así que tómate tu tiempo para nivelarlo.',
      !hang&&J1.length?'No lo fijes a la pared todavía: primero únelo con su vecino.':'',`Pesa unos ${kg} kg vacío${kg>=70?': ármalo en su sitio o muévelo en partes':kg>=25?': muévelo entre dos personas':''}.`].filter(Boolean)});on.add(k);
    for(const j of J1)L.push({t:joinT(j),w,un:[],j,tx:joinTx(j)});
    if(!--left[w])L.push({t:`Fijar y revisar${many?` ${W.name}`:''}`,w,un:[],end:true,tx:[...strips().filter(f=>f.w===w).map(f=>`Cierra la esquina junto a ${code(f.u.p)} con el relleno de ${f.wd} × ${Math.round(f.h)} mm, al ras de las puertas.`),'Comprueba el nivel de todo el conjunto y corrige con cuñas o patas.','Fija a la pared los muebles del piso, sobre todo los altos, para que no se vuelquen.','Ajusta las puertas hasta que las luces queden parejas entre un mueble y otro.','Abre y cierra todo: nada debe rozar.']});
  }
  {const T=tops(),C=J.mon.ct,W=[...new Set(T.map(t=>t.w))].sort((a,b)=>a-b);for(const w of isLU()&&W.length?[W[W.length-1]]:W){const Tw=isLU()?T:T.filter(t=>t.w===w);
    L.push({t:`Colocar la cubierta${!isLU()&&W.length>1?` de ${J.mon.walls[w].name}`:''}`,w,un:[],top:true,tx:['Antes de pedirla o cortarla, mide otra vez con los muebles ya fijos y nivelados. Las paredes casi nunca están a escuadra.',...Tw.map(t=>`Pieza ${topC(T.indexOf(t))}: ${t.l} × ${t.d} × ${C.th} mm, sobre ${joinY(t.U.map(u=>code(u.p)))}${t.ho.length?`, con hueco para la tarja de ${joinY(t.ho.map(h=>code(h.u.p)))}`:''}.`),Tw.some(t=>t.j)&&'Presenta las dos piezas de la esquina sin pegar y revisa que la unión cierre parejo.',Tw.some(t=>t.cor)&&'En la esquina cerrada, fija antes un listón a la pared para apoyarla.',Tw.some(t=>t.gap)&&'Pon un refuerzo donde pasa sobre un hueco sin mueble.','Pégala a los muebles con puntos de silicón. La piedra pesa mucho: muévela entre varias personas y de canto.',C.bs&&`Coloca el zoclo de ${C.bs} mm.`,'Sella con silicón la unión con la pared.'].filter(Boolean)})}}
  return SC=L;
}
const PS=()=>isSet()?setSteps():stepsOf(J.cur),stepNow=()=>isSet()?sst:stp;
// Encuadre del paso: en una unión, se acerca a los dos muebles
function setGoal(){
  const E=grow(setExt()),st=sst>=0?setSteps()[sst]:null;if(st?.j){const{a,b}=st.j,x0=Math.min(a.p.x,b.p.x),x1=Math.max(a.p.x+a.w,b.p.x+b.w),y0=Math.min(a.p.y,b.p.y),y1=Math.max(a.p.y+a.h,b.p.y+b.h),d=Math.max(a.d,b.d);return[(x0+x1)/2,(y0+y1)/2,d/2,Math.hypot(x1-x0,y1-y0,d)/2]}
  if(room()&&sst<0){const q=(q=>{const g=grow({x0:q.x0,x1:q.x1,y1:q.y1,d:q.z1});return{...q,x0:g.x0,x1:g.x1,y1:g.y1,z1:g.d}})(rm3()),a=q.x1-q.x0,b=q.z1-q.z0;return[(q.x0+q.x1)/2,q.y1/2*(isLU()?.8:1),(q.z0+q.z1)/2,Math.hypot(a,q.y1,b)/2*(isLU()?.93:1)*(des()&&dz.cot?1.08:1)]}
  return[(E.x0+E.x1)/2,E.y1/2,E.d/2,Math.hypot(E.x1-E.x0,E.y1,E.d)/2*(des()&&dz.cot?1.08:1)];
}
const setSeen=()=>{if(sst<0)return null;const A=setSteps();return new Set(A.slice(0,sst+1).flatMap(s=>s.un))};
// Marco del mueble elegido, distancias mientras se arrastra y tornillos de la unión, sobre el 3D
function set3(W,H){
  if(document.body.classList.contains('show'))return'';const v=view3(),px=P=>{const q=T.project(P,...v);return q[0]===9?null:[(q[0]+1)/2*W,(1-q[1])/2*H]},st=sst>=0?setSteps()[sst]:null;let o='';
  const lab=(x,y,t)=>{const w=t.length*8.2+12;return`<g class="hot"><rect x="${(x-w/2).toFixed(1)}" y="${(y-11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="4"/><text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}">${t}</text></g>`};
  if(st?.j){for(const P of st.j.pts){const a=px(P);if(a)o+=`<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="6"/>`}return o}
  if(lug()&&feats()[os]){ // lo elegido en la pared
    const f=feats()[os],z=(f.d||20)+6,C=[[f.x,f.y,z],[f.x+f.w,f.y,z],[f.x+f.w,f.y+f.h,z],[f.x,f.y+f.h,z]].map(px);if(C.some(c=>!c))return o;o+=`<path class="sel" d="M${C.map(c=>c.map(n=>n.toFixed(1)).join(' ')).join('L')}Z"/>`;
    const ln=(A,B,t)=>{const a=px(A),b=px(B);if(a&&b)o+=`<path class="gap" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}"/>`+lab((a[0]+b[0])/2,(a[1]+b[1])/2,t)},m=f.y+f.h/2,d=Math.round(f.r?wid()-f.x-f.w:f.x);if(d>0)ln([f.r?f.x+f.w:0,m,z],[f.r?wid():f.x,m,z],String(d));if(f.y>0)ln([f.x+f.w/2,0,z],[f.x+f.w/2,f.y,z],String(Math.round(f.y)));return o}
  if(!inst()&&!des()&&!m3?.on)return o; // al cliente se le muestra limpio
  if(des()&&lug()&&!m3?.on)return o; // nada elegido
  const p=curU(),seen=setSeen();if(!p||p.w!==mw||seen&&!seen.has(mk)||st&&!st.un.length)return o;const u=unit(p),x0=p.x,x1=p.x+u.w,y0=p.y,y1=p.y+u.h,z=Math.cos(cam.a)>=0?u.d:0,C=[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]].map(px);if(C.some(c=>!c))return o;
  o+=`<path class="sel" d="M${C.map(c=>c.map(n=>n.toFixed(1)).join(' ')).join('L')}Z"/>`;
  if(inRoom()&&marks())o+=mark3(px,p.x-u.E.x0,p.y+u.r.lg);
  if(m3?.on){ // huecos con lo que tiene a los lados y altura
    const O=onWall().filter(v=>v.p!==p&&v.p.y<y1-1&&y0<v.p.y+v.h-1),W0=wid(),l=Math.max(0,...O.filter(v=>v.p.x+v.w<=x0+1).map(v=>v.p.x+v.w)),r=Math.min(...O.filter(v=>v.p.x>=x1-1).map(v=>v.p.x),W0>=x1?W0:1/0),ym=(y0+y1)/2;
    const seg=(A,B,t)=>{const a=px(A),b=px(B);return a&&b?`<path class="gap" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}"/>`+lab((a[0]+b[0])/2,(a[1]+b[1])/2,t):''};
    if(x0-l>.5)o+=seg([l,ym,z],[x0,ym,z],String(Math.round(x0-l)));if(r<1/0&&r-x1>.5)o+=seg([x1,ym,z],[r,ym,z],String(Math.round(r-x1)));if(y0>=1)o+=seg([(x0+x1)/2,0,z],[(x0+x1)/2,y0,z],String(Math.round(y0)));
    if(x0-l<=.5&&!(y0>=1)&&!(r<1/0&&r-x1>.5)&&O.length){const c=C[0];o+=lab(c[0],(C[0][1]+C[3][1])/2,'Pegado')}
  }
  return o;
}
// Mueve el mueble elegido con imán: bordes de los vecinos, pared, piso, sus alturas y la de partida
function moveU(x,y,y0,E){
  const u=unit(curU()),O=onWall().filter(v=>pkey(v.p)!==mk),W=wid(),RL=room()?[resv(mw,'l',u.p.y,u.p.y+u.h),W-resv(mw,'r',u.p.y,u.p.y+u.h)-u.w].filter(v=>v>=0):[],near=(v,L)=>{let b=null;for(const c of L)if(Math.abs(c-v)<=E&&(b===null||Math.abs(c-v)<Math.abs(b-v)))b=c;return b??Math.round(v/5)*5};
  J.mon.fix=true;SC=null;u.p.x=clamp(near(x,[0,...RL,...(W?[W-u.w]:[]),...O.flatMap(v=>[v.p.x+v.w,v.p.x-u.w,v.p.x,v.p.x+v.w-u.w]),...blk(mw,u.p.y,u.p.y+u.h).flatMap(v=>[v.p.x+v.w,v.p.x-u.w])]),[0,20000]);u.p.y=clamp(near(y,[0,y0,...O.flatMap(v=>[v.p.y,v.p.y+v.h,v.p.y+v.h-u.h,v.p.y-u.h]),...feats().flatMap(o=>[o.y+o.h,o.y-u.h])]),[0,4000]);
}
// Vecino de la misma fila, a la izquierda (-1) o a la derecha (1)
const besideU=d=>{const u=curU()&&unit(curU());if(!u)return null;const h=u.p.y>=1,L=onWall(u.p.w).filter(o=>(o.p.y>=1)===h).sort((a,b)=>a.p.x-b.p.x),i=L.findIndex(o=>o.p===u.p);return L[i+d]||null};
function swapU(d){const u=unit(curU()),v=besideU(d);if(!v)return;const[a,b]=d<0?[v,u]:[u,v],g=Math.max(0,b.p.x-a.p.x-a.w),x=a.p.x;b.p.x=x;a.p.x=x+b.w+g}
function pSetStep(){
  const A=setSteps(),st=A[sst],p=st.un.length&&J.mon.pl.find(p=>pkey(p)===st.un[0]);
  return`<div class="row nav3">${btn('stepB','Anterior')}<b>Paso ${sst+1} de ${A.length}</b>${btn('stepF','Siguiente','',`class="big"${off(sst===A.length-1)}`)}</div>
  <h2>${esc(st.t)}</h2><ul class="steps">${st.tx.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
  ${p?`<label class="f"><span>${code(p)} ya está colocado</span><input type="checkbox" data-ok="${pkey(p)}"${p.ok?' checked':''}></label><div class="row">${btn('armU','Ver cómo se arma este mueble',J.items.findIndex(s=>s.id===p.id))}</div>`:''}
  ${st.j&&!wk?`<div class="row">${btn('enJ','No unir estos dos',st.j.k)}</div>`:''}
  <h2>Todos los pasos</h2><div class="list">${A.map((s,i)=>btn('stepG',`${i+1}. ${esc(s.t)}`,i,`aria-pressed="${i===sst}"`)).join('')}</div><div class="nxt">${btn('stepG','Volver al conjunto',-1)}</div>`;
}
function pMon(){
  if(sst>=0&&setSteps()[sst])return pSetStep();
  const u=curU()&&unit(curU()),W=J.mon.walls,U=onWall().sort((a,b)=>a.p.x-b.p.x||a.p.y-b.p.y),others=Object.keys(saved).filter(n=>saved[n].key!==J.key),on=u&&u.p.w===mw,m=eMode(),JT=W.map((_,i)=>joints(i)),nj=JT.flat().length;
  return`${W.length>1?`<div class="chips" role="group" aria-label="Paredes">${W.map((w,i)=>btn('mwall',esc(w.name),i,`aria-pressed="${i===mw}"`)).join('')}</div>`:''}
  <div class="chips" role="group" aria-label="Muebles de esta pared">${U.map(v=>btn('mpick',code(v.p),pkey(v.p),`aria-pressed="${pkey(v.p)===mk}" aria-label="${code(v.p)}, ${esc(v.s.name)}"`)).join('')}${btn('enAdd','+ Mueble')}</div>
  <div id="mwarn">${monWarns()}</div>${say()}
  ${on?`<h2>${code(u.p)}, ${esc(u.s.name)}</h2><p class="mut">Muévelo aquí, o arrástralo en el 3D con la vista Diseñador.</p>
  <div class="two">${btn('mL','← A la izquierda','',off(!besideU(-1)))}${btn('mR','A la derecha →','',off(!besideU(1)))}</div>
  <div class="f w"><span>Altura</span>${seg('mh',[['f','En el piso'],['h','Colgado']],u.p.y>=1?'h':'f')}</div>
  ${num('U.x','Desde la izquierda (mm)')}${u.p.y>=1?num('U.y','Desde el piso (mm)'):''}
  ${W.length>1?`<div class="f w"><span>Pared</span>${seg('mto',W.map((w,i)=>[i,esc(w.name)]),u.p.w)}</div>`:''}
  <div class="row">${btn('ajO','Ajustar a la pared')}${btn('mv3','Arrastrarlo en el 3D')}${btn('medit','Editar este mueble')}</div>`:'<p>Toca un mueble del dibujo para elegirlo.</p>'}
  ${J.mon.pl.length>1?`<h2>Instalación</h2><div class="row">${btn('stepG','Ver paso a paso',0,'class="big"')}</div>
  ${sec('ens','Orden de instalación',`<div class="list seq" role="group" aria-label="Orden de los muebles">${Object.entries(EMODES).map(([k,[n,t]])=>btn('enM',`<b>${n}</b><span>${t}</span>`,k,`aria-pressed="${k===m}"`)).join('')}</div>
  ${m==='own'?`<h3>Tu orden</h3><ol class="ord">${setOrder().map(({u:v},i,L)=>`<li><span><i>${i+1}</i><span><b>${code(v.p)}</b> ${esc(v.s.name)}</span></span><span class="mv">${btn('enU','↑',pkey(v.p),`aria-label="Subir ${code(v.p)}"${off(!i)}`)}${btn('enD','↓',pkey(v.p),`aria-label="Bajar ${code(v.p)}"${off(i===L.length-1)}`)}</span></li>`).join('')}</ol><p class="mut">Lo que va apoyado en otro mueble siempre entra después de él.</p>`:''}`)}
  ${sec('uni','Unión entre muebles',nj?`<p class="mut">Los que se tocan se atornillan entre sí. Los tornillos se suman a la lista de compra.</p>${JT.flat().map(j=>`<label class="f"><span>${joinT(j)}<small>${j.off?'No se unen':`${j.pts.length} tornillos de ${j.len} mm`}</small></span><input type="checkbox" data-nj="${j.k}"${j.off?'':' checked'}></label>`).join('')}`:'<p>Ningún mueble toca a otro. Júntalos para ver cómo unirlos.</p>')}`:''}
  ${sec('lista','Dónde va cada mueble',`<div id="mlist">${monList()}</div>`)}
  ${sec('org','Ordenar, numerar y paredes',`<div class="row">${btn('mtidy','Juntar sin huecos')}${btn('mnum','Numerar de izquierda a derecha')}</div>${txt('W.name','Nombre de la pared')}${num('W.w','Ancho de la pared (mm)','0 = no comprobar')}${isLU()?'':`<div class="row">${btn('addW','+ Otra pared','',off(W.length>5))}${W.length>1?btn('delW','Quitar esta pared'):''}</div>`}<p class="mut">Si las paredes hacen esquina, define la forma en el lugar.</p><div class="row">${btn('goL','Forma y esquinas del lugar')}</div>`)}
  ${sec('traer','Añadir un mueble',`<h3>Nuevo</h3><div class="row">${Object.keys(PRESETS).map(x=>btn('addU',x,x)).join('')}</div>${others.length?`<h3>De otro proyecto</h3><p class="mut">Se copia a este. El original no cambia.</p>${others.map(n=>`<h3>${esc(n)}</h3><div class="row">${saved[n].items.map((s,i)=>btn('bring',esc(s.name)+(s.q>1?` × ${s.q}`:''),Object.keys(saved).indexOf(n)+'.'+i)).join('')}${saved[n].items.length>1?btn('bring','Traer todos',Object.keys(saved).indexOf(n)+'.*'):''}</div>`).join('')}`:'<p class="mut">Cuando tengas otros proyectos, también podrás traer sus muebles.</p>'}`)}
  <h2>Para los instaladores</h2>${canSave()?`<p class="mut">La guía trae la posición de cada mueble, el orden y las uniones. Los rótulos se pegan en los muebles.</p><div class="row">${btn('mguide','Ver guía de montaje (PDF)')}${btn('mtags','Ver rótulos (PDF)')}</div>`:noSave}`;
}
let modeK='d'; // lo que muestra el dibujo: d un mueble, a armado, m el conjunto o el lugar
function syncMode(){
  if(tab==='g')return; // el dibujo no se ve: al volver sigue como estaba
  const k=isSet()?'m':isArm()?'a':'d';if(k===modeK)return;const was=modeK;modeK=k;cam.r=1;cam.t=[0,0,0];if(k==='m')aimC();else if(was!=='d')[cam.a,cam.p]=[.6,.28];if(was==='a'){stp=-1;sed=false;pk=null}shown=null;sst=-1;SC=null;if(isArm()&&!is3)go3();syncView();draw();if(is3)build3();
}
function setTab(t){if(t!==tab){pinM='';pinF=false}if(t!=='g')pinR='';stopPlay();tab=t;note='';syncMode();$('panel').scrollTop=0;panel()}
const nameJ=()=>isSet()&&!inRoom();
// En el 3D los muebles solo se arrastran en Diseñador y con Mover muebles activado, para no moverlos al girar la vista
let mvOn=false;const canMv=()=>is3&&des()&&isSet()&&sst<0&&!wk&&!document.body.classList.contains('show');
function setMv(on){mvOn=on&&canMv();if(mvOn){if(Math.abs(Math.cos(cam.a))<.5){if(isLU())aimC();else cam.a=.6}moving=false;$('move').setAttribute('aria-pressed',false)}syncView();$('msg3').hidden=false;render3()}
const HINT=()=>mvOn&&canMv()?'Arrastra un mueble para moverlo. Se pega solo a los de al lado.':wk&&isSet()?'Toca un mueble para ver cuál es. Arrastra para girar y usa dos dedos para acercar.':isSet()&&tab==='d'&&des()?'Toca un mueble para ver sus detalles, o fuera para ver los del lugar.':isSet()?(inst()||des()?'Toca un mueble para elegirlo.':'Toca una puerta o un cajón para abrirlo.')+' Arrastra para girar y usa dos dedos para acercar.':inst()?'Toca una pieza para ver su número y medidas. Acerca para ver más números.':des()?'Medidas en mm. Toca una pieza para ver las suyas.':'Toca una puerta o un cajón para abrirlo. Con dos dedos acercas y mueves.';
// ---------- Armado: 3D con el número de cada pieza y pasos ----------
let ms='u',vm='c',stp=-1,PID=[],shown=null,P3=null; // ms: armar (a) o ubicar (u); vm: 3D para cliente (c), diseñador (d) o instalador (i)
// inR: en Diseñador hay un mueble elegido dentro del lugar; el 3D muestra todo el lugar y el panel, ese mueble
let inR=false;const inRoom=()=>inR&&ds!=='l'&&tab==='d'&&is3&&des()&&!!room();
const isSet=()=>tab==='m'&&ms!=='a'||tab==='d'&&ds==='l'||inRoom(),isArm=()=>tab==='m'&&ms==='a',inst=()=>isArm()||vm==='i',des=()=>!isArm()&&vm==='d';
const pids=i=>PID[i]??=(()=>{const m=new Map();for(const p of project(J,G).parts)if(p.it===i)m.set(p.k,p);return m})();
const stepsOf=i=>backTxt(i,seqSteps(recP&&stp>=0&&i===J.cur?{...J.items[i],seq:undefined}:J.items[i],RS[i])),OFF={G:[0,0,1],J:[0,0,2],L:[-1,0,0],R:[1,0,0],T:[0,1,0],F:[0,0,-1.6],X:[0,0,0],S:[0,0,2],V:[0,0,1.6],D:[0,0,1],O:[0,0,1.8],Q:[0,0,1.8],W:[0,0,1.8],B:[0,0,1.4]};
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// Piezas dibujadas de un mueble. o: put = posición, u = clave en el conjunto, step/steps = paso de armado, inst = con números, ids = piezas
function pieces(s,r,o){
  const look=m=>{const i=IMG.get(m.id)?.img;return{color:m.color,img:i?.complete&&i.naturalWidth?i:null,tw:m.tw,th:m.th}},lk={b:look(M(s.cb)),f:look(M(s.cf)),l:look(M(s.cl||s.cf)),k:{color:FONDO},m:{color:'#dfe3ea'}},kc=dark(M(s.cf).color)?'#d9dade':'#22252e',L=[];
  const now=o.steps?new Set(o.steps[o.step].un):null,old=o.steps?new Set(o.steps.slice(1,Math.max(1,o.step)).flatMap(x=>x.un)):null,D=Math.max(110,Math.min(260,Math.max(s.W,s.H)*.11)),bx=o.steps?.[o.step].box,bv=bx&&boxView(r,o.steps[o.step]);
  if(bx){
    for(const b of r.boxes)if(b.un===bx.id&&bx.o.includes(b.dp)){const nw=bx.nw.includes(b.dp),e=!nw?0:o.fly?o.fly(b.dp):1;if(e===null)continue;const v=bv.v[b.dp];L.push({...b,...lk[b.bf?'f':b.sp==='F'&&s.bg?'b':b.mat],x:b.x+v[0]*e,y:b.y+bv.dy+v[1]*e,z:b.z+v[2]*e,piv:null,mv:undefined,pc:nw&&b.k?o.ids.get(b.k):null})}
    if(bx.rl)for(const[k,q]of[['L',-1],['R',1]]){const e=o.fly?o.fly('r'+k):1,B=bv.b;if(e===null)continue;const h=Math.min(45,B.h*.5);L.push({x:(q<0?B.x-13:B.x+B.w)+q*(B.w*.16+30)*e,y:B.y+bv.dy+(B.h-h)/2,z:B.z,w:13,h,d:B.d,color:'#aeb6c4',g:'z',piv:null,mv:undefined,pc:null})}
    return L;
  }
  for(const b of r.boxes){
    if(!o.inst&&b.hinge&&!o.hinges||o.noF&&(b.mat==='f'||b.hinge))continue;let p=o.put(b),lay=b.mat==='c'?look(M(b.cm)):lk[b.bf?'f':b.sp==='F'&&s.bg?'b':b.mat],lab=o.inst;if(b.xi===xi&&b.mat==='c'&&s===S&&xpDes()&&des())lay={color:mix(lay.color,'#ffd23f',.6)};
    if(o.steps){const cur=now.has(b.un);if(!cur&&!old.has(b.un))continue;lab=cur;if(!cur)lay={color:mix(lay.color,'#d5d9e4',.8)};
      else if(o.step){const e=o.fly?o.fly(b.un):1;if(e===null)continue;const F=o.fly?1.7*e:1;let v=OFF[b.sp[0]]||[0,0,0];if(b.sp==='X')v=b.bf?[0,0,1]:b.h<=s.t+1?[0,b.y<0?-1:1,0]:b.x<0?[-1,0,0]:[1,0,0];p={...p,x:p.x+v[0]*D*F,y:p.y+v[1]*D*F,z:p.z+(v[2]*D+(b.sp==='D'?(b.slide||0)*.7:0))*F}}}
    if(o.pale)lay={color:mix(lay.color,'#d5d9e4',.75)};
    if(o.gone?.has(b.un)){lay={color:mix(lay.color,'#d5d9e4',.8)};lab=false}
    if(o.pk===b.un&&o.pk)lay={color:'#ffd23f'};
    const mv=o.u?undefined:b.mv,gh=o.gh&&b.mat==='f';{const V={...b,...lay,...p,...(gh?{gh:.16}:{}),mv,mu:o.u?b.mv:undefined,u:o.u,pc:lab&&b.k?o.ids.get(b.k):null};if(b.ho)for(const[n,q]of holed(b).sort((p,q)=>q.w*q.h*q.d-p.w*p.h*p.d).entries())L.push({...V,pc:n?null:V.pc,x:p.x+q.x-b.x,y:p.y+q.y-b.y,z:p.z+q.z-b.z,w:q.w,h:q.h,d:q.d});else L.push(V)}
    if(b.mat==='f'&&!b.nopull&&!o.steps){const h=handle(b,s.H);L.push({x:p.x+h.x-b.x,y:p.y+h.y-b.y,z:p.z+b.d,w:h.w,h:h.h,d:22,color:kc,g:'y',piv:p.piv,wv:p.wv,mv,mu:o.u?b.mv:undefined,u:o.u,...(gh?{gh:.4}:{})})}
  }
  if(!o.steps)for(const b of r.sink?.boxes||[])L.push({...b,...o.put(b),mv:undefined,u:o.u,pc:null});
  if(!o.steps)for(const b of r.legs)L.push({...b,...o.put(b),color:LEGC,mv:undefined,u:o.u,pc:null});
  return L;
}
// Números que se ven sin taparse: primero uno de cada pieza distinta, luego las repetidas
function marks3(t,L,view,W,H,size,busy=[]){
  const eye=t.project,out=[],used=[...busy],cand=L.filter(s=>s.pc),L0=L.some(s=>s.gh)?L.filter(s=>!s.gh):L,seen=new Set(),order=[...cand.filter(s=>!seen.has(s.pc.id)&&seen.add(s.pc.id))];for(const s of cand)if(!order.includes(s))order.push(s);
  for(const s of order){const w=String(s.pc.id).length*size*.6+size*.7,h=size*1.35;let ok=false;
    const big=[s.w,s.h,s.d],ax=[0,1,2].sort((a,b)=>big[a]-big[b])[0],oth=[0,1,2].filter(i=>i!==ax);
    for(const[i,j]of[[.5,.5],[.5,.25],[.5,.75],[.25,.5],[.75,.5],[.12,.5],[.88,.5],[.5,.1],[.5,.9]]){for(const side of[1,0]){
      const P=[s.x,s.y,s.z];P[ax]+=side*big[ax];P[oth[0]]+=i*big[oth[0]];P[oth[1]]+=j*big[oth[1]];
      const q=t.project(spin(P,s.piv),...view),x=(q[0]+1)/2*W,y=(1-q[1])/2*H;if(x<w/2||x>W-w/2||y<h/2||y>H-h/2||used.some(r=>Math.abs(r[0]-x)<(r[2]+w)/2+1&&Math.abs(r[1]-y)<(r[3]+h)/2+1))continue;
      if(t.pick(...q,s.gh?L:L0,...view).s!==s)continue;used.push([x,y,w,h]);out.push({id:s.pc.id,x,y,w,h});ok=true;break}if(ok)break}
  }
  return out;
}
const spin=(P,v)=>{if(!v)return P;const c=Math.cos(v.a),n=Math.sin(v.a);if(v.ax){const y=P[1]-v.y,z=P[2]-v.z;return[P[0],y*c-z*n+v.y,y*n+z*c+v.z]}const x=P[0]-v.x,z=P[2]-v.z;return[x*c+z*n+v.x,P[1],-x*n+z*c+v.z]};
let tagT=0;
function tags3(){ // rótulos sobre el 3D
  const box=$('tags3');clearTimeout(tagT);if(!T||!is3||!(inst()||des()&&dz.num)){box.replaceChildren();return}
  const put=(L,c)=>box.replaceChildren(...L.map(m=>{const e=document.createElement('b');e.textContent=m.t;e.style.left=m.x+'px';e.style.top=m.y+'px';e.className=c+(m.on?' on':'');return e})),v=gl,W=v.clientWidth,H=v.clientHeight;
  if(isSet()){const seen=setSeen(),q=sst>=0&&setSteps()[sst].j;put((isLU()?J.mon.walls.flatMap((_,w)=>showW(w)?onWall(w):[]):onWall()).filter(u=>!seen||seen.has(pkey(u.p))).map(u=>{const[x,y]=T.project(spin([u.p.x+u.w/2,u.p.y+u.h/2,u.d],relW(u.p.w)),...view3());return{t:code(u.p),x:(x+1)/2*W,y:(1-y)/2*H,on:q?u.p===q.a.p||u.p===q.b.p:pkey(u.p)===mk}}),'');return}
  box.replaceChildren();tagT=setTimeout(()=>{if(is3&&(inst()||des()&&dz.num)&&!isSet())put(marks3(T,solids,view3(),W,H,15,des()?dUsed:[]).map(m=>({t:m.id,x:m.x,y:m.y,on:shown===m.id})),'pc')},90);
}
// ---------- Vista de diseñador: cotas y números sobre el 3D ----------
const DKEY='taller-melamina-disenador',dz={cot:true,ce:false,num:false,gh:false,per:false};try{const o=JSON.parse(localStorage.getItem(DKEY));if(o)for(const k in dz)if(typeof o[k]==='boolean')dz[k]=o[k]}catch{}
const ghost=()=>des()&&dz.gh; // puertas y frentes transparentes
// ---------- Persona de 1,70 m, para dar la escala ----------
const PH=1700;let perP=null,pdg=null; // perP = sitio elegido {k,x,z}; pdg = arrastre en curso
// Maniquí liso: cada parte es una pila de anillos [y, x, z, radio de lado, radio de frente]
let PMESH=null;
function perMesh(){
  if(PMESH)return PMESH;const V=[],N=18,col=[.45,.53,.68];
  const ball=(x,y,z,a,b,c)=>[...Array(9).keys()].map(i=>{const t=Math.PI*i/8,s=Math.max(.02,Math.sin(t));return[y-b*Math.cos(t),x,z,a*s,c*s]});
  const part=(K,sub=3)=>{
    const L=[];for(let i=0;i<K.length-1;i++)for(let j=0;j<sub;j++){const t=j/sub,p=K[Math.max(0,i-1)],q=K[i],r=K[i+1],s=K[Math.min(K.length-1,i+2)];L.push(q.map((v,k)=>{const w=.5*(2*v+(r[k]-p[k])*t+(2*p[k]-5*v+4*r[k]-s[k])*t*t+(3*v-p[k]-3*r[k]+s[k])*t*t*t);return k>2?Math.max(.5,w):w}))}L.push(K[K.length-1]);
    const P=L.map(([y,x,z,a,b])=>[...Array(N).keys()].map(i=>{const t=i/N*2*Math.PI;return[x+a*Math.cos(t),y,z+b*Math.sin(t)]})),n=(i,j)=>{const A=P[Math.max(0,i-1)][j],B=P[Math.min(P.length-1,i+1)][j],C=P[i][(j+N-1)%N],D=P[i][(j+1)%N],u=B.map((v,k)=>v-A[k]),w=D.map((v,k)=>v-C[k]);let r=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...r);if(l<1e-3||i===0||i===P.length-1)return[0,i?1:-1,0];const o=[P[i][j][0]-L[i][1],0,P[i][j][2]-L[i][2]];if(r[0]*o[0]+r[2]*o[2]<0)l=-l;return r.map(v=>v/l)};
    const S=P.map((R,i)=>R.map((_,j)=>n(i,j)));for(let i=0;i<P.length-1;i++)for(let j=0;j<N;j++){const k=(j+1)%N;for(const[a,b]of[[i,j],[i+1,j],[i+1,k],[i,j],[i+1,k],[i,k]])V.push(...P[a][b],...S[a][b],0,0,...col)}
  };
  part([[790,0,0,40,40],[820,0,0,130,92],[900,0,-4,168,108],[1000,0,0,150,100],[1080,0,4,134,92],[1190,0,8,154,108],[1300,0,4,172,108],[1370,0,-2,168,88],[1412,0,-6,110,66],[1436,0,-6,62,56],[1500,0,2,52,54]]);
  part(ball(0,1588,10,77,112,94),1);
  for(const s of[-1,1]){
    part([[868,s*84,0,84,96],[760,s*86,2,82,92],[620,s*87,4,68,76],[490,s*88,4,53,60],[440,s*88,0,52,57],[350,s*89,-8,54,62],[220,s*90,-6,42,48],[110,s*91,-4,35,41],[60,s*91,-2,36,44]].reverse());
    part(ball(s*95,38,42,46,38,128),1);
    part(ball(s*176,1356,-4,56,58,56),1);
    part([[1372,s*184,-4,46,48],[1260,s*202,-4,45,48],[1120,s*217,-4,37,40],[1060,s*222,-2,37,39],[960,s*231,10,34,36],[850,s*239,24,25,28]].reverse());
    part(ball(s*242,790,32,25,82,42),1);
  }
  return PMESH=new Float32Array(V);
}
const perOn=()=>is3&&dz.per&&perCan(),perCan=()=>is3&&!inst()&&!isArm()&&sst<0&&!wk;
const perK=()=>J.key+(isSet()?'*'+(isLU()?'':mw):J.cur);
// Sitio de salida: al lado del mueble; en L o en U, en el centro del lugar
function per0(){
  if(!isSet())return[R.ext.x1+420,Math.max(160,R.ext.d*.6)];const q=rm3();if(!isLU())return[q.x1+420,Math.max(300,q.z1*.7)];return[(q.x0+q.x1)/2,(q.z0+q.z1)/2+150];
}
// Las paredes giran con la elegida: el sitio se guarda en el marco de la primera
const perW=(p,a,b)=>{const q=spin([p[0],0,p[1]],isSet()&&isLU()?relW(a,b):null);return[q[0],q[2]]};
const perAt=()=>perP?.k===perK()?perW([perP.x,perP.z],0,mw):per0();
// La vista se abre para que la persona salga entera. Usa el sitio de salida, para que no salte al moverla
function grow(E){if(!perOn())return E;const[x,z]=per0();return{...E,x0:Math.min(E.x0,x-280),x1:Math.max(E.x1,x+280),y1:Math.max(E.y1,PH+20),d:Math.max(E.d,z+130)}}
const perBox=()=>{const[x,z]=perAt();return{x:x-250,y:0,z:z-120,w:500,h:PH,d:260,per:1}};
// Un arrastre que empieza en la persona la mueve por el piso; no atraviesa los muebles
function perDown(e){
  if(!perOn()||pts.size!==1||moving||e.shiftKey||e.button)return;if(T.pick(...ndc(e.clientX,e.clientY),[...solids.filter(s=>!s.gh),perBox()],...view3()).s?.per!==1)return;
  const[x,z]=perAt(),f=T.project([x,0,z],...view3()),n=ndc(e.clientX,e.clientY);pdg={id:e.pointerId,f:[f[0]-n[0],f[1]-n[1]],on:false};
}
function perHull(){
  if(!isSet())return[{x0:R.ext.x0,x1:R.ext.x1,z0:0,z1:R.ext.d}];const L=[];
  for(const w of isLU()?J.mon.walls.keys():[mw])for(const u of[...onWall(w),...deep(w)]){if(u.p.y>PH)continue;const a=spin([u.p.x,0,-400],relW(w)),b=spin([u.p.x+u.w,0,depU(u)],relW(w));L.push({x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[2],b[2]),z1:Math.max(a[2],b[2])})}return L;
}
function perMove(e){
  const n=ndc(e.clientX,e.clientY),q=T.onFloor(n[0]+pdg.f[0],n[1]+pdg.f[1],...view3());if(!q)return;pdg.on=true;
  const B=isSet()?rm3():{x0:R.ext.x0,x1:R.ext.x1,z0:0,z1:R.ext.d},X=clamp(q[0],[B.x0-1200,B.x1+1200]),Z=clamp(q[2],[isSet()&&!isLU()?140:B.z0-(isSet()?0:900),B.z1+1800]),H=perHull(),[x,z]=perAt(),r=150,ok=(a,b)=>!H.some(h=>a>h.x0-r-90&&a<h.x1+r+90&&b>h.z0-r&&b<h.z1+r);
  const p=ok(X,Z)?[X,Z]:ok(X,z)?[X,z]:ok(x,Z)?[x,Z]:null;if(p){const[a,b]=perW(p,mw,0);perP={k:perK(),x:a,z:b}}render3();
}
const perEnd=e=>{if(pdg?.id!==e.pointerId)return false;const on=pdg.on;pdg=null;if(!on){$('msg3').textContent='Persona de 1,70 m. Arrástrala para moverla.';$('msg3').hidden=false}return true};
function setPer(){
  setDz('per');if(!perOn())return;if(cam.p<.05)cam.p=.15;cam.r=1;cam.t=[0,0,0];render3();
  const alto=!isSet()&&J.mon.pl.some(p=>p.id===S.id&&p.y>=1);$('msg3').textContent=alto?'Este mueble va colgado. Toca Lugar para verlo a su altura.':'Persona de 1,70 m. Arrástrala para moverla.';$('msg3').hidden=false;
}
const setDz=k=>{dz[k]=!dz[k];try{localStorage.setItem(DKEY,JSON.stringify(dz))}catch{}syncView();k!=='cot'&&k!=='num'&&is3?build3():render3()};
// Cotas del mueble cerrado, en mm. Cada una: a y b = extremos, d = hacia dónde se separa, n = fila (1 o 2), t = valor
// Solo exteriores: ancho, alto y fondo de lo que se ve o del mueble elegido
function cotEx(){
  const E=ext3(),u=inRoom()?unit(curU()):null,x0=u?u.p.x:E.x0,x1=u?u.p.x+u.w:E.x1,y0=u?u.p.y:0,y1=u?y0+u.h:E.y1,D=u?depU(u):E.d,sn=Math.sin(cam.a),cs=Math.cos(cam.a),z=cs>=0?D:0,sx=sn>=0?x1:x0,v=view3();
  const e=[[x0,0],[x0,D],[x1,0],[x1,D]].map(([x,z])=>({x,z,s:T.project([x,(y0+y1)/2,z],...v)[0]})).sort((a,b)=>a.s-b.s)[0],c=(a,b,d,t)=>({a,b,d,n:1,t:String(Math.round(t))});
  return[c([x0,y0,z],[x1,y0,z],[0,0,cs>=0?1:-1],x1-x0),c([e.x,y0,e.z],[e.x,y1,e.z],[e.x===x0?-.71:.71,0,e.z?.71:-.71],y1-y0),c([sx,y0,0],[sx,y0,D],[sn>=0?1:-1,0,0],D)];
}
// Por dentro: hueco libre entre repisas, frentes de cajón y piezas a medida. Van sobre el frente, sin separarse
function cotIn(s,r,dx,dy,add){
  if(Math.cos(cam.a)<.25)return;const o=[0,0,0],z=s.D,hot=(c,i)=>ds==='e'&&c===sel.c&&i===sel.z;
  r.cols.forEach((C,c)=>C.zones.forEach((g,i)=>{
    const q=s.cols[c].zones[i],x=C.x+C.w*.2+dx,V=(a,b)=>add([x,a+dy,z],[x,b+dy,z],o,0,b-a,hot(c,i));
    if(q.k==='drawer'){for(const b of r.boxes)if(b.front&&b.mv?.startsWith(`c${c}-${i}-`))V(b.y,b.y+b.h);return}
    if(q.ff)return;const y=g.y1??g.y,h=g.h1??g.h;
    for(const b of r.boxes)if(b.inner&&b.mv?.startsWith(`n${c}-${i}-`))V(b.y,b.y+b.h);
    const G=gapsQ(q,g);if(G.length)G.forEach(p=>V(y+p.lo,y+p.hi));else if(y>g.y||r.cols.length>1||C.zones.length<2)V(y,y+h);
  }));
  for(const b of r.boxes)if(b.mat==='c'){const f=b.z+b.d,y=b.y+dy,x=b.x+dx,h=b.xi===xi&&xpDes()&&s===S;if(b.o==='h')add([x,y,f],[x+b.w,y,f],[0,-1,0],0,b.w,h);else{add([x+b.w/2,y,f],[x+b.w/2,y+b.h,f],o,0,b.h,h);if(b.o==='f')add([x,y+b.h*.3,f],[x+b.w,y+b.h*.3,f],o,0,b.w,h)}}
}
// Menú del botón Cotas
function cotMenu(on=$('cotm').hidden){const m=$('cotm');m.hidden=!on;$('cotb').setAttribute('aria-expanded',on);if(!on)return;
  const v=dz.cot?dz.ce?'e':'t':'n';for(const b of m.children)b.setAttribute('aria-checked',b.dataset.c===v);const r=$('cotb').getBoundingClientRect(),p=$('view').getBoundingClientRect();m.style.left=clamp(r.left-p.left,[6,p.width-m.offsetWidth-6])+'px';m.style.bottom=p.bottom-r.top+8+'px';(m.querySelector('[aria-checked=true]')||m.firstElementChild).focus({preventScroll:true})}
$('cotb').onclick=()=>cotMenu();
$('cotm').onclick=e=>{const c=e.target.closest('button')?.dataset.c;if(!c)return;dz.ce=c==='e';dz.cot=c==='n';cotMenu(false);setDz('cot');$('cotb').focus({preventScroll:true})};
document.addEventListener('pointerdown',e=>{if(!$('cotm').hidden&&!e.target.closest('#cotm,#cotb'))cotMenu(false)});
$('cotm').onkeydown=e=>{if(e.key==='Escape'){cotMenu(false);$('cotb').focus()}};
function cotas(){
  if(dz.ce)return cotEx();
  const E=ext3(),L=[],sn=Math.sin(cam.a),cs=Math.cos(cam.a),x0=E.x0,x1=E.x1,H=E.y1,add=(a,b,d,n,t,hot)=>{if(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>.5)L.push({a,b,d,n,t:String(Math.round(t)),hot})};
  const fz=cs>=0?E.d:0,fo=[0,0,cs>=0?1:-1],sx=sn>=0?x1:x0,so=[sn>=0?1:-1,0,0];
  // Arista vertical que se ve más a la izquierda: ahí van los altos
  const v=view3(),ed=[[x0,0],[x0,E.d],[x1,0],[x1,E.d]].map(([x,z])=>({x,z,s:T.project([x,H/2,z],...v)[0]})).sort((a,b)=>a.s-b.s)[0],eo=[ed.x===x0?-.71:.71,0,ed.z?.71:-.71],up=(a,b,n,t,hot)=>add([ed.x,a,ed.z],[ed.x,b,ed.z],eo,n,t,hot);
  if(inRoom()){ // solo el mueble elegido
    const u=unit(curU()),a=u.p.x,b=a+u.w,y0=u.p.y,y1=y0+u.h,dx=a-u.E.x0,ly=y0+u.r.lg,D=depU(u),z=cs>=0?D:0,C=u.r.cols,q=C[sel.c]||C[0];
    const e=[[a,0],[a,D],[b,0],[b,D]].map(([x,z])=>({x,z,s:T.project([x,(y0+y1)/2,z],...v)[0]})).sort((m,n)=>m.s-n.s)[0],o=[e.x===a?-.71:.71,0,e.z?.71:-.71],V=(m,n,k,t,h)=>add([e.x,m,e.z],[e.x,n,e.z],o,k,t,h);
    if(C.length>1)C.forEach((g,i)=>add([g.x+dx,y1,z],[g.x+g.w+dx,y1,z],[0,1,0],1,g.w,ds==='e'&&i===sel.c));add([a,y0,z],[b,y0,z],fo,1,b-a);if(a>1)add([0,y0,z],[a,y0,z],fo,2,a);
    if(y0>=1)V(0,y0,1,y0);const n=q.zones.length;if(n>1)q.zones.forEach((g,i)=>V(ly+g.y,ly+g.y+g.h,1,g.h,ds==='e'&&i===sel.z));V(y0,y1,n>1?2:1,y1-y0);const sX=sn>=0?b:a;add([sX,y0,0],[sX,y0,D],so,1,D);cotIn(u.s,u.r,dx,ly,add);return L;
  }
  if(isSet()){
    const U=onWall();for(const[a,b]of floorRow(U,x1))add([a,0,fz],[b,0,fz],fo,1,b-a);if(U.length>1||wid())add([x0,0,fz],[x1,0,fz],fo,2,x1-x0);
    for(const y of[...new Set(U.filter(u=>u.p.y>=1).map(u=>Math.round(u.p.y)))].slice(0,3))up(0,y,1,y);up(0,H,2,H);add([sx,0,0],[sx,0,E.d],so,1,E.d);return L;
  }
  const lg=R.lg,c=cur()[0],C=R.cols[sel.c],many=R.cols.length>1;
  if(many)for(const[i,q]of R.cols.entries())add([q.x,H,fz],[q.x+q.w,H,fz],[0,1,0],1,q.w,i===sel.c);else add([C.x,H,fz],[C.x+C.w,H,fz],[0,1,0],1,C.w);
  add([x0,0,fz],[x1,0,fz],fo,1,x1-x0);
  const n=C.zones.length;if(lg)up(0,lg,1,lg);else if(S.z)up(0,S.z,1,S.z);if(n>1||lg||S.z)C.zones.forEach((q,i)=>up(lg+q.y,lg+q.y+q.h,1,q.h,many||i===sel.z&&n>1));up(0,H,n>1||lg||S.z?2:1,H);
  if(E.d-S.D>1)add([sx,0,0],[sx,0,S.D],so,1,S.D);add([sx,0,0],[sx,0,E.d],so,E.d-S.D>1?2:1,E.d);cotIn(S,R,0,lg,add);return L;
}
let dUsed=[];
// Marca en el 3D el espacio o el hueco que se está cambiando en Diseño > Espacios
const marks=()=>tab==='d'&&ds==='e'&&!inst()&&!document.body.classList.contains('show');
function mark3(px,dx=0,dy=R.lg,back=0){
  const q=cur()[1],g=zone(),i=gapN(),h=i<0?null:gapsQ(q,g)[i],a=h?g.y1+h.lo:g.y,b=h?g.y1+h.hi:g.y+g.h,z=Math.cos(cam.a)>=0?S.D+(q.k==='open'||isIn()?1:S.t+2):back;
  const Q=[[g.x,a],[g.x+g.w,a],[g.x+g.w,b],[g.x,b]].map(([x,y])=>px([x+dx,y+dy,z]));if(!Q.every(Boolean))return'';
  const d=`M${Q.map(c=>c.map(n=>n.toFixed(1)).join(' ')).join('L')}Z`;return`<path class="zn zo" d="${d}"/><path class="zn${q.k==='open'?'':' nf'}" d="${d}"/>`;
}
function dims3(){
  const sv=$('dims3'),cot=des()&&dz.cot,on=T&&is3&&(cot||isSet()||marks());sv.toggleAttribute('hidden',!on);if(!on){dUsed=[];sv.replaceChildren();return}
  const W=gl.clientWidth,H=gl.clientHeight,v=view3(),E=ext3(),m=Math.max(45,Math.hypot(E.x1-E.x0,E.y1,E.d)*.045),used=[],px=P=>{const q=T.project(P,...v);return[(q[0]+1)/2*W,(1-q[1])/2*H,q[0]===9]},mv=(P,d,k)=>P.map((x,i)=>x+d[i]*k),f=x=>x.toFixed(1);let ln='',tx='';
  const L=(cot&&!(isSet()&&sst>=0)?cotas():[]).map((c,i)=>({...c,i})).sort((a,b)=>b.n-a.n||!!b.hot-!!a.hot); // primero los totales: si un número no cabe, se omite el parcial
  for(const c of L){
    const o=m*(c.n===2?2.3:1),A=px(mv(c.a,c.d,o)),B=px(mv(c.b,c.d,o)),a=px(mv(c.a,c.d,m*.2)),b=px(mv(c.b,c.d,m*.2)),a2=px(mv(c.a,c.d,o*1.12)),b2=px(mv(c.b,c.d,o*1.12));if([A,B,a,b,a2,b2].some(p=>p[2]))continue;
    const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);if(l<5)continue;const X=dx/l*4,Y=dy/l*4,cl=c.hot?' class="hot"':'';
    ln+=`<path${cl} d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}"/><path class="ex" d="M${f(a[0])} ${f(a[1])}L${f(a2[0])} ${f(a2[1])}M${f(b[0])} ${f(b[1])}L${f(b2[0])} ${f(b2[1])}"/><path${cl} d="M${f(A[0]-X-Y)} ${f(A[1]-Y+X)}L${f(A[0]+X+Y)} ${f(A[1]+Y-X)}M${f(B[0]-X-Y)} ${f(B[1]-Y+X)}L${f(B[0]+X+Y)} ${f(B[1]+Y-X)}"/>`;
    const w=c.t.length*8.2+10,h=20;if(Math.abs(dx)<w+2&&Math.abs(dy)<h+2&&c.n<2)continue;
    const at=[.5,.35,.65,.22,.78].map(k=>[A[0]+dx*k,A[1]+dy*k]).find(([x,y])=>x>=w/2&&x<=W-w/2&&y>=h/2&&y<=H-h/2&&!used.some(r=>Math.abs(r[0]-x)<(r[2]+w)/2+1&&Math.abs(r[1]-y)<(r[3]+h)/2+1));if(!at)continue;const[x,y]=at;
    used.push([x,y,w,h]);tx+=`<g${cl}><rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${h}" rx="4"/><text x="${f(x)}" y="${f(y+5)}">${c.t}</text></g>`;
  }
  dUsed=used;sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML=(!isSet()&&marks()?mark3(P=>{const p=px(P);return p[2]?null:p.slice(0,2)}):'')+ln+tx+(isSet()?set3(W,H):'');
}
const pcText=p=>`N.º ${p.id}, ${p.name}: ${mm(p.cL)} × ${mm(p.cA)} mm, ${p.mat==='fondo'?'fondo':M(p.mat).name} ${p.th} mm, ${p.q} pieza${p.q>1?'s':''}`;
function syncView(){
  document.body.classList.toggle('work',!!wk);
  if(!canMv())mvOn=false;$('mvb').hidden=!canMv();$('mvb').setAttribute('aria-pressed',mvOn);$('view').classList.toggle('mvs',canMv());
  const ds=des(),cl=!inst()&&!ds;$('view').classList.toggle('cli',is3&&cl);if($('view').classList.contains('des')!==(is3&&ds)){$('view').classList.toggle('des',is3&&ds);if(is3)size3()}$('cli').setAttribute('aria-pressed',cl);$('dis').setAttribute('aria-pressed',ds);$('ins').setAttribute('aria-pressed',inst());$('mode3').hidden=isArm();$('seqb').hidden=!inst()||isArm();$('cotb').hidden=$('numb').hidden=$('ghb').hidden=!ds;if(!ds||!is3)cotMenu(false);$('ghb').setAttribute('aria-pressed',dz.gh);$('perb').hidden=!perCan();$('perb').setAttribute('aria-pressed',dz.per);$('cotb').setAttribute('aria-pressed',dz.cot);$('numb').setAttribute('aria-pressed',dz.num);$('full').hidden=!cl;$('open').hidden=isSet()?!canOp():isArm()&&stp>=0;$('open').setAttribute('aria-pressed',isSet()?opR:opened);syncPlay();
  $('front').setAttribute('aria-label',isSet()?'Dibujo de la pared con todos los muebles':'Dibujo de frente con medidas');if(is3)$('msg3').textContent=HINT();if(T)T.edge=cl?.16:.4;if(!is3||!ds&&!isSet())dims3();
}
let msgT=0;
function setVm(v){const back=inR&&v!=='d';if(back){inR=false;if(tab==='d'&&room())ds='l'}vm=v;shown=null;if(v==='i'||v==='d'&&!opR)shutR();if(v!=='c'&&!opened)for(const o of mov.values())o.to=0;syncView();$('msg3').hidden=false;if(is3)build3();clearTimeout(msgT);if(v==='d')msgT=setTimeout(()=>{if(des()&&!shown)$('msg3').hidden=true},4000);if(back)panel()}
function present(on){document.body.classList.toggle('show',on);syncView();$('full').textContent=on?'Salir':'Presentar';$('name').readOnly=on;$('msg3').hidden=on;if(!on){panel();if(fromHome){fromHome=false;location.hash='inicio';showHome(true)}}}
function setStep(v){stopPlay();if(isSet()){const A=setSteps();sst=clamp(v,[-1,A.length-1]);const st=A[sst];if(st){mw=st.w;if(st.un[0])mk=st.un[0]}cam={a:st?.j?.35:.6,p:.28,r:1,t:[0,0,0]};if(isLU()&&!st?.j)aimC();if(!is3&&st)go3();syncView();if(is3)build3();else draw();$('msg3').textContent=st?`${sst+1}. ${st.t}`:HINT();panel();$('panel').scrollTop=0;return}const A=stepsOf(J.cur);stp=clamp(v,[-1,A.length-1]);shown=null;cam.r=1;cam.t=[0,0,0];cam.a=A[stp]?.back?Math.PI-.6:.6;cam.p=A[stp]?.box?.5:A[stp]?.up?.7:.28;syncView();if(is3)build3();panel();$('panel').scrollTop=0}
function setMs(v){stopPlay();ms=v;stp=sst=-1;SC=null;sed=false;pk=null;shown=null;cam={a:.6,p:.28,r:1,t:[0,0,0]};if(isSet())aimC();modeK=isSet()?'m':isArm()?'a':'d';if(v==='a'&&!is3)go3();syncView();draw();if(is3)build3();panel()}
const inS=(st,b)=>st.box?b.un===st.box.id&&st.box.nw.includes(b.dp):st.un.includes(b.un),numsOf=(u,ids)=>u.ks.map(k=>ids.get(k).id).join(', ');
// ---------- Secuencia de instalación ----------
let sed=false,noF=false,pk=null,sback=null; // sed: editando la propia; noF: sin puertas ni frentes; pk: unidad tocada en el 3D
const isFree=()=>seqOf(S)==='free',track=()=>isArm()&&stp<0&&(sed||isFree()),setSeq=(m,o)=>{S.seq={m,o:o||S.seq?.o||[],ok:S.seq?.ok||[]};stp=-1;pk=null};
const goneOf=()=>new Set((sed?S.seq?.o:S.seq?.ok)||[]);
function pickCard(U,ids){
  const u=U.find(u=>u.id===pk);if(!u)return'<p class="mut">Toca una pieza en el 3D o en la lista.</p>';const L=sed?S.seq.o:S.seq.ok,on=L.includes(u.id),w=on?[]:early(u,U,new Set(sed?L:[...L,FIX]));
  return`<div class="box pick"><p>${u.ks.length?`<b class="num">${numsOf(u,ids)}</b> `:''}<b>${u.name}</b>${u.at?`, ${u.at}`:''}</p>${w.map(t=>`<p class="wn">${t}</p>`).join('')}${on?btn(sed?'sqX':'okX',sed?`Quitar del paso ${L.indexOf(u.id)+1}`:'Quitar la marca',u.id):btn(sed?'sqA':'okA',sed?`Poner como paso ${L.length+1}`:'Marcar como colocada',u.id,'class="big"')}</div>`;
}
const uRow=(u,ids)=>`${u.ks.length?`<b class="num">${numsOf(u,ids)}</b> `:''}${u.name}${u.at?`<small>${u.at}</small>`:''}`,nofB=()=>`<div class="row">${btn('noF','Ver sin puertas ni frentes','',`aria-pressed="${noF}"`)}</div>`;
function pSeq(){ // elegir la secuencia
  const m=seqOf(S);return sec('seq','Secuencia de instalación',`<div class="list seq" role="group" aria-label="Secuencias">${Object.entries(MODES).filter(([k])=>k!=='col'||S.cols.length>1).map(([k,[n,t]])=>btn('seqM',`<b>${n}</b><span>${t}</span>`,k,`aria-pressed="${k===m}"`)).join('')}</div>
  ${m==='own'?`<div class="row">${btn('sqE','Cambiar mi secuencia','','class="big"')}</div>`:J.items.length>1?`<div class="row">${btn('seqAll','Usarla en todos los muebles')}</div>`:''}`,true);
}
function pOwn(){ // el jefe de instalación ordena las piezas
  const U=unitsOf(S,R),ids=pids(J.cur),by=new Map(U.map(u=>[u.id,u])),all=orderOf(S,R,'rec'),o=S.seq.o.filter(k=>all.includes(k)),miss=all.filter(k=>!o.includes(k)),on=new Set();
  const row=(k,i)=>{const u=by.get(k)||{id:FIX,name:'Fijar el mueble a la pared',ks:[],kind:'',at:''},w=early(u,U,on);on.add(k);const t=u.name+(u.at?', '+u.at:'');return`<li><span><i>${i+1}</i><span>${uRow(u,ids)}${w.map(t=>`<em>${t}</em>`).join('')}</span></span><span class="mv">${btn('sqU','↑',k,`aria-label="Subir: ${t}"${off(!i)}`)}${btn('sqD','↓',k,`aria-label="Bajar: ${t}"${off(i===o.length-1)}`)}${btn('sqX','✕',k,`aria-label="Quitar: ${t}"`)}</span></li>`};
  return`<h2>Secuencia propia</h2>${pickCard(U,ids)}${nofB()}
  <h3>${o.length?`Tu orden: ${o.length} de ${all.length} pasos`:'Tu orden está vacío'}</h3>${o.length?`<ol class="ord">${o.map(row).join('')}</ol>`:'<p>Ponlas en orden una por una, o empieza con un orden hecho y muévelo a tu gusto.</p>'}
  <label class="f">${lbl('Empezar con el orden')}<select id="sqF" data-sq><option value="">Elegir…</option>${Object.entries(MODES).filter(([k])=>k!=='own'&&k!=='free'&&(k!=='col'||S.cols.length>1)).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label>
  ${miss.length?`<h3>Falta ordenar</h3><p class="mut">Lo que dejes sin ordenar irá al final.</p><div class="list">${miss.map(k=>btn('sqA',by.has(k)?uRow(by.get(k),ids):'Fijar el mueble a la pared',k)).join('')}</div>`:''}
  <div class="row">${btn('sqOk','Listo','','class="big"')}${o.length?btn('sqV','Vaciar'):''}</div>${say()}`;
}
function pFree(){ // sin orden: números y avance
  const U=unitsOf(S,R),ids=pids(J.cur),ok=new Set(S.seq.ok),L=U.slice().sort((a,b)=>ok.has(a.id)-ok.has(b.id)||'LRPZTSVFXDQWBO'.indexOf(a.kind)-'LRPZTSVFXDQWBO'.indexOf(b.kind)),n=U.filter(u=>ok.has(u.id)).length;
  return`<h2>${n} de ${U.length} colocadas</h2><div class="bar" role="img" aria-label="${n} de ${U.length} colocadas"><i style="width:${n/U.length*100}%"></i></div>${n===U.length?`<p>Mueble completo.${S.q>1?' Reinicia para armar el siguiente igual.':''}</p>`:pickCard(U,ids)}${nofB()}
  <div class="list chk">${L.map(u=>btn(ok.has(u.id)?'okX':'okA',`<span>${uRow(u,ids)}</span><i>${ok.has(u.id)?'Colocada':'Marcar'}</i>`,u.id,`class="${ok.has(u.id)?'ok':''}"`)).join('')}</div>
  ${n?`<div class="row">${btn('okV','Reiniciar las marcas')}</div>`:''}`;
}
function pArm(){
  const A=stepsOf(J.cur),st=A[stp],ids=pids(J.cur),R_=RS[J.cur],use=st?[...new Set(R_.boxes.filter(b=>b.k&&inS(st,b)).map(b=>b.k))]:[...ids.keys()],cnt=k=>st?R_.boxes.filter(b=>b.k===k&&inS(st,b)).length:ids.get(k).q/S.q;
  const chips=`<div class="chips" role="group" aria-label="Muebles del proyecto">${J.items.map((s,i)=>btn('armI',esc(named(i)),i,`aria-pressed="${i===J.cur}"`)).join('')}</div>`;if(seqOf(S)!=='own')sed=false;if(sed)return chips+pOwn();
  return chips+`${wk||st||isFree()?'':pSeq()}${isFree()&&!st?pFree()+(wk?'':pSeq()):`
  <div class="row nav3">${btn('stepB','Anterior','',off(stp<0))}<b>${st?`Paso ${stp+1} de ${A.length}`:'Mueble completo'}</b>${btn('stepF',st?'Siguiente':'Empezar','',`class="big"${off(stp===A.length-1)}`)}</div>
  ${st&&recP?`<p class="mut">Orden recomendado, solo como guía: este mueble está en modo libre.</p><div class="row">${btn('stepG','Volver al modo libre',-1)}</div>`:''}<h2>${st?esc(st.t):`Armar ${esc(S.name)}`}</h2>${st?`<ul class="steps">${[...(st.w||[]),...st.tx].map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:`<p>${A.length} pasos${S.q>1?`. Hay que armar ${S.q} iguales`:''}. El número de cada pieza es el de la lista de cortes y el de su etiqueta. Toca una pieza en el 3D para ver cuál es.</p>`}
  ${use.length?`<h3>${st?.box?'Piezas de este paso, por cajón':st?'Piezas de este paso':'Todas las piezas'}</h3><table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${use.map(k=>{const p=ids.get(k);return`<tr><td><b class="num">${p.id}</b></td><td>${p.name}</td><td class="n">${cnt(k)}</td><td class="n">${mm(p.cL)} × ${mm(p.cA)}</td></tr>`}).join('')}</tbody></table>`:''}
  <h3>Pasos</h3>${(G=>G.map(([t,a],n)=>`${t?`<h4 class="stg">${n+1}. ${t==='Cajones'?'Armado de los cajones':t==='Montaje'?'Montaje en el mueble':'Armado del cuerpo'}</h4>`:''}<div class="list">${A.slice(a,G[n+1]?.[1]).map((x,k)=>btn('stepG',`${a+k+1}. ${esc(x.t)}`,a+k,`aria-pressed="${a+k===stp}"`)).join('')}</div>`).join(''))(stages(A)||[['',0]])}`}
  ${wk&&(!st||stp===A.length-1)?armList():''}<h2>Guía de armado</h2>${canSave()?`<p class="mut">Un dibujo por paso con los números, las instrucciones y las piezas. Si cambias el diseño, los números pueden cambiar: imprime otra vez la guía y las etiquetas.</p><div class="row">${btn('armPdf','Ver guía de este mueble (PDF)','1','class="big"')}${J.items.length>1?btn('armPdf','Ver guía de todos los muebles (PDF)','*'):''}</div>`:noSave}${wk?'':say()}`;
}
// ---------- Taller ----------
const sw=m=>`style="background-color:${m.color}${m.tex?`;background-image:url(${m.tex})`:''}"`,used=i=>[J,...Object.values(saved)].some(j=>j.items.some(s=>s.cb===i||s.cf===i||s.cl===i||s.xp?.some(p=>p.m===i)));
const SHEETS=['2440x1220','2440x1830','2440x2150','2500x1830','2750x1830','2800x2070'];
const board=p=>{const[o]=ref(p+'.SL'),v=o.SL+'x'+o.SA;return`<label class="f">${lbl('Tamaño del tablero')}<select id="${id(p+'.size')}" data-p="${p}.size">${[...new Set([...SHEETS,v])].map(x=>`<option value="${x}"${x===v?' selected':''}>${x.replace('x',' × ')}</option>`).join('')}</select></label>${num(p+'.SL','Largo del tablero (mm)',p[0]==='M'&&o.veta?o.SL<o.SA?'Ojo: es menor que el ancho. La veta va con el largo':'En el sentido de la veta':'')}${num(p+'.SA','Ancho del tablero (mm)')}${num(p+'.price','Precio por tablero')}`};
const matEd=m=>`<div class="box"><div class="sw big" id="swbig" ${sw(m)}></div>
  ${txt(`M.${m.id}.name`,'Nombre')}<label class="f">${lbl('Color',m.tex?'Se toma de la textura. Se ve en el plano de corte y en el presupuesto':'')}<input type="color" id="${id(`M.${m.id}.color`)}" data-p="M.${m.id}.color" data-t value="${m.color}"></label>
  <div class="row">${btn('tex',m.tex?'Cambiar textura':'Cargar textura',m.id,'class="big"')}${m.tex?btn('turn','Girar textura',m.id)+btn('notex','Quitar textura',m.id):''}</div>
  <p class="mut">${m.tex?'Las líneas de la veta deben verse de arriba abajo en la imagen. Si no, gírala.':'Usa una foto del tablero tomada de frente, con luz pareja y la veta de arriba abajo.'}</p>
  ${m.tex?num(`M.${m.id}.tw`,'Ancho real de la imagen (mm)','Cuánto tablero se ve en la foto, de lado a lado'):''}
  ${chk(`M.${m.id}.veta`,'Tiene veta','Va a lo largo del tablero; las piezas no se giran al cortar')}${board('M.'+m.id)}
  <div class="row">${btn('delM','Quitar melamina',m.id,off(G.mats.length<2||used(m.id)))}${btn('ed','Listo',m.id)}</div>${used(m.id)?'<p class="mut">Está en uso en un proyecto, por eso no se puede quitar.</p>':''}</div>`;
let eh=null;
const usedH=i=>G.hw.hinge===i||[J,...Object.values(saved)].some(j=>j.items.some(s=>s.cols.some(c=>c.zones.some(q=>q.hg===i))));
const hingeEd=h=>{const p='H.'+h.id;return`<div class="box">${txt(p+'.name','Nombre o modelo','Por ejemplo, la marca y la referencia')}${num(p+'.ang','Ángulo de apertura (grados)')}${pick(p+'.cup','Cazoleta',[[35,'35 mm'],[26,'26 mm']])}${num(p+'.tmin','Puerta desde (mm de espesor)')}${num(p+'.tmax','Puerta hasta (mm de espesor)')}
  ${chk(p+'.soft','Cierre suave')}${chk(p+'.push','Se abre empujando','Quita las agarraderas y suma un pulsador por hoja')}${chk(p+'.zero','Protrusión cero','Al abrirse, la puerta despeja el hueco: los cajones interiores van sin suplemento, salvo junto a otra puerta o cajón')}${num(p+'.price','Precio por unidad')}
  <div class="row">${btn('delH','Quitar bisagra',h.id,off(G.hinges.length<2||usedH(h.id)))}${btn('eh','Listo',h.id)}</div>${usedH(h.id)?'<p class="mut">Está en uso, por eso no se puede quitar.</p>':''}</div>`};
const hdesc=h=>`${h.ang}°, puertas de ${h.tmin} a ${h.tmax} mm${h.soft?', cierre suave':''}${h.push?', sin agarradera':''}${h.zero?', protrusión cero':''}`;
// ---------- Logo y marca de agua de los PDF ----------
const WMA=[0,.07,.13,.22]; // opacidad: no, suave, media, fuerte
let WMC=null; // {k: logo del que sale, d, w, h}
// Logo para guardar: si es claro y sin fondo, se le pone uno oscuro para que se vea en papel blanco
function logoJpeg(img,w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0,w,h);const p=x.getImageData(0,0,w,h).data;let a=0,l=0,n=w*h;
  for(let i=0;i<p.length;i+=4){a+=p[i+3];l+=p[i+3]*(p[i]*.3+p[i+1]*.59+p[i+2]*.11)}
  x.globalCompositeOperation='destination-over';x.fillStyle=a/255/n<.95&&a&&l/a>205?'#141a33':'#fff';x.fillRect(0,0,w,h);return c.toDataURL('image/jpeg',.9);
}
// Tinta del logo sobre blanco y sin márgenes: se quita el fondo de color y lo muy claro se oscurece
async function wmark(){
  const g=G.biz.logo;if(!g)return null;if(WMC?.k===g.d)return WMC;
  const im=new Image();im.src=g.d;await im.decode();const w=g.w,h=g.h,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const D=x.getImageData(0,0,w,h),p=D.data;
  const at=(X,Y)=>{const i=(clamp(Y,[0,h-1])*w+clamp(X,[0,w-1]))*4;return[p[i],p[i+1],p[i+2]]},far=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2])),K=[at(1,1),at(w-2,1),at(1,h-2),at(w-2,h-2)],bg=K[0],flat=K.every(q=>far(q,bg)<28);
  let s=0,m=0,x0=w,x1=-1,y0=h,y1=-1;const T=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){const q=[p[i*4],p[i*4+1],p[i*4+2]],t=T[i]=flat?clamp((far(q,bg)-14)/50,[0,1]):1;s+=t;m+=t*(q[0]*.3+q[1]*.59+q[2]*.11);if(t>.3){const X=i%w,Y=i/w|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}}
  if(x1<0)return null;const f=s&&m/s>150?90/(m/s):1;
  for(let i=0;i<w*h;i++)for(let j=0;j<3;j++)p[i*4+j]=255*(1-T[i])+p[i*4+j]*f*T[i];
  x.putImageData(D,0,0);const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);
  return WMC={k:g.d,d:o.toDataURL('image/jpeg',.88),w:o.width,h:o.height};
}
function pLogo(){
  const g=G.biz.logo,a=WMA[G.biz.wm];if(g&&WMC?.k!==g.d)wmark().then(m=>{const e=$('wmi');if(m&&e)e.src=m.d}).catch(()=>{});
  return`${g?`<img src="${g.d}" alt="Logo del taller" class="lgo">`:'<p class="mut">Carga el logo de tu carpintería en JPG o PNG. Saldrá en el presupuesto y como marca de agua en todos los PDF.</p>'}
  <div class="row">${btn('logo',g?'Cambiar logo':'Cargar logo','',g?'':'class="big"')}${g?btn('nologo','Quitar logo'):''}</div>
  ${g?`<div class="f w">${lbl('Marca de agua en los PDF','El logo en diagonal, en todas las páginas')}${seg('wm',[[0,'No'],[1,'Suave'],[2,'Media'],[3,'Fuerte']],G.biz.wm)}</div><div class="wmp" aria-hidden="true">${'<i></i>'.repeat(9)}${a?`<img id="wmi" src="${WMC?.k===g.d?WMC.d:g.d}" style="opacity:${a}" alt="">`:''}</div>`:''}`;
}
const SHOP=[['def','Proyectos nuevos'],['mats','Melaminas y fondo'],['prec','Precios de materiales'],['ret','Retazos'],['puer','Puertas y frentes'],['hin','Bisagras'],['caj','Cajones y correderas'],['rep','Repisas móviles'],['cut','Sierra y canto'],['pin','Candado de precios'],['gan','Mano de obra y ganancia'],['logo','Logo y marca de agua'],['biz','Datos, moneda y condiciones'],['copia','Copia de seguridad'],['ver','Versión y actualizaciones']];
let shopFrom='h',shopDs='m'; // h: se abrió desde el inicio; si no, la pestaña del diseño a la que se vuelve
function goShop(i,from){if(pinLk()&&['prec','gan','copia'].includes(i))return pinAsk();if(i==='pin'){pinM='';pinF=false}pg='shop';shopFrom=from;shopDs=ds;for(const[k]of SHOP)OPEN[k]=k===i;setTab('g');if(from==='h')edit();requestAnimationFrame(()=>{const e=$('s-'+i),p=$('panel');if(e)p.scrollTop+=e.getBoundingClientRect().top-p.getBoundingClientRect().top-72})}
function leaveShop(){if(shopFrom==='h'){location.hash='inicio';showHome(true);return}ds=shopDs;setTab(shopFrom)}
// Materiales sin precio que este proyecto necesita
function noPrice(C){
  const t=C.tot;return[...new Set(C.boards.filter(x=>x.n&&!x.price).map(x=>x.mat==='fondo'?'tablero de fondo':`tablero de ${M(x.mat).name}`)),t.edge&&!G.pr.c&&'canto',...new Set(Object.keys(t.ht).map(k=>HG(k.split('|')[0])).filter(h=>!h.price).map(h=>`bisagra ${h.name}`)),t.push&&!G.pr.e&&'pulsador de apertura',t.lift&&!G.pr.l&&'pistón o elevador',t.stay&&!G.pr.b&&'compás con freno',C.nslide&&!G.pr.s&&'correderas',t.pull&&!G.pr.j&&'agarraderas',t.rod&&!G.pr.r&&'barra con soportes',t.ls&&!G.pr.p&&'patas'].filter(Boolean);
}
const dfl=()=>JSON.stringify(G.def)!==JSON.stringify(newG().def);
function pDef(){
  const d=G.def,g=(k,t,L,s='')=>`<div class="f w">${lbl(t,s)}${seg('df',L.map(([v,n])=>[k+'|'+v,n]),k+'|'+d[k])}</div>`;
  return`<p class="mut">Con estos valores empieza cada proyecto nuevo. Los que ya tienes no cambian, y en cada diseño puedes poner otros. Un mueble que agregues a un proyecto copia los espesores, colores y armado del que tengas abierto.</p>
  <h3>Materiales</h3>${pick('D.cb','Cuerpo',[['','La de cada modelo'],...mats()])}${pick('D.cf','Puertas y frentes',[['','La de cada modelo'],...mats()])}${num('D.t','Espesor del tablero (mm)')}
  <h3>Fondo</h3>${g('fo','Usar fondo',[['true','Con fondo'],['false','Sin fondo']])}${d.fo?g('bk','Posición',[['out','Por fuera'],['in','Por dentro']])+chk('D.bg','Mismo espesor que lo demás','El fondo sale de la misma melamina del cuerpo'):''}${num('D.b',d.fo&&!d.bg?'Espesor del fondo (mm)':'Base de los cajones (mm)',d.fo&&!d.bg?'También el de la base de los cajones':'Espesor del tablero delgado')}
  <h3>Apoyo en el piso</h3>${g('sup','Apoyo',[['','Cada modelo'],['z','Zócalo'],['p','Patas'],['n','Nada']],'Los muebles colgados no cambian')}${d.sup==='p'?num('D.ph','Alto de las patas (mm)','El alto total del mueble se mantiene'):d.sup==='n'?'':num('D.z','Alto del zócalo (mm)','Vacío = el de cada modelo')}
  <h3>Armado</h3>${g('top','Techo',[['in','Entre los costados'],['over','Encima']])}${g('bot','Base',[['in','Entre los costados'],['under','Debajo']])}${g('dl','Laterales de los cajones',[['out','Por fuera'],['in','Por dentro']])}${g('db','Base de los cajones',[['out','Por debajo'],['in','Por dentro']])}
  <h3>Puertas y cajones</h3>${g('hs','Cómo se abren',[['','Agarradera'],['g','Hueco para la mano'],['p','Al empujar']])}${g('sc','Cierre de los cajones',[['','Como las puertas'],['y','Suave'],['n','Normal']])}<p class="mut">La posición de las puertas, las luces y la bisagra que usas normalmente están más abajo, en Herrajes y holguras.</p>
  <h3>Medidas al empezar desde cero</h3>${num('D.W','Ancho (mm)')}${num('D.H','Alto (mm)')}${num('D.D','Profundidad (mm)')}
  <div class="row">${btn('dfR','Volver a los valores de fábrica','',off(!dfl()))}</div>`;
}
function pShop(){
  const H=G.hw;
  return`<div class="shopb">${btn('shopB',shopFrom==='h'?'← Inicio':'← Volver al diseño')}<h1>Ajustes del taller</h1></div><p class="mut">Valen para todos tus proyectos, también los que ya tienes, salvo los de Proyectos nuevos. Lo que cambia de un trabajo a otro se elige dentro de cada diseño.</p>${say()}<h2>Al empezar</h2>${sec('def','Proyectos nuevos',pDef())}<h2>Materiales</h2>${sec('mats','Melaminas y fondo',`<p class="mut">Toca una para cambiar su nombre, color, textura, tablero o precio.</p>
  ${G.mats.map(m=>`<button class="mat" data-a="ed" data-v="${m.id}" aria-expanded="${em===m.id}"><span class="sw" ${sw(m)}></span><span>${esc(m.name)}<br><span class="mut" style="font-weight:400">${m.tex?'Con textura, ':''}${m.SL} × ${m.SA}</span></span><span class="mut">${em===m.id?'Cerrar':'Editar'}</span></button>${em===m.id?matEd(m):''}`).join('')}
  <div class="row">${btn('addM','+ Añadir melamina','','class="big"')}</div>
  <h3>Tablero de fondo</h3>${board('G.fondo')}`)}
  ${pinLk()?'':sec('prec','Precios de materiales',`<h3>Tableros, por pieza entera</h3>${G.mats.map(m=>num(`M.${m.id}.price`,esc(m.name),`${m.SL} × ${m.SA} mm`)).join('')}${num('G.fondo.price','Fondo',`${G.fondo.SL} × ${G.fondo.SA} mm`)}
  <h3>Bisagras, por unidad</h3>${G.hinges.map(h=>num(`H.${h.id}.price`,esc(h.name))).join('')}
  <h3>Lo demás</h3>${num('G.pr.c','Canto','Por metro')}${num('G.pr.s','Correderas','Por par')}${num('G.pr.j','Agarradera','Por unidad')}${num('G.pr.e','Pulsador de apertura','Por unidad')}${num('G.pr.l','Pistón o elevador','Por unidad')}${num('G.pr.b','Compás con freno','Por unidad')}${num('G.pr.r','Barra con soportes','Por unidad')}${num('G.pr.p','Pata','Por unidad, con sus tornillos')}${num('G.pr.x','Tornillería y varios','Por mueble')}`)}
  ${sec('ret','Retazos',`<p class="mut">El plano de corte los usa antes de abrir un tablero nuevo.</p>
  ${G.off.map((o,i)=>`<div class="f"><span>${mm(o.l)} × ${mm(o.a)}${o.q>1?` (${o.q})`:''}<small>${o.mat==='fondo'?'Fondo':esc(M(o.mat).name)} ${o.t} mm</small></span>${btn('delO','Quitar',i)}</div>`).join('')||'<p>Todavía no hay retazos.</p>'}
  <div class="box"><label class="f">${lbl('Material')}<select id="o-mat">${[...mats(),['fondo','Fondo']].map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('')}</select></label>
  ${[['t','Espesor (mm)',18],['l','Largo, en el sentido de la veta (mm)',''],['a','Ancho (mm)',''],['q','Cantidad',1]].map(([k,l,v])=>`<label class="f">${lbl(l)}<input type="text" inputmode="numeric" autocomplete="off" id="o-${k}" value="${v}"></label>`).join('')}<div class="row">${btn('addO','Añadir retazo')}</div></div>
  ${num('G.cut.minL','Guardar sobrantes desde (mm de largo)')}${num('G.cut.minA','y desde (mm de ancho)')}`)}
  <h2>Herrajes y holguras</h2>${sec('puer','Puertas y frentes',`${pick('G.hw.door','Posición',[['over','Por fuera del cuerpo'],['inset','Dentro del cuerpo']],'La que usan los muebles sin una propia')}${num('G.hw.gap','Luz entre puertas (mm)')}${num('G.hw.gapc','Luz entre cajones (mm)')}${num('G.hw.gapm','Luz entre cajón y puerta (mm)','Cuando uno va encima del otro')}<p class="mut">Cada mueble puede llevar otra posición y otras luces, en Diseño.</p>`)}
  ${sec('hin','Bisagras',`<p class="mut">Son bisagras de cazoleta con valores orientativos. Ajústalos con la ficha de la tuya, o añade tus modelos.</p>
  ${pick('G.hw.hinge','La que usas normalmente',G.hinges.map(h=>[h.id,h.name]),'En cada puerta puedes elegir otra')}
  ${G.hinges.map(h=>`<button class="mat" style="grid-template-columns:minmax(0,1fr) auto" data-a="eh" data-v="${h.id}" aria-expanded="${eh===h.id}"><span>${esc(h.name)}<br><span class="mut" style="font-weight:400">${hdesc(h)}</span></span><span class="mut">${eh===h.id?'Cerrar':'Editar'}</span></button>${eh===h.id?hingeEd(h):''}`).join('')}
  <div class="row">${btn('addH','+ Añadir bisagra')}</div>`)}
  ${sec('caj','Cajones y correderas',`${num('G.hw.rail','Ancho del riel (mm)','Por lado. Lo estándar es 12,7 (½ pulgada). La caja mide el hueco menos dos rieles')}${txt('G.hw.lens','Largos de corredera que usas (mm)','Separados por comas')}${num('G.hw.rear','Espacio libre detrás del cajón (mm)')}${num('G.hw.sup','Tiras de suplemento','Capas de melamina junto a la bisagra, para cajones detrás de puertas')}`)}
  ${sec('rep','Repisas móviles',`${num('G.hw.shelf','Holgura (mm)','Total, sumando los dos lados')}${num('G.hw.back','Retiro (mm)','Lo que queda más atrás que el borde')}`)}
  ${sec('cut','Sierra y canto',`${num('G.cut.kerf','Ancho de la sierra (mm)')}${num('G.cut.trim','Refilado del borde (mm)')}${pick('G.cut.canto','Descontar canto',[[0,'No (canto delgado)'],[1,'1 mm'],[2,'2 mm']])}`)}
  <h2>Tu negocio</h2>${sec('pin','Candado de precios',pPin())}${pinLk()?'':sec('gan','Mano de obra y ganancia',`${num('G.biz.rate','Precio por hora')}${num('G.biz.margin','Ganancia sobre el costo (%)')}<p class="mut">Un proyecto puede llevar otros valores, en Precio.</p>`)}${sec('logo','Logo y marca de agua',pLogo())}${sec('biz','Datos, moneda y condiciones',`${txt('G.biz.name','Nombre del taller')}${txt('G.biz.info','Dirección y contacto','',1)}${txt('G.biz.cur','Moneda','',0,'CHF, €, S/…')}${txt('G.biz.taxn','Nombre del impuesto')}${num('G.biz.tax','Impuesto (%)','0 = no aparece')}${num('G.biz.valid','Días de validez')}${txt('G.biz.terms','Condiciones','Forma de pago, plazo, garantía',1)}`)}
  ${canSave()&&!pinLk()?`<h2>Tus datos</h2>`:''}${canSave()&&!pinLk()?sec('copia','Copia de seguridad',`<p class="mut">Guarda melaminas, texturas, herrajes, retazos y proyectos en un archivo.</p><div class="row">${btn('backup','Descargar copia')}${btn('imp','Restaurar copia')}</div>`):''}
  ${sec('ver','Versión y actualizaciones',`<p><b>Versión ${APP}</b></p><p class="mut">Última actualización: ${new Date(VERSION).toLocaleString('es',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}</p><p>${navigator.serviceWorker?.controller?'Guardada en este dispositivo: funciona sin internet.':'Todavía no está guardada para usarla sin internet. Déjala abierta un momento con conexión.'}</p><div class="row">${newV?btn('apply','Aplicar actualización','','class="big"'):btn('upd','Buscar actualizaciones')}</div>${newV?`<p>${news[0]?`La versión ${esc(news[0].v)} está lista.`:'Hay una versión nueva lista.'} Se aplica solo cuando la confirmes.</p>${news.length?`<ul>${news.flatMap(x=>x.c).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}`:''}<p class="mut" role="status" id="updmsg"></p>
  ${prevV?back?`<div class="box"><p>¿Volver a la versión ${esc(prevV.v)}? Tus diseños se conservan, pero lo que hayas usado de las funciones nuevas puede perderse. Descarga antes una copia.</p><div class="row">${btn('goback','Volver a esa versión')}${btn('noback','Cancelar')}</div></div>`:`<div class="row">${btn('askback',`Volver a la versión ${esc(prevV.v)}`)}</div>`:''}
  ${HIST.length?`<details><summary style="padding:12px 0;font-weight:600;cursor:pointer">Historial de cambios</summary>${HIST.map(x=>`<p style="margin-bottom:0"><b>${esc(x.v)}</b> <span class="mut">${/^\d{4}-\d\d-\d\d$/.test(x.f)?new Date(x.f+'T12:00').toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}):''}</span></p><ul style="margin:4px 0 12px">${x.c.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>`:''}`)}`;
}
// Al redibujar, el navegador avisa del campo que se va; lo escrito ya se aplicó y el campo puede ser de algo que ya no existe
let redraw=false;window.addEventListener('change',e=>{if(redraw)e.stopImmediatePropagation()},true);
function panel(){
  J.items.forEach(xpBake);
  syncMode();cutView();pinBody();
  document.body.classList.toggle('wide','pcth'.includes(tab));
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===(tab==='t'?'c':tab)));
  const p=$('panel'),y=p.scrollTop,cx=[...p.querySelectorAll('.chips')].map(c=>c.scrollLeft),ht=({h:pFind,d:pDesign,m:()=>wk?pWork():`${sub('ms',[['a','Armar'],['u','Colocar'],['q','Equipo']],ms)}`+(ms==='a'?pArm():ms==='q'?pCrew():pMon()),c:pCuts,t:pSheets,p:pCost,g:()=>pg==='team'?pTeam():pShop()})[tab]();redraw=true;try{p.innerHTML=ht}finally{redraw=false}
  const sh=tab==='g';if(document.body.classList.contains('atshop')!==sh){document.body.classList.toggle('atshop',sh);if(!sh){syncView();draw();if(is3){size3();build3()}}}p.scrollTop=y;headY();p.querySelectorAll('.chips').forEach((c,i)=>{c.scrollLeft=cx[i]||0});showChip();$('name').value=nameJ()?J.name:S.name;$('name').setAttribute('aria-label',nameJ()?'Nombre del proyecto':'Nombre del mueble');btns();if(T&&is3)dims3();
}
// El mueble elegido queda a la vista en su fila
let chipK='';function showChip(){const k=tab+J.key+J.cur+(ds==='l');if(k===chipK)return;chipK=k;for(const b of $('panel').querySelectorAll('.dhead .chips [aria-pressed=true]')){const c=b.parentElement,x=b.offsetLeft-c.offsetLeft;if(x<c.scrollLeft||x+b.offsetWidth>c.scrollLeft+c.clientWidth)c.scrollLeft=x-20}}
// Actualiza resultados sin redibujar los campos, para no perder el foco al escribir.
// No vuelve a crear botones si nada cambió: se perdería el toque que se está haciendo
const same=(i,f)=>{const e=$(i);if(!e)return;const t=document.createElement('template');t.innerHTML=f();if(t.innerHTML!==e.innerHTML)e.innerHTML=t.innerHTML};
function live(){
  for(const e of $('panel').querySelectorAll('[data-sum]'))e.textContent=SUM[e.dataset.sum]();if(isSet())monLive();same('fit',fitH);if(aj&&$('ajb'))same('ajb',ajBody);if(room()){same('rplan',planSVG);same('rfree',freeH);same('rwarn',()=>warnL(roomWarns()));same('rfix',tapaH);if(J.mon.ct)same('ctinfo',topInfo)}
  if($('warns')){$('warns').innerHTML=warnE();$('tips').innerHTML=warnT()}if(tab==='p'&&!pinLk()&&$('out'))$('out').innerHTML=costOut();
  const z=zone();if($('i-q-h')){$('i-q-h').placeholder=z.h;$('i-c-w').placeholder=R.cols[sel.c].w;z.pos?.forEach((p,i)=>{const e=$('i-q-sp-'+i);if(e&&e!==document.activeElement)e.value=Math.round(p)});}if($('linfo'))$('linfo').textContent=linfo();if($('skinfo')){$('skinfo').textContent=skI();$('i-S-skx').placeholder=Math.round(R.sink?.x||0)}if($('pinfo')){$('pinfo').textContent=pinfo();$('i-S-pn').placeholder=R.hw.leg}if($('tinfo')){const q=cur()[1],b=fronts()[0];if(b){const h=handle(b,S.H);$('tinfo').textContent=tinfo();for(const[k,v]of[['tx',h.cx],['ty',h.cy]]){const e=$('i-q-'+k);e.placeholder=Math.round(v);if(e!==document.activeElement)e.value=q[k]||''}for(const e of $('panel').querySelectorAll('[data-a=tp],[data-a=tq]')){const y=e.dataset.a==='tp';e.setAttribute('aria-pressed',!(y?q.ty:q.tx)&&e.dataset.v===(q[e.dataset.a]||(y?q.k==='drawer'?'m':'':'c')))}const n=$('panel').querySelector('[data-a=trNo]');if(n)n.disabled=!hasTr(q)}}if($('binfo'))$('binfo').textContent=boxInfo();if($('hinfo')){$('hinfo').textContent=hinfo(z).replace(/&\w+;/g,'');$('i-q-hn').placeholder=z.hn}if($('i-q-ih'))$('i-q-ih').placeholder=z.ih
}

// ---------- Archivos ----------
const fname=s=>(s.normalize('NFD').replace(/[^\w -]/g,'').trim()||'proyecto'),today=()=>new Date().toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'});
async function give(filename,data){
  const type=filename.endsWith('.pdf')?'application/pdf':filename.endsWith('.csv')?'text/csv':'application/json',file=new File([data],filename,{type});
  // En teléfonos y tabletas se abre el menú de compartir y guardar
  if(!dl&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});note='Archivo listo.';panel();return true}catch(e){if(e.name==='AbortError'){note='';panel();return}}}
  try{if(dl)await dl.save({filename,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}note='Archivo listo.';panel();return true}
  catch(e){note=e?.code==='host_unavailable'?'Esta app no puede guardar archivos. Abre la página en un navegador.':e?.code==='declined'?'No se descargó el archivo.':'No se pudo descargar. Vuelve a intentarlo.'}panel()}
const list=sep=>{const{Q}=plan(),q=v=>sep===';'?`"${String(v).replace(/^([=+@-])/,"'$1").replace(/"/g,'""')}"`:String(v).replace(/[\t\n]/g,' ');return[['N.º','Mueble','Pieza','Material','Espesor mm','Cantidad','Largo mm','Ancho mm','Cantos largos','Cantos anchos',...(Q.parts.some(p=>p.nt)?['Nota']:[])],...Q.parts.map(p=>[p.id,named(p.it),p.name,p.mat==='fondo'?'Fondo':M(p.mat).name,p.th,p.q,mm(p.cL),mm(p.cA),p.el,p.ea,...(Q.parts.some(x=>x.nt)?[p.nt||'']:[])])].map(r=>r.map(q).join(sep)).join('\n')};
function labelsPdf(){
  const{Q}=plan(),a4=lab==='a4',W=a4?70:80,H=a4?37:50,d=new Pdf(a4?210:80,a4?297:50),s=a4?1:1.2;let i=0;
  for(const p of Q.parts)for(let c=1;c<=p.q;c++,i++){
    const n=a4?i%24:0;if(i&&!n)d.page();const x=a4?(n%3)*70+5:5,y=a4?Math.floor(n/3)*37+4:5,w=W-10,tx=w-20*s;((d.cells??=[])[d.pages.length-1]??=[]).push({x:x-5,y:a4?y-4:0,w:W,h:H});
    d.text(x,y+5*s,`N.º ${p.id}`,14*s,{b:true});d.text(x+w,y+5*s,`${c} de ${p.q}`,9*s,{align:'r'});
    const fs=(d.width(p.name,10,true)*s>tx?8.2:10)*s;d.text(x,y+11*s,d.fit(p.name,fs,true,tx),fs,{b:true});d.text(x,y+17*s,`${mm(p.cL)} × ${mm(p.cA)} mm`,12*s,{b:true});
    d.text(x,y+21.5*s,d.fit(`${p.mat==='fondo'?'Fondo':M(p.mat).name} ${p.th} mm`,8*s,false,tx),8*s);d.text(x,y+25.2*s,edges(p).replace(/^./,z=>z.toUpperCase()),8*s);
    d.text(x,y+29*s,d.fit(`${J.mon.pl.length>1?p.cd?p.cd:codes(p.it)[Math.ceil(c/(p.q/J.items[p.it].q))-1]+' ':''}${J.items[p.it].name}, ${J.name}`,7.5*s,false,w),7.5*s,{color:'#565d78'});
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
    const k=Math.min(273/s.L,174/s.A),X=12,Yy=26,c=g.mat==='fondo'?FONDO:M(g.mat).color,ink=dark(c)?'#ffffff':'#141a33',vt=vetaM(g),vc=mix(c,ink,.22);d.rect(X,Yy,s.L*k,s.A*k,{fill:'#f1f2f8',stroke:'#141a33',lw:.3});
    for(const p of s.put){const w=p.l*k,h=p.a*k;d.rect(X+p.x*k,Yy+p.y*k,w,h,{fill:c,stroke:'#141a33',lw:.25});if(vt)for(let y=2.2;y<h-1;y+=3.2)d.line(X+p.x*k+.8,Yy+p.y*k+y,X+p.x*k+w-.8,Yy+p.y*k+y,.15,vc);const f=Math.max(4,Math.min(13,h*2,w*1.2)),cx=X+(p.x+p.l/2)*k,cy=Yy+(p.y+p.a/2)*k,two=w>24&&h>10;
      if(vt){const tw=two?24:String(p.id).length*f*.22+1.2,th=two?10:f*.36+.8;d.rect(cx-tw/2,two?cy-5:cy+f*.12-f*.27-.4,tw,th,{fill:c})}
      d.text(cx,cy+(two?-.5:f*.12),String(p.id),f,{b:true,align:'c',color:ink});if(two)d.text(cx,cy+4,`${mm(p.l)} × ${mm(p.a)}`,8,{align:'c',color:ink})}
    if(g.mat!=='fondo'){const y=Yy+s.A*k+4.5;if(vt){d.line(X,y-1.1,X+22,y-1.1,.4);for(const[a,b]of[[X,2.4],[X+22,-2.4]])for(const e of[-1.4,1.4])d.line(a,y-1.1,a+b,y-1.1+e,.4);d.text(X+25,y,'Veta a lo largo del tablero. No girar ninguna pieza.',9,{b:true})}else d.text(X,y,'Sin veta: las piezas se pueden girar.',9,{color:'#565d78'})}
    {const N=Q.parts.filter(p=>p.nt&&s.put.some(q=>q.id===p.id)).map(p=>`Pieza ${p.id}: ${p.nt}`);if(N.length)d.text(X,Yy+s.A*k+8.7,d.fit(`Después de cortar. ${N.join('. ')}.`,8,true,285-X),8,{b:true})}
    for(const r of s.rest){d.rect(X+r.x*k+.6,Yy+r.y*k+.6,r.l*k-1.2,r.a*k-1.2,{stroke:'#3558cc',lw:.4,dash:true});if(r.l*k>24&&r.a*k>6)d.text(X+(r.x+r.l/2)*k,Yy+(r.y+r.a/2)*k+1,`Sobra ${r.l} × ${r.a}`,8,{align:'c',color:'#3558cc'})}
    const q=cutQ(s);if(q){
      for(const b of q.blocks)for(const e of b.cuts)d.line(X+e.x1*k,Yy+e.y1*k,X+e.x2*k,Yy+e.y2*k,.45,'#c22a1f');
      for(const e of cutTags(q,2.5/k)){const z=String(e.n),w=Math.max(4.4,d.width(z,8,true)+1.6);d.rect(X+e.x*k-w/2,Yy+e.y*k-2.1,w,4.2,{fill:'#ffd23f',stroke:'#141a33',lw:.2});d.text(X+e.x*k,Yy+e.y*k+1,z,8,{b:true,align:'c'})}
      const tt=`${nameOf(g)}, ${s.off?'retazo':`tablero ${i} de ${n}`}`;let col=0,yy=0;
      const head=()=>{d.page();col=0;yy=34;d.text(12,14,d.fit(`Orden de cortes: ${tt}`,16,true,230),16,{b:true});d.text(285,14,`${q.n} cortes`,12,{align:'r'});
        d.text(12,20,q.t?`Antes de empezar, empareja los cuatro bordes: ${mm(q.t)} mm por lado. El tablero queda de ${mm(s.L-2*q.t)} × ${mm(s.A-2*q.t)} mm.`:'Es un retazo: revisa que sus bordes estén rectos antes de empezar.',10,{b:true});
        d.text(12,25,'La medida es la de la parte que sale, sin contar el disco. Mide siempre desde un borde recién cortado. A lo largo: en el sentido del largo del tablero.',9,{color:'#565d78'})};
      const need=h=>{if(yy+h>200){if(col){head()}else{col=1;yy=34}}};head();
      for(const b of q.blocks){const R=cutRows(b);need(17.5);const x0=()=>12+col*139;d.rect(x0(),yy-4,134,6,{fill:'#f1f2f8'});d.text(x0()+1.5,yy,d.fit(blkT(b),9.5,true,131),9.5,{b:true});yy+=7;
        for(const o of R){need(10);const x=x0();d.rect(x+.5,yy-2.6,3.4,3.4,{stroke:'#141a33',lw:.25});d.text(x+6,yy,nR(o.n),10.5,{b:true});d.text(x+25,yy,`${DIRC[o.d]}, a ${mm(o.m)} mm`,10.5,{b:true});d.text(x+25,yy+4,d.fit(o.t,8.5,false,109),8.5,{color:'#565d78'});yy+=9.5}
        yy+=2}
    }
  }}
  const dr=drillRows(Q);let y=999;for(const o of dr){if(y>190){d.page();d.text(12,14,'Perforado de puertas',16,{b:true});d.text(12,20,'Hojas: alto × ancho. Medidas en mm desde el borde inferior, o desde el izquierdo si se indica, al centro de la cazoleta. La distancia al otro borde, según la ficha.',9,{color:'#565d78'});y=32}
    d.text(12,y,`N.º ${o.id}`,12,{b:true});d.text(34,y,`${o.n} hoja${o.n>1?'s':''} de ${o.L} × ${o.A}, ${sideOf(o)}`,11);d.text(285,y,`A ${joinY(o.pos)}${fromOf(o)}`,12,{b:true,align:'r'});
    d.text(34,y+5,d.fit(`${named(o.it)}. ${HG(o.hg).name}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}`,9,false,240),9,{color:'#565d78'});d.line(12,y+8.5,285,y+8.5,.15,'#c9cddd');y+=15}
  return d.bytes();
}
// Dibujo 3D de un paso, en blanco y con números, para el PDF
function shot(i,step,W,H,noF){
  const s=J.items[i],r=RS[i],A=seqSteps(s,r),E=r.ext;P3??=new Vista3D(document.createElement('canvas'));const up=step<0&&r.sink?.up||0;P3.cv.width=W;P3.cv.height=H;P3.gl.viewport(0,0,W,H);P3.bg=[1,1,1];P3.edge=.55;
  const L=pieces(s,r,{put:b=>({x:b.x,y:b.y+(step<0?r.lg:0),z:b.z,piv:null}),inst:true,noF,ids:pids(i),steps:step<0?null:A,step}),v=[[(E.x0+E.x1)/2,(E.y1+r.lg+up)/2,E.d/2],Math.hypot(E.x1-E.x0,E.y1+r.lg+up,E.d)/2,{a:A[step]?.back?Math.PI-.6:.6,p:A[step]?.up?.7:.28,r:step>0?1.12:.95}];if(A[step]?.box){const q=boxView(r,A[step]);v[0]=q.c;v[1]=q.r;v[2].p=.5;v[2].r=.95}
  P3.build(L);P3.render(...v);return{url:P3.cv.toDataURL('image/jpeg',.82),W,H,m:marks3(P3,L,v,W,H,25)};
}
// Número de hoja en todas las páginas; se pone al final, cuando ya se sabe cuántas son
function numP(d,x,y,pre=''){const P=d.pages,O=d.ops,n=P.length;for(let i=0;i<n;i++){d.pages=[P[i]];d.ops=[O[i]];d.text(x,y,`${pre}Hoja ${i+1} de ${n}`,10,{b:true,align:'r'})}d.pages=P;d.ops=O}
function armadoPdf(list){
  const d=new Pdf(),gray='#565d78';let first=true;
  const pic=(g,x,y,w)=>{const k=w/g.W;d.image(g.url,g.W,g.H,x,y,w,g.H*k);d.rect(x,y,w,g.H*k,{stroke:'#c9cddd',lw:.2});for(const m of g.m){d.rect(x+(m.x-m.w/2)*k,y+(m.y-m.h/2)*k,m.w*k,m.h*k,{fill:'#ffd23f',stroke:'#141a33',lw:.15});d.text(x+m.x*k,y+m.y*k+25*k*.36,String(m.id),25*k*72/25.4,{b:true,align:'c'})}};
  for(const i of list){
    const s=J.items[i],r=RS[i],A=seqSteps(s,r),ids=pids(i),E=r.ext,h=r.hw,foot=()=>d.text(15,292,d.fit(`${named(i)}, ${J.name}. ${today()}`,8,false,145),8,{color:gray});if(!first)d.page();first=false;
    d.text(15,20,d.fit(`Guía de armado: ${s.name}`,18,true,180),18,{b:true});d.text(15,27,d.fit(`${J.mon.pl.length>1?codes(i).join(', ')+'. ':''}${E.x1-E.x0} × ${E.y1+r.lg} × ${Math.round(E.d)} mm${s.pat?', con patas':''}.${s.q>1?` Armar ${s.q} iguales.`:''} Secuencia: ${MODES[seqOf(s)][0].toLowerCase()}.`,11,false,180),11,{color:gray});
    pic(shot(i,-1,900,600),30,32,150);let y=139;const hs=[`unos ${h.screw} tornillos`,...Object.entries(h.ht).map(([k,n])=>{const[a,m]=k.split('|');return`${n} bisagras ${HG(a).name}, ${MOUNT[m][0]}s`}),...Object.entries(h.slide).map(([l,n])=>`${n} par${n>1?'es':''} de correderas de ${l} mm${s.sc==='y'?' con cierre suave':''}`),h.leg&&`${h.leg} patas de ${s.ph} mm`,h.ls&&`${h.ls} tornillos para las patas`,s.sk&&`una tarja de ${s.skw} × ${s.skd} mm${s.skf?' con llave':''}, cespol, desagüe y silicón`,h.pin&&`${h.pin} soportes de repisa`,h.pull&&`${h.pull} agarradera${h.pull>1?'s':''}`,h.push&&`${h.push} pulsador${h.push>1?'es':''}`,h.lift&&`${h.lift} pistón o elevador`,h.stay&&`${h.stay} compás con freno`,h.rod&&`${h.rod} barra con soportes`].filter(Boolean),hl=d.wrap(`Herrajes por mueble: ${hs.join(', ')}.`,10,180);
    for(const l of hl){d.text(15,y,l,10);y+=4.8}y+=4;
    const col=[15,32,118,140,195],head=()=>{d.text(col[0],y,'N.º',9,{color:gray});d.text(col[1],y,'Pieza',9,{color:gray});d.text(col[3],y,'Cantidad',9,{align:'r',color:gray});d.text(col[4],y,'Largo × ancho',9,{align:'r',color:gray});y+=2;d.line(15,y,195,y,.3);y+=5};head();
    for(const p of ids.values()){if(y>276){foot();d.page();y=20;head()}d.text(col[0],y,String(p.id),11,{b:true});d.text(col[1],y,p.name,10.5);d.text(col[3],y,String(p.q/s.q),10.5,{align:'r'});d.text(col[4],y,`${mm(p.cL)} × ${mm(p.cA)}`,10.5,{b:true,align:'r'});d.line(15,y+2,195,y+2,.1,'#c9cddd');y+=6}foot();
    if(seqOf(s)==='free'){ // sin orden: el interior con números y una lista para marcar
      const U=unitsOf(s,r);d.page();d.text(15,20,'Interior, sin puertas ni frentes',13,{b:true});pic(shot(i,-1,900,600,true),30,25,150);y=134;d.text(15,y,'Marca lo que vas colocando',13,{b:true});y+=8;
      for(const u of U){if(y>280){foot();d.page();y=20}d.rect(15,y-3.6,4.4,4.4,{stroke:'#141a33',lw:.3});d.text(24,y,u.ks.map(k=>ids.get(k).id).join(', '),11,{b:true});d.text(52,y,u.name+(u.at?`, ${u.at}`:''),10.5);y+=6.6}foot();
    }
    const pc=st=>st.un.length||st.box;let slot=3;A.forEach((st,n)=>{ // tres pasos por hoja, y más alto si el texto es largo
      const tx=st.tx.map(t=>d.wrap(t,9.5,pc(st)?76:180)),need=Math.max(pc(st)?70:0,14+tx.reduce((a,t)=>a+t.length*4.3+1.6,0)+(pc(st)?12:0));if(slot===3||y+need>280){if(n)foot();d.page();y=15;slot=0}
      d.text(15,y+5,`${n+1}. ${st.t}`,13,{b:true});const top=y+9;if(pc(st))pic(shot(i,n,760,560),15,top,94);let yy=top+4;const X=pc(st)?115:15;for(const t of tx){for(const l of t){d.text(X,yy,l,9.5);yy+=4.3}yy+=1.6}
      if(pc(st)){const c=new Map();for(const b of r.boxes)if(b.k&&inS(st,b))c.set(b.k,(c.get(b.k)||0)+1);if(c.size)for(const l of d.wrap('Piezas: '+[...c].map(([k,q])=>`n.º ${ids.get(k).id} (${q})`).join(', '),9.5,76)){d.text(X,yy+1,l,9.5,{b:true});yy+=4.3}}
      y=Math.max(yy,pc(st)?top+70:0)+5;if(y<284)d.line(15,y,195,y,.15,'#c9cddd');y+=4;slot++});foot();
  }
  numP(d,195,292);
  return d.bytes();
}
// Dibuja una pared en el PDF; hi = mueble resaltado (los demás quedan en blanco)
function pdfWall(d,w,x,y,W,H,hi){
  const E=setExt(w),k=Math.min(W/E.x1,H/Math.max(E.y1,...feats(w).map(o=>o.y+o.h))),X=x+(W-E.x1*k)/2,Yb=y+H,U=onWall(w);if(wid(w))d.rect(X,Yb-E.y1*k,wid(w)*k,E.y1*k,{fill:'#f1f2f8'});
  if(!hi)for(const f of feats(w)){feat2(f,(a,b,ww,h,c)=>{d.rect(X+a*k,Yb-(b+h)*k,ww*k,h*k,{fill:c.slice(0,7),stroke:'#565d78',lw:.1});return''})}
  for(const u of U){const dx=u.p.x-u.E.x0,rc=(b,c,lw=.1)=>d.rect(X+(b.x+dx)*k,Yb-(b.y+u.p.y+u.r.lg+b.h)*k,b.w*k,b.h*k,{fill:c,stroke:'#141a33',lw});
    if(hi){rc({x:u.E.x0,y:-u.r.lg,w:u.w,h:u.h},u.p===hi?'#ffd23f':'#ffffff',.25);continue}
    for(const b of u.r.legs)rc(b,LEGC);rc({x:0,y:0,w:u.s.W,h:u.s.H},'#8d8f99');u.r.boxes.filter(b=>b.mat==='b'&&b.slide===undefined).sort((a,b)=>a.z+a.d-b.z-b.d).forEach(b=>rc(b,M(u.s.cb).color));
    xpF(u.r,false,b=>rc(b,M(b.cm).color));for(const b of u.r.boxes)if(b.mat==='l')rc(b,FCL(u.s,b).color);for(const b of u.r.boxes)if(b.mat==='f'){rc(b,M(u.s.cf).color);if(!b.nopull)rc(handle(b,u.s.H),dark(M(u.s.cf).color)?'#e9e9ec':'#22252e',.05)}xpF(u.r,true,b=>rc(b,M(b.cm).color))}
  if(!hi)for(const t of tops())if(t.w===w){const C=J.mon.ct,rc=(a,b,W,H)=>d.rect(X+a*k,Yb-(b+H)*k,W*k,H*k,{fill:C.c,stroke:'#141a33',lw:.15});rc(t.x,t.y,t.l,C.th);if(C.bs)rc(t.bx,t.y+C.th,t.be-t.bx,C.bs)}
  return{X,Yb,k,E,U};
}
// Hoja para pedir la cubierta: cada pieza vista desde arriba, con la pared del lado de arriba
function topPdf(d){
  const T=tops(),C=J.mon.ct,gray='#565d78';if(!T.length)return;const head=()=>{d.page();d.text(12,14,'Cubierta',16,{b:true});d.text(285,14,today(),10,{align:'r'});d.text(12,20,d.fit(`${C.n}, ${C.th} mm de grueso. ${ctM(topMm(T))} en total. Medidas en mm, vistas desde arriba, con la pared arriba.`,10,true,270),10,{b:true});d.text(12,25,'Confirma las medidas en el lugar, con los muebles ya fijos y nivelados. Usa la plantilla de la tarja para su hueco.',9.5,{color:gray})};
  const s=Math.min(230/Math.max(...T.map(t=>t.l)),42/Math.max(...T.map(t=>t.d)));let y=0;head();y=36;
  T.forEach((t,i)=>{const h=t.d*s;if(y+h+22>198){head();y=36}const X=30;d.text(12,y+4,topC(i),20,{b:true});d.text(X,y,d.fit(`${J.mon.walls[t.w].name}, sobre ${joinY(t.U.map(u=>code(u.p)))}, a ${Math.round(t.y)} mm del piso`,9.5,false,230),9.5,{color:gray});const Y=y+3;d.rect(X,Y,t.l*s,h,{fill:'#f1f2f8',stroke:'#141a33',lw:.4});d.line(X,Y,X+t.l*s,Y,1.2);
    for(const o of t.ho){d.rect(X+(o.x-t.x)*s,Y+o.z*s,o.w*s,o.d*s,{fill:'#ffffff',stroke:'#141a33',lw:.3});const cx=X+(o.x-t.x+o.w/2)*s;d.text(cx,Y+(o.z+o.d/2)*s+1,`${Math.round(o.w)} × ${Math.round(o.d)}`,8,{align:'c'})}
    d.text(X+t.l*s/2,Y+h+5,String(t.l),11,{b:true,align:'c'});d.text(X+t.l*s+3,Y+h/2+1.5,String(t.d),11,{b:true});
    const n=[...t.ho.map(o=>`Hueco de la tarja de ${code(o.u.p)}: a ${Math.round(o.x-t.x)} del lado izquierdo y ${Math.round(t.d-o.z-o.d)} del frente`),t.j&&`Se une en la esquina con la pieza ${topC(T.indexOf(t.j))}`,C.bs&&`Zoclo de ${Math.round(t.be-t.bx)} × ${C.bs}`].filter(Boolean).join('. ');d.text(X,Y+h+10,d.fit(n&&n+'.',9.5,false,250),9.5);y=Y+h+22});
}
function guidePdf(){
  const d=new Pdf(297,210);let first=true,gray='#565d78';
  if(isLU()){ // planta de todo el lugar
    first=false;d.text(12,14,'Planta del lugar',16,{b:true});d.text(285,14,today(),10,{align:'r'});d.text(12,20,d.fit(`${J.name}. Medidas en mm, visto desde arriba. Los colgados van con línea de rayas y su número junto a la pared.`,9.5,false,270),9.5,{color:gray});
    const P=planO(),k=Math.min(245/(P.x1-P.x0),160/(P.z1-P.z0)),X0=(297-(P.x1-P.x0)*k)/2,px=x=>X0+(x-P.x0)*k,pz=z=>34+(z-P.z0)*k,rc=(q,o)=>d.rect(px(q.x),pz(q.z),q.w*k,q.d*k,o),used=[];
    for(const q of P.res)rc(q,{stroke:'#8a90a8',lw:.2});for(const u of P.units)if(!u.hung){rc(u,{fill:'#dfe5f8',stroke:'#141a33',lw:.35});if(u.sk)rc(u.sk,{fill:'#c3c8d0',stroke:'#141a33',lw:.2})}for(const u of P.units)if(u.hung)rc(u,{stroke:'#565d78',lw:.25,dash:true});for(const q of P.fill)rc(q,{fill:'#ffd23f',stroke:'#141a33',lw:.15});for(const q of P.tops)rc(q,{stroke:'#141a33',lw:.7});
    for(const f of P.fe)if(f.o.d>100){rc(f,{fill:'#c3c8d0',stroke:'#141a33',lw:.25});d.text(px(f.x+f.w/2),pz(f.z+f.d/2)+1.5,FT[f.o.t].n,8,{align:'c'})}
    for(const w of P.walls){rc(w,{fill:'#141a33'});const t=`${J.mon.walls[w.k].name}: ${w.len}`,v=w.d>w.w;d.text(v?(w.x<=P.x0+1?px(w.x)-3:px(w.x+w.w)+3):px(w.x+w.w/2),v?pz(w.z+w.d/2):pz(w.z)-3,t,11,{b:true,align:v?(w.x<=P.x0+1?'r':'l'):'c'})}
    for(const f of P.fe)if(!(f.o.d>100))rc(f,{fill:f.o.t==='ven'?'#a9d3f5':f.o.t==='pue'?'#ffffff':'#ffd23f',stroke:'#141a33',lw:.15});
    for(const u of P.units){const a=u.at((u.up?7:4.5)/k),[x,y]=spot(used,px(a[0]),pz(a[2]),10,5,u.up);d.text(x,y+1.5,code(u.u.p),11,{b:!u.hung,align:'c'})}
  }
  J.mon.walls.forEach((w,i)=>{
    if(!onWall(i).length)return;if(!first)d.page();first=false;
    d.text(12,14,d.fit(`Guía de montaje: ${w.name}`,16,true,190),16,{b:true});d.text(285,14,today(),10,{align:'r'});d.text(12,20,d.fit(`${J.name}${J.client?`, ${J.client.split('\n')[0]}`:''}. Medidas en mm, vista de frente.`,9.5,false,270),9.5,{color:gray});
    const g=pdfWall(d,i,24,27,249,92),{X,Yb,k,E,U}=g;d.line(X-4,Yb,X+E.x1*k+4,Yb,.5);
    for(const u of U){const t=code(u.p),cx=X+(u.p.x+u.w/2)*k,cy=Yb-(u.p.y+u.h/2)*k,s=Math.max(8,Math.min(20,u.w*k*1.1,u.h*k*1.6)),tw=d.width(t,s,true)+3,th=s*.42+1.6;d.rect(cx-tw/2,cy-th/2,tw,th,{fill:'#ffd23f',stroke:'#141a33',lw:.25});d.text(cx,cy+s*.125,t,s,{b:true,align:'c'})}
    for(const[a,b,h]of floorRow(U,E.x1)){const c=h?'#8a90a8':'#141a33';d.line(X+a*k,Yb+4,X+b*k,Yb+4,.25,c);for(const v of[a,b])d.line(X+v*k,Yb+2.5,X+v*k,Yb+5.5,.25);const t=String(Math.round(b-a));if((b-a)*k>d.width(t,9)+1)d.text(X+(a+b)/2*k,Yb+9,t,9,{align:'c',color:c})}
    d.text(X+E.x1*k/2,Yb+14,`Total ${Math.round(E.x1)}`,10,{b:true,align:'c'});for(const v of[...new Set(U.filter(u=>u.p.y>=1).map(u=>Math.round(u.p.y)))]){d.line(X-6,Yb-v*k,X,Yb-v*k,.25);d.text(X-7,Yb-v*k+1.2,String(v),9,{align:'r'})}
    let y=143;const head=()=>{[[12,'Mueble'],[78,'Nombre'],[150,'Ancho × alto × fondo'],[206,'Desde izq.'],[232,'Desde piso'],[258,'Peso aprox.']].forEach(([x,t])=>d.text(x===12?12:x-46,y,x===12?'N.º':t,9,{color:gray}));d.text(285,y,'Colocado',9,{align:'r',color:gray});y+=2;d.line(12,y,285,y,.3);y+=6};head();
    for(const u of byPlace(U)){if(y>196){d.page();y=20;head()}
      d.text(12,y,code(u.p),13,{b:true});d.text(32,y,d.fit(u.s.name,11,false,68),11);d.text(104,y,`${u.w} × ${u.h} × ${Math.round(u.d)}`,11);d.text(160,y,String(Math.round(u.p.x)),12,{b:true});d.text(186,y,u.p.y<1?'Al piso':String(Math.round(u.p.y)),12,{b:true});d.text(212,y,`${weight(u)} kg`,11);d.rect(276,y-4,5,5,{stroke:'#141a33',lw:.3});d.line(12,y+3,285,y+3,.1,'#c9cddd');y+=8.5}
    if(U.some(u=>u.p.y>=1)){if(y>204){d.page();y=20}d.text(12,Math.min(205,y+1),'Muebles colgados: usar anclajes para el tipo de muro y para el peso del mueble cargado. El peso indicado es vacío y sin herrajes.',9,{color:gray})}
  });
  if(J.mon.pl.length>1){ // orden de instalación y uniones
    let y=0;const wrap=(t,w)=>{const L=[];let l='';for(const p of t.split(' ')){if(l&&d.width(l+' '+p,10.5)>w){L.push(l);l=p}else l=l?l+' '+p:p}L.push(l);return L},head=()=>{d.page();d.text(12,16,'Orden de instalación',16,{b:true});d.text(285,16,`${J.name}. ${EMODES[eMode()][0]}`,10,{align:'r',color:gray});y=28};head();
    setSteps().forEach((s,i)=>{const L=s.tx.flatMap(t=>wrap(t,250)),h=7+L.length*5+4;if(y+h>200)head();d.rect(12,y-4,5,5,{stroke:'#141a33',lw:.3});d.text(21,y,`${i+1}. ${s.t}`,12,{b:true});y+=6;for(const l of L){d.text(21,y,l,10.5);y+=5}y+=4});
  }
  topPdf(d);
  numP(d,285,206,d.fit(J.name,10,true,40)+'   ');
  return d.bytes();
}
function tagsPdf(){ // ocho rótulos de 105 × 74 por hoja A4
  const d=new Pdf();let i=0;
  J.mon.walls.forEach((w,wi)=>{for(const u of byPlace(onWall(wi))){const n=i++%8;if(i>1&&!n)d.page();const x=(n%2)*105,y=Math.floor(n/2)*74;((d.cells??=[])[d.pages.length-1]??=[]).push({x,y,w:105,h:74});d.rect(x,y,105,74,{stroke:'#c9cddd',lw:.15});
    d.text(x+7,y+22,code(u.p),46,{b:true});d.text(x+98,y+12,d.fit(w.name,12,true,45),12,{b:true,align:'r'});d.text(x+98,y+18,d.fit(J.name,9,false,45),9,{align:'r',color:'#565d78'});d.text(x+7,y+31,d.fit(u.s.name,13,true,91),13,{b:true});
    d.text(x+7,y+37,`${Math.round(u.p.x)} mm desde la izquierda, ${u.p.y<1?'en el piso':`a ${Math.round(u.p.y)} mm del piso`}`,10);d.text(x+7,y+42,`${u.w} × ${u.h} × ${Math.round(u.d)} mm, unos ${weight(u)} kg`,9,{color:'#565d78'});
    const g=pdfWall(d,wi,x+7,y+46,91,22,u.p);d.line(x+7,g.Yb,x+98,g.Yb,.3)}});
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
    if(y>232){d.page();y=20}d.line(L,y,Rr,y,.2,'#c9cddd');const bx=Q.items[i].boxes,E=Q.items[i].ext,lg=Q.items[i].lg,k=Math.min(44/(E.x1-E.x0),36/(E.y1+lg)),X=L+(44-(E.x1-E.x0)*k)/2-E.x0*k,Yb=y+40-lg*k,rc=(o,c)=>d.rect(X+o.x*k,Yb-(o.y+o.h)*k,o.w*k,o.h*k,{fill:c,stroke:'#141a33',lw:.1}),cb=M(s.cb).color,cf=M(s.cf).color;
    Q.items[i].legs.forEach(o=>rc(o,LEGC));d.rect(X,Yb-s.H*k,s.W*k,s.H*k,{fill:'#8d8f99'});bx.filter(o=>o.mat==='b'&&o.slide===undefined).sort((p,q)=>p.z+p.d-q.z-q.d).forEach(o=>rc(o,cb));xpF(Q.items[i],false,o=>rc(o,M(o.cm).color));bx.filter(o=>o.mat==='l').forEach(o=>rc(o,FCL(s,o).color));bx.filter(o=>o.mat==='f').forEach(o=>{rc(o,cf);if(o.nopull)return;const h=handle(o,s.H);d.rect(X+h.x*k,Yb-(h.y+h.h)*k,Math.max(.35,h.w*k),Math.max(.35,h.h*k),{fill:dark(cf)?'#e9e9ec':'#22252e'})});xpF(Q.items[i],true,o=>rc(o,M(o.cm).color));
    const zs=s.cols.flatMap(c=>c.zones),sm=f=>zs.reduce((a,q)=>a+f(q),0),nd=sm(q=>q.k==='door'?q.d:0),nc=sm(q=>q.k==='drawer'?q.ff?0:q.n:q.k==='door'?q.i:0),ns=sm(q=>q.k==='drawer'?0:q.s),nb=sm(q=>q.k!=='drawer'&&q.rod?1:0),pl=(n,a,p)=>n&&`${n} ${n>1?p:a}`;
    d.text(68,y+9,d.fit(s.name,12,true,78),12,{b:true});const inf=[`${s.q>1?`${s.q} unidades, `:''}${E.x1-E.x0} × ${E.y1+lg} × ${s.D+(isIn(s)||!nd&&!zs.some(q=>q.k==='drawer')?0:s.t)} mm (ancho, alto, fondo)`,`Melamina de ${s.t} mm: ${M(s.cb).name}${s.cf!==s.cb&&bx.some(o=>o.mat==='f')?`, frentes en ${M(s.cf).name}`:''}`,[pl(nd,'puerta','puertas')&&pl(nd,'puerta','puertas')+(zs.filter(q=>q.k==='door').every(q=>HG(q.hg).soft)?' con cierre suave':''),pl(nc,'cajón','cajones'),pl(ns,'repisa móvil','repisas móviles'),pl(nb,'barra para colgar','barras para colgar'),s.sk&&(s.skp?`tarja de ${s.skw} × ${s.skd} mm${s.skf?' con llave':''}`:`preparado para tarja de ${s.skw} × ${s.skd} mm, no incluida`),s.xp?.length&&`${s.xp.length} pieza${s.xp.length>1?'s':''} a medida`,(L=>L.length>1?`se abre con ${joinY(L.map(k=>({g:'hueco para la mano',p:'pulsador'}[k]||'agarraderas')))}`:{g:'sin agarraderas, con hueco para la mano',p:'sin agarraderas, se abre al empujar'}[L[0]??s.hs])([...new Set(zs.filter(q=>q.k!=='open'&&!q.ff).map(q=>opOf(s,q)))]),(s.ll||s.lr||s.lt||lbOn(s))&&'forro exterior'+((s.cl||s.cf)!==s.cf?` en ${M(s.cl).name}`:'')].filter(Boolean).join(', ')];
    let yl=y+15;for(const t of inf)for(const l of t?d.wrap(t,9.5,86):[]){d.text(68,yl,l,9.5,{color:gray});yl+=4.6}
    d.text(Rr,y+9,money(C.rows[i].sale),12,{b:true,align:'r'});y+=44});
  if(y>235){d.page();y=20}d.line(L,y,Rr,y,.2,'#c9cddd');y+=7;const row=(t,v,o={})=>{d.text(130,y,t,o.s||10.5,{b:o.b});d.text(Rr,y,money(v),o.s||10.5,{b:o.b,align:'r'});y+=o.s?9:6};
  if(J.mon?.ct?.mm){const c=J.mon.ct;d.text(L,y,d.fit(`Cubierta de ${c.n}, ${c.th} mm, ${ctM(c.mm)}${c.bs?`, con zoclo de ${c.bs} mm`:''}`,10.5,false,135),10.5);d.text(Rr,y,C.top.sale?money(C.top.sale):'No incluida',10.5,{align:'r'});y+=8}
  if(J.extra){d.text(L,y,'Transporte e instalación',10.5);d.text(Rr,y,money(J.extra),10.5,{align:'r'});y+=8}
  if(b.tax){row('Subtotal',C.sub);row(`${b.taxn} ${fmt(b.tax,b.tax%1?1:0)} %`,C.tax);y+=2}row('Total',C.total,{b:true,s:15});
  if(b.terms){y+=4;const ls=d.wrap(b.terms,9.5,174);if(y+8+ls.length*4.6>285){d.page();y=20}d.text(L,y,'Condiciones',10.5,{b:true});y+=5.5;for(const l of ls){d.text(L,y,l,9.5);y+=4.6}}
  return d.bytes();
}

// ---------- Manual de cuidado para el cliente ----------
// Cada tema sale de lo que llevan los muebles del proyecto. k = clave, t = título, at = muebles a los que se refiere, L = consejos {q, x, g}: q = su sitio en la lista, x = texto, g = cada cuándo (calendario)
// Los cambios del encargado se guardan por q: los consejos nuevos de la app van siempre al final de su lista, para no mover los demás
// Cambios: {clave: {t: título, e: {q: texto, '' = quitado}, a: [{i, x, g}] añadidos}}, en J.mn.ed (este proyecto) y G.man.ed (todos). Las claves con x son temas propios
function careOf(){
  const I=J.items.map((s,i)=>{const z=zsOf(s),d=z.filter(q=>q.k==='door'),c=z.filter(q=>q.k==='drawer'&&!q.ff),f=[...d,...c];return{s,i,r:RS[i],d,c,f,in:d.some(q=>q.i),up:J.mon.pl.some(p=>p.id===s.id&&p.y>=1)||hangs(s),soft:d.some(q=>HG(pushH(s,q,G.hinges)).soft),sh:z.some(q=>q.k!=='drawer'&&q.s),rod:z.some(q=>q.k!=='drawer'&&q.rod),wide:Math.max(0,...RS[i].boxes.filter(b=>b.sp==='W').map(b=>b.w)),op:k=>f.some(q=>opOf(s,q)===k)}});
  const has=f=>I.filter(f),T=[],n=J.mn||{},ct=J.mon.ct,sk=has(x=>x.s.sk),wet=sk.length||ct,cols=[...new Set(J.items.flatMap(s=>[s.cb,s.cf,...(hasF(s)?[s.cl||s.cf]:[])]))].map(M);
  const add=(k,t,A,L)=>{if(A.length)T.push({k,t,at:A.length<I.length?[...new Set(A.map(x=>x.s.name))]:[],L})};
  const dr=has(x=>x.d.length),cj=has(x=>x.c.length||x.in),fl=has(x=>x.d.some(q=>q.dir!=='side')),hk=has(x=>x.op('')&&x.r.hw.pull),hg=has(x=>x.op('g')),pu=has(x=>x.r.hw.push),rp=has(x=>x.sh),rd=has(x=>x.rod),hu=has(x=>x.up),pt=has(x=>x.s.pat);
  add('ini','Los primeros días',I,['Deja las puertas y los cajones abiertos unas horas al día durante la primera semana, para que se ventile el olor a nuevo.',sk.length&&'Espera a que seque el silicón de la tarja antes de mojarla. El tiempo viene en su envase; suele ser de un día.','Guarda este manual: trae los colores y las medidas de tus muebles, por si un día necesitas una pieza.']);
  add('lim','Limpieza',I,['Limpia con un trapo suave, apenas húmedo, y unas gotas de jabón neutro. Seca enseguida con otro trapo.','Para grasa o manchas difíciles, deja el trapo húmedo con jabón un minuto sobre la mancha y retíralo sin tallar.','No uses cloro, acetona, thinner, amoniaco, polvos para tallar, fibras metálicas ni limpiadores de vapor: quitan el color y despegan los cantos.',cols.some(m=>dark(m.color))&&'En los colores oscuros se notan más el polvo y las huellas: usa un trapo de microfibra y termina siempre en seco.',cols.some(m=>m.veta)&&'En los acabados con veta, pasa el trapo a lo largo de la veta.','Las ceras y los abrillantadores dejan una capa que atrapa el polvo. La melamina no los necesita.']);
  add('hum','Humedad',I,['El agua es lo que más daña la melamina: si entra por un canto o una unión, el tablero se hincha y ya no vuelve a su forma. Seca los derrames en el momento.',has(x=>!x.up&&!x.s.pat&&x.s.z).length&&'Al trapear, usa el trapeador bien exprimido y no dejes agua junto al zócalo.',pt.length&&'Con patas puedes limpiar debajo. No dejes agua encharcada en el piso.',wet&&'El vapor de ollas, hervidores y lavavajillas también cuenta: enciende la campana o abre una ventana, y no los uses justo debajo de un mueble.','Si un canto se despega, avísanos pronto. Es un arreglo sencillo mientras no le haya entrado agua.']);
  add('cal','Calor y sol',I,[wet&&'No apoyes ollas, sartenes ni planchas calientes sobre los muebles. Usa siempre un salvamanteles.',!wet&&'No apoyes tazas, planchas ni aparatos calientes directamente. Usa un salvamanteles o un posavasos.','El sol directo durante meses cambia el color. Una cortina o una persiana lo evita.','Deja unos centímetros libres entre los muebles y estufas, calefactores u hornos que no sean empotrados.']);
  if(ct)add('cub','Cubierta',I,[{x:`Tu cubierta es de ${ct.n}. Sigue las instrucciones de limpieza de su fabricante.`,v:ct.n},'Corta siempre sobre una tabla y usa salvamanteles para lo caliente.','No te sientes ni te pares encima, sobre todo cerca de los huecos y de las uniones.','Revisa el silicón contra la pared. Si se abre o se pone negro, hay que cambiarlo para que no pase agua a los muebles.']);
  add('tar','Tarja',sk,['Seca el agua que quede alrededor de la tarja y de la llave después de usarlas.','No cuelgues trapos mojados en las puertas de este mueble.','Una vez al mes, vacía la parte de abajo y pasa la mano por el desagüe y las conexiones. Una gota que no se ve acaba por hinchar el piso del mueble.','Guarda los productos de limpieza de pie y bien cerrados, dentro de una charola. Ponlos donde no los alcancen los niños.']);
  add('pue','Puertas y bisagras',dr,['Abre y cierra las puertas sin forzarlas más allá de su tope, y no te cuelgues ni te apoyes en ellas.',has(x=>x.soft).length&&'Las bisagras de cierre suave frenan solas: suelta la puerta y deja que termine. Empujarla gasta el freno.','Con el tiempo es normal que una puerta se desnivele un poco. Se corrige con los tornillos de la bisagra, sin desmontar nada.','Limpia las bisagras en seco. No les pongas aceite: atrapa polvo.']);
  add('abm','Puertas que abren hacia arriba o hacia abajo',fl,[has(x=>x.d.some(q=>q.dir==='up')).length&&'Acompaña con la mano las que abren hacia arriba. Si dejan de sostenerse solas, no las uses hasta cambiar el pistón o elevador.',has(x=>x.d.some(q=>q.dir==='down')).length&&'Las que abren hacia abajo no son una mesa: no pongas peso encima cuando estén abiertas.','No desmontes los brazos ni los pistones: están a presión.']);
  add('caj','Cajones',cj,[n.c&&{x:`Pon como máximo ${n.c} kg en cada cajón, repartidos en todo el fondo.`,v:n.c+' kg'},!n.c&&'Reparte el peso en todo el fondo del cajón y deja lo más pesado para los de abajo.','Abre un solo cajón cargado a la vez y no dejes que los niños se suban en ellos.',has(x=>x.in).length&&'Abre la puerta por completo antes de sacar los cajones de adentro, para que no la rocen.',has(x=>x.c.length&&softD(x.s,x.c[0])).length&&'Los de cierre suave frenan solos al final. No los empujes de golpe.','Cada seis meses, pasa un trapo seco o una brocha por los rieles. Si uno corre duro, revisa primero que no haya caído algo detrás.']);
  add('man','Agarraderas',hk,['Límpialas con el mismo trapo húmedo y sécalas: así no se manchan.','Si una se afloja, aprieta su tornillo desde dentro con un desarmador de mano. No uses taladro, porque puede barrer la rosca.']);
  add('hue','Huecos para la mano',hg,['Ahí se juntan polvo y migas. Pasa el trapo por la tira de atrás cuando limpies los frentes.','Abre metiendo los dedos en el hueco, sin jalar del canto con las uñas ni con objetos.']);
  add('emp','Puertas y cajones que se abren al empujar',pu,['Empuja con la mano abierta, sin golpear, cerca del lado que se abre.','Para cerrar, empuja hasta sentir el clic.','Si uno deja de abrir o queda salido, el pulsador solo necesita un ajuste.']);
  add('rep','Repisas',rp,[n.w&&{x:`Pon como máximo ${n.w} kg en cada repisa, repartidos a todo lo largo.`,v:n.w+' kg'},!n.w&&'Reparte el peso a todo lo largo y pon lo más pesado cerca de los lados.',has(x=>x.wide>700).length&&(v=>({x:`Las repisas más largas (${v}) son las que más se pueden vencer: no juntes ahí libros, vajillas ni aparatos pesados.`,v}))(Math.round(Math.max(...I.map(x=>x.wide)))+' mm'),'Para cambiar una repisa móvil de altura, vacíala primero y pon los cuatro soportes al mismo nivel antes de apoyarla.','No arrastres cosas ásperas ni macetas. Ponles fieltro debajo.']);
  add('bar','Barra para colgar',rd,['Reparte la ropa a todo lo largo. Si la barra se dobla, lleva demasiado peso.','Revisa cada seis meses que los soportes sigan firmes. No la uses para colgarte ni para hacer ejercicio.']);
  add('pat','Patas',pt,['No arrastres el mueble: vacíalo y levántalo entre dos personas.','Si se mueve o una puerta se descuadra, revisa primero que todas las patas apoyen. Se ajustan girándolas.']);
  add('seg','Fijación a la pared y seguridad',I,['Los muebles van fijos a la pared para que no se vuelquen. No quites esos tornillos ni muevas un mueble sin volver a fijarlo.',hu.length&&(v=>({v,x:`${v}No te cuelgues de los muebles altos ni los cargues de más. Si ves que uno se separa de la pared, vacíalo y avísanos antes de volver a usarlo.`}))(hu.length<I.length?`Colgado${hu.length>1?'s':''}: ${joinY([...new Set(hu.map(x=>x.s.name))])}. `:''),'No dejes que los niños trepen por cajones, repisas o puertas.']);
  const R=[['Cada semana',['Quitar el polvo y limpiar los frentes con un trapo húmedo; secar.',hg.length&&'Limpiar los huecos para la mano.',sk.length&&'Secar alrededor de la tarja y la llave.']],['Cada mes',[sk.length&&'Revisar que no haya fugas debajo de la tarja.','Revisar que no haya cantos despegados ni zonas hinchadas.']],['Cada seis meses',[cj.length&&'Limpiar los rieles de los cajones.',hk.length&&'Apretar las agarraderas flojas.',dr.length&&'Revisar que las puertas cierren parejas.',rd.length&&'Revisar los soportes de la barra.',pt.length&&'Revisar que todas las patas apoyen.']],['Cada año',['Revisar que los muebles sigan firmes a la pared.',wet&&'Revisar el silicón y cambiarlo si está abierto o negro.',fl.length&&'Revisar los pistones y compases de las puertas que abren hacia arriba o abajo.']]];
  T.push({k:'cale',t:'Calendario de mantenimiento',at:[],cal:R.map(x=>x[0]),L:R.flatMap(([g,L])=>L.map(x=>x&&{x,g}))});
  T.push({k:'avi',t:'Cuándo llamarnos',at:[],L:['Un canto se despega o una parte se hincha.',dr.length&&'Una puerta roza o no cierra después de ajustarla.',cj.length&&'Un cajón se sale del riel o no corre.','Un mueble se mueve o se separa de la pared. En ese caso, vacíalo y no lo uses mientras tanto.']});
  // Los cambios del encargado: los del proyecto mandan sobre los del taller
  const own=[...new Set([...Object.keys(G.man.ed),...Object.keys(n.ed||{})])].filter(k=>k[0]==='x').map(k=>({k,t:'Tema nuevo',at:[],L:[],own:1}));
  T.splice(T.length-2,0,...own);T.unshift({k:'port',t:'Manual de cuidado y mantenimiento',at:[],L:[],cov:1});
  for(const t of T){const g=G.man.ed[t.k]||{},p=n.ed?.[t.k]||{},put=(x,v)=>v?x.replaceAll('{dato}',v):x.replaceAll('{dato}','');
    t.t0=t.t;t.t=p.t||g.t||t.t;t.L=[...t.L.map((l,q)=>{if(!l)return null;const o=typeof l==='string'?{x:l}:l;return{q:String(q),x:p.e?.[q]??(g.e?.[q]!==undefined?put(g.e[q],o.v):o.x),x0:o.x,v:o.v,g:o.g}}).filter(Boolean),...(g.a||[]).map(a=>({q:a.i,x:p.e?.[a.i]??a.x,x0:a.x,g:a.g,s:'G'})),...(p.a||[]).map(a=>({q:a.i,x:a.x,x0:'',g:a.g,s:'J'}))]}
  return T;
}
const mnOn=k=>J.mn.on.includes(k)||!J.mn.off.includes(k)&&!G.man.off.includes(k);
let mnE='',mnS='J'; // tema que se está editando; dónde se guardan los cambios: J = este proyecto, G = todos
const mnT=k=>careOf().find(t=>t.k===k),mnD=(s,k)=>(s==='G'?G.man:J.mn).ed[k]??={},mnSave=()=>{for(const o of[G.man.ed,J.mn.ed])for(const k in o){const d=o[k];if(d.e&&!Object.keys(d.e).length)delete d.e;if(d.a&&!d.a.length)delete d.a;if(!Object.keys(d).length)delete o[k]}commit();store();live()};
// Guarda un texto del manual. q = 't' (título) o el consejo. Devuelve true si cambió el número de consejos
function mnPut(k,q,v){
  let t=mnT(k);if(!t)return false;if(t.own&&mnS==='G'&&J.mn.ed[k]&&!G.man.ed[k]){G.man.ed[k]=J.mn.ed[k];delete J.mn.ed[k];t=mnT(k)}
  if(q==='t'){v=v.replace(/\s+/g,' ').trim().slice(0,80);if(mnS==='G'){if(J.mn.ed[k])delete J.mn.ed[k].t;const d=mnD('G',k);if(v&&(v!==t.t0||t.own))d.t=v;else delete d.t}else{const d=mnD('J',k),b=G.man.ed[k]?.t||t.t0;if(v&&(v!==b||t.own&&!G.man.ed[k]))d.t=v;else delete d.t}mnSave();return false}
  const l=t.L.find(l=>l.q===q);if(!l)return false;const[x='',...more]=v.split('\n').map(s=>s.replace(/^[\s•*-]+/,'').replace(/\s+/g,' ').trim().slice(0,400)).filter(Boolean),D=mnD(mnS,k);let n=false;
  if(l.s==='J'){const A=J.mn.ed[k].a,i=A.findIndex(a=>a.i===q);if(!x){A.splice(i,1);n=true}else if(mnS==='G'){const[a]=A.splice(i,1);a.x=x;(D.a??=[]).push(a);n=true}else A[i].x=x}
  else if(mnS==='G'){if(J.mn.ed[k]?.e)delete J.mn.ed[k].e[q];if(l.s==='G'){const A=D.a,i=A.findIndex(a=>a.i===q);if(x)A[i].x=x;else{A.splice(i,1);n=true}}else if(x===l.x0){if(D.e)delete D.e[q]}else(D.e??={})[q]=l.v?x.replaceAll(l.v,'{dato}'):x}
  else{D.e??={};delete D.e[q];if(mnT(k).L.find(l=>l.q===q).x!==x)D.e[q]=x}
  if(more.length){D.a??=[];for(const y of more)if(D.a.length<20)D.a.push({i:uid(),x:y,...(l.g?{g:l.g}:{})});n=true}
  mnSave();return n;
}
const mnB=(a,t,v,o='')=>btn(a,t,esc(v),o);
function mnEdit(t){
  const ta=l=>`<textarea rows="${Math.max(2,Math.ceil(l.x.length/34))}" data-me="${t.k}|${l.q}" maxlength="1200" aria-label="${t.cov?'Texto de la portada':'Consejo'}" placeholder="${l.x0?'Quitado: '+esc(l.x0):'Escribe aquí'}">${esc(l.x)}</textarea>`,add=g=>`<div class="row">${mnB('mnA',t.cov?'Agregar texto de bienvenida':'Agregar consejo',t.k+'|'+(g||''))}</div>`,ch=!!(J.mn.ed[t.k]||mnS==='G'&&G.man.ed[t.k]);
  return`<div class="mne"><label class="f w"><span>Título</span><input type="text" data-me="${t.k}|t" maxlength="80" value="${esc(t.t)}"></label>${t.cal?t.cal.map(g=>`<h4>${g}</h4>${t.L.filter(l=>l.g===g).map(ta).join('')}${add(g)}`).join(''):t.L.map(ta).join('')+(t.cov&&t.L.length?'':add())}
  <div class="row">${t.own?mnB('mnX','Quitar este tema',t.k):ch?mnB('mnR',mnS==='J'&&G.man.ed[t.k]?'Volver al texto del taller':'Volver al texto original',t.k):''}</div></div>`;
}
function pCare(){
  const T=careOf(),b=G.biz;return`<h2>Manual para el cliente</h2><p class="mut">Cuidado y mantenimiento según lo que llevan estos muebles, con tu logo y el nombre del proyecto. No incluye precios.</p>
  ${canSave()?`<div class="row">${btn('care','Ver manual de cuidado (PDF)','','class="big"')}</div>`:noSave}${b.logo&&b.name?'':`<div class="row">${btn(b.logo?'goB':'goLg',b.logo?'Falta el nombre de tu taller':'Falta tu logo: agregarlo')}</div>`}
  ${sec('man','Editar el contenido del manual',`<div class="f w">${lbl('Guardar los cambios en',mnS==='G'?'Se usarán en todos los manuales que hagas':'Los demás proyectos no cambian')}${seg('mnS',[['J','Este proyecto'],['G','Todos los proyectos']],mnS)}</div>
  <p class="mut">Desmarca un tema para no entregarlo. Para quitar un consejo, borra su texto.</p>${T.map(t=>`<div class="mnr"><label>${t.cov?'':`<input type="checkbox" data-mn="${t.k}" aria-label="Incluir" ${mnOn(t.k)?'checked':''}>`}<span>${t.cov?'Portada':`<b data-mt="${t.k}">${esc(t.t)}</b>`}${t.at.length?`<small>${esc(joinY(t.at))}</small>`:''}</span></label>${mnB('mnE',mnE===t.k?'Cerrar':'Editar',t.k,`aria-expanded="${mnE===t.k}" aria-label="${mnE===t.k?'Cerrar':'Editar'} ${esc(t.cov?'la portada':t.t)}"`)}</div>${mnE===t.k?mnEdit(t):''}`).join('')}
  <div class="row">${btn('mnN','Agregar un tema propio')}</div>
  <h3>Pesos, notas y garantía</h3>${num('J.mn.w','Peso máximo por repisa (kg)','Vacío = sin cifra')}${num('J.mn.c','Peso máximo por cajón (kg)','Según la ficha de tu corredera. Vacío = sin cifra')}${txt('J.mn.t','Notas para este cliente','Solo en este proyecto',1)}${txt('G.biz.care','Garantía','Sale en el manual de todos los proyectos',1,'Qué cubre, cuánto dura y cómo pedirla')}`)}`;
}
function carePdf(){
  const d=new Pdf(),b=G.biz,L=18,Rr=192,gray='#565d78',A0=careOf(),cov=A0.shift(),T=A0.filter(t=>mnOn(t.k)).map(t=>{const L=t.L.filter(l=>l.x);return{...t,L:t.cal?[]:L.map(l=>l.x),R:t.cal?.map(g=>[g,L.filter(l=>l.g===g).map(l=>l.x)]).filter(x=>x[1].length)}}).filter(t=>t.L.length||t.R?.length);let y=18;
  if(b.logo){const k=Math.min(60/b.logo.w,28/b.logo.h);d.image(b.logo.d,b.logo.w,b.logo.h,L,y,b.logo.w*k,b.logo.h*k)}
  {const r=!!b.logo,x=r?Rr:L,o={align:r?'r':'l'};if(b.name)d.text(x,y+5,d.fit(b.name,14,true,105),14,{b:true,...o});let v=y+(b.name?11:5);for(const l of d.wrap(b.info,9.5,105).slice(0,5)){if(l)d.text(x,v,l,9.5,{color:gray,...o});v+=4.4}y=Math.max(v,r?y+30:y)+8}
  d.line(L,y,Rr,y,.8);y+=12;d.text(L,y,d.fit(cov.t,13,false,174),13,{color:gray});y+=10;
  {let s=24;while(s>15&&d.width(J.name,s,true)>174)s--;d.text(L,y,d.fit(J.name,s,true,174),s,{b:true})}y+=7;
  const cl=J.client.split('\n')[0];d.text(L,y,d.fit([cl,today()].filter(Boolean).join('. '),11,false,174),11,{color:gray});y+=9;for(const l of cov.L.filter(l=>l.x).flatMap(l=>d.wrap(l.x,10.5,174))){d.text(L,y,l,10.5);y+=4.9}if(cov.L.length)y+=3;
  const N=J.items.length,c=N===1?1:N<5?2:3,gp=8,w=N===1?120:(174-gp*(c-1))/c,iw=w,ih=iw*2/3,fin=s=>{const a=M(s.cb).name,f=RS[J.items.indexOf(s)].boxes.some(o=>o.mat==='f'),l=hasF(s)&&(s.cl||s.cf)!==s.cf?`, forro ${M(s.cl).name}`:'';return f&&s.cf!==s.cb?`Cuerpo ${a}, frentes ${M(s.cf).name}${l}`:a+l};
  for(let i=0;i<N;i+=c){const R=J.items.slice(i,i+c),tx=R.map(s=>{const r=RS[J.items.indexOf(s)],E=r.ext,m=`${E.x1-E.x0} × ${E.y1+r.lg} × ${Math.round(E.d)} mm`;return[m+(s.q>1?`, ${s.q} unidades`:''),...d.wrap(`${fin(s)}, ${s.t} mm`,9,N===1?174:w)]}),h=ih+7+Math.max(...tx.map(t=>t.length))*4.2+6;
    if(y+h>282){d.page();y=20}
    R.forEach((s,j)=>{const x=N===1?L+27:L+j*(w+gp),g=shot(i+j,-1,900,600),X=N===1?L:x;d.image(g.url,g.W,g.H,x,y,iw,ih);d.text(X,y+ih+5,d.fit(s.name,11.5,true,N===1?174:w),11.5,{b:true});tx[j].forEach((l,k)=>d.text(X,y+ih+10+k*4.2,l,9,{color:gray}))});y+=h}
  const ex=[J.mn?.t?.trim()&&{t:'Notas para tus muebles',at:[],P:J.mn.t},b.care?.trim()&&{t:'Garantía',at:[],P:b.care}],B=[...(ex[0]?[ex[0]]:[]),...T,...(ex[1]?[ex[1]]:[])];
  if(B.length){d.page();y=22}
  for(const t of B){
    const bl=t.L?t.L.map(l=>d.wrap(l,10.5,167)):[],pa=t.P?d.wrap(t.P.trim(),10.5,174):[],at=t.at.length?d.wrap(`En: ${joinY(t.at)}`,9.5,174):[],rw=(t.R||[]).map(([k,A])=>[k,A.flatMap(l=>d.wrap(l,10.5,134))]),h=9+at.length*5.4+bl.reduce((a,l)=>a+l.length*4.9+1.8,0)+pa.length*4.9+rw.reduce((a,r)=>a+r[1].length*4.9+5,0)+6;
    if(y+Math.min(h,240)>282){d.page();y=22}
    d.text(L,y,d.fit(t.t,14,true,174),14,{b:true});y+=3;d.line(L,y,L+14,y,.9);y+=6;for(const l of at){d.text(L,y-.5,l,9.5,{color:gray});y+=5.4}
    const nl=()=>{if(y>282){d.page();y=22}};
    for(const l of bl){if(y+(l.length-1)*4.9>282){d.page();y=22}d.text(L,y,'•',10.5);for(const k of l){d.text(L+6,y,k,10.5);y+=4.9}y+=1.8}
    for(const l of pa){nl();if(l)d.text(L,y,l,10.5);y+=4.9}
    for(const[k,A]of rw){d.text(L,y,k,10.5,{b:true});for(const l of A){d.text(L+40,y,l,10.5);y+=4.9}d.line(L,y-1.5,Rr,y-1.5,.15,'#c9cddd');y+=5}
    y+=6;
  }
  {const P=d.pages,O=d.ops,t=[b.name,J.name].filter(Boolean).join('. ');P.forEach((p,i)=>{d.pages=[p];d.ops=[O[i]];d.text(L,291,d.fit(t,8.5,false,140),8.5,{color:gray})});d.pages=P;d.ops=O}
  numP(d,Rr,291);return d.bytes();
}

// ---------- Acciones ----------
function addShelf(q){
  if(q.s>=12)return;if(!q.s||q.sp.length!==q.s){q.s++;q.sp=[];return}
  const h=zone().h1,ed=[-S.t,...q.sp,h];let b=0;for(let i=1;i<=q.s;i++)if(ed[i+1]-ed[i]>ed[b+1]-ed[b])b=i;
  q.sp.splice(b,0,Math.round((ed[b]+ed[b+1])/2));q.s++;
}
const goto=i=>{sel={c:0,z:0};J.cur=i};
const A={ // cambian el diseño: se pueden deshacer
  feA(c,q,v){const W=wall();(W.o??=[]).push(newO(v,mw));os=W.o.length-1},feD(){wall().o.splice(os,1);os=-1},feC(){const L=wall().o,o=structuredClone(L[os]),W=wid();o.x=o.x+2*o.w+30<=W?o.x+o.w+30:Math.max(0,o.x-o.w-30);L.push(o);os=L.length-1},feR(c,q,v){const o=feats()[os];if(+v)o.r=1;else delete o.r},feK(c,q,v){const o=feats()[os];if(v==='rec')o.k=v;else delete o.k},
  refit(){const n=refit();note=n?'Listo: los muebles se repartieron en los espacios libres. Si no te gusta, usa deshacer.':''},
  xpA(c,q,v){const L=S.xp??=[],n=L.map(p=>p.n),p={n:n.includes(XPN[v])?numNm(XPN[v],n,40):XPN[v],o:v,x:0,y:0,z:0,w:300,h:300,d:300,m:'',c:v==='f'?'4':'1',gr:false,nt:''};xpPut(p,q.k==='drawer'&&!q.ff?'r':'e');L.push(p);xi=L.length-1;OPEN.lib=true;note=q.k==='drawer'&&!q.ff?'El espacio marcado tiene cajones, así que la pieza quedó por fuera, a la derecha.':''},
  xpP(c,q,v){xpPut(cxp(),v)},xpC(c,q,v){cxp().c=v},xpG(c,q,v){cxp().gr=v==='1'},xpX(){S.xp.splice(xi,1);xi=-1},xpD(){const p=structuredClone(cxp());p.n=numNm(p.n,S.xp.map(x=>x.n),40);p.o==='h'?p.y+=100:p.x+=100;delete p.rf;S.xp.push(p);xi=S.xp.length-1},
  ctO(c,q,v){J.mon.ct=v==='1'?newCt():undefined;OPEN.cub=true},ctM(c,q,v){[J.mon.ct.n,J.mon.ct.c]=CTM[+v]},
  ctE(){const U=J.mon.walls.flatMap((_,w)=>onWall(w)).filter(isTop),n={};for(const u of U)n[u.h]=(n[u.h]||0)+1;const h=+Object.keys(n).sort((a,b)=>n[b]-n[a]||a-b)[0],ch=[];
    J.items.forEach((s,i)=>{const u=U.find(u=>u.i===i);if(!u||Math.abs(u.h-h)<.5)return;s.H=Math.round(clamp(s.H+h-u.h,LIM['S.H']));ch.push(s.name)});note=ch.length?`${joinY(ch)} ahora ${ch.length>1?'miden':'mide'} ${h} mm de alto, como los demás.`:''},
  rf(c,q,v){os=-1;setForm(v);if(isLU())aimC()},rs(c,q,v){if((room().s||'r')===v)return;flipL();aimC();setV=null;note='La esquina cambió de lado. Los muebles y lo que hay en la pared quedaron a la misma distancia de ella.'},delR(){J.mon.room=undefined},ct(c,q,v){const[i,t]=v.split('|');room().c[i].t=t},co(c,q,v){const[i,o]=v.split('|');room().c[i].o=o},
  bs(c,q,v){S.bs=v;if(v){if(!S.bw)S.bw=Math.min(room()?room().dl+50:650,Math.max(60,S.W-300));for(const z of S.cols[v==='l'?0:S.cols.length-1].zones){z.i=0;if(z.k==='drawer')Object.assign(z,{k:'door',dir:'side',s:0,sp:[]})}}},
  ajA(){const o={...aj,w:mw},e=ajDo(o);if(e){note=e;return}J.mon.aj=(J.mon.aj||[]).filter(a=>a.w!==mw||a.row!==aj.row);if(aj.au)J.mon.aj.push({w:mw,row:aj.row,m:aj.m,no:[...aj.no]});note=`Listo: los muebles de ${wall().name} llenan el ancho. Si no te gusta, usa deshacer.`;aj=null;$('panel').scrollTop=0},
  fitW(){const f=fitOf();if(!f)return;S.W=f.W;refresh();const D=new Set(J.mon.pl.filter(p=>p.id===S.id).map(p=>p.w+rowOf(unit(p))));for(const k of D)packRow(+k.slice(0,-1),k.slice(-1))},
  addF(c,q,v){const[t,n,w]=v.split('|');if(J.items.length>=40)return;const s=looks(newS(t));s.t=S.t;s.b=S.b;s.bg=S.bg;s.fo=S.fo;for(const k of['dl','db','dr','bk','dpos','sc','hs','hg'])s[k]=S[k];s.W=+w;if(t!=='Ropero'&&+w<500)for(const z of s.cols[0].zones)z.d=1;if(t==='Ropero'){if(+w<1000)s.cols=s.cols.slice(0,1);if(room().h){s.H=clamp(room().h-100,[1200,2400]);setTot(s)}}s.q=+n;for(let i=2;J.items.some(x=>x.name===s.name);i++)s.name=`${t} ${i}`;J.items.push(s);J.cur=J.items.length-1;refresh();const p=J.mon.pl[J.mon.pl.length-1];if(p)mk=pkey(p)},
  addB(c,q,v){
    const[i,row]=v.split('|'),k=room().c[i],w=k.o==='a'?+i:+i+1,o=k.o==='a'?+i+1:+i,sd=k.o==='a'?'r':'l',n=row==='h'?'Alacena':'Bajo de cocina',P0=newS(n),y=row==='h'?hangY(hTot(P0)):0,[a,b]=[y,y+hTot(P0)],L=gaps(w,a,b),e=sd==='r'?L[L.length-1]:L[0],end=e&&(sd==='r'?e[1]>=wid(w)-resv(w,'r',a,b)-1:e[0]<=resv(w,'l',a,b)+1),d=cdep(o,sd==='r'?'l':'r',a,b)+k.f,W=end?Math.min(d+450,Math.floor(e[1]-e[0])):0;
    if(J.items.length>=40)return;if(W<d+250){note=`No hay sitio en esa esquina: hacen falta al menos ${Math.round(d+250)} mm libres en ${J.mon.walls[w].name}. Mueve o quita el mueble que está ahí.`;return}
    const s=blindOf(n,sd,d,W);s.t=S.t;s.b=S.b;s.bg=S.bg;s.fo=S.fo;pushI(s,[[w,sd==='r'?e[1]-W:e[0],y]]);J.cur=J.items.length-1;mw=w;const p=J.mon.pl[J.mon.pl.length-1];mk=pkey(p)},
  delS(c,q,v){sel.g=-1;if(q.sp.length===q.s)q.sp.splice(v,1);q.s--},even(c,q){q.sp=[]},
  zu(c,q,v){zMove(+v,-1)},zd(c,q,v){zMove(+v,1)},zx(c,q,v){zDel(+v)},za(c,q,v){zAdd(v)},
  addS(c,q){if(q.k==='drawer')c.zones.splice(sel.z,0,Z('open',{s:1}));else if(gapN()>=0){if(q.s>=12)return;const j=gapN(),e=gapsQ(q,zone())[j];q.sp=zone().pos.map(Math.round).sort((a,b)=>a-b);q.sp.splice(j,0,Math.round((e.lo+e.hi-S.t)/2));q.s++;sel.g=-1}else addShelf(q)},
  addP(c,q){if(q.k==='drawer')c.zones.splice(sel.z,0,Z('door'));else if(gapN()>=0&&q.k!=='door')carve(c,q,gapN(),'door');else{q.k='door';if(q.dir==='side')q.d=R.cols[sel.c].w>600?2:1}},
  addC(c,q){if(gapN()>=0)carve(c,q,gapN(),'drawer',{n:1});else if(q.k==='drawer'){q.n=Math.min(10,q.n+1);if(q.h)q.h+=160}else{const h=zone().h,nh=Math.min(200,Math.max(100,Math.round((h-S.t)/2)));c.zones.splice(sel.z+1,0,Z('drawer',{h:nh,n:1}));if(q.h)q.h=Math.max(60,h-nh-S.t);sel.z++}},
  addD(){if(S.cols.length<8){S.cols.splice(sel.c+1,0,{w:0,zones:[Z('open')]});sel={c:sel.c+1,z:0}}},
  split(c,q){if(c.zones.length<10){const f=zone().h-S.t,h=Math.floor(f/2);c.zones.splice(sel.z+1,0,Z('open',{h}));if(q.h)q.h=f-h}},
  up(c){c.zones.splice(sel.z-1,0,c.zones.splice(sel.z,1)[0]);sel.z--},down(c){c.zones.splice(sel.z+1,0,c.zones.splice(sel.z,1)[0]);sel.z++},
  delZ(c){c.zones.splice(sel.z,1)},delC(){S.cols.splice(sel.c,1)},dupC(c){if(S.cols.length<8)S.cols.splice(sel.c+1,0,structuredClone(c))},
  dir(c,q,v){if(v!==q.dir)noTr(q);q.dir=v;q.i=0;q.ih=0;q.d=v==='side'&&R.cols[sel.c].w>600?2:1},
  ff(c,q,v){if(v==='1'){q.ff=true;q.n=1}else delete q.ff},skn(c,q,v){S.skn=+v;const a=v==='2'?800:550;S.skw=Math.max(250,Math.min(a,Math.floor(Math.max(...R.cols.map(c=>c.w))-(S.skm==='e'?30:20))))},skm(c,q,v){S.skm=v},skt(c,q,v){S.skt=v},
  skO(c,q,v){
    if(v!=='1'){S.sk=false;for(const c of S.cols)for(const z of c.zones)delete z.ff;note='Sin tarja: el techo vuelve a ser completo. Revisa los espacios de arriba, porque pudieron cambiar al ponerla.';return}
    S.sk=true;OPEN.tar=true;const i=R.cols.reduce((a,c,j,L)=>c.w>L[a].w+.5?j:a,0),rc=R.cols[i],cz=S.cols[i].zones,done=[];S.skx=0;S.skw=Math.max(250,Math.min(S.skw,Math.floor(rc.w-(S.skm==='e'?30:20))));S.skd=Math.max(200,Math.min(S.skd,Math.floor(S.D-(isIn()?S.t:0)-2*S.t-(S.fo?bfOf(S):0)+25)));
    const lim=S.H-S.skh-20; // lo que queda por encima tiene que ir libre
    cz.forEach((z,j)=>{const g=rc.zones[j];if(g.y+g.h<=lim)return;
      if(z.k==='drawer'){if(g.h<=260&&j<cz.length-1){z.ff=true;z.n=1;done.push('el cajón de arriba es ahora un frente falso')}else{Object.assign(z,Z('door',{h:z.h,d:rc.w>600?2:1}));noTr(z);done.push('los cajones de arriba pasaron a ser puerta')}return}
      if(z.k==='door'&&z.i){z.i=0;z.ih=0;done.push('se quitaron los cajones de detrás de la puerta')}
      if(z.s){const ok=(g.pos||[]).filter(p=>g.y1+p+S.t<=S.H-S.skh-150).map(Math.round);if(ok.length<z.s){done.push('se quitaron las repisas que chocaban');z.s=ok.length;z.sp=ok}}});
    note=`Tarja puesta.${done.length?` Para hacerle sitio, ${joinY([...new Set(done)])}.`:''} Escribe abajo las medidas de la tuya.`},
  k(c,q,v){if(gapN()>=0){if(v!==q.k)carve(c,q,gapN(),v);return}if(v!==q.k)noTr(q);q.k=v;if(v==='door'&&q.dir==='side')q.d=R.cols[sel.c].w>600?2:1},d(c,q,v){q.d=+v},side(c,q,v){q.side=v},
  's+'(c,q){sel.g=-1;addShelf(q)},'s-'(c,q){sel.g=-1;if(q.s){if(q.sp.length===q.s)q.sp.pop();q.s--}},'i+'(c,q){q.i=Math.min(8,q.i+1)},'i-'(c,q){q.i=Math.max(0,q.i-1);if(!q.i)q.ih=0},'n+'(c,q){q.n=Math.min(10,q.n+1)},'n-'(c,q){q.n=Math.max(1,q.n-1)},
  cm(c,q,v){J.cm=v;cq=null},vg(c,q,v){S.vg=v},vgAll(){for(const s of J.items)s.vg=S.vg;note='Veta cambiada en todos los muebles.'},
  top(c,q,v){S.top=v},cst(c,q,v){const[d,x]=v.split('|'),l=d==='l'?+x:+topOn(S,'l'),r=d==='r'?+x:+topOn(S,'r');S.top=l&&r?'over':l?'l':r?'r':'in'},bot(c,q,v){S.bot=v},fo(c,q,v){S.fo=v==='1'},dpos(c,q,v){S.dpos=v},dpAll(){const v=isIn()?'inset':'over';for(const s of J.items)s.dpos=v;note='Posición cambiada en todos los muebles.'},bk(c,q,v){S.bk=v},dl(c,q,v){S.dl=v},db(c,q,v){S.db=v},sc(c,q,v){S.sc=v},hs(c,q,v){S.hs=v;zsOf(S).forEach(clrO)},hb(c,q,v){S.hb=v;for(const z of zsOf(S))delete z.ob},zhs(c,q,v){if(v===S.hs)delete q.os;else q.os=v||'a'},zhb(c,q,v){if((v==='b'?'b':'')===(S.hb||''))delete q.ob;else q.ob=v},zAll(c,q){const m=opOf(S,q),h=ghOf(S,q),b=hbOf(S,q);S.hs=m;if(m==='g'){S.hg=h;if(q.k==='door'&&q.dir==='side'&&!q.i)S.hb=b}zsOf(S).forEach(clrO);note='Todo el mueble se abre igual.'},tv(c,q,v){S.tv=v==='1';if(S.tv)S.top='over'},hsAll(){for(const s of J.items){for(const k of['hs','hg','hb'])s[k]=S[k];if(s!==S)zsOf(s).forEach(clrO)}note='Todos los muebles se abren igual.'},clAll(){for(const s of J.items)if(hasF(s))s.cl=S.cl;note='Color cambiado en todos los muebles con forro.'},djAll(){for(const s of J.items)for(const k of['dl','db','dr','sc'])s[k]=S[k];note='Cajones cambiados en todos los muebles.'},
  sup(c,q,v){ // entre zócalo y patas se conserva el alto total: el cuerpo gana o pierde lo que medía el apoyo
    const was=S.pat?'p':S.z?'z':'n';if(v===was)return;if(was==='z')S.zp=S.z;
    if(v==='p'){if(was==='z'){S.ph=clamp(S.z,LIM['S.ph']);S.H=clamp(S.H-S.ph,LIM['S.H'])}S.z=0;S.pat=true}
    else{if(was==='p'&&v==='z'){S.z=clamp(S.ph,LIM['S.z']);S.H=clamp(S.H+S.z,LIM['S.H'])}else S.z=v==='z'?S.zp||70:0;S.pat=false;S.tot=0}},hm(c,q,v){S.tot=v==='t'?S.H+S.ph:0},tp(c,q,v){q.tp=v;q.ty=0},tq(c,q,v){q.tq=v;q.tx=0},to(c,q,v){q.to=v},trNo(c,q){noTr(q)},trAll(c,q){for(const z of likeTr(q))for(const k of TR)z[k]=q[k];note='Agarraderas cambiadas en todo el mueble.'},item(c,q,v){if(ds==='l'){if(des()&&is3&&room())inR=true;ds='m'}goto(+v)},sepU(){const p=curU(),o=S,s=structuredClone(S);if(!p||o.q<2)return;s.id=uid();s.q=1;const n=s.name.replace(/ \d+$/,'');for(let i=2;J.items.some(x=>x.name===s.name);i++)s.name=`${n} ${i}`;o.q--;for(const v of J.mon.pl)if(v.id===o.id&&v.n>p.n)v.n--;p.id=s.id;p.n=1;mk=pkey(p);J.items.push(s);J.cur=J.items.length-1;note='Ahora es independiente: lo que cambies aquí no toca a los demás.'},
  addW(){J.mon.walls.push({name:`Pared ${J.mon.walls.length+1}`,w:0});mw=J.mon.walls.length-1;OPEN.org=true},
  delW(){J.mon.walls.splice(mw,1);let x=Math.max(0,...onWall(0).map(u=>u.p.x+u.w));for(const p of J.mon.pl)if(p.w===mw){const u=unit(p);p.w=0;if(mw){p.x=x;x+=u.w}}else if(p.w>mw)p.w--;mw=0},
  mto(c,q,v){const u=unit(curU());if(room()){u.p.w=mw=+v;place(u.p,[+v]);if(isLU())aimC();return}u.p.x=Math.max(0,...onWall(+v).filter(o=>(o.p.y<1)===(u.p.y<1)).map(o=>o.p.x+o.w));u.p.w=mw=+v},
  mh(c,q,v){curU().y=v==='h'?1400:0},mL(){swapU(-1)},mR(){swapU(1)},enM(c,q,v){J.mon.seq={m:v,o:v==='own'?setOrder().map(e=>pkey(e.u.p)):J.mon.seq?.o||[]};SC=null},
  enU(c,q,v){const o=setOrder().map(e=>pkey(e.u.p)),i=o.indexOf(v);if(i>0)[o[i-1],o[i]]=[o[i],o[i-1]];J.mon.seq={m:'own',o};SC=null},enD(c,q,v){const o=setOrder().map(e=>pkey(e.u.p)),i=o.indexOf(v);if(i>=0&&i<o.length-1)[o[i+1],o[i]]=[o[i],o[i+1]];J.mon.seq={m:'own',o};SC=null},
  enJ(c,q,v){(J.mon.nj??=[]).push(v);SC=null;note='Quedan sin unir. Puedes cambiarlo en “Unión entre muebles”.'},addU(c,q,v){const n=J.items.length;A.addI(c,q,v);if(J.items.length>n){refresh();const p=J.mon.pl.find(p=>p.id===J.items[n].id);if(p){mk=pkey(p);mw=p.w}OPEN.traer=false}},
  mtidy(){for(const row of[0,1]){const U=onWall().filter(u=>(u.p.y>=1)==row).sort((a,b)=>a.p.x-b.p.x);let last=[];for(const u of U){const near=last.filter(o=>o.p.y<u.p.y+u.h-1&&u.p.y<o.p.y+o.h-1);u.p.x=last.length?Math.max(U[0].p.x,...near.map(o=>o.p.x+o.w)):u.p.x;last.push(u)}}},
  mnum(){let c=0;J.mon.walls.forEach((w,i)=>{for(const u of byPlace(onWall(i)))u.p.c=++c})},
  bring(c,q,v){const[a,b]=v.split('.'),L=saved[Object.keys(saved)[a]]?.items||[];for(const s of b==='*'?L:[L[+b]])if(s&&J.items.length<40){const n=cleanS(s),L=J.items.map(x=>x.name);delete n.id;if(L.includes(n.name))n.name=numNm(n.name,L);J.items.push(n)}note='Añadido al final de la primera pared. Arrástralo a su sitio.';mw=0;OPEN.traer=false;refresh();const p=J.mon.pl[J.mon.pl.length-1];if(p)mk=pkey(p)},addI(c,q,v){adding=false;if(J.items.length<40){if(ds==='l')ds='m';const s=newS(v);s.t=S.t;s.b=S.b;s.bg=S.bg;s.fo=S.fo;for(const k of['dl','db','dr','bk','dpos','sc','hs','hg'])s[k]=S[k];for(const k of['cb','cf'])if(!G.mats.some(m=>m.id===s[k]))s[k]=S[k];if(J.items.some(x=>x.name===v))s.name=numNm(v,J.items.map(x=>x.name));if(room()&&wid()){const u=hangs(s),[y0,y1]=u?[hangY(s.H),hangY(s.H)+s.H]:[0,s.H],g=big(gaps(mw,y0,y1)),f=Math.floor(g[1]-g[0]);if(f<s.W&&!J.mon.walls.some((_,i)=>gaps(i,y0,y1).some(x=>x[1]-x[0]>=s.W-1))){if(f>=300){s.W=f;note=`Se ajustó a ${f} mm, lo que queda libre en ${wall().name}.`}else note=`En ${wall().name} ya no queda sitio para otro mueble en esa fila.`}}J.items.push(s);goto(J.items.length-1)}},
  dupI(){if(J.items.length<40){const s=structuredClone(S);delete s.id;s.name=numNm(s.name,J.items.map(x=>x.name));J.items.splice(J.cur+1,0,s);J.cur++}},delI(){J.items.splice(J.cur,1);goto(Math.max(0,J.cur-1))},
  seqM(c,q,v){const was=seqOf(S);setSeq(v);noF=false;if(v==='own'&&(was!=='own'||!S.seq.o.length))sed=true},seqAll(){for(const s of J.items)s.seq={m:seqOf(S),o:s.seq?.o||[],ok:s.seq?.ok||[]};note='Secuencia aplicada a todos los muebles.'},
  sqA(c,q,v){S.seq.o=S.seq.o.filter(k=>k!==v);S.seq.o.push(v);pk=null},sqX(c,q,v){S.seq.o=S.seq.o.filter(k=>k!==v)},sqV(){S.seq.o=[]},
  sqU(c,q,v){const o=S.seq.o,i=o.indexOf(v);if(i>0)[o[i-1],o[i]]=[o[i],o[i-1]]},sqD(c,q,v){const o=S.seq.o,i=o.indexOf(v);if(i>=0&&i<o.length-1)[o[i+1],o[i]]=[o[i],o[i+1]]},
  okA(c,q,v){S.seq.ok=[...new Set([...S.seq.ok,v])];pk=null},okX(c,q,v){S.seq.ok=S.seq.ok.filter(k=>k!==v)},okV(){S.seq.ok=[]},thaw(){J.frozen=null}
};
const expJ=J=>{const ids=new Set(J.items.flatMap(s=>[s.cb,s.cf,s.cl]));give(fname(J.name)+'.json',JSON.stringify({v:2,app:APP,J:{...J,frozen:null,asg:[]},mats:G.mats.filter(m=>ids.has(m.id)),hinges:G.hinges.filter(h=>J.items.some(s=>s.cols.some(c=>c.zones.some(q=>q.hg===h.id))))}))};
const top=i=>requestAnimationFrame(()=>$(i)?.scrollIntoView());let imgFor=null;
const wipe=()=>{hist=[];hi=-1};
const B={
  ajO(){inR=false;ds='l';if(tab!=='d')setTab('d');ajNew();note='';panel();$('panel').scrollTop=0},ajX(){aj=null;panel();$('panel').scrollTop=0},ajm(v){aj.m=v;panel()},ajr(v){ajNew(v);panel()},ajall(v){aj.no=new Set(+v?[]:rowU(mw,aj.row).map(u=>u.p.c));panel()},
  goF(){ds='x';OPEN.for=true;note='';panel();$('s-for')?.scrollIntoView({block:'start'})},
  mv3(){if(!is3)go3();if(!des())setVm('d');setMv(true)},plv(v){plv=v;panel()},gp(v){cur();sel={...sel,g:+v};draw();panel();dims3()}, // no pasan por deshacer
  ds(v){if(v==='l'||ds==='l')inR=false;ds=v;note='';$('panel').scrollTop=0;panel()},cs(v){if(v!=='t')cs=v;setTab(v==='t'?'t':'c')},tab(v){if(v==='m')ms='a';setTab(v)},jump(v){jumpTo(FI[+v][3])},
  adding(){adding=!adding;panel();if(adding)$('panel').scrollTop=0},rrow(v){rrow=v;panel()},goL(){inR=false;ds='l';setTab('d')},solo(){inR=false;panel()},toR(){pickR(pkey(J.mon.pl.find(p=>p.id===S.id)))},freeR(){freeR()},mpick2(v){if(des()&&is3){pickR(v);return}selU(v);draw();if(is3)build3();panel()},feS(v){os=+v===os?-1:+v;draw();if(is3)build3();panel()},mwall(v){mw=+v;os=-1;const u=onWall()[0];if(u)mk=pkey(u.p);if(isLU())aimC();draw();if(is3)build3();panel()},mpick(v){selU(v);draw();if(is3)build3();panel();$('panel').scrollTop=0},medit(){ds=room()?'m':'e';J.cur=unit(curU()).i;sel={c:0,z:0};refresh();setTab('d')},
  noF(){noF=!noF;build3();panel()},sqE(){sback=null;sed=true;pk=null;S.seq.o=orderOf(S,R,'own',S.seq.o).slice(0,S.seq.o.length);build3();panel();$('panel').scrollTop=0},sqOk(){sed=false;pk=null;noF=false;commit();build3();panel();$('panel').scrollTop=0},
  enAdd(){OPEN.traer=true;panel();top('s-traer')},armU(v){J.cur=+v;sel={c:0,z:0};refresh();setMs('a')},
  goSeq(){if(isSet()&&J.mon.pl.length>1){if(sst>=0)setStep(-1);OPEN.ens=true;panel();top('s-ens');return}if(tab!=='m')setTab('m');if(ms!=='a')setMs('a');OPEN.seq=true;if(!is3)go3();panel();top('s-seq')},ms(v){setMs(v)},armI(v){sed=false;pk=null;J.cur=+v;sel={c:0,z:0};stp=-1;shown=null;refresh();syncView();panel()},stepB(){setStep(stepNow()-1)},stepF(){setStep(stepNow()+1)},stepG(v){setStep(+v)},
  armPdf(v){J.mon.fix=true;commit();const L=v==='*'?J.items.map((x,i)=>i):[J.cur];showPdf(fname(v==='*'?J.name:S.name)+' guia de armado.pdf',()=>armadoPdf(L))},
  mguide(){J.mon.fix=true;commit();showPdf(fname(J.name)+' guia de montaje.pdf',()=>guidePdf())},mtags(){J.mon.fix=true;commit();showPdf(fname(J.name)+' rotulos.pdf',()=>tagsPdf())},
  async upd(){
    const m=t=>{if($('updmsg'))$('updmsg').textContent=t};if(!reg){m('Este navegador no guarda la app; recarga la página para tener la última versión.');return}
    if(!navigator.onLine){m('Sin conexión. Vuelve a intentarlo cuando tengas internet.');return}
    m('Buscando…');
    try{await reg.update();if(reg.installing||reg.waiting){m('Descargando la actualización…');return}
      if(await pending())return;const t=await(await fetch('version.js?'+Date.now(),{cache:'no-store'})).text();
      m(t.includes(VERSION)?`Ya tienes la última versión, la ${APP}.`:'Hay una versión nueva, pero todavía se está publicando. Prueba en unos minutos.')
    }catch{m('No se pudo comprobar. Revisa tu conexión.')}},
  apply(){applyUpd()},askback(){back=true;panel()},noback(){back=false;panel()},goback(){goBack()},lab(v){lab=v;panel()},goM(){em=S.cf;goShop('mats','d')},goB(){goShop('biz','p')},goLg(){goShop('logo','p')},goP(){goShop('prec','p')},goG(){goShop('gan','p')},shopB(){leaveShop()},goE(){goTeam('','m')},
  emA(){const e={id:uid(),name:'Empleado '+(G.emp.length+1),r:'t',tel:''};G.emp.push(e);emo=e.id;emx=null;note='';store();panel();const i=$(id(`E.${e.id}.name`));i?.focus();i?.select()},emO(v){emo=emo===v?null:v;emx=null;note='';panel()},emR(v){EM(emo).r=v;store();panel()},emD(v){emx=v||null;panel()},
  emDD(v){for(const{j}of jobsOf(v))modP(j.key,j=>{j.asg=j.asg.filter(a=>a.e!==v)});G.emp=G.emp.filter(e=>e.id!==v);emo=emx=null;store();panel()},
  agX(v){const[k,e]=v.split('|');modP(k,j=>{j.asg=j.asg.filter(a=>a.e!==e)});panel()},agR(v){const[k,e,r]=v.split('|');modP(k,j=>{j.asg.find(a=>a.e===e).r=r});panel()},agS(v){sendJob(...v.split('|'))},agO(k){if(openP(k)){ms='q';setTab('m')}},
  async rcv(){const e=$('rcv');if(!e?.value.trim())return;const ok=await recv(e.value);if(ok)refresh();panel();$('panel').scrollTop=0},wkS(){wkSend()},
  toHome(){location.hash='inicio';showHome(true)},
  imp(){$('file').click()},exp(){pinLk()?pinAsk():expJ(J)},
  pinO(){pinOpen()},pinB(){pinF=!pinF;pinM='';panel()},pinS(){pinSet()},pinK(){pinR='';panel()},pinG(){pinAsk()},pinL(){pinShut()},pinN(){goShop('pin','p')},pinX(){if(pinLk())return;cnd=null;pinA=false;pinSv();pinBody();note='Candado quitado.';panel()},
  async backup(){if(pinLk())return pinAsk();keep();if(await give('Copia del taller.json',JSON.stringify({v:2,app:APP,J,G,saved}))){try{localStorage.setItem(CKEY,Date.now())}catch{}}},csv(){give(fname(J.name)+' cortes.csv','\ufeff'+list(';'))},
  labels(){J.mon.fix=true;commit();showPdf(fname(J.name)+' etiquetas.pdf',()=>labelsPdf())},pdfcut(){showPdf(fname(J.name)+' plano de corte.pdf',()=>cutPdf())},mnE(v){mnE=mnE===v?'':v;panel()},mnS(v){mnS=v;panel()},mnA(v){const[k,g]=v.split('|'),D=mnD(mnS,k);D.a??=[];if(D.a.length>=20)return;const i=uid();D.a.push({i,x:'',...(g?{g}:{})});panel();$('panel').querySelector(`[data-me="${k}|${i}"]`)?.focus()},mnN(){const k='x'+uid();Object.assign(mnD(mnS,k),{t:'Tema nuevo',a:[{i:uid(),x:''}]});mnE=k;mnSave();panel();const e=$('panel').querySelector(`[data-me="${k}|t"]`);e?.focus();e?.select()},mnR(v){delete J.mn.ed[v];if(mnS==='G')delete G.man.ed[v];mnSave();panel()},mnX(v){if(G.man.ed[v]&&mnS!=='G'){J.mn.on=J.mn.on.filter(x=>x!==v);if(mnOn(v))J.mn.off.push(v);note='Este tema es de todos los proyectos: aquí solo se dejó de incluir.'}else{delete G.man.ed[v];delete J.mn.ed[v]}mnE='';mnSave();panel()},care(){if(pinLk())return pinAsk();showPdf(fname(J.name)+' manual de cuidado.pdf',()=>carePdf())},quote(){if(pinLk())return pinAsk();showPdf(fname(J.name)+' presupuesto.pdf',()=>quotePdf())},
  async copy(){try{await navigator.clipboard.writeText(list('\t'));note='Lista copiada. Puedes pegarla en una hoja de cálculo.'}catch{note='No se pudo copiar.'}panel()},
  ed(v){em=em===v?null:v;note='';panel()},addM(){const m=mat(uid(),'Melamina nueva','#d8d2c6',false),l=G.mats[G.mats.length-1];m.SL=l.SL;m.SA=l.SA;G.mats.push(m);em=m.id;note='';panel();store();const e=$(`i-M-${m.id}-name`);e.focus();e.select()},
  delM(v){if(G.mats.length>1&&!used(v)){G.mats=G.mats.filter(m=>m.id!==v);G.off=G.off.filter(o=>o.mat!==v);em=null;refresh();panel();store()}},
  tex(v){imgFor=v;$('img').click()},logo(){imgFor='logo';$('img').click()},nologo(){G.biz.logo=null;panel();store()},wm(v){G.biz.wm=+v;panel();store()},
  fxo(){fxShow(true)},zs(v){const[z,g]=v.split('.').map(Number);sel={c:sel.c,z,g};draw();panel();dims3()},zc(v){sel={c:+v,z:0,g:-1};draw();panel();dims3()},
  xpS(v){xi=+v===xi?-1:+v;draw();if(is3)build3();panel()},
  cvs(v){const[a,b]=v.split('-').map(Number);goSh(a,b);cpk=0;panel()},cvp(v){cutOn=true;pickPc(+v);panel();$('panel').querySelector('tr.on')?.scrollIntoView({block:'nearest'})},
  cqo(v){const[a,b]=v.split('-').map(Number);goSh(a,b);cpk=0;cq={g:a,s:b,n:0};panel();$('cq'+v)?.scrollIntoView({block:'start'})},cqx(){const k=cq&&`cq${cq.g}-${cq.s}`;cq=null;panel();$(k)?.scrollIntoView({block:'start'})},
  cqn(v){if(!cq)return;const n0=cq.n;cq.n=+v;const s=plan().P[cq.g]?.sheets[cq.s];if(!s){cq=null;panel();return}if(cq.n)cqSave(cqId(s),cq.n);panel();if(!n0!==!cq.n)$(`cq${cq.g}-${cq.s}`)?.scrollIntoView({block:'start'})},
  vetaS(v){M(v).veta=true;note='Listo: sus piezas ya no se giran.';refresh();panel();store()},vetaN(v){M(v).liso=true;panel();store()},notex(v){M(v).tex='';refresh();panel();store()},turn(v){const m=M(v),i=IMG.get(m.id)?.img;if(!i?.naturalWidth)return;m.tex=toJpeg(i,512,512,true);[m.tw,m.th]=[Math.round(clamp(m.th,LIM['M.tw'])),m.tw];refresh();panel();store()},
  eh(v){eh=eh===v?null:v;panel()},addH(){const h=hin(uid(),'Bisagra nueva',110,15,22);G.hinges.push(h);eh=h.id;panel();store();const e=$(`i-H-${h.id}-name`);e.focus();e.select()},
  df(v){const[k,x]=v.split('|');G.def[k]=x==='true'?true:x==='false'?false:x;store();panel()},dfR(){G.def=newG().def;note='Listo: los proyectos nuevos usan otra vez los valores de fábrica.';store();panel()},
  dfS(){const d=G.def;for(const k of['t','b','bg','fo','bk','bot','dl','db','sc','hs','cb','cf'])d[k]=S[k];d.top=S.top==='over'?'over':'in';d.sup=S.pat?'p':S.z?'z':d.sup;if(S.pat)d.ph=S.ph;else if(S.z)d.z=S.z;note='Guardado. Los proyectos nuevos empezarán con los materiales, el fondo, el apoyo y el armado de este mueble.';store();panel()},
  delH(v){if(G.hinges.length>1&&!usedH(v)){G.hinges=G.hinges.filter(h=>h.id!==v);eh=null;refresh();panel();store()}},
  addO(){const g=k=>Math.round(parseFloat($('o-'+k).value.replace(',','.'))||0),o={id:uid(),mat:$('o-mat').value,t:g('t'),l:g('l'),a:g('a'),q:g('q')||1};if(o.t>0&&o.l>=50&&o.a>=50){G.off.push(o);note=''}else note='Escribe el espesor, el largo y el ancho del retazo.';const y=$('panel').scrollTop;panel();$('panel').scrollTop=y;store()},
  delO(v){G.off.splice(v,1);panel();store()},
  cutdone(){const{Q,P}=plan();for(const g of P)for(const s of g.sheets){if(s.off){const o=G.off.find(o=>o.id===s.off);if(o&&--o.q<1)G.off.splice(G.off.indexOf(o),1)}for(const r of s.rest){const e=G.off.find(o=>o.mat===g.mat&&o.t===g.th&&o.l===r.l&&o.a===r.a);e?e.q++:G.off.push({id:uid(),mat:g.mat,t:g.th,l:r.l,a:r.a,q:1})}}
    J.upd=Date.now();J.frozen={P,sig:Q.sig,date:today()};wipe();act();note='Retazos actualizados.';panel()}
};
// ---------- Buscar una opción ----------
// Cada entrada lleva al sitio exacto: t pestaña, d parte de Diseño, c parte de Cortes, m parte de Armado, s sección, f lo que se resalta, k tipo de espacio que hace falta, v vista 3D
const FI=[
['Diseño','Medidas del lugar: recta, en L o en U','pared paredes forma izquierda derecha lado habitacion cocina techo ancho espacio',{t:'d',d:'l'}],
['Diseño','Saber qué ancho de mueble cabe','espacio libre pared llenar tamaño sobra',{t:'d',d:'l',f:'#rfree'}],
['Diseño','Ventanas, puertas, apagadores y tomas','toma corriente enchufe contacto centro de carga caja electrica breaker luz pared obstaculo ventana puerta',{t:'d',d:'l',f:'.ftg'}],
['Diseño','Persona de 1,70 m para ver el tamaño','humano figura escala maniqui altura cliente 3d',{v:'c'}],
['Diseño','Ajustar los muebles al ancho de la pared','agrandar estirar llenar repartir mismo tamaño automatico sobra falta',{t:'d',d:'l',f:'[data-a=ajO]'}],
['Diseño','Tarja o fregadero, con su llave','lavabo sink hueco cubierta plomeria tuberia desague cespol tina frente falso amarre',{t:'d',d:'x',s:'tar'}],
['Diseño','Lugar para estufa o refrigerador','electrodomestico nevera cocina horno',{t:'d',d:'l',f:'.ftg'}],
['Diseño','Cubierta de la cocina','encimera barra granito cuarzo marmol piedra zoclo salpicadero tapa superficie',{t:'d',d:'l',s:'cub'}],
['Diseño','Repisa o panel a medida','custom personalizado libre suelto pieza especial lateral entrepaño tapa tabla',{t:'d',d:'e',s:'lib'}],
['Diseño','Resolver una esquina','ciego esquinero relleno rincon',{t:'d',d:'l',s:'esq0'}],
['Diseño','Mueble con frente ciego','esquina rincon tapa fija',{t:'d',d:'x',s:'cie'}],
['Diseño','Cambiar ancho, alto o profundidad','medidas tamaño dimensiones grande chico fondo',{t:'d',d:'m',f:'#i-S-W'}],
['Diseño','Poner puertas','puerta hoja bisagra abrir cerrar abatible',{t:'d',d:'e',f:'.add'}],
['Diseño','Poner cajones','cajon gaveta',{t:'d',d:'e',f:'.add'}],
['Diseño','Poner o mover repisas','repisa entrepaño estante peldaño altura',{t:'d',d:'e',f:'.add'}],
['Diseño','Puerta o cajones en un solo hueco','repisa dividir separar espacio vacio abierto entre repisas parte',{t:'d',d:'e',f:'.add'}],
['Diseño','Poner cajones detrás de una puerta','cajones interiores internos',{t:'d',d:'e',k:'door',f:'[data-a="i+"]'}],
['Diseño','Poner una barra para colgar ropa','tubo closet ropero colgador',{t:'d',d:'e',k:'x',f:'#i-q-rod'}],
['Inicio','Copiar un mueble desde una foto','imagen camara escanear fotografia copia generar 3d ia',{f:1}],
['Diseño','Cambiar de lugar cajones, puertas y repisas','orden mover subir bajar cajon en medio centro espacios acomodar reordenar intercambiar',{t:'d',d:'e'}],
['Diseño','Añadir una columna o dividir un espacio','division vertical separar partir modulo',{t:'d',d:'e',s:'ord'}],
['Diseño','Puertas y cajones sin agarraderas','sin agarradera hueco mano gola uñero empujar push pulsador tirador jaladera liso minimalista',{t:'d',d:'x',s:'luz'}],
['Diseño','Mover las agarraderas','agarradera tirador jaladera manija',{t:'d',d:'e',k:'f',s:'tir'}],
['Diseño','Elegir las bisagras de una puerta','bisagra herraje cazoleta',{t:'d',d:'e',k:'door',s:'bis'}],
['Diseño','Puertas que abren hacia arriba o abajo','abatible elevable piston',{t:'d',d:'e',k:'door',f:'[data-a=dir]'}],
['Diseño','Zócalo o patas','base apoyo piso altura tornillos pata cocina',{t:'d',d:'m',f:'[data-a=sup]'}],
['Diseño','Color del forro distinto al de las puertas','melamina exterior lateral combinar',{t:'d',d:'a'}],
['Diseño','Veta vertical u horizontal en puertas y cajones','sentido direccion madera girar linea',{t:'d',d:'a'}],
['Diseño','Cambiar la melamina o el color','material textura tablero madera veta',{t:'d',d:'a',f:'#i-S-cb'}],
['Diseño','Cambiar el espesor del tablero','grosor grueso 15 18 mm',{t:'d',d:'a',f:'#i-S-t'}],
['Diseño','Techo y base: entre los costados o por fuera','piso tapa superior inferior',{t:'d',d:'x',s:'cor'}],
['Diseño','Fondo: por dentro, por fuera, grueso o sin fondo','trasera respaldo espalda mismo espesor melamina',{t:'d',d:'x',s:'fon'}],
['Diseño','Forro exterior','panel lateral tapa costado vista base abajo colgado alacena',{t:'d',d:'x',s:'for'}],
['Diseño','Puertas por dentro o por fuera de las paredes','posicion embutida sobrepuesta',{t:'d',d:'x',s:'luz'}],
['Diseño','Luz entre puertas y cajones','separacion holgura espacio milimetros',{t:'d',d:'x',s:'luz'}],
['Diseño','Cómo se arman los cajones','laterales base interna externa ranura caja',{t:'d',d:'x',s:'cjs',k:'cj'}],
['Diseño','Añadir otro mueble al proyecto','cocina conjunto varios modulo',{t:'d',d:'m',f:'[data-a=adding]'}],
['Diseño','Duplicar o quitar un mueble','copiar borrar eliminar',{t:'d',d:'m',f:'[data-a=dupI]'}],
['3D','Ver el mueble en 3D como lo verá el cliente','render presentar mostrar',{v:'c'}],
['3D','Ver cotas y números de pieza en 3D','medidas diseñador',{v:'d'}],
['3D','Ver las piezas numeradas para instalar','instalador numero',{v:'i'}],
['Precio','Ver el precio y el presupuesto','cotizacion pdf costo total cliente',{t:'p',f:'#out'}],
['Precio','Cambiar los textos del manual de cuidado','editar contenido temas consejos portada',{t:'p',s:'man'}],
['Precio','Manual de cuidado y mantenimiento para el cliente','instrucciones limpieza entrega garantia pdf logo',{t:'p',f:'[data-a=care]'}],
['Precio','Poner el nombre del proyecto y del cliente','renombrar contacto numero',{t:'p',s:'cli'}],
['Precio','Horas de trabajo, ganancia y transporte','mano de obra margen',{t:'p',s:'mano'}],
['Precio','Precio de los materiales','costo tablero canto corredera melamina bisagra agarradera',{t:'p',s:'prec'}],
['Cortes','Lista de piezas para cortar','despiece medidas csv excel copiar',{t:'c',c:'l'}],
['Cortes','Plano de corte de los tableros','optimizar acomodo hoja sierra',{t:'c',c:'t'}],
['Cortes','Acomodar las piezas: menos cortes, tiras o retazos grandes','optimizar optimizacion desperdicio sobrante sierra acomodo',{t:'c',c:'t'}],
['Cortes','Orden de los cortes, paso a paso','secuencia numeracion sierra tope medida seguir',{t:'c',c:'t'}],
['Cortes','Imprimir etiquetas para las piezas','numero pegatina',{t:'c',c:'e'}],
['Cortes','Dónde perforar las bisagras','perforado cazoleta taladro',{t:'c',c:'l',f:'#drill'}],
['Armado','Guía de armado paso a paso','instrucciones ensamblar pdf',{t:'m',m:'a'}],
['Armado','Elegir o reproducir la secuencia de instalación','orden animacion pasos',{t:'m',m:'a',s:'seq'}],
['Armado','Colocar varios muebles en la pared','distribucion ubicar habitacion cocina',{t:'m',m:'u'}],
['Armado','Mover un mueble en la pared','arrastrar posicion lugar cambiar izquierda derecha altura colgado',{t:'m',m:'u',f:'[data-a=mL]'}],
['Armado','Orden para instalar todo el conjunto','secuencia instalacion reproducir muebles cocina',{t:'m',m:'u',s:'ens'}],
['Armado','Unir un mueble con otro','tornillos union atornillar vecinos juntar',{t:'m',m:'u',s:'uni'}],
['Armado','Traer un mueble de otro proyecto','copiar importar añadir',{t:'m',m:'u',s:'traer'}],
['Armado','Añadir paredes o numerar los muebles','pared habitacion numero ancho',{t:'m',m:'u',s:'org'}],
['Armado','Guía de montaje y rótulos','instaladores pdf',{t:'m',m:'u',f:'[data-a=mguide]'}],
['Armado','Asignar el proyecto a un empleado','personal equipo trabajador instalador enviar enlace',{t:'m',m:'q'}],
['Armado','Ver el avance del equipo','armados colocados progreso recibir',{t:'m',m:'q'}],
['Diseño','Costados por fuera o por dentro del techo','lateral laterales encima entre pared',{t:'d',d:'x',s:'cor'}],
['Taller','Valores de los proyectos nuevos','predeterminado default defecto inicial espesor fondo zocalo empezar',{t:'g',s:'def'}],
['Taller','Precios de tableros, canto y herrajes','costo material',{t:'g',s:'prec'}],
['Taller','Precio por hora y ganancia normales','mano obra margen',{t:'g',s:'gan'}],
['Taller','Añadir melaminas, colores y texturas','material imagen foto',{t:'g',s:'mats'}],
['Taller','Medida de los rieles y correderas','media pulgada cajon ancho',{t:'g',s:'caj'}],
['Taller','Añadir o editar bisagras','herraje modelo',{t:'g',s:'hin'}],
['Taller','Ancho de la sierra y canto','corte refilado disco',{t:'g',s:'cut'}],
['Taller','Guardar y usar retazos','sobrantes pedazos',{t:'g',s:'ret'}],
['Taller','Logo y marca de agua de los PDF','subir cargar imagen carpinteria empresa diagonal fondo sello',{t:'g',s:'logo'}],
['Taller','Nombre, moneda, impuesto y condiciones','empresa taller datos contacto',{t:'g',s:'biz'}],
['Taller','Candado de precios con PIN','ocultar esconder contraseña clave ayudantes encargado bloquear privado permisos',{t:'g',s:'pin'}],
['Taller','Copia de seguridad','respaldo exportar importar restaurar',{t:'g',s:'copia'}],
['Taller','Versión y actualizaciones','actualizar novedades',{t:'g',s:'ver'}]].filter(x=>!(x[3].s==='copia'&&!canSave()));
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let fq='';
function findL(){
  const w=plain(fq).split(/\s+/).filter(x=>x.length>1||/\d/.test(x)).filter(x=>!['de','la','el','los','las','un','una','en','para','como','del','al','que'].includes(x)).map(x=>x.length>4?x.replace(/(es|s)$/,''):x),L=FI.map((x,i)=>({x,i,s:w.reduce((a,k)=>{const t=plain(x[1]),h=plain(x[0]+' '+x[2]);return a+(t.includes(k)?2.1:h.includes(k)?1:0)},0),n:w.filter(k=>plain(x.slice(0,3).join(' ')).includes(k)).length})).filter(o=>!w.length||o.n),mx=Math.max(0,...L.map(o=>o.n));if(w.length)for(let i=L.length-1;i>=0;i--)if(L[i].n<mx)L.splice(i,1);if(w.length)L.sort((a,b)=>b.s-a.s||a.i-b.i);
  const it=o=>btn('jump',`<span>${o.x[1]}</span>${w.length?`<small>${o.x[0]}</small>`:''}`,o.i);
  if(!L.length)return'<p>No encontré esa opción. Prueba con otra palabra, por ejemplo “puerta”, “medidas” o “precio”.</p>';
  return w.length?`<div class="list fnd">${L.slice(0,12).map(it).join('')}</div>`:[...new Set(L.map(o=>o.x[0]))].map(g=>`<h2>${g}</h2><div class="list fnd">${L.filter(o=>o.x[0]===g).map(it).join('')}</div>`).join('');
}
const pFind=()=>`<label class="fq"><span>¿Qué quieres hacer?</span><input type="text" id="fq" autocomplete="off" placeholder="Por ejemplo: patas, bisagras, etiquetas" value="${esc(fq)}"></label><div id="flist">${findL()}</div>`;
function jumpTo(x){
  if(x.t==='g'){goShop(x.s,'d');return}
  if(x.f)return fxShow(true);
  if(x.v){if(tab!=='d')setTab('d');setVm(x.v);if(!is3)go3();return}
  let miss='';
  if(x.k){ // hace falta un espacio de cierto tipo: se elige el primero que haya
    const ok={door:q=>q.k==='door',x:q=>q.k!=='drawer',f:q=>q.k!=='open',cj:q=>q.k==='drawer'||q.k==='door'&&q.i}[x.k];
    if(!ok(cur()[1])){let hit=null;S.cols.forEach((c,ci)=>c.zones.forEach((q,zi)=>{if(!hit&&ok(q))hit={c:ci,z:zi}}));if(hit){sel=hit;draw()}else miss=x.k==='cj'?'Este mueble no tiene cajones. Añade uno con “+ Cajón”.':x.k==='x'?'Este mueble solo tiene cajones. Añade una repisa o una columna.':'Este mueble no tiene puertas. Añade una con “+ Puerta”.'}
  }
  if(x.d)ds=miss?'e':x.d;if(x.c&&x.c!=='t')cs=x.c;if(x.s)OPEN[x.s]=true;setTab(x.c==='t'?'t':x.t);if(x.m&&ms!==x.m)setMs(x.m);
  if(miss)note=miss;panel();const s=miss?'.add':x.f||(x.s?'#s-'+x.s:'');if(s)requestAnimationFrame(()=>{let e=$('panel').querySelector(s);if(!e)return;if(s==='#drill'&&!e.offsetHeight){note='Este proyecto no tiene puertas con bisagras.';panel();return}e=e.closest('.f')||e;e.scrollIntoView({block:e.offsetHeight>300?'start':'center'});e.classList.add('flash');setTimeout(()=>e.classList.remove('flash'),2200)});
}
// ---------- Empleados: lista, asignaciones y envío del trabajo ----------
// G.emp = [{id, name, r: a (arma) | i (instala) | t (las dos), tel}]
// J.asg = [{e: empleado, r, d y f: fechas AAAA-MM-DD, s: cuándo se envió, h: huella del diseño enviado, t: último avance recibido}]
// J.wn: indicaciones; J.wc: enviar también los datos del cliente. En J.mon.pl, arm = armado y ok = colocado
const ROLE={a:'Armar',i:'Instalar',t:'Las dos'},DOES={a:'armar',i:'instalar',t:'armar e instalar'},WKEY='taller-melamina-trabajo';
const EM=i=>G.emp.find(e=>e.id===i),isDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)?s:'';
const cleanE=o=>o&&isId(o.id)?{id:String(o.id),name:str(o.name,60)||'Empleado',r:Object.hasOwn(ROLE,o.r)?o.r:'t',tel:str(o.tel,30)}:null;
const cleanA=L=>{const s=new Set();return(Array.isArray(L)?L:[]).slice(0,30).filter(a=>a&&isId(a.e)&&!s.has(a.e)&&s.add(a.e)).map(a=>({e:String(a.e),r:Object.hasOwn(ROLE,a.r)?a.r:'t',d:isDay(a.d),f:isDay(a.f),s:numIn(a.s,[0,1e14],0),h:str(a.h,20),t:numIn(a.t,[0,1e14],0)}))};
let pg='shop',emo=null,emx=null,wk=null; // pg: pantalla general (taller o empleados); emo: empleado abierto; wk: vista del empleado
const day=s=>s?new Date(s+'T12:00').toLocaleDateString('es',{day:'numeric',month:'short'}):'',span=a=>a.d&&a.f&&a.d!==a.f?`del ${day(a.d)} al ${day(a.f)}`:a.d?`el ${day(a.d)}`:a.f?`hasta el ${day(a.f)}`:'sin fecha';
const today0=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map((n,i)=>String(n).padStart(i?2:4,'0')).join('-')};
const stamp=t=>new Date(t).toLocaleString('es',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const jobsOf=i=>allP().filter(j=>j.asg?.some(a=>a.e===i)).map(j=>({j,a:j.asg.find(a=>a.e===i)})),armed=j=>j.mon?j.mon.pl.filter(p=>p.arm||p.ok).length:0;
const openJ=i=>jobsOf(i).filter(x=>!isDone(x.j));
function emState(e){const t=today0(),L=openJ(e.id),now=L.filter(({a})=>a.d&&a.d<=t&&(a.f||a.d)>=t);return now.length?`Hoy: ${now.map(x=>x.j.name).join(', ')}`:L.length?`${L.length} proyecto${L.length>1?'s':''}: ${L.map(x=>x.j.name).join(', ')}`:'Libre'}
// Dos trabajos sin terminar con fechas que se cruzan
function emClash(i){const L=openJ(i).filter(x=>x.a.d);for(let p=0;p<L.length;p++)for(let q=p+1;q<L.length;q++){const a=L[p].a,b=L[q].a;if(a.d<=(b.f||b.d)&&b.d<=(a.f||a.d))return`${L[p].j.name} y ${L[q].j.name} coinciden en fechas.`}return''}
// Cambia un proyecto aunque no sea el abierto
function modP(k,f){if(k===J.key){f(J);commit()}else{const j=Object.values(saved).find(j=>j.key===k);if(j){f(j);store()}}}
// Huella de lo que ve el empleado: avisa si el diseño cambió después de enviarlo
function finger(j){const t=JSON.stringify([j.items.map(({hrs,seq,...s})=>[s,seq?.m,seq?.o]),j.mon?.pl.map(p=>[p.id,p.n,p.c,p.w,p.x,p.y]),j.mon?.walls,j.mon?.room,j.wn||'']);let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)}
const barH=(t,n,m)=>`<div class="pgr"><span>${t}</span><div class="bar" role="img" aria-label="${n} de ${m}"><i style="width:${m?n/m*100:0}%"></i></div><b>${n} de ${m}</b></div>`;
const progH=j=>barH('Armados',armed(j),total(j))+barH('Colocados',placed(j),total(j));
const canLink=()=>{try{return window.top===window&&/^http/.test(location.protocol)}catch{return false}};
// Tarjeta de una asignación. by: e, se ve en la ficha del empleado; j, en el proyecto
function asgCard(j,a,by){
  const e=EM(a.e);if(!e)return'';const k=j.key+'|'+a.e,old=a.s&&a.h&&a.h!==finger(j);
  return`<div class="ag"><div class="hd"><b>${esc(by==='e'?j.name:e.name)}</b>${btn('agX','Quitar',k,`aria-label="Quitar a ${esc(e.name)} de ${esc(j.name)}"`)}</div>
  ${seg('agR',Object.entries(ROLE).map(([r,n])=>[k+'|'+r,n]),k+'|'+a.r)}
  <div class="two">${[['d','Empieza'],['f','Termina']].map(([f,l])=>`<label class="dt"><small>${l}</small><input type="date" data-ag="${k}|${f}" value="${a[f]}"${f==='f'&&a.d?` min="${a.d}"`:''}></label>`).join('')}</div>
  ${by==='e'?progH(j):''}${old?'<p class="e2">El diseño cambió después de enviarlo. Envíalo otra vez.</p>':''}
  <div class="row">${btn('agS',a.s?'Enviar otra vez':'Enviar el trabajo',k,`${a.s&&!old?'':'class="big"'}${off(!canLink())}`)}${by==='e'?btn('agO','Abrir proyecto',j.key):''}</div>
  <p class="mut">${a.s?`Enviado ${stamp(a.s)}. `:''}${a.t?`Último avance: ${stamp(a.t)}.`:a.s?'Todavía sin avance recibido.':''}</p></div>`;
}
const linkNote=()=>canLink()?'':'<p class="mut">Para enviar trabajos, usa la app desde tu página: aquí no se pueden crear enlaces.</p>';
const recvH=()=>`<h2>Recibir avance</h2><p class="mut">Pega el enlace que te mandó el empleado desde su teléfono.</p><div class="rcv"><input type="text" id="rcv" autocomplete="off" placeholder="Enlace de avance" aria-label="Enlace de avance">${btn('rcv','Recibir','','class="big"')}</div>`;
// Pestaña Equipo del proyecto
function pCrew(){
  const A=(J.asg||[]).filter(a=>EM(a.e)),F=G.emp.filter(e=>!A.some(a=>a.e===e.id));
  return`<h2>Quién hace ${esc(J.name)}</h2>${say()}${progH(J)}${A.map(a=>asgCard(J,a,'j')).join('')||'<p>Todavía no hay nadie asignado.</p>'}
  ${G.emp.length?F.length?`<label class="f">${lbl('Asignar a')}<select data-agn="${J.key}"><option value="">Elegir…</option>${F.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></label>`:'':''}
  <div class="row">${btn('goE',G.emp.length?'Ver empleados':'Añadir empleados','',G.emp.length?'':'class="big"')}</div>${linkNote()}
  ${txt('J.wn','Indicaciones para el equipo','Dirección, llaves, horario, qué llevar',1)}${chk('J.wc','Enviar también los datos del cliente','Nombre y contacto. Los precios nunca se envían')}
  <h2>Avance por mueble</h2><table class="av"><thead><tr><th>Mueble</th><th>Armado</th><th>Colocado</th></tr></thead><tbody>${[...J.mon.pl].sort((a,b)=>a.c-b.c).map(p=>`<tr><td><b>${code(p)}</b><small>${esc(J.items.find(s=>s.id===p.id).name)}</small></td><td><input type="checkbox" data-arm="${pkey(p)}" aria-label="${code(p)} armado"${p.arm||p.ok?' checked':''}${p.ok?' disabled':''}></td><td><input type="checkbox" data-ok="${pkey(p)}" aria-label="${code(p)} colocado"${p.ok?' checked':''}></td></tr>`).join('')}</tbody></table>
  ${recvH()}`;
}
// Pantalla de empleados
function pTeam(){
  const free=G.emp.filter(e=>!openJ(e.id).length).length;
  return`<div class="shopb">${btn('shopB',shopFrom==='h'?'← Inicio':'← Volver al diseño')}<h1>Empleados</h1></div>${say()}
  ${G.emp.length?`<p>${G.emp.length} empleado${G.emp.length>1?'s':''}, ${free} libre${free===1?'':'s'}.</p>`:'<p>Añade a quienes arman e instalan. Después les asignas proyectos y les envías un enlace: en su teléfono ven los pasos en 3D y marcan lo que terminan.</p>'}
  ${G.emp.map(e=>{const on=emo===e.id,L=jobsOf(e.id),cl=emClash(e.id),F=allP().filter(j=>!isDone(j)&&!j.asg?.some(a=>a.e===e.id));return`<button class="mat emb" data-a="emO" data-v="${e.id}" aria-expanded="${on}"><span class="avt" aria-hidden="true">${esc([...e.name.trim()][0]||'?').toUpperCase()}</span><span>${esc(e.name)}<br><span class="mut" style="font-weight:400">${esc(emState(e))}${cl?' <span class="e2">Fechas cruzadas</span>':''}</span></span><span class="mut">${on?'Cerrar':'Abrir'}</span></button>${on?`<div class="box">
    ${cl?`<ul class="warn"><li class="e">${esc(cl)}</li></ul>`:''}${txt(`E.${e.id}.name`,'Nombre')}<div class="f w"><span>Qué hace</span>${seg('emR',Object.entries(ROLE).map(([r,n])=>[r,n]),e.r)}</div>${txt(`E.${e.id}.tel`,'Teléfono','Opcional, con código de país. Para enviarle el trabajo por WhatsApp',0,'+41 …')}
    <h3>Sus proyectos</h3>${L.map(x=>asgCard(x.j,x.a,'e')).join('')||'<p>Ninguno por ahora.</p>'}
    ${F.length?`<label class="f">${lbl('Asignar un proyecto')}<select data-agp="${e.id}"><option value="">Elegir…</option>${F.map(j=>`<option value="${j.key}">${esc(j.name)}</option>`).join('')}</select></label>`:allP().length?'':'<p class="mut">Cuando crees un proyecto, lo podrás asignar aquí.</p>'}
    <div class="row">${emx===e.id?`${btn('emDD','Sí, quitar a '+esc(e.name),e.id)}${btn('emD','No','')}`:btn('emD','Quitar empleado',e.id)}${btn('emO','Listo',e.id)}</div></div>`:''}`}).join('')}
  <div class="row">${btn('emA','+ Añadir empleado','','class="big"')}</div>${linkNote()}${G.emp.length?recvH():''}`;
}
function goTeam(i,from){shopFrom=from;shopDs=ds;pg='team';emo=i||null;emx=null;setTab('g');if(from==='h')edit();$('panel').scrollTop=0}
// ----- Enlaces: todo el trabajo va comprimido dentro del enlace, sin pasar por ningún servidor -----
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pump(u,st,max){const w=st.writable.getWriter();w.write(u).catch(()=>{});w.close().catch(()=>{});const r=st.readable.getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});throw 0}L.push(value)}const o=new Uint8Array(n);n=0;for(const v of L){o.set(v,n);n+=v.length}return o}
async function enc(o){const u=new TextEncoder().encode(JSON.stringify(o));try{return'z'+b64(await pump(u,new CompressionStream('deflate'),1e8))}catch{return'j'+b64(u)}}
async function dec(s){if(s.length>3e5)throw 0;let u=un64(s.slice(1));if(s[0]==='z')u=await pump(u,new DecompressionStream('deflate'),4e6);else if(s[0]!=='j')throw 0;return JSON.parse(new TextDecoder().decode(u))}
const base=()=>location.origin+location.pathname;
// Lo que recibe el empleado: diseño, colores y herrajes. Nada de precios, horas ni ganancias
function jobData(j,a){
  const ms=new Set(j.items.flatMap(s=>[s.cb,s.cf,s.cl,...(s.xp||[]).map(p=>p.m)])),hs=new Set([G.hw.hinge,...j.items.flatMap(s=>s.cols.flatMap(c=>c.zones.map(q=>q.hg)))]),e=EM(a.e);
  return{v:1,app:typeof APP==='string'?APP:'',J:{name:j.name,client:j.wc?j.client:'',key:j.key,items:j.items.map(({hrs,skp,...s})=>({...s,seq:s.seq&&{...s.seq,ok:[]}})),mon:{...j.mon,fill:undefined,ct:j.mon.ct&&{...j.mon.ct,pr:0}}},
    G:{mats:G.mats.filter(m=>ms.has(m.id)).map(({tex,price,...m})=>m),hinges:G.hinges.filter(h=>hs.has(h.id)).map(({price,...h})=>h),hw:G.hw,cut:G.cut,fondo:{SL:G.fondo.SL,SA:G.fondo.SA},biz:{name:G.biz.name}},w:{e:a.e,n:e.name,r:a.r,d:a.d,f:a.f,t:j.wn||''}};
}
async function sendJob(k,i){
  const j=k===J.key?J:Object.values(saved).find(j=>j.key===k),a=j?.asg?.find(a=>a.e===i),e=EM(i);if(!a||!e)return;
  if(!j.mon){note='Abre primero ese proyecto una vez para preparar la guía.';panel();return}
  const url=base()+'#t='+await enc(jobData(j,a)),t=`${e.name}, te toca ${DOES[a.r]}: ${j.name}${a.d||a.f?`, ${span(a)}`:''}. Abre el enlace para ver los pasos en 3D y marcar tu avance.`;
  if(await sendT(t,url,e.tel,`Trabajo para ${e.name}`))modP(k,j=>{const a=j.asg.find(a=>a.e===i);a.s=Date.now();a.h=finger(j)});panel();
}
// Muestra cómo mandar un enlace; devuelve si se compartió o se copió
let sendBox=null;
function sendT(text,url,tel,title){
  return new Promise(res=>{const d=document.createElement('dialog');d.className='snd';const n=(tel||'').replace(/\D/g,'').replace(/^00/,''),full=text+'\n'+url;
    d.innerHTML=`<h2>${esc(title)}</h2><p>Quien tenga el enlace puede verlo, así que mándalo solo a esa persona.</p><div class="row">${navigator.share?'<button data-x="s" class="big">Compartir…</button>':''}${n.length>6?`<a data-x="w" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(full)}">WhatsApp</a>`:''}<button data-x="c"${navigator.share?'':' class="big"'}>Copiar enlace</button><button data-x="n">Cerrar</button></div><p role="status"></p>`;
    let ok=false;const end=()=>{if(d.open)d.close();d.remove();sendBox=null;res(ok)};sendBox=d;d.addEventListener('close',end,{once:true});
    d.onclick=async e=>{const x=e.target.closest('[data-x]')?.dataset.x;if(!x)return;const m=d.querySelector('[role=status]');
      if(x==='n')return end();if(x==='w'){ok=true;m.textContent='Se abrió WhatsApp. Revisa el mensaje y envíalo allí.';return}
      if(x==='s'){try{await navigator.share({title,text:full});ok=true;end()}catch(e){if(e.name!=='AbortError')m.textContent='No se pudo compartir. Copia el enlace.'}return}
      try{await navigator.clipboard.writeText(url);ok=true;m.textContent='Enlace copiado. Pégalo en un mensaje.'}catch{const i=document.createElement('textarea');i.value=url;i.readOnly=true;m.replaceChildren('Copia este enlace:',i);i.select();ok=true}};
    document.body.append(d);d.showModal()});
}
// Avance que manda el empleado: solo lo que tocó
async function recv(s){
  let o=null;const m=/#a=([\w-]+)/.exec(s)||/^\s*([zj][\w-]{20,})\s*$/.exec(s);try{o=await dec(m[1])}catch{}
  if(!o||typeof o.k!=='string'||!o.u||typeof o.u!=='object'){note=/#t=/.test(s)?'Ese enlace es el del trabajo. Pega el que manda el empleado al tocar “Enviar mi avance”.':'Ese enlace no es de un avance. Cópialo completo.';return false}
  const j=o.k===J.key?J:Object.values(saved).find(j=>j.key===o.k);if(!j?.mon){note='Ese proyecto no está en este dispositivo. Abre la app donde lo diseñaste y pega allí el enlace, en Empleados.';return false}
  let n=0;const at=numIn(o.t,[0,1e14],0),a0=j.asg?.find(a=>a.e===o.e);if(a0&&at&&at<a0.t){note=`Ya tienes un avance más nuevo de ${EM(o.e)?.name||'ese empleado'}.`;return false}
  modP(o.k,j=>{for(const p of j.mon.pl){const v=Object.hasOwn(o.u,pkey(p))?o.u[pkey(p)]:null;if(!Array.isArray(v))continue;n++;if(v[0]===0||v[0]===1)p.arm=!!v[0];if(v[1]===0||v[1]===1)p.ok=!!v[1]}const a=j.asg?.find(a=>a.e===o.e);if(a)a.t=at||Date.now()});
  note=`Avance recibido${EM(o.e)?` de ${EM(o.e).name}`:''}, ${j.name}: ${armed(j)} de ${total(j)} armados y ${placed(j)} colocados.`;return true;
}
// ----- Vista del empleado: solo pasos, 3D y avance. No toca los proyectos guardados en el dispositivo -----
const wkAll=()=>{try{return JSON.parse(localStorage.getItem(WKEY))||{}}catch{return{}}};
function wkStore(){const A=wkAll(),L=Object.keys(A).sort((a,b)=>A[b].t-A[a].t);for(const k of L.slice(30))delete A[k];A[J.key]={u:wk.u,q:Object.fromEntries(J.items.filter(s=>s.seq).map(s=>[s.id,s.seq])),t:Date.now()};try{localStorage.setItem(WKEY,JSON.stringify(A));full=false}catch{full=true}}
async function bootWork(s){
  document.body.classList.add('work');$('home').hidden=true;let o=null;try{o=await dec(s)}catch{}const j=o&&cleanJ(o.J,false);
  if(!j||!o.w){$('panel').innerHTML=`<h2>No se pudo abrir el trabajo</h2><p>El enlace está incompleto${o&&o.v>1?' o es de una versión más nueva de la app':''}. Pide que te lo envíen otra vez y ábrelo tocándolo, sin copiar solo una parte.</p>`;return}
  G=cleanG(o.G);G.biz.name=str(o.G?.biz?.name,120);J=j;if(isId(o.J.key))J.key=String(o.J.key);J.name=str(o.J.name,60)||J.name;
  wk={e:isId(o.w.e)?String(o.w.e):'',n:str(o.w.n,60),r:Object.hasOwn(ROLE,o.w.r)?o.w.r:'t',d:isDay(o.w.d),f:isDay(o.w.f),t:str(o.w.t,800),u:{}};
  tab='m';ms=wk.r==='i'?'u':'a';vm='i';refresh();
  const m=wkAll()[J.key];if(m){for(const p of J.mon.pl){const v=m.u&&Object.hasOwn(m.u,pkey(p))?m.u[pkey(p)]:null;if(Array.isArray(v)){wk.u[pkey(p)]=[v[0]?1:0,v[1]?1:0];p.arm=!!v[0];p.ok=!!v[1]}}for(const s of J.items){const q=m.q&&Object.hasOwn(m.q,s.id)?m.q[s.id]:null;if(q&&s.seq&&q.m===s.seq.m&&Array.isArray(q.ok))s.seq.ok=q.ok.filter(x=>typeof x==='string').slice(0,400)}}
  $('name').readOnly=true;document.title=J.name;refresh();wk.j=structuredClone({items:J.items,mon:J.mon});wk.h=finger(J);panel();syncView();commit();if(!is3)go3();
}
// Vuelve al diseño que se recibió. Solo se conservan las marcas de avance
function wkBack(){
  const n=structuredClone(wk.j),q=new Map(J.items.map(s=>[s.id,s.seq?.ok])),p=new Map(J.mon.pl.map(x=>[pkey(x),x]));for(const s of n.items)if(s.seq&&q.get(s.id))s.seq.ok=q.get(s.id);for(const x of n.mon.pl){const a=p.get(pkey(x));if(a){x.arm=a.arm;x.ok=a.ok}}
  J.items=n.items;J.mon=n.mon;refresh();
}
function pWork(){
  const both=wk.r==='t',n=total(J),steps=ms==='u'&&sst>=0&&setSteps()[sst];
  const hd=`<div class="wkh"><p>${[wk.n&&`Hola, ${esc(wk.n)}.`,`Te toca ${DOES[wk.r]}${wk.d||wk.f?`, ${span(wk)}`:''}.`].filter(Boolean).join(' ')}</p>${wk.t?`<div class="wkn"><b>Indicaciones</b><p>${esc(wk.t).replace(/\n/g,'<br>')}</p></div>`:''}${J.client?`<p class="mut">${esc(J.client).replace(/\n/g,'<br>')}</p>`:''}
  ${wk.r!=='i'?barH('Armados',armed(J),n):''}${wk.r!=='a'?barH('Colocados',placed(J),n):''}<div class="row">${btn('wkS','Enviar mi avance','','class="big"')}</div>${say()}</div>`,on=steps||ms==='a'&&stp>=0; // con un paso abierto, primero va el paso
  return`${on?'':hd}${both?sub('ms',[['a','Armar'],['u','Instalar']],ms):''}
  ${ms==='a'?`${pArm()}`:steps?pSetStep():`<h2>Instalación</h2>${J.mon.pl.length>1?`<div class="row">${btn('stepG','Ver paso a paso',0,'class="big"')}</div><p class="mut">O pulsa Reproducir en el 3D para ver todo el orden.</p>`:''}<div id="mlist">${monList()}</div><div class="row">${btn('mguide','Ver guía de montaje (PDF)')}</div>`}${on?`<h2>Tu trabajo</h2>${hd}`:''}`;
}
const armList=()=>`<h3>${S.q>1?'Marca los que ya armaste':'Al terminar'}</h3>${J.mon.pl.filter(p=>p.id===S.id).sort((a,b)=>a.c-b.c).map(p=>`<label class="f"><span><b>${code(p)}</b> ya está armado</span><input type="checkbox" data-arm="${pkey(p)}"${p.arm||p.ok?' checked':''}${p.ok?' disabled':''}></label>`).join('')}`;
// Marcas de armado y colocado, del taller o del empleado
function markP(k,f,v){const p=J.mon.pl.find(p=>pkey(p)===k);if(!p)return;p[f]=v;if(wk)wk.u[k]=[p.arm||p.ok?1:0,p.ok?1:0];commit();if(wk||ms==='q')panel()}
async function wkSend(){const url=base()+'#a='+await enc({v:1,k:J.key,e:wk.e,u:wk.u,t:Date.now()});await sendT(`Avance de ${wk.n||'mi trabajo'} en ${J.name}: ${armed(J)} de ${total(J)} armados, ${placed(J)} colocados.`,url,'','Enviar mi avance')}
// ---------- Página principal ----------
// Cada proyecto tiene una clave fija (key); en 'saved' se guarda por su nombre, que no se repite. El abierto se guarda solo al salir de él.
let hf='all',hq='',hopen='',hdel='',fromHome=false;const HASH='#editar',CKEY='taller-melamina-copia';
function put(j){
  for(const n in saved)if(saved[n].key===j.key)delete saved[n];
  const base=j.name.slice(0,54);let n=j.name;for(let i=2;Object.hasOwn(saved,n);i++)n=`${base} ${i}`;j.name=n;saved[n]=structuredClone(j);
}
function keep(){if(!J.demo)put(J)}
const allP=()=>{const L=Object.values(saved).filter(j=>j.key!==J.key);if(!J.demo)L.push(J);return L.sort((a,b)=>b.upd-a.upd)};
const placed=j=>j.mon?j.mon.pl.filter(p=>p.ok).length:0,total=j=>j.items.reduce((a,s)=>a+s.q,0),isDone=j=>j.done??(placed(j)>0&&placed(j)>=total(j));
const status=j=>isDone(j)?['fin','Terminado']:placed(j)?['mon',`Montaje: ${placed(j)} de ${total(j)}`]:j.frozen?['cor','Cortado']:['dis','En diseño'];
const when=t=>{if(!t)return'';const d=new Date(t),n=new Date(),k=Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return k<=0?'hoy':k===1?'ayer':k<7?`hace ${k} días`:d.toLocaleDateString('es',{day:'numeric',month:'short',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})};
// Dibujo de frente en miniatura: todos los muebles de la primera pared
function thumb(items,mon){
  const C=items.map(s=>calc(s,G.hw,G.hinges)),pl=mon?.pl.filter(p=>p.w===0&&items.some(s=>s.id===p.id)),L=[];let x=0;
  if(pl?.length)for(const p of pl){const i=items.findIndex(s=>s.id===p.id);L.push([i,p.x-C[i].ext.x0,p.y])}else items.forEach((s,i)=>{for(let k=0;k<Math.min(s.q,6);k++){L.push([i,x-C[i].ext.x0,0]);x+=C[i].ext.x1-C[i].ext.x0}});
  let X0=1e9,X1=0,Y1=0,o='';for(const[i,a,b]of L){const E=C[i].ext;X0=Math.min(X0,a+E.x0);X1=Math.max(X1,a+E.x1);Y1=Math.max(Y1,b+E.y1+C[i].lg)}
  for(const[i,a,b]of L){const s=items[i],r=(q,f)=>o+=`<rect x="${(q.x+a-X0).toFixed(1)}" y="${(Y1-q.y-b-C[i].lg-q.h).toFixed(1)}" width="${q.w.toFixed(1)}" height="${q.h.toFixed(1)}" fill="${f}"/>`;
    for(const q of C[i].legs)r(q,LEGC);r({x:0,y:0,w:s.W,h:s.H},mix(M(s.cb).color,'#000000',.4));for(const q of C[i].boxes)if(q.mat==='b'&&q.slide===undefined)r(q,M(s.cb).color);xpF(C[i],false,q=>r(q,M(q.cm).color));for(const q of C[i].boxes)if(q.mat==='l')r(q,FCL(s,q).color);
    for(const q of C[i].boxes)if(q.mat==='f'){r(q,M(s.cf).color);if(!q.nopull)r(handle(q,s.H),dark(M(s.cf).color)?'#e9e9ec':'#22252e')}xpF(C[i],true,q=>r(q,M(q.cm).color))}
  return`<svg viewBox="-8 -8 ${X1-X0+16} ${Y1+16}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#141a33" stroke-opacity=".55" vector-effect="non-scaling-stroke" stroke-width="${Math.max(4,(X1-X0)/260)}">${o}</g></svg>`;
}
const hb=(a,t,v='',o='')=>`<button data-h="${a}" data-v="${esc(v)}" ${o}>${t}</button>`,count=j=>{const n=total(j);return`${n} mueble${n>1?'s':''}`};
const card=j=>{const[c,t]=status(j),open=hopen===j.key,k=j.key;return`<article class="pj"><button class="pjm" data-h="open" data-v="${k}"><span class="th">${thumb(j.items,j.mon)}</span><span class="tx"><b>${esc(j.name)}</b><span>${[j.client&&esc(j.client.split('\n')[0]),count(j),when(j.upd)].filter(Boolean).join(', ')}</span>${(j.asg||[]).some(a=>EM(a.e))?`<span>${esc(joinY(j.asg.filter(a=>EM(a.e)).map(a=>EM(a.e).name)))}</span>`:''}<i class="st ${c}">${t}</i></span></button><button class="more" data-h="more" data-v="${k}" aria-expanded="${open}" aria-label="Más opciones de ${esc(j.name)}">⋯</button>
  ${open?`<div class="ops">${hdel===k?`<p>¿Borrar “${esc(j.name)}”? No se puede recuperar.</p>${hb('del','Sí, borrar',k,'class="red"')}${hb('nodel','No')}`:`${hb('view','Ver en 3D',k)}${hb('go','Guía de armado',k+'|a')}${hb('go','Presupuesto',k+'|p')}${hb('done',isDone(j)?'Volver a en curso':'Marcar terminado',k)}${hb('ren','Nombre y cliente',k)}${hb('dup','Duplicar',k)}${canSave()?hb('exp','Descargar',k):''}${hb('askdel','Borrar',k)}`}</div>`:''}</article>`};
function listP(){
  const A=allP(),q=hq.trim().toLowerCase(),L=A.filter(j=>(hf==='all'||(hf==='fin')===isDone(j))&&(!q||(j.name+' '+j.client).toLowerCase().includes(q)));
  return L.length?L.slice(0,60).map(card).join('')+(L.length>60?'<p class="mut">Se muestran los 60 más recientes. Usa el buscador para ver otros.</p>':''):`<p class="none">${!A.length?'Aquí aparecerán tus proyectos. Se guardan solos en este dispositivo.':q?'Ningún proyecto coincide con la búsqueda.':hf==='fin'?'Todavía no hay proyectos terminados. Márcalos en los tres puntos de cada proyecto.':'No hay proyectos en curso.'}</p>`;
}
// ---------- Mueble desde una foto ----------
// La foto no sale del dispositivo ni se guarda. Pasos: 0 elegir foto, 1 esquinas y medidas, 2 líneas y tipos.
// fx.C = columnas de izquierda a derecha: {x0,x1, z: espacios de arriba abajo {y0,y1,k: open|door|door2|drawer}}, en partes de 0 a 1. fx.b = lo que ocupa el zócalo o las patas
let fx=null,fxd=null,fxOn=false;
const FXK={open:'Abierto',door:'Puerta',door2:'Dos puertas',drawer:'Cajón'},fxN=v=>Math.round(+String(v).replace(',','.'))||0;
// Transformación que lleva el cuadrado unidad a las 4 esquinas marcadas
function fxQuad([a,b,c,d]){
  const sx=a.x-b.x+c.x-d.x,sy=a.y-b.y+c.y-d.y,x1=b.x-c.x,x2=d.x-c.x,y1=b.y-c.y,y2=d.y-c.y,D=x1*y2-x2*y1,g=(sx*y2-x2*sy)/D,h=(x1*sy-sx*y1)/D;
  return(u,v)=>{const w=g*u+h*v+1;return[((b.x-a.x+g*b.x)*u+(d.x-a.x+h*d.x)*v+a.x)/w,((b.y-a.y+g*b.y)*u+(d.y-a.y+h*d.y)*v+a.y)/w]};
}
const fxGood=p=>p.every((a,i)=>{const b=p[(i+1)%4],c=p[(i+2)%4];return(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x)>fx.w*fx.h*.0008});
// Ancho entre alto del frente, calculado con la perspectiva de la foto. De frente, con lo que miden los lados
function fxRatio(){
  const P=fx.p,L=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),plain=(L(P[0],P[1])+L(P[3],P[2]))/(L(P[0],P[3])+L(P[1],P[2])),V=[P[0],P[1],P[3],P[2]].map(p=>[p.x-fx.w/2,p.y-fx.h/2,1]),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],o=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],[a,b,c,d]=V;
  const k2=o(X(a,d),c)/o(X(b,d),c),k3=o(X(a,d),b)/o(X(c,d),b),n=b.map((v,i)=>k2*v-a[i]),m=c.map((v,i)=>k3*v-a[i]),f2=-(n[0]*m[0]+n[1]*m[1])/(n[2]*m[2]),S=Math.max(fx.w,fx.h);
  if(Math.abs(n[2])<.03||Math.abs(m[2])<.03||!(f2>(.55*S)**2&&f2<(6*S)**2))return plain;
  const r=Math.sqrt(((n[0]**2+n[1]**2)/f2+n[2]**2)/((m[0]**2+m[1]**2)/f2+m[2]**2));return r>plain*.6&&r<plain*2.2?r:plain;
}
const fxH=()=>fx.H||(fx.W?clamp(Math.round(fx.W/fxRatio()/10)*10,LIM['S.H']):0);
// Endereza el frente: cada punto del resultado se busca en la foto
function fxFlat(){
  const H=fxH(),k=Math.min(900/fx.W,900/H),w=Math.round(fx.W*k),h=Math.round(H*k),q=fxQuad(fx.p),src=fx.cv.getContext('2d').getImageData(0,0,fx.w,fx.h).data,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h),D=I.data;
  for(let j=0,o=0;j<h;j++)for(let i=0;i<w;i++,o+=4){const[a,b]=q((i+.5)/w,(j+.5)/h),X=clamp(a-.5,[0,fx.w-1.01]),Y=clamp(b-.5,[0,fx.h-1.01]),x0=X|0,y0=Y|0,u=X-x0,v=Y-y0,p=(y0*fx.w+x0)*4,r=p+fx.w*4;for(let n=0;n<3;n++)D[o+n]=(src[p+n]*(1-u)+src[p+4+n]*u)*(1-v)+(src[r+n]*(1-u)+src[r+4+n]*u)*v;D[o+3]=255}
  x.putImageData(I,0,0);fx.rw=w;fx.rh=h;fx.rd=D;fx.ru=c.toDataURL('image/jpeg',.88);
}
// Imagen en grises, reducida a un lado máximo
function fxGray(D,sw,sh,max){
  const k=Math.min(1,max/Math.max(sw,sh)),w=Math.round(sw*k),h=Math.round(sh*k),g=new Float32Array(w*h),n=new Uint16Array(w*h);
  for(let j=0;j<sh;j++)for(let i=0;i<sw;i++){const p=Math.min(h-1,j*k|0)*w+Math.min(w-1,i*k|0),o=(j*sw+i)*4;g[p]+=D[o]*.3+D[o+1]*.59+D[o+2]*.11;n[p]++}
  for(let i=0;i<g.length;i++)g[i]/=n[i]||1;return{g,w,h,k};
}
const fxMid=L=>L.length?[...L].sort((a,b)=>a-b)[L.length>>1]:0;
// Media de un cuadro de radio r alrededor de cada punto
function fxBlur({g,w,h},r){const S=new Float64Array((w+1)*(h+1)),o=new Float32Array(w*h);for(let j=0;j<h;j++){let s=0;for(let i=0;i<w;i++){s+=g[j*w+i];S[(j+1)*(w+1)+i+1]=S[j*(w+1)+i+1]+s}}for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=Math.max(0,i-r),b=Math.min(w,i+r+1),c=Math.max(0,j-r),d=Math.min(h,j+r+1);o[j*w+i]=(S[d*(w+1)+b]-S[c*(w+1)+b]-S[d*(w+1)+a]+S[c*(w+1)+a])/((b-a)*(d-c))}return o}
// Agarraderas: manchas alargadas de otro tono que su alrededor. v = de pie
function fxGrips(G,mm){
  const{g,w,h}=G,m=fxBlur(G,Math.max(4,Math.round(70/mm))),d=new Float32Array(w*h),s=[];for(let i=0;i<d.length;i++){d[i]=g[i]-m[i];if(i%7===0)s.push(Math.abs(d[i]))}
  const t=Math.max(13,fxMid(s)*4.5),seen=new Uint8Array(w*h),out=[];
  for(let p=0;p<d.length;p++){if(seen[p]||Math.abs(d[p])<t)continue;const sg=d[p]>0,Q=[p];seen[p]=1;let a=w,b=0,c=h,e=0;for(let q=0;q<Q.length;q++){const o=Q[q],x=o%w,y=o/w|0;if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>e)e=y;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v,r=Y*w+X;if(X<0||Y<0||X>=w||Y>=h||seen[r]||Math.abs(d[r])<t||(d[r]>0)!==sg)continue;seen[r]=1;Q.push(r)}}
    const bw=(b-a+1)*mm,bh=(e-c+1)*mm,L=Math.max(bw,bh),T=Math.min(bw,bh);if(L<70||L>1100||T<Math.max(7,1.9*mm)||T>34||L/T<2.5||Q.length<(b-a+1)*(e-c+1)*.45)continue;
    // A los dos lados tiene que haber otro tono; si no, es la orilla de un hueco
    const V=bh>bw,z=Math.max(2,Math.round(9/mm)),f=(x,y)=>x<0||y<0||x>=w||y>=h?NaN:g[y*w+x],o=[[],[],[]];for(let i=1;i<9;i++){const u=i/9,x=V?(a+b)/2|0:a+(b-a)*u|0,y=V?c+(e-c)*u|0:(c+e)/2|0;o[1].push(f(x,y));o[0].push(V?f(a-z,y):f(x,c-z));o[2].push(V?f(b+z,y):f(x,e+z))}const[l,n,q]=o.map(fxMid);if(!((n-l)*(n-q)>0&&Math.min(Math.abs(n-l),Math.abs(n-q))>t*.7&&Math.abs(l-q)<Math.abs(n-l)*.9))continue;out.push({v:bh>bw,x:(a+b+1)/2,y:(c+e+1)/2,a,b,c,e,L})}
  return out;
}
// Lee el frente enderezado. more: cuánto cuesta aceptar una línea (menos = más líneas). pair: '' decide solo, 'c' columnas, 'd' parejas de puertas
function fxScan({more=1,pair='',shut=false}={}){
  const W=fx.W,H=fxH(),G=fx.gray,{g,w,h}=G,mm=W/w,at=(v,a,b)=>v?g[b*w+a]:g[a*w+b],GR=fx.grips; // at: v busca verticales; a = posición de la línea, b = a lo largo
  // Un borde vale si aparece en casi todo el largo: así no cuentan agarraderas, vetas ni reflejos
  // P = borde: cambio de tono. K = raya: distinta de lo que tiene a los dos lados, como una junta o el canto de una repisa; el rincón de un hueco no lo es. q: tramos que pueden fallar, de 12 a lo ancho o 24 a lo alto
  const RR=[...new Set([2,Math.max(3,Math.ceil(15/mm)+1),Math.max(4,Math.ceil(24/mm)+1)])],prof=(v,b0,b1,q=3)=>{const M=v?w:h,n=v?24:12,e=(b1-b0)*.04,st=(b1-b0-2*e)/n,P=new Float32Array(M),K=new Float32Array(M),T=Array.from({length:n},(_,i)=>{const o=new Float32Array(M),s0=b0+e+i*st|0,s1=Math.max(s0+1,b0+e+(i+1)*st);let m=0;for(let b=s0;b<s1;b++,m++)for(let a=0;a<M;a++)o[a]+=at(v,a,b);for(let a=0;a<M;a++)o[a]/=m;return o});
    // Cada tramo puede estar corrido un par de puntos: las esquinas nunca quedan exactas. MP y MK, sin esa holgura, dicen dónde está la línea
    const MP=new Float32Array(M),MK=new Float32Array(M),sl=v?2:1,A=[],B=[];for(const o of T){const x=new Float32Array(M),y=new Float32Array(M);for(let a=2;a<M-2;a++){x[a]=Math.abs(o[a+1]-o[a-1]);let m=0;for(const r of RR){if(a<r||a+r>=M)continue;const x=o[a]-o[a-r],y=o[a]-o[a+r];m=Math.max(m,Math.min(x,y),Math.min(-x,-y))}y[a]=m;MP[a]+=x[a]/n;MK[a]+=y[a]/n}A.push(x);B.push(y)}
    const wide=(o,a)=>{let m=0;for(let i=Math.max(0,a-sl);i<=Math.min(M-1,a+sl);i++)if(o[i]>m)m=o[i];return m},up=(x,y)=>x-y;for(let a=2;a<M-2;a++){P[a]=A.map(o=>wide(o,a)).sort(up)[q];K[a]=B.map(o=>wide(o,a)).sort(up)[q]}return{P,K,MP,MK}};
  const fix=(a,Q)=>{let m=a;for(let i=a-3;i<=a+3;i++)if(Q[i]>Q[m])m=i;return m};
  // Una línea vale si sobresale de lo que hay alrededor: con veta marcada hace falta más contraste. r.t = lo que se pidió
  const pick=(P,gap,rel=.06,z=6,lo=0,hi=1e9,min=0)=>{const N=P.slice(2,-2),md=fxMid(N),dv=fxMid(N.map(v=>Math.abs(v-md))),A=[...P.keys()].filter(i=>i>=lo&&i<=hi),t=Math.max(1.3,min,md+z*Math.max(.15,dv),A.reduce((m,i)=>Math.max(m,P[i]),0)*rel)*more,L=A.filter(i=>P[i]>t).sort((a,b)=>P[b]-P[a]),r=[];for(const i of L)if(r.every(j=>Math.abs(i-j)*mm>=gap))r.push(i);r.sort((a,b)=>a-b);r.t=t;return r};
  const join=(L,d)=>{const r=[];for(const y of L){const e=r[r.length-1];if(e&&(y-e[e.length-1])*mm<d)e.push(y);else r.push([y])}return r},best=(e,P)=>e.reduce((a,b)=>P[b]>P[a]?b:a),sure=(p,t)=>Math.round(p/t*more*100)/100;
  // Zócalo o patas: la línea más marcada cerca del piso
  const PH=prof(false,0,w),PB=PH.P,yb=pick(PB,30,.45,5,h-Math.min(200/mm,h*.2),h-38/mm).sort((a,b)=>PB[b]-PB[a])[0],hb=yb||h;
  // Un cambio de tono de arriba abajo también separa columnas (una puerta junto a un espacio abierto), salvo que las repisas lo crucen: entonces es el rincón del fondo
  const cross=x=>{const f=(a,b)=>a<0||b>w?[]:pick(prof(false,a,b).K,20,.2,6,30/mm,hb-40/mm),A=f(x-110/mm,x-15/mm),B=f(x+15/mm,x+110/mm);return A.some(a=>B.some(b=>Math.abs(a-b)<3))};
  // Columnas. Una división no puede pasar por una agarradera acostada
  // Dos agarraderas de pie y juntas son una pareja de puertas: la junta va justo en medio, así que no hay otra línea cerca
  const GV=GR.filter(q=>q.v),mids=GV.flatMap((p,i)=>GV.slice(i+1).filter(q=>Math.abs(p.x-q.x)*mm<230&&Math.abs(p.x-q.x)*mm>30&&Math.abs(p.y-q.y)*mm<60).map(q=>(p.x+q.x)/2));
  const top=[...PH.K].slice(14/mm|0,hb-50/mm|0).sort((a,b)=>b-a)[2]||0,FV=prof(true,h*.03,hb,1),PV=FV.K,XL=pick(PV,14,.14,7,120/mm,w-120/mm,top*.1),XP=pick(FV.P,14,.3,8,120/mm,w-120/mm,top*.35),XE=XP.filter(x=>XL.every(y=>Math.abs(y-x)*mm>60)&&!cross(x)),xs=join([...XL,...XE].sort((a,b)=>a-b),110).map(e=>{const k=e.filter(x=>XL.includes(x));return k.length?fix(best(k,PV),FV.MK):fix(best(e,FV.P),FV.MP)}).filter(x=>x*mm>150&&W-x*mm>150&&!GR.some(q=>!q.v&&q.L<W*.6&&q.a<x-25/mm&&q.b>x+25/mm)&&!mids.some(m=>Math.abs(x-m)*mm>45&&Math.abs(x-m)*mm<230));let pairs=0,tot=0;
  // Una sola línea al centro en un mueble angosto son dos puertas, no dos columnas
  const one=pair!=='c'&&xs.length===1&&Math.abs(xs[0]/w-.5)<.05&&(W<=1100||pair==='d')&&!GR.some(q=>!q.v&&q.L<W*.6),X=one?[0,w]:[0,...xs,w];
  const cols=X.slice(1).map((x1,i)=>{const x0=X[i],{P,K,MP,MK}=prof(false,x0,x1),P1=prof(false,x0,x1,1).P,ka=pick(K,8,.1,6,14/mm,hb-60/mm),kb=pick(P1,8,.25,7,14/mm,hb-60/mm),kk=[...ka,...kb],pe=pick(P,14,.06,6,14/mm,hb-70/mm),
    E=join(pe,90).filter(e=>kk.some(q=>q>e[0]-12/mm-1&&q<e[e.length-1]+12/mm+1)&&e[e.length-1]*mm>95&&!GR.some(q=>q.v&&q.x>x0&&q.x<x1&&q.c<e[0]-25/mm&&q.e>e[e.length-1]+25/mm)).map(e=>{const s=Math.max(...e.map(y=>sure(P[y],pe.t)));return Object.assign([...new Set(e.map(y=>fix(y,MP)))],{s})});
    tot+=E.length;pairs+=E.filter(e=>{const d=(e[e.length-1]-e[0])*mm;return d>=24&&d<=62}).length;return{x0,x1,K:MK,E,s:i&&Math.max(sure(PV[x0],XL.t),sure(FV.P[x0],XP.t))}});
  // Una mancha acostada casi tan larga como la columna es el hueco para la mano, no una agarradera
  let hs=tot&&pairs>=tot*.6&&!GR.some(q=>!q.v&&cols.some(c=>q.x>c.x0&&q.x<c.x1&&q.b-q.a<(c.x1-c.x0)*.7))?'g':'';
  // Primera lectura de cada espacio
  const C=cols.map(({x0,x1,K,E,s})=>{E=E.filter(e=>(hs?e[0]:best(e,K))*mm>85);const Y=[0,...E.map(e=>hs?e[0]:best(e,K)),hb];return{x0,x1,s,z:Y.slice(1).map((b,j)=>{
    const a=Y[j],PC=prof(true,a+(b-a)*.1,b-(b-a)*.1,5),tone=(p,q)=>{const L=[];for(let v=a+(b-a)*.2|0;v<b-(b-a)*.2;v++)for(let u=Math.round(Math.min(p,q));u<=Math.max(p,q);u++)L.push(at(true,u,v));return fxMid(L)},ea=x0?[5,8]:[5,13],eb=x1<w?[5,8]:[5,13],dl=tone(x0+ea[0]/mm,x0+ea[1]/mm)-tone(x0+30/mm,x0+55/mm),dr=tone(x1-eb[1]/mm,x1-eb[0]/mm)-tone(x1-55/mm,x1-30/mm),side=p=>pick(PC.P,10,.5,5,p-7/mm,p+7/mm).length>0;
    const cw=x1-x0,c=x0+cw/2,tl=pick(PC.K,30,.5,5,c-cw*.05,c+cw*.05,top*.06),I=GR.filter(q=>q.x>x0&&q.x<x1&&q.y>a&&q.y<b&&(q.v?q.L<(b-a)*mm*.78&&q.c-a>14/mm&&b-q.e>14/mm:q.b-q.a<cw*.7&&q.y-a>18/mm&&b-q.y>18/mm));
    return{a,b,s:j?E[j-1].s:9,V:I.filter(q=>q.v).sort((p,q)=>p.x-q.x),L:I.filter(q=>!q.v).sort((p,q)=>p.y-q.y),d:dl*dr>0?Math.min(Math.abs(dl),Math.abs(dr)):0,edge:!x0&&x1===w&&side(x0+19/mm)&&side(x1-19/mm),two:tl.length>0,m:tone(x0+cw*.2,x1-cw*.2)}})}});
  // Sin agarradera y del mismo tono que un espacio abierto: también es abierto
  const all=C.flatMap(c=>c.z),grip=all.filter(z=>z.V.length||z.L.length),gm=grip.map(z=>z.m),near=m=>gm.length?Math.min(...gm.map(v=>Math.abs(v-m))):0;
  const isO=z=>!z.V.length&&!z.L.length&&(z.d>12||z.edge),om=all.filter(isO).map(z=>z.m),like=m=>om.some(v=>Math.abs(v-m)<14)&&(!gm.length||near(m)>10);
  for(const c of C){const cw=(c.x1-c.x0)*mm;c.z=c.z.flatMap(z=>{
    const t=(z.b-z.a)*mm,{V,L}=z,o={y0:z.a/h,y1:z.b/h,s:z.s},c0=(c.x0+c.x1)/2;
    if(V.length){const p=V.length>1&&Math.abs(V[0].y-V[V.length-1].y)*mm<150;return[{...o,k:p||z.two&&cw>480||one?'door2':'door',sd:V[0].x<c0?'r':'l',gx:V[0].x,u:V.length===1&&cw>750}]}
    // Varias agarraderas acostadas, una sobre otra: son varios cajones aunque no se vea la junta
    const R=[];for(const q of L)if(!R.length||(q.y-R[R.length-1])*mm>85)R.push(q.y);
    if(R.length>1&&t/R.length>=95)return R.map((_,i)=>({...o,y0:(z.a+(z.b-z.a)*i/R.length)/h,y1:(z.a+(z.b-z.a)*(i+1)/R.length)/h,s:i?1:z.s,k:'drawer'}));
    if(R.length)return[{...o,k:t<=560?'drawer':'door',u:t>430}];
    // Sin agarradera: abierto si se ve el canto de los costados, o si las demás sí llevan y el tono es otro
    const open=z.d>12||z.edge,weak=z.d>5||near(z.m)>14;if(grip.length?open&&near(z.m)>5||weak||like(z.m):!shut&&(open||like(z.m)))return[{...o,k:'open',u:!open&&like(z.m)?true:grip.length?!open&&near(z.m)<22:z.d<17&&!z.edge}];
    return[{...o,k:t<=340?'drawer':cw>480&&(one||z.two)?'door2':'door',u:grip.length>0}]})}
  // Dos columnas vecinas con las mismas filas y solo puertas: son pareja si las agarraderas quedan juntas o, sin agarraderas, si son iguales y angostas
  if(pair!=='c')for(let i=0;i<C.length-1;i++){const a=C[i],b=C[i+1],wa=(a.x1-a.x0)*mm,wb=(b.x1-b.x0)*mm;if(a.z.length!==b.z.length||Math.abs(wa-wb)>wa*.12||wa+wb>1700||!a.z.every((q,j)=>q.k==='door'&&b.z[j].k==='door'&&Math.abs(q.y1-b.z[j].y1)*H<30))continue;
    const gp=a.z.every((q,j)=>q.gx&&b.z[j].gx),tg=gp&&a.z.every((q,j)=>q.sd==='l'&&b.z[j].sd==='r');if(pair==='d'||(gp?tg:wa+wb<=1250)){a.x1=b.x1;for(const q of a.z){q.k='door2';q.u=!gp}C.splice(i+1,1)}}
  const opn=all.length&&C.flatMap(c=>c.z).filter(z=>z.k==='open').length*2>=C.flatMap(c=>c.z).length;if(opn)hs='';
  for(const c of C){c.x0/=w;c.x1/=w}
  const R={C,b:yb?(h-yb)/h:0,sup:yb?'z':'n',hs};fxTidy(R,W,H);return R;
}
// Reglas de mueble: cajones casi iguales se igualan, las líneas casi alineadas entre columnas se alinean y las columnas casi iguales se igualan
function fxTidy({C},W,H){
  for(const{z}of C)for(let i=0;i<z.length;i++){let j=i;while(j<z.length&&z[j].k==='drawer')j++;if(j-i>1){const T=z.slice(i,j).map(q=>q.y1-q.y0),m=T.reduce((a,b)=>a+b)/T.length;if(T.every(t=>Math.abs(t-m)*H<Math.max(14,m*H*.1)))for(let n=i+1;n<j;n++)z[n].y0=z[n-1].y1=z[i].y0+(z[j-1].y1-z[i].y0)*(n-i)/(j-i)}i=Math.max(i,j-1)}
  const L=C.flatMap((c,i)=>c.z.slice(1).map((q,j)=>({i,j:j+1,y:q.y0}))).sort((a,b)=>a.y-b.y);for(let a=0;a<L.length;){let b=a+1;while(b<L.length&&(L[b].y-L[a].y)*H<18)b++;const S=L.slice(a,b);if(new Set(S.map(l=>l.i)).size===S.length&&S.length>1){const y=S.reduce((m,l)=>m+l.y,0)/S.length;for(const l of S)C[l.i].z[l.j].y0=C[l.i].z[l.j-1].y1=y}a=b}
  const n=C.length;if(n>1&&C.every(c=>Math.abs((c.x1-c.x0)*n-1)<.05))C.forEach((c,i)=>{c.x0=i/n;c.x1=(i+1)/n});
  else if(n>2&&Math.abs(C[0].x1-(1-C[n-1].x0))<.02){const m=(C[0].x1+1-C[n-1].x0)/2;C[0].x1=C[1].x0=m;C[n-1].x0=C[n-2].x1=1-m}
}
// Busca las divisiones y prepara hasta 3 propuestas distintas
function fxFind(){
  fx.gray=fxGray(fx.rd,fx.rw,fx.rh,700);fx.grips=fxGrips(fx.gray,fx.W/fx.gray.w);
  const sig=a=>a.C.map(c=>c.x1.toFixed(1)+c.z.map(z=>z.k+Math.round(z.y1*12)).join()).join('/')+a.sup,L=[],m=fx.more,add=o=>{if(L.length>2)return;const a=fxScan({...o,more:(o.more||1)*m});if(L.every(b=>sig(b)!==sig(a)))L.push(a)};
  add({});const P=L[0].C.some(c=>c.z.every(z=>z.k==='door2'));if(!fx.grips.length&&L[0].C.some(c=>c.z.some(z=>z.k==='open')))add({shut:true});add({pair:P?'c':'d'});add({more:2.2});add({more:.5});add({more:4});fx.alt=L;fxUse(0);
}
function fxUse(i){const a=structuredClone(fx.alt[i]);Object.assign(fx,a,{ai:i,sel:[0,0],old:[]});fxTone()}
// Lo que conviene revisar: líneas apenas visibles y espacios con pistas que no cuadran
const fxLow=s=>s<1.7,fxDoubt=()=>fx.C.reduce((n,c,i)=>n+(i&&fxLow(c.s)?1:0)+c.z.reduce((m,z,j)=>m+(j&&fxLow(z.s)?1:0)+(z.u?1:0),0),0);
// Busca las 4 esquinas del frente: dos orillas de pie y dos acostadas que terminan justo donde se cruzan. Devuelve null si no está segura
function fxCorners(){
  const D=fx.cv.getContext('2d').getImageData(0,0,fx.w,fx.h).data,G=fxGray(D,fx.w,fx.h,420),{w,h}=G,g=fxBlur(G,1),gx=new Float32Array(w*h),gy=new Float32Array(w*h),S=[];
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const p=j*w+i;gx[p]=g[p+1]-g[p-1];gy[p]=g[p+w]-g[p-w];if(p%5===0)S.push(Math.hypot(gx[p],gy[p]))}
  const th=Math.max(3.5,fxMid(S)*3);
  // Rectas más marcadas, por votos. v: de pie, x = c + s*(y - h/2)
  const lines=(v,smax,top)=>{const n=v?w:h,m=v?h:w,ns=Math.round(smax*2/.0125)+1,A=new Float32Array(ns*n);
    for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const p=j*w+i,a=Math.abs(v?gx[p]:gy[p]),b=Math.abs(v?gy[p]:gx[p]);if(a<th||b>a*.75)continue;const q=Math.min(a,16),c=v?i:j,t=(v?j:i)-m/2;for(let k=0;k<ns;k++){const y=Math.round(c-(k*.0125-smax)*t);if(y>=0&&y<n)A[k*n+y]+=q}}
    const L=[],o=[...A.keys()].filter(i=>A[i]>m*.1*5).sort((a,b)=>A[b]-A[a]).slice(0,20000);for(const i of o){const k=i/n|0,c=i%n,s=k*.0125-smax;if(L.every(l=>Math.abs(l.c-c)>4||Math.abs(l.s-s)*m>14&&Math.abs(l.c-c)+Math.abs(l.s-s)*m/2>9)){L.push({c,s});if(L.length>=top)break}}return L};
  const V=lines(true,.3,16),Z=lines(false,.5,20),X=(a,b)=>{const y=(b.c+b.s*(a.c-a.s*h/2-w/2))/(1-a.s*b.s);return{x:a.c+a.s*(y-h/2),y}};
  // Parte de un tramo que cae sobre un borde
  const on=(a,b,v,n=26)=>{let s=0;for(let i=0;i<n;i++){const t=(i+.5)/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;let m=0;for(let d=-1;d<=1;d++){const X=Math.round(x+(v?d:0)),Y=Math.round(y+(v?0:d));if(X>0&&Y>0&&X<w-1&&Y<h-1)m=Math.max(m,Math.abs((v?gx:gy)[Y*w+X]))}s+=m>=th}return s/n},far=(a,b,t)=>({x:b.x+(b.x-a.x)*t,y:b.y+(b.y-a.y)*t});
  let best=null;const sv=[];
  for(const l of V)for(const r of V){if(r.c-l.c<w*.12)continue;for(const t of Z)for(const b of Z){if(b.c-t.c<h*.1)continue;const P=[X(l,t),X(r,t),X(r,b),X(l,b)];if(P.some(p=>p.x<-3||p.y<-3||p.x>w+3||p.y>h+3)||P[1].x-P[0].x<w*.12||P[2].y-P[1].y<h*.08||P[3].y-P[0].y<h*.08)continue;
    const hl=P[3].y-P[0].y,hr=P[2].y-P[1].y;if(Math.min(hl,hr)/Math.max(hl,hr)<.55)continue;
    const E=[on(P[0],P[3],true),on(P[1],P[2],true),on(P[0],P[1],false),on(P[3],P[2],false)],mn=Math.min(...E);if(mn<.55)continue;
    // Si una orilla sigue de largo después de la esquina, esa no es la orilla del mueble
    const e=(a,b,v)=>on(far(b,a,.02),far(b,a,.12),v,8)+on(far(a,b,.02),far(a,b,.12),v,8),x=(e(P[0],P[1],false)+e(P[3],P[2],false)+e(P[0],P[3],true)+e(P[1],P[2],true))/8,ar=((P[1].x-P[0].x+P[2].x-P[3].x)/2)*((hl+hr)/2)/(w*h),sc=(E.reduce((a,b)=>a+b)/4)**2*mn*(1-x)**1.5*ar**.5;
    sv.push({sc,P,mn,x,ar});if(!best||sc>best.sc)best=sv[sv.length-1]}}
  // La orilla de los cajones también termina en las esquinas: si los costados siguen marcados hasta otra línea más arriba o más abajo, esa es la del mueble
  for(let n=0;n<2&&best;n++){const t=best,d=(a,b)=>Math.abs(a.x-b.x)<w*.016;let m=null;for(const q of sv){if(q.ar<t.ar*1.03||q.mn<.6||q.x>.4||q.sc<t.sc*.75)continue;const A=q.P,B=t.P,hh=B[3].y-B[0].y;if(!A.every((p,i)=>d(p,B[i]))||A[0].y>B[0].y+2||A[1].y>B[1].y+2||A[2].y<B[2].y-2||A[3].y<B[3].y-2)continue;
    const ok=[[A[0],B[0]],[A[1],B[1]],[B[3],A[3]],[B[2],A[2]]].every(([a,b])=>b.y-a.y<Math.max(4,hh*.03)||on(a,b,true,16)>=.7);if(ok&&(!m||q.sc>m.sc))m=q}if(!m)break;best=m}
  if(!best||best.mn<.6||best.x>.45)return null;
  // Ajuste fino sobre la foto grande
  const F=fxGray(D,fx.w,fx.h,1600),k=w/fx.w,kf=F.w/fx.w,P=best.P.map(p=>({x:(p.x+.5)/k,y:(p.y+.5)/k})),fit=(a,b,v)=>{const R=Math.ceil(2.2/k*kf),L=[];for(let i=2;i<46;i++){const t=i/48,x=(a.x+(b.x-a.x)*t)*kf,y=(a.y+(b.y-a.y)*t)*kf;let m=0,q=0;for(let d=-R;d<=R;d++){const X=Math.round(x+(v?d:0)),Y=Math.round(y+(v?0:d));if(X<2||Y<2||X>=F.w-2||Y>=F.h-2)continue;const o=Y*F.w+X,s=v?1:F.w,e=Math.abs(F.g[o+s]+F.g[o+2*s]-F.g[o-s]-F.g[o-2*s])*(1-.35*Math.abs(d)/R);if(e>m){m=e;q=d}}if(m>th)L.push([v?Math.round(y):Math.round(x),v?Math.round(x+q):Math.round(y+q)])}
    if(L.length<12)return null;let U=L;for(let n=0;n<3;n++){const N=U.length,sx=U.reduce((m,p)=>m+p[0],0)/N,sy=U.reduce((m,p)=>m+p[1],0)/N,s=U.reduce((m,p)=>m+(p[0]-sx)*(p[1]-sy),0)/(U.reduce((m,p)=>m+(p[0]-sx)**2,0)||1),f=p=>Math.abs(p[1]-sy-s*(p[0]-sx)),md=Math.max(.8,fxMid(U.map(f))*2.2);if(n===2)return{c:(sy-s*sx)/kf,s};const W=U.filter(p=>f(p)<=md);if(W.length>8)U=W}};
  const A=[fit(P[0],P[3],true),fit(P[1],P[2],true),fit(P[0],P[1],false),fit(P[3],P[2],false)];if(A.every(Boolean)){const C=(a,b)=>{const y=(b.c+b.s*a.c)/(1-a.s*b.s);return{x:a.c+a.s*y,y}},Q=[C(A[0],A[2]),C(A[1],A[2]),C(A[1],A[3]),C(A[0],A[3])];if(Q.every((q,i)=>Math.hypot(q.x-P[i].x,q.y-P[i].y)<7/k))P.splice(0,4,...Q)}
  return P.map(p=>({x:clamp(p.x,[0,fx.w]),y:clamp(p.y,[0,fx.h])}));
}
const fxStart=()=>[[.18,.15],[.82,.15],[.82,.85],[.18,.85]].map(([a,b])=>({x:a*fx.w,y:b*fx.h}));
function fxAuto(){let P=null;try{P=fxCorners()}catch{}fx.p=P||fxStart();fx.auto=!!P}
function fxNew(c){fx={cv:c,w:c.width,h:c.height,u:c.toDataURL('image/jpeg',.88),step:1,p:[],W:0,H:0,D:450,more:1,old:[]};fxAuto();return fx}
// Problemas de la foto, medidos dentro del frente marcado
function fxBad(){
  if(!fxGood(fx.p))return[];const q=fxQuad(fx.p),L=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),P=fx.p,wd=(L(P[0],P[1])+L(P[3],P[2]))/2,ht=(L(P[0],P[3])+L(P[1],P[2]))/2,out=[],d=fx.px??=fx.cv.getContext('2d').getImageData(0,0,fx.w,fx.h).data,N=90,V=[],B=[];
  const at=(x,y)=>{const o=((clamp(y|0,[0,fx.h-1]))*fx.w+clamp(x|0,[0,fx.w-1]))*4;return d[o]*.3+d[o+1]*.59+d[o+2]*.11};let burn=0;
  for(let j=1;j<N;j++)for(let i=1;i<N;i++){const[x,y]=q(i/N,j/N),c=at(x,y);V.push(c);if(c>=250)burn++;B.push(Math.max(Math.abs(at(x+1,y)-at(x-1,y)),Math.abs(at(x,y+1)-at(x,y-1)))/Math.max(1,Math.abs(at(x+4,y)-at(x-4,y)),Math.abs(at(x,y+4)-at(x,y-4)))*(Math.max(Math.abs(at(x+4,y)-at(x-4,y)),Math.abs(at(x,y+4)-at(x,y-4)))>22?1:NaN))}
  const S=V.sort((a,b)=>a-b),E=B.filter(v=>v===v).sort((a,b)=>a-b);
  if(Math.min(wd,ht)<260)out.push('El frente se ve pequeño. Acércate o usa una foto más grande.');
  if(S[S.length*.9|0]<55)out.push('La foto está oscura y las juntas casi no se distinguen. Repítela con más luz.');
  if(burn>V.length*.18)out.push('Hay zonas quemadas por el reflejo o el flash. Repítela sin flash o desde otro punto.');
  if(E.length>60&&E[E.length*.9|0]<.36)out.push('La foto está borrosa. Apoya el teléfono y enfoca el mueble.');
  const a=L(P[0],P[3])/L(P[1],P[2]),b=L(P[0],P[1])/L(P[3],P[2]);if(Math.min(a,1/a)<.68||Math.min(b,1/b)<.68)out.push('Está tomada muy de lado. Colócate más de frente, a la altura de la mitad del mueble.');
  return out;
}
// Color más común de los frentes y la melamina del taller que más se parece. Las fotos suelen salir algo oscuras
function fxTone(){
  const A=[[],[],[]],D=fx.rd;for(const c of fx.C)for(const z of c.z)if(z.k!=='open')for(let j=1;j<12;j++)for(let i=1;i<12;i++){const x=(c.x0+(c.x1-c.x0)*(.1+.8*i/12))*fx.rw|0,y=(z.y0+(z.y1-z.y0)*(.15+.7*j/12))*fx.rh|0,o=(y*fx.rw+x)*4;for(let n=0;n<3;n++)A[n].push(D[o+n])}
  if(!A[0].length)return;const m=A.map(l=>l.sort((a,b)=>a-b)[l.length>>1]);fx.col='#'+m.map(v=>v.toString(16).padStart(2,'0')).join('');
  const f=c=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return[l,(c[0]-l)*2,(c[2]-l)*2]},a=f(m.map(v=>Math.min(255,v*1.1))),d=t=>{const b=f([1,3,5].map(i=>parseInt(t.color.slice(i,i+2),16)));return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
  fx.cf=fx.cb=[...G.mats].sort((p,q)=>d(p)-d(q))[0].id;
}
// Convierte lo marcado en un mueble de la app
function fxMake(){
  const W=fx.W,H=fxH(),D=fx.D,s=structuredClone({...BASE,name:'Mueble de foto',W,D,...Object.fromEntries(['t','b','bg','fo','bk','bot','dl','db','sc'].map(k=>[k,G.def[k]]))}),t=s.t,b=fx.sup==='n'?0:Math.max(20,Math.round((fx.b||.08)*H)),z=fx.sup==='z'?Math.min(b,300):0,Hb=fx.sup==='p'?H-b:H;
  Object.assign(s,{H:Hb,z:fx.sup==='z'?z:0,pat:fx.sup==='p',ph:fx.sup==='p'?b:100,tot:fx.sup==='p'?H:0,cb:fx.cb,cf:fx.cf,hs:fx.hs});if(fx.hs==='g'){s.top='over';s.tv=true}
  const auto=(L,k,ok)=>{const A=ok&&L.some(ok)?L.filter(ok):L;A.reduce((m,v)=>v[k]>m[k]?v:m)[k]=0},n=fx.C.length,end=(fx.sup==='n'?H:H-b)-t;
  s.cols=fx.C.map((c,i)=>{
    const w=Math.round((i<n-1?c.x1*W-t/2:W-t)-(i?c.x0*W+t/2:t)),Z0=[],m=c.z.length;
    c.z.forEach((q,j)=>{const a=j?q.y0*H+t/2:t,e=j<m-1?q.y1*H-t/2:end,h=Math.max(60,Math.round(e-a)),l=Z0[Z0.length-1];
      if(q.k==='drawer'&&l?.k==='drawer'&&l.n<10&&Math.abs(h-l.h/l.n)<Math.max(30,l.h/l.n*.2)){l.n++;l.h+=h+t}
      else Z0.push({...Z(q.k==='door2'?'door':q.k,{h,n:1,d:q.k==='door2'?2:1,side:q.sd||(i&&i===n-1?'r':'l')}),one:h})});
    auto(Z0,'h',q=>q.k!=='drawer');for(const q of Z0)delete q.one;return{w,zones:Z0};
  });
  if(n>1)auto(s.cols,'w');else s.cols[0].w=0;return cleanS(s);
}
const fxB=(a,t,v='',o='')=>`<button data-x="${a}" data-v="${esc(v)}" ${o}>${t}</button>`,fxS=(a,L,v)=>`<div class="seg">${L.map(([k,t])=>fxB(a,t,k,`aria-pressed="${k===v}"`)).join('')}</div>`,fxI=(k,t,h,ph='')=>`<label class="f"><span>${t}${h?`<small>${h}</small>`:''}</span><input inputmode="numeric" data-n="${k}" id="fx-${k}" value="${fx[k]||''}" placeholder="${ph}" autocomplete="off"></label>`;
// Dibujito de una propuesta
const fxMini=a=>{const W=100,H=100*fxH()/fx.W,f={open:'#8b8f9c',door:'#fff',door2:'#fff',drawer:'#fff'},k=Math.max(W,H)/100;return`<svg viewBox="-2 -2 ${W+4} ${H+4}" aria-hidden="true"><g stroke="#3a4058" stroke-width="${2*k}"><rect width="${W}" height="${H}" fill="#c9ccd6"/>${a.C.map(c=>c.z.map(z=>{const x=c.x0*W,y=z.y0*H,w=(c.x1-c.x0)*W,h=(z.y1-z.y0)*H;return`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f[z.k]}"/>${z.k==='door2'?`<path d="M${x+w/2} ${y}v${h}"/>`:z.k==='drawer'?`<path d="M${x+w*.35} ${y+h/2}h${w*.3}" stroke-width="${3*k}"/>`:z.k==='door'?`<path d="M${x+w*(z.sd==='r'?.16:.84)} ${y+h*.4}v${h*.2}" stroke-width="${3*k}"/>`:''}`}).join('')).join('')}</g></svg>`};
const fxCell=()=>fx.C[fx.sel[0]]?.z[fx.sel[1]];
function fxDraw(){ // foto con sus marcas
  const v=$('fxv');if(!fx?.cv){v.innerHTML=`<div class="fxe"><svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>${fxB('pick','Elegir o tomar foto','','class="big"')}</div>`;return}
  const two=fx.step===2,w=two?fx.rw:fx.w,h=two?fx.rh:fx.h,k=Math.max(w/Math.max(60,v.clientWidth-28),h/Math.max(60,v.clientHeight-28)),m=14*k;let o='';
  if(!two){
    const P=fx.p;o=`<path d="M0 0H${w}V${h}H0z M${P.map(p=>p.x+' '+p.y).join('L')}z" fill="#0b1024" fill-opacity=".45" fill-rule="evenodd"/><path d="M${P.map(p=>p.x+' '+p.y).join('L')}z" fill="none" stroke="${fxGood(P)?'#ffd23f':'#ff6b5e'}" stroke-width="${2.5*k}"/>`+P.map((p,i)=>`<g class="fxh" data-c="${i}" tabindex="0" role="button" aria-label="Esquina ${['de arriba a la izquierda','de arriba a la derecha','de abajo a la derecha','de abajo a la izquierda'][i]}. Muévela con las flechas"><circle cx="${p.x}" cy="${p.y}" r="${26*k}" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="${11*k}" fill="#ffd23f55" stroke="#141a33" stroke-width="${5*k}"/><circle cx="${p.x}" cy="${p.y}" r="${11*k}" fill="none" stroke="#ffd23f" stroke-width="${2.5*k}"/><circle cx="${p.x}" cy="${p.y}" r="${1.8*k}" fill="#ffd23f"/></g>`).join('');
    if(fxd?.c!==undefined){const p=P[fxd.c],r=62*k,z=3.2,cx=p.x>w/2?r+8*k:w-r-8*k,cy=p.y>h/2?r+8*k:h-r-8*k;o+=`<clipPath id="fxc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r+3*k}" fill="#ffd23f"/><g clip-path="url(#fxc)"><rect x="${cx-r}" y="${cy-r}" width="${2*r}" height="${2*r}" fill="#333"/><image href="${fx.u}" x="${cx-p.x*z*k}" y="${cy-p.y*z*k}" width="${w*z*k}" height="${h*z*k}"/><path d="M${cx-r} ${cy}H${cx+r}M${cx} ${cy-r}V${cy+r}" stroke="#ffd23f" stroke-width="${1.2*k}"/></g>`}
  }else{
    const ty={open:'',door:'#3558cc',door2:'#3558cc',drawer:'#1c8a5a'};
    fx.C.forEach((c,i)=>c.z.forEach((q,j)=>{const x=c.x0*w,y=q.y0*h,W=(c.x1-c.x0)*w,H=(q.y1-q.y0)*h,on=fx.sel[0]===i&&fx.sel[1]===j,t=FXK[q.k]+(q.u?' ?':''),tw=Math.min(W-4*k,(t.length*7.4+18)*k),th=Math.min(24*k,H-2*k);
      o+=`<g class="fxz" data-z="${i}.${j}" tabindex="0" role="button" aria-label="${t}, columna ${i+1}, espacio ${j+1}"><rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${on?'#ffd23f':ty[q.k]||'#000'}" fill-opacity="${on?.3:q.k==='open'?.04:.14}"/>${q.k==='door2'?`<path d="M${x+W/2} ${y}V${y+H}" stroke="#fff" stroke-width="${1.6*k}" stroke-dasharray="${6*k} ${5*k}"/>`:''}<rect x="${x+W/2-tw/2}" y="${y+H/2-th/2}" width="${tw}" height="${th}" rx="${5*k}" fill="${on?'#ffd23f':q.u?'#ff9a3d':'#141a33'}" fill-opacity="${on||q.u?1:.8}"/><text x="${x+W/2}" y="${y+H/2+4.8*k}" font-size="${Math.min(14*k,th*.7)}" fill="${on||q.u?'#141a33':'#fff'}">${t}</text></g>`}));
    const ln=(d,q)=>`<path d="${d}" stroke="#141a33" stroke-width="${5*k}"/><path d="${d}" stroke="${q?'#ff9a3d':'#ffd23f'}" stroke-width="${(q?3:2.2)*k}"${q?` stroke-dasharray="${9*k} ${6*k}"`:''}/>`,hd=(x,y,v,a,t,q)=>`<g class="fxl${v?' v':''}" ${a} tabindex="0" role="button" aria-label="${t}. Muévela con las flechas"><circle cx="${x}" cy="${y}" r="${22*k}" fill="transparent"/><rect x="${x-(v?5:15)*k}" y="${y-(v?15:5)*k}" width="${(v?10:30)*k}" height="${(v?30:10)*k}" rx="${5*k}" fill="${q?'#ff9a3d':'#ffd23f'}" stroke="#141a33" stroke-width="${1.6*k}"/></g>`;let H2='';
    const yb=fx.sup==='n'?h:(1-fx.b)*h;fx.C.forEach((c,i)=>{if(i){const l=fxLow(c.s);o+=ln(`M${c.x0*w} 0V${yb}`,l);H2+=hd(c.x0*w,Math.min(yb*.06+14*k,yb/2),1,`data-lv="${i}"`,'Línea entre columnas'+(l?', dudosa':''),l)}c.z.forEach((q,j)=>{if(!j)return;const X=c.x0+(c.x1-c.x0)*.86;const l=fxLow(q.s);o+=ln(`M${c.x0*w} ${q.y0*h}H${c.x1*w}`,l);H2+=hd(X*w,q.y0*h,0,`data-lh="${i}.${j}"`,'Línea entre espacios'+(l?', dudosa':''),l)})});
    if(fx.sup!=='n'){o+=`<rect y="${yb}" width="${w}" height="${h-yb}" fill="#141a33" fill-opacity=".35"/>`+ln(`M0 ${yb}H${w}`);H2+=hd(w*.5,yb,0,'data-lb="1"',fx.sup==='z'?'Alto del zócalo':'Alto de las patas')}
    o+=`<rect width="${w}" height="${h}" fill="none" stroke="#ffd23f" stroke-width="${2.2*k}"/>`+H2;
  }
  v.innerHTML=`<svg viewBox="${-m} ${-m} ${w+2*m} ${h+2*m}" role="group" aria-label="${two?'Frente enderezado, con sus divisiones':'Foto con las esquinas del frente'}"><image href="${two?fx.ru:fx.u}" width="${w}" height="${h}"/>${o}</svg>`;
}
function fxPrev(){const e=$('fxt');if(!e)return;try{const s=fxMake(),r=calc(s,G.hw,G.hinges);e.innerHTML=thumb([s]);$('fxw').innerHTML=r.err.slice(0,2).map(t=>`<li>${esc(t)}</li>`).join('')}catch{e.innerHTML=''}}
function fxPanel(){
  const p=$('fxp'),st=fx?.cv?fx.step:0;$('fxs').textContent=['Paso 1 de 3: la foto','Paso 2 de 3: esquinas y medidas','Paso 3 de 3: divisiones'][st];
  if(!st)p.innerHTML=`<h2>Copia un mueble desde una foto</h2><p>Marcas el frente, escribes sus medidas y la app propone las divisiones. Al final tienes un diseño normal, con cortes, precio y armado.</p><h3>La foto que mejor funciona</h3><ul class="steps"><li>De frente o un poco de lado, con las 4 esquinas del frente a la vista.</li><li>Con puertas y cajones cerrados.</li><li>Un solo mueble recto. No sirve para muebles curvos o con molduras.</li></ul><p class="mut">La foto no sale de este dispositivo ni se guarda con el proyecto.</p>${fx?.err?`<p class="warn"><span class="e">${esc(fx.err)}</span></p>`:''}`;
  else if(st===1)p.innerHTML=`<h2>Marca el frente</h2><p>${fx.auto?'<b>La app propuso las 4 esquinas.</b> Corrige las que no queden justas: deben abarcar todo el frente, del techo al piso':'No encontré las esquinas con seguridad. Lleva los 4 puntos a las esquinas del frente'}, sin contar el costado. Incluye el zócalo o las patas.</p><div id="fxq"></div><h3>Medidas reales</h3>${fxI('W','Ancho (mm)','Mídelo en el mueble o búscalo en su ficha','Ej. 800')}${fxI('H','Alto (mm)','<span id="fxh"></span>')}${fxI('D','Fondo (mm)','La foto no lo muestra')}<p class="warn" id="fxm" hidden></p><div class="row">${fxB('next','Buscar divisiones','','class="big"')}${fxB('pick','Cambiar foto')}${fxB('auto','Buscar esquinas otra vez')}</div>`;
  else{const q=fxCell(),c=fx.C[fx.sel[0]],two=fx.C.length>1,nd=fxDoubt();p.innerHTML=`<h2>Revisa las divisiones</h2>${fx.alt.length>1?`<p>¿Cuál se parece más? Elige una y corrígela.</p><div class="fxa">${fx.alt.map((a,i)=>fxB('use',`${fxMini(a)}<span>Propuesta ${i+1}</span>`,i,`aria-pressed="${fx.ai===i}"`)).join('')}</div>`:''}${nd?`<div class="fxq"><b>${nd===1?'Hay 1 duda por revisar':`Hay ${nd} dudas por revisar`}</b><p>Están en naranja: líneas que apenas se ven o espacios que no quedaron claros. Corrige lo que haga falta.</p>${fxB('ok','Ya las revisé')}</div>`:''}<p>Toca un espacio y di qué es. Arrastra las líneas para ajustarlas.</p>
    <h3>El espacio marcado es</h3><div class="fxk">${Object.entries(FXK).map(([k,t])=>fxB('k',t,k,`aria-pressed="${q.k===k}"`)).join('')}</div>
    <div class="row">${fxB('sh','Dividir en dos de alto')}${fxB('sv','Dividir la columna en dos')}${c.z.length>1?fxB('jh','Unir con el de '+(fx.sel[1]<c.z.length-1?'abajo':'arriba')):''}${two?fxB('jv','Unir con la columna de al lado'):''}${fxB('all','Poner todos igual')}</div>
    <div class="row">${fxB('less','Buscar menos líneas')}${fxB('more','Buscar más líneas')}${fxB('undo','Deshacer','',off(!fx.old.length))}</div>
    <h3>Detalles</h3><div class="f w"><span>Apoyo en el piso</span>${fxS('sup',[['z','Zócalo'],['p','Patas'],['n','Sin nada']],fx.sup)}</div><div class="f w"><span>Cómo se abre</span>${fxS('hs',[['','Agarradera'],['g','Hueco para la mano'],['p','Al empujar']],fx.hs)}</div>
    ${[['cf','Puertas y frentes'],['cb','Cuerpo']].map(([k,t])=>`<label class="f"><span>${t}${k==='cf'?'<small>La que más se parece a la foto</small>':''}</span><select data-m="${k}">${G.mats.map(m=>`<option value="${esc(m.id)}"${m.id===fx[k]?' selected':''}>${esc(m.name)}</option>`).join('')}</select></label>`).join('')}
    <h3>Así queda</h3><div class="fxt" id="fxt"></div><ul class="warn" id="fxw"></ul>
    <p class="mut">La foto no muestra el interior ni cómo está armado. Agrega repisas y revisa las medidas antes de cortar.</p><div class="row">${fxB('make',fx.key&&fxHas()?'Actualizar el diseño':'Crear el diseño','','class="big"')}${fxB('back','Volver a las esquinas')}</div>`;fxPrev()}
  if(st===1)fxMsg();
}
function fxMsg(bad=true){const h=$('fxh');if(!h)return;if(bad){const b=fxBad();$('fxq').innerHTML=b.length?`<div class="fxq"><b>Esta foto puede dar problemas</b><ul>${b.map(t=>`<li>${t}</li>`).join('')}</ul><p>Puedes seguir, pero revisa bien las divisiones.</p></div>`:''}h.textContent=fx.W&&!fx.H?'Vacío = cálculo aproximado de la foto':'Con todo: del piso hasta arriba';$('fx-H').placeholder=fx.W&&fxGood(fx.p)?String(clamp(Math.round(fx.W/fxRatio()/10)*10,LIM['S.H'])):''}
const fxHas=()=>J.key===fx.key||Object.values(saved).some(j=>j.key===fx.key);
function fxShow(on){fxOn=on;$('fx').hidden=!on;$('home').inert=on;if(!on){fxd=null;return}$('stage').inert=$('side').inert=true;$('fxp').scrollTop=0;fxPanel();fxDraw()}
function fxClose(){fxShow(false);if($('home').hidden){$('stage').inert=$('side').inert=false}else home()}
const fxSave=()=>{fx.old.push(JSON.stringify([fx.C,fx.b]));if(fx.old.length>40)fx.old.shift()};
const FXA={
  pick(){$('fxi').click()},close(){fxClose()},
  next(){const m=t=>{$('fxm').textContent=t;$('fxm').hidden=false;$('fxm').scrollIntoView({block:'nearest'})};if(!fxGood(fx.p))return m('Los 4 puntos se cruzan. Pon cada uno en su esquina.');for(const[k,t]of[['W','ancho'],['H','alto'],['D','fondo']]){if(k==='H'&&!fx.H)continue;const[a,b]=LIM['S.'+k];if(!(fx[k]>=a&&fx[k]<=b))return m(`Escribe el ${t}, entre ${a} y ${b} mm.`)}fxFlat();const g=[fx.W,fxH(),...fx.p.flatMap(p=>[p.x|0,p.y|0])].join();if(g!==fx.g){fx.g=g;fx.more=1;fxFind()}fx.step=2;fxShow(true)},
  back(){fx.step=1;fxShow(true)},auto(){fxAuto();fxShow(true)},use(v){fxUse(+v)},
  ok(){for(const c of fx.C){c.s=9;for(const z of c.z){z.s=9;z.u=false}}},
  k(v){fxSave();Object.assign(fxCell(),{k:v,u:false,sd:''})},all(){fxSave();const k=fxCell().k;for(const c of fx.C)for(const z of c.z)Object.assign(z,{k,u:false,sd:''})},
  sh(){const[i,j]=fx.sel,q=fxCell(),L=fx.C[i].z;if(L.length>9||(q.y1-q.y0)*fxH()<150)return;fxSave();const m=(q.y0+q.y1)/2;L.splice(j+1,0,{...q,y0:m,s:9,u:false});q.y1=m;q.u=false},
  sv(){const i=fx.sel[0],c=fx.C[i];if(fx.C.length>7||(c.x1-c.x0)*fx.W<260)return;fxSave();const m=(c.x0+c.x1)/2,n=structuredClone(c);n.x0=m;n.s=9;c.x1=m;for(const o of[c,n])for(const z of o.z)if(z.k==='door2')z.k='door';fx.C.splice(i+1,0,n)},
  jh(){fxSave();const[i,j]=fx.sel,L=fx.C[i].z,a=j<L.length-1?j:j-1;L[a].y1=L[a+1].y1;L[a].k=L[j].k;L.splice(a+1,1);fx.sel=[i,a]},
  jv(){fxSave();const i=fx.sel[0],a=i<fx.C.length-1?i:i-1;fx.C[a].x1=fx.C[a+1].x1;fx.C[a].z=fx.C[i].z;fx.C.splice(a+1,1);fx.sel=[a,Math.min(fx.sel[1],fx.C[a].z.length-1)]},
  less(){fx.more=Math.min(8,fx.more*1.6);fxFind()},more(){fx.more=Math.max(.15,fx.more/1.6);fxFind()},
  undo(){const o=fx.old.pop();if(o){[fx.C,fx.b]=JSON.parse(o);fx.sel=[0,0]}},
  sup(v){fx.sup=v;if(v!=='n'&&!fx.b)fx.b=clamp(80/fxH(),[.02,.2]);fxFloor()},hs(v){fx.hs=v},
  make(){
    const s=fxMake();if(!s)return;
    if(fx.key&&fxHas()&&openP(fx.key)){s.id=J.items[0].id;s.name=J.items[0].name;J.items[0]=s;J.cur=0;J.frozen=null}else{keep();J={...newJ(s),name:s.name};put(J);wipe();fx.key=J.key}
    sel={c:0,z:0};mw=0;mk='';os=-1;inR=false;stp=-1;ds='e';note='';refresh();setTab('d');note='Diseño creado desde la foto. Revisa las medidas y agrega lo que va por dentro antes de cortar.';panel();commit();fxShow(false);$('stage').inert=$('side').inert=false;edit();
  }
};
// El último espacio de cada columna llega hasta el zócalo o el piso
function fxFloor(){const e=fx.sup==='n'?1:1-fx.b;for(const c of fx.C){while(c.z.length>1&&c.z[c.z.length-1].y0>e-.03)c.z.pop();c.z[c.z.length-1].y1=e}fx.sel=[Math.min(fx.sel[0],fx.C.length-1),0]}
$('fx').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b||b.disabled)return;const a=b.dataset.x,y=$('fxp').scrollTop;FXA[a](b.dataset.v);if(fxOn&&fx&&fx.step===2&&!['close','next','pick','back','auto'].includes(a)){fxPanel();fxDraw();$('fxp').scrollTop=y;$('fxp').querySelector(`[data-x="${a}"][data-v="${CSS.escape(b.dataset.v)}"]`)?.focus({preventScroll:true})}});
$('fx').addEventListener('input',e=>{const t=e.target;if(t.dataset.n){fx[t.dataset.n]=fxN(t.value);$('fxm').hidden=true;fxMsg(false)}else if(t.dataset.m){fx[t.dataset.m]=t.value;fxPrev()}});
// Mueve una esquina o una línea hasta x, y (en puntos de la imagen)
function fxPut(d,x,y){
  if(d.c!==undefined){fx.p[d.c]={x:clamp(x,[0,fx.w]),y:clamp(y,[0,fx.h])};return}
  const H=fxH(),mx=130/fx.W,my=70/H,u=x/fx.rw,v=y/fx.rh;
  if(d.lv){const a=fx.C[d.lv-1],b=fx.C[d.lv];b.s=9;a.x1=b.x0=clamp(u,[a.x0+mx,Math.max(a.x0+mx,b.x1-mx)])}
  else if(d.lh){const[i,j]=d.lh,L=fx.C[i].z;L[j].s=9;L[j-1].y1=L[j].y0=clamp(v,[L[j-1].y0+my,Math.max(L[j-1].y0+my,L[j].y1-my)])}
  else if(d.lb){const lo=Math.max(...fx.C.map(c=>c.z[c.z.length-1].y0))+my;fx.b=1-clamp(v,[Math.max(lo,1-300/H),1-22/H]);for(const c of fx.C)c.z[c.z.length-1].y1=1-fx.b}
}
const fxWhat=t=>{const g=t.closest?.('.fxh,.fxl');if(!g)return null;const s=g.dataset;return s.c!==undefined?{c:+s.c}:s.lv?{lv:+s.lv}:s.lh?{lh:s.lh.split('.').map(Number)}:{lb:1}},fxPos=d=>d.c!==undefined?[fx.p[d.c].x,fx.p[d.c].y]:d.lv?[fx.C[d.lv].x0*fx.rw,0]:d.lh?[0,fx.C[d.lh[0]].z[d.lh[1]].y0*fx.rh]:[0,(1-fx.b)*fx.rh];
const fxXY=e=>{const m=$('fxv').querySelector('svg').getScreenCTM().inverse();return[e.clientX*m.a+m.e,e.clientY*m.d+m.f]};
$('fxv').addEventListener('pointerdown',e=>{if(fxd||!fx?.cv)return;const d=fxWhat(e.target);if(!d){const z=e.target.closest?.('.fxz');if(z){fx.sel=z.dataset.z.split('.').map(Number);const y=$('fxp').scrollTop;fxPanel();$('fxp').scrollTop=y;fxDraw()}return}e.preventDefault();const[x,y]=fxXY(e),[a,b]=fxPos(d);if(d.c===undefined)fxSave();fxd={...d,id:e.pointerId,dx:a-x,dy:b-y};$('fxv').setPointerCapture(e.pointerId);fxDraw()});
$('fxv').addEventListener('pointermove',e=>{if(!fxd||e.pointerId!==fxd.id)return;const[x,y]=fxXY(e);fxPut(fxd,x+fxd.dx,y+fxd.dy);fxDraw()});
for(const n of['pointerup','pointercancel'])$('fxv').addEventListener(n,e=>{if(!fxd||e.pointerId!==fxd.id)return;fxd=null;fxDraw();if(fx.step===2){const y=$('fxp').scrollTop;fxPanel();$('fxp').scrollTop=y}else fxMsg()});
$('fxv').addEventListener('keydown',e=>{
  const z=e.target.closest?.('.fxz');if(z&&(e.key==='Enter'||e.key===' ')){e.preventDefault();fx.sel=z.dataset.z.split('.').map(Number);fxPanel();fxDraw();$('fxv').querySelector(`[data-z="${z.dataset.z}"]`)?.focus();return}
  const d=fxWhat(e.target),m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!m)return;e.preventDefault();const[x,y]=fxPos(d),q=(e.shiftKey?12:2)*(d.c!==undefined?fx.w:fx.rw)/800,i=[...$('fxv').querySelectorAll('.fxh,.fxl')].indexOf(e.target);if(d.c===undefined)fxSave();fxPut(d,x+m[0]*q,y+m[1]*q);fxDraw();$('fxv').querySelectorAll('.fxh,.fxl')[i]?.focus();if(d.c!==undefined)fxMsg();else fxPrev()});
document.addEventListener('keydown',e=>{if(fxOn&&e.key==='Escape')fxClose()});
new ResizeObserver(()=>{if(fxOn&&!fxd)fxDraw()}).observe($('fxv'));
$('fxi').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),im=new Image();
  try{await new Promise((a,b)=>{im.onload=a;im.onerror=b;im.src=u});const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    fxNew(c)}
  catch{fx={err:'No se pudo abrir esa imagen. Prueba con otra, en JPG o PNG.'}}
  URL.revokeObjectURL(u);fxShow(true);
};
function home(){
  if(wz){$('home').innerHTML=wiz();return}
  const A=allP(),fin=A.filter(isDone).length,off=G.off.reduce((a,o)=>a+o.q,0),copy=+(()=>{try{return localStorage.getItem(CKEY)}catch{}})()||0,prep=[['Nombre y moneda',!!(G.biz.name&&G.biz.cur),'g|biz'],['Logo de tu carpintería',!!G.biz.logo,'g|logo'],['Tus melaminas',G.mats.some(m=>m.price>0||m.tex),'g|mats'],['Precio de tu hora y ganancia',G.biz.rate>0,'g|gan'],['Precios de tableros y herrajes',!!(G.pr.c||G.pr.s||G.pr.j),'g|prec']],old=A.length>2&&Date.now()-copy>30*864e5,k=J.key;
  $('home').innerHTML=`<header><div class="in"><h1>Taller de melamina</h1><div class="hero"><button class="pic" data-h="open" data-v="${k}" aria-label="Abrir ${esc(J.name)}">${thumb(J.items,J.mon)}</button><div><p>${J.demo?'Proyecto de ejemplo':isDone(J)?'Último proyecto':'Sigue donde lo dejaste'}</p><h2>${esc(J.name)}</h2><p>${[J.client&&esc(J.client.split('\n')[0]),count(J),status(J)[1].toLowerCase(),!J.demo&&when(J.upd)].filter(Boolean).join(', ')}</p>
    ${hb('open',J.demo?'Explorar el ejemplo':'Seguir diseñando',k,'class="go"')}<div class="acts">${hb('view','Mostrar al cliente',k)}${hb('go','Cortes y etiquetas',k+'|c')}${hb('go','Presupuesto',k+'|p')}${hb('go','Armar e instalar',k+'|a')}</div></div></div></div></header>
  <main class="in">${newV?`<p class="tip">Hay una actualización lista${news[0]?`: versión ${esc(news[0].v)}`:''}. ${hb('shop','Ver cambios','ver')}</p>`:''}${full?'<p class="tip">No queda espacio en este dispositivo: los últimos cambios no se están guardando. Descarga una copia y borra algún proyecto o textura.</p>':''}
  ${!A.length?`<section><h2>Cómo funciona</h2><ol class="how"><li><b>1</b><span>Mide el lugar, o elige un mueble parecido al que quieres.</span></li><li><b>2</b><span>Cambia sus medidas y toca cada espacio para poner puertas, cajones o repisas.</span></li><li><b>3</b><span>Recibe el precio, los cortes y la guía para armarlo.</span></li></ol></section>`:''}
  <section><h2>Crear un proyecto</h2><p>Empieza por el lugar: la app ajusta los muebles a tus paredes.</p><div class="shp">${Object.entries(RF).map(([k,[t]])=>hb('room',shI(k)+(k==='I'?'Una pared':t),k)).join('')}</div><p>O diseña un mueble suelto:</p><div class="tpl">${['Desde cero',...Object.keys(PRESETS)].map(n=>`<button data-h="new" data-v="${n}"><span class="th">${thumb([blank(n)])}</span>${n}</button>`).join('')}</div></section>
  <section class="fxs"><h2>Copiar un mueble desde una foto</h2><p>Sube la foto de un mueble que te guste y la app te ayuda a convertirla en un diseño, con sus cortes y precio.</p><div class="row">${hb('foto','Empezar con una foto','n','class="big"')}${fx?.cv?hb('foto','Seguir con la última foto','s'):''}</div></section>
  <section><div class="hd"><h2>Mis proyectos</h2>${hb('file','Abrir archivo')}</div>
  ${A.length?`<div class="flt">${[['all',`Todos (${A.length})`],['cur',`En curso (${A.length-fin})`],['fin',`Terminados (${fin})`]].map(([v,t])=>hb('flt',t,v,`aria-pressed="${hf===v}"`)).join('')}${A.length>5?`<input type="text" id="hq" placeholder="Buscar por nombre o cliente" aria-label="Buscar proyectos" autocomplete="off" value="${esc(hq)}">`:''}</div>`:''}<div id="hlist">${listP()}</div></section>
  <section><div class="hd"><h2>Empleados</h2>${G.emp.length?hb('team','Ver todos'):''}</div>${G.emp.length?`<div class="shop">${G.emp.slice(0,12).map(e=>`<button data-h="team" data-v="${e.id}"${emClash(e.id)?' class="due"':''}><b>${esc(e.name)}</b><span>${esc(emState(e))}</span></button>`).join('')}</div>`:`<p class="mut">Asigna proyectos a tu gente y envíales un enlace para que vean cómo armar e instalar, paso a paso.</p>${hb('team','+ Añadir empleados')}`}</section>
  ${prep.every(p=>p[1])||hidePrep()?'':`<section><div class="hd"><h2>Prepara tu taller</h2>${hb('noprep','Ocultar')}</div><p class="mut">Una sola vez. Después, el precio de cada proyecto sale solo.</p><ul class="how">${prep.map(([t,ok,go],i)=>`<li${ok?' class="ok"':''}><b>${ok?'✓':i+1}</b>${hb('setup',t,go)}</li>`).join('')}</ul></section>`}
  <section><h2>Ajustes del taller</h2><div class="shop">${SHOP.filter(x=>SUM[x[0]]&&!(pinLk()&&['prec','gan','copia'].includes(x[0]))&&(x[0]!=='copia'||canSave())).map(([i,t])=>{const sub=i==='copia'?copy?`Última: ${when(copy)}`:'Todavía ninguna':SUM[i]();return`<button data-h="shop" data-v="${i}"${i==='copia'&&old||i==='ver'&&newV?' class="due"':''}><b>${t}</b><span>${esc(sub)}</span></button>`}).join('')}</div>
  ${old?'<p class="mut">Tus proyectos están solo en este dispositivo. Descarga una copia para no perderlos.</p>':''}</section></main>`;
}
const PKEY='taller-melamina-preparar',hidePrep=()=>{try{return!!localStorage.getItem(PKEY)}catch{return false}};
const blank=n=>n==='Desde cero'?withD(structuredClone({...BASE,name:'Mueble',W:G.def.W,H:G.def.H,D:G.def.D,cols:[{w:0,zones:[Z('open')]}]})):newS(n);
function showHome(on){
  if(on&&tab==='g'){tab='d';panel()}
  if(on){wz=null;stopPlay();if(document.body.classList.contains('show'))present(false);keep();store();hopen=hdel='';home()}
  $('home').hidden=!on;$('stage').inert=$('side').inert=on;document.body.classList.toggle('athome',on);if(on)$('home').scrollTop=0;else{draw();if(is3)size3()}
}
const route=()=>wk?0:showHome(location.hash!==HASH),edit=()=>{try{location.hash=HASH}catch{}if(!$('home').hidden)showHome(false)};
function openP(k){ // cambia de proyecto; el anterior queda guardado
  if(k!==J.key){const j=Object.values(saved).find(j=>j.key===k);if(!j)return false;keep();J=cleanJ(j,true);sel={c:0,z:0};mw=0;mk='';os=-1;inR=false;stp=-1;ds='m';wipe();note='';refresh();commit()}return true;
}
const wzFlip=()=>{const[a,b]=wz.w;for(const o of wz.o||[])if(o.p<2){o.x=Math.max(0,(o.p?b:a)-o.x-o.w);o.p=1-o.p}wz.w=[b,a,wz.w[2]];if(wz.l<2)wz.l=1-wz.l;if(wz.s)delete wz.s;else wz.s='l'};
const wzL=()=>Math.min(wz.l??(wz.f==='U'||wz.f==='L'&&wz.s==='l'?1:0),wzN()-1),wzR=()=>{$('wzf').innerHTML=wzF();$('wzp').innerHTML=withJ(()=>planSVG(false))};
const H={
  wzs(v){if((wz.s||'r')!==v)wzFlip();const y=$('home').scrollTop;home();$('home').scrollTop=y},
  room(f){if(wz&&wz.s==='l'&&f!=='L'){if(f==='I')wzFlip();else delete wz.s}if(!wz)wz={f,w:[3000,2400,2400],h:2400,fr:0,q:{}};else wz.f=f;if(!wz.q[f]){wz.q[f]=1;const k=wz.w;if(f==='U'&&!wz.ed)wz.w=[2400,3000,2400];else if(f!=='U'&&!wz.ed)wz.w=[3000,2400,2400]}const y=$('home').scrollTop,was=!!$('home').querySelector('.wz');home();$('home').scrollTop=was?y:0},
  wzadd(t){const o=wz.o??=[];if(o.length>24)return;const L=o.filter(v=>v.p===wzL()),n=withJ(()=>newO(t,wzL(),L));o.push({...n,p:wzL()});wzR()},wzdel(i){wz.o.splice(+i,1);wzR()},wzp(v){const[i,p]=v.split('|').map(Number),o=wz.o[i];o.p=wz.l=p;Object.assign(o,{x:withJ(()=>newO(o.t,p,wz.o.filter(z=>z!==o&&z.p===p))).x});wzR()},
  wzno(){wz=null;home();$('home').scrollTop=0},
  mkr(v){
    if(!wzOk()){$('wzm').textContent=wzT();$('wzm').className='e2';$('wzm').scrollIntoView({block:'center'});return}
    keep();const W=wz.w.slice(0,wzN()).map((w,i)=>({name:'Pared '+'ABC'[i],w,o:wzO(i)})),s=looks(blank(v==='co'?'Bajo de cocina':v==='cl'?'Ropero':v)),r={...newRoom(wz.f),h:wz.h,fr:wz.fr},bk=wz.f==='L'&&wz.s==='l'?1:0;if(bk){r.s='l';r.c[0].o='b'}
    J={...newJ(s),name:v==='co'?'Cocina':v==='cl'?'Clóset':s.name,mon:{fix:true,walls:W,room:r,pl:[]}};mw=bk;mk='';sel={c:0,z:0};
    if(v==='co'||v==='cl'){fillRoom(v);if(!J.items.length)J.items=[s]}else{const[a,b]=hangs(s)?HU:FL,g=big(gaps(bk,a,b)),f=Math.floor(g[1]-g[0]);if(f>=200&&f<s.W)s.W=f}
    wz=null;put(J);stp=sst=-1;vm='c';wipe();note=v==='co'||v==='cl'?'Esta es una propuesta. Toca un mueble en la planta o en la lista de arriba para cambiarlo.':'';refresh();inR=false;ds='l';const n=note;setTab('d');note=n;panel();commit();edit();if(!is3)go3();else{syncView();build3()}},
  open(k){if(openP(k)){setTab('d');edit()}},
  go(v){const[k,t]=v.split('|');if(!openP(k))return;if(t==='a'){ms='a';stp=-1;setTab('m');if(!is3)go3();syncView();if(is3)build3();panel()}else setTab(t);edit()},
  view(k){if(!openP(k))return;ms='u';setTab(J.mon.pl.length>1?'m':'d');edit();showHome(false);vm='c';if(!is3)go3();syncView();if(is3){build3();center3();fromHome=true;present(true)}},
  foto(v){if(v==='n')fx=null;fxShow(true)},
  new(n){keep();const s=blank(n);for(const k of['cb','cf'])if(!G.mats.some(m=>m.id===s[k]))s[k]=G.mats[0].id;J={...newJ(s),name:s.name};put(J);sel={c:0,z:0};mw=0;mk='';os=-1;inR=false;stp=-1;ds='m';wipe();note='';refresh();setTab('d');commit();edit()},
  noprep(){try{localStorage.setItem(PKEY,1)}catch{}home()},setup(v){const[t,s]=v.split('|');if(t==='g')return goShop(s,'h');edit();jumpTo({t,s})},ren(k){if(openP(k)){edit();jumpTo({t:'p',s:'cli'})}},
  more(k){hopen=hopen===k?'':k;hdel='';reList()},askdel(k){hdel=k;reList()},nodel(){hdel='';reList()},
  del(k){for(const n in saved)if(saved[n].key===k)delete saved[n];if(J.key===k){const L=allP().filter(j=>j.key!==k);J=L[0]?cleanJ(L[0],true):sample();sel={c:0,z:0};wipe();refresh();panel();commit()}hopen=hdel='';store();home()},
  dup(k){const j=cleanJ(allP().find(j=>j.key===k),false);j.key=uid();j.name=numNm(j.name,allP().map(x=>x.name),60);j.upd=Date.now();j.done=undefined;j.asg=[];for(const s of j.items)if(s.seq)s.seq.ok=[];if(j.mon)for(const p of j.mon.pl)p.ok=p.arm=false;put(j);hopen='';store();home()},
  done(k){const j=allP().find(j=>j.key===k);j.done=!isDone(j);j.upd=Date.now();if(j===J)keep();store();home()},
  exp(k){if(pinLk())return pinAsk();const j=allP().find(j=>j.key===k);if(j)expJ(j)},file(){$('file').click()},flt(v){hf=v;hopen='';home()},
  shop(i){goShop(i,'h')},team(i){goTeam(i,'h');if(!G.emp.length)B.emA()}
};
const hnote=()=>{if($('home').hidden)return;const p=document.createElement('p');p.className='tip';p.setAttribute('role','alert');p.textContent=note;$('home').querySelector('main').prepend(p);$('home').scrollTop=0},reList=()=>{$('hlist').innerHTML=listP()},sample=()=>({...newJ(preset('Ropero')),name:'Dormitorio',demo:true});
$('panel').addEventListener('input',e=>{if(e.target.id==='fq'){fq=e.target.value;$('flist').innerHTML=findL()}});
$('panel').addEventListener('change',e=>{if(e.target.id==='rty'){rty[rrow]=e.target.value;$('rfree').innerHTML=freeH()}});
$('panel').addEventListener('change',e=>{if(e.target.id!=='sqF'||!e.target.value)return;S.seq.o=orderOf(S,R,e.target.value);pk=null;act(true)});$('seqb').onclick=()=>B.goSeq();
// ---------- Reproducir la secuencia ----------
// play: paso en curso con t = segundos desde que empezó; recP: en modo libre se muestra el orden recomendado
const FLY=.8;
const stag=n=>n>1?Math.min(.5,5/n):0,playUn=st=>{if(!play.un){const o=orderOf(S,R,recP?'rec':seqOf(S),S.seq?.o);play.un=st.box?[...st.box.nw,...(st.box.rl?['rL','rR']:[])]:stp?st.un.slice().sort((a,b)=>o.indexOf(a)-o.indexOf(b)):[]}return play.un};
// 1 = lejos, 0 = en su sitio, null = todavía no sale
const flyOf=un=>{const i=play.un?.indexOf(un)??-1;if(i<0)return 0;const t=(play.t-i*stag(play.un.length))/FLY;return t<=0?null:t>=1?0:(1-t)**3};
function syncPlay(){
  const on=is3&&inst()&&(!isSet()||J.mon.pl.length>1),stp=stepNow();$('play').hidden=!on;if(!on)$('chap').hidden=true;if($('view').classList.contains('playing')!==on){$('view').classList.toggle('playing',on);if(is3)size3()}if(!on)return;const A=PS(),go=!!play?.on;
  $('pgo').firstElementChild.innerHTML=go?'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>':'<path d="M7 4l13 8-13 8z"/>';$('pgo').lastElementChild.textContent=go?'Pausa':stp>=A.length-1?'Repetir':stp>=0?'Seguir':'Reproducir';
  const G=!isSet()&&isArm()&&stages(A),q=G?G.reduce((m,g,i)=>stp>=g[1]?i:m,-1):-1;$('chap').hidden=!G;if(G)$('chap').innerHTML=G.map(([t,i],n)=>`<button data-i="${i}" aria-pressed="${n===q}">${t}</button>`).join('');
  $('pbar').hidden=$('pspd').hidden=stp<0;$('pbar').max=A.length-1;$('pbar').value=Math.max(0,stp);$('pbar').setAttribute('aria-valuetext',stp<0?(isSet()?'Conjunto completo':'Mueble completo'):`Paso ${stp+1} de ${A.length}`);$('pspd').textContent=fmt(spd,spd%1?1:0)+'×';
}
function stopPlay(){cancelAnimationFrame(praf);praf=0;play=null;setV=null}
function playStep(i){
  if(isSet()){sst=i;const st=setSteps()[i],free=play?.free;if(mw!==st.w){mw=st.w;setV=null;aimC()}if(st.un[0])mk=st.un[0];play={on:true,t:0,un:st.un,free,to:st.j?[.35,.28]:aim()};syncView();$('msg3').textContent=`${i+1}. ${st.t}`;$('msg3').hidden=false;panel();$('panel').scrollTop=0;return}
  stp=i;shown=null;const st=stepsOf(J.cur)[i],free=play?.free;play={on:true,t:0,un:null,free,to:[st.back?Math.PI-.6:.6,st.box?.5:st.up?.7:.28]};playUn(st);syncView();
  $('msg3').textContent=`${i+1}. ${st.t}`;$('msg3').hidden=false;panel();$('panel').scrollTop=0;
}
function playTick(){
  if(praf)return;let last=performance.now();const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f=now=>{
    praf=0;if(!play?.on)return;const set=isSet(),at=stepNow();if(!(isArm()||set)||!is3||at<0||!$('home').hidden){stopPlay();return}
    const dt=Math.min(.1,Math.max(0,now-last)/1000)*spd;last=now;const n=play.un.length,end=n?(n-1)*stag(n)+FLY:0,was=play.t;play.t=calm&&!was?end:was+dt;
    // Si la persona gira el mueble, la cámara se queda como la puso
    let move=false;if(!play.free&&play.to){const k=1-Math.exp(-dt*5),a=play.to[0]-cam.a,p=play.to[1]-cam.p;move=Math.abs(a)+Math.abs(p)>.002;if(move){cam.a+=a*k;cam.p+=p*k}}
    if(set){const g=setGoal(),k=calm?1:1-Math.exp(-dt*5);setV=setV?setV.map((v,i)=>v+(g[i]-v)*k):g;move=move||g.some((v,i)=>Math.abs(v-setV[i])>1)}
    if(was===0||was<end)build3();else if(move)render3();
    if(play.t>=end+(stepsOf(J.cur)[at]?.box&&!set?2.2:n?1.5:2.2)){const m=PS().length;if(at>=m-1){play.on=false;build3();panel();syncPlay();return}playStep(at+1)}
    praf=requestAnimationFrame(f)};
  praf=requestAnimationFrame(f);
}
function togglePlay(){
  if(play?.on){play.on=false;syncPlay();return}
  if(isSet()){const A=setSteps();if(sst<0||sst>=A.length-1){const g=setGoal();stopPlay();setV=g;cam.r=1;cam.t=[0,0,0];playStep(0)}else if(play){play.on=true;syncPlay()}else playStep(sst);playTick();return}
  const last=()=>stp>=stepsOf(J.cur).length-1;sed=false;pk=null;noF=false;
  if(!isArm()){const c=J.cur;if(tab!=='m')setTab('m');if(ms!=='a')setMs('a');J.cur=c;if(!is3)go3()}if(!is3)return;
  if(stp<0||last()){stopPlay();recP=isFree();cam.r=1;cam.t=[0,0,0];playStep(0)}else if(play){play.on=true;syncPlay()}else playStep(stp);
  playTick();
}
$('pgo').onclick=togglePlay;$('chap').onclick=e=>{const b=e.target.closest('button');if(!b)return;const go=!!play?.on;if(stp<0&&isFree())recP=true;setStep(+b.dataset.i);if(go)togglePlay();$('chap').querySelector(`[data-i="${b.dataset.i}"]`)?.focus({preventScroll:true})};$('pspd').onclick=()=>{spd=spd===1?2:spd===2?.5:1;syncPlay()};$('pbar').addEventListener('input',e=>{const v=+e.target.value;setStep(v)});
gl.addEventListener('pointermove',e=>{if(play&&e.buttons)play.free=true});gl.addEventListener('wheel',()=>{if(play)play.free=true},{passive:true});
// ---------- Visor de PDF ----------
// Dibuja las páginas con los mismos datos del archivo, así se ve igual sin internet y sin depender del navegador
const pv=$('pv'),pvb=$('pvb');let pvs='',mtm=0,pdoc=null,pz=1,pbase=0,plive=new Set(),ptm=0,pio=null;
const canShare=()=>{try{return!dl&&matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch{return false}};
function showPdf(name,make){
  clearTimeout(mtm);pdoc=null;pz=1;{const m=name.match(/^(.*) (guia de armado|guia de montaje|rotulos|etiquetas|plano de corte|presupuesto)\.pdf$/),k=m?m[2].replace('guia','guía').replace('rotulos','rótulos'):name;$('pvt').textContent=k[0].toUpperCase()+k.slice(1);pvs=m?m[1]:''}$('pvn').textContent=pvs;$('pvm').textContent='Preparando el documento…';pvb.replaceChildren();$('pvs').hidden=true;pvz();
  if(!pv.open)pv.showModal();
  setTimeout(async()=>{ // deja que se vea el aviso antes de crear un documento largo
    let m=null;try{m=await wmark()}catch{}if(!pv.open)return;Pdf.mark=m&&{...m,a:WMA[G.biz.wm]};let b;try{b=make()}catch{$('pvm').textContent='Este dispositivo no pudo crear el documento.';return}
    pdoc={name,b,d:b.doc};$('pvm').textContent='';$('pvs').hidden=!canSave();$('pvs').textContent=canShare()?'Compartir':'Descargar';layPdf();
  },60);
}
const pvz=()=>{$('pvo').disabled=!pdoc||pz<=1;$('pvi').disabled=!pdoc||pz>=5;$('pvf').disabled=!pdoc;$('pvf').textContent=Math.round(pz*100)+' %'};
function layPdf(){
  const{d}=pdoc;pio?.disconnect();plive=new Set();pbase=Math.min(pvb.clientWidth-24,d.w*4.6);
  pvb.replaceChildren(...d.ops.map((_,i)=>{const p=document.createElement('div');p.className='pg';p.dataset.i=i;p.setAttribute('role','img');p.setAttribute('aria-label',`Página ${i+1} de ${d.ops.length}`);return p}));sizePdf();
  pio=new IntersectionObserver(L=>{for(const e of L){const p=e.target;if(e.isIntersecting){plive.add(p);inkPdf(p)}else{plive.delete(p);p.replaceChildren();delete p.dataset.k}}},{root:pvb,rootMargin:'300px'});for(const p of pvb.children)pio.observe(p);
  pvb.scrollTo(0,0);pvn();pvz();
}
const sizePdf=()=>{const w=pbase*pz;for(const p of pvb.children){p.style.width=w+'px';p.style.height=w*pdoc.d.h/pdoc.d.w+'px'}};
async function inkPdf(p){
  const{d}=pdoc,w=pbase*pz,k=Math.min(w*(devicePixelRatio||1),Math.sqrt(9e6*d.w/d.h))/d.w;if(Math.abs((+p.dataset.k||0)-k)<.01)return;p.dataset.k=k; // tope de píxeles por la memoria de las tabletas
  const c=document.createElement('canvas');c.width=Math.round(d.w*k);c.height=Math.round(d.h*k);await d.draw(c,+p.dataset.i,k);if(pdoc?.d===d&&plive.has(p)&&+p.dataset.k===k)p.replaceChildren(c);
}
function pvn(){if(!pdoc)return;const y=pvb.scrollTop+pvb.clientHeight/2,L=[...pvb.children];let i=L.findIndex(p=>p.offsetTop+p.offsetHeight+6>=y);if(i<0)i=L.length-1;if(pvb.scrollTop<4)i=0;$('pvn').textContent=(L.length>1?`Página ${i+1} de ${L.length}`:'1 página')+(pvs?`, ${pvs}`:'')}
// Acerca dejando fijo el punto (x, y) de la pantalla
function zoomPdf(z,x,y){
  if(!pdoc)return;z=clamp(z,[1,5]);const r=pvb.getBoundingClientRect(),X=(x??r.left+r.width/2),Y=(y??r.top+r.height/2),p=[...pvb.children].find(e=>e.getBoundingClientRect().bottom+6>=Y)||pvb.lastElementChild,q=p.getBoundingClientRect(),fx=(X-q.left)/q.width,fy=(Y-q.top)/q.height;
  pz=z;sizePdf();const n=p.getBoundingClientRect();pvb.scrollLeft+=n.left+fx*n.width-X;pvb.scrollTop+=n.top+fy*n.height-Y;pvz();pvn();clearTimeout(ptm);ptm=setTimeout(()=>{if(pdoc)for(const p of plive)inkPdf(p)},140);
}
pvb.addEventListener('scroll',pvn,{passive:true});pvb.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoomPdf(pz*Math.exp(-e.deltaY/200),e.clientX,e.clientY)}},{passive:false});
let pin=null,ltap=null;const pdist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
pvb.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();pin={d:pdist(e.touches),z:pz};ltap=null}},{passive:false});
pvb.addEventListener('touchmove',e=>{if(pin&&e.touches.length===2){e.preventDefault();const t=e.touches;zoomPdf(pin.z*pdist(t)/pin.d,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)}},{passive:false});
pvb.addEventListener('touchend',e=>{if(e.touches.length<2)pin=null},{passive:true});
pvb.addEventListener('dblclick',e=>zoomPdf(pz>1.2?1:2.5,e.clientX,e.clientY));
$('pvi').onclick=()=>zoomPdf(pz*1.4);$('pvo').onclick=()=>zoomPdf(pz/1.4);$('pvf').onclick=()=>zoomPdf(1);$('pvx').onclick=()=>pv.close();
$('pvs').onclick=async()=>{if(!pdoc)return;await give(pdoc.name,pdoc.b);if(pv.open){$('pvm').textContent=note;clearTimeout(mtm);mtm=setTimeout(()=>{$('pvm').textContent=''},3500)}};
pv.addEventListener('close',()=>{pio?.disconnect();pdoc=null;plive.clear();clearTimeout(ptm);pvb.replaceChildren();note='';if(!isSet())panel()});
addEventListener('resize',headY);addEventListener('resize',()=>{if(!pdoc||!pv.open)return;const b=Math.min(pvb.clientWidth-24,pdoc.d.w*4.6);if(Math.abs(b-pbase)<1)return;const f=pvb.scrollTop/Math.max(1,pvb.scrollHeight);pbase=b;sizePdf();pvb.scrollTop=f*pvb.scrollHeight;for(const p of plive)inkPdf(p)});
$('home').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b)H[b.dataset.h](b.dataset.v)});
$('home').addEventListener('input',e=>{if(e.target.dataset.wzo&&wz){const[i,k]=e.target.dataset.wzo.split('|');wz.o[i][k]=Math.max(0,Math.round(parseFloat(e.target.value.replace(',','.')))||0);$('wzp').innerHTML=withJ(()=>planSVG(false));return}const z=e.target.dataset.wz;if(z!==undefined&&wz){const v=Math.round(parseFloat(e.target.value.replace(',','.')))||0;wz.ed=true;if(z==='h'||z==='fr')wz[z]=v;else wz.w[z]=v;$('wzp').innerHTML=withJ(()=>planSVG(false));$('wzm').textContent=wzT();$('wzm').className=wzOk()?'mut':'e2';return}if(e.target.id==='hq'){hq=e.target.value;reList()}});
$('homeb').onclick=()=>{location.hash='inicio';showHome(true)};addEventListener('hashchange',()=>{if(/^#[ta]=/.test(location.hash)){location.reload();return}if(wk)return;if($('home').hidden!==(location.hash===HASH))route()});
$('panel').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;if(B[a])return B[a](v);const[c,q]=cur();if(isSet()&&!/^(bring|addW|addU|en[A-Z])$/.test(a))J.mon.fix=true;SC=null;note='';A[a](c,q,v);act(true)});
function setP(el,final){
  const p=el.dataset.p,[o,k]=ref(p);if(/^U\./.test(p))J.mon.fix=true;
  if(el.type==='checkbox'){o[k]=el.checked;return}
  if(k==='size'){[o.SL,o.SA]=el.value.split('x').map(Number);const b=p.slice(0,-5);for(const x of['SL','SA'])$(id(b+'.'+x)).value=o[x];return}
  if(k==='canto'||k==='cup'){o[k]=+el.value;return}if(el.tagName==='SELECT'){o[k]=el.value;return}
  if('t'in el.dataset){o[k]=el.value.slice(0,el.tagName==='TEXTAREA'?800:120);if(final&&k==='name'&&!o[k].trim())el.value=o[k]=p[0]==='J'?'Proyecto':p[0]==='H'?'Bisagra':p[0]==='E'?'Empleado':p[0]==='W'?`Pared ${mw+1}`:'Melamina';if(final&&k==='lens'&&!lensOf(G.hw).length)el.value=o[k]=newG().hw.lens;return}
  if(p==='D.z'&&!el.value.trim()){o.z=null;return}
  const v=parseFloat(String(el.value).replace(',','.'));if(k==='rt'||k==='mg'){const L=lim(p);if(!el.value.trim())o[k]=null;else if(v>=L[0]&&v<=L[1])o[k]=r2(v);if(final)el.value=o[k]??'';return}
  if(p.startsWith('q.sp.')){
    const q=cur()[1],i=+k;if(v>=0){const g=own(q);q.sp[i]=Math.round(v);if(final){q.sp[i]=clamp(q.sp[i],[0,Math.floor(g.h1-S.t)]);q.sp.sort((a,b)=>a-b)}}
    if(final)el.value=Math.round((q.sp.length===q.s?q.sp:zone().pos)[i]);return}
  if(k==='rw'){o[k]=v>0?r2(Math.min(40,v)):0;if(final&&v>0)el.value=o[k];return}
  if(k==='oh'){if(v>0){o.oh=Math.round(v);if(final)el.value=o.oh=clamp(o.oh,LIM['S.hg'])}else delete o.oh;return}
  if(/^(q\.|c\.)/.test(p)){o[k]=v>0?Math.min(k==='hn'?8:4000,Math.round(v)):0;return}
  const L=lim(p),n=INT.test(p)&&!/price/.test(p)?Math.round(v):r2(v);
  const was=o[k];if(n>=L[0]&&n<=L[1])o[k]=n;else if(final&&isFinite(n))o[k]=clamp(n,L);else if(!isFinite(n)&&L[0]===0)o[k]=0;
  if(k==='tot'||k==='ph'){fixH(o);if(final&&o.tot)o.tot=o.H+o.ph}
  if(k==='tw'&&was)o.th=o.th*o[k]/was;
  if(final&&el.value!=='')el.value=o[k];if(final&&el.value===''&&L[0]>0)el.value=o[k];
}
// Al entrar en un campo, el cursor va al final. Un segundo toque lo deja donde se toque.
let fresh=null;
const toEnd=e=>{if(document.activeElement===e&&e.selectionStart===e.selectionEnd)e.setSelectionRange(e.value.length,e.value.length)};
const isTxt=e=>e.matches?.('input[type=text],input:not([type]),textarea');
document.addEventListener('focusin',e=>{const t=e.target;if(!isTxt(t))return;fresh=t;setTimeout(()=>toEnd(t));setTimeout(()=>{if(fresh===t)fresh=null},700)});
document.addEventListener('click',e=>{const t=e.target;if(t!==fresh)return;fresh=null;toEnd(t);setTimeout(()=>toEnd(t))});
// Al escribir una medida, lo demás de la fila se acomoda
function setPR(t,final){if(!ref(t.dataset.p)[0])return;const p=t.dataset.p,W=p==='S.W',V=/^V\./.test(p),o=W&&room()?R.ext.x1-R.ext.x0:0,w0=V&&room()?J.mon.walls.map((_,i)=>wid(i)):null;setP(t,final);refresh();
  if(o&&R.ext.x1-R.ext.x0!==o){shiftW(S.id,o);refresh()}if(w0){J.mon.walls.forEach((_,i)=>{const d=wid(i)-w0[i];if(!d)return;for(const u of onWall(i))if(u.s.bs==='r')u.p.x=Math.max(0,u.p.x+d);for(const o of feats(i))if(o.r)o.x=Math.max(0,o.x+d)});refresh()}}
$('panel').addEventListener('input',e=>{const t=e.target;if(!t.dataset.p)return;setPR(t);if($('swbig')&&t.type==='color')$('swbig').style.backgroundColor=t.value});
$('panel').addEventListener('change',e=>{const t=e.target;if(t.dataset.nj){const k=t.dataset.nj;J.mon.nj=(J.mon.nj||[]).filter(x=>x!==k);if(!t.checked)J.mon.nj.push(k);SC=null;panel();commit();return}if(t.dataset.ok){markP(t.dataset.ok,'ok',t.checked);return}if(t.dataset.arm){markP(t.dataset.arm,'arm',t.checked);return}
  if(t.dataset.ag){const[k,e,f]=t.dataset.ag.split('|');modP(k,j=>{const a=j.asg.find(a=>a.e===e);a[f]=isDay(t.value);if(a.d&&a.f&&a.f<a.d)a[f==='d'?'f':'d']=a[f]});panel();return}
  if('agn'in t.dataset||'agp'in t.dataset){if(!t.value)return;const k=t.dataset.agn||t.value,e=t.dataset.agn?t.value:t.dataset.agp;modP(k,j=>{(j.asg??=[]).push({e,r:EM(e).r,d:'',f:'',s:0,h:'',t:0})});panel();return}if(t.dataset.aj){const n=+t.dataset.aj;t.checked?aj.no.delete(n):aj.no.add(n);panel();return}if(t.dataset.mn){const k=t.dataset.mn,no=(o,p)=>{o[p]=o[p].filter(x=>x!==k)};no(J.mn,'off');no(J.mn,'on');if(mnS==='G'){no(G.man,'off');if(!t.checked)G.man.off.push(k)}else if(t.checked!==mnOn(k))J.mn[t.checked?'on':'off'].push(k);mnSave();return}if(t.dataset.me){const[k,q]=t.dataset.me.split('|');if(mnPut(k,q,t.value))setTimeout(()=>{if(t.isConnected)panel()},250);else if(q==='t'){const v=mnT(k)?.t||'',e=$('panel').querySelector(`[data-mt="${k}"]`);t.value=v;if(e)e.textContent=v}return}if('ajau'in t.dataset){aj.au=t.checked;panel();return}if(!t.dataset.p)return;setPR(t,true);const au=/^(V\.\d+\.w|W\.w|Q\.(fr|hg))$/.test(t.dataset.p)&&ajAuto();commit();if(au)panel();else if(/^[SD]\.bg$/.test(t.dataset.p)){const i=t.id;panel();$(i)?.focus({preventScroll:true})}if(/^S\.(l[lrtb]|c[lf])$/.test(t.dataset.p))panel()});
document.querySelector('nav').addEventListener('click',e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t)setTab(t);if(t==='h'&&matchMedia('(pointer:fine)').matches)$('fq').focus()});
$('name').maxLength=50;let wasName='';$('name').addEventListener('focus',()=>{wasName=S.name});$('name').addEventListener('input',e=>{(nameJ()?J:S).name=e.target.value});$('name').addEventListener('change',()=>{if(nameJ()){J.name=J.name.trim()||'Proyecto';$('name').value=J.name;commit();return}S.name=S.name.trim()||'Mueble';if(J.items.length===1&&J.name.replace(/ \d+$/,'')===wasName)J.name=S.name;$('name').value=S.name;commit();for(const b of document.querySelectorAll(`.chips [data-a=item][data-v="${J.cur}"]`))b.textContent=S.name+(b.dataset.n>1?` × ${b.dataset.n}`:'')});
const jump=d=>{if(!hist[hi+d])return;hi+=d;J=JSON.parse(hist[hi]);refresh();panel();store()};
$('undo').onclick=()=>jump(-1);$('redo').onclick=()=>jump(1);
$('open').onclick=()=>{if(isSet()){openR();return}opened=!opened;$('open').setAttribute('aria-pressed',opened);draw();if(tab==='d')panel();openAll()};
$('v3').onclick=()=>{go3();if(inR)panel()};$('cli').onclick=()=>setVm('c');$('ins').onclick=()=>setVm('i');$('dis').onclick=()=>setVm('d');$('numb').onclick=()=>setDz('num');$('ghb').onclick=()=>setDz('gh');$('perb').onclick=setPer;$('mvb').onclick=()=>setMv(!mvOn);$('full').onclick=()=>present(!document.body.classList.contains('show'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('show'))present(false)});$('center').onclick=center3;$('move').onclick=()=>{moving=!moving;if(moving&&mvOn)setMv(false);$('move').setAttribute('aria-pressed',moving)};
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;let o=null;try{o=JSON.parse(await f.text())}catch{}
  if(o?.v>2){note=`Ese archivo se hizo con una versión más nueva de la app${typeof o.app==='string'?` (${o.app.slice(0,12)})`:''}. Actualízala para abrirlo.`;panel();hnote();return}
  if(o?.cols){const m=migrate({cur:o});o={J:m.J}} // archivo de la primera versión
  const j=cleanJ(o?.J,!!o?.G);if(!j){note='Ese archivo no es un proyecto de esta app.';panel();hnote();return}
  if(o.G){G=cleanG(o.G);for(const n in o.saved||{}){const x=cleanJ(o.saved[n],true);if(x)put(x)}}
  else for(const m of(Array.isArray(o.mats)?o.mats:[]).map(cleanM).filter(Boolean))if(!G.mats.some(x=>x.id===m.id))G.mats.push(m);
  if(!o.G)for(const h of(Array.isArray(o.hinges)?o.hinges:[]).map(cleanH).filter(Boolean))if(!G.hinges.some(x=>x.id===h.id))G.hinges.push(h);
  if(!o.G){j.key=uid();j.upd=Date.now()}keep();for(const n in saved)if(saved[n].key===j.key)delete saved[n];J=j;put(J);sel={c:0,z:0};mw=0;mk='';stp=-1;wipe();act();setTab('d');edit();
};
$('img').onchange=async e=>{
  const f=e.target.files[0],to=imgFor;e.target.value='';if(!f||!to)return;
  let nt='';try{const i=await loadImg(f),w=i.naturalWidth,h=i.naturalHeight;
    if(to==='logo'){const k=Math.min(1,600/Math.max(w,h)),a=Math.max(1,Math.round(w*k)),b=Math.max(1,Math.round(h*k));G.biz.logo={d:logoJpeg(i,a,b),w:a,h:b}}
    else{const m=M(to),nu=!m.tex&&!m.veta;m.tex=toJpeg(i,512,512);m.th=m.tw*h/w;m.color=average(i);if(nu){m.veta=true;nt='La marqué con veta, para que sus piezas no se giren al cortar. Si es un color liso, quita esa casilla.'}}note=nt;
  }catch{note='No se pudo leer esa imagen. Prueba con una foto JPG o PNG.'}
  refresh();store();panel();
};
function start(d){
  if(/^#t=/.test(location.hash)){bootWork(location.hash.slice(3));return}
  let l=null;try{l=JSON.parse(localStorage.getItem(KEY));if(!l){const o=JSON.parse(localStorage.getItem(OLD));if(o)l=migrate(o)}}catch{}
  G=cleanG(l?.G);for(const n in l?.saved||{}){const j=cleanJ(l.saved[n],true);if(j){j.name=n;saved[n]=j}}
  J=cleanJ(d?.J,true)||cleanJ(l?.J,true)||sample();
  {const t=saved[J.name];if(t&&t.key!==J.key&&JSON.stringify([t.items.map(x=>({...x,id:0})),t.client])===JSON.stringify([J.items.map(x=>({...x,id:0})),J.client]))J.key=t.key}
  if('dmctpgh'.includes(d?.tab||'-'))tab=d.tab;if(d?.sel)sel=d.sel;refresh();panel();syncView();commit();if(d?.J)showHome(false);else route();
  if(/^#a=/.test(location.hash)){const h=location.hash;location.hash='inicio';recv(h).then(ok=>{if(ok)refresh();const n=note;goTeam('','h');note=n;panel()})}
}
// Uso sin internet: sw.js guarda la app. Una versión nueva se descarga y espera hasta que la persona la confirme.
// Cada versión tiene su almacén; el de nombre 'estado' dice cuál se usa. Cerrar la app no cambia de versión.
const PRE='taller-melamina-',STATE=PRE+'estado';let reg=null,HIST=[],prevV=null,back=false;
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
    if(await state('omitida')!==best)$('upd').hidden=false;if(tab==='g')panel();if(!$('home').hidden)home()}return best;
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
