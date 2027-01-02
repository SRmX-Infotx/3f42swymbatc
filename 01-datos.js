// Base de todo: variables principales, límites de cada medida, lectura segura de lo guardado, deshacer, guardar y texturas.
// Variables que usa toda la app: J = proyecto, S = mueble abierto, G = ajustes del taller, R = resultado calculado de S.

const $ = i => document.getElementById(i),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = (n, d = 0) => Number(n).toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d });
const mm = v => fmt(v, v % 1 ? 1 : 0).replace(/\./g, ''),
  clamp = (v, [a, b]) => Math.min(b, Math.max(a, v)),
  money = v => fmt(v, 2) + (G.biz.cur ? ' ' + G.biz.cur : '');
const KEY = 'taller-melamina-v2',
  OLD = 'taller-melamina-v1',
  FONDO = '#cfc6b6';
const WEB = !!VERSION; // false en la copia de prueba de Claude, que no tiene actualizaciones
let newV = null,
  news = [];
const LEGC = '#2b2f3a'; // color de las patas
let fdrag = null; // repisa fija que se está arrastrando
let hdrag = null; // agarradera que se está arrastrando
let play = null,
  recP = false,
  spd = 1,
  praf = 0; // reproducción de la secuencia
let J,
  G,
  S,
  R,
  sel = { c: 0, z: 0 },
  tab = 'd',
  opened = false,
  is3 = false,
  hist = [],
  hi = -1,
  saved = {},
  dl = null,
  note = '',
  em = null,
  adding = false,
  lab = 'a4',
  full = false,
  drag = null,
  K = 1;
const M = id => matIn(G, id),
  HG = id => hingeIn(G.hinges, id, G.hw.hinge),
  dark = c => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11 < 125;
const nameOf = g => (g.mat === 'fondo' ? 'Fondo' : M(g.mat).name) + ` ${g.th} mm`,
  uid = () => 'm' + Math.random().toString(36).slice(2, 9);

// ---------- Lectura segura de lo guardado y de archivos ----------
const LIM = {
  'D.t': [12, 36],
  'D.b': [3, 18],
  'D.kb': [3, 25],
  'D.z': [20, 300],
  'D.ph': [20, 400],
  'D.W': [200, 4000],
  'D.H': [200, 3000],
  'D.D': [150, 1200],
  'S.hg': [20, 50],
  'X.x': [-3000, 6000],
  'X.y': [-400, 4000],
  'X.z': [0, 2000],
  'X.w': [30, 4000],
  'X.h': [30, 4000],
  'X.d': [30, 2000],
  'CT.th': [6, 120],
  'CT.ov': [0, 400],
  'CT.sd': [0, 400],
  'CT.bs': [0, 700],
  'CT.pr': [0, 1e6],
  'U.x': [0, 20000],
  'U.y': [0, 4000],
  'W.w': [0, 20000],
  'V.w': [0, 20000],
  'O.x': [0, 20000],
  'O.xr': [0, 20000],
  'O.y': [0, 3500],
  'O.w': [20, 6000],
  'O.h': [20, 3500],
  'O.d': [0, 1200],
  'Q.h': [0, 4000],
  'Q.fr': [0, 20000],
  'Q.hg': [0, 100],
  'Q.dl': [300, 1200],
  'Q.dh': [150, 800],
  'Q.pas': [600, 2000],
  'Q.c.f': [0, 200],
  'Q.c.e': [600, 1400],
  'S.bw': [60, 1500],
  'S.skw': [250, 1300],
  'S.skd': [200, 700],
  'S.skh': [80, 350],
  'S.skx': [0, 4000],
  'S.skp': [0, 1e6],
  'S.W': [200, 4000],
  'S.H': [200, 3000],
  'S.D': [150, 1200],
  'S.t': [12, 36],
  'S.b': [3, 18],
  'S.kb': [3, 25],
  'S.z': [0, 300],
  'S.ph': [20, 400],
  'S.pn': [0, 24],
  'S.tot': [220, 3400],
  'S.dr': [0, 12],
  'S.ps': [1, 12],
  'S.q': [1, 99],
  'I.hrs': [0, 999],
  'M.tw': [50, 3000],
  'M.SL': [600, 4000],
  'M.SA': [600, 3000],
  'M.price': [0, 1e6],
  'G.fondo.SL': [600, 4000],
  'G.fondo.SA': [600, 3000],
  'G.fondo.price': [0, 1e6],
  'G.hw.rail': [0, 40],
  'G.hw.rear': [0, 100],
  'G.hw.gap': [1, 12],
  'G.hw.gapc': [1, 12],
  'G.hw.gapm': [1, 12],
  'S.gd': [0, 12],
  'S.gc': [0, 12],
  'S.gm': [0, 12],
  'G.hw.shelf': [0, 10],
  'G.hw.back': [0, 100],
  'G.hw.sup': [0, 3],
  'G.cut.kerf': [0, 10],
  'G.cut.trim': [0, 50],
  'G.cut.canto': [0, 3],
  'G.cut.minL': [50, 2000],
  'G.cut.minA': [50, 2000],
  'H.ang': [60, 180],
  'H.tmin': [8, 40],
  'H.tmax': [8, 50],
  'H.price': [0, 1e5],
  'G.biz.rate': [0, 1e5],
  'G.biz.margin': [0, 500],
  'G.biz.tax': [0, 50],
  'G.biz.valid': [1, 365],
  'G.biz.wm': [0, 3],
  'J.extra': [0, 1e7],
  'J.mn.w': [0, 500],
  'J.mn.c': [0, 200],
  'J.rt': [0, 1e5],
  'J.mg': [0, 500]
};
for (const k in newG().pr) LIM['G.pr.' + k] = [0, 1e5];
const INT = /^(S\.(?!g)|D|U|W|V|Q|O|H\.[^.]+\.(ang|tm)|M\.(tw|S)|G\.(fondo\.S|hw\.(sup|back|rear)|cut\.(trim|min)|biz\.valid))/;
const numIn = (v, l, d) => (v !== null && v !== '' && isFinite(v) ? clamp(+v, l) : d),
  str = (v, n, d = '') => (typeof v === 'string' ? v.slice(0, n) : d),
  isImg = v => typeof v === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v),
  isId = v => typeof v === 'string' && v !== 'undefined' && /^[a-z0-9]{1,24}$/i.test(v);
// tot > 0: el alto que se conserva es el total con patas, y el cuerpo (H) se ajusta a lo que queda. Sin tot, se conserva el del cuerpo
const fixH = s => {
  if (s.pat && s.tot) s.H = clamp(s.tot - s.ph, LIM['S.H']);
};
function cleanS(o) {
  if (!o || !Array.isArray(o.cols) || !o.cols.length) return null;
  const r = structuredClone(BASE);
  r.name = str(o.name, 50) || 'Mueble';
  for (const k of ['W', 'H', 'D', 't', 'b', 'z', 'q']) r[k] = Math.round(numIn(o[k], LIM['S.' + k], r[k]));
  r.hrs = numIn(o.hrs, LIM['I.hrs'], 0);
  for (const k of ['cb', 'cf']) if (isId(o[k])) r[k] = String(o[k]);
  r.vg = ['v', 'h'].includes(o.vg) ? o.vg : o.fv ? 'v' : '';
  for (const k of ['gd', 'gc', 'gm']) r[k] = r2(numIn(o[k], LIM['S.' + k], 0));
  r.top = ['over', 'l', 'r'].includes(o.top) ? o.top : 'in';
  r.bot = o.bot === 'under' ? 'under' : 'in';
  r.dpos = ['over', 'inset'].includes(o.dpos) ? o.dpos : '';
  r.fo = o.fo !== false;
  r.bg = !!o.bg;
  copyKb(r, o);
  copySd(r, o);
  r.bk = o.bk === 'in' ? 'in' : 'out';
  r.dl = o.dl === 'in' ? 'in' : 'out';
  r.db = o.db === 'in' ? 'in' : 'out';
  r.sc = ['y', 'n'].includes(o.sc) ? o.sc : '';
  r.hs = ['g', 'p'].includes(o.hs) ? o.hs : '';
  r.hg = Math.round(numIn(o.hg, LIM['S.hg'], 35));
  r.hb = o.hb === 'b' ? 'b' : '';
  r.tv = !!o.tv;
  r.dr = Math.round(numIn(o.dr, LIM['S.dr'], 8));
  r.pat = !!o.pat;
  if (+o.zp > 0) r.zp = Math.round(clamp(+o.zp, [0, 300]));
  for (const k of ['ph', 'pn', 'ps']) r[k] = Math.round(numIn(o[k], LIM['S.' + k], r[k]));
  if (r.pat) {
    r.z = 0;
    r.tot = +o.tot > 0 ? Math.round(numIn(o.tot, LIM['S.tot'], 0)) : 0;
    fixH(r);
  }
  for (const k of ['ll', 'lr', 'lt', 'lb']) r[k] = !!o[k];
  if (o.lto) r.lto = true;
  r.lc = o.lc !== false;
  if (isId(o.cl)) r.cl = String(o.cl);
  r.sk = !!o.sk;
  for (const k of ['skw', 'skd', 'skh', 'skx']) r[k] = Math.round(numIn(o[k], LIM['S.' + k], r[k]));
  r.skp = r2(numIn(o.skp, LIM['S.skp'], 0));
  r.skn = +o.skn === 2 ? 2 : 1;
  r.skm = o.skm === 'e' ? 'e' : 's';
  r.skt = o.skt === 'c' ? 'c' : 'r';
  for (const k of ['skf', 'skb']) r[k] = o[k] !== false;
  r.xp = cleanXp(o.xp);
  if (isId(o.id)) r.id = o.id;
  r.bs = ['l', 'r'].includes(o.bs) ? o.bs : '';
  r.bw = Math.round(numIn(o.bw, LIM['S.bw'], 0));
  if (r.bs && !r.bw) r.bw = 650;
  if (o.seq && Object.hasOwn(MODES, o.seq.m)) {
    const l = a => (Array.isArray(a) ? a : []).filter(k => typeof k === 'string' && /^[\w:-]{1,24}$/.test(k)).slice(0, 300);
    r.seq = { m: o.seq.m, o: l(o.seq.o), ok: l(o.seq.ok) };
  }
  r.cols = o.cols.slice(0, 8).map(c => ({
    w: Math.max(0, +c?.w || 0),
    zones: (Array.isArray(c?.zones) && c.zones.length ? c.zones : [{}]).slice(0, 10).map(q => {
      const s = Math.round(clamp(+q.s || 0, [0, 12]));
      return Z(['open', 'door', 'drawer'].includes(q.k) ? q.k : 'open', {
        h: Math.max(0, +q.h || 0),
        s,
        n: Math.round(clamp(+q.n || 1, [1, 10])),
        d: q.d === 2 ? 2 : 1,
        side: q.side === 'r' ? 'r' : 'l',
        rod: !!q.rod,
        i: Math.round(clamp(+q.i || 0, [0, 8])),
        ih: clamp(+q.ih || 0, [0, 3000]),
        dir: ['up', 'down'].includes(q.dir) ? q.dir : 'side',
        to: ['v', 'h'].includes(q.to) ? q.to : '',
        tp: ['t', 'm', 'b'].includes(q.tp) ? q.tp : '',
        tq: ['l', 'c', 'r'].includes(q.tq) ? q.tq : '',
        tx: Math.round(clamp(+q.tx || 0, [0, 4000])),
        ty: Math.round(clamp(+q.ty || 0, [0, 4000])),
        rw: r2(clamp(+q.rw || 0, [0, 40])),
        hg: isId(q.hg) ? String(q.hg) : '',
        hn: Math.round(clamp(+q.hn || 0, [0, 8])),
        ...(q.ff ? { ff: true } : {}),
        ...(['a', 'g', 'p'].includes(q.os) ? { os: q.os } : {}),
        ...(['t', 'b'].includes(q.ob) ? { ob: q.ob } : {}),
        ...(+q.oh > 0 ? { oh: Math.round(clamp(+q.oh, LIM['S.hg'])) } : {}),
        sp:
          Array.isArray(q.sp) && q.sp.length === s && q.sp.every(v => v !== null && isFinite(v))
            ? q.sp.map(v => clamp(+v, [0, 3000]))
            : []
      });
    })
  }));
  for (const c of r.cols)
    for (const q of c.zones)
      if (q.dir !== 'side') {
        q.d = 1;
        q.i = 0;
      }
  return fixB(r);
}
// Con frente ciego, la puerta de esa columna es una sola hoja y se abre hacia el lado libre
function fixB(s) {
  if (s.bs)
    for (const q of s.cols[s.bs === 'l' ? 0 : s.cols.length - 1].zones)
      if (q.k === 'door') {
        q.d = 1;
        q.side = s.bs === 'l' ? 'r' : 'l';
      }
  return s;
}
function cleanRoom(o) {
  if (!o || !Object.hasOwn(RF, o.f)) return undefined;
  const r = newRoom(o.f);
  for (const k of ['h', 'fr', 'hg', 'dl', 'dh', 'pas']) r[k] = Math.round(numIn(o[k], LIM['Q.' + k], r[k]));
  r.c.forEach((c, i) => {
    const x = o.c?.[i];
    if (!x) return;
    if (Object.hasOwn(CT, x.t)) c.t = x.t;
    if (x.o === 'a' || x.o === 'b') c.o = x.o;
    for (const k of ['f', 'e']) c[k] = Math.round(numIn(x[k], LIM['Q.c.' + k], c[k]));
  });
  if (r.f === 'L' && o.s === 'l') r.s = 'l';
  return r;
}
function cleanMon(o) {
  const walls = (Array.isArray(o?.walls) ? o.walls : [])
    .slice(0, 6)
    .map((w, i) => ({ name: str(w?.name, 30) || `Pared ${i + 1}`, w: Math.round(numIn(w?.w, LIM['W.w'], 0)), o: cleanO(w?.o) }));
  if (!walls.length) return undefined;
  const cs = new Set();
  const K = a => (Array.isArray(a) ? a : []).filter(k => typeof k === 'string' && k.length < 90).slice(0, 400);
  return {
    room: cleanRoom(o.room),
    ct: cleanCt(o.ct),
    fix: !!o.fix,
    seq: o.seq && Object.hasOwn(EMODES, o.seq.m) ? { m: o.seq.m, o: K(o.seq.o) } : undefined,
    nj: K(o.nj),
    aj: (Array.isArray(o.aj) ? o.aj : [])
      .slice(0, 12)
      .filter(a => a && walls[a.w])
      .map(a => ({
        w: +a.w,
        row: a.row === 'h' ? 'h' : 'f',
        m: a.m === 'e' ? 'e' : 's',
        no: (Array.isArray(a.no) ? a.no : [])
          .slice(0, 400)
          .map(Number)
          .filter(n => n > 0)
      })),
    walls,
    pl: (Array.isArray(o.pl) ? o.pl : [])
      .slice(0, 400)
      .filter(p => p && isId(p.id) && p.n > 0 && p.c > 0 && p.c < 1e4 && !cs.has(+p.c) && cs.add(+p.c))
      .map(p => ({
        id: p.id,
        n: Math.round(+p.n),
        c: Math.round(+p.c),
        w: clamp(Math.round(+p.w || 0), [0, walls.length - 1]),
        x: Math.round(numIn(p.x, LIM['U.x'], 0)),
        y: Math.round(numIn(p.y, LIM['U.y'], 0)),
        ok: !!p.ok,
        arm: !!p.arm
      }))
  };
}
// Nombre para una copia: el mismo con el siguiente número libre. 'Mueble' → 'Mueble 2'; 'Mueble 2' → 'Mueble 3'
function numNm(name, used, max = 50) {
  const m = name.replace(/( copia)+$/, '').match(/^(.*?)(?: (\d{1,3}))?$/),
    b = m[1].trim() || name;
  for (let i = m[2] ? +m[2] + 1 : 2; ; i++) {
    const t = b.slice(0, max - 1 - String(i).length) + ' ' + i;
    if (!used.includes(t)) return t;
  }
}
// Las copias hechas con versiones anteriores ('Mueble copia') pasan a llevar número
const noCopy = L => {
  for (const s of L)
    if (/ copia$/.test(s.name))
      s.name = numNm(
        s.name,
        L.map(x => x.name)
      );
  return L;
};
const mnL = L =>
    (Array.isArray(L) ? L : []).filter(k => typeof k === 'string' && /^[a-z]{3,4}$|^xm[a-z0-9]{1,10}$/.test(k)).slice(0, 60),
  cleanEd = o => {
    const r = {};
    if (o && typeof o === 'object')
      for (const k of mnL(Object.keys(o))) {
        const d = o[k] || {},
          n = {},
          e = {},
          a = (Array.isArray(d.a) ? d.a : [])
            .slice(0, 20)
            .filter(x => x && /^m[a-z0-9]{1,10}$/.test(x.i))
            .map(x => ({ i: x.i, x: str(x.x, 400), ...(x.g ? { g: str(x.g, 40) } : {}) }));
        if (str(d.t, 80)) n.t = str(d.t, 80);
        if (d.e && typeof d.e === 'object')
          for (const q of Object.keys(d.e).slice(0, 60)) if (/^\d{1,2}$|^m[a-z0-9]{1,10}$/.test(q)) e[q] = str(d.e[q], 400);
        if (Object.keys(e).length) n.e = e;
        if (a.length) n.a = a;
        if (Object.keys(n).length) r[k] = n;
      }
    return r;
  };
const cleanMn = o => ({
  t: str(o?.t, 800),
  w: Math.round(numIn(o?.w, LIM['J.mn.w'], 0)),
  c: Math.round(numIn(o?.c, LIM['J.mn.c'], 0)),
  off: mnL(o?.off),
  on: mnL(o?.on),
  ed: cleanEd(o?.ed)
}); // manual: notas, kg por repisa y por cajón, temas quitados
function cleanJ(o, keep) {
  const items = (Array.isArray(o?.items) ? o.items : []).slice(0, 40).map(cleanS).filter(Boolean);
  if (!items.length) return null;
  noCopy(items);
  return {
    name: str(o.name, 60) || 'Proyecto',
    client: str(o.client, 200),
    num: str(o.num, 30),
    extra: numIn(o.extra, LIM['J.extra'], 0),
    rt: o.rt == null ? null : numIn(o.rt, LIM['J.rt'], null),
    mg: o.mg == null ? null : numIn(o.mg, LIM['J.mg'], null),
    items,
    cur: clamp(Math.round(+o.cur || 0), [0, items.length - 1]),
    frozen: (keep && o.frozen) || null,
    mon: cleanMon(o.mon),
    asg: cleanA(o.asg),
    wn: str(o.wn, 800),
    wc: !!o.wc,
    key: isId(o.key) ? o.key : uid(),
    upd: numIn(o.upd, [0, 1e14], 0),
    done: typeof o.done === 'boolean' ? o.done : undefined,
    cm: ['c', 's'].includes(o.cm) ? o.cm : '',
    demo: o.demo === true || undefined,
    mn: cleanMn(o.mn)
  };
}
function cleanM(o) {
  if (!o || !isId(o.id) || o.id === 'fondo') return null;
  const r = mat(String(o.id), str(o.name, 40) || 'Melamina', /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#cccccc', !!o.veta);
  r.tex = isImg(o.tex) ? o.tex : '';
  if (o.liso) r.liso = true;
  r.tw = numIn(o.tw, LIM['M.tw'], 600);
  r.th = numIn(o.th, [10, 12000], 600);
  for (const k of ['SL', 'SA', 'price']) r[k] = numIn(o[k], LIM['M.' + k], r[k]);
  return r;
}
function cleanH(o) {
  if (!o || !isId(o.id)) return null;
  const r = hin(String(o.id), str(o.name, 40) || 'Bisagra', 110, 15, 22);
  for (const k of ['ang', 'tmin', 'tmax', 'price']) r[k] = numIn(o[k], LIM['H.' + k], r[k]);
  r.cup = +o.cup === 26 ? 26 : 35;
  for (const k of ['soft', 'push', 'zero']) r[k] = !!o[k];
  return r;
}
const DEFS = {
  fo: [true, false],
  bk: ['out', 'in'],
  bg: [false, true],
  sup: ['', 'z', 'p', 'n'],
  top: ['in', 'over'],
  bot: ['in', 'under'],
  dl: ['out', 'in'],
  db: ['out', 'in'],
  hs: ['', 'g', 'p'],
  sc: ['', 'y', 'n'],
  sd: ['', 'y', 'n']
};
// Cierre de las puertas (Sd) y base de los cajones (Kb), de un mueble a otro. Sin ajuste propio no se guarda nada
function copySd(to, from) {
  delete to.sd;
  if (['y', 'n'].includes(from.sd)) to.sd = from.sd;
}
function copyKb(to, from) {
  delete to.kb;
  delete to.kg;
  if (+from.kb > 0) to.kb = Math.round(clamp(+from.kb, LIM['S.kb']));
  if (from.kg) to.kg = true;
}
function cleanD(o) {
  const r = newG().def;
  if (!o || typeof o !== 'object') return r;
  for (const k in DEFS) if (DEFS[k].includes(o[k])) r[k] = o[k];
  for (const k of ['t', 'b', 'ph', 'W', 'H', 'D']) r[k] = Math.round(numIn(o[k], LIM['D.' + k], r[k]));
  if (+o.z > 0) r.z = Math.round(clamp(+o.z, LIM['D.z']));
  for (const k of ['cb', 'cf']) if (isId(o[k])) r[k] = String(o[k]);
  copyKb(r, o);
  return r;
}
// Pone en un mueble recién creado los valores del taller. Lo que distingue a cada modelo se respeta: un colgado no recibe zócalo y uno sin agarraderas sigue así
function withD(s, n) {
  const d = G.def,
    P = PRESETS[n] || {},
    has = k => Object.hasOwn(P, k);
  for (const k of ['t', 'b', 'bg', 'fo', 'bk', 'bot', 'dl', 'db', 'sc']) s[k] = d[k];
  copyKb(s, d);
  copySd(s, d);
  for (const k of ['top', 'hs']) if (!has(k)) s[k] = d[k];
  if (s.sk) s.top = 'in';
  if (s.hs === 'g' && s.top === 'over' && !s.sk) s.tv = true;
  for (const k of ['cb', 'cf']) if (d[k] && G.mats.some(m => m.id === d[k])) s[k] = d[k];
  if (s.z > 0) {
    if (d.z) s.z = d.z;
    if (d.sup === 'n') s.z = 0;
    else if (d.sup === 'p') {
      s.z = 0;
      s.pat = true;
      s.ph = d.ph;
      s.tot = s.H;
      fixH(s);
    }
  }
  return s;
}
const newS = n => withD(preset(n), n),
  setTot = s => {
    if (s.pat) {
      s.tot = s.H;
      fixH(s);
    }
  },
  hTot = s => s.H + (s.pat ? s.ph : 0);
function cleanG(o) {
  const r = newG();
  if (!o || typeof o !== 'object') return r;
  const ms = (Array.isArray(o.mats) ? o.mats : []).slice(0, 80).map(cleanM).filter(Boolean);
  if (ms.length) r.mats = ms;
  const hs = (Array.isArray(o.hinges) ? o.hinges : []).slice(0, 60).map(cleanH).filter(Boolean);
  if (hs.length) r.hinges = hs;
  else for (const h of r.hinges) h.price = numIn(o.pr?.h, LIM['H.price'], 0);
  for (const s of ['fondo', 'hw', 'cut', 'pr', 'biz'])
    for (const k in r[s]) {
      const l = LIM[`G.${s}.${k}`];
      if (l) r[s][k] = numIn(o[s]?.[k], l, r[s][k]);
      else if (k !== 'logo' && k !== 'door')
        r[s][k] = str(o[s]?.[k], k === 'info' || k === 'terms' || k === 'care' ? 800 : 120, r[s][k]);
    }
  if (o.hw && o.hw.rail === undefined && isFinite(o.hw.slide))
    r.hw.rail = +o.hw.slide === 26 ? 12.7 : r2(clamp(o.hw.slide / 2, [0, 40])); // antes se guardaba el descuento de los dos lados
  if (o.hw && isFinite(o.hw.gap)) for (const k of ['gapc', 'gapm']) if (o.hw[k] === undefined) r.hw[k] = r.hw.gap; // antes había una sola luz
  if (o.hw?.door === 'inset') r.hw.door = 'inset';
  const lg = o.biz?.logo;
  if (lg && isImg(lg.d) && lg.w > 0 && lg.h > 0) r.biz.logo = { d: lg.d, w: +lg.w, h: +lg.h };
  r.biz.wm = Math.round(r.biz.wm);
  r.off = (Array.isArray(o.off) ? o.off : [])
    .slice(0, 400)
    .filter(x => x && isId(x.id) && isId(x.mat) && x.l > 0 && x.a > 0 && x.t > 0)
    .map(x => ({ id: String(x.id), mat: String(x.mat), t: +x.t, l: +x.l, a: +x.a, q: Math.round(clamp(+x.q || 1, [1, 99])) }));
  r.man = { ed: cleanEd(o.man?.ed), off: mnL(o.man?.off) };
  r.def = cleanD(o.def);
  r.emp = (Array.isArray(o.emp) ? o.emp : []).slice(0, 100).map(cleanE).filter(Boolean);
  return r;
}
// Pasa lo guardado con la primera versión de la app (un mueble con sus propios ajustes).
function migrate(o) {
  const c = o.cur || {},
    g = newG();
  for (const m of g.mats) {
    m.SL = +c.SL || m.SL;
    m.SA = +c.SA || m.SA;
    m.price = +c.pr?.m || 0;
    if (c.veta === false) m.veta = false;
  }
  g.fondo = { SL: +c.SL || 2440, SA: +c.SA || 1830, price: +c.pr?.f || 0 };
  g.hw.gap = g.hw.gapc = g.hw.gapm = +c.gap || 3;
  for (const h of g.hinges) h.price = +c.pr?.h || 0;
  for (const k of ['kerf', 'trim', 'canto']) if (isFinite(c[k])) g.cut[k] = +c[k];
  for (const k of ['c', 's', 'j']) g.pr[k] = +c.pr?.[k] || 0;
  const pj = s => ({ name: s.name, items: [s] }),
    sv = {};
  for (const n in o.saved || {}) sv[n] = pj(o.saved[n]);
  return { J: c.cols ? pj(c) : null, G: g, saved: sv };
}
const newJ = (...it) => ({
  name: 'Proyecto nuevo',
  client: '',
  num: '',
  extra: 0,
  rt: null,
  mg: null,
  asg: [],
  wn: '',
  wc: false,
  items: it,
  cur: 0,
  frozen: null,
  key: uid(),
  upd: Date.now(),
  mn: cleanMn()
});
function store() {
  if (wk) {
    wkStore();
    return;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify({ J, G, saved }));
    full = false;
  } catch {
    full = true;
  }
}
function commit() {
  if (wk?.j && finger(J) !== wk.h) wkBack();
  let j = JSON.stringify(J);
  if (j !== hist[hi]) {
    if (hist.length) {
      J.upd = Date.now();
      delete J.demo;
      j = JSON.stringify(J);
    }
    hist = hist.slice(Math.max(0, hi - 60), hi + 1);
    hist.push(j);
    hi = hist.length - 1;
  }
  store();
  btns();
}
const btns = () => {
  $('undo').disabled = hi < 1;
  $('redo').disabled = hi >= hist.length - 1;
};
const cur = () => {
  sel.c = clamp(sel.c, [0, S.cols.length - 1]);
  const c = S.cols[sel.c];
  sel.z = clamp(sel.z, [0, c.zones.length - 1]);
  return [c, c.zones[sel.z]];
};
const zone = () => {
  cur();
  return R.cols[sel.c].zones[sel.z];
};
function refresh() {
  stopPlay();
  PID = [];
  SC = null;
  J.cur = clamp(J.cur, [0, J.items.length - 1]);
  J.items.forEach(fixB);
  S = J.items[J.cur];
  R = calc(S, G.hw, G.hinges);
  syncMon();
  wall();
  if (inR && !room()) inR = false;
  if (inRoom() && curU()?.id !== S.id) {
    const p = J.mon.pl.find(p => p.id === S.id);
    if (p) selU(pkey(p));
  }
  if (sst >= 0) sst = isSet() ? Math.min(sst, setSteps().length - 1) : -1;
  if (stp >= 0) stp = Math.min(stp, stepsOf(J.cur).length - 1);
  draw();
  if (is3) {
    settle();
    build3();
  }
  live();
}
function act(keep) {
  if (!keep) note = '';
  refresh();
  panel();
  commit();
}
const plan = () => {
  const Q = project(J, G),
    P = J.frozen ? J.frozen.P : planAll(Q, G, J.cm);
  return { Q, P, C: costs(J, G, Q, P) };
};

// ---------- Texturas ----------
const IMG = new Map(); // id -> {src,img}
// Veta dibujada: líneas de arriba abajo que casan al repetirse
const GRN = new Map();
function grainT(c) {
  if (GRN.has(c)) return GRN.get(c);
  const N = 512,
    v = document.createElement('canvas');
  v.width = v.height = N;
  const x = v.getContext('2d');
  x.fillStyle = c;
  x.fillRect(0, 0, N, N);
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const X = rnd() * N,
      A = 3 + rnd() * 9,
      f = 1 + ((rnd() * 2) | 0),
      h = rnd() * 6.283,
      A2 = rnd() * 4;
    x.strokeStyle = rnd() < 0.62 ? `rgba(40,20,5,${0.06 + rnd() * 0.13})` : `rgba(255,240,215,${0.05 + rnd() * 0.12})`;
    x.lineWidth = 1 + rnd() * rnd() * 9;
    for (const o of [-N, 0, N]) {
      x.beginPath();
      for (let y = 0; y <= N; y += 8) {
        const t = (y / N) * 6.283,
          q = X + o + A * Math.sin(f * t + h) + A2 * Math.sin(3 * t + h * 2);
        y ? x.lineTo(q, y) : x.moveTo(q, y);
      }
      x.stroke();
    }
  }
  const d = v.toDataURL('image/jpeg', 0.85);
  if (GRN.size > 30) GRN.clear();
  GRN.set(c, d);
  return d;
}
function syncTex() {
  const defs = $('defs');
  for (const m of G.mats) {
    const tx = m.tex || (m.veta ? grainT(m.color) : ''),
      o = IMG.get(m.id);
    if (o?.src === tx && o.tw === m.tw && o.th === m.th) continue;
    defs.querySelectorAll(`[data-m="${m.id}"]`).forEach(e => e.remove());
    if (!tx) {
      IMG.delete(m.id);
      continue;
    }
    let img = o?.src === tx ? o.img : null;
    if (!img) {
      img = new Image();
      img.onload = () => {
        if (is3) build3();
      };
      img.src = tx;
    }
    IMG.set(m.id, { src: tx, tw: m.tw, th: m.th, img });
    for (const g of ['y', 'x']) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'pattern'),
        i = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      p.id = `t-${m.id}-${g}`;
      p.dataset.m = m.id;
      p.dataset.g = g;
      p.setAttribute('patternUnits', 'userSpaceOnUse');
      p.setAttribute('width', m.tw);
      p.setAttribute('height', m.th);
      i.setAttribute('href', tx);
      i.setAttribute('width', m.tw);
      i.setAttribute('height', m.th);
      i.setAttribute('preserveAspectRatio', 'none');
      p.append(i);
      defs.append(p);
    }
  }
}
function loadImg(file) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file),
      i = new Image();
    i.onload = () => {
      URL.revokeObjectURL(u);
      ok(i);
    };
    i.onerror = () => {
      URL.revokeObjectURL(u);
      no();
    };
    i.src = u;
  });
}
function toJpeg(img, w, h, turn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, w, h);
  if (turn) {
    x.translate(w, 0);
    x.rotate(Math.PI / 2);
  }
  x.drawImage(img, 0, 0, turn ? h : w, turn ? w : h);
  return c.toDataURL('image/jpeg', 0.86);
}

const average = img => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data;
  return (
    '#' +
    [0, 1, 2]
      .map(i => {
        let s = 0;
        for (let j = i; j < d.length; j += 4) s += d[j];
        return Math.round(s / 1024)
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
};
