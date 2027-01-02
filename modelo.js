// Modelo del mueble, plano de corte y costos. Medidas en mm. No toca la página.
const mat = (id, name, color, veta) => ({ id, name, color, veta, tex: '', tw: 600, th: 600, SL: 2440, SA: 1830, price: 0 });
const newMats = () => [
  mat('blanco', 'Blanco', '#f7f6f2', false),
  mat('roble', 'Roble', '#d3a870', true),
  mat('nogal', 'Nogal', '#80543a', true),
  mat('grafito', 'Grafito', '#4a4d55', false),
  mat('gris', 'Gris claro', '#c5c7ca', false),
  mat('arena', 'Arena', '#dfcfb4', false),
  mat('salvia', 'Salvia', '#9db09a', false)
];
// Bisagras de cazoleta. zero = al abrir, la puerta despeja el hueco (cajones interiores sin suplemento); push = se abre empujando, sin agarradera
const hin = (id, name, ang, tmin, tmax, o) => ({
  id,
  name,
  ang,
  tmin,
  tmax,
  cup: 35,
  soft: false,
  push: false,
  zero: false,
  price: 0,
  ...o
});
const newHinges = () => [
  hin('std', 'Estándar 110°', 110, 15, 22),
  hin('soft', '110° con cierre suave', 110, 15, 22, { soft: true }),
  hin('push', '110° para abrir empujando', 110, 15, 22, { push: true }),
  hin('wide', 'Gran apertura 165°', 165, 15, 28, { soft: true, zero: true }),
  hin('thick', '95° para puerta gruesa', 95, 18, 30, { soft: true }),
  hin('mini', 'Mini, cazoleta de 26 mm', 95, 12, 18, { cup: 26 })
];
const MOUNT = {
  total: ['recta', 'codo 0, recubrimiento total'],
  medio: ['acodada', 'codo 9, recubrimiento medio'],
  interior: ['superacodada', 'codo 16 a 18, puerta interior']
};
const hingeIn = (H, id, def) => H.find(h => h.id === id) || H.find(h => h.id === def) || H[0];
const newG = () => ({
  hinges: newHinges(),
  mats: newMats(),
  fondo: { SL: 2440, SA: 1830, price: 0 },
  def: {
    t: 18,
    b: 3,
    bg: false,
    fo: true,
    bk: 'out',
    cb: '',
    cf: '',
    sup: '',
    z: null,
    ph: 100,
    top: 'in',
    bot: 'in',
    dl: 'out',
    db: 'out',
    hs: '',
    sc: '',
    sd: '',
    W: 900,
    H: 900,
    D: 450
  }, // valores de los proyectos nuevos; '' y null: los de cada modelo
  hw: {
    rail: 12.7,
    rear: 10,
    lens: '250, 300, 350, 400, 450, 500, 550',
    door: 'over',
    gap: 3,
    gapc: 3,
    gapm: 3,
    shelf: 2,
    back: 20,
    sup: 1,
    hinge: 'std'
  },
  cut: { kerf: 4, trim: 10, canto: 0, minL: 400, minA: 200 },
  off: [],
  emp: [],
  pr: { c: 0, s: 0, j: 0, e: 0, l: 0, b: 0, r: 0, p: 0, x: 0 },
  biz: {
    name: '',
    info: '',
    logo: null,
    wm: 2,
    cur: '',
    rate: 0,
    margin: 30,
    taxn: 'IVA',
    tax: 0,
    valid: 15,
    terms: '',
    care: ''
  },
  man: { ed: {}, off: [] } // cambios del manual de cuidado para todos los proyectos
});
const Z = (k, o) => ({
  k,
  h: 0,
  s: 0,
  n: 3,
  d: 1,
  side: 'l',
  rod: false,
  i: 0,
  ih: 0,
  sp: [],
  hg: '',
  hn: 0,
  dir: 'side',
  rw: 0,
  to: '',
  tp: '',
  ty: 0,
  tq: '',
  tx: 0,
  ...o
});
const BASE = {
  name: '',
  q: 1,
  hrs: 0,
  W: 900,
  H: 900,
  D: 450,
  t: 18,
  b: 3,
  z: 70,
  cb: 'blanco',
  cf: 'roble',
  vg: '',
  gd: 0,
  gc: 0,
  gm: 0,
  top: 'in',
  bot: 'in',
  dl: 'out',
  db: 'out',
  dr: 8,
  fo: true,
  bk: 'out',
  bg: false,
  dpos: '',
  pat: false,
  ph: 100,
  tot: 0,
  pn: 0,
  ps: 4,
  ll: false,
  lr: false,
  lt: false,
  lb: false,
  lc: true,
  cl: '',
  bs: '',
  bw: 0,
  sk: false,
  skw: 550,
  skd: 400,
  skh: 200,
  skx: 0,
  skn: 1,
  skm: 's',
  skf: true,
  skt: 'r',
  skb: true,
  skp: 0,
  xp: [],
  sc: '',
  hs: '',
  hg: 35,
  hb: '',
  tv: false,
  cols: []
}; // hs: '' agarradera | g hueco para la mano | p al empujar; tv: techo hasta la cara de los frentes
const PRESETS = {
  Ropero: {
    W: 1800,
    H: 2100,
    D: 580,
    cols: [
      { w: 0, zones: [Z('open', { h: 300 }), Z('door', { d: 2, rod: true, i: 2 })] },
      { w: 0, zones: [Z('open', { h: 300 }), Z('door', { d: 2, s: 3 }), Z('drawer', { h: 480, n: 2 })] }
    ]
  },
  Cómoda: { W: 1000, H: 850, D: 450, cols: [{ w: 0, zones: [Z('drawer', { n: 4 })] }] },
  'Cómoda sin agarraderas': {
    W: 800,
    H: 800,
    D: 450,
    cf: 'blanco',
    top: 'over',
    hs: 'g',
    tv: true,
    cols: [{ w: 0, zones: [Z('drawer', { n: 3 })] }]
  },
  Estante: { W: 800, H: 1800, D: 300, cb: 'roble', cols: [{ w: 0, zones: [Z('open', { s: 4 })] }] },
  'Bajo de cocina': {
    W: 800,
    H: 860,
    D: 560,
    z: 100,
    cf: 'grafito',
    cols: [{ w: 0, zones: [Z('drawer', { h: 160, n: 1 }), Z('door', { d: 2, s: 1 })] }]
  },
  'Mueble para tarja': {
    W: 900,
    H: 860,
    D: 560,
    z: 100,
    cf: 'grafito',
    sk: true,
    cols: [{ w: 0, zones: [Z('drawer', { h: 160, n: 1, ff: true }), Z('door', { d: 2 })] }]
  },
  Alacena: { W: 800, H: 700, D: 320, z: 0, cf: 'grafito', cols: [{ w: 0, zones: [Z('door', { d: 2, s: 1 })] }] },
  'Mueble de TV': {
    W: 1600,
    H: 500,
    D: 400,
    cols: [
      { w: 400, zones: [Z('door')] },
      { w: 0, zones: [Z('open', { s: 1 })] },
      { w: 400, zones: [Z('door', { side: 'r' })] }
    ]
  },
  Velador: { W: 450, H: 550, D: 400, cols: [{ w: 0, zones: [Z('open'), Z('drawer', { h: 320, n: 2 })] }] }
};
const preset = n => structuredClone({ ...BASE, name: n, ...PRESETS[n] });
const lensOf = C =>
  String(C.lens)
    .split(/[^\d]+/)
    .map(Number)
    .filter(v => v >= 100 && v <= 1200)
    .sort((a, b) => b - a);

// Reparte un total entre partes fijas (>0) y automáticas (0); si todas son fijas, la última absorbe la diferencia.
function share(total, vals) {
  const v = vals.slice();
  let auto = v.map((x, i) => (x > 0 ? -1 : i)).filter(i => i >= 0);
  if (!auto.length) {
    auto = [v.length - 1];
    v[v.length - 1] = 0;
  }
  let rest = total - v.reduce((a, x) => a + x, 0);
  const each = Math.floor(rest / auto.length);
  auto.forEach((i, j) => {
    v[i] = j === auto.length - 1 ? rest : each;
    rest -= each;
  });
  return v;
}
// S = mueble, C = herrajes del taller. g en cada caja = eje de la veta.
// Alturas de las bisagras desde el borde inferior de la hoja: a 100 mm de los extremos y el resto repartido,
// corridas lo justo para no chocar con repisas ni correderas. Devuelve null donde no hay sitio.
function hingePos(lh, n, busy) {
  const e = Math.min(100, Math.round(lh * 0.25)),
    out = [],
    free = p =>
      p >= Math.min(60, e) &&
      p <= lh - Math.min(60, e) &&
      busy.every(([a, b]) => p < a - 30 || p > b + 30) &&
      out.every(o => o === null || Math.abs(o - p) >= 80);
  for (let i = 0; i < n; i++) {
    const w = Math.round(e + (lh - 2 * e) * (n > 1 ? i / (n - 1) : 0.5));
    let r = null;
    for (let k = 0; k <= 250 && r === null; k += 1)
      for (const p of i * 2 < n ? [w + k, w - k] : [w - k, w + k])
        if (free(p)) {
          r = p;
          break;
        }
    out.push(r);
  }
  return out;
}
// Agarradera vista de frente. tr = {o: v|h, p: t|m|b, y: mm desde abajo, q: l|c|r, x: mm desde el canto que se abre (puertas de lado) o desde la izquierda}
function handle(b, H) {
  const r = b.tr || {},
    o = r.o || (b.door ? 'v' : 'h'),
    v = o === 'v',
    len = v ? Math.min(160, b.h * 0.4) : Math.min(180, b.w * 0.4),
    w = v ? 12 : len,
    h = v ? len : 12,
    fit = (c, a, b) => (b < a ? (a + b) / 2 : Math.max(a, Math.min(b, c))),
    my = Math.min(40, b.h * 0.2),
    mx = Math.min(40, b.w * 0.2);
  let cx = b.door ? (v ? 38 : len / 2 + 32) : b.w / 2,
    cy = b.flap
      ? b.flap > 0
        ? Math.min(32, b.h * 0.2) + h / 2
        : b.h - h / 2 - Math.min(32, b.h * 0.2)
      : b.door
        ? b.h > 1200
          ? Math.max(40, Math.min(b.h - h - 40, 1000 - h / 2 - b.y)) + h / 2
          : b.y + b.h / 2 > H * 0.5
            ? 40 + h / 2
            : b.h - 40 - h / 2
        : b.h / 2;
  const X = [w / 2 + 10, b.w - w / 2 - 10],
    Y = [h / 2 + 10, b.h - h / 2 - 10];
  if (r.x) cx = r.x;
  else if (!b.door && r.q) cx = r.q === 'l' ? mx + w / 2 : r.q === 'r' ? b.w - mx - w / 2 : b.w / 2;
  if (r.x || r.q || r.o) cx = fit(cx, ...X);
  if (r.y) cy = r.y;
  else if (r.p) cy = r.p === 'b' ? my + h / 2 : r.p === 't' ? b.h - my - h / 2 : b.h / 2;
  if (r.y || r.p || r.o) cy = fit(cy, ...Y);
  const a = b.door > 0 ? b.w - cx : cx;
  return { x: b.x + a - w / 2, y: b.y + cy - h / 2, w, h, cx, cy, X, Y, o };
}
const handleAt = (b, H) => {
  const h = handle(b, H);
  return `centro a ${Math.round(h.cx)} mm del ${b.door ? 'canto que se abre' : 'borde izquierdo'} y ${Math.round(h.cy)} mm del borde de abajo`;
};
// Forro de arriba encima de los laterales del forro (lto) o entre ellos
const ltOver = S => !!(S.lt && S.lto && (S.ll || S.lr));
// Forro de abajo: solo si el piso queda libre, es decir, sin zócalo
const lbOn = S => !!S.lb && (S.pat || !S.z);
// El techo tapa el costado d (l o r): S.top = in, ninguno; over, los dos; l o r, solo ese
// Espesor del fondo: con bg es otra hoja de la melamina del cuerpo. S.b sigue siendo el de la base de los cajones
const bfOf = S => (S.bg ? S.t : S.b);
// Base de los cajones: kg = de la melamina del cuerpo; kb = espesor propio en mm; sin ellos, el mismo tablero delgado del fondo
const kbOf = S => (S.kg ? S.t : S.kb ? Math.min(25, Math.max(3, S.kb)) : S.b),
  kbThick = S => !!(S.kg || S.kb) && kbOf(S) >= 12; // gruesa: va atornillada, sin ranura
const topOn = (S, d) => S.top === 'over' || S.top === d;
// ---------- Tarja ----------
// Con una sola columna, el techo puede ser dos amarres de canto; con varias, va completo y con hueco
const railOn = S => !!S.sk && S.skt !== 'c' && S.cols.length === 1,
  noTop = S => (railOn(S) && S.top !== 'in' ? { ...S, top: 'in' } : S),
  RAIL = 70;
// Medidas y sitio de la tarja. cols = columnas ya calculadas {x,w}; za y zb = de dónde a dónde puede ir la tina
function sinkAt(S, cols, za, zb) {
  const c = cols.reduce((a, b) => (b.w > a.w + 0.5 ? b : a)),
    x = S.skx || Math.round(c.x + c.w / 2),
    y1 = S.H + (S.lt ? S.t : 0),
    bw = S.skw - 40,
    bd = S.skd - 40;
  const z = Math.max(za, Math.min(S.D - 70 - bd - 20, zb - bd)),
    cw = S.skm === 'e' ? S.skw + 10 : S.skw - 20,
    cd = S.skm === 'e' ? S.skd + 10 : S.skd - 20;
  return {
    x,
    y1,
    yb: y1 - S.skh,
    bw,
    bd,
    z,
    cw,
    cd,
    c: cols.find(c => x >= c.x && x <= c.x + c.w) || c,
    cz: z + bd / 2 - cd / 2
  };
}
function sinkBoxes(S, k) {
  let sk = 1;
  const L = [],
    m = (x, y, z, w, h, d, c = '#b9c0ca') => L.push({ x, y, z, w, h, d, g: 'x', color: c, sk }),
    x0 = k.x - k.bw / 2,
    z0 = k.z,
    e = 6,
    r = S.skm === 'e' ? 6 : 20,
    Y = k.y1;
  m(x0, k.yb, z0, k.bw, 4, k.bd, '#a7afba');
  m(x0, k.yb, z0, e, S.skh, k.bd);
  m(x0 + k.bw - e, k.yb, z0, e, S.skh, k.bd);
  m(x0, k.yb, z0, k.bw, S.skh, e);
  m(x0, k.yb, z0 + k.bd - e, k.bw, S.skh, e);
  if (S.skn === 2) m(k.x - 10, k.yb, z0, 20, S.skh - 12, k.bd);
  for (const d of S.skn === 2 ? [-k.bw / 4, k.bw / 4] : [0]) m(k.x + d - 40, k.yb + 4, z0 + k.bd / 2 - 40, 80, 3, 80, '#5d6673');
  m(x0 - r, Y, z0 - r, k.bw + 2 * r, 4, r, '#d3d9e1');
  m(x0 - r, Y, z0 + k.bd, k.bw + 2 * r, 4, r, '#d3d9e1');
  m(x0 - r, Y, z0, r, 4, k.bd, '#d3d9e1');
  m(x0 + k.bw, Y, z0, r, 4, k.bd, '#d3d9e1');
  if (S.skf) {
    sk = 2;
    const c = '#8d96a3',
      zf = Math.max(20, z0 - r - 34);
    m(k.x - 24, Y, zf - 24, 48, 10, 48, c);
    m(k.x - 11, Y + 10, zf - 11, 22, 270, 22, c);
    m(k.x - 10, Y + 262, zf + 11, 20, 18, Math.min(200, k.bd * 0.5 + 30), c);
    m(k.x - 9, Y + 232, zf + Math.min(200, k.bd * 0.5 + 30) - 8, 18, 30, 18, c);
    m(k.x + 11, Y + 40, zf - 7, 40, 14, 14, c);
  }
  return L;
}
// Parte una pieza con hueco en las cuatro que lo rodean, solo para dibujarla. ho = hueco; en piezas acostadas usa x y z, en las de pie x e y
function holed(b) {
  const o = b.ho;
  if (!o) return [b];
  const [v, d] = o.z !== undefined ? ['z', 'd'] : ['y', 'h'],
    x1 = Math.max(b.x, o.x),
    x2 = Math.min(b.x + b.w, o.x + o.w),
    v1 = Math.max(b[v], o[v]),
    v2 = Math.min(b[v] + b[d], o[v] + o[d]);
  if (x2 <= x1 || v2 <= v1) return [b];
  return [
    { x: b.x, w: x1 - b.x },
    { x: x2, w: b.x + b.w - x2 },
    { x: x1, w: x2 - x1, [v]: b[v], [d]: v1 - b[v] },
    { x: x1, w: x2 - x1, [v]: v2, [d]: b[v] + b[d] - v2 }
  ]
    .filter(q => q.w > 0.5 && (q[d] ?? 1) > 0.5)
    .map(q => ({ ...b, ...q }));
}
// Veta de puertas y frentes. S.vg: '' = puertas vertical, cajones y abatibles horizontal; v = todo vertical; h = todo horizontal
// ---------- Piezas a medida ----------
// S.xp = [{n, o: h repisa | v panel de costado | f panel de frente, x, y, z, w, h, d, m: melamina, c: canto, gr: veta girada, nt: nota, rf: medidas del mueble al guardarla, an: a qué se pega en x, y, z}]
// Si el mueble cambia de medidas: l = se queda, r = se mueve con el lado de allá, s = se estira
function xpEff(p, S) {
  const b = { x: p.x, y: p.y, z: p.z, w: p.o === 'v' ? S.t : p.w, h: p.o === 'h' ? S.t : p.h, d: p.o === 'f' ? S.t : p.d };
  if (p.rf)
    [
      ['x', 'w', S.W],
      ['y', 'h', S.H],
      ['z', 'd', S.D]
    ].forEach(([a, n, T], i) => {
      const k = T - p.rf[i];
      if (!k) return;
      if (p.an[i] === 's') b[n] = Math.max(30, b[n] + k);
      else if (p.an[i] === 'r') b[a] += k;
    });
  return b;
}
// Deja escritas las medidas actuales y anota a qué queda pegada
function xpBake(S) {
  const t = S.t,
    z = S.pat ? 0 : S.z;
  for (const p of S.xp || []) {
    const b = xpEff(p, S);
    for (const k of 'xyzwhd') if ({ w: 'v', h: 'h', d: 'f' }[k] !== p.o) p[k] = Math.round(b[k]);
    p.rf = [S.W, S.H, S.D];
    p.an = [
      ['x', 'w', S.W, t, t, 'v'],
      ['y', 'h', S.H, z + t, t, 'h'],
      ['z', 'd', S.D, t, t + 22, 'f']
    ]
      .map(([a, n, T, lo, hi, o]) => {
        const e = b[a] + b[n] >= T - hi - 1;
        return e && p.o !== o && b[a] <= lo + 1 ? 's' : e ? 'r' : 'l';
      })
      .join('');
  }
}
// Sin agarradera, de empujar: si la puerta no tiene bisagra propia usa la primera del taller que se abre empujando
// Cada espacio puede abrirse a su manera: os = a (agarradera) | g | p, ob = t | b, oh = alto del hueco. Sin ellos, vale lo del mueble
const opOf = (S, q) => (q?.os ? (q.os === 'a' ? '' : q.os) : S.hs),
  hbOf = (S, q) => (q?.ob ? (q.ob === 'b' ? 'b' : '') : S.hb || ''),
  ghOf = (S, q) => (q?.oh > 0 ? Math.min(50, Math.max(20, q.oh)) : S.hg || 35);
const zsOf = S => S.cols.flatMap(c => c.zones),
  anyG = S => (zsOf(S).some(q => q.os) ? zsOf(S).some(q => q.k !== 'open' && opOf(S, q) === 'g') : S.hs === 'g');
// Cierre de las puertas: S.sd = y suave | n normal | '' el de la bisagra del taller. softH busca una bisagra de ese tipo que sirva para el espesor; si la del taller ya lo es, ''
const softH = (S, H, def, soft) => {
  const d = hingeIn(H, '', def),
    ok = h => !!h.soft === soft && !h.push;
  return ok(d) ? '' : (H.find(h => ok(h) && S.t >= h.tmin && S.t <= h.tmax) || H.find(ok))?.id || '';
};
// Bisagra de una puerta: la suya; si se abre al empujar, una con pulsador; si no, la del cierre elegido. '' = la del taller
const pushH = (S, q, H, def) =>
    q.hg || (opOf(S, q) === 'p' ? H.find(h => h.push)?.id || '' : S.sd ? softH(S, H, def, S.sd === 'y') : ''),
  HB = 25; // HB: lo que la tira queda metida detrás de los frentes, para los dedos
const roofV = S => !!S.tv && anyG(S) && S.top === 'over' && !S.sk; // el techo sale hasta la cara de los frentes
function calc(S, C, HL = newHinges()) {
  S = noTop(S);
  const ra = railOn(S),
    notes = {},
    hG = anyG(S);
  // Dónde lleva el hueco cada espacio: t arriba, b abajo, '' sin hueco. Una puerta alta no se alcanza por arriba: se abre al empujar
  const gpos = (q, h) =>
    !q || q.k === 'open' || opOf(S, q) !== 'g' || (q.k === 'door' && hingeIn(HL, q.hg, C.hinge).push)
      ? ''
      : q.k === 'drawer' || q.dir === 'down'
        ? 't'
        : q.dir === 'up'
          ? 'b'
          : h > 1200
            ? ''
            : q.i || hbOf(S, q) !== 'b'
              ? 't'
              : 'b';
  const vV = S.vg === 'v',
    vH = S.vg === 'h';
  const { W, H, D, t } = S,
    bt = kbOf(S),
    fo = S.fo !== false,
    bkIn = fo && S.bk === 'in',
    b = fo ? bfOf(S) : 0,
    bm = S.bg ? S.cb : 'fondo',
    zo = bkIn ? 0 : b,
    z = S.pat ? 0 : S.z,
    gd = S.gd || C.gap,
    gc = S.gc || C.gapc,
    gm = S.gm || C.gapm,
    parts = [],
    boxes = [],
    cols = [],
    warn = [],
    err = [],
    doors = [],
    lens = lensOf(C),
    inset = (S.dpos || C.door) === 'inset',
    ins = inset ? t : 0;
  // b = lo que ocupa el fondo del mueble: ahí empiezan repisas y divisiones. zo = donde empiezan costados, techo y piso: detrás del todo si el fondo va por dentro
  const dep = D - b,
    dpo = D - zo,
    Hi = H - z - 2 * t,
    y0 = z + t,
    hw = { leg: 0, ls: 0, hinge: 0, ht: {}, slide: {}, pin: 0, screw: 0, pull: 0, push: 0, lift: 0, stay: 0, rod: 0 },
    minLen = lens[lens.length - 1] || 250;
  // el = cantos en los lados largos, ea = cantos en los lados anchos
  const part = (name, L, A, m, el = 0, ea = 0, q = 1) => {
    if (!q) return;
    L = Math.round(L);
    A = Math.round(A);
    const k = [name, L, A, m, el, ea].join('|');
    const p = parts.find(p => p.k === k);
    p ? (p.q += q) : parts.push({ k, name, L, A, mat: m, el, ea, q });
    return k;
  };
  let pk, pk2;
  const box = (x, y, zz, w, h, d, m, g, o) => boxes.push({ x, y, z: zz, w, h, d, mat: m, g, ...o });
  // Techo entre los costados, o encima de ellos: entonces los costados se acortan un espesor y la altura total no cambia
  const oL = topOn(S, 'l'),
    oR = topOn(S, 'r'),
    nT = +oL + +oR,
    under = S.bot === 'under',
    sy = under ? z + t : 0,
    sL = H - sy - (oL ? t : 0),
    sR = H - sy - (oR ? t : 0);
  // Base debajo de los costados: pasa de lado a lado, los costados se apoyan en ella y el zócalo se vuelve un marco
  // sp = grupo para los pasos de armado; k = pieza de la lista de cortes
  if (oL === oR) pk = pk2 = part('Lateral', sL, dpo, S.cb, 1, oL ? 0 : 1, 2);
  else {
    pk = part('Lateral izquierdo', sL, dpo, S.cb, 1, oL ? 0 : 1);
    pk2 = part('Lateral derecho', sR, dpo, S.cb, 1, oR ? 0 : 1);
  }
  box(0, sy, zo, t, sL, dpo, 'b', 'y', { sp: 'L', k: pk });
  box(W - t, sy, zo, t, sR, dpo, 'b', 'y', { sp: 'R', k: pk2 });
  const tv = roofV(S) && !inset ? t + 1 : 0,
    wT = W - (2 - nT) * t,
    wP = under ? W : W - 2 * t;
  if (ra) {
    for (const [n, zz] of [
      ['Amarre delantero', D - ins - t - (hG ? HB : 0)],
      ['Amarre trasero', bkIn ? b : zo]
    ]) {
      pk = part('Amarre de techo', W - 2 * t, RAIL, S.cb, 1, 0);
      box(t, H - RAIL, zz, W - 2 * t, RAIL, t, 'b', 'x', { sp: 'T', k: pk, ar: n });
    }
    pk2 = part('Piso', wP, dpo, S.cb, 1, under ? 2 : 0);
  } else if (S.sk || tv || nT !== (under ? 2 : 0)) {
    pk = part('Techo', wT, dpo + tv, S.cb, 1, nT);
    pk2 = part('Piso', wP, dpo, S.cb, 1, under ? 2 : 0);
  } else pk = pk2 = part('Techo y piso', wT, dpo, S.cb, 1, nT, 2);
  const kT = pk;
  if (!ra) box(oL ? 0 : t, H - t, zo, wT, t, dpo + tv, 'b', 'x', { sp: 'T', k: pk });
  box(under ? 0 : t, z, zo, wP, t, dpo, 'b', 'x', { sp: 'P', k: pk2 });
  hw.screw += 8;
  // Forro: hojas aparte, atornilladas por fuera del cuerpo. Con lc llegan hasta la cara de las puertas y tapan su canto
  const cov = S.lc && !inset && S.cols.some(c => c.zones.some(q => q.k !== 'open')),
    ld = cov ? D + 1 + t : D,
    cl = S.cl || S.cf,
    ext = { x0: S.ll ? -t : 0, x1: W + (S.lr ? t : 0), y1: H + (S.lt ? t : 0), d: Math.max(ld, D + tv) },
    lOv = ltOver(S),
    lh = lOv ? H : ext.y1, // hasta dónde suben los laterales del forro
    lb = lbOn(S) ? t : 0; // lb: lo que el forro de abajo levanta el cuerpo; queda en y negativa, como las patas
  for (const [on, x] of [
    [S.ll, -t],
    [S.lr, W]
  ])
    if (on) {
      pk = part('Forro lateral', lh + lb, ld, cl, 1, lOv ? 0 : 1);
      box(x, -lb, 0, t, lh + lb, ld, 'l', 'y', { sp: 'X', k: pk });
      hw.screw += 2 * (Math.ceil(H / 600) + 1);
    }
  if (S.lt) {
    const x0 = lOv ? ext.x0 : 0,
      w = lOv ? ext.x1 - ext.x0 : W;
    pk = part('Forro superior', w, ld, cl, 1, lOv ? 2 : +!S.ll + +!S.lr);
    box(x0, H, 0, w, t, ld, 'l', 'x', { sp: 'X', k: pk });
    hw.screw += 2 * (Math.ceil(W / 600) + 1);
  }
  // Frente ciego: hoja fija que tapa bw mm de un lado. La puerta de esa columna empieza después
  const bl = S.bs ? Math.max(0, Math.min(S.bw, W - 2 * t - 150)) : 0,
    blL = S.bs === 'l' ? bl : 0,
    blR = S.bs === 'r' ? bl : 0;
  if (bl > t + 20) {
    const g = gd / 2,
      w = inset ? bl - t - g - 1 : bl - g,
      h = inset ? Hi - 2 : H - z - (tv ? t + gd : 0),
      yy = inset ? y0 + 1 : z;
    pk = vH ? part('Frente ciego', w, h, S.cf, 0, 1) : part('Frente ciego', h, w, S.cf, 1, 0);
    box(blL ? (inset ? t + 1 : 0) : W - bl + g, yy, inset ? D - t : D + 1, w, h, t, 'l', vH ? 'x' : 'y', {
      sp: 'X',
      k: pk,
      bf: 1
    });
    hw.screw += 6;
    ext.d = Math.max(ext.d, inset ? D : D + 1 + t);
  }
  if (lb) {
    pk = part('Forro inferior', W, ld, cl, 1, +!S.ll + +!S.lr);
    box(0, -t, 0, W, t, ld, 'l', 'x', { sp: 'X', k: pk });
    hw.screw += 2 * (Math.ceil(W / 600) + 1);
  }
  const zd = D - 2 * t - 20 - zo; // largo de los travesaños, entre el zócalo de delante y el de atrás
  if (z > 0 && under) {
    pk = part('Zócalo', W, z, S.cb, 1, 2);
    box(0, 0, D - t - 20, W, z, t, 'b', 'x', { sp: 'Z', k: pk });
    if (zd >= 40) {
      const n = Math.max(2, Math.ceil(W / 900) + 1);
      pk = part('Travesaño de zócalo', zd, z, S.cb, 0, 0, n);
      for (let i = 0; i < n; i++) box((i * (W - t)) / (n - 1), 0, zo + t, t, z, zd, 'b', 'z', { sp: 'Z', k: pk, tz: 1 });
      pk = part('Zócalo trasero', W, z, S.cb, 0, 0);
      box(0, 0, zo, W, z, t, 'b', 'x', { sp: 'Z', k: pk, tz: 2 });
      hw.screw += n * 6;
    }
  } else if (z > 0) {
    pk = part('Zócalo', W - 2 * t, z, S.cb, 1, 0);
    box(t, 0, D - t - 20, W - 2 * t, z, t, 'b', 'x', { sp: 'Z', k: pk });
    hw.screw += 4;
  }
  if (bkIn) {
    pk = part('Fondo', Hi - 2, W - 2 * t - 2, bm);
    box(t + 1, y0 + 1, 0, W - 2 * t - 2, Hi - 2, b, 'k', 'y', { sp: 'F', k: pk });
  } // 1 mm de holgura por lado
  else if (fo) {
    pk = part('Fondo', H - z - 4, W - 4, bm);
    box(2, z + 2, 0, W - 4, H - z - 4, b, 'k', 'y', { sp: 'F', k: pk });
  }
  if (fo) {
    if (S.bg) hw.screw += Math.ceil((2 * (W + Hi)) / 250);
  } else warn.push('Sin fondo, el mueble puede descuadrarse. Fíjalo bien a la pared o refuérzalo con escuadras.');
  // Caja de cajón: x,y = esquina exterior de la caja; zf = cara interior del frente
  // dp = pieza de la caja: L y R laterales, F frente, B trasera, K base, N frente de cajón interior
  const dIn = S.dl === 'in',
    bIn = S.db === 'in',
    rn = bIn && !kbThick(S) ? Math.min(S.dr, Math.floor(t / 2)) : 0,
    lift = bIn ? 0 : Math.max(0, bt - 10),
    dT = [dIn ? 0 : t, dIn ? t : 0]; // laterales por dentro: el frente y la trasera pasan de lado a lado. rn = ranura
  // lift: con una base externa gruesa, la caja sube para no rozar lo que tiene debajo
  const drawer = (x, y, zf, bw, bh, sl, n, o, K) => {
    const a = { ...o, sp: 'D', k: K[0] },
      c = { ...o, sp: 'D', k: K[1] },
      [ix, iz] = dT;
    box(x, y, zf - sl + iz, t, bh, sl - 2 * iz, 'b', 'z', { ...a, dp: 'L' });
    box(x + bw - t, y, zf - sl + iz, t, bh, sl - 2 * iz, 'b', 'z', { ...a, dp: 'R' });
    box(x + ix, y, zf - sl, bw - 2 * ix, bh, t, 'b', 'x', { ...c, dp: 'B' });
    box(x + ix, y, zf - t, bw - 2 * ix, bh, t, 'b', 'x', { ...c, dp: 'F' });
    if (bIn)
      box(x + t - rn, y + 10, zf - sl + t - rn, bw - 2 * t + 2 * rn, bt, sl - 2 * t + 2 * rn, 'k', 'x', {
        ...o,
        sp: 'D',
        k: K[2],
        dp: 'K'
      });
    else box(x, y - bt, zf - sl, bw, bt, sl, 'k', 'x', { ...o, sp: 'D', k: K[2], dp: 'K' });
  };
  const drawerParts = (bw, bh, sl, n) => {
    const [ix, iz] = dT,
      K = [
        part('Lateral de cajón', sl - 2 * iz, bh, S.cb, 1, 0, 2 * n),
        part('Frente y trasera de caja', bw - 2 * ix, bh, S.cb, 1, 0, 2 * n),
        bIn
          ? part('Base de cajón', bw - 2 * t + 2 * rn, sl - 2 * t + 2 * rn, S.kg ? S.cb : 'fondo', 0, 0, n)
          : part('Base de cajón', bw, sl, S.kg ? S.cb : 'fondo', 0, 0, n)
      ];
    if (S.kb && !S.kg) parts.find(p => p.k === K[2]).th = bt;
    hw.slide[sl] = (hw.slide[sl] || 0) + n;
    hw.screw += (kbThick(S) ? 20 : 12) * n;
    return K;
  };
  // Patas: levantan el cuerpo sin cambiar ninguna pieza. Dos filas, una pata cada 900 mm como máximo; y < 0 porque van por debajo
  const legs = [],
    ph = S.pat ? S.ph : 0,
    lg = ph + lb; // lg: lo que queda entre el piso y el cuerpo
  if (ph) {
    const n = S.pn || 2 * (Math.ceil(W / 900) + 1),
      x0 = t + 15,
      x1 = W - t - 65,
      row = (m, zz) => {
        for (let i = 0; i < m; i++)
          legs.push({
            x: m > 1 ? x0 + (i * (x1 - x0)) / (m - 1) : W / 2 - 25,
            y: -lg,
            z: zz,
            w: 50,
            h: ph,
            d: 50,
            g: 'y',
            mat: 'p',
            sp: 'Y'
          });
      };
    row(Math.ceil(n / 2), D - 90);
    row(Math.floor(n / 2), zo + 30);
    hw.leg = n;
    hw.ls = n * S.ps;
    if (n < 4) warn.push(`Con ${n} pata${n > 1 ? 's' : ''} el mueble puede quedar inestable. Lo habitual es usar 4 o más.`);
  }
  const nc = S.cols.length,
    ws = share(
      W - 2 * t - (nc - 1) * t,
      S.cols.map(c => c.w)
    );
  let x = t;
  const hsAll = S.cols.map(c =>
    share(
      Hi - (c.zones.length - 1) * t,
      c.zones.map(q => q.h)
    )
  );
  // ¿Hay en la columna ci una puerta o cajón a la altura [lo,hi]? Abiertos llegan hasta la división y no dejan sitio a la hoja vecina
  const frontAt = (ci, lo, hi) => {
    let tp = y0 + Hi;
    return !!S.cols[ci]?.zones.some((q, k) => {
      const a = tp - hsAll[ci][k],
        b = tp;
      tp = a - t;
      return q.k !== 'open' && a < hi && b > lo;
    });
  };
  S.cols.forEach((c, ci) => {
    const w = ws[ci],
      nz = c.zones.length,
      hs = hsAll[ci],
      zs = [],
      bh0 = (blL && !ci) || (blR && ci === nc - 1);
    if (bh0 && bl > w + t)
      err.push(`Columna ${ci + 1}: el frente ciego (${bl} mm) es más ancho que la columna. Ensánchala o quita la división.`);
    if (w < 100) err.push(`La columna ${ci + 1} queda de ${w} mm. Reduce columnas o ensancha el mueble.`);
    let top = y0 + Hi;
    c.zones.forEach((q, zi) => {
      const hG = opOf(S, q) === 'g',
        hP = opOf(S, q) === 'p',
        GP = ghOf(S, q),
        h = hs[zi],
        y = top - h,
        at = `Columna ${ci + 1}, espacio ${zi + 1}`;
      zs.push({ x, y, w, h });
      if (h < 60) err.push(`${at}: queda de ${h} mm de alto. Baja la altura de los otros espacios.`);
      if (zi < nz - 1 && !(S.sk && q.k === 'drawer' && q.ff)) {
        pk = part('Repisa fija', w, dep, S.cb, 1, 0);
        box(x, y - t, b, w, t, dep, 'b', 'x', { sp: 'S' + ci, k: pk });
        hw.screw += 4;
      }
      // Hueco que cubre el frente: por fuera del cuerpo, o dentro de él
      // Luces: g = la propia (puertas o cajones), a los lados y en los bordes; ht y hb = la de arriba y la de abajo, según el frente vecino
      const g = q.k === 'drawer' ? gc : gd,
        joint = o => (inset || !o || o.k === 'open' ? g : o.k === q.k ? g : gm),
        ht = joint(c.zones[zi - 1]),
        hb = joint(c.zones[zi + 1]);
      const gl = cov && S.ll && !ci ? g / 2 : 0,
        gr = cov && S.lr && ci === nc - 1 ? g / 2 : 0,
        gt = cov && S.lt && !zi ? g / 2 : 0,
        gb = cov && lb && zi === nz - 1 ? g / 2 : 0; // junto al forro se deja la luz completa
      if (bh0 && (q.k === 'drawer' || (q.k === 'door' && q.i)))
        err.push(`${at}: detrás del frente ciego no salen los cajones. Usa una puerta con repisas.`);
      let X0 = Math.max(inset ? x + g / 2 : x - (ci ? t / 2 : t) + gl, ci ? -1e9 : blL),
        X1 = Math.min(inset ? x + w - g / 2 : x + w + (ci < nc - 1 ? t / 2 : t) - gr, ci === nc - 1 && blR ? W - blR : 1e9),
        Y0 = inset ? y + g / 2 : y - (zi < nz - 1 ? t / 2 : t) + gb,
        Y1 = inset ? top - g / 2 : top + (zi ? t / 2 : t) - gt,
        zf = inset ? D - t : D + 1;
      const gp = gpos(q, h),
        tE = ra && !zi ? H : top; // tE: donde empieza el hueco de arriba
      if (q.k !== 'open') {
        const up = zi && gpos(c.zones[zi - 1], hs[zi - 1]) === 'b',
          dn = zi < nz - 1 && gpos(c.zones[zi + 1], hs[zi + 1]) === 't';
        if (!inset) {
          if (dn) Y0 = y - t + hb / 2;
          if (up) Y1 = top + t - ht / 2;
        } // el frente vecino tapa entera la repisa que los separa
        if (gp === 't') Y1 = tE - GP + ht / 2;
        else if (gp === 'b') Y0 = y + GP - hb / 2;
        if (tv && !zi && gp !== 't') Y1 = top - ht / 2;
      }
      const strip = yy => {
        const kj = part('Tira del hueco', w, GP + 20, S.cb, 0, 0);
        box(x, yy, D - ins - HB - t, w, GP + 20, t, 'b', 'x', { sp: 'J' + ci, k: kj });
        hw.screw += 4;
      };
      if (gp === 't' && !(ra && !zi) && !(q.k === 'drawer' && !q.ff)) strip(top - GP - 20);
      else if (gp === 'b') strip(y);
      if (q.k === 'door' && hG && !gp && !hingeIn(HL, q.hg, C.hinge).push)
        warn.push(
          `${at}: esta puerta es muy alta para abrirla por un hueco de arriba o de abajo, así que lleva pulsador y se abre al empujar.`
        );
      const tr = q.to || q.tp || q.ty || q.tq || q.tx ? { o: q.to, p: q.tp, y: q.ty, q: q.tq, x: q.tx } : undefined;
      const di = q.k === 'door' ? ins : 0,
        hg = hingeIn(HL, pushH(S, q, HL, C.hinge), C.hinge),
        busy = [],
        zl = hg.zero && !inset && (!ci || !frontAt(ci - 1, y, top)),
        zr = hg.zero && !inset && (ci === nc - 1 || !frontAt(ci + 1, y, top)),
        rw = q.rw || C.rail; // zl, zr: de ese lado la puerta abierta despeja el hueco; // rw: ancho del riel, por lado
      let y1 = y,
        h1 = h; // hueco libre sobre los cajones interiores
      if (q.k === 'door' && q.i) {
        const n = q.i,
          ih = q.ih || Math.max(0, Math.min(180 * n, h - t - 100)),
          st = C.sup * t,
          L = (q.d === 2 || q.side === 'l') && !zl ? st : 0,
          Rr = (q.d === 2 || q.side === 'r') && !zr ? st : 0;
        const u = w - L - Rr,
          bw = Math.floor(u - 2 * rw),
          fw = Math.floor(u - 2 * gc),
          fh = Math.floor(ih / n - gc - 30),
          bh = Math.min(250, fh - 15 - lift),
          fz = D - 20 - t - ins,
          sl = lens.find(v => v <= fz - b - C.rear);
        zs[zi].ih = ih;
        zs[zi].bw = bw;
        if (h - ih - t < 60)
          err.push(
            `${at}: los cajones interiores (${ih} mm) no dejan espacio arriba. Baja su alto a ${Math.max(0, h - t - 60)} mm o menos.`
          );
        else if (!sl)
          err.push(
            `${at}: la profundidad no alcanza para cajones interiores. Usa al menos ${minLen + 20 + t + ins + b + C.rear} mm.`
          );
        else if (bh < 60) err.push(`${at}: ${n} cajones interiores no caben en ${ih} mm de alto.`);
        else if (bw - 2 * t < 60) err.push(`${at}: columna muy angosta para cajones interiores.`);
        else {
          const kf = part('Frente de cajón interior', fw, fh, S.cb, 2, 2, n),
            KD = drawerParts(bw, bh, sl, n);
          const sh = Math.min(80, bh),
            k = (L ? 1 : 0) + (Rr ? 1 : 0);
          const ku = part('Suplemento de corredera', sl, sh, S.cb, 1, 0, k * C.sup * n);
          hw.screw += 3 * k * n;
          for (let i = 0; i < n; i++) {
            const fy = y + gc + (i * ih) / n,
              by = fy + 10 + lift;
            busy.push([by, by + (L || Rr ? sh : 45)]);
            const o = { slide: sl * Math.max(0.2, 0.6 - 0.1 * i), mv: `n${ci}-${zi}-${i}` };
            if (L) box(x, by, fz - sl, st, sh, sl, 'b', 'z', { sp: 'U', k: ku });
            if (Rr) box(x + w - st, by, fz - sl, st, sh, sl, 'b', 'z', { sp: 'U', k: ku });
            box(x + L + gc, fy, fz, fw, fh, t, 'b', 'x', { ...o, inner: 1, sp: 'D', k: kf, dp: 'N' });
            drawer(x + L + (u - bw) / 2, by, fz, bw, bh, sl, n, o, KD);
          }
          pk = part('Repisa fija', w, dep - ins, S.cb, 1, 0);
          box(x, y + ih, b, w, t, dep - ins, 'b', 'x', { sp: 'S' + ci, k: pk });
          hw.screw += 4;
          y1 = y + ih + t;
          h1 = h - ih - t;
          busy.push([y + ih, y + ih + t]);
          if (q.rod && h1 < 1000)
            warn.push(`${at}: sobre los cajones quedan ${Math.round(h1)} mm; para camisas colgadas conviene al menos 1000.`);
        }
      }
      if (q.k !== 'drawer') {
        // sp: alto libre desde la base del hueco hasta cada repisa, de abajo arriba; vacío = reparto igual
        const cl = (h1 - q.s * t) / (q.s + 1),
          own = q.s > 0 && q.sp.length === q.s,
          mx = Math.max(0, h1 - t),
          raw = own ? q.sp : Array.from({ length: q.s }, (_, i) => cl * (i + 1) + t * i),
          pos = raw.map(p => Math.min(p, mx));
        Object.assign(zs[zi], { y1, h1, pos, own });
        raw.forEach((p, i) => {
          if (own && p > mx + 0.5)
            err.push(
              `${at}: la repisa ${i + 1} está a ${Math.round(p)} mm y el hueco solo admite ${Math.round(mx)}. Muévela más abajo.`
            );
        });
        const so = pos.slice().sort((a, b) => a - b),
          gs = so.map((p, i) => p - (i ? so[i - 1] + t : 0));
        if (q.s) gs.push(h1 - so[q.s - 1] - t);
        const mg = q.s ? Math.min(...gs) : 999;
        if (q.s && own && mg < 0) err.push(`${at}: hay repisas encimadas. Sepáralas.`);
        else if (q.s && own && mg < 60) warn.push(`${at}: hay un hueco de solo ${Math.round(mg)} mm junto a una repisa.`);
        if (q.rod && q.s && so[q.s - 1] + t > h1 - 70 && so[q.s - 1] < h1 - 45)
          err.push(`${at}: la repisa ${q.s} choca con la barra para colgar.`);
        const sd = dep - C.back - di;
        for (let i = 0; i < q.s; i++) {
          pk = part('Repisa móvil', w - C.shelf, sd, S.cb, 1, 0);
          box(x + C.shelf / 2, y1 + pos[i], b, w - C.shelf, t, sd, 'b', 'x', { sp: 'W', k: pk });
          hw.pin += 4;
          busy.push([y1 + pos[i], y1 + pos[i] + t]);
        }
        if (q.s && !own && cl < 60) err.push(`${at}: las repisas quedan a ${Math.round(cl)} mm entre sí.`);
        if (q.rod) {
          hw.rod++;
          box(x, top - 70, b + dep / 2 - 12, w, 25, 25, 'm', 'x', { sp: 'B' });
          if (dep < 500)
            warn.push(`${at}: para colgar ropa de frente conviene una profundidad interior de unos 550 mm; tienes ${dep}.`);
        }
      }
      if (q.k === 'door') {
        const lw = Math.floor((X1 - X0) / q.d - g),
          lh = Math.floor(Y1 - Y0 - (ht + hb) / 2);
        const flap = q.dir !== 'side',
          up = q.dir === 'up',
          pn = flap ? ['Puerta abatible', ...(vV ? [lh, lw] : [lw, lh])] : ['Puerta', ...(vH ? [lw, lh] : [lh, lw])];
        const kd = part(...pn, S.cf, 2, 2, q.d);
        // Bisagras según alto y peso (tablero de unos 680 kg/m³), lo que pida más
        const kg = lw * lh * t * 6.8e-7,
          au = flap
            ? lw >= 1800 || kg >= 20
              ? 4
              : lw >= 1200 || kg >= 12
                ? 3
                : 2
            : Math.max(lh <= 900 ? 2 : lh <= 1600 ? 3 : lh <= 2000 ? 4 : 5, kg <= 6 ? 2 : kg <= 12 ? 3 : kg <= 17 ? 4 : 5),
          nh = q.hn || au,
          base = Y0 + hb / 2;
        const all = flap
            ? hingePos(lw, nh, [])
            : hingePos(
                lh,
                nh,
                busy.map(([a, b]) => [a - base, b - base])
              ),
          hp = all.filter(p => p !== null).sort((a, b) => a - b);
        hw.hinge += nh * q.d;
        const np = hG || hP || hg.push;
        if (hg.push || hP || (hG && !gp)) hw.push += q.d;
        else if (!hG) hw.pull += q.d;
        if (hP && hg.soft)
          warn.push(`${at}: el cierre suave y el pulsador no suelen funcionar juntos. Elige una bisagra que se abra empujando.`);
        Object.assign(zs[zi], {
          hn: au,
          kg,
          hp,
          hg: hg.id,
          mt: [],
          zn:
            hg.zero && !flap
              ? [(q.d === 2 || q.side === 'l') && !zl, (q.d === 2 || q.side === 'r') && !zr].filter(Boolean).length
              : 0
        });
        if (flap) {
          // Pistones o elevadores hacia arriba, compases con freno hacia abajo: dos a partir de 600 mm de ancho o 12 kg
          const ns = lw > 600 || kg >= 12 ? 2 : 1;
          hw[up ? 'lift' : 'stay'] += ns;
          Object.assign(zs[zi], { q: q.dir, ns, lf: Math.round((lh * kg) / 10) * 10 });
          if (up && lh > 600)
            warn.push(
              `${at}: la puerta mide ${lh} mm de alto y muchos pistones admiten hasta 600. Confirma con la ficha del elevador.`
            );
          if (!up && lh > D)
            warn.push(
              `${at}: abierta, la puerta sale ${lh} mm hacia delante, más que el fondo del mueble. Fíjalo bien a la pared para que no se vuelque.`
            );
          if (hg.ang > 125) warn.push(`${at}: para una puerta abatible usa una bisagra de 95° a 110°.`);
        }
        if (hp.length < nh)
          err.push(
            `${at}: no hay sitio para ${nh} bisagras ${flap ? 'a lo ancho. Usa menos bisagras.' : 'sin chocar con repisas o cajones. Mueve una repisa o usa menos bisagras.'}`
          );
        if (q.hn && q.hn < au)
          warn.push(
            `${at}: elegiste ${q.hn} bisagras por hoja; para ${flap ? lw + ' mm de ancho' : lh + ' mm'} y unos ${Math.round(kg)} kg se recomiendan ${au}.`
          );
        if (kg > 22)
          warn.push(`${at}: cada hoja pesa unos ${Math.round(kg)} kg. Confirma con el fabricante cuántas bisagras necesita.`);
        if (t < hg.tmin || t > hg.tmax)
          warn.push(`${at}: la bisagra elegida es para puertas de ${hg.tmin} a ${hg.tmax} mm y la tuya es de ${t} mm.`);
        if (hg.cup < 35 && kg > 6)
          warn.push(`${at}: la cazoleta de ${hg.cup} mm es para puertas ligeras y esta pesa unos ${Math.round(kg)} kg.`);
        if (q.i && !C.sup && !(((q.d === 1 && q.side === 'r') || zl) && ((q.d === 1 && q.side === 'l') || zr)))
          warn.push(
            `${at}: con esta bisagra y sin suplementos, los cajones interiores pueden chocar con la puerta. Usa una de protrusión cero o añade suplementos en Taller.`
          );
        if (hg.ang > 125 && inset) warn.push(`${at}: confirma que tu bisagra de gran apertura exista para puerta interior.`);
        if (flap) {
          const mt = inset ? 'interior' : (up ? zi === 0 : zi === nz - 1) ? 'total' : 'medio',
            ty = hg.id + '|' + mt;
          hw.ht[ty] = (hw.ht[ty] || 0) + nh;
          zs[zi].mt.push(mt);
          doors.push({ L: lh, A: lw, pn, dir: q.dir, hg: hg.id, mt, left: false, pos: hp });
          for (const p of hp)
            box(X0 + g / 2 + p - 20, up ? y + h - 10 : y, D - ins - 60, 40, 10, 45, 'm', 'x', { hinge: 1, sp: 'H' });
          box(X0 + g / 2, base, zf, lw, lh, t, 'f', vV ? 'y' : 'x', {
            sp: 'O',
            k: kd,
            sh: inset ? 0 : t,
            ov: !inset,
            flap: up ? 1 : -1,
            deg: up ? Math.min(mt === 'total' ? 105 : 90, hg.ang) : 90,
            nopull: np,
            tr,
            mv: `p${ci}-${zi}-0`
          });
        } else
          for (let i = 0; i < q.d; i++) {
            const hl = q.d === 2 ? !i : q.side === 'l',
              mt = inset ? 'interior' : (hl ? ci === 0 : ci === nc - 1) ? 'total' : 'medio',
              ty = hg.id + '|' + mt;
            hw.ht[ty] = (hw.ht[ty] || 0) + nh;
            if (!zs[zi].mt.includes(mt)) zs[zi].mt.push(mt);
            doors.push({ L: lh, A: lw, pn, dir: 'side', hg: hg.id, mt, left: hl, pos: hp });
            // Junto a otro frente, una puerta no puede pasar de unos 110°
            const by = hl ? gl : gr,
              ed = X0 + g / 2 + (i * (X1 - X0)) / q.d,
              ovl = hl ? x - ed : ed + lw - x - w,
              deg = by ? Math.min(95, hg.ang) : mt === 'total' ? hg.ang : Math.min(110, hg.ang),
              zo = hl ? zl : zr,
              hw3 = (zo || !C.sup) && q.i ? 1 : 10;
            for (const p of hp)
              box(hl ? x : x + w - hw3, base + p - 20, D - ins - 60, hw3, 40, 45, 'm', 'y', { hinge: 1, sp: 'H' });
            box(X0 + g / 2 + (i * (X1 - X0)) / q.d, base, zf, lw, lh, t, 'f', vH ? 'x' : 'y', {
              sp: 'O',
              k: kd,
              door: hl ? 1 : -1,
              sh: inset ? 0 : zo ? Math.max(0, Math.min(t, ovl)) : t,
              thr: zo,
              ov: !inset,
              deg,
              nopull: np,
              tr,
              mv: `p${ci}-${zi}-${i}`
            });
          }
        if (!flap && hg.ang > 125 && (gl || gr))
          warn.push(
            `${at}: el forro llega hasta el frente y puede impedir que la puerta pase de unos 95°. Confirma con la ficha de tu bisagra de gran apertura.`
          );
        if (!flap && lw > 600)
          warn.push(`${at}: hoja de ${lw} mm de ancho. Por encima de 600 mm suele descolgarse; usa dos hojas.`);
        if (Math.min(lw, flap ? lh : lw) < 150)
          err.push(`${at}: puerta de solo ${flap ? lh + ' mm de alto' : lw + ' mm de ancho'}.`);
      }
      if (q.k === 'drawer' && q.ff) {
        // frente falso: va fijo y detrás queda libre
        const fw = Math.floor(X1 - X0 - g),
          fh = Math.floor(Y1 - Y0 - (ht + hb) / 2),
          kq = vV ? part('Frente falso', fh, fw, S.cf, 2, 2) : part('Frente falso', fw, fh, S.cf, 2, 2);
        hw.screw += 6;
        box(X0 + g / 2, Y0 + hb / 2, zf, fw, fh, t, 'f', vV ? 'y' : 'x', { sp: 'Q', k: kq, nopull: true, ff: 1 });
      } else if (q.k === 'drawer') {
        const sl = lens.find(v => v <= dep - ins - C.rear),
          b0 = Y0 + hb / 2,
          fs = hG ? (tE - b0) / q.n : (Y1 - Y0 - (ht + hb) / 2 + g) / q.n,
          fh = Math.floor(fs - (hG ? GP : g)),
          yb = i => (hG ? Math.max(y, b0 + i * fs) + 18 + lift : y + (i * h) / q.n + 18 + lift),
          fw = Math.floor(X1 - X0 - g),
          bw = Math.floor(w - 2 * rw),
          sTop = i => (i === q.n - 1 ? tE : b0 + (i + 1) * fs + 4),
          rl = ra && !zi,
          bh = Math.min(
            250,
            hG
              ? Math.floor(
                  Math.min(
                    ...Array.from({ length: q.n }, (_, i) => (rl && i === q.n - 1 ? H - RAIL : sTop(i) - GP - 20) - 6 - yb(i))
                  )
                )
              : Math.floor(h / q.n - 35 - lift)
          );
        const kq = vV ? part('Frente de cajón', fh, fw, S.cf, 2, 2, q.n) : part('Frente de cajón', fw, fh, S.cf, 2, 2, q.n);
        let KD;
        if (hP) hw.push += q.n;
        else if (!hG) hw.pull += q.n;
        if (hP && S.sc === 'y')
          warn.push(
            `${at}: las correderas de cierre suave no suelen abrirse al empujar. Confirma que la tuya haga las dos cosas.`
          );
        if (hG && fh < 60)
          err.push(`${at}: con este hueco los frentes quedan de ${Math.max(0, fh)} mm. Usa menos cajones o un hueco más chico.`);
        zs[zi].bw = bw;
        const ok = sl && bh >= 60 && bw - 2 * t >= 60;
        if (!sl)
          err.push(
            `${at}: la profundidad no alcanza para una corredera de ${minLen} mm. Usa al menos ${minLen + C.rear + ins + b} mm.`
          );
        else if (bh < 60) err.push(`${at}: ${q.n} cajones no caben en ${h} mm de alto.`);
        else if (!ok) err.push(`${at}: columna muy angosta para cajones.`);
        else KD = drawerParts(bw, bh, sl, q.n);
        for (let i = 0; i < q.n; i++) {
          const o = { slide: (sl || 0) * Math.max(0.2, 0.65 - 0.12 * i), mv: `c${ci}-${zi}-${i}` };
          box(X0 + g / 2, Y0 + hb / 2 + i * fs, zf, fw, fh, t, 'f', vV ? 'y' : 'x', {
            ...o,
            front: 1,
            tr,
            sp: 'Q',
            k: kq,
            ...(hG || hP ? { nopull: true } : {})
          });
          if (hG && !(rl && i === q.n - 1)) strip(sTop(i) - GP - 20);
          if (ok) drawer(x + (w - bw) / 2, yb(i), D - ins, bw, bh, sl, q.n, o, KD);
        }
      }
      if (hG && q.k === 'door' && gp) {
        const J = boxes.filter(b => b.sp === 'J' + ci && b.y >= y - 1 && b.y < top),
          bad = new Set(
            boxes
              .filter(
                b =>
                  'WDQB'.includes(b.sp[0]) &&
                  !(b.sp === 'Q' && b.front) &&
                  J.some(
                    j =>
                      b.x < j.x + j.w - 1 &&
                      j.x < b.x + b.w - 1 &&
                      b.y < j.y + j.h - 1 &&
                      j.y < b.y + b.h - 1 &&
                      b.z < j.z + j.d - 1 &&
                      j.z < b.z + b.d - 1
                  )
              )
              .map(b => (b.sp === 'W' ? 'una repisa' : b.sp === 'B' ? 'la barra para colgar' : 'un cajón interior'))
          );
        if (bad.size) err.push(`${at}: ${[...bad].join(' y ')} choca con la tira del hueco. Muévela o cambia el hueco de lado.`);
      }
      top = y - t;
    });
    if (w > (t >= 18 ? 900 : 700) && (nz > 1 || c.zones.some(q => q.s || (q.k === 'door' && q.i))))
      warn.push(
        `Columna ${ci + 1}: repisas de ${w} mm en ${t} mm de espesor pueden pandearse con peso. ${bh0 ? 'Ponles un refuerzo en el canto de delante' : 'Añade una división'}.`
      );
    cols.push({ x, w, zones: zs });
    if (ci < nc - 1) {
      pk = part('División vertical', Hi, dep, S.cb, 1, 0);
      box(x + w, y0, b, t, Hi, dep, 'b', 'y', { sp: 'V' + ci, k: pk });
      hw.screw += 4;
    }
    x += w + t;
  });
  const lo = [
    S.cols.some(c => c.zones.some(q => q.k === 'door')) && gd,
    S.cols.some(c => c.zones.some(q => q.k === 'drawer')) && gc
  ].filter(v => v && v < 2);
  if (lo.length)
    warn.push(
      `Con una luz de ${String(Math.min(...lo)).replace('.', ',')} mm, puertas o frentes pueden rozar. Lo habitual es de 2 a 4 mm.`
    );
  if (H > 1200 || (H > 600 && S.cols.some(c => c.zones.some(q => (q.k === 'drawer' && !q.ff) || (q.k === 'door' && q.i)))))
    warn.push('Fija este mueble a la pared: puede volcarse, sobre todo con cajones abiertos.');
  let sink = null;
  if (S.sk) {
    const za = (bkIn ? b : zo) + (ra ? t + 5 : 50),
      zb = D - (ra ? ins + t + 5 + (hG ? HB : 0) : 50),
      k = sinkAt(S, cols, za, zb),
      nm = 'La tarja',
      c = k.c,
      m = n => Math.round(n),
      x0 = k.x - k.bw / 2,
      maxW = m(c.w - 20 - (k.cw - S.skw)),
      maxD = m(zb - za + 40);
    sink = k;
    hw.sink = 1;
    if (k.x - Math.max(k.cw, k.bw) / 2 < c.x + 9.5 || k.x + Math.max(k.cw, k.bw) / 2 > c.x + c.w - 9.5)
      err.push(
        S.skw > maxW
          ? `${nm} de ${S.skw} mm no cabe entre los costados: el máximo es ${maxW}. Ensancha el mueble o usa una más chica.`
          : `${nm} choca con un costado o división. Céntrala o cambia su distancia desde la izquierda.`
      );
    if (k.bd > zb - za + 0.5)
      err.push(`${nm} de ${S.skd} mm de fondo no cabe: el máximo es ${maxD}. Usa un mueble más profundo o una más chica.`);
    const hit = (q, u) =>
        u.x < q.x + q.w - 1 &&
        q.x < u.x + u.w - 1 &&
        u.y < q.y + q.h - 1 &&
        q.y < u.y + u.h - 1 &&
        u.z < q.z + q.d - 1 &&
        q.z < u.z + u.d - 1,
      V = { x: x0, y: k.yb, z: k.z, w: k.bw, h: S.skh, d: k.bd },
      P = { x: k.x - 60, y: k.yb - 150, z: k.z + k.bd / 2 - 60, w: 120, h: 150, d: 120 },
      N = {
        J: 'la tira del hueco',
        S: 'una repisa fija',
        W: 'una repisa',
        D: 'un cajón',
        B: 'la barra para colgar',
        U: 'un cajón'
      },
      bad = q => [...new Set(boxes.filter(o => N[o.sp[0]] && hit(q, o)).map(o => N[o.sp[0]]))];
    const h1 = bad(V),
      h2 = bad(P);
    if (h1.length) err.push(`${nm} choca con ${h1.join(' y ')}. Deja libres los ${m(S.H - k.yb)} mm de arriba.`);
    else if (h2.length)
      warn.push(`Debajo de la tarja queda poco sitio para el cespol y el desagüe: hay ${h2.join(' y ')} a menos de 150 mm.`);
    if (y0 > k.yb - 1) err.push('La tarja es más profunda que el mueble.');
    // Huecos: se cortan en el taller, después de sacar la pieza entera del tablero
    const H0 = { x: k.x - k.cw / 2, z: k.cz, w: k.cw, d: k.cd },
      say = (kk, X, Dp) =>
        (notes[kk] =
          `hueco de ${m(k.cw)} × ${m(k.cd)} para la tarja, a ${m(H0.x - X)} de la izquierda y ${m(Dp - H0.z - k.cd)} del frente`);
    if (!ra) {
      const b0 = boxes.find(o => o.sp === 'T');
      b0.ho = H0;
      say(kT, b0.x, D);
    }
    if (S.lt) {
      const o = boxes.find(o => o.sp === 'X' && o.y === H);
      if (o) {
        o.ho = H0;
        say(o.k, o.x, ld);
      }
    }
    if (fo && S.skb) {
      const o = boxes.find(o => o.sp === 'F'),
        w = Math.min(400, m(c.w - 40)),
        h = Math.min(300, m(Hi * 0.4)),
        x = Math.max(c.x + 20, Math.min(c.x + c.w - 20 - w, k.x - w / 2)),
        y = y0 + 100;
      if (o && w > 60 && h > 60) {
        o.ho = { x, y, w, h };
        notes[o.k] =
          `hueco de ${w} × ${h} para la tubería, visto de frente a ${m(x - o.x)} de la izquierda y ${m(y - o.y)} de abajo`;
      }
    }
    for (const p of parts) if (notes[p.k]) p.nt = notes[p.k];
    k.boxes = sinkBoxes(S, k);
    k.up = S.skf ? 290 : 0;
  }
  (S.xp || []).forEach((p, i) => {
    const b = xpEff(p, S),
      h = p.o === 'h',
      v = p.o === 'v',
      fr = [h ? 'w' : 'h', h ? 'd' : v ? 'd' : 'w'],
      [gl, ga] = p.gr ? [fr[1], fr[0]] : fr,
      all = p.c === '4',
      one = p.c === '1',
      e1 = p.o === 'f' ? 'w' : h ? 'w' : 'h'; // e1: el lado que lleva el canto si es uno solo
    const m = p.m || S.cb,
      k0 = part(p.n, b[gl], b[ga], m, all ? 2 : one && e1 === gl ? 1 : 0, all ? 2 : one && e1 === ga ? 1 : 0),
      pt = parts.find(q => q.k === k0);
    if (p.nt) pt.nt = pt.nt && !pt.nt.includes(p.nt) ? pt.nt + '; ' + p.nt : p.nt;
    pt.xp = 1;
    hw.screw += 4;
    const hit = (q, e) =>
        b.x < q.x + q.w + e &&
        q.x < b.x + b.w + e &&
        b.y < q.y + q.h + e &&
        q.y < b.y + b.h + e &&
        b.z < q.z + q.d + e &&
        q.z < b.z + b.d + e,
      N = {
        L: 'un costado',
        R: 'un costado',
        T: 'el techo',
        P: 'el piso',
        Z: 'el zócalo',
        F: 'el fondo',
        S: 'una repisa fija',
        W: 'una repisa',
        D: 'un cajón',
        U: 'un cajón',
        B: 'la barra para colgar',
        V: 'una división',
        X: 'el forro',
        Q: 'un frente',
        O: 'una puerta',
        H: 'una bisagra',
        J: 'la tira del hueco',
        G: 'otra pieza a medida'
      };
    const bad = [...new Set(boxes.filter(q => hit(q, -1)).map(q => N[q.sp[0]]))];
    if (bad.length) warn.push(`${p.n} se encima con ${bad.join(' y ')}.`);
    else if (b.z > 1 && !boxes.some(q => !'OQHDUWB'.includes(q.sp[0]) && hit(q, 2)))
      warn.push(`${p.n} no toca ninguna otra pieza ni la pared: necesita un soporte.`);
    if (b.y < -lg - 1) warn.push(`${p.n} queda por debajo del piso.`);
    if (h && b.w > (t >= 18 ? 900 : 700))
      warn.push(`${p.n} mide ${Math.round(b.w)} mm en ${t} mm de espesor y puede pandearse con peso.`);
    box(b.x, b.y, b.z, b.w, b.h, b.d, 'c', { w: 'x', h: 'y', d: 'z' }[gl], {
      sp: 'G',
      k: k0,
      cm: m,
      xi: i,
      o: p.o,
      nm: p.n,
      out: b.z + b.d > D + 1
    });
    ext.x0 = Math.min(ext.x0, b.x);
    ext.x1 = Math.max(ext.x1, b.x + b.w);
    ext.y1 = Math.max(ext.y1, b.y + b.h);
    ext.d = Math.max(ext.d, b.z + b.d);
  });
  const edge = (parts.reduce((a, p) => a + p.q * (p.el * p.L + p.ea * p.A), 0) / 1000) * 1.1;
  return { sink, legs, lg, lb, ext, ld, cols, parts, boxes, warn, err, hw, edge, doors };
}

// Todos los muebles del proyecto, con piezas numeradas de corrido.
const matIn = (G, id) => G.mats.find(m => m.id === id) || G.mats[0];
function project(J, G) {
  const items = J.items.map(S => calc(S, G.hw, G.hinges)),
    parts = [];
  items.forEach((R, it) =>
    R.parts.forEach(p => {
      const S = J.items[it],
        m = p.mat === 'fondo' ? 'fondo' : matIn(G, p.mat).id;
      parts.push({
        id: parts.length + 1,
        it,
        name: p.name,
        L: p.L,
        A: p.A,
        el: p.el,
        ea: p.ea,
        q: p.q * S.q,
        mat: m,
        th: m === 'fondo' ? p.th || S.b : S.t,
        cL: p.L - G.cut.canto * p.ea,
        cA: p.A - G.cut.canto * p.el,
        k: p.k,
        ...(p.nt ? { nt: p.nt } : {})
      });
    })
  );
  // Rellenos de esquina: tiras del color de las puertas del mueble que tienen al lado, con canto en los dos largos
  for (const f of J.mon?.fill || []) {
    const it = J.items.findIndex(s => s.id === f.id);
    if (it < 0) continue;
    const S = J.items[it];
    parts.push({
      id: parts.length + 1,
      it,
      name: 'Relleno de esquina',
      L: f.L,
      A: f.A,
      el: 2,
      ea: 0,
      q: 1,
      mat: matIn(G, S.cf).id,
      th: S.t,
      cL: f.L,
      cA: f.A - G.cut.canto * 2,
      k: 'relleno' + parts.length,
      cd: f.cd
    });
  }
  return { items, parts, sig: JSON.stringify(parts, (k, v) => (k === 'k' || k === 'cd' ? undefined : v)) };
}
// Pasos de armado de un mueble. sp = grupos de piezas que se colocan en el paso; tx = instrucciones; back = se ve por detrás
const backTx = S =>
    S.bk !== 'in'
      ? [
          S.bg
            ? 'Atornilla el fondo por todo el contorno, con un tornillo cada 25 cm y el mueble a escuadra.'
            : 'Fija el fondo con el mueble a escuadra. Es lo que evita que se deforme.'
        ]
      : [
          'El fondo entra entre los costados, el techo y el piso, al ras por detrás.',
          bfOf(S) >= 12
            ? 'Atorníllalo desde los costados, el techo y el piso, con el mueble a escuadra.'
            : 'Clávalo a las divisiones y repisas fijas, y apóyalo en listones por el contorno, con el mueble a escuadra.'
        ],
  noBack =
    'Como no lleva fondo, mide las dos diagonales antes de fijarlo: si no son iguales, empuja la esquina de la más larga hasta igualarlas.';
function buildSteps(S, R) {
  S = noTop(S);
  const ra = railOn(S),
    am = t => (ra ? t.replace(/el techo(?! de la hab)/g, 'los amarres').replace(/techo(?! de la hab)/g, 'amarres') : t);
  const has = p => R.boxes.some(b => b.sp === p),
    n = p => R.boxes.filter(b => b.sp === p).length,
    A = [],
    nc = S.cols.length,
    y0 = S.z + S.t,
    rd = v => Math.round(v),
    add = (t, sp, tx, o) => A.push({ t, sp: sp.filter(has), tx: tx.filter(Boolean).map(am), ...o });
  // Peso de lo que ya está unido al levantarlo: sin puertas, cajones ni repisas móviles
  const kg = R.boxes.filter(b => b.k && !'DOQWU'.includes(b.sp[0])).reduce((a, b) => a + b.w * b.h * b.d, 0) * 6.8e-7,
    two = kg > 25 || S.H > 1500,
    divs = S.cols.slice(1).map((c, i) => 'V' + i),
    over = S.top === 'over',
    under = S.bot === 'under',
    frame = under && S.z > 0;
  const marks = R.cols
    .map((c, ci) => {
      const L = [],
        B = R.boxes.filter(b => b.x > c.x - 1 && b.x + b.w < c.x + c.w + 1),
        ys = f => [...new Set(B.filter(f).map(b => rd(b.y)))].sort((a, b) => a - b);
      const j = ys(b => b.sp === 'J' + ci),
        f = ys(b => b.sp === 'S' + ci),
        w = ys(b => b.sp === 'W'),
        d = ys(b => b.sp === 'D' && (S.db === 'in' ? b.dp === 'L' : b.dp === 'K')),
        r = ys(b => b.sp === 'B');
      if (f.length) L.push(`repisas fijas a ${f.join(', ')}`);
      if (j.length) L.push(`tiras del hueco a ${j.join(', ')}`);
      if (w.length) L.push(`repisas móviles a ${w.join(', ')}`);
      if (d.length) L.push(`base de los cajones a ${d.join(', ')}`);
      if (r.length) L.push(`barra a ${r.join(', ')}`);
      return L.length ? `Columna ${ci + 1}: ${L.join('; ')}.` : '';
    })
    .filter(Boolean);
  add(
    'Preparar y marcar',
    ['L', 'R', ...divs],
    [
      'Separa las piezas por número y compáralas con la lista de cortes.',
      'Marca y perfora los costados y divisiones acostados, antes de armar. Es más fácil y sale más parejo.',
      marks.length &&
        `Alturas en mm desde el piso hasta la cara de abajo de cada pieza${under || nc > 1 ? `. En ${[under && 'los costados', nc > 1 && 'las divisiones'].filter(Boolean).join(' y ')}, resta ${y0}, porque se apoyan sobre el piso del mueble` : ''}:`,
      ...marks,
      ...R.parts.filter(p => p.nt).map(p => `${p.name}: ${p.nt}.${p.xp ? '' : ' Haz el hueco antes de armar.'}`),
      R.doors.length && 'Haz las cazoletas de las puertas con la tabla Perforado de puertas.'
    ]
  );
  add(
    'Unir la base',
    ['L', 'P', 'Z', ...(over ? [] : ['T'])],
    [
      'Trabaja con el mueble acostado sobre su parte trasera, en un piso limpio.',
      frame &&
        'Arma primero el marco del zócalo, con los travesaños entre la pieza de delante y la de atrás, y atornilla el piso encima.',
      `${under ? `Atornilla el piso por debajo del costado izquierdo, al ras por fuera${over ? '' : S.top === 'l' ? ', y el techo encima del costado, desde arriba' : ', y el techo al costado'}` : `Atornilla al costado izquierdo el piso${S.z ? (over || S.top === 'l' ? ' y el zócalo' : ', el zócalo') : ''}${over || S.top === 'l' ? '' : ' y el techo'}${S.top === 'l' ? '. El techo va encima de ese costado: atorníllalo desde arriba' : ''}`}. Perfora antes de cada tornillo para no reventar el canto.`,
      'Los cantos ya pegados van hacia el frente.'
    ]
  );
  S.cols.forEach((c, ci) => {
    const last = ci === nc - 1,
      s = has('S' + ci);
    add(
      last
        ? s
          ? `Repisas fijas${nc > 1 ? ` de la columna ${ci + 1}` : ''} y costado derecho`
          : 'Costado derecho'
        : `Columna ${ci + 1}: ${s ? 'repisas fijas y ' : ''}división`,
      ['S' + ci, 'J' + ci, last ? 'R' : 'V' + ci],
      [
        has('J' + ci) &&
          (b =>
            `Coloca de pie las tiras del hueco a las alturas marcadas, metidas ${rd(S.D - b.z - b.d)} mm desde el frente de los costados. Ahí entran los dedos.`)(
            R.boxes.find(b => b.sp === 'J' + ci)
          ),
        s && 'Coloca las repisas fijas a las alturas marcadas y atorníllalas desde el costado o la división.',
        last
          ? 'Cierra con el costado derecho y atornilla piso, techo y repisas.'
          : 'Coloca la división entre el piso y el techo y atorníllala por arriba y por abajo.',
        s &&
          ci > 0 &&
          'Si por el otro lado de la división ya hay una repisa a la misma altura y no puedes atornillar, usa tarugos o uniones excéntricas.'
      ]
    );
  });
  if (S.top === 'r') {
    const s = A.find(s => s.sp.includes('R') && s.t !== 'Preparar y marcar');
    s?.tx.unshift('Este costado entra debajo del techo: atorníllalo también desde arriba, a través del techo.');
  }
  if (over)
    add(
      'Techo',
      ['T'],
      [
        'Apoya el techo encima de los costados y atorníllalo desde arriba, al ras por los lados.',
        roofV(S) && R.ext.d > S.D + 1 && `Por delante sale ${S.t + 1} mm, hasta la cara de los frentes.`
      ]
    );
  if (has('F'))
    add(
      'Escuadra y fondo',
      ['F'],
      [
        'Voltea el mueble boca abajo, con ayuda, sobre una manta o cartón para no rayarlo.',
        'Mide las dos diagonales del mueble. Si no son iguales, empuja la esquina de la más larga hasta igualarlas.',
        ...backTx(S)
      ],
      { back: true }
    );
  const bf = R.boxes.some(b => b.bf),
    fr = S.ll || S.lr || S.lt || R.lb;
  if (has('X'))
    add(
      fr ? (bf ? 'Forro y frente ciego' : 'Forro exterior') : 'Frente ciego',
      ['X'],
      [
        bf &&
          'Atornilla el frente ciego al canto del costado, del techo y del piso, al ras por fuera. Avellana los tornillos y tápalos.',
        fr &&
          `Presenta el forro alineado con el frente y sujétalo con prensas. Atorníllalo desde dentro del mueble con tornillos de ${Math.floor((2 * S.t - 5) / 5) * 5} mm como máximo.`,
        ltOver(S) &&
          'El de arriba va al final: apóyalo sobre los laterales del forro, al ras por fuera, y atorníllalo desde dentro a través del techo.',
        R.lb &&
          `El de abajo va atornillado a través del piso${S.ll || S.lr ? ', entre los laterales del forro' : ''}${S.pat ? '. Las patas se fijan después, sobre él' : ''}.`
      ]
    );
  if (has('G'))
    add(
      'Piezas a medida',
      ['G'],
      [
        ...R.boxes
          .filter(b => b.sp === 'G')
          .map(
            b =>
              `${b.nm}: su lado izquierdo ${b.x < 0 ? `${rd(-b.x)} mm por fuera del costado izquierdo` : `a ${rd(b.x)} mm`}, su parte de abajo a ${rd(b.y)} y su parte de atrás a ${rd(b.z)}, medidos desde la esquina de abajo, a la izquierda y atrás del cuerpo.`
          ),
        'Atorníllalas desde dentro del mueble donde se pueda, para que no se vean los tornillos. Donde no toquen el mueble, usa escuadras o soportes.',
        'Las que van a la pared se fijan con el mueble ya en su sitio.'
      ]
    );
  add(
    'Levantar, nivelar y fijar',
    [],
    [
      `${kg > 50 ? 'Levántalo entre varias personas o ármalo ya en su sitio' : two ? 'Levántalo entre dos personas' : 'Levántalo'}: así pesa unos ${rd(kg)} kg.`,
      S.H > 1500 &&
        `Para levantarlo acostado necesitas al menos ${Math.ceil(Math.hypot(S.H, R.ext.d) / 10) * 10 + 20} mm libres hasta el techo de la habitación. Si no los hay, ármalo de pie.`,
      S.fo === false && noBack,
      S.pat &&
        `Lleva ${R.hw.leg} patas de ${S.ph} mm, con ${S.ps} tornillo${S.ps > 1 ? 's' : ''} cada una. No cuentan como paso ni como pieza numerada.`,
      `Llévalo a su lugar, nivélalo con ${S.pat ? 'las patas' : 'cuñas'} y fíjalo a la pared antes de colgar puertas o llenar cajones, para que no se vuelque.`
    ]
  );
  A.push(...drawerSteps(S, R));
  if (has('D'))
    add(
      'Rieles y cajones',
      ['U', 'D'],
      [
        has('U') && 'Atornilla primero los suplementos en los lados que llevan bisagras.',
        'Atornilla al mueble la otra parte de los rieles, a nivel y a la misma altura en los dos lados. Sigue la ficha del riel.',
        'Mete cada cajón y comprueba que corre sin rozar.'
      ],
      { up: true }
    );
  if (has('O')) {
    const fl = R.doors.filter(d => d.dir !== 'side').length;
    add(
      'Puertas',
      ['O', 'H'],
      [
        'Coloca las bisagras en las cazoletas y las bases en el costado, a las alturas perforadas.',
        `Cuelga ${n('O') > 1 ? `las ${n('O')} puertas` : 'la puerta'}${two ? ' con ayuda' : ''} y ajusta las bisagras hasta que las luces queden iguales.`,
        fl &&
          'En las que abren hacia arriba o abajo, sujeta la puerta mientras montas los pistones o compases. No la sueltes antes de probarlos.'
      ]
    );
  }
  if (has('Q'))
    add(
      'Frentes de cajón',
      ['Q'],
      [
        (Z => {
          const A = Z.filter(q => opOf(S, q) === 'g'),
            L = [...new Set(A.map(q => ghOf(S, q)))];
          return (
            A.length &&
            `Deja ${L.join(' o ')} mm libres sobre cada frente${A.length < Z.length ? ' sin agarradera' : ''}: es el hueco para la mano.`
          );
        })(zsOf(S).filter(q => q.k === 'drawer' && !q.ff)),
        R.boxes.some(b => b.sp === 'Q' && !b.ff) &&
          'Presenta cada frente con cuñas del grueso de la luz y fíjalo a la caja desde dentro.',
        R.boxes.some(b => b.ff) &&
          `El frente falso va fijo: atorníllalo desde dentro ${ra && !anyG(S) ? 'al amarre delantero' : 'con escuadras a los costados'}.`,
        'Ajusta antes de apretar del todo.'
      ]
    );
  if (R.sink)
    add(
      'Colocar la tarja',
      [],
      [
        (!ra || S.lt) &&
          'Comprueba el hueco con la plantilla que trae tu tarja. Si falta, taladra las cuatro esquinas y corta con caladora.',
        ra && 'La tina baja entre los dos amarres. Comprueba que pasa sin rozar.',
        'Sella con silicón los cantos de todos los huecos: el agua hincha la melamina.',
        S.skm === 'e'
          ? 'Esta tarja se fija por debajo de la cubierta, con sus grapas y adhesivo. La cubierta va antes que la tarja.'
          : 'Pon un cordón de silicón bajo la ceja de la tarja, asiéntala y aprieta sus grapas.',
        S.fo !== false && S.skb && 'Pasa la tubería por el hueco del fondo. Confirma su sitio con el plomero antes de cortarlo.',
        `Conecta ${S.skf ? 'la llave, ' : ''}el cespol y el desagüe, y prueba con agua antes de cerrar.`
      ]
    );
  // Dónde va cada agarradera; las que quedan igual se juntan en una línea
  const PL = new Map();
  for (const b of R.boxes)
    if (b.mat === 'f' && !b.nopull) {
      const [c, z] = b.mv.slice(1).split('-'),
        k = (b.front ? 'Cajones|' : 'Puertas|') + handleAt(b, S.H);
      if (!PL.has(k)) PL.set(k, new Set());
      PL.get(k).add(
        nc > 1 || S.cols[c].zones.length > 1
          ? `${nc > 1 ? `columna ${+c + 1}` : ''}${nc > 1 && S.cols[c].zones.length > 1 ? ', ' : ''}${S.cols[c].zones.length > 1 ? `espacio ${+z + 1}` : ''}`
          : ''
      );
    }
  const pulls = [...PL].map(([k, s]) => {
    const [a, b] = k.split('|'),
      w = [...s].filter(Boolean).join('; ');
    return `${a}${w ? ` (${w})` : ''}: ${b}.`;
  });
  add(
    R.hw.pull ? 'Repisas, agarraderas y revisión' : 'Repisas y revisión',
    ['W', 'B'],
    [
      R.hw.push &&
        `Coloca ${R.hw.push > 1 ? `los ${R.hw.push} pulsadores` : 'el pulsador'} y ajústa${R.hw.push > 1 ? 'los' : 'lo'} hasta que cada frente abra con un toque.`,
      has('W') && 'Pon los soportes a las alturas marcadas y apoya las repisas móviles.',
      has('B') && 'Monta la barra para colgar con sus soportes.',
      R.hw.pull && `Coloca ${R.hw.pull > 1 ? `las ${R.hw.pull} agarraderas` : 'la agarradera'}.`,
      ...pulls,
      'Abre y cierra todo, revisa que nada roce y que siga firme a la pared.'
    ]
  );
  return A;
}
// ---------- Secuencia de instalación ----------
// Una unidad es lo que se coloca de una vez: una pieza suelta, un cajón ya armado o una puerta con sus bisagras. b.un = su clave.
const MODES = {
  rec: ['Recomendada', 'Primero el cuerpo, acostado. Después cajones, puertas y repisas.'],
  up: ['De abajo hacia arriba', 'De pie y en su sitio. Sirve cuando no hay altura para levantarlo armado.'],
  down: ['De arriba hacia abajo', 'Empieza por el techo. Después, lo de más arriba va siempre primero.'],
  lr: ['De izquierda a derecha', 'Desde el costado izquierdo, columna tras columna.'],
  rl: ['De derecha a izquierda', 'Desde el costado derecho, columna tras columna.'],
  col: ['Columna por columna', 'Primero el cuerpo. Después se termina cada columna completa antes de pasar a la siguiente.'],
  own: ['Propia', 'El jefe de instalación decide el orden, pieza por pieza.'],
  free: ['Libre', 'Sin orden fijo. El instalador ve los números y marca lo que va colocando.']
};
const CARC = 'LRTPZSVJ',
  FIX = 'FIX';
function unitsOf(S, R) {
  if (R.units) return R.units;
  const L = [],
    by = new Map(),
    cnt = {},
    cx = b => b.x + b.w / 2,
    colOf = b => {
      let i = 0;
      R.cols.forEach((c, j) => {
        if (cx(b) > c.x - 1) i = j;
      });
      return i;
    };
  const add = (id, b) => {
    let u = by.get(id);
    if (!u) {
      u = { id, sp: b.sp, kind: b.sp[0], bx: [], ci: colOf(b) };
      by.set(id, u);
      L.push(u);
    }
    u.bx.push(b);
    b.un = id;
    return u;
  };
  const bound = u => {
    for (const [a, d] of ['xw', 'yh', 'zd'])
      ((u[a] = Math.min(...u.bx.map(b => b[a]))), (u[d] = Math.max(...u.bx.map(b => b[a] + b[d])) - u[a]));
  };
  for (const b of R.boxes) {
    const k = b.sp[0];
    if (k === 'H' || k === 'U') continue;
    if (b.mv) add(k + ':' + b.mv, b);
    else {
      const g = 'LRTPZF'.includes(k) ? b.sp : k === 'S' || k === 'V' ? b.sp : k === 'X' ? 'X' : k + colOf(b),
        n = (cnt[g] = (cnt[g] ?? -1) + 1);
      add(g + ':' + n, b);
    }
  }
  L.forEach(bound);
  // Las bisagras van con su puerta y los suplementos con su cajón
  const near = (b, k) => {
    let r = null,
      m = 1e9;
    for (const u of L)
      if (u.kind === k) {
        const dx = Math.max(0, u.x - cx(b), cx(b) - u.x - u.w),
          dy = Math.max(0, u.y - b.y - b.h / 2, b.y + b.h / 2 - u.y - u.h),
          d = dx + dy;
        if (d < m) {
          m = d;
          r = u;
        }
      }
    return r;
  };
  for (const b of R.boxes)
    if (b.sp[0] === 'H' || b.sp[0] === 'U') {
      const u = near(b, b.sp[0] === 'H' ? 'O' : 'D');
      if (u) {
        u.bx.push(b);
        b.un = u.id;
      } else add(b.sp + ':0', b);
    }
  for (const u of L) {
    u.ks = [...new Set(u.bx.filter(b => b.k).map(b => b.k))];
    const s = u.sp;
    u.name =
      s === 'L'
        ? 'Costado izquierdo'
        : s === 'R'
          ? 'Costado derecho'
          : s === 'T'
            ? u.bx[0].ar || 'Techo'
            : s === 'P'
              ? 'Piso'
              : s === 'Z'
                ? u.bx[0].tz === 1
                  ? 'Travesaño de zócalo'
                  : u.bx[0].tz
                    ? 'Zócalo trasero'
                    : 'Zócalo'
                : s === 'F'
                  ? 'Fondo'
                  : s === 'G'
                    ? u.bx[0].nm
                    : u.kind === 'J'
                      ? 'Tira del hueco'
                      : u.kind === 'S'
                        ? 'Repisa fija'
                        : u.kind === 'V'
                          ? 'División'
                          : u.kind === 'X'
                            ? u.bx[0].bf
                              ? 'Frente ciego'
                              : u.h <= S.t + 1
                                ? u.y < 0
                                  ? 'Forro de abajo'
                                  : 'Forro de arriba'
                                : u.x < 0
                                  ? 'Forro izquierdo'
                                  : 'Forro derecho'
                            : u.kind === 'D'
                              ? u.bx.some(b => b.inner)
                                ? 'Cajón interior'
                                : 'Caja de cajón'
                              : u.kind === 'Q'
                                ? 'Frente de cajón'
                                : u.kind === 'O'
                                  ? 'Puerta'
                                  : u.kind === 'W'
                                    ? 'Repisa móvil'
                                    : u.kind === 'B'
                                      ? 'Barra para colgar'
                                      : 'Suplementos';
    u.at = 'LRTPZFX'.includes(u.kind)
      ? ''
      : `${R.cols.length > 1 && u.kind !== 'G' ? (u.kind === 'V' ? `entre las columnas ${+s.slice(1) + 1} y ${+s.slice(1) + 2}` : `columna ${u.ci + 1}, `) : ''}${u.kind === 'V' ? '' : `a ${Math.round(u.y)} mm del piso`}`;
  }
  for (const u of L)
    if (u.kind === 'O') {
      const v = L.find(v => v !== u && v.kind === 'O' && v.id.replace(/-\d+$/, '') === u.id.replace(/-\d+$/, ''));
      if (v) u.name = u.x < v.x ? 'Puerta izquierda' : 'Puerta derecha';
    }
  return (R.units = L);
}
const onXY = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1,
  touch = (a, b) => ['xw', 'yh', 'zd'].every(([p, s]) => a[p] <= b[p] + b[s] + 3 && b[p] <= a[p] + a[s] + 3);
// Razones por las que todavía no conviene colocar u, si ya está puesto lo que hay en 'on' (claves)
function early(u, U, on) {
  const miss = f => U.filter(v => v !== u && !on.has(v.id) && f(v)),
    is = k => v => k.includes(v.kind),
    r = [];
  if (u.id === FIX) {
    if (miss(is(CARC + 'F')).length) r.push('Falta parte del cuerpo.');
    return r;
  }
  if (CARC.includes(u.kind)) {
    const p = U.filter(v => on.has(v.id) && CARC.includes(v.kind));
    if (p.length && !p.some(v => touch(u, v))) r.push('No toca ninguna pieza ya colocada: habría que sujetarla aparte.');
    if (on.has('F:0')) r.push('El fondo ya está puesto y estorba para atornillarla.');
    return r;
  }
  if (u.kind === 'F') {
    if (miss(is(CARC)).length) r.push('Falta parte del cuerpo. El fondo se fija con todo a escuadra.');
    return r;
  }
  if (u.kind === 'G') {
    if (on.size && u.z > 1 && !U.some(v => v !== u && on.has(v.id) && touch(u, v)))
      r.push('No toca ninguna pieza ya colocada: habría que sujetarla aparte.');
    return r;
  }
  if (u.kind === 'X') {
    if (miss(v => (u.y < 0 && u.w > u.h ? 'P' : 'LRT').includes(v.kind) && touch(u, v)).length)
      r.push(u.y < 0 && u.w > u.h ? 'Falta el piso donde se atornilla.' : 'Falta el costado o techo donde se atornilla.');
    return r;
  }
  if (
    miss(
      v =>
        ('LRVS'.includes(v.kind) && touch(u, v)) ||
        ('LRV'.includes(v.kind) && (Math.abs(v.x + v.w - u.x) < 30 || Math.abs(u.x + u.w - v.x) < 30))
    ).length
  )
    r.push('Faltan los costados o divisiones donde se apoya.');
  if ('DOQ'.includes(u.kind) && !on.has(FIX)) r.push('Conviene fijar antes el mueble a la pared, para que no se vuelque.');
  if (u.kind === 'Q' && miss(v => v.id === 'D:' + u.id.slice(2)).length) r.push('Falta la caja de ese cajón.');
  if (u.kind === 'O' && miss(v => 'DWB'.includes(v.kind) && onXY(u, v) && v.z < u.z).length)
    r.push('Queda algo por colocar detrás de esta puerta.');
  return r;
}
// Orden de las unidades según la secuencia elegida. FIX es el momento de fijar el mueble a la pared.
function orderOf(S, R, m, own = []) {
  S = noTop(S);
  const U = unitsOf(S, R),
    ids = l => l.map(u => u.id),
    of = (...k) => k.flatMap(x => U.filter(u => u.sp === x)),
    nc = S.cols.length,
    over = S.top === 'over',
    sh = ci => U.filter(u => u.sp === 'S' + ci || u.sp === 'J' + ci).sort((a, b) => a.y - b.y);
  if (m === 'own') {
    const all = orderOf(S, R, 'rec'),
      ok = own.filter((k, i) => all.includes(k) && own.indexOf(k) === i);
    return [...ok, ...all.filter(k => !ok.includes(k))];
  }
  const V = U.filter(u => u.kind === 'V'),
    A = U.filter(u => u.kind === 'S' || u.kind === 'J').sort((a, b) => a.y - b.y || a.x - b.x);
  let c;
  if (m === 'up') c = [...(S.bot === 'under' ? of('Z', 'P') : of('P', 'Z')), ...of('L', 'R'), ...V, ...A, ...of('T')];
  else if (m === 'down') c = [...of('T', 'L', 'R'), ...V, ...A.sort((a, b) => b.y - a.y || a.x - b.x), ...of('P', 'Z')];
  else if (m === 'rl') {
    c = [...of('R', 'P', 'Z'), ...(over ? [] : of('T'))];
    for (let i = nc - 1; i >= 0; i--) c.push(...sh(i), ...(i ? of('V' + (i - 1)) : []));
    c.push(...of('L'), ...(over ? of('T') : []));
  } else {
    c = [...of('L', 'P', 'Z'), ...(over ? [] : of('T'))];
    for (let i = 0; i < nc; i++) c.push(...sh(i), ...of(i < nc - 1 ? 'V' + i : 'R'));
    if (over) c.push(...of('T'));
  }
  const out = [...ids(c), ...ids(of('F')), ...ids(of('X')), ...ids(of('G')), FIX],
    on = new Set(out),
    K = 'UDQWBO',
    kd = u => K.indexOf(u.kind),
    mx = u => u.x + u.w / 2,
    my = u => u.y + u.h / 2;
  const cmp =
    {
      up: (a, b) => a.y - b.y || a.x - b.x,
      down: (a, b) => b.y + b.h - a.y - a.h || a.x - b.x,
      lr: (a, b) => mx(a) - mx(b) || a.y - b.y,
      rl: (a, b) => mx(b) - mx(a) || a.y - b.y,
      col: (a, b) => a.ci - b.ci || kd(a) - kd(b) || a.y - b.y
    }[m] || ((a, b) => 'UDOQWB'.indexOf(a.kind) - 'UDOQWB'.indexOf(b.kind) || mx(a) - mx(b) || my(a) - my(b));
  const left = U.filter(u => K.includes(u.kind)).sort(cmp);
  while (left.length) {
    let i = m === 'rec' ? 0 : left.findIndex(u => !early(u, U, on).length);
    if (i < 0) i = 0;
    const [u] = left.splice(i, 1);
    out.push(u.id);
    on.add(u.id);
  }
  return out;
}
const seqOf = S => S.seq?.m || 'rec';
// Pasos para armar cada tipo de cajón. box = {id: cajón que se dibuja, o: orden en que entran sus piezas}
function drawerSteps(S, R) {
  const T = new Map(),
    dIn = S.dl === 'in',
    bIn = S.db === 'in',
    thick = kbThick(S),
    g = thick ? 0 : Math.min(S.dr, Math.floor(S.t / 2));
  for (const u of unitsOf(S, R))
    if (u.kind === 'D') {
      const B = u.bx.filter(b => b.dp),
        k = B.map(b => b.k).join();
      if (!B.length) continue;
      const e = T.get(k);
      if (e) e.n++;
      else T.set(k, { u, B, n: 1 });
    }
  return [...T.values()]
    .map(({ u, B, n }) => {
      const p = k => B.find(b => b.dp === k),
        L = p('L'),
        K = p('K'),
        N = p('N'),
        W = Math.round(p('R').x + p('R').w - L.x),
        D = Math.round(p('F').z + p('F').d - p('B').z);
      const o = dIn
        ? bIn
          ? ['F', 'L', 'R', 'K', 'B']
          : ['F', 'L', 'R', 'B', 'K']
        : bIn
          ? ['L', 'F', 'B', 'K', 'R']
          : ['L', 'F', 'B', 'R', 'K'];
      if (N) o.push('N');
      // Cada tipo de cajón se arma en varios pasos. o = lo que ya está, nw = lo que se coloca en el paso, kv = por dónde entra la base, rl = con rieles
      const nm = `${n > 1 ? 'Cajones' : 'Cajón'}${N ? ` interior${n > 1 ? 'es' : ''}` : ''} de ${W} × ${D} mm`,
        all = o.filter(k => k !== 'N'),
        kv = bIn ? (dIn ? 'z' : 'x') : 'y',
        out = [],
        done = [],
        step = (t, nw, tx, x = {}) => {
          done.push(...nw);
          out.push({
            t: `${nm}: ${t}`,
            sp: [],
            un: [],
            up: true,
            box: { id: u.id, o: [...done], nw, kv, ...x },
            tx: tx.filter(Boolean)
          });
        };
      const rep = n > 1 && `Son ${n} cajones iguales. Arma uno, comprueba que corre bien y repite con los demás.`,
        sq = 'Antes de apretar del todo, mide las dos diagonales: si son iguales, la caja está a escuadra.',
        unir = dIn
          ? 'Los laterales van por dentro: atornilla el frente y la trasera sobre sus puntas, al ras por fuera.'
          : 'Los laterales van por fuera: el frente y la trasera se atornillan entre los dos.';
      if (bIn) {
        const i = all.indexOf('K');
        step('une tres lados', all.slice(0, i), [
          rep,
          g > 0 &&
            `Antes de armar, haz en las cuatro piezas una ranura de ${g} mm de hondo, a 10 mm del borde de abajo y del grueso de la base (${kbOf(S)} mm).`,
          unir
        ]);
        step('pon la base y cierra la caja', all.slice(i), [
          g > 0
            ? `Desliza la base en la ranura y cierra con ${dIn ? 'la trasera' : 'el último lateral'}.`
            : thick
              ? 'La base va por dentro, entre las cuatro piezas, a 10 mm del borde de abajo: atorníllala desde fuera por los cuatro lados.'
              : 'La base va por dentro, entre las cuatro piezas: apóyala en listones atornillados a 10 mm del borde de abajo.',
          sq
        ]);
      } else {
        step(
          'une los cuatro lados',
          all.filter(k => k !== 'K'),
          [rep, unir]
        );
        step(
          thick ? 'atornilla la base' : 'clava la base',
          ['K'],
          [sq, `${thick ? 'Atornilla' : 'Clava'} la base por debajo, de borde a borde.`]
        );
      }
      if (N) step('fija el frente', ['N'], ['Fija el frente del cajón interior desde dentro de la caja.']);
      step(
        'coloca los rieles',
        [],
        [
          'Separa cada corredera en sus dos partes: una va en el cajón y la otra en el mueble.',
          'Atornilla la del cajón en el lateral, a nivel y a la misma altura en los dos lados. Sigue la ficha de tu corredera.',
          dIn &&
            `El riel mide ${D} mm y el lateral ${Math.round(L.d)}: sus extremos quedan sobre las puntas del frente y la trasera.`
        ],
        { rl: true }
      );
      return out;
    })
    .flat();
}
// Posición y encuadre de un cajón suelto, con sus piezas separadas
function boxView(R, st) {
  const B = R.boxes.filter(b => b.un === st.box.id && b.dp && b.dp !== 'N'),
    mn = a => Math.min(...B.map(b => b[a])),
    mx = (a, d) => Math.max(...B.map(b => b[a] + b[d])),
    x = mn('x'),
    y = mn('y'),
    z = mn('z'),
    w = mx('x', 'w') - x,
    h = mx('y', 'h') - y,
    d = mx('z', 'd') - z,
    ex = w * 0.22 + 40,
    ey = h * 0.5 + 50,
    ez = d * 0.22 + 40,
    far = st.box.nw.includes('K') && st.box.kv !== 'y' ? st.box.kv : '',
    kv = { x: [w * 0.5, 0, 0], z: [0, 0, -d * 0.55], y: [0, -ey, 0] }[st.box.kv] || [0, -ey, 0];
  return {
    b: { x, y, z, w, h, d },
    dy: ey + 10 - y,
    v: {
      L: [-ex, 0, 0],
      R: [far === 'x' ? w * 0.64 : ex, 0, 0],
      F: [0, 0, ez],
      B: [0, 0, far === 'z' ? -d * 0.75 : -ez],
      K: kv,
      N: [0, 0, ez * 2]
    },
    c: [x + w / 2 + (far === 'x' ? w * 0.3 : 0), (ey + h) / 2 + 10, z + d / 2 - (far === 'z' ? d * 0.3 : 0)],
    r: Math.hypot(w + 2 * ex + (far === 'x' ? w * 0.2 : 0), h + ey, d + 2 * ez + (far === 'z' ? d * 0.2 : 0)) / 2
  };
}
// Etapas de la guía: el cuerpo, los cajones por separado y lo que se monta después. null si no lleva cajones
function stages(A) {
  const a = A.findIndex(s => s.box);
  if (a < 0) return null;
  let b = a;
  while (A[b + 1]?.box) b++;
  return [
    ['Cuerpo', 0],
    ['Cajones', a],
    ['Montaje', b + 1]
  ].filter(([, i], n, L) => i < A.length && (n === L.length - 1 || L[n + 1][1] > i));
}
// Pasos según la secuencia del mueble. un = unidades que se colocan en el paso
function seqSteps(S, R) {
  S = noTop(S);
  const m = seqOf(S),
    U = unitsOf(S, R),
    B = buildSteps(S, R),
    tj = B.filter(s => s.t === 'Colocar la tarja');
  for (const s of B) if (!s.box) s.un = [...new Set(R.boxes.filter(b => s.sp.includes(b.sp)).map(b => b.un))];
  if (m === 'rec') return B;
  const at = t => B.find(s => s.t === t),
    prep = at('Preparar y marcar'),
    fix = at('Levantar, nivelar y fijar'),
    end = B[B.length - 1],
    fin = {
      t: R.hw.pull ? 'Agarraderas y revisión' : 'Revisión final',
      un: [],
      sp: [],
      tx: end.tx.filter(t => !/^(Pon los soportes|Monta la barra)/.test(t))
    },
    by = new Map(U.map(u => [u.id, u]));
  const fx = {
    ...fix,
    t: m === 'up' ? 'Nivelar y fijar' : fix.t,
    tx:
      m === 'up'
        ? [
            `Pega el mueble a la pared y nivélalo con ${S.pat ? 'las patas' : 'cuñas'}.`,
            S.fo === false && noBack,
            S.pat && `Lleva ${R.hw.leg} patas de ${S.ph} mm, con ${S.ps} tornillo${S.ps > 1 ? 's' : ''} cada una.`,
            'Fíjalo a la pared antes de colgar puertas o meter cajones, para que no se vuelque.'
          ].filter(Boolean)
        : fix.tx
  };
  if (m === 'free') return [{ ...prep, un: prep.un }, { ...fx, un: [] }, ...B.filter(s => s.box), ...tj, fin];
  const on = new Set(),
    body = [],
    two = S.H > 1500,
    st = B.find(s => s.sp.includes('X')),
    low = n => n[0].toLowerCase() + n.slice(1);
  for (const id of orderOf(S, R, m, S.seq?.o)) {
    if (id === FIX) {
      body.push({ ...fx, un: [], id });
      on.add(id);
      continue;
    }
    const u = by.get(id),
      k = u.kind;
    if (k === 'D' && !body.some(s => s.box)) body.push(...B.filter(s => s.box)); // las cajas se arman antes de meter la primera
    const tx = [],
      J = U.filter(v => v !== u && on.has(v.id) && CARC.includes(v.kind) && touch(u, v)),
      n = J.map(v => low(v.name)),
      nm = [...new Set(n)]
        .map(x => {
          const c = n.filter(y => y === x).length;
          return c > 1 ? `${c} × ${x}` : x;
        })
        .join(', ');
    const first = !on.size;
    if (CARC.includes(k)) {
      if (first)
        tx.push(
          m === 'up'
            ? 'Es la primera pieza. Ponla en su sitio definitivo y a nivel, un poco separada de la pared.'
            : 'Es la primera pieza. Trabaja con el mueble acostado sobre su parte trasera, en un piso limpio.'
        );
      if (k === 'J')
        tx.push(
          `Va de pie, con la cara de abajo a ${Math.round(u.y)} mm del piso y metida ${Math.round(S.D - u.z - u.d)} mm desde el frente de los costados.`
        );
      if (k === 'S') tx.push(`Va con la cara de abajo a ${Math.round(u.y)} mm del piso.`);
      if (nm) tx.push(`Se atornilla a: ${nm}. Perfora antes de cada tornillo.`);
      if (first || k === 'L' || k === 'R') tx.push('El canto pegado va hacia el frente.');
      if (m === 'up' && 'LRV'.includes(k) && two)
        tx.push('Entre dos personas: una la sujeta a plomo mientras la otra atornilla.');
      if (
        'LR'.includes(k) &&
        !first &&
        U.some(v => v.kind === 'S' && v.ci === (k === 'L' ? 0 : S.cols.length - 1) && on.has(v.id))
      )
        tx.push('Atornilla también las repisas fijas ya puestas.');
    } else if (k === 'F')
      tx.push(
        m === 'up'
          ? 'Con el mueble separado de la pared, trabaja por detrás.'
          : 'Voltea el mueble boca abajo, con ayuda, sobre una manta o cartón.',
        'Mide las dos diagonales. Si no son iguales, empuja la esquina de la más larga hasta igualarlas.',
        ...backTx(S)
      );
    else if (k === 'X') tx.push(...(st?.tx || []));
    else if (k === 'G')
      tx.push(
        `Su lado izquierdo va ${u.x < 0 ? `${Math.round(-u.x)} mm por fuera del costado izquierdo` : `a ${Math.round(u.x)} mm`}, su parte de abajo a ${Math.round(u.y)} y su parte de atrás a ${Math.round(u.z)}, medidos desde la esquina de abajo, a la izquierda y atrás del cuerpo.`,
        nm ? `Se atornilla a: ${nm}.` : 'Fíjala a la pared o con escuadras.'
      );
    else if (k === 'D')
      tx.push(
        u.bx.some(b => b.sp === 'U') && 'Atornilla primero los suplementos en el lado de las bisagras.',
        'Usa la caja ya armada, con sus rieles. Atornilla al mueble la otra parte, a nivel y a la misma altura en los dos lados, y comprueba que corre sin rozar.'
      );
    else if (k === 'O') {
      const d = u.bx.find(b => b.sp === 'O');
      tx.push(
        'Coloca las bisagras en las cazoletas y las bases en el costado.',
        'Cuelga la puerta y ajusta hasta que las luces queden iguales.',
        d?.flap && 'Sujétala mientras montas los pistones o compases.'
      );
    } else if (k === 'Q')
      tx.push(
        u.bx[0].ff
          ? `Va fijo: atorníllalo desde dentro ${railOn(S) && !anyG(S) ? 'al amarre delantero' : 'con escuadras a los costados'}.`
          : 'Preséntalo con cuñas del grueso de la luz y fíjalo a la caja desde dentro. Ajusta antes de apretar del todo.'
      );
    else if (k === 'W') tx.push(`Pon los soportes y apóyala con la cara de abajo a ${Math.round(u.y)} mm del piso.`);
    else if (k === 'B') tx.push(`Monta los soportes a ${Math.round(u.y)} mm del piso y coloca la barra.`);
    const w = m === 'own' ? early(u, U, on) : [];
    body.push({
      t: u.name + (u.at ? `, ${u.at}` : ''),
      un: [id],
      sp: [u.sp],
      id,
      tx: tx.filter(Boolean),
      w,
      back: k === 'F',
      up: k === 'D'
    });
    on.add(id);
  }
  return [prep, ...body, ...tj, fin];
}
// Corte guillotina con tableros enteros (M) y retazos (stock). Prueba muchos acomodos y devuelve el mejor de cada forma:
// '' menos tableros y el sobrante más grande; 'c' los mismos tableros con menos cortes; 's' tiras a lo largo.
// El azar es fijo: las mismas piezas dan siempre el mismo plano.
const packs = new Map();
function pack(parts, M, cut, rot, stock, mode = '') {
  const key = JSON.stringify([
    parts.map(p => [p.id, p.q, p.cL, p.cA]),
    M.SL,
    M.SA,
    cut,
    !!rot,
    stock.map(o => [o.id, o.q, o.l, o.a])
  ]);
  let e = packs.get(key);
  if (!e) {
    e = packAll(parts, M, cut, rot, stock);
    if (packs.size > 40) packs.clear();
    packs.set(key, e);
  }
  return structuredClone(e[mode] || e['']);
}
function packAll(parts, M, cut, rot, stock) {
  const K = cut.kerf,
    tr = cut.trim,
    L = M.SL - 2 * tr + K,
    A = M.SA - 2 * tr + K,
    items = [],
    bad = new Set();
  const offs = stock.flatMap(o => Array.from({ length: o.q }, () => o)).sort((p, q) => p.l * p.a - q.l * q.a);
  const fits = (l, a, X, Y) => (l <= X && a <= Y) || (rot && a <= X && l <= Y);
  for (const p of parts)
    for (let i = 0; i < p.q; i++) {
      const l = p.cL + K,
        a = p.cA + K;
      fits(l, a, L, A) ? items.push({ id: p.id, l, a }) : bad.add(p.id);
    }
  const sorts = [
    (p, q) => q.l * q.a - p.l * p.a,
    (p, q) => q.a - p.a || q.l - p.l,
    (p, q) => q.l - p.l || q.a - p.a,
    (p, q) => Math.max(q.l, q.a) - Math.max(p.l, p.a)
  ];
  const big = f => Math.max(f.l, f.a) - K >= cut.minL && Math.min(f.l, f.a) - K >= cut.minA;
  const shop = () => {
    const bins = [],
      left = offs.slice(),
      add = (l, a, t, off) => {
        const b = { L: l, A: a, tr: t, off, X: l - 2 * t + K, Y: a - 2 * t + K, cuts: 0, put: [], free: [], st: [], u: 0 };
        bins.push(b);
        return b;
      };
    return {
      bins,
      open(it) {
        const i = left.findIndex(o => fits(it.l, it.a, o.l + K, o.a + K));
        if (i < 0) return add(M.SL, M.SA, tr, '');
        const o = left.splice(i, 1)[0];
        return add(o.l, o.a, 0, o.id);
      }
    };
  };
  const lay = (b, it, x, y, l, a) => b.put.push({ id: it.id, x: x + b.tr, y: y + b.tr, l: l - K, a: a - K });
  // Pieza por pieza en el hueco libre donde menos sobra
  const free = (list, split) => {
    const { bins, open } = shop();
    for (const it of list) {
      const find = () => {
        let r = null;
        for (const sh of bins) {
          sh.free.forEach((f, fi) => {
            for (const o of rot ? [0, 1] : [0]) {
              const l = o ? it.a : it.l,
                a = o ? it.l : it.a;
              if (l <= f.l && a <= f.a) {
                const sc = Math.min(f.l - l, f.a - a);
                if (!r || sc < r.sc) r = { sc, sh, f, fi, l, a };
              }
            }
          });
          if (r) break;
        }
        return r;
      };
      let r = find();
      if (!r) {
        const b = open(it);
        b.free.push({ x: 0, y: 0, l: b.X, a: b.Y });
        r = find();
      }
      const { sh, f, fi, l, a } = r;
      sh.free.splice(fi, 1);
      lay(sh, it, f.x, f.y, l, a);
      sh.cuts += (f.l - l > 0.5) + (f.a - a > 0.5);
      const h = split === 0 ? f.l - l < f.a - a : split === 1;
      sh.free.push(
        ...(h
          ? [
              { x: f.x + l, y: f.y, l: f.l - l, a },
              { x: f.x, y: f.y + a, l: f.l, a: f.a - a }
            ]
          : [
              { x: f.x + l, y: f.y, l: f.l - l, a: f.a },
              { x: f.x, y: f.y + a, l, a: f.a - a }
            ]
        ).filter(q => q.l > K && q.a > K)
      );
    }
    return bins;
  };
  // Tiras completas a lo largo; cada tira se trocea a lo ancho y en cada trozo se apilan piezas de largo parecido
  const strips = (list, tol) => {
    const { bins, open } = shop(),
      ways = (it, b) =>
        (rot
          ? [
              [it.l, it.a],
              [it.a, it.l]
            ]
          : [[it.l, it.a]]
        ).filter(([l, a]) => l <= b.X && a <= b.Y);
    for (const it of list) {
      let r = null;
      const see = o => {
        if (!r || o.w < r.w) r = o;
      };
      for (const b of bins)
        for (const [l, a] of ways(it, b))
          for (const s of b.st) {
            for (const c of s.col) if (c.l >= l && c.l - l <= 60 && s.a - c.u >= a) see({ w: (c.l - l) * a, b, s, c, l, a });
            if (a <= s.a && b.X - s.u >= l) see({ w: (s.a - a) * l, b, s, l, a });
          }
      if (!r || r.w > it.l * it.a * tol) {
        let n = null;
        for (const b of bins) {
          for (const [l, a] of ways(it, b)) if (b.Y - b.u >= a && (!n || a < n.a)) n = { b, l, a };
          if (n) break;
        }
        if (!n && !r) {
          const b = open(it),
            [l, a] = ways(it, b).sort((p, q) => p[1] - q[1])[0];
          n = { b, l, a };
        }
        if (n) {
          const s = { y: n.b.u, a: n.a, u: 0, col: [] };
          n.b.st.push(s);
          if (n.b.Y - n.b.u - n.a > 0.5) n.b.cuts++;
          n.b.u += n.a;
          r = { ...n, s };
        }
      }
      const { b, s, l, a } = r;
      let c = r.c;
      if (!c) {
        c = { x: s.u, l, u: 0 };
        s.col.push(c);
        s.u += l;
        if (b.X - s.u > 0.5) b.cuts++;
      } else if (c.l - l > 0.5) b.cuts++;
      lay(b, it, c.x, s.y + c.u, l, a);
      c.u += a;
      if (s.a - c.u > 0.5) b.cuts++;
    }
    for (const b of bins) {
      b.free.push({ x: 0, y: b.u, l: b.X, a: b.Y - b.u });
      for (const s of b.st) {
        b.free.push({ x: s.u, y: s.y, l: b.X - s.u, a: s.a });
        for (const c of s.col) b.free.push({ x: c.x, y: s.y + c.u, l: c.l, a: s.a - c.u });
      }
    }
    return bins;
  };
  let sd = 7;
  const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
  const mix = (s, k) =>
    items
      .slice()
      .sort(s)
      .map((p, i) => [p, k ? i + (rnd() - 0.5) * items.length * k : i])
      .sort((p, q) => p[1] - q[1])
      .map(p => p[0]);
  const best = {},
    all = { c: [], s: [] };
  const see = (bins, ms) => {
    const n = bins.filter(b => !b.off).length,
      no = bins.length - n,
      cuts = bins.reduce((s, b) => s + b.cuts, 0),
      g = Math.max(0, ...bins.flatMap(b => b.free.filter(big).map(f => (f.l - K) * (f.a - K))));
    for (const m of ms) if (m) all[m].push({ n, no, cuts, bins });
    for (const m of ms) {
      const sc = m === '' ? [n, no, -g, cuts] : [n, no, cuts, -g],
        o = best[m],
        i = o ? sc.findIndex((v, i) => v !== o.sc[i]) : 0;
      if (!o || (i >= 0 && sc[i] < o.sc[i])) best[m] = { sc, bins };
    }
  };
  const tries = items.length ? Math.max(24, Math.min(300, Math.floor(24000 / items.length))) : 0;
  if (items.length) {
    for (const s of sorts) for (const sp of [0, 1, 2]) see(free(mix(s, 0), sp), ['', 'c']);
    for (let k = 0; k < tries; k++) see(free(mix(sorts[k % 4], 0.35), k % 3), ['', 'c']);
    const tols = [0.35, 0.1, 0.9];
    for (let k = 0; k < Math.max(12, tries * 0.6); k++)
      see(strips(mix(sorts[k % 4], k < 12 ? 0 : 0.3), tols[Math.floor(k / 4) % 3]), ['', 'c', 's']);
  }
  const done = bins =>
    bins
      .slice()
      .sort((p, q) => !!q.off - !!p.off)
      .map(s => {
        const o = {
          L: s.L,
          A: s.A,
          off: s.off,
          put: s.put,
          rest: s.free.filter(big).map(f => ({ x: f.x + s.tr, y: f.y + s.tr, l: Math.floor(f.l - K), a: Math.floor(f.a - K) }))
        };
        o.cuts = cutSeq(o, K)?.n || 0;
        return o;
      });
  const out = {},
    tot = S => S.reduce((a, s) => a + s.cuts, 0);
  for (const m of ['', 'c', 's']) out[m] = done(best[m]?.bins || []);
  // El recuento final es el de la secuencia real: se repasa con los mejores candidatos
  for (const m of ['c', 's']) {
    const b = best[m];
    if (!b) continue;
    const L = all[m]
      .filter(o => o.n === b.sc[0] && o.no === b.sc[1])
      .sort((p, q) => p.cuts - q.cuts)
      .slice(0, 20)
      .map(o => done(o.bins));
    if (m === 'c') L.push(out['']);
    for (const S of L) if (tot(S) < tot(out[m])) out[m] = S;
  }
  for (const m in out) out[m] = { bad: [...bad], sheets: out[m] };
  return out;
}
// Orden de cortes de un tablero: siempre de lado a lado del trozo que se tiene en la mano.
// Primero se separan las tiras; luego cada tira se termina entera antes de pasar a la siguiente.
// Sale del plano ya hecho, así también sirve para los que se cortaron con una versión anterior.
function cutSeq(s, K = 4) {
  const its = [...s.put.map(p => ({ ...p, p: 1 })), ...s.rest.map(r => ({ ...r }))];
  if (!s.put.length) return null;
  const t = Math.min(...its.map(p => p.x), ...its.map(p => p.y)),
    D = { x: 'l', y: 'a' },
    O = { x: 'y', y: 'x' },
    r1 = v => Math.round(v * 10) / 10;
  let bad = false;
  const groups = (I, c) => {
    const e = D[c],
      o = I.slice().sort((p, q) => p[c] - q[c]),
      G = [];
    for (const p of o) {
      const g = G[G.length - 1];
      if (g && p[c] < g.e + K - 0.6) {
        g.I.push(p);
        g.e = Math.max(g.e, p[c] + p[e]);
      } else G.push({ s: p[c], e: p[c] + p[e], I: [p] });
    }
    return G;
  };
  const what = (I, R) => {
    const P = I.filter(p => p.p),
      q = I[0],
      z = { l: r1(R.l), a: r1(R.a) };
    if (!I.length) return { k: 'w', ...z };
    if (I.length === 1 && Math.abs(q.l - R.l) < (q.p ? 0.51 : 1.5) && Math.abs(q.a - R.a) < (q.p ? 0.51 : 1.5))
      return q.p ? { k: 'p', ids: [q.id], l: q.l, a: q.a } : { k: 'r', l: q.l, a: q.a };
    return { k: P.length > 1 ? 'g' : P.length ? '1' : 'r', ids: P.map(p => p.id), ...z };
  };
  // Nodo: trozo R con sus piezas I. c es el eje a lo largo del que se van separando los grupos
  const node = (R, I, c) => {
    // Los sobrantes se guardan en milímetros enteros: aquí llegan hasta el borde
    I = I.map(p => {
      if (p.p) return p;
      const q = { ...p };
      for (const k of ['x', 'y']) {
        const w = R[k] + R[D[k]] - q[k] - q[D[k]];
        if (w > 0 && w < 1.5) q[D[k]] += w;
      }
      return q;
    });
    const e = D[c],
      o = O[c],
      f = D[o],
      E = R[c] + R[e],
      F = R[o] + R[f],
      B = { ...R, ids: I.filter(p => p.p).map(p => p.id), cuts: [], kids: [] };
    let G = groups(I, c);
    if (G.length < 2 && groups(I, o).length > 1) return node(R, I, o);
    if (G.length < 2 && I.length > 1) {
      bad = true;
      return B;
    }
    const cut = (ax, at, m, out, left) => {
      const h = ax === 'y';
      B.cuts.push({
        d: h ? 'l' : 'a',
        m: r1(m),
        at: at + K / 2,
        x1: h ? R.x : at + K / 2,
        x2: h ? R.x + R.l : at + K / 2,
        y1: h ? at + K / 2 : R.y,
        y2: h ? at + K / 2 : R.y + R.a,
        out,
        left
      });
    };
    // Sobra pareja en el otro sentido: se quita de una vez, antes de separar
    const mx = I.reduce((m, p) => Math.max(m, p[o] + p[f]), 0);
    if (
      F - mx > 0.5 &&
      (I.length === 1 ||
        G.filter(g => Math.abs(Math.max(...g.I.map(p => p[o] + p[f])) - mx) < 0.01 && groups(g.I, o).length < 2).length > 1)
    ) {
      const Q = { ...R, [f]: mx - R[o] },
        W = { ...R, [o]: mx + K, [f]: F - mx - K };
      cut(o, mx, mx - R[o], what(I, Q), { k: 'w', l: r1(W.l), a: r1(W.a) });
      R = { ...R, [f]: mx - R[o] };
    }
    let pos = R[c];
    // Hueco entre dos grupos: el corte va pegado al siguiente y lo que sobra se quita después a cada pieza
    for (let i = 0; i < G.length - 1; i++) if (G[i + 1].s - K - G[i].e > 0.5) G[i].e = G[i + 1].s - K;
    G.forEach((g, i) => {
      if (g.s - pos > 0.5) {
        cut(c, g.s - K, g.s - K - pos, { k: 'w', l: 0, a: 0 });
        pos = g.s;
      }
      const Q = { ...R, [c]: pos, [e]: g.e - pos },
        n = G[i + 1],
        end = E - g.e;
      if (end > 0.5) {
        const W = { ...R, [c]: g.e + K, [e]: end - K };
        cut(
          c,
          g.e,
          g.e - pos,
          what(g.I, Q),
          n ? (i === G.length - 2 && E - n.e <= 0.5 ? what(n.I, W) : null) : { k: 'w', l: r1(W.l), a: r1(W.a) }
        );
      }
      if (g.I.length > 1 || what(g.I, Q).k === '1') B.kids.push(node(Q, g.I, o));
      pos = g.e + K;
    });
    return B;
  };
  const L = s.L - 2 * t,
    A = s.A - 2 * t,
    R = { x: t, y: t, l: L, a: A },
    T = c => {
      bad = false;
      const b = node(R, its, c),
        l = [],
        go = (b, d) => {
          if (b.cuts.length) l.push({ ...b, d, kids: 0 });
          b.kids.forEach(k => go(k, d + 1));
        };
      go(b, 0);
      let n = 0;
      for (const b of l) for (const c of b.cuts) c.n = ++n;
      return { t, n, blocks: l, bad };
    };
  const a = T('y'),
    b = groups(its, 'x').length > 1 ? T('x') : null;
  let r = a.bad ? b : !b || b.bad || a.n <= b.n ? a : b;
  return r && !r.bad && r.n ? r : null;
}
function planAll(Q, G, mode) {
  const keys = [...new Set(Q.parts.map(p => p.mat + '|' + p.th))].sort((a, b) => a.startsWith('fondo') - b.startsWith('fondo'));
  return keys.map(key => {
    const [m, th] = key.split('|'),
      M = m === 'fondo' ? G.fondo : matIn(G, m);
    return {
      key,
      mat: m,
      th: +th,
      ...pack(
        Q.parts.filter(p => p.mat === m && p.th === +th),
        M,
        G.cut,
        m === 'fondo' || !M.veta,
        G.off.filter(o => o.mat === m && o.t === +th),
        mode
      )
    };
  });
}
// Resumen de un plano: tableros nuevos, retazos usados, cortes y el sobrante más grande de melamina
function packSum(P) {
  const sh = P.flatMap(g => g.sheets),
    n = sh.filter(s => !s.off).length,
    big = P.filter(g => g.mat !== 'fondo')
      .flatMap(g => g.sheets.flatMap(s => s.rest))
      .sort((p, q) => q.l * q.a - p.l * p.a)[0];
  return { n, off: sh.length - n, cuts: sh.reduce((a, s) => a + (s.cuts || 0), 0), big };
}
const r2 = v => Math.round((v + 1e-9) * 100) / 100;
// Los tableros nuevos se reparten entre los muebles según la superficie que usa cada uno.
// Precio por hora y ganancia: los del proyecto o, si no tiene, los del taller
const rtOf = (J, G) => J.rt ?? G.biz.rate,
  mgOf = (J, G) => J.mg ?? G.biz.margin;
function costs(J, G, Q, P) {
  const pr = G.pr,
    sum = o => Object.values(o).reduce((a, b) => a + b, 0),
    rows = J.items.map(() => ({ mat: 0, hw: 0, lab: 0 })),
    boards = [];
  for (const g of P) {
    const M = g.mat === 'fondo' ? G.fondo : matIn(G, g.mat),
      n = g.sheets.filter(s => !s.off).length,
      c = n * M.price,
      ps = Q.parts.filter(p => p.mat === g.mat && p.th === g.th),
      ar = ps.reduce((a, p) => a + p.q * p.L * p.A, 0) || 1;
    boards.push({ key: g.key, mat: g.mat, th: g.th, n, off: g.sheets.length - n, price: M.price, c });
    ps.forEach(p => (rows[p.it].mat += (c * p.q * p.L * p.A) / ar));
  }
  const tot = {
    sink: [],
    leg: {},
    ls: 0,
    edge: 0,
    hinge: 0,
    push: 0,
    lift: 0,
    stay: 0,
    slide: {},
    pull: 0,
    rod: 0,
    pin: 0,
    screw: 0,
    ht: {}
  };
  J.items.forEach((S, i) => {
    const R = Q.items[i],
      h = R.hw,
      q = S.q;
    rows[i].hw =
      q *
      (R.edge * pr.c +
        Object.entries(h.ht).reduce((a, [k, n]) => a + n * hingeIn(G.hinges, k.split('|')[0], G.hw.hinge).price, 0) +
        h.push * pr.e +
        h.lift * pr.l +
        h.stay * pr.b +
        sum(h.slide) * pr.s +
        h.pull * pr.j +
        h.rod * pr.r +
        h.leg * pr.p +
        pr.x +
        (S.sk ? S.skp : 0));
    rows[i].lab = q * S.hrs * rtOf(J, G);
    tot.edge += q * R.edge;
    tot.ls += q * h.ls;
    if (S.sk) tot.sink.push({ q, S });
    if (h.leg) tot.leg[S.ph] = (tot.leg[S.ph] || 0) + q * h.leg;
    for (const k of ['hinge', 'push', 'lift', 'stay', 'pull', 'rod', 'pin', 'screw']) tot[k] += q * h[k];
    for (const k of ['slide', 'ht']) for (const l in h[k]) tot[k][l] = (tot[k][l] || 0) + q * h[k][l];
  });
  for (const p of Q.parts)
    if (p.cd) {
      const e = ((2 * p.L) / 1000) * 1.1;
      tot.edge += e;
      rows[p.it].hw += e * pr.c;
    }
  rows.forEach(r => {
    r.cost = r.mat + r.hw + r.lab;
    r.sale = r2(r.cost * (1 + mgOf(J, G) / 100));
  });
  const ct = J.mon?.ct,
    topc = ct ? r2((ct.pr * ct.mm) / 1000) : 0,
    tops = r2(topc * (1 + mgOf(J, G) / 100)),
    s = k => r2(rows.reduce((a, r) => a + r[k], 0) + (k === 'cost' ? topc : k === 'sale' ? tops : 0)),
    sub = r2(s('sale') + J.extra),
    tax = r2((sub * G.biz.tax) / 100);
  return {
    rows,
    boards,
    tot,
    top: { cost: topc, sale: tops },
    nslide: sum(tot.slide),
    mat: s('mat'),
    hw: s('hw'),
    lab: s('lab'),
    cost: s('cost'),
    sale: s('sale'),
    profit: r2(s('sale') - s('cost')),
    sub,
    tax,
    total: r2(sub + tax)
  };
}
