// Modelo del mueble, plano de corte y costos. Medidas en mm. No toca la página.
const mat=(id,name,color,veta)=>({id,name,color,veta,tex:'',tw:600,th:600,SL:2440,SA:1830,price:0});
const newMats=()=>[mat('blanco','Blanco','#f7f6f2',false),mat('roble','Roble','#d3a870',true),mat('nogal','Nogal','#80543a',true),mat('grafito','Grafito','#4a4d55',false),mat('gris','Gris claro','#c5c7ca',false),mat('arena','Arena','#dfcfb4',false),mat('salvia','Salvia','#9db09a',false)];
// Bisagras de cazoleta. zero = al abrir, la puerta despeja el hueco (cajones interiores sin suplemento); push = se abre empujando, sin tirador
const hin=(id,name,ang,tmin,tmax,o)=>({id,name,ang,tmin,tmax,cup:35,soft:false,push:false,zero:false,price:0,...o});
const newHinges=()=>[hin('std','Estándar 110°',110,15,22),hin('soft','110° con cierre suave',110,15,22,{soft:true}),hin('push','110° para abrir empujando',110,15,22,{push:true}),hin('wide','Gran apertura 165°',165,15,28,{soft:true,zero:true}),hin('thick','95° para puerta gruesa',95,18,30,{soft:true}),hin('mini','Mini, cazoleta de 26 mm',95,12,18,{cup:26})];
const MOUNT={total:['recta','codo 0, recubrimiento total'],medio:['acodada','codo 9, recubrimiento medio'],interior:['superacodada','codo 16 a 18, puerta interior']};
const hingeIn=(H,id,def)=>H.find(h=>h.id===id)||H.find(h=>h.id===def)||H[0];
const newG=()=>({
  hinges:newHinges(),
  mats:newMats(),fondo:{SL:2440,SA:1830,price:0},
  hw:{rail:12.7,rear:10,lens:'250, 300, 350, 400, 450, 500, 550',door:'over',gap:3,shelf:2,back:20,sup:1,hinge:'std'},
  cut:{kerf:4,trim:10,canto:0,minL:400,minA:200},off:[],
  pr:{c:0,s:0,j:0,e:0,l:0,b:0,r:0,x:0},
  biz:{name:'',info:'',logo:null,cur:'',rate:0,margin:30,taxn:'IVA',tax:0,valid:15,terms:''}
});
const Z=(k,o)=>({k,h:0,s:0,n:3,d:1,side:'l',rod:false,i:0,ih:0,sp:[],hg:'',hn:0,dir:'side',rw:0,...o});
const BASE={name:'',q:1,hrs:0,W:900,H:900,D:450,t:18,b:3,z:70,cb:'blanco',cf:'roble',fv:false,top:'in',ll:false,lr:false,lt:false,lc:true,cl:'',cols:[]};
const PRESETS={
 'Ropero':{W:1800,H:2100,D:580,cols:[{w:0,zones:[Z('open',{h:300}),Z('door',{d:2,rod:true,i:2})]},{w:0,zones:[Z('open',{h:300}),Z('door',{d:2,s:3}),Z('drawer',{h:480,n:2})]}]},
 'Cómoda':{W:1000,H:850,D:450,cols:[{w:0,zones:[Z('drawer',{n:4})]}]},
 'Estante':{W:800,H:1800,D:300,cb:'roble',cols:[{w:0,zones:[Z('open',{s:4})]}]},
 'Bajo de cocina':{W:800,H:860,D:560,z:100,cf:'grafito',cols:[{w:0,zones:[Z('drawer',{h:160,n:1}),Z('door',{d:2,s:1})]}]},
 'Alacena':{W:800,H:700,D:320,z:0,cf:'grafito',cols:[{w:0,zones:[Z('door',{d:2,s:1})]}]},
 'Mueble de TV':{W:1600,H:500,D:400,cols:[{w:400,zones:[Z('door')]},{w:0,zones:[Z('open',{s:1})]},{w:400,zones:[Z('door',{side:'r'})]}]},
 'Velador':{W:450,H:550,D:400,cols:[{w:0,zones:[Z('open'),Z('drawer',{h:320,n:2})]}]}
};
const preset=n=>structuredClone({...BASE,name:n,...PRESETS[n]});
const lensOf=C=>String(C.lens).split(/[^\d]+/).map(Number).filter(v=>v>=100&&v<=1200).sort((a,b)=>b-a);

// Reparte un total entre partes fijas (>0) y automáticas (0); si todas son fijas, la última absorbe la diferencia.
function share(total,vals){
  const v=vals.slice();let auto=v.map((x,i)=>x>0?-1:i).filter(i=>i>=0);
  if(!auto.length){auto=[v.length-1];v[v.length-1]=0}
  let rest=total-v.reduce((a,x)=>a+x,0);const each=Math.floor(rest/auto.length);
  auto.forEach((i,j)=>{v[i]=j===auto.length-1?rest:each;rest-=each});
  return v;
}
// S = mueble, C = herrajes del taller. g en cada caja = eje de la veta.
// Alturas de las bisagras desde el borde inferior de la hoja: a 100 mm de los extremos y el resto repartido,
// corridas lo justo para no chocar con repisas ni correderas. Devuelve null donde no hay sitio.
function hingePos(lh,n,busy){
  const e=Math.min(100,Math.round(lh*.25)),out=[],free=p=>p>=Math.min(60,e)&&p<=lh-Math.min(60,e)&&busy.every(([a,b])=>p<a-30||p>b+30)&&out.every(o=>o===null||Math.abs(o-p)>=80);
  for(let i=0;i<n;i++){const w=Math.round(e+(lh-2*e)*(n>1?i/(n-1):.5));let r=null;for(let k=0;k<=250&&r===null;k+=1)for(const p of i*2<n?[w+k,w-k]:[w-k,w+k])if(free(p)){r=p;break}out.push(r)}
  return out;
}
function calc(S,C,HL=newHinges()){
  const {W,H,D,t,b,z}=S,gap=C.gap,parts=[],boxes=[],cols=[],warn=[],err=[],doors=[],lens=lensOf(C),inset=C.door==='inset',ins=inset?t:0;
  const dep=D-b,Hi=H-z-2*t,y0=z+t,hw={hinge:0,ht:{},slide:{},pin:0,screw:0,pull:0,push:0,lift:0,stay:0,rod:0},minLen=lens[lens.length-1]||250;
  // el = cantos en los lados largos, ea = cantos en los lados anchos
  const part=(name,L,A,m,el=0,ea=0,q=1)=>{if(!q)return;L=Math.round(L);A=Math.round(A);const k=[name,L,A,m,el,ea].join('|');const p=parts.find(p=>p.k===k);p?p.q+=q:parts.push({k,name,L,A,mat:m,el,ea,q})};
  const box=(x,y,zz,w,h,d,m,g,o)=>boxes.push({x,y,z:zz,w,h,d,mat:m,g,...o});
  // Techo entre los costados, o encima de ellos: entonces los costados se acortan un espesor y la altura total no cambia
  const over=S.top==='over',sH=over?H-t:H;
  part('Lateral',sH,dep,S.cb,1,over?0:1,2);box(0,0,b,t,sH,dep,'b','y');box(W-t,0,b,t,sH,dep,'b','y');
  if(over){part('Techo',W,dep,S.cb,1,2);part('Piso',W-2*t,dep,S.cb,1,0)}else part('Techo y piso',W-2*t,dep,S.cb,1,0,2);
  box(over?0:t,H-t,b,over?W:W-2*t,t,dep,'b','x');box(t,z,b,W-2*t,t,dep,'b','x');hw.screw+=8;
  // Forro: hojas aparte, atornilladas por fuera del cuerpo. Con lc llegan hasta la cara de las puertas y tapan su canto
  const cov=S.lc&&!inset&&S.cols.some(c=>c.zones.some(q=>q.k!=='open')),ld=cov?D+1+t:D,cl=S.cl||S.cf,ext={x0:S.ll?-t:0,x1:W+(S.lr?t:0),y1:H+(S.lt?t:0),d:Math.max(ld,D)};
  for(const[on,x]of[[S.ll,-t],[S.lr,W]])if(on){part('Forro lateral',ext.y1,ld,cl,1,1);box(x,0,0,t,ext.y1,ld,'l','y');hw.screw+=2*(Math.ceil(H/600)+1)}
  if(S.lt){part('Forro superior',W,ld,cl,1,+!S.ll+ +!S.lr);box(0,H,0,W,t,ld,'l','x');hw.screw+=2*(Math.ceil(W/600)+1)}
  if(z>0){part('Zócalo',W-2*t,z,S.cb,1,0);box(t,0,D-t-20,W-2*t,z,t,'b','x');hw.screw+=4}
  part('Fondo',H-z-4,W-4,'fondo');box(2,z+2,0,W-4,H-z-4,b,'k','y');
  // Caja de cajón: x,y = esquina exterior de la caja; zf = cara interior del frente
  const drawer=(x,y,zf,bw,bh,sl,n,o)=>{
    box(x,y,zf-sl,t,bh,sl,'b','z',o);box(x+bw-t,y,zf-sl,t,bh,sl,'b','z',o);
    box(x+t,y,zf-sl,bw-2*t,bh,t,'b','x',o);box(x+t,y,zf-t,bw-2*t,bh,t,'b','x',o);box(x,y-b,zf-sl,bw,b,sl,'k','x',o)};
  const drawerParts=(bw,bh,sl,n)=>{part('Lateral de cajón',sl,bh,S.cb,1,0,2*n);part('Frente y trasera de caja',bw-2*t,bh,S.cb,1,0,2*n);part('Base de cajón',bw,sl,'fondo',0,0,n);hw.slide[sl]=(hw.slide[sl]||0)+n;hw.screw+=12*n};
  const nc=S.cols.length,ws=share(W-2*t-(nc-1)*t,S.cols.map(c=>c.w));let x=t;
  const hsAll=S.cols.map(c=>share(Hi-(c.zones.length-1)*t,c.zones.map(q=>q.h)));
  // ¿Hay en la columna ci una puerta o cajón a la altura [lo,hi]? Abiertos llegan hasta la división y no dejan sitio a la hoja vecina
  const frontAt=(ci,lo,hi)=>{let tp=y0+Hi;return!!S.cols[ci]?.zones.some((q,k)=>{const a=tp-hsAll[ci][k],b=tp;tp=a-t;return q.k!=='open'&&a<hi&&b>lo})};
  S.cols.forEach((c,ci)=>{
    const w=ws[ci],nz=c.zones.length,hs=hsAll[ci],zs=[];
    if(w<100)err.push(`La columna ${ci+1} queda de ${w} mm. Reduce columnas o ensancha el mueble.`);
    let top=y0+Hi;
    c.zones.forEach((q,zi)=>{
      const h=hs[zi],y=top-h,at=`Columna ${ci+1}, espacio ${zi+1}`;zs.push({x,y,w,h});
      if(h<60)err.push(`${at}: queda de ${h} mm de alto. Baja la altura de los otros espacios.`);
      if(zi<nz-1){part('Repisa fija',w,dep,S.cb,1,0);box(x,y-t,b,w,t,dep,'b','x');hw.screw+=4}
      // Hueco que cubre el frente: por fuera del cuerpo, o dentro de él
      const gl=cov&&S.ll&&!ci?gap/2:0,gr=cov&&S.lr&&ci===nc-1?gap/2:0,gt=cov&&S.lt&&!zi?gap/2:0; // junto al forro se deja la luz completa
      const X0=inset?x+gap/2:x-(ci?t/2:t)+gl,X1=inset?x+w-gap/2:x+w+(ci<nc-1?t/2:t)-gr,Y0=inset?y+gap/2:y-(zi<nz-1?t/2:t),Y1=inset?top-gap/2:top+(zi?t/2:t)-gt,zf=inset?D-t:D+1;
      const di=q.k==='door'?ins:0,hg=hingeIn(HL,q.hg,C.hinge),busy=[],zl=hg.zero&&!inset&&(!ci||!frontAt(ci-1,y,top)),zr=hg.zero&&!inset&&(ci===nc-1||!frontAt(ci+1,y,top)),rw=q.rw||C.rail; // zl, zr: de ese lado la puerta abierta despeja el hueco; // rw: ancho del riel, por lado
      let y1=y,h1=h; // hueco libre sobre los cajones interiores
      if(q.k==='door'&&q.i){
        const n=q.i,ih=q.ih||Math.max(0,Math.min(180*n,h-t-100)),st=C.sup*t,L=(q.d===2||q.side==='l')&&!zl?st:0,Rr=(q.d===2||q.side==='r')&&!zr?st:0;
        const u=w-L-Rr,bw=Math.floor(u-2*rw),fw=Math.floor(u-2*gap),fh=Math.floor(ih/n-gap-30),bh=Math.min(250,fh-15),fz=D-20-t-ins,sl=lens.find(v=>v<=fz-b-C.rear);
        zs[zi].ih=ih;zs[zi].bw=bw;
        if(h-ih-t<60)err.push(`${at}: los cajones interiores (${ih} mm) no dejan espacio arriba. Baja su alto a ${Math.max(0,h-t-60)} mm o menos.`);
        else if(!sl)err.push(`${at}: la profundidad no alcanza para cajones interiores. Usa al menos ${minLen+20+t+ins+b+C.rear} mm.`);
        else if(bh<60)err.push(`${at}: ${n} cajones interiores no caben en ${ih} mm de alto.`);
        else if(bw-2*t<60)err.push(`${at}: columna muy angosta para cajones interiores.`);
        else{
          part('Frente de cajón interior',fw,fh,S.cb,2,2,n);drawerParts(bw,bh,sl,n);
          const sh=Math.min(80,bh),k=(L?1:0)+(Rr?1:0);part('Suplemento de corredera',sl,sh,S.cb,1,0,k*C.sup*n);hw.screw+=3*k*n;
          for(let i=0;i<n;i++){
            const fy=y+gap+i*ih/n,by=fy+10;busy.push([by,by+(L||Rr?sh:45)]);const o={slide:sl*Math.max(.2,.6-.1*i),mv:`n${ci}-${zi}-${i}`};
            if(L)box(x,by,fz-sl,st,sh,sl,'b','z');if(Rr)box(x+w-st,by,fz-sl,st,sh,sl,'b','z');
            box(x+L+gap,fy,fz,fw,fh,t,'b','x',{...o,inner:1});drawer(x+L+(u-bw)/2,by,fz,bw,bh,sl,n,o);
          }
          part('Repisa fija',w,dep-ins,S.cb,1,0);box(x,y+ih,b,w,t,dep-ins,'b','x');hw.screw+=4;
          y1=y+ih+t;h1=h-ih-t;busy.push([y+ih,y+ih+t]);
          if(q.rod&&h1<1000)warn.push(`${at}: sobre los cajones quedan ${Math.round(h1)} mm; para camisas colgadas conviene al menos 1000.`);
        }
      }
      if(q.k!=='drawer'){
        // sp: alto libre desde la base del hueco hasta cada repisa, de abajo arriba; vacío = reparto igual
        const cl=(h1-q.s*t)/(q.s+1),own=q.s>0&&q.sp.length===q.s,mx=Math.max(0,h1-t),raw=own?q.sp:Array.from({length:q.s},(_,i)=>cl*(i+1)+t*i),pos=raw.map(p=>Math.min(p,mx));
        Object.assign(zs[zi],{y1,h1,pos,own});
        raw.forEach((p,i)=>{if(own&&p>mx+.5)err.push(`${at}: la repisa ${i+1} está a ${Math.round(p)} mm y el hueco solo admite ${Math.round(mx)}. Muévela más abajo.`)});
        const so=pos.slice().sort((a,b)=>a-b),gs=so.map((p,i)=>p-(i?so[i-1]+t:0));if(q.s)gs.push(h1-so[q.s-1]-t);
        const mg=q.s?Math.min(...gs):999;
        if(q.s&&own&&mg<0)err.push(`${at}: hay repisas encimadas. Sepáralas.`);
        else if(q.s&&own&&mg<60)warn.push(`${at}: hay un hueco de solo ${Math.round(mg)} mm junto a una repisa.`);
        if(q.rod&&q.s&&so[q.s-1]+t>h1-70&&so[q.s-1]<h1-45)err.push(`${at}: la repisa ${q.s} choca con la barra para colgar.`);
        const sd=dep-C.back-di;
        for(let i=0;i<q.s;i++){part('Repisa móvil',w-C.shelf,sd,S.cb,1,0);box(x+C.shelf/2,y1+pos[i],b,w-C.shelf,t,sd,'b','x');hw.pin+=4;busy.push([y1+pos[i],y1+pos[i]+t])}
        if(q.s&&!own&&cl<60)err.push(`${at}: las repisas quedan a ${Math.round(cl)} mm entre sí.`);
        if(q.rod){hw.rod++;box(x,top-70,b+dep/2-12,w,25,25,'m','x');if(dep<500)warn.push(`${at}: para colgar ropa de frente conviene una profundidad interior de unos 550 mm; tienes ${dep}.`)}
      }
      if(q.k==='door'){
        const lw=Math.floor((X1-X0)/q.d-gap),lh=Math.floor(Y1-Y0-gap);
        const flap=q.dir!=='side',up=q.dir==='up',pn=flap?['Puerta abatible',...(S.fv?[lh,lw]:[lw,lh])]:['Puerta',lh,lw];
        part(...pn,S.cf,2,2,q.d);
        // Bisagras según alto y peso (tablero de unos 680 kg/m³), lo que pida más
        const kg=lw*lh*t*6.8e-7,au=flap?(lw>=1800||kg>=20?4:lw>=1200||kg>=12?3:2):Math.max(lh<=900?2:lh<=1600?3:lh<=2000?4:5,kg<=6?2:kg<=12?3:kg<=17?4:5),nh=q.hn||au,base=Y0+gap/2;
        const all=flap?hingePos(lw,nh,[]):hingePos(lh,nh,busy.map(([a,b])=>[a-base,b-base])),hp=all.filter(p=>p!==null).sort((a,b)=>a-b);
        hw.hinge+=nh*q.d;if(hg.push)hw.push+=q.d;else hw.pull+=q.d;Object.assign(zs[zi],{hn:au,kg,hp,hg:hg.id,mt:[],zn:hg.zero&&!flap?[(q.d===2||q.side==='l')&&!zl,(q.d===2||q.side==='r')&&!zr].filter(Boolean).length:0});
        if(flap){ // Pistones o elevadores hacia arriba, compases con freno hacia abajo: dos a partir de 600 mm de ancho o 12 kg
          const ns=lw>600||kg>=12?2:1;hw[up?'lift':'stay']+=ns;Object.assign(zs[zi],{q:q.dir,ns,lf:Math.round(lh*kg/10)*10});
          if(up&&lh>600)warn.push(`${at}: la puerta mide ${lh} mm de alto y muchos pistones admiten hasta 600. Confirma con la ficha del elevador.`);
          if(!up&&lh>D)warn.push(`${at}: abierta, la puerta sale ${lh} mm hacia delante, más que el fondo del mueble. Fíjalo bien a la pared para que no se vuelque.`);
          if(hg.ang>125)warn.push(`${at}: para una puerta abatible usa una bisagra de 95° a 110°.`);
        }
        if(hp.length<nh)err.push(`${at}: no hay sitio para ${nh} bisagras ${flap?'a lo ancho. Usa menos bisagras.':'sin chocar con repisas o cajones. Mueve una repisa o usa menos bisagras.'}`);
        if(q.hn&&q.hn<au)warn.push(`${at}: elegiste ${q.hn} bisagras por hoja; para ${flap?lw+' mm de ancho':lh+' mm'} y unos ${Math.round(kg)} kg se recomiendan ${au}.`);
        if(kg>22)warn.push(`${at}: cada hoja pesa unos ${Math.round(kg)} kg. Confirma con el fabricante cuántas bisagras necesita.`);
        if(t<hg.tmin||t>hg.tmax)warn.push(`${at}: la bisagra elegida es para puertas de ${hg.tmin} a ${hg.tmax} mm y la tuya es de ${t} mm.`);
        if(hg.cup<35&&kg>6)warn.push(`${at}: la cazoleta de ${hg.cup} mm es para puertas ligeras y esta pesa unos ${Math.round(kg)} kg.`);
        if(q.i&&!C.sup&&!((q.d===1&&q.side==='r'||zl)&&(q.d===1&&q.side==='l'||zr)))warn.push(`${at}: con esta bisagra y sin suplementos, los cajones interiores pueden chocar con la puerta. Usa una de protrusión cero o añade suplementos en Taller.`);
        if(hg.ang>125&&inset)warn.push(`${at}: confirma que tu bisagra de gran apertura exista para puerta interior.`);
        if(flap){
          const mt=inset?'interior':(up?zi===0:zi===nz-1)?'total':'medio',ty=hg.id+'|'+mt;hw.ht[ty]=(hw.ht[ty]||0)+nh;zs[zi].mt.push(mt);doors.push({L:lh,A:lw,pn,dir:q.dir,hg:hg.id,mt,left:false,pos:hp});
          for(const p of hp)box(X0+gap/2+p-20,up?y+h-10:y,D-ins-60,40,10,45,'m','x',{hinge:1});
          box(X0+gap/2,base,zf,lw,lh,t,'f',S.fv?'y':'x',{sh:inset?0:t,ov:!inset,flap:up?1:-1,deg:up?Math.min(mt==='total'?105:90,hg.ang):90,nopull:hg.push,mv:`p${ci}-${zi}-0`});
        }else for(let i=0;i<q.d;i++){
          const hl=q.d===2?!i:q.side==='l',mt=inset?'interior':(hl?ci===0:ci===nc-1)?'total':'medio',ty=hg.id+'|'+mt;hw.ht[ty]=(hw.ht[ty]||0)+nh;
          if(!zs[zi].mt.includes(mt))zs[zi].mt.push(mt);doors.push({L:lh,A:lw,pn,dir:'side',hg:hg.id,mt,left:hl,pos:hp});
          // Junto a otro frente, una puerta no puede pasar de unos 110°
          const by=hl?gl:gr,ed=X0+gap/2+i*(X1-X0)/q.d,ovl=hl?x-ed:ed+lw-x-w,deg=by?Math.min(95,hg.ang):mt==='total'?hg.ang:Math.min(110,hg.ang),zo=hl?zl:zr,hw3=(zo||!C.sup)&&q.i?1:10;
          for(const p of hp)box(hl?x:x+w-hw3,base+p-20,D-ins-60,hw3,40,45,'m','y',{hinge:1});
          box(X0+gap/2+i*(X1-X0)/q.d,Y0+gap/2,zf,lw,lh,t,'f','y',{door:hl?1:-1,sh:inset?0:zo?Math.max(0,Math.min(t,ovl)):t,thr:zo,ov:!inset,deg,nopull:hg.push,mv:`p${ci}-${zi}-${i}`})}
        if(!flap&&hg.ang>125&&(gl||gr))warn.push(`${at}: el forro llega hasta el frente y puede impedir que la puerta pase de unos 95°. Confirma con la ficha de tu bisagra de gran apertura.`);
        if(!flap&&lw>600)warn.push(`${at}: hoja de ${lw} mm de ancho. Por encima de 600 mm suele descolgarse; usa dos hojas.`);
        if(Math.min(lw,flap?lh:lw)<150)err.push(`${at}: puerta de solo ${flap?lh+' mm de alto':lw+' mm de ancho'}.`);
      }
      if(q.k==='drawer'){
        const sl=lens.find(v=>v<=dep-ins-C.rear),fh=Math.floor((Y1-Y0)/q.n-gap),fw=Math.floor(X1-X0-gap),bw=Math.floor(w-2*rw),bh=Math.min(250,Math.floor(h/q.n-35));
        S.fv?part('Frente de cajón',fh,fw,S.cf,2,2,q.n):part('Frente de cajón',fw,fh,S.cf,2,2,q.n);hw.pull+=q.n;
        zs[zi].bw=bw;const ok=sl&&bh>=60&&bw-2*t>=60;
        if(!sl)err.push(`${at}: la profundidad no alcanza para una corredera de ${minLen} mm. Usa al menos ${minLen+C.rear+ins+b} mm.`);
        else if(bh<60)err.push(`${at}: ${q.n} cajones no caben en ${h} mm de alto.`);
        else if(!ok)err.push(`${at}: columna muy angosta para cajones.`);
        else drawerParts(bw,bh,sl,q.n);
        for(let i=0;i<q.n;i++){
          const o={slide:(sl||0)*Math.max(.2,.65-.12*i),mv:`c${ci}-${zi}-${i}`};
          box(X0+gap/2,Y0+gap/2+i*(Y1-Y0)/q.n,zf,fw,fh,t,'f',S.fv?'y':'x',{...o,front:1});
          if(ok)drawer(x+(w-bw)/2,y+i*h/q.n+18,D-ins,bw,bh,sl,q.n,o);
        }
      }
      top=y-t;
    });
    if(w>(t>=18?900:700)&&(nz>1||c.zones.some(q=>q.s||(q.k==='door'&&q.i))))warn.push(`Columna ${ci+1}: repisas de ${w} mm en ${t} mm de espesor pueden pandearse con peso. Añade una división.`);
    cols.push({x,w,zones:zs});
    if(ci<nc-1){part('División vertical',Hi,dep,S.cb,1,0);box(x+w,y0,b,t,Hi,dep,'b','y');hw.screw+=4}
    x+=w+t;
  });
  if(H>1200||(H>600&&S.cols.some(c=>c.zones.some(q=>q.k==='drawer'||(q.k==='door'&&q.i)))))warn.push('Fija este mueble a la pared: puede volcarse, sobre todo con cajones abiertos.');
  const edge=parts.reduce((a,p)=>a+p.q*(p.el*p.L+p.ea*p.A),0)/1000*1.1;
  return{ext,ld,cols,parts,boxes,warn,err,hw,edge,doors};
}

// Todos los muebles del proyecto, con piezas numeradas de corrido.
const matIn=(G,id)=>G.mats.find(m=>m.id===id)||G.mats[0];
function project(J,G){
  const items=J.items.map(S=>calc(S,G.hw,G.hinges)),parts=[];
  items.forEach((R,it)=>R.parts.forEach(p=>{const S=J.items[it],m=p.mat==='fondo'?'fondo':matIn(G,p.mat).id;
    parts.push({id:parts.length+1,it,name:p.name,L:p.L,A:p.A,el:p.el,ea:p.ea,q:p.q*S.q,mat:m,th:m==='fondo'?S.b:S.t,cL:p.L-G.cut.canto*p.ea,cA:p.A-G.cut.canto*p.el})}));
  return{items,parts,sig:JSON.stringify(parts)};
}
// Corte guillotina con tableros enteros (M) y retazos (stock). Prueba varios órdenes y usa los menos tableros posibles.
function pack(parts,M,cut,rot,stock){
  const K=cut.kerf,tr=cut.trim,L=M.SL-2*tr+K,A=M.SA-2*tr+K,items=[],bad=new Set();
  const offs=stock.flatMap(o=>Array.from({length:o.q},()=>o)).sort((p,q)=>p.l*p.a-q.l*q.a);
  const fits=(l,a,X,Y)=>(l<=X&&a<=Y)||(rot&&a<=X&&l<=Y);
  for(const p of parts)for(let i=0;i<p.q;i++){const l=p.cL+K,a=p.cA+K;fits(l,a,L,A)?items.push({id:p.id,l,a}):bad.add(p.id)}
  const sorts=[(p,q)=>q.l*q.a-p.l*p.a,(p,q)=>q.a-p.a||q.l-p.l,(p,q)=>q.l-p.l||q.a-p.a,(p,q)=>Math.max(q.l,q.a)-Math.max(p.l,p.a)];
  let best=null;
  for(const s of sorts)for(const split of[0,1,2]){
    const bins=[],left=offs.slice();
    const open=(l,a,t,off)=>bins.push({L:l,A:a,tr:t,off,free:[{x:0,y:0,l:l-2*t+K,a:a-2*t+K}],put:[]});
    for(const it of items.slice().sort(s)){
      const find=()=>{let r=null;for(const sh of bins){sh.free.forEach((f,fi)=>{for(const o of rot?[0,1]:[0]){const l=o?it.a:it.l,a=o?it.l:it.a;if(l<=f.l&&a<=f.a){const sc=Math.min(f.l-l,f.a-a);if(!r||sc<r.sc)r={sc,sh,f,fi,l,a}}}});if(r)break}return r};
      let r=find();
      if(!r){const i=left.findIndex(o=>fits(it.l,it.a,o.l+K,o.a+K));if(i>=0){const o=left.splice(i,1)[0];open(o.l,o.a,0,o.id)}else open(M.SL,M.SA,tr,'');r=find()}
      const{sh,f,fi,l,a}=r;sh.free.splice(fi,1);sh.put.push({id:it.id,x:f.x+sh.tr,y:f.y+sh.tr,l:l-K,a:a-K});
      const h=split===0?f.l-l<f.a-a:split===1;
      sh.free.push(...(h?[{x:f.x+l,y:f.y,l:f.l-l,a},{x:f.x,y:f.y+a,l:f.l,a:f.a-a}]:[{x:f.x+l,y:f.y,l:f.l-l,a:f.a},{x:f.x,y:f.y+a,l,a:f.a-a}]).filter(q=>q.l>K&&q.a>K));
    }
    const nw=bins.filter(b=>!b.off),last=nw.length?nw[nw.length-1].put.reduce((m,p)=>m+p.l*p.a,0):0,sc=nw.length*1e9+last;
    if(!best||sc<best.sc)best={sc,bins};
  }
  const big=f=>Math.max(f.l,f.a)>=cut.minL&&Math.min(f.l,f.a)>=cut.minA;
  return{bad:[...bad],sheets:best.bins.sort((p,q)=>!!q.off-!!p.off).map(s=>({L:s.L,A:s.A,off:s.off,put:s.put,rest:s.free.map(f=>({x:f.x+s.tr,y:f.y+s.tr,l:Math.floor(f.l-K),a:Math.floor(f.a-K)})).filter(big)}))};
}
function planAll(Q,G){
  const keys=[...new Set(Q.parts.map(p=>p.mat+'|'+p.th))].sort((a,b)=>a.startsWith('fondo')-b.startsWith('fondo'));
  return keys.map(key=>{const[m,th]=key.split('|'),M=m==='fondo'?G.fondo:matIn(G,m);
    return{key,mat:m,th:+th,...pack(Q.parts.filter(p=>p.mat===m&&p.th===+th),M,G.cut,m==='fondo'||!M.veta,G.off.filter(o=>o.mat===m&&o.t===+th))}});
}
const r2=v=>Math.round((v+1e-9)*100)/100;
// Los tableros nuevos se reparten entre los muebles según la superficie que usa cada uno.
function costs(J,G,Q,P){
  const pr=G.pr,sum=o=>Object.values(o).reduce((a,b)=>a+b,0),rows=J.items.map(()=>({mat:0,hw:0,lab:0})),boards=[];
  for(const g of P){
    const M=g.mat==='fondo'?G.fondo:matIn(G,g.mat),n=g.sheets.filter(s=>!s.off).length,c=n*M.price,ps=Q.parts.filter(p=>p.mat===g.mat&&p.th===g.th),ar=ps.reduce((a,p)=>a+p.q*p.L*p.A,0)||1;
    boards.push({key:g.key,mat:g.mat,th:g.th,n,off:g.sheets.length-n,price:M.price,c});
    ps.forEach(p=>rows[p.it].mat+=c*p.q*p.L*p.A/ar);
  }
  const tot={edge:0,hinge:0,push:0,lift:0,stay:0,slide:{},pull:0,rod:0,pin:0,screw:0,ht:{}};
  J.items.forEach((S,i)=>{const R=Q.items[i],h=R.hw,q=S.q;
    rows[i].hw=q*(R.edge*pr.c+Object.entries(h.ht).reduce((a,[k,n])=>a+n*hingeIn(G.hinges,k.split('|')[0],G.hw.hinge).price,0)+h.push*pr.e+h.lift*pr.l+h.stay*pr.b+sum(h.slide)*pr.s+h.pull*pr.j+h.rod*pr.r+pr.x);rows[i].lab=q*S.hrs*G.biz.rate;
    tot.edge+=q*R.edge;for(const k of['hinge','push','lift','stay','pull','rod','pin','screw'])tot[k]+=q*h[k];
    for(const k of['slide','ht'])for(const l in h[k])tot[k][l]=(tot[k][l]||0)+q*h[k][l]});
  rows.forEach(r=>{r.cost=r.mat+r.hw+r.lab;r.sale=r2(r.cost*(1+G.biz.margin/100))});
  const s=k=>r2(rows.reduce((a,r)=>a+r[k],0)),sub=r2(s('sale')+J.extra),tax=r2(sub*G.biz.tax/100);
  return{rows,boards,tot,nslide:sum(tot.slide),mat:s('mat'),hw:s('hw'),lab:s('lab'),cost:s('cost'),sale:s('sale'),profit:r2(s('sale')-s('cost')),sub,tax,total:r2(sub+tax)};
}
