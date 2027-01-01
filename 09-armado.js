// Pestaña Armado: pasos de cada mueble, números de pieza, vistas Cliente, Diseñador e Instalador, cotas, persona y secuencia.

// ---------- Armado: 3D con el número de cada pieza y pasos ----------
let ms = 'u',
  vm = 'c',
  stp = -1,
  PID = [],
  shown = null,
  P3 = null; // ms: armar (a) o ubicar (u); vm: 3D para cliente (c), diseñador (d) o instalador (i)
// inR: en Diseñador hay un mueble elegido dentro del lugar; el 3D muestra todo el lugar y el panel, ese mueble
let inR = false;
const inRoom = () => inR && ds !== 'l' && tab === 'd' && is3 && des() && !!room();
const isSet = () => (tab === 'm' && ms !== 'a') || (tab === 'd' && ds === 'l') || inRoom(),
  isArm = () => tab === 'm' && ms === 'a',
  inst = () => isArm() || vm === 'i',
  des = () => !isArm() && vm === 'd';
const pids = i =>
  (PID[i] ??= (() => {
    const m = new Map();
    for (const p of project(J, G).parts) if (p.it === i) m.set(p.k, p);
    return m;
  })());
const stepsOf = i =>
    backTxt(i, seqSteps(recP && stp >= 0 && i === J.cur ? { ...J.items[i], seq: undefined } : J.items[i], RS[i])),
  OFF = {
    G: [0, 0, 1],
    J: [0, 0, 2],
    L: [-1, 0, 0],
    R: [1, 0, 0],
    T: [0, 1, 0],
    F: [0, 0, -1.6],
    X: [0, 0, 0],
    S: [0, 0, 2],
    V: [0, 0, 1.6],
    D: [0, 0, 1],
    O: [0, 0, 1.8],
    Q: [0, 0, 1.8],
    W: [0, 0, 1.8],
    B: [0, 0, 1.4]
  };
const mix = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
// Piezas dibujadas de un mueble. o: put = posición, u = clave en el conjunto, step/steps = paso de armado, inst = con números, ids = piezas
function pieces(s, r, o) {
  const look = m => {
      const i = IMG.get(m.id)?.img;
      return { color: m.color, img: i?.complete && i.naturalWidth ? i : null, tw: m.tw, th: m.th };
    },
    lk = { b: look(M(s.cb)), f: look(M(s.cf)), l: look(M(s.cl || s.cf)), k: { color: FONDO }, m: { color: '#dfe3ea' } },
    kc = dark(M(s.cf).color) ? '#d9dade' : '#22252e',
    L = [];
  const now = o.steps ? new Set(o.steps[o.step].un) : null,
    old = o.steps ? new Set(o.steps.slice(1, Math.max(1, o.step)).flatMap(x => x.un)) : null,
    D = Math.max(110, Math.min(260, Math.max(s.W, s.H) * 0.11)),
    bx = o.steps?.[o.step].box,
    bv = bx && boxView(r, o.steps[o.step]);
  if (bx) {
    for (const b of r.boxes)
      if (b.un === bx.id && bx.o.includes(b.dp)) {
        const nw = bx.nw.includes(b.dp),
          e = !nw ? 0 : o.fly ? o.fly(b.dp) : 1;
        if (e === null) continue;
        const v = bv.v[b.dp];
        L.push({
          ...b,
          ...lk[b.bf ? 'f' : b.sp === 'F' && s.bg ? 'b' : b.mat],
          x: b.x + v[0] * e,
          y: b.y + bv.dy + v[1] * e,
          z: b.z + v[2] * e,
          piv: null,
          mv: undefined,
          pc: nw && b.k ? o.ids.get(b.k) : null
        });
      }
    if (bx.rl)
      for (const [k, q] of [
        ['L', -1],
        ['R', 1]
      ]) {
        const e = o.fly ? o.fly('r' + k) : 1,
          B = bv.b;
        if (e === null) continue;
        const h = Math.min(45, B.h * 0.5);
        L.push({
          x: (q < 0 ? B.x - 13 : B.x + B.w) + q * (B.w * 0.16 + 30) * e,
          y: B.y + bv.dy + (B.h - h) / 2,
          z: B.z,
          w: 13,
          h,
          d: B.d,
          color: '#aeb6c4',
          g: 'z',
          piv: null,
          mv: undefined,
          pc: null
        });
      }
    return L;
  }
  for (const b of r.boxes) {
    if ((!o.inst && b.hinge && !o.hinges) || (o.noF && (b.mat === 'f' || b.hinge))) continue;
    let p = o.put(b),
      lay = b.mat === 'c' ? look(M(b.cm)) : lk[b.bf ? 'f' : b.sp === 'F' && s.bg ? 'b' : b.mat],
      lab = o.inst;
    if (b.xi === xi && b.mat === 'c' && s === S && xpDes() && des()) lay = { color: mix(lay.color, '#ffd23f', 0.6) };
    if (o.steps) {
      const cur = now.has(b.un);
      if (!cur && !old.has(b.un)) continue;
      lab = cur;
      if (!cur) lay = { color: mix(lay.color, '#d5d9e4', 0.8) };
      else if (o.step) {
        const e = o.fly ? o.fly(b.un) : 1;
        if (e === null) continue;
        const F = o.fly ? 1.7 * e : 1;
        let v = OFF[b.sp[0]] || [0, 0, 0];
        if (b.sp === 'X') v = b.bf ? [0, 0, 1] : b.h <= s.t + 1 ? [0, b.y < 0 ? -1 : 1, 0] : b.x < 0 ? [-1, 0, 0] : [1, 0, 0];
        p = {
          ...p,
          x: p.x + v[0] * D * F,
          y: p.y + v[1] * D * F,
          z: p.z + (v[2] * D + (b.sp === 'D' ? (b.slide || 0) * 0.7 : 0)) * F
        };
      }
    }
    if (o.pale) lay = { color: mix(lay.color, '#d5d9e4', 0.75) };
    if (o.gone?.has(b.un)) {
      lay = { color: mix(lay.color, '#d5d9e4', 0.8) };
      lab = false;
    }
    if (o.pk === b.un && o.pk) lay = { color: '#ffd23f' };
    const mv = o.u ? undefined : b.mv,
      gh = o.gh && b.mat === 'f';
    {
      const V = {
        ...b,
        ...lay,
        ...p,
        ...(gh ? { gh: 0.16 } : {}),
        mv,
        mu: o.u ? b.mv : undefined,
        u: o.u,
        pc: lab && b.k ? o.ids.get(b.k) : null
      };
      if (b.ho)
        for (const [n, q] of holed(b)
          .sort((p, q) => q.w * q.h * q.d - p.w * p.h * p.d)
          .entries())
          L.push({
            ...V,
            pc: n ? null : V.pc,
            x: p.x + q.x - b.x,
            y: p.y + q.y - b.y,
            z: p.z + q.z - b.z,
            w: q.w,
            h: q.h,
            d: q.d
          });
      else L.push(V);
    }
    if (b.mat === 'f' && !b.nopull && !o.steps) {
      const h = handle(b, s.H);
      L.push({
        x: p.x + h.x - b.x,
        y: p.y + h.y - b.y,
        z: p.z + b.d,
        w: h.w,
        h: h.h,
        d: 22,
        color: kc,
        g: 'y',
        piv: p.piv,
        wv: p.wv,
        mv,
        mu: o.u ? b.mv : undefined,
        u: o.u,
        ...(gh ? { gh: 0.4 } : {})
      });
    }
  }
  if (!o.steps) for (const b of r.sink?.boxes || []) L.push({ ...b, ...o.put(b), mv: undefined, u: o.u, pc: null });
  if (!o.steps) for (const b of r.legs) L.push({ ...b, ...o.put(b), color: LEGC, mv: undefined, u: o.u, pc: null });
  return L;
}
// Números que se ven sin taparse: primero uno de cada pieza distinta, luego las repetidas
function marks3(t, L, view, W, H, size, busy = []) {
  const eye = t.project,
    out = [],
    used = [...busy],
    cand = L.filter(s => s.pc),
    L0 = L.some(s => s.gh) ? L.filter(s => !s.gh) : L,
    seen = new Set(),
    order = [...cand.filter(s => !seen.has(s.pc.id) && seen.add(s.pc.id))];
  for (const s of cand) if (!order.includes(s)) order.push(s);
  for (const s of order) {
    const w = String(s.pc.id).length * size * 0.6 + size * 0.7,
      h = size * 1.35;
    let ok = false;
    const big = [s.w, s.h, s.d],
      ax = [0, 1, 2].sort((a, b) => big[a] - big[b])[0],
      oth = [0, 1, 2].filter(i => i !== ax);
    for (const [i, j] of [
      [0.5, 0.5],
      [0.5, 0.25],
      [0.5, 0.75],
      [0.25, 0.5],
      [0.75, 0.5],
      [0.12, 0.5],
      [0.88, 0.5],
      [0.5, 0.1],
      [0.5, 0.9]
    ]) {
      for (const side of [1, 0]) {
        const P = [s.x, s.y, s.z];
        P[ax] += side * big[ax];
        P[oth[0]] += i * big[oth[0]];
        P[oth[1]] += j * big[oth[1]];
        const q = t.project(spin(P, s.piv), ...view),
          x = ((q[0] + 1) / 2) * W,
          y = ((1 - q[1]) / 2) * H;
        if (
          x < w / 2 ||
          x > W - w / 2 ||
          y < h / 2 ||
          y > H - h / 2 ||
          used.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 + 1 && Math.abs(r[1] - y) < (r[3] + h) / 2 + 1)
        )
          continue;
        if (t.pick(...q, s.gh ? L : L0, ...view).s !== s) continue;
        used.push([x, y, w, h]);
        out.push({ id: s.pc.id, x, y, w, h });
        ok = true;
        break;
      }
      if (ok) break;
    }
  }
  return out;
}
const spin = (P, v) => {
  if (!v) return P;
  const c = Math.cos(v.a),
    n = Math.sin(v.a);
  if (v.ax) {
    const y = P[1] - v.y,
      z = P[2] - v.z;
    return [P[0], y * c - z * n + v.y, y * n + z * c + v.z];
  }
  const x = P[0] - v.x,
    z = P[2] - v.z;
  return [x * c + z * n + v.x, P[1], -x * n + z * c + v.z];
};
let tagT = 0;
function tags3() {
  // rótulos sobre el 3D
  const box = $('tags3');
  clearTimeout(tagT);
  if (!T || !is3 || !(inst() || (des() && dz.num))) {
    box.replaceChildren();
    return;
  }
  const put = (L, c) =>
      box.replaceChildren(
        ...L.map(m => {
          const e = document.createElement('b');
          e.textContent = m.t;
          e.style.left = m.x + 'px';
          e.style.top = m.y + 'px';
          e.className = c + (m.on ? ' on' : '');
          return e;
        })
      ),
    v = gl,
    W = v.clientWidth,
    H = v.clientHeight;
  if (isSet()) {
    const seen = setSeen(),
      q = sst >= 0 && setSteps()[sst].j;
    put(
      (isLU() ? J.mon.walls.flatMap((_, w) => (showW(w) ? onWall(w) : [])) : onWall())
        .filter(u => !seen || seen.has(pkey(u.p)))
        .map(u => {
          const [x, y] = T.project(spin([u.p.x + u.w / 2, u.p.y + u.h / 2, u.d], relW(u.p.w)), ...view3());
          return {
            t: code(u.p),
            x: ((x + 1) / 2) * W,
            y: ((1 - y) / 2) * H,
            on: q ? u.p === q.a.p || u.p === q.b.p : pkey(u.p) === mk
          };
        }),
      ''
    );
    return;
  }
  box.replaceChildren();
  tagT = setTimeout(() => {
    if (is3 && (inst() || (des() && dz.num)) && !isSet())
      put(
        marks3(T, solids, view3(), W, H, 15, des() ? dUsed : []).map(m => ({ t: m.id, x: m.x, y: m.y, on: shown === m.id })),
        'pc'
      );
  }, 90);
}
// ---------- Vista de diseñador: cotas y números sobre el 3D ----------
const DKEY = 'taller-melamina-disenador',
  dz = { cot: true, ce: false, num: false, gh: false, per: false };
try {
  const o = JSON.parse(localStorage.getItem(DKEY));
  if (o) for (const k in dz) if (typeof o[k] === 'boolean') dz[k] = o[k];
} catch {}
const ghost = () => des() && dz.gh; // puertas y frentes transparentes
// ---------- Persona de 1,70 m, para dar la escala ----------
const PH = 1700;
let perP = null,
  pdg = null; // perP = sitio elegido {k,x,z}; pdg = arrastre en curso
// Maniquí liso: cada parte es una pila de anillos [y, x, z, radio de lado, radio de frente]
let PMESH = null;
function perMesh() {
  if (PMESH) return PMESH;
  const V = [],
    N = 18,
    col = [0.45, 0.53, 0.68];
  const ball = (x, y, z, a, b, c) =>
    [...Array(9).keys()].map(i => {
      const t = (Math.PI * i) / 8,
        s = Math.max(0.02, Math.sin(t));
      return [y - b * Math.cos(t), x, z, a * s, c * s];
    });
  const part = (K, sub = 3) => {
    const L = [];
    for (let i = 0; i < K.length - 1; i++)
      for (let j = 0; j < sub; j++) {
        const t = j / sub,
          p = K[Math.max(0, i - 1)],
          q = K[i],
          r = K[i + 1],
          s = K[Math.min(K.length - 1, i + 2)];
        L.push(
          q.map((v, k) => {
            const w =
              0.5 *
              (2 * v +
                (r[k] - p[k]) * t +
                (2 * p[k] - 5 * v + 4 * r[k] - s[k]) * t * t +
                (3 * v - p[k] - 3 * r[k] + s[k]) * t * t * t);
            return k > 2 ? Math.max(0.5, w) : w;
          })
        );
      }
    L.push(K[K.length - 1]);
    const P = L.map(([y, x, z, a, b]) =>
        [...Array(N).keys()].map(i => {
          const t = (i / N) * 2 * Math.PI;
          return [x + a * Math.cos(t), y, z + b * Math.sin(t)];
        })
      ),
      n = (i, j) => {
        const A = P[Math.max(0, i - 1)][j],
          B = P[Math.min(P.length - 1, i + 1)][j],
          C = P[i][(j + N - 1) % N],
          D = P[i][(j + 1) % N],
          u = B.map((v, k) => v - A[k]),
          w = D.map((v, k) => v - C[k]);
        let r = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
          l = Math.hypot(...r);
        if (l < 1e-3 || i === 0 || i === P.length - 1) return [0, i ? 1 : -1, 0];
        const o = [P[i][j][0] - L[i][1], 0, P[i][j][2] - L[i][2]];
        if (r[0] * o[0] + r[2] * o[2] < 0) l = -l;
        return r.map(v => v / l);
      };
    const S = P.map((R, i) => R.map((_, j) => n(i, j)));
    for (let i = 0; i < P.length - 1; i++)
      for (let j = 0; j < N; j++) {
        const k = (j + 1) % N;
        for (const [a, b] of [
          [i, j],
          [i + 1, j],
          [i + 1, k],
          [i, j],
          [i + 1, k],
          [i, k]
        ])
          V.push(...P[a][b], ...S[a][b], 0, 0, ...col);
      }
  };
  part([
    [790, 0, 0, 40, 40],
    [820, 0, 0, 130, 92],
    [900, 0, -4, 168, 108],
    [1000, 0, 0, 150, 100],
    [1080, 0, 4, 134, 92],
    [1190, 0, 8, 154, 108],
    [1300, 0, 4, 172, 108],
    [1370, 0, -2, 168, 88],
    [1412, 0, -6, 110, 66],
    [1436, 0, -6, 62, 56],
    [1500, 0, 2, 52, 54]
  ]);
  part(ball(0, 1588, 10, 77, 112, 94), 1);
  for (const s of [-1, 1]) {
    part(
      [
        [868, s * 84, 0, 84, 96],
        [760, s * 86, 2, 82, 92],
        [620, s * 87, 4, 68, 76],
        [490, s * 88, 4, 53, 60],
        [440, s * 88, 0, 52, 57],
        [350, s * 89, -8, 54, 62],
        [220, s * 90, -6, 42, 48],
        [110, s * 91, -4, 35, 41],
        [60, s * 91, -2, 36, 44]
      ].reverse()
    );
    part(ball(s * 95, 38, 42, 46, 38, 128), 1);
    part(ball(s * 176, 1356, -4, 56, 58, 56), 1);
    part(
      [
        [1372, s * 184, -4, 46, 48],
        [1260, s * 202, -4, 45, 48],
        [1120, s * 217, -4, 37, 40],
        [1060, s * 222, -2, 37, 39],
        [960, s * 231, 10, 34, 36],
        [850, s * 239, 24, 25, 28]
      ].reverse()
    );
    part(ball(s * 242, 790, 32, 25, 82, 42), 1);
  }
  return (PMESH = new Float32Array(V));
}
const perOn = () => is3 && dz.per && perCan(),
  perCan = () => is3 && !inst() && !isArm() && sst < 0 && !wk;
const perK = () => J.key + (isSet() ? '*' + (isLU() ? '' : mw) : J.cur);
// Sitio de salida: al lado del mueble; en L o en U, en el centro del lugar
function per0() {
  if (!isSet()) return [R.ext.x1 + 420, Math.max(160, R.ext.d * 0.6)];
  const q = rm3();
  if (!isLU()) return [q.x1 + 420, Math.max(300, q.z1 * 0.7)];
  return [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2 + 150];
}
// Las paredes giran con la elegida: el sitio se guarda en el marco de la primera
const perW = (p, a, b) => {
  const q = spin([p[0], 0, p[1]], isSet() && isLU() ? relW(a, b) : null);
  return [q[0], q[2]];
};
const perAt = () => (perP?.k === perK() ? perW([perP.x, perP.z], 0, mw) : per0());
// La vista se abre para que la persona salga entera. Usa el sitio de salida, para que no salte al moverla
function grow(E) {
  if (!perOn()) return E;
  const [x, z] = per0();
  return {
    ...E,
    x0: Math.min(E.x0, x - 280),
    x1: Math.max(E.x1, x + 280),
    y1: Math.max(E.y1, PH + 20),
    d: Math.max(E.d, z + 130)
  };
}
const perBox = () => {
  const [x, z] = perAt();
  return { x: x - 250, y: 0, z: z - 120, w: 500, h: PH, d: 260, per: 1 };
};
// Un arrastre que empieza en la persona la mueve por el piso; no atraviesa los muebles
function perDown(e) {
  if (!perOn() || pts.size !== 1 || moving || e.shiftKey || e.button) return;
  if (T.pick(...ndc(e.clientX, e.clientY), [...solids.filter(s => !s.gh), perBox()], ...view3()).s?.per !== 1) return;
  const [x, z] = perAt(),
    f = T.project([x, 0, z], ...view3()),
    n = ndc(e.clientX, e.clientY);
  pdg = { id: e.pointerId, f: [f[0] - n[0], f[1] - n[1]], on: false };
}
function perHull() {
  if (!isSet()) return [{ x0: R.ext.x0, x1: R.ext.x1, z0: 0, z1: R.ext.d }];
  const L = [];
  for (const w of isLU() ? J.mon.walls.keys() : [mw])
    for (const u of [...onWall(w), ...deep(w)]) {
      if (u.p.y > PH) continue;
      const a = spin([u.p.x, 0, -400], relW(w)),
        b = spin([u.p.x + u.w, 0, depU(u)], relW(w));
      L.push({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[2], b[2]), z1: Math.max(a[2], b[2]) });
    }
  return L;
}
function perMove(e) {
  const n = ndc(e.clientX, e.clientY),
    q = T.onFloor(n[0] + pdg.f[0], n[1] + pdg.f[1], ...view3());
  if (!q) return;
  pdg.on = true;
  const B = isSet() ? rm3() : { x0: R.ext.x0, x1: R.ext.x1, z0: 0, z1: R.ext.d },
    X = clamp(q[0], [B.x0 - 1200, B.x1 + 1200]),
    Z = clamp(q[2], [isSet() && !isLU() ? 140 : B.z0 - (isSet() ? 0 : 900), B.z1 + 1800]),
    H = perHull(),
    [x, z] = perAt(),
    r = 150,
    ok = (a, b) => !H.some(h => a > h.x0 - r - 90 && a < h.x1 + r + 90 && b > h.z0 - r && b < h.z1 + r);
  const p = ok(X, Z) ? [X, Z] : ok(X, z) ? [X, z] : ok(x, Z) ? [x, Z] : null;
  if (p) {
    const [a, b] = perW(p, mw, 0);
    perP = { k: perK(), x: a, z: b };
  }
  render3();
}
const perEnd = e => {
  if (pdg?.id !== e.pointerId) return false;
  const on = pdg.on;
  pdg = null;
  if (!on) {
    $('msg3').textContent = 'Persona de 1,70 m. Arrástrala para moverla.';
    $('msg3').hidden = false;
  }
  return true;
};
function setPer() {
  setDz('per');
  if (!perOn()) return;
  if (cam.p < 0.05) cam.p = 0.15;
  cam.r = 1;
  cam.t = [0, 0, 0];
  render3();
  const alto = !isSet() && J.mon.pl.some(p => p.id === S.id && p.y >= 1);
  $('msg3').textContent = alto
    ? 'Este mueble va colgado. Toca Lugar para verlo a su altura.'
    : 'Persona de 1,70 m. Arrástrala para moverla.';
  $('msg3').hidden = false;
}
const setDz = k => {
  dz[k] = !dz[k];
  try {
    localStorage.setItem(DKEY, JSON.stringify(dz));
  } catch {}
  syncView();
  k !== 'cot' && k !== 'num' && is3 ? build3() : render3();
};
// Cotas del mueble cerrado, en mm. Cada una: a y b = extremos, d = hacia dónde se separa, n = fila (1 o 2), t = valor
// Solo exteriores: ancho, alto y fondo de lo que se ve o del mueble elegido
function cotEx() {
  const E = ext3(),
    u = inRoom() ? unit(curU()) : null,
    x0 = u ? u.p.x : E.x0,
    x1 = u ? u.p.x + u.w : E.x1,
    y0 = u ? u.p.y : 0,
    y1 = u ? y0 + u.h : E.y1,
    D = u ? depU(u) : E.d,
    sn = Math.sin(cam.a),
    cs = Math.cos(cam.a),
    z = cs >= 0 ? D : 0,
    sx = sn >= 0 ? x1 : x0,
    v = view3();
  const e = [
      [x0, 0],
      [x0, D],
      [x1, 0],
      [x1, D]
    ]
      .map(([x, z]) => ({ x, z, s: T.project([x, (y0 + y1) / 2, z], ...v)[0] }))
      .sort((a, b) => a.s - b.s)[0],
    c = (a, b, d, t) => ({ a, b, d, n: 1, t: String(Math.round(t)) });
  return [
    c([x0, y0, z], [x1, y0, z], [0, 0, cs >= 0 ? 1 : -1], x1 - x0),
    c([e.x, y0, e.z], [e.x, y1, e.z], [e.x === x0 ? -0.71 : 0.71, 0, e.z ? 0.71 : -0.71], y1 - y0),
    c([sx, y0, 0], [sx, y0, D], [sn >= 0 ? 1 : -1, 0, 0], D)
  ];
}
// Por dentro: hueco libre entre repisas, frentes de cajón y piezas a medida. Van sobre el frente, sin separarse
function cotIn(s, r, dx, dy, add) {
  if (Math.cos(cam.a) < 0.25) return;
  const o = [0, 0, 0],
    z = s.D,
    hot = (c, i) => ds === 'e' && c === sel.c && i === sel.z;
  r.cols.forEach((C, c) =>
    C.zones.forEach((g, i) => {
      const q = s.cols[c].zones[i],
        x = C.x + C.w * 0.2 + dx,
        V = (a, b) => add([x, a + dy, z], [x, b + dy, z], o, 0, b - a, hot(c, i));
      if (q.k === 'drawer') {
        for (const b of r.boxes) if (b.front && b.mv?.startsWith(`c${c}-${i}-`)) V(b.y, b.y + b.h);
        return;
      }
      if (q.ff) return;
      const y = g.y1 ?? g.y,
        h = g.h1 ?? g.h;
      for (const b of r.boxes) if (b.inner && b.mv?.startsWith(`n${c}-${i}-`)) V(b.y, b.y + b.h);
      const G = gapsQ(q, g);
      if (G.length) G.forEach(p => V(y + p.lo, y + p.hi));
      else if (y > g.y || r.cols.length > 1 || C.zones.length < 2) V(y, y + h);
    })
  );
  for (const b of r.boxes)
    if (b.mat === 'c') {
      const f = b.z + b.d,
        y = b.y + dy,
        x = b.x + dx,
        h = b.xi === xi && xpDes() && s === S;
      if (b.o === 'h') add([x, y, f], [x + b.w, y, f], [0, -1, 0], 0, b.w, h);
      else {
        add([x + b.w / 2, y, f], [x + b.w / 2, y + b.h, f], o, 0, b.h, h);
        if (b.o === 'f') add([x, y + b.h * 0.3, f], [x + b.w, y + b.h * 0.3, f], o, 0, b.w, h);
      }
    }
}
// Menú del botón Cotas
function cotMenu(on = $('cotm').hidden) {
  const m = $('cotm');
  m.hidden = !on;
  $('cotb').setAttribute('aria-expanded', on);
  if (!on) return;
  const v = dz.cot ? (dz.ce ? 'e' : 't') : 'n';
  for (const b of m.children) b.setAttribute('aria-checked', b.dataset.c === v);
  const r = $('cotb').getBoundingClientRect(),
    p = $('view').getBoundingClientRect();
  m.style.left = clamp(r.left - p.left, [6, p.width - m.offsetWidth - 6]) + 'px';
  m.style.bottom = p.bottom - r.top + 8 + 'px';
  (m.querySelector('[aria-checked=true]') || m.firstElementChild).focus({ preventScroll: true });
}
$('cotb').onclick = () => cotMenu();
$('cotm').onclick = e => {
  const c = e.target.closest('button')?.dataset.c;
  if (!c) return;
  dz.ce = c === 'e';
  dz.cot = c === 'n';
  cotMenu(false);
  setDz('cot');
  $('cotb').focus({ preventScroll: true });
};
document.addEventListener('pointerdown', e => {
  if (!$('cotm').hidden && !e.target.closest('#cotm,#cotb')) cotMenu(false);
});
$('cotm').onkeydown = e => {
  if (e.key === 'Escape') {
    cotMenu(false);
    $('cotb').focus();
  }
};
function cotas() {
  if (dz.ce) return cotEx();
  const E = ext3(),
    L = [],
    sn = Math.sin(cam.a),
    cs = Math.cos(cam.a),
    x0 = E.x0,
    x1 = E.x1,
    H = E.y1,
    add = (a, b, d, n, t, hot) => {
      if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 0.5) L.push({ a, b, d, n, t: String(Math.round(t)), hot });
    };
  const fz = cs >= 0 ? E.d : 0,
    fo = [0, 0, cs >= 0 ? 1 : -1],
    sx = sn >= 0 ? x1 : x0,
    so = [sn >= 0 ? 1 : -1, 0, 0];
  // Arista vertical que se ve más a la izquierda: ahí van los altos
  const v = view3(),
    ed = [
      [x0, 0],
      [x0, E.d],
      [x1, 0],
      [x1, E.d]
    ]
      .map(([x, z]) => ({ x, z, s: T.project([x, H / 2, z], ...v)[0] }))
      .sort((a, b) => a.s - b.s)[0],
    eo = [ed.x === x0 ? -0.71 : 0.71, 0, ed.z ? 0.71 : -0.71],
    up = (a, b, n, t, hot) => add([ed.x, a, ed.z], [ed.x, b, ed.z], eo, n, t, hot);
  if (inRoom()) {
    // solo el mueble elegido
    const u = unit(curU()),
      a = u.p.x,
      b = a + u.w,
      y0 = u.p.y,
      y1 = y0 + u.h,
      dx = a - u.E.x0,
      ly = y0 + u.r.lg,
      D = depU(u),
      z = cs >= 0 ? D : 0,
      C = u.r.cols,
      q = C[sel.c] || C[0];
    const e = [
        [a, 0],
        [a, D],
        [b, 0],
        [b, D]
      ]
        .map(([x, z]) => ({ x, z, s: T.project([x, (y0 + y1) / 2, z], ...v)[0] }))
        .sort((m, n) => m.s - n.s)[0],
      o = [e.x === a ? -0.71 : 0.71, 0, e.z ? 0.71 : -0.71],
      V = (m, n, k, t, h) => add([e.x, m, e.z], [e.x, n, e.z], o, k, t, h);
    if (C.length > 1)
      C.forEach((g, i) => add([g.x + dx, y1, z], [g.x + g.w + dx, y1, z], [0, 1, 0], 1, g.w, ds === 'e' && i === sel.c));
    add([a, y0, z], [b, y0, z], fo, 1, b - a);
    if (a > 1) add([0, y0, z], [a, y0, z], fo, 2, a);
    if (y0 >= 1) V(0, y0, 1, y0);
    const n = q.zones.length;
    if (n > 1) q.zones.forEach((g, i) => V(ly + g.y, ly + g.y + g.h, 1, g.h, ds === 'e' && i === sel.z));
    V(y0, y1, n > 1 ? 2 : 1, y1 - y0);
    const sX = sn >= 0 ? b : a;
    add([sX, y0, 0], [sX, y0, D], so, 1, D);
    cotIn(u.s, u.r, dx, ly, add);
    return L;
  }
  if (isSet()) {
    const U = onWall();
    for (const [a, b] of floorRow(U, x1)) add([a, 0, fz], [b, 0, fz], fo, 1, b - a);
    if (U.length > 1 || wid()) add([x0, 0, fz], [x1, 0, fz], fo, 2, x1 - x0);
    for (const y of [...new Set(U.filter(u => u.p.y >= 1).map(u => Math.round(u.p.y)))].slice(0, 3)) up(0, y, 1, y);
    up(0, H, 2, H);
    add([sx, 0, 0], [sx, 0, E.d], so, 1, E.d);
    return L;
  }
  const lg = R.lg,
    c = cur()[0],
    C = R.cols[sel.c],
    many = R.cols.length > 1;
  if (many) for (const [i, q] of R.cols.entries()) add([q.x, H, fz], [q.x + q.w, H, fz], [0, 1, 0], 1, q.w, i === sel.c);
  else add([C.x, H, fz], [C.x + C.w, H, fz], [0, 1, 0], 1, C.w);
  add([x0, 0, fz], [x1, 0, fz], fo, 1, x1 - x0);
  const n = C.zones.length;
  if (lg) up(0, lg, 1, lg);
  else if (S.z) up(0, S.z, 1, S.z);
  if (n > 1 || lg || S.z) C.zones.forEach((q, i) => up(lg + q.y, lg + q.y + q.h, 1, q.h, many || (i === sel.z && n > 1)));
  up(0, H, n > 1 || lg || S.z ? 2 : 1, H);
  if (E.d - S.D > 1) add([sx, 0, 0], [sx, 0, S.D], so, 1, S.D);
  add([sx, 0, 0], [sx, 0, E.d], so, E.d - S.D > 1 ? 2 : 1, E.d);
  cotIn(S, R, 0, lg, add);
  return L;
}
let dUsed = [];
// Marca en el 3D el espacio o el hueco que se está cambiando en Diseño > Espacios
const marks = () => tab === 'd' && ds === 'e' && !inst() && !document.body.classList.contains('show');
function mark3(px, dx = 0, dy = R.lg, back = 0) {
  const q = cur()[1],
    g = zone(),
    i = gapN(),
    h = i < 0 ? null : gapsQ(q, g)[i],
    a = h ? g.y1 + h.lo : g.y,
    b = h ? g.y1 + h.hi : g.y + g.h,
    z = Math.cos(cam.a) >= 0 ? S.D + (q.k === 'open' || isIn() ? 1 : S.t + 2) : back;
  const Q = [
    [g.x, a],
    [g.x + g.w, a],
    [g.x + g.w, b],
    [g.x, b]
  ].map(([x, y]) => px([x + dx, y + dy, z]));
  if (!Q.every(Boolean)) return '';
  const d = `M${Q.map(c => c.map(n => n.toFixed(1)).join(' ')).join('L')}Z`;
  return `<path class="zn zo" d="${d}"/><path class="zn${q.k === 'open' ? '' : ' nf'}" d="${d}"/>`;
}
function dims3() {
  const sv = $('dims3'),
    cot = des() && dz.cot,
    on = T && is3 && (cot || isSet() || marks());
  sv.toggleAttribute('hidden', !on);
  if (!on) {
    dUsed = [];
    sv.replaceChildren();
    return;
  }
  const W = gl.clientWidth,
    H = gl.clientHeight,
    v = view3(),
    E = ext3(),
    m = Math.max(45, Math.hypot(E.x1 - E.x0, E.y1, E.d) * 0.045),
    used = [],
    px = P => {
      const q = T.project(P, ...v);
      return [((q[0] + 1) / 2) * W, ((1 - q[1]) / 2) * H, q[0] === 9];
    },
    mv = (P, d, k) => P.map((x, i) => x + d[i] * k),
    f = x => x.toFixed(1);
  let ln = '',
    tx = '';
  const L = (cot && !(isSet() && sst >= 0) ? cotas() : [])
    .map((c, i) => ({ ...c, i }))
    .sort((a, b) => b.n - a.n || !!b.hot - !!a.hot); // primero los totales: si un número no cabe, se omite el parcial
  for (const c of L) {
    const o = m * (c.n === 2 ? 2.3 : 1),
      A = px(mv(c.a, c.d, o)),
      B = px(mv(c.b, c.d, o)),
      a = px(mv(c.a, c.d, m * 0.2)),
      b = px(mv(c.b, c.d, m * 0.2)),
      a2 = px(mv(c.a, c.d, o * 1.12)),
      b2 = px(mv(c.b, c.d, o * 1.12));
    if ([A, B, a, b, a2, b2].some(p => p[2])) continue;
    const dx = B[0] - A[0],
      dy = B[1] - A[1],
      l = Math.hypot(dx, dy);
    if (l < 5) continue;
    const X = (dx / l) * 4,
      Y = (dy / l) * 4,
      cl = c.hot ? ' class="hot"' : '';
    ln += `<path${cl} d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}"/><path class="ex" d="M${f(a[0])} ${f(a[1])}L${f(a2[0])} ${f(a2[1])}M${f(b[0])} ${f(b[1])}L${f(b2[0])} ${f(b2[1])}"/><path${cl} d="M${f(A[0] - X - Y)} ${f(A[1] - Y + X)}L${f(A[0] + X + Y)} ${f(A[1] + Y - X)}M${f(B[0] - X - Y)} ${f(B[1] - Y + X)}L${f(B[0] + X + Y)} ${f(B[1] + Y - X)}"/>`;
    const w = c.t.length * 8.2 + 10,
      h = 20;
    if (Math.abs(dx) < w + 2 && Math.abs(dy) < h + 2 && c.n < 2) continue;
    const at = [0.5, 0.35, 0.65, 0.22, 0.78]
      .map(k => [A[0] + dx * k, A[1] + dy * k])
      .find(
        ([x, y]) =>
          x >= w / 2 &&
          x <= W - w / 2 &&
          y >= h / 2 &&
          y <= H - h / 2 &&
          !used.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 + 1 && Math.abs(r[1] - y) < (r[3] + h) / 2 + 1)
      );
    if (!at) continue;
    const [x, y] = at;
    used.push([x, y, w, h]);
    tx += `<g${cl}><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${h}" rx="4"/><text x="${f(x)}" y="${f(y + 5)}">${c.t}</text></g>`;
  }
  dUsed = used;
  sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
  sv.innerHTML =
    (!isSet() && marks()
      ? mark3(P => {
          const p = px(P);
          return p[2] ? null : p.slice(0, 2);
        })
      : '') +
    ln +
    tx +
    (isSet() ? set3(W, H) : '');
}
const pcText = p =>
  `N.º ${p.id}, ${p.name}: ${mm(p.cL)} × ${mm(p.cA)} mm, ${p.mat === 'fondo' ? 'fondo' : M(p.mat).name} ${p.th} mm, ${p.q} pieza${p.q > 1 ? 's' : ''}`;
function syncView() {
  document.body.classList.toggle('work', !!wk);
  if (!canMv()) mvOn = false;
  $('mvb').hidden = !canMv();
  $('mvb').setAttribute('aria-pressed', mvOn);
  $('view').classList.toggle('mvs', canMv());
  const ds = des(),
    cl = !inst() && !ds;
  $('view').classList.toggle('cli', is3 && cl);
  if ($('view').classList.contains('des') !== (is3 && ds)) {
    $('view').classList.toggle('des', is3 && ds);
    if (is3) size3();
  }
  $('cli').setAttribute('aria-pressed', cl);
  $('dis').setAttribute('aria-pressed', ds);
  $('ins').setAttribute('aria-pressed', inst());
  $('mode3').hidden = isArm();
  $('seqb').hidden = !inst() || isArm();
  $('cotb').hidden = $('numb').hidden = $('ghb').hidden = !ds;
  if (!ds || !is3) cotMenu(false);
  $('ghb').setAttribute('aria-pressed', dz.gh);
  $('perb').hidden = !perCan();
  $('perb').setAttribute('aria-pressed', dz.per);
  $('cotb').setAttribute('aria-pressed', dz.cot);
  $('numb').setAttribute('aria-pressed', dz.num);
  $('full').hidden = !cl;
  $('open').hidden = isSet() ? !canOp() : isArm() && stp >= 0;
  $('open').setAttribute('aria-pressed', isSet() ? opR : opened);
  syncPlay();
  $('front').setAttribute('aria-label', isSet() ? 'Dibujo de la pared con todos los muebles' : 'Dibujo de frente con medidas');
  if (is3) $('msg3').textContent = HINT();
  if (T) T.edge = cl ? 0.16 : 0.4;
  if (!is3 || (!ds && !isSet())) dims3();
}
let msgT = 0;
function setVm(v) {
  const back = inR && v !== 'd';
  if (back) {
    inR = false;
    if (tab === 'd' && room()) ds = 'l';
  }
  vm = v;
  shown = null;
  if (v === 'i' || (v === 'd' && !opR)) shutR();
  if (v !== 'c' && !opened) for (const o of mov.values()) o.to = 0;
  syncView();
  $('msg3').hidden = false;
  if (is3) build3();
  clearTimeout(msgT);
  if (v === 'd')
    msgT = setTimeout(() => {
      if (des() && !shown) $('msg3').hidden = true;
    }, 4000);
  if (back) panel();
}
function present(on) {
  document.body.classList.toggle('show', on);
  syncView();
  $('full').textContent = on ? 'Salir' : 'Presentar';
  $('name').readOnly = on;
  $('msg3').hidden = on;
  if (!on) {
    panel();
    if (fromHome) {
      fromHome = false;
      location.hash = 'inicio';
      showHome(true);
    }
  }
}
function setStep(v) {
  stopPlay();
  if (isSet()) {
    const A = setSteps();
    sst = clamp(v, [-1, A.length - 1]);
    const st = A[sst];
    if (st) {
      mw = st.w;
      if (st.un[0]) mk = st.un[0];
    }
    cam = { a: st?.j ? 0.35 : 0.6, p: 0.28, r: 1, t: [0, 0, 0] };
    if (isLU() && !st?.j) aimC();
    if (!is3 && st) go3();
    syncView();
    if (is3) build3();
    else draw();
    $('msg3').textContent = st ? `${sst + 1}. ${st.t}` : HINT();
    panel();
    $('panel').scrollTop = 0;
    return;
  }
  const A = stepsOf(J.cur);
  stp = clamp(v, [-1, A.length - 1]);
  shown = null;
  cam.r = 1;
  cam.t = [0, 0, 0];
  cam.a = A[stp]?.back ? Math.PI - 0.6 : 0.6;
  cam.p = A[stp]?.box ? 0.5 : A[stp]?.up ? 0.7 : 0.28;
  syncView();
  if (is3) build3();
  panel();
  $('panel').scrollTop = 0;
}
function setMs(v) {
  stopPlay();
  ms = v;
  stp = sst = -1;
  SC = null;
  sed = false;
  pk = null;
  shown = null;
  cam = { a: 0.6, p: 0.28, r: 1, t: [0, 0, 0] };
  if (isSet()) aimC();
  modeK = isSet() ? 'm' : isArm() ? 'a' : 'd';
  if (v === 'a' && !is3) go3();
  syncView();
  draw();
  if (is3) build3();
  panel();
}
const inS = (st, b) => (st.box ? b.un === st.box.id && st.box.nw.includes(b.dp) : st.un.includes(b.un)),
  numsOf = (u, ids) => u.ks.map(k => ids.get(k).id).join(', ');
// ---------- Secuencia de instalación ----------
let sed = false,
  noF = false,
  pk = null,
  sback = null; // sed: editando la propia; noF: sin puertas ni frentes; pk: unidad tocada en el 3D
const isFree = () => seqOf(S) === 'free',
  track = () => isArm() && stp < 0 && (sed || isFree()),
  setSeq = (m, o) => {
    S.seq = { m, o: o || S.seq?.o || [], ok: S.seq?.ok || [] };
    stp = -1;
    pk = null;
  };
const goneOf = () => new Set((sed ? S.seq?.o : S.seq?.ok) || []);
function pickCard(U, ids) {
  const u = U.find(u => u.id === pk);
  if (!u) return '<p class="mut">Toca una pieza en el 3D o en la lista.</p>';
  const L = sed ? S.seq.o : S.seq.ok,
    on = L.includes(u.id),
    w = on ? [] : early(u, U, new Set(sed ? L : [...L, FIX]));
  return `<div class="box pick"><p>${u.ks.length ? `<b class="num">${numsOf(u, ids)}</b> ` : ''}<b>${u.name}</b>${u.at ? `, ${u.at}` : ''}</p>${w.map(t => `<p class="wn">${t}</p>`).join('')}${on ? btn(sed ? 'sqX' : 'okX', sed ? `Quitar del paso ${L.indexOf(u.id) + 1}` : 'Quitar la marca', u.id) : btn(sed ? 'sqA' : 'okA', sed ? `Poner como paso ${L.length + 1}` : 'Marcar como colocada', u.id, 'class="big"')}</div>`;
}
const uRow = (u, ids) =>
    `${u.ks.length ? `<b class="num">${numsOf(u, ids)}</b> ` : ''}${u.name}${u.at ? `<small>${u.at}</small>` : ''}`,
  nofB = () => `<div class="row">${btn('noF', 'Ver sin puertas ni frentes', '', `aria-pressed="${noF}"`)}</div>`;
function pSeq() {
  // elegir la secuencia
  const m = seqOf(S);
  return sec(
    'seq',
    'Secuencia de instalación',
    `<div class="list seq" role="group" aria-label="Secuencias">${Object.entries(MODES)
      .filter(([k]) => k !== 'col' || S.cols.length > 1)
      .map(([k, [n, t]]) => btn('seqM', `<b>${n}</b><span>${t}</span>`, k, `aria-pressed="${k === m}"`))
      .join('')}</div>
  ${m === 'own' ? `<div class="row">${btn('sqE', 'Cambiar mi secuencia', '', 'class="big"')}</div>` : J.items.length > 1 ? `<div class="row">${btn('seqAll', 'Usarla en todos los muebles')}</div>` : ''}`,
    true
  );
}
function pOwn() {
  // el jefe de instalación ordena las piezas
  const U = unitsOf(S, R),
    ids = pids(J.cur),
    by = new Map(U.map(u => [u.id, u])),
    all = orderOf(S, R, 'rec'),
    o = S.seq.o.filter(k => all.includes(k)),
    miss = all.filter(k => !o.includes(k)),
    on = new Set();
  const row = (k, i) => {
    const u = by.get(k) || { id: FIX, name: 'Fijar el mueble a la pared', ks: [], kind: '', at: '' },
      w = early(u, U, on);
    on.add(k);
    const t = u.name + (u.at ? ', ' + u.at : '');
    return `<li><span><i>${i + 1}</i><span>${uRow(u, ids)}${w.map(t => `<em>${t}</em>`).join('')}</span></span><span class="mv">${btn('sqU', '↑', k, `aria-label="Subir: ${t}"${off(!i)}`)}${btn('sqD', '↓', k, `aria-label="Bajar: ${t}"${off(i === o.length - 1)}`)}${btn('sqX', '✕', k, `aria-label="Quitar: ${t}"`)}</span></li>`;
  };
  return `<h2>Secuencia propia</h2>${pickCard(U, ids)}${nofB()}
  <h3>${o.length ? `Tu orden: ${o.length} de ${all.length} pasos` : 'Tu orden está vacío'}</h3>${o.length ? `<ol class="ord">${o.map(row).join('')}</ol>` : '<p>Ponlas en orden una por una, o empieza con un orden hecho y muévelo a tu gusto.</p>'}
  <label class="f">${lbl('Empezar con el orden')}<select id="sqF" data-sq><option value="">Elegir…</option>${Object.entries(MODES)
    .filter(([k]) => k !== 'own' && k !== 'free' && (k !== 'col' || S.cols.length > 1))
    .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
    .join('')}</select></label>
  ${miss.length ? `<h3>Falta ordenar</h3><p class="mut">Lo que dejes sin ordenar irá al final.</p><div class="list">${miss.map(k => btn('sqA', by.has(k) ? uRow(by.get(k), ids) : 'Fijar el mueble a la pared', k)).join('')}</div>` : ''}
  <div class="row">${btn('sqOk', 'Listo', '', 'class="big"')}${o.length ? btn('sqV', 'Vaciar') : ''}</div>${say()}`;
}
function pFree() {
  // sin orden: números y avance
  const U = unitsOf(S, R),
    ids = pids(J.cur),
    ok = new Set(S.seq.ok),
    L = U.slice().sort(
      (a, b) => ok.has(a.id) - ok.has(b.id) || 'LRPZTSVFXDQWBO'.indexOf(a.kind) - 'LRPZTSVFXDQWBO'.indexOf(b.kind)
    ),
    n = U.filter(u => ok.has(u.id)).length;
  return `<h2>${n} de ${U.length} colocadas</h2><div class="bar" role="img" aria-label="${n} de ${U.length} colocadas"><i style="width:${(n / U.length) * 100}%"></i></div>${n === U.length ? `<p>Mueble completo.${S.q > 1 ? ' Reinicia para armar el siguiente igual.' : ''}</p>` : pickCard(U, ids)}${nofB()}
  <div class="list chk">${L.map(u => btn(ok.has(u.id) ? 'okX' : 'okA', `<span>${uRow(u, ids)}</span><i>${ok.has(u.id) ? 'Colocada' : 'Marcar'}</i>`, u.id, `class="${ok.has(u.id) ? 'ok' : ''}"`)).join('')}</div>
  ${n ? `<div class="row">${btn('okV', 'Reiniciar las marcas')}</div>` : ''}`;
}
function pArm() {
  const A = stepsOf(J.cur),
    st = A[stp],
    ids = pids(J.cur),
    R_ = RS[J.cur],
    use = st ? [...new Set(R_.boxes.filter(b => b.k && inS(st, b)).map(b => b.k))] : [...ids.keys()],
    cnt = k => (st ? R_.boxes.filter(b => b.k === k && inS(st, b)).length : ids.get(k).q / S.q);
  const chips = `<div class="chips" role="group" aria-label="Muebles del proyecto">${J.items.map((s, i) => btn('armI', esc(named(i)), i, `aria-pressed="${i === J.cur}"`)).join('')}</div>`;
  if (seqOf(S) !== 'own') sed = false;
  if (sed) return chips + pOwn();
  return (
    chips +
    `${wk || st || isFree() ? '' : pSeq()}${
      isFree() && !st
        ? pFree() + (wk ? '' : pSeq())
        : `
  <div class="row nav3">${btn('stepB', 'Anterior', '', off(stp < 0))}<b>${st ? `Paso ${stp + 1} de ${A.length}` : 'Mueble completo'}</b>${btn('stepF', st ? 'Siguiente' : 'Empezar', '', `class="big"${off(stp === A.length - 1)}`)}</div>
  ${st && recP ? `<p class="mut">Orden recomendado, solo como guía: este mueble está en modo libre.</p><div class="row">${btn('stepG', 'Volver al modo libre', -1)}</div>` : ''}<h2>${st ? esc(st.t) : `Armar ${esc(S.name)}`}</h2>${st ? `<ul class="steps">${[...(st.w || []), ...st.tx].map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${A.length} pasos${S.q > 1 ? `. Hay que armar ${S.q} iguales` : ''}. El número de cada pieza es el de la lista de cortes y el de su etiqueta. Toca una pieza en el 3D para ver cuál es.</p>`}
  ${
    use.length
      ? `<h3>${st?.box ? 'Piezas de este paso, por cajón' : st ? 'Piezas de este paso' : 'Todas las piezas'}</h3><table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${use
          .map(k => {
            const p = ids.get(k);
            return `<tr><td><b class="num">${p.id}</b></td><td>${p.name}</td><td class="n">${cnt(k)}</td><td class="n">${mm(p.cL)} × ${mm(p.cA)}</td></tr>`;
          })
          .join('')}</tbody></table>`
      : ''
  }
  <h3>Pasos</h3>${(G =>
    G.map(
      ([t, a], n) =>
        `${t ? `<h4 class="stg">${n + 1}. ${t === 'Cajones' ? 'Armado de los cajones' : t === 'Montaje' ? 'Montaje en el mueble' : 'Armado del cuerpo'}</h4>` : ''}<div class="list">${A.slice(
          a,
          G[n + 1]?.[1]
        )
          .map((x, k) => btn('stepG', `${a + k + 1}. ${esc(x.t)}`, a + k, `aria-pressed="${a + k === stp}"`))
          .join('')}</div>`
    ).join(''))(stages(A) || [['', 0]])}`
    }
  ${wk && (!st || stp === A.length - 1) ? armList() : ''}<h2>Guía de armado</h2>${canSave() ? `<p class="mut">Un dibujo por paso con los números, las instrucciones y las piezas. Si cambias el diseño, los números pueden cambiar: imprime otra vez la guía y las etiquetas.</p><div class="row">${btn('armPdf', 'Ver guía de este mueble (PDF)', '1', 'class="big"')}${J.items.length > 1 ? btn('armPdf', 'Ver guía de todos los muebles (PDF)', '*') : ''}</div>` : noSave}${wk ? '' : say()}`
  );
}
