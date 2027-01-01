// Mueble desde una foto: esquinas, detección de líneas, propuestas y conversión en mueble.

// ---------- Mueble desde una foto ----------
// La foto no sale del dispositivo ni se guarda. Pasos: 0 elegir foto, 1 esquinas y medidas, 2 líneas y tipos.
// fx.C = columnas de izquierda a derecha: {x0,x1, z: espacios de arriba abajo {y0,y1,k: open|door|door2|drawer}}, en partes de 0 a 1. fx.b = lo que ocupa el zócalo o las patas
let fx = null,
  fxd = null,
  fxOn = false;
const FXK = { open: 'Abierto', door: 'Puerta', door2: 'Dos puertas', drawer: 'Cajón' },
  fxN = v => Math.round(+String(v).replace(',', '.')) || 0;
// Transformación que lleva el cuadrado unidad a las 4 esquinas marcadas
function fxQuad([a, b, c, d]) {
  const sx = a.x - b.x + c.x - d.x,
    sy = a.y - b.y + c.y - d.y,
    x1 = b.x - c.x,
    x2 = d.x - c.x,
    y1 = b.y - c.y,
    y2 = d.y - c.y,
    D = x1 * y2 - x2 * y1,
    g = (sx * y2 - x2 * sy) / D,
    h = (x1 * sy - sx * y1) / D;
  return (u, v) => {
    const w = g * u + h * v + 1;
    return [
      ((b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v + a.x) / w,
      ((b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v + a.y) / w
    ];
  };
}
const fxGood = p =>
  p.every((a, i) => {
    const b = p[(i + 1) % 4],
      c = p[(i + 2) % 4];
    return (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) > fx.w * fx.h * 0.0008;
  });
// Ancho entre alto del frente, calculado con la perspectiva de la foto. De frente, con lo que miden los lados
function fxRatio() {
  const P = fx.p,
    L = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    plain = (L(P[0], P[1]) + L(P[3], P[2])) / (L(P[0], P[3]) + L(P[1], P[2])),
    V = [P[0], P[1], P[3], P[2]].map(p => [p.x - fx.w / 2, p.y - fx.h / 2, 1]),
    X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    o = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    [a, b, c, d] = V;
  const k2 = o(X(a, d), c) / o(X(b, d), c),
    k3 = o(X(a, d), b) / o(X(c, d), b),
    n = b.map((v, i) => k2 * v - a[i]),
    m = c.map((v, i) => k3 * v - a[i]),
    f2 = -(n[0] * m[0] + n[1] * m[1]) / (n[2] * m[2]),
    S = Math.max(fx.w, fx.h);
  if (Math.abs(n[2]) < 0.03 || Math.abs(m[2]) < 0.03 || !(f2 > (0.55 * S) ** 2 && f2 < (6 * S) ** 2)) return plain;
  const r = Math.sqrt(((n[0] ** 2 + n[1] ** 2) / f2 + n[2] ** 2) / ((m[0] ** 2 + m[1] ** 2) / f2 + m[2] ** 2));
  return r > plain * 0.6 && r < plain * 2.2 ? r : plain;
}
const fxH = () => fx.H || (fx.W ? clamp(Math.round(fx.W / fxRatio() / 10) * 10, LIM['S.H']) : 0);
// Endereza el frente: cada punto del resultado se busca en la foto
function fxFlat() {
  const H = fxH(),
    k = Math.min(900 / fx.W, 900 / H),
    w = Math.round(fx.W * k),
    h = Math.round(H * k),
    q = fxQuad(fx.p),
    src = fx.cv.getContext('2d').getImageData(0, 0, fx.w, fx.h).data,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    I = x.createImageData(w, h),
    D = I.data;
  for (let j = 0, o = 0; j < h; j++)
    for (let i = 0; i < w; i++, o += 4) {
      const [a, b] = q((i + 0.5) / w, (j + 0.5) / h),
        X = clamp(a - 0.5, [0, fx.w - 1.01]),
        Y = clamp(b - 0.5, [0, fx.h - 1.01]),
        x0 = X | 0,
        y0 = Y | 0,
        u = X - x0,
        v = Y - y0,
        p = (y0 * fx.w + x0) * 4,
        r = p + fx.w * 4;
      for (let n = 0; n < 3; n++)
        D[o + n] = (src[p + n] * (1 - u) + src[p + 4 + n] * u) * (1 - v) + (src[r + n] * (1 - u) + src[r + 4 + n] * u) * v;
      D[o + 3] = 255;
    }
  x.putImageData(I, 0, 0);
  fx.rw = w;
  fx.rh = h;
  fx.rd = D;
  fx.ru = c.toDataURL('image/jpeg', 0.88);
}
// Imagen en grises, reducida a un lado máximo
function fxGray(D, sw, sh, max) {
  const k = Math.min(1, max / Math.max(sw, sh)),
    w = Math.round(sw * k),
    h = Math.round(sh * k),
    g = new Float32Array(w * h),
    n = new Uint16Array(w * h);
  for (let j = 0; j < sh; j++)
    for (let i = 0; i < sw; i++) {
      const p = Math.min(h - 1, (j * k) | 0) * w + Math.min(w - 1, (i * k) | 0),
        o = (j * sw + i) * 4;
      g[p] += D[o] * 0.3 + D[o + 1] * 0.59 + D[o + 2] * 0.11;
      n[p]++;
    }
  for (let i = 0; i < g.length; i++) g[i] /= n[i] || 1;
  return { g, w, h, k };
}
const fxMid = L => (L.length ? [...L].sort((a, b) => a - b)[L.length >> 1] : 0);
// Media de un cuadro de radio r alrededor de cada punto
function fxBlur({ g, w, h }, r) {
  const S = new Float64Array((w + 1) * (h + 1)),
    o = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    let s = 0;
    for (let i = 0; i < w; i++) {
      s += g[j * w + i];
      S[(j + 1) * (w + 1) + i + 1] = S[j * (w + 1) + i + 1] + s;
    }
  }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = Math.max(0, i - r),
        b = Math.min(w, i + r + 1),
        c = Math.max(0, j - r),
        d = Math.min(h, j + r + 1);
      o[j * w + i] = (S[d * (w + 1) + b] - S[c * (w + 1) + b] - S[d * (w + 1) + a] + S[c * (w + 1) + a]) / ((b - a) * (d - c));
    }
  return o;
}
// Agarraderas: manchas alargadas de otro tono que su alrededor. v = de pie
function fxGrips(G, mm) {
  const { g, w, h } = G,
    m = fxBlur(G, Math.max(4, Math.round(70 / mm))),
    d = new Float32Array(w * h),
    s = [];
  for (let i = 0; i < d.length; i++) {
    d[i] = g[i] - m[i];
    if (i % 7 === 0) s.push(Math.abs(d[i]));
  }
  const t = Math.max(13, fxMid(s) * 4.5),
    seen = new Uint8Array(w * h),
    out = [];
  for (let p = 0; p < d.length; p++) {
    if (seen[p] || Math.abs(d[p]) < t) continue;
    const sg = d[p] > 0,
      Q = [p];
    seen[p] = 1;
    let a = w,
      b = 0,
      c = h,
      e = 0;
    for (let q = 0; q < Q.length; q++) {
      const o = Q[q],
        x = o % w,
        y = (o / w) | 0;
      if (x < a) a = x;
      if (x > b) b = x;
      if (y < c) c = y;
      if (y > e) e = y;
      for (const [u, v] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const X = x + u,
          Y = y + v,
          r = Y * w + X;
        if (X < 0 || Y < 0 || X >= w || Y >= h || seen[r] || Math.abs(d[r]) < t || d[r] > 0 !== sg) continue;
        seen[r] = 1;
        Q.push(r);
      }
    }
    const bw = (b - a + 1) * mm,
      bh = (e - c + 1) * mm,
      L = Math.max(bw, bh),
      T = Math.min(bw, bh);
    if (L < 70 || L > 1100 || T < Math.max(7, 1.9 * mm) || T > 34 || L / T < 2.5 || Q.length < (b - a + 1) * (e - c + 1) * 0.45)
      continue;
    // A los dos lados tiene que haber otro tono; si no, es la orilla de un hueco
    const V = bh > bw,
      z = Math.max(2, Math.round(9 / mm)),
      f = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? NaN : g[y * w + x]),
      o = [[], [], []];
    for (let i = 1; i < 9; i++) {
      const u = i / 9,
        x = V ? ((a + b) / 2) | 0 : (a + (b - a) * u) | 0,
        y = V ? (c + (e - c) * u) | 0 : ((c + e) / 2) | 0;
      o[1].push(f(x, y));
      o[0].push(V ? f(a - z, y) : f(x, c - z));
      o[2].push(V ? f(b + z, y) : f(x, e + z));
    }
    const [l, n, q] = o.map(fxMid);
    if (!(
      (n - l) * (n - q) > 0 &&
      Math.min(Math.abs(n - l), Math.abs(n - q)) > t * 0.7 &&
      Math.abs(l - q) < Math.abs(n - l) * 0.9
    ))
      continue;
    out.push({ v: bh > bw, x: (a + b + 1) / 2, y: (c + e + 1) / 2, a, b, c, e, L });
  }
  return out;
}
// Lee el frente enderezado. more: cuánto cuesta aceptar una línea (menos = más líneas). pair: '' decide solo, 'c' columnas, 'd' parejas de puertas
function fxScan({ more = 1, pair = '', shut = false } = {}) {
  const W = fx.W,
    H = fxH(),
    G = fx.gray,
    { g, w, h } = G,
    mm = W / w,
    at = (v, a, b) => (v ? g[b * w + a] : g[a * w + b]),
    GR = fx.grips; // at: v busca verticales; a = posición de la línea, b = a lo largo
  // Un borde vale si aparece en casi todo el largo: así no cuentan agarraderas, vetas ni reflejos
  // P = borde: cambio de tono. K = raya: distinta de lo que tiene a los dos lados, como una junta o el canto de una repisa; el rincón de un hueco no lo es. q: tramos que pueden fallar, de 12 a lo ancho o 24 a lo alto
  const RR = [...new Set([2, Math.max(3, Math.ceil(15 / mm) + 1), Math.max(4, Math.ceil(24 / mm) + 1)])],
    prof = (v, b0, b1, q = 3) => {
      const M = v ? w : h,
        n = v ? 24 : 12,
        e = (b1 - b0) * 0.04,
        st = (b1 - b0 - 2 * e) / n,
        P = new Float32Array(M),
        K = new Float32Array(M),
        T = Array.from({ length: n }, (_, i) => {
          const o = new Float32Array(M),
            s0 = (b0 + e + i * st) | 0,
            s1 = Math.max(s0 + 1, b0 + e + (i + 1) * st);
          let m = 0;
          for (let b = s0; b < s1; b++, m++) for (let a = 0; a < M; a++) o[a] += at(v, a, b);
          for (let a = 0; a < M; a++) o[a] /= m;
          return o;
        });
      // Cada tramo puede estar corrido un par de puntos: las esquinas nunca quedan exactas. MP y MK, sin esa holgura, dicen dónde está la línea
      const MP = new Float32Array(M),
        MK = new Float32Array(M),
        sl = v ? 2 : 1,
        A = [],
        B = [];
      for (const o of T) {
        const x = new Float32Array(M),
          y = new Float32Array(M);
        for (let a = 2; a < M - 2; a++) {
          x[a] = Math.abs(o[a + 1] - o[a - 1]);
          let m = 0;
          for (const r of RR) {
            if (a < r || a + r >= M) continue;
            const x = o[a] - o[a - r],
              y = o[a] - o[a + r];
            m = Math.max(m, Math.min(x, y), Math.min(-x, -y));
          }
          y[a] = m;
          MP[a] += x[a] / n;
          MK[a] += y[a] / n;
        }
        A.push(x);
        B.push(y);
      }
      const wide = (o, a) => {
          let m = 0;
          for (let i = Math.max(0, a - sl); i <= Math.min(M - 1, a + sl); i++) if (o[i] > m) m = o[i];
          return m;
        },
        up = (x, y) => x - y;
      for (let a = 2; a < M - 2; a++) {
        P[a] = A.map(o => wide(o, a)).sort(up)[q];
        K[a] = B.map(o => wide(o, a)).sort(up)[q];
      }
      return { P, K, MP, MK };
    };
  const fix = (a, Q) => {
    let m = a;
    for (let i = a - 3; i <= a + 3; i++) if (Q[i] > Q[m]) m = i;
    return m;
  };
  // Una línea vale si sobresale de lo que hay alrededor: con veta marcada hace falta más contraste. r.t = lo que se pidió
  const pick = (P, gap, rel = 0.06, z = 6, lo = 0, hi = 1e9, min = 0) => {
    const N = P.slice(2, -2),
      md = fxMid(N),
      dv = fxMid(N.map(v => Math.abs(v - md))),
      A = [...P.keys()].filter(i => i >= lo && i <= hi),
      t = Math.max(1.3, min, md + z * Math.max(0.15, dv), A.reduce((m, i) => Math.max(m, P[i]), 0) * rel) * more,
      L = A.filter(i => P[i] > t).sort((a, b) => P[b] - P[a]),
      r = [];
    for (const i of L) if (r.every(j => Math.abs(i - j) * mm >= gap)) r.push(i);
    r.sort((a, b) => a - b);
    r.t = t;
    return r;
  };
  const join = (L, d) => {
      const r = [];
      for (const y of L) {
        const e = r[r.length - 1];
        if (e && (y - e[e.length - 1]) * mm < d) e.push(y);
        else r.push([y]);
      }
      return r;
    },
    best = (e, P) => e.reduce((a, b) => (P[b] > P[a] ? b : a)),
    sure = (p, t) => Math.round((p / t) * more * 100) / 100;
  // Zócalo o patas: la línea más marcada cerca del piso
  const PH = prof(false, 0, w),
    PB = PH.P,
    yb = pick(PB, 30, 0.45, 5, h - Math.min(200 / mm, h * 0.2), h - 38 / mm).sort((a, b) => PB[b] - PB[a])[0],
    hb = yb || h;
  // Un cambio de tono de arriba abajo también separa columnas (una puerta junto a un espacio abierto), salvo que las repisas lo crucen: entonces es el rincón del fondo
  const cross = x => {
    const f = (a, b) => (a < 0 || b > w ? [] : pick(prof(false, a, b).K, 20, 0.2, 6, 30 / mm, hb - 40 / mm)),
      A = f(x - 110 / mm, x - 15 / mm),
      B = f(x + 15 / mm, x + 110 / mm);
    return A.some(a => B.some(b => Math.abs(a - b) < 3));
  };
  // Columnas. Una división no puede pasar por una agarradera acostada
  // Dos agarraderas de pie y juntas son una pareja de puertas: la junta va justo en medio, así que no hay otra línea cerca
  const GV = GR.filter(q => q.v),
    mids = GV.flatMap((p, i) =>
      GV.slice(i + 1)
        .filter(q => Math.abs(p.x - q.x) * mm < 230 && Math.abs(p.x - q.x) * mm > 30 && Math.abs(p.y - q.y) * mm < 60)
        .map(q => (p.x + q.x) / 2)
    );
  const top = [...PH.K].slice((14 / mm) | 0, (hb - 50 / mm) | 0).sort((a, b) => b - a)[2] || 0,
    FV = prof(true, h * 0.03, hb, 1),
    PV = FV.K,
    XL = pick(PV, 14, 0.14, 7, 120 / mm, w - 120 / mm, top * 0.1),
    XP = pick(FV.P, 14, 0.3, 8, 120 / mm, w - 120 / mm, top * 0.35),
    XE = XP.filter(x => XL.every(y => Math.abs(y - x) * mm > 60) && !cross(x)),
    xs = join(
      [...XL, ...XE].sort((a, b) => a - b),
      110
    )
      .map(e => {
        const k = e.filter(x => XL.includes(x));
        return k.length ? fix(best(k, PV), FV.MK) : fix(best(e, FV.P), FV.MP);
      })
      .filter(
        x =>
          x * mm > 150 &&
          W - x * mm > 150 &&
          !GR.some(q => !q.v && q.L < W * 0.6 && q.a < x - 25 / mm && q.b > x + 25 / mm) &&
          !mids.some(m => Math.abs(x - m) * mm > 45 && Math.abs(x - m) * mm < 230)
      );
  let pairs = 0,
    tot = 0;
  // Una sola línea al centro en un mueble angosto son dos puertas, no dos columnas
  const one =
      pair !== 'c' &&
      xs.length === 1 &&
      Math.abs(xs[0] / w - 0.5) < 0.05 &&
      (W <= 1100 || pair === 'd') &&
      !GR.some(q => !q.v && q.L < W * 0.6),
    X = one ? [0, w] : [0, ...xs, w];
  const cols = X.slice(1).map((x1, i) => {
    const x0 = X[i],
      { P, K, MP, MK } = prof(false, x0, x1),
      P1 = prof(false, x0, x1, 1).P,
      ka = pick(K, 8, 0.1, 6, 14 / mm, hb - 60 / mm),
      kb = pick(P1, 8, 0.25, 7, 14 / mm, hb - 60 / mm),
      kk = [...ka, ...kb],
      pe = pick(P, 14, 0.06, 6, 14 / mm, hb - 70 / mm),
      E = join(pe, 90)
        .filter(
          e =>
            kk.some(q => q > e[0] - 12 / mm - 1 && q < e[e.length - 1] + 12 / mm + 1) &&
            e[e.length - 1] * mm > 95 &&
            !GR.some(q => q.v && q.x > x0 && q.x < x1 && q.c < e[0] - 25 / mm && q.e > e[e.length - 1] + 25 / mm)
        )
        .map(e => {
          const s = Math.max(...e.map(y => sure(P[y], pe.t)));
          return Object.assign([...new Set(e.map(y => fix(y, MP)))], { s });
        });
    tot += E.length;
    pairs += E.filter(e => {
      const d = (e[e.length - 1] - e[0]) * mm;
      return d >= 24 && d <= 62;
    }).length;
    return { x0, x1, K: MK, E, s: i && Math.max(sure(PV[x0], XL.t), sure(FV.P[x0], XP.t)) };
  });
  // Una mancha acostada casi tan larga como la columna es el hueco para la mano, no una agarradera
  let hs =
    tot &&
    pairs >= tot * 0.6 &&
    !GR.some(q => !q.v && cols.some(c => q.x > c.x0 && q.x < c.x1 && q.b - q.a < (c.x1 - c.x0) * 0.7))
      ? 'g'
      : '';
  // Primera lectura de cada espacio
  const C = cols.map(({ x0, x1, K, E, s }) => {
    E = E.filter(e => (hs ? e[0] : best(e, K)) * mm > 85);
    const Y = [0, ...E.map(e => (hs ? e[0] : best(e, K))), hb];
    return {
      x0,
      x1,
      s,
      z: Y.slice(1).map((b, j) => {
        const a = Y[j],
          PC = prof(true, a + (b - a) * 0.1, b - (b - a) * 0.1, 5),
          tone = (p, q) => {
            const L = [];
            for (let v = (a + (b - a) * 0.2) | 0; v < b - (b - a) * 0.2; v++)
              for (let u = Math.round(Math.min(p, q)); u <= Math.max(p, q); u++) L.push(at(true, u, v));
            return fxMid(L);
          },
          ea = x0 ? [5, 8] : [5, 13],
          eb = x1 < w ? [5, 8] : [5, 13],
          dl = tone(x0 + ea[0] / mm, x0 + ea[1] / mm) - tone(x0 + 30 / mm, x0 + 55 / mm),
          dr = tone(x1 - eb[1] / mm, x1 - eb[0] / mm) - tone(x1 - 55 / mm, x1 - 30 / mm),
          side = p => pick(PC.P, 10, 0.5, 5, p - 7 / mm, p + 7 / mm).length > 0;
        const cw = x1 - x0,
          c = x0 + cw / 2,
          tl = pick(PC.K, 30, 0.5, 5, c - cw * 0.05, c + cw * 0.05, top * 0.06),
          I = GR.filter(
            q =>
              q.x > x0 &&
              q.x < x1 &&
              q.y > a &&
              q.y < b &&
              (q.v
                ? q.L < (b - a) * mm * 0.78 && q.c - a > 14 / mm && b - q.e > 14 / mm
                : q.b - q.a < cw * 0.7 && q.y - a > 18 / mm && b - q.y > 18 / mm)
          );
        return {
          a,
          b,
          s: j ? E[j - 1].s : 9,
          V: I.filter(q => q.v).sort((p, q) => p.x - q.x),
          L: I.filter(q => !q.v).sort((p, q) => p.y - q.y),
          d: dl * dr > 0 ? Math.min(Math.abs(dl), Math.abs(dr)) : 0,
          edge: !x0 && x1 === w && side(x0 + 19 / mm) && side(x1 - 19 / mm),
          two: tl.length > 0,
          m: tone(x0 + cw * 0.2, x1 - cw * 0.2)
        };
      })
    };
  });
  // Sin agarradera y del mismo tono que un espacio abierto: también es abierto
  const all = C.flatMap(c => c.z),
    grip = all.filter(z => z.V.length || z.L.length),
    gm = grip.map(z => z.m),
    near = m => (gm.length ? Math.min(...gm.map(v => Math.abs(v - m))) : 0);
  const isO = z => !z.V.length && !z.L.length && (z.d > 12 || z.edge),
    om = all.filter(isO).map(z => z.m),
    like = m => om.some(v => Math.abs(v - m) < 14) && (!gm.length || near(m) > 10);
  for (const c of C) {
    const cw = (c.x1 - c.x0) * mm;
    c.z = c.z.flatMap(z => {
      const t = (z.b - z.a) * mm,
        { V, L } = z,
        o = { y0: z.a / h, y1: z.b / h, s: z.s },
        c0 = (c.x0 + c.x1) / 2;
      if (V.length) {
        const p = V.length > 1 && Math.abs(V[0].y - V[V.length - 1].y) * mm < 150;
        return [
          {
            ...o,
            k: p || (z.two && cw > 480) || one ? 'door2' : 'door',
            sd: V[0].x < c0 ? 'r' : 'l',
            gx: V[0].x,
            u: V.length === 1 && cw > 750
          }
        ];
      }
      // Varias agarraderas acostadas, una sobre otra: son varios cajones aunque no se vea la junta
      const R = [];
      for (const q of L) if (!R.length || (q.y - R[R.length - 1]) * mm > 85) R.push(q.y);
      if (R.length > 1 && t / R.length >= 95)
        return R.map((_, i) => ({
          ...o,
          y0: (z.a + ((z.b - z.a) * i) / R.length) / h,
          y1: (z.a + ((z.b - z.a) * (i + 1)) / R.length) / h,
          s: i ? 1 : z.s,
          k: 'drawer'
        }));
      if (R.length) return [{ ...o, k: t <= 560 ? 'drawer' : 'door', u: t > 430 }];
      // Sin agarradera: abierto si se ve el canto de los costados, o si las demás sí llevan y el tono es otro
      const open = z.d > 12 || z.edge,
        weak = z.d > 5 || near(z.m) > 14;
      if (grip.length ? (open && near(z.m) > 5) || weak || like(z.m) : !shut && (open || like(z.m)))
        return [{ ...o, k: 'open', u: !open && like(z.m) ? true : grip.length ? !open && near(z.m) < 22 : z.d < 17 && !z.edge }];
      return [{ ...o, k: t <= 340 ? 'drawer' : cw > 480 && (one || z.two) ? 'door2' : 'door', u: grip.length > 0 }];
    });
  }
  // Dos columnas vecinas con las mismas filas y solo puertas: son pareja si las agarraderas quedan juntas o, sin agarraderas, si son iguales y angostas
  if (pair !== 'c')
    for (let i = 0; i < C.length - 1; i++) {
      const a = C[i],
        b = C[i + 1],
        wa = (a.x1 - a.x0) * mm,
        wb = (b.x1 - b.x0) * mm;
      if (
        a.z.length !== b.z.length ||
        Math.abs(wa - wb) > wa * 0.12 ||
        wa + wb > 1700 ||
        !a.z.every((q, j) => q.k === 'door' && b.z[j].k === 'door' && Math.abs(q.y1 - b.z[j].y1) * H < 30)
      )
        continue;
      const gp = a.z.every((q, j) => q.gx && b.z[j].gx),
        tg = gp && a.z.every((q, j) => q.sd === 'l' && b.z[j].sd === 'r');
      if (pair === 'd' || (gp ? tg : wa + wb <= 1250)) {
        a.x1 = b.x1;
        for (const q of a.z) {
          q.k = 'door2';
          q.u = !gp;
        }
        C.splice(i + 1, 1);
      }
    }
  const opn = all.length && C.flatMap(c => c.z).filter(z => z.k === 'open').length * 2 >= C.flatMap(c => c.z).length;
  if (opn) hs = '';
  for (const c of C) {
    c.x0 /= w;
    c.x1 /= w;
  }
  const R = { C, b: yb ? (h - yb) / h : 0, sup: yb ? 'z' : 'n', hs };
  fxTidy(R, W, H);
  return R;
}
// Reglas de mueble: cajones casi iguales se igualan, las líneas casi alineadas entre columnas se alinean y las columnas casi iguales se igualan
function fxTidy({ C }, W, H) {
  for (const { z } of C)
    for (let i = 0; i < z.length; i++) {
      let j = i;
      while (j < z.length && z[j].k === 'drawer') j++;
      if (j - i > 1) {
        const T = z.slice(i, j).map(q => q.y1 - q.y0),
          m = T.reduce((a, b) => a + b) / T.length;
        if (T.every(t => Math.abs(t - m) * H < Math.max(14, m * H * 0.1)))
          for (let n = i + 1; n < j; n++) z[n].y0 = z[n - 1].y1 = z[i].y0 + ((z[j - 1].y1 - z[i].y0) * (n - i)) / (j - i);
      }
      i = Math.max(i, j - 1);
    }
  const L = C.flatMap((c, i) => c.z.slice(1).map((q, j) => ({ i, j: j + 1, y: q.y0 }))).sort((a, b) => a.y - b.y);
  for (let a = 0; a < L.length;) {
    let b = a + 1;
    while (b < L.length && (L[b].y - L[a].y) * H < 18) b++;
    const S = L.slice(a, b);
    if (new Set(S.map(l => l.i)).size === S.length && S.length > 1) {
      const y = S.reduce((m, l) => m + l.y, 0) / S.length;
      for (const l of S) C[l.i].z[l.j].y0 = C[l.i].z[l.j - 1].y1 = y;
    }
    a = b;
  }
  const n = C.length;
  if (n > 1 && C.every(c => Math.abs((c.x1 - c.x0) * n - 1) < 0.05))
    C.forEach((c, i) => {
      c.x0 = i / n;
      c.x1 = (i + 1) / n;
    });
  else if (n > 2 && Math.abs(C[0].x1 - (1 - C[n - 1].x0)) < 0.02) {
    const m = (C[0].x1 + 1 - C[n - 1].x0) / 2;
    C[0].x1 = C[1].x0 = m;
    C[n - 1].x0 = C[n - 2].x1 = 1 - m;
  }
}
// Busca las divisiones y prepara hasta 3 propuestas distintas
function fxFind() {
  fx.gray = fxGray(fx.rd, fx.rw, fx.rh, 700);
  fx.grips = fxGrips(fx.gray, fx.W / fx.gray.w);
  const sig = a => a.C.map(c => c.x1.toFixed(1) + c.z.map(z => z.k + Math.round(z.y1 * 12)).join()).join('/') + a.sup,
    L = [],
    m = fx.more,
    add = o => {
      if (L.length > 2) return;
      const a = fxScan({ ...o, more: (o.more || 1) * m });
      if (L.every(b => sig(b) !== sig(a))) L.push(a);
    };
  add({});
  const P = L[0].C.some(c => c.z.every(z => z.k === 'door2'));
  if (!fx.grips.length && L[0].C.some(c => c.z.some(z => z.k === 'open'))) add({ shut: true });
  add({ pair: P ? 'c' : 'd' });
  add({ more: 2.2 });
  add({ more: 0.5 });
  add({ more: 4 });
  fx.alt = L;
  fxUse(0);
}
function fxUse(i) {
  const a = structuredClone(fx.alt[i]);
  Object.assign(fx, a, { ai: i, sel: [0, 0], old: [] });
  fxTone();
}
// Lo que conviene revisar: líneas apenas visibles y espacios con pistas que no cuadran
const fxLow = s => s < 1.7,
  fxDoubt = () =>
    fx.C.reduce(
      (n, c, i) => n + (i && fxLow(c.s) ? 1 : 0) + c.z.reduce((m, z, j) => m + (j && fxLow(z.s) ? 1 : 0) + (z.u ? 1 : 0), 0),
      0
    );
// Busca las 4 esquinas del frente: dos orillas de pie y dos acostadas que terminan justo donde se cruzan. Devuelve null si no está segura
function fxCorners() {
  const D = fx.cv.getContext('2d').getImageData(0, 0, fx.w, fx.h).data,
    G = fxGray(D, fx.w, fx.h, 420),
    { w, h } = G,
    g = fxBlur(G, 1),
    gx = new Float32Array(w * h),
    gy = new Float32Array(w * h),
    S = [];
  for (let j = 1; j < h - 1; j++)
    for (let i = 1; i < w - 1; i++) {
      const p = j * w + i;
      gx[p] = g[p + 1] - g[p - 1];
      gy[p] = g[p + w] - g[p - w];
      if (p % 5 === 0) S.push(Math.hypot(gx[p], gy[p]));
    }
  const th = Math.max(3.5, fxMid(S) * 3);
  // Rectas más marcadas, por votos. v: de pie, x = c + s*(y - h/2)
  const lines = (v, smax, top) => {
    const n = v ? w : h,
      m = v ? h : w,
      ns = Math.round((smax * 2) / 0.0125) + 1,
      A = new Float32Array(ns * n);
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        const p = j * w + i,
          a = Math.abs(v ? gx[p] : gy[p]),
          b = Math.abs(v ? gy[p] : gx[p]);
        if (a < th || b > a * 0.75) continue;
        const q = Math.min(a, 16),
          c = v ? i : j,
          t = (v ? j : i) - m / 2;
        for (let k = 0; k < ns; k++) {
          const y = Math.round(c - (k * 0.0125 - smax) * t);
          if (y >= 0 && y < n) A[k * n + y] += q;
        }
      }
    const L = [],
      o = [...A.keys()]
        .filter(i => A[i] > m * 0.1 * 5)
        .sort((a, b) => A[b] - A[a])
        .slice(0, 20000);
    for (const i of o) {
      const k = (i / n) | 0,
        c = i % n,
        s = k * 0.0125 - smax;
      if (
        L.every(l => Math.abs(l.c - c) > 4 || (Math.abs(l.s - s) * m > 14 && Math.abs(l.c - c) + (Math.abs(l.s - s) * m) / 2 > 9))
      ) {
        L.push({ c, s });
        if (L.length >= top) break;
      }
    }
    return L;
  };
  const V = lines(true, 0.3, 16),
    Z = lines(false, 0.5, 20),
    X = (a, b) => {
      const y = (b.c + b.s * (a.c - (a.s * h) / 2 - w / 2)) / (1 - a.s * b.s);
      return { x: a.c + a.s * (y - h / 2), y };
    };
  // Parte de un tramo que cae sobre un borde
  const on = (a, b, v, n = 26) => {
      let s = 0;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          x = a.x + (b.x - a.x) * t,
          y = a.y + (b.y - a.y) * t;
        let m = 0;
        for (let d = -1; d <= 1; d++) {
          const X = Math.round(x + (v ? d : 0)),
            Y = Math.round(y + (v ? 0 : d));
          if (X > 0 && Y > 0 && X < w - 1 && Y < h - 1) m = Math.max(m, Math.abs((v ? gx : gy)[Y * w + X]));
        }
        s += m >= th;
      }
      return s / n;
    },
    far = (a, b, t) => ({ x: b.x + (b.x - a.x) * t, y: b.y + (b.y - a.y) * t });
  let best = null;
  const sv = [];
  for (const l of V)
    for (const r of V) {
      if (r.c - l.c < w * 0.12) continue;
      for (const t of Z)
        for (const b of Z) {
          if (b.c - t.c < h * 0.1) continue;
          const P = [X(l, t), X(r, t), X(r, b), X(l, b)];
          if (
            P.some(p => p.x < -3 || p.y < -3 || p.x > w + 3 || p.y > h + 3) ||
            P[1].x - P[0].x < w * 0.12 ||
            P[2].y - P[1].y < h * 0.08 ||
            P[3].y - P[0].y < h * 0.08
          )
            continue;
          const hl = P[3].y - P[0].y,
            hr = P[2].y - P[1].y;
          if (Math.min(hl, hr) / Math.max(hl, hr) < 0.55) continue;
          const E = [on(P[0], P[3], true), on(P[1], P[2], true), on(P[0], P[1], false), on(P[3], P[2], false)],
            mn = Math.min(...E);
          if (mn < 0.55) continue;
          // Si una orilla sigue de largo después de la esquina, esa no es la orilla del mueble
          const e = (a, b, v) => on(far(b, a, 0.02), far(b, a, 0.12), v, 8) + on(far(a, b, 0.02), far(a, b, 0.12), v, 8),
            x = (e(P[0], P[1], false) + e(P[3], P[2], false) + e(P[0], P[3], true) + e(P[1], P[2], true)) / 8,
            ar = (((P[1].x - P[0].x + P[2].x - P[3].x) / 2) * ((hl + hr) / 2)) / (w * h),
            sc = (E.reduce((a, b) => a + b) / 4) ** 2 * mn * (1 - x) ** 1.5 * ar ** 0.5;
          sv.push({ sc, P, mn, x, ar });
          if (!best || sc > best.sc) best = sv[sv.length - 1];
        }
    }
  // La orilla de los cajones también termina en las esquinas: si los costados siguen marcados hasta otra línea más arriba o más abajo, esa es la del mueble
  for (let n = 0; n < 2 && best; n++) {
    const t = best,
      d = (a, b) => Math.abs(a.x - b.x) < w * 0.016;
    let m = null;
    for (const q of sv) {
      if (q.ar < t.ar * 1.03 || q.mn < 0.6 || q.x > 0.4 || q.sc < t.sc * 0.75) continue;
      const A = q.P,
        B = t.P,
        hh = B[3].y - B[0].y;
      if (
        !A.every((p, i) => d(p, B[i])) ||
        A[0].y > B[0].y + 2 ||
        A[1].y > B[1].y + 2 ||
        A[2].y < B[2].y - 2 ||
        A[3].y < B[3].y - 2
      )
        continue;
      const ok = [
        [A[0], B[0]],
        [A[1], B[1]],
        [B[3], A[3]],
        [B[2], A[2]]
      ].every(([a, b]) => b.y - a.y < Math.max(4, hh * 0.03) || on(a, b, true, 16) >= 0.7);
      if (ok && (!m || q.sc > m.sc)) m = q;
    }
    if (!m) break;
    best = m;
  }
  if (!best || best.mn < 0.6 || best.x > 0.45) return null;
  // Ajuste fino sobre la foto grande
  const F = fxGray(D, fx.w, fx.h, 1600),
    k = w / fx.w,
    kf = F.w / fx.w,
    P = best.P.map(p => ({ x: (p.x + 0.5) / k, y: (p.y + 0.5) / k })),
    fit = (a, b, v) => {
      const R = Math.ceil((2.2 / k) * kf),
        L = [];
      for (let i = 2; i < 46; i++) {
        const t = i / 48,
          x = (a.x + (b.x - a.x) * t) * kf,
          y = (a.y + (b.y - a.y) * t) * kf;
        let m = 0,
          q = 0;
        for (let d = -R; d <= R; d++) {
          const X = Math.round(x + (v ? d : 0)),
            Y = Math.round(y + (v ? 0 : d));
          if (X < 2 || Y < 2 || X >= F.w - 2 || Y >= F.h - 2) continue;
          const o = Y * F.w + X,
            s = v ? 1 : F.w,
            e = Math.abs(F.g[o + s] + F.g[o + 2 * s] - F.g[o - s] - F.g[o - 2 * s]) * (1 - (0.35 * Math.abs(d)) / R);
          if (e > m) {
            m = e;
            q = d;
          }
        }
        if (m > th) L.push([v ? Math.round(y) : Math.round(x), v ? Math.round(x + q) : Math.round(y + q)]);
      }
      if (L.length < 12) return null;
      let U = L;
      for (let n = 0; n < 3; n++) {
        const N = U.length,
          sx = U.reduce((m, p) => m + p[0], 0) / N,
          sy = U.reduce((m, p) => m + p[1], 0) / N,
          s = U.reduce((m, p) => m + (p[0] - sx) * (p[1] - sy), 0) / (U.reduce((m, p) => m + (p[0] - sx) ** 2, 0) || 1),
          f = p => Math.abs(p[1] - sy - s * (p[0] - sx)),
          md = Math.max(0.8, fxMid(U.map(f)) * 2.2);
        if (n === 2) return { c: (sy - s * sx) / kf, s };
        const W = U.filter(p => f(p) <= md);
        if (W.length > 8) U = W;
      }
    };
  const A = [fit(P[0], P[3], true), fit(P[1], P[2], true), fit(P[0], P[1], false), fit(P[3], P[2], false)];
  if (A.every(Boolean)) {
    const C = (a, b) => {
        const y = (b.c + b.s * a.c) / (1 - a.s * b.s);
        return { x: a.c + a.s * y, y };
      },
      Q = [C(A[0], A[2]), C(A[1], A[2]), C(A[1], A[3]), C(A[0], A[3])];
    if (Q.every((q, i) => Math.hypot(q.x - P[i].x, q.y - P[i].y) < 7 / k)) P.splice(0, 4, ...Q);
  }
  return P.map(p => ({ x: clamp(p.x, [0, fx.w]), y: clamp(p.y, [0, fx.h]) }));
}
const fxStart = () =>
  [
    [0.18, 0.15],
    [0.82, 0.15],
    [0.82, 0.85],
    [0.18, 0.85]
  ].map(([a, b]) => ({ x: a * fx.w, y: b * fx.h }));
function fxAuto() {
  let P = null;
  try {
    P = fxCorners();
  } catch {}
  fx.p = P || fxStart();
  fx.auto = !!P;
}
function fxNew(c) {
  fx = {
    cv: c,
    w: c.width,
    h: c.height,
    u: c.toDataURL('image/jpeg', 0.88),
    step: 1,
    p: [],
    W: 0,
    H: 0,
    D: 450,
    more: 1,
    old: []
  };
  fxAuto();
  return fx;
}
// Problemas de la foto, medidos dentro del frente marcado
function fxBad() {
  if (!fxGood(fx.p)) return [];
  const q = fxQuad(fx.p),
    L = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    P = fx.p,
    wd = (L(P[0], P[1]) + L(P[3], P[2])) / 2,
    ht = (L(P[0], P[3]) + L(P[1], P[2])) / 2,
    out = [],
    d = (fx.px ??= fx.cv.getContext('2d').getImageData(0, 0, fx.w, fx.h).data),
    N = 90,
    V = [],
    B = [];
  const at = (x, y) => {
    const o = (clamp(y | 0, [0, fx.h - 1]) * fx.w + clamp(x | 0, [0, fx.w - 1])) * 4;
    return d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11;
  };
  let burn = 0;
  for (let j = 1; j < N; j++)
    for (let i = 1; i < N; i++) {
      const [x, y] = q(i / N, j / N),
        c = at(x, y);
      V.push(c);
      if (c >= 250) burn++;
      B.push(
        (Math.max(Math.abs(at(x + 1, y) - at(x - 1, y)), Math.abs(at(x, y + 1) - at(x, y - 1))) /
          Math.max(1, Math.abs(at(x + 4, y) - at(x - 4, y)), Math.abs(at(x, y + 4) - at(x, y - 4)))) *
          (Math.max(Math.abs(at(x + 4, y) - at(x - 4, y)), Math.abs(at(x, y + 4) - at(x, y - 4))) > 22 ? 1 : NaN)
      );
    }
  const S = V.sort((a, b) => a - b),
    E = B.filter(v => v === v).sort((a, b) => a - b);
  if (Math.min(wd, ht) < 260) out.push('El frente se ve pequeño. Acércate o usa una foto más grande.');
  if (S[(S.length * 0.9) | 0] < 55) out.push('La foto está oscura y las juntas casi no se distinguen. Repítela con más luz.');
  if (burn > V.length * 0.18) out.push('Hay zonas quemadas por el reflejo o el flash. Repítela sin flash o desde otro punto.');
  if (E.length > 60 && E[(E.length * 0.9) | 0] < 0.36) out.push('La foto está borrosa. Apoya el teléfono y enfoca el mueble.');
  const a = L(P[0], P[3]) / L(P[1], P[2]),
    b = L(P[0], P[1]) / L(P[3], P[2]);
  if (Math.min(a, 1 / a) < 0.68 || Math.min(b, 1 / b) < 0.68)
    out.push('Está tomada muy de lado. Colócate más de frente, a la altura de la mitad del mueble.');
  return out;
}
// Color más común de los frentes y la melamina del taller que más se parece. Las fotos suelen salir algo oscuras
function fxTone() {
  const A = [[], [], []],
    D = fx.rd;
  for (const c of fx.C)
    for (const z of c.z)
      if (z.k !== 'open')
        for (let j = 1; j < 12; j++)
          for (let i = 1; i < 12; i++) {
            const x = ((c.x0 + (c.x1 - c.x0) * (0.1 + (0.8 * i) / 12)) * fx.rw) | 0,
              y = ((z.y0 + (z.y1 - z.y0) * (0.15 + (0.7 * j) / 12)) * fx.rh) | 0,
              o = (y * fx.rw + x) * 4;
            for (let n = 0; n < 3; n++) A[n].push(D[o + n]);
          }
  if (!A[0].length) return;
  const m = A.map(l => l.sort((a, b) => a - b)[l.length >> 1]);
  fx.col = '#' + m.map(v => v.toString(16).padStart(2, '0')).join('');
  const f = c => {
      const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
      return [l, (c[0] - l) * 2, (c[2] - l) * 2];
    },
    a = f(m.map(v => Math.min(255, v * 1.1))),
    d = t => {
      const b = f([1, 3, 5].map(i => parseInt(t.color.slice(i, i + 2), 16)));
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    };
  fx.cf = fx.cb = [...G.mats].sort((p, q) => d(p) - d(q))[0].id;
}
// Convierte lo marcado en un mueble de la app
function fxMake() {
  const W = fx.W,
    H = fxH(),
    D = fx.D,
    s = structuredClone({
      ...BASE,
      name: 'Mueble de foto',
      W,
      D,
      ...Object.fromEntries(['t', 'b', 'bg', 'fo', 'bk', 'bot', 'dl', 'db', 'sc'].map(k => [k, G.def[k]]))
    }),
    t = s.t,
    b = fx.sup === 'n' ? 0 : Math.max(20, Math.round((fx.b || 0.08) * H)),
    z = fx.sup === 'z' ? Math.min(b, 300) : 0,
    Hb = fx.sup === 'p' ? H - b : H;
  copyKb(s, G.def);
  copySd(s, G.def);
  Object.assign(s, {
    H: Hb,
    z: fx.sup === 'z' ? z : 0,
    pat: fx.sup === 'p',
    ph: fx.sup === 'p' ? b : 100,
    tot: fx.sup === 'p' ? H : 0,
    cb: fx.cb,
    cf: fx.cf,
    hs: fx.hs
  });
  if (fx.hs === 'g') {
    s.top = 'over';
    s.tv = true;
  }
  const auto = (L, k, ok) => {
      const A = ok && L.some(ok) ? L.filter(ok) : L;
      A.reduce((m, v) => (v[k] > m[k] ? v : m))[k] = 0;
    },
    n = fx.C.length,
    end = (fx.sup === 'n' ? H : H - b) - t;
  s.cols = fx.C.map((c, i) => {
    const w = Math.round((i < n - 1 ? c.x1 * W - t / 2 : W - t) - (i ? c.x0 * W + t / 2 : t)),
      Z0 = [],
      m = c.z.length;
    c.z.forEach((q, j) => {
      const a = j ? q.y0 * H + t / 2 : t,
        e = j < m - 1 ? q.y1 * H - t / 2 : end,
        h = Math.max(60, Math.round(e - a)),
        l = Z0[Z0.length - 1];
      if (q.k === 'drawer' && l?.k === 'drawer' && l.n < 10 && Math.abs(h - l.h / l.n) < Math.max(30, (l.h / l.n) * 0.2)) {
        l.n++;
        l.h += h + t;
      } else
        Z0.push({
          ...Z(q.k === 'door2' ? 'door' : q.k, {
            h,
            n: 1,
            d: q.k === 'door2' ? 2 : 1,
            side: q.sd || (i && i === n - 1 ? 'r' : 'l')
          }),
          one: h
        });
    });
    auto(Z0, 'h', q => q.k !== 'drawer');
    for (const q of Z0) delete q.one;
    return { w, zones: Z0 };
  });
  if (n > 1) auto(s.cols, 'w');
  else s.cols[0].w = 0;
  return cleanS(s);
}
const fxB = (a, t, v = '', o = '') => `<button data-x="${a}" data-v="${esc(v)}" ${o}>${t}</button>`,
  fxS = (a, L, v) => `<div class="seg">${L.map(([k, t]) => fxB(a, t, k, `aria-pressed="${k === v}"`)).join('')}</div>`,
  fxI = (k, t, h, ph = '') =>
    `<label class="f"><span>${t}${h ? `<small>${h}</small>` : ''}</span><input inputmode="numeric" data-n="${k}" id="fx-${k}" value="${fx[k] || ''}" placeholder="${ph}" autocomplete="off"></label>`;
// Dibujito de una propuesta
const fxMini = a => {
  const W = 100,
    H = (100 * fxH()) / fx.W,
    f = { open: '#8b8f9c', door: '#fff', door2: '#fff', drawer: '#fff' },
    k = Math.max(W, H) / 100;
  return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" aria-hidden="true"><g stroke="#3a4058" stroke-width="${2 * k}"><rect width="${W}" height="${H}" fill="#c9ccd6"/>${a.C.map(
    c =>
      c.z
        .map(z => {
          const x = c.x0 * W,
            y = z.y0 * H,
            w = (c.x1 - c.x0) * W,
            h = (z.y1 - z.y0) * H;
          return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f[z.k]}"/>${z.k === 'door2' ? `<path d="M${x + w / 2} ${y}v${h}"/>` : z.k === 'drawer' ? `<path d="M${x + w * 0.35} ${y + h / 2}h${w * 0.3}" stroke-width="${3 * k}"/>` : z.k === 'door' ? `<path d="M${x + w * (z.sd === 'r' ? 0.16 : 0.84)} ${y + h * 0.4}v${h * 0.2}" stroke-width="${3 * k}"/>` : ''}`;
        })
        .join('')
  ).join('')}</g></svg>`;
};
const fxCell = () => fx.C[fx.sel[0]]?.z[fx.sel[1]];
function fxDraw() {
  // foto con sus marcas
  const v = $('fxv');
  if (!fx?.cv) {
    v.innerHTML = `<div class="fxe"><svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>${fxB('pick', 'Elegir o tomar foto', '', 'class="big"')}</div>`;
    return;
  }
  const two = fx.step === 2,
    w = two ? fx.rw : fx.w,
    h = two ? fx.rh : fx.h,
    k = Math.max(w / Math.max(60, v.clientWidth - 28), h / Math.max(60, v.clientHeight - 28)),
    m = 14 * k;
  let o = '';
  if (!two) {
    const P = fx.p;
    o =
      `<path d="M0 0H${w}V${h}H0z M${P.map(p => p.x + ' ' + p.y).join('L')}z" fill="#0b1024" fill-opacity=".45" fill-rule="evenodd"/><path d="M${P.map(p => p.x + ' ' + p.y).join('L')}z" fill="none" stroke="${fxGood(P) ? '#ffd23f' : '#ff6b5e'}" stroke-width="${2.5 * k}"/>` +
      P.map(
        (p, i) =>
          `<g class="fxh" data-c="${i}" tabindex="0" role="button" aria-label="Esquina ${['de arriba a la izquierda', 'de arriba a la derecha', 'de abajo a la derecha', 'de abajo a la izquierda'][i]}. Muévela con las flechas"><circle cx="${p.x}" cy="${p.y}" r="${26 * k}" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="${11 * k}" fill="#ffd23f55" stroke="#141a33" stroke-width="${5 * k}"/><circle cx="${p.x}" cy="${p.y}" r="${11 * k}" fill="none" stroke="#ffd23f" stroke-width="${2.5 * k}"/><circle cx="${p.x}" cy="${p.y}" r="${1.8 * k}" fill="#ffd23f"/></g>`
      ).join('');
    if (fxd?.c !== undefined) {
      const p = P[fxd.c],
        r = 62 * k,
        z = 3.2,
        cx = p.x > w / 2 ? r + 8 * k : w - r - 8 * k,
        cy = p.y > h / 2 ? r + 8 * k : h - r - 8 * k;
      o += `<clipPath id="fxc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 3 * k}" fill="#ffd23f"/><g clip-path="url(#fxc)"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#333"/><image href="${fx.u}" x="${cx - p.x * z * k}" y="${cy - p.y * z * k}" width="${w * z * k}" height="${h * z * k}"/><path d="M${cx - r} ${cy}H${cx + r}M${cx} ${cy - r}V${cy + r}" stroke="#ffd23f" stroke-width="${1.2 * k}"/></g>`;
    }
  } else {
    const ty = { open: '', door: '#3558cc', door2: '#3558cc', drawer: '#1c8a5a' };
    fx.C.forEach((c, i) =>
      c.z.forEach((q, j) => {
        const x = c.x0 * w,
          y = q.y0 * h,
          W = (c.x1 - c.x0) * w,
          H = (q.y1 - q.y0) * h,
          on = fx.sel[0] === i && fx.sel[1] === j,
          t = FXK[q.k] + (q.u ? ' ?' : ''),
          tw = Math.min(W - 4 * k, (t.length * 7.4 + 18) * k),
          th = Math.min(24 * k, H - 2 * k);
        o += `<g class="fxz" data-z="${i}.${j}" tabindex="0" role="button" aria-label="${t}, columna ${i + 1}, espacio ${j + 1}"><rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${on ? '#ffd23f' : ty[q.k] || '#000'}" fill-opacity="${on ? 0.3 : q.k === 'open' ? 0.04 : 0.14}"/>${q.k === 'door2' ? `<path d="M${x + W / 2} ${y}V${y + H}" stroke="#fff" stroke-width="${1.6 * k}" stroke-dasharray="${6 * k} ${5 * k}"/>` : ''}<rect x="${x + W / 2 - tw / 2}" y="${y + H / 2 - th / 2}" width="${tw}" height="${th}" rx="${5 * k}" fill="${on ? '#ffd23f' : q.u ? '#ff9a3d' : '#141a33'}" fill-opacity="${on || q.u ? 1 : 0.8}"/><text x="${x + W / 2}" y="${y + H / 2 + 4.8 * k}" font-size="${Math.min(14 * k, th * 0.7)}" fill="${on || q.u ? '#141a33' : '#fff'}">${t}</text></g>`;
      })
    );
    const ln = (d, q) =>
        `<path d="${d}" stroke="#141a33" stroke-width="${5 * k}"/><path d="${d}" stroke="${q ? '#ff9a3d' : '#ffd23f'}" stroke-width="${(q ? 3 : 2.2) * k}"${q ? ` stroke-dasharray="${9 * k} ${6 * k}"` : ''}/>`,
      hd = (x, y, v, a, t, q) =>
        `<g class="fxl${v ? ' v' : ''}" ${a} tabindex="0" role="button" aria-label="${t}. Muévela con las flechas"><circle cx="${x}" cy="${y}" r="${22 * k}" fill="transparent"/><rect x="${x - (v ? 5 : 15) * k}" y="${y - (v ? 15 : 5) * k}" width="${(v ? 10 : 30) * k}" height="${(v ? 30 : 10) * k}" rx="${5 * k}" fill="${q ? '#ff9a3d' : '#ffd23f'}" stroke="#141a33" stroke-width="${1.6 * k}"/></g>`;
    let H2 = '';
    const yb = fx.sup === 'n' ? h : (1 - fx.b) * h;
    fx.C.forEach((c, i) => {
      if (i) {
        const l = fxLow(c.s);
        o += ln(`M${c.x0 * w} 0V${yb}`, l);
        H2 += hd(
          c.x0 * w,
          Math.min(yb * 0.06 + 14 * k, yb / 2),
          1,
          `data-lv="${i}"`,
          'Línea entre columnas' + (l ? ', dudosa' : ''),
          l
        );
      }
      c.z.forEach((q, j) => {
        if (!j) return;
        const X = c.x0 + (c.x1 - c.x0) * 0.86;
        const l = fxLow(q.s);
        o += ln(`M${c.x0 * w} ${q.y0 * h}H${c.x1 * w}`, l);
        H2 += hd(X * w, q.y0 * h, 0, `data-lh="${i}.${j}"`, 'Línea entre espacios' + (l ? ', dudosa' : ''), l);
      });
    });
    if (fx.sup !== 'n') {
      o += `<rect y="${yb}" width="${w}" height="${h - yb}" fill="#141a33" fill-opacity=".35"/>` + ln(`M0 ${yb}H${w}`);
      H2 += hd(w * 0.5, yb, 0, 'data-lb="1"', fx.sup === 'z' ? 'Alto del zócalo' : 'Alto de las patas');
    }
    o += `<rect width="${w}" height="${h}" fill="none" stroke="#ffd23f" stroke-width="${2.2 * k}"/>` + H2;
  }
  v.innerHTML = `<svg viewBox="${-m} ${-m} ${w + 2 * m} ${h + 2 * m}" role="group" aria-label="${two ? 'Frente enderezado, con sus divisiones' : 'Foto con las esquinas del frente'}"><image href="${two ? fx.ru : fx.u}" width="${w}" height="${h}"/>${o}</svg>`;
}
function fxPrev() {
  const e = $('fxt');
  if (!e) return;
  try {
    const s = fxMake(),
      r = calc(s, G.hw, G.hinges);
    e.innerHTML = thumb([s]);
    $('fxw').innerHTML = r.err
      .slice(0, 2)
      .map(t => `<li>${esc(t)}</li>`)
      .join('');
  } catch {
    e.innerHTML = '';
  }
}
function fxPanel() {
  const p = $('fxp'),
    st = fx?.cv ? fx.step : 0;
  $('fxs').textContent = ['Paso 1 de 3: la foto', 'Paso 2 de 3: esquinas y medidas', 'Paso 3 de 3: divisiones'][st];
  if (!st)
    p.innerHTML = `<h2>Copia un mueble desde una foto</h2><p>Marcas el frente, escribes sus medidas y la app propone las divisiones. Al final tienes un diseño normal, con cortes, precio y armado.</p><h3>La foto que mejor funciona</h3><ul class="steps"><li>De frente o un poco de lado, con las 4 esquinas del frente a la vista.</li><li>Con puertas y cajones cerrados.</li><li>Un solo mueble recto. No sirve para muebles curvos o con molduras.</li></ul><p class="mut">La foto no sale de este dispositivo ni se guarda con el proyecto.</p>${fx?.err ? `<p class="warn"><span class="e">${esc(fx.err)}</span></p>` : ''}`;
  else if (st === 1)
    p.innerHTML = `<h2>Marca el frente</h2><p>${fx.auto ? '<b>La app propuso las 4 esquinas.</b> Corrige las que no queden justas: deben abarcar todo el frente, del techo al piso' : 'No encontré las esquinas con seguridad. Lleva los 4 puntos a las esquinas del frente'}, sin contar el costado. Incluye el zócalo o las patas.</p><div id="fxq"></div><h3>Medidas reales</h3>${fxI('W', 'Ancho (mm)', 'Mídelo en el mueble o búscalo en su ficha', 'Ej. 800')}${fxI('H', 'Alto (mm)', '<span id="fxh"></span>')}${fxI('D', 'Fondo (mm)', 'La foto no lo muestra')}<p class="warn" id="fxm" hidden></p><div class="row">${fxB('next', 'Buscar divisiones', '', 'class="big"')}${fxB('pick', 'Cambiar foto')}${fxB('auto', 'Buscar esquinas otra vez')}</div>`;
  else {
    const q = fxCell(),
      c = fx.C[fx.sel[0]],
      two = fx.C.length > 1,
      nd = fxDoubt();
    p.innerHTML = `<h2>Revisa las divisiones</h2>${fx.alt.length > 1 ? `<p>¿Cuál se parece más? Elige una y corrígela.</p><div class="fxa">${fx.alt.map((a, i) => fxB('use', `${fxMini(a)}<span>Propuesta ${i + 1}</span>`, i, `aria-pressed="${fx.ai === i}"`)).join('')}</div>` : ''}${nd ? `<div class="fxq"><b>${nd === 1 ? 'Hay 1 duda por revisar' : `Hay ${nd} dudas por revisar`}</b><p>Están en naranja: líneas que apenas se ven o espacios que no quedaron claros. Corrige lo que haga falta.</p>${fxB('ok', 'Ya las revisé')}</div>` : ''}<p>Toca un espacio y di qué es. Arrastra las líneas para ajustarlas.</p>
    <h3>El espacio marcado es</h3><div class="fxk">${Object.entries(FXK)
      .map(([k, t]) => fxB('k', t, k, `aria-pressed="${q.k === k}"`))
      .join('')}</div>
    <div class="row">${fxB('sh', 'Dividir en dos de alto')}${fxB('sv', 'Dividir la columna en dos')}${c.z.length > 1 ? fxB('jh', 'Unir con el de ' + (fx.sel[1] < c.z.length - 1 ? 'abajo' : 'arriba')) : ''}${two ? fxB('jv', 'Unir con la columna de al lado') : ''}${fxB('all', 'Poner todos igual')}</div>
    <div class="row">${fxB('less', 'Buscar menos líneas')}${fxB('more', 'Buscar más líneas')}${fxB('undo', 'Deshacer', '', off(!fx.old.length))}</div>
    <h3>Detalles</h3><div class="f w"><span>Apoyo en el piso</span>${fxS(
      'sup',
      [
        ['z', 'Zócalo'],
        ['p', 'Patas'],
        ['n', 'Sin nada']
      ],
      fx.sup
    )}</div><div class="f w"><span>Cómo se abre</span>${fxS(
      'hs',
      [
        ['', 'Agarradera'],
        ['g', 'Hueco para la mano'],
        ['p', 'Al empujar']
      ],
      fx.hs
    )}</div>
    ${[
      ['cf', 'Puertas y frentes'],
      ['cb', 'Cuerpo']
    ]
      .map(
        ([k, t]) =>
          `<label class="f"><span>${t}${k === 'cf' ? '<small>La que más se parece a la foto</small>' : ''}</span><select data-m="${k}">${G.mats.map(m => `<option value="${esc(m.id)}"${m.id === fx[k] ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>`
      )
      .join('')}
    <h3>Así queda</h3><div class="fxt" id="fxt"></div><ul class="warn" id="fxw"></ul>
    <p class="mut">La foto no muestra el interior ni cómo está armado. Agrega repisas y revisa las medidas antes de cortar.</p><div class="row">${fxB('make', fx.key && fxHas() ? 'Actualizar el diseño' : 'Crear el diseño', '', 'class="big"')}${fxB('back', 'Volver a las esquinas')}</div>`;
    fxPrev();
  }
  if (st === 1) fxMsg();
}
function fxMsg(bad = true) {
  const h = $('fxh');
  if (!h) return;
  if (bad) {
    const b = fxBad();
    $('fxq').innerHTML = b.length
      ? `<div class="fxq"><b>Esta foto puede dar problemas</b><ul>${b.map(t => `<li>${t}</li>`).join('')}</ul><p>Puedes seguir, pero revisa bien las divisiones.</p></div>`
      : '';
  }
  h.textContent = fx.W && !fx.H ? 'Vacío = cálculo aproximado de la foto' : 'Con todo: del piso hasta arriba';
  $('fx-H').placeholder = fx.W && fxGood(fx.p) ? String(clamp(Math.round(fx.W / fxRatio() / 10) * 10, LIM['S.H'])) : '';
}
const fxHas = () => J.key === fx.key || Object.values(saved).some(j => j.key === fx.key);
function fxShow(on) {
  fxOn = on;
  $('fx').hidden = !on;
  $('home').inert = on;
  if (!on) {
    fxd = null;
    return;
  }
  $('stage').inert = $('side').inert = true;
  $('fxp').scrollTop = 0;
  fxPanel();
  fxDraw();
}
function fxClose() {
  fxShow(false);
  if ($('home').hidden) {
    $('stage').inert = $('side').inert = false;
  } else home();
}
const fxSave = () => {
  fx.old.push(JSON.stringify([fx.C, fx.b]));
  if (fx.old.length > 40) fx.old.shift();
};
const FXA = {
  pick() {
    $('fxi').click();
  },
  close() {
    fxClose();
  },
  next() {
    const m = t => {
      $('fxm').textContent = t;
      $('fxm').hidden = false;
      $('fxm').scrollIntoView({ block: 'nearest' });
    };
    if (!fxGood(fx.p)) return m('Los 4 puntos se cruzan. Pon cada uno en su esquina.');
    for (const [k, t] of [
      ['W', 'ancho'],
      ['H', 'alto'],
      ['D', 'fondo']
    ]) {
      if (k === 'H' && !fx.H) continue;
      const [a, b] = LIM['S.' + k];
      if (!(fx[k] >= a && fx[k] <= b)) return m(`Escribe el ${t}, entre ${a} y ${b} mm.`);
    }
    fxFlat();
    const g = [fx.W, fxH(), ...fx.p.flatMap(p => [p.x | 0, p.y | 0])].join();
    if (g !== fx.g) {
      fx.g = g;
      fx.more = 1;
      fxFind();
    }
    fx.step = 2;
    fxShow(true);
  },
  back() {
    fx.step = 1;
    fxShow(true);
  },
  auto() {
    fxAuto();
    fxShow(true);
  },
  use(v) {
    fxUse(+v);
  },
  ok() {
    for (const c of fx.C) {
      c.s = 9;
      for (const z of c.z) {
        z.s = 9;
        z.u = false;
      }
    }
  },
  k(v) {
    fxSave();
    Object.assign(fxCell(), { k: v, u: false, sd: '' });
  },
  all() {
    fxSave();
    const k = fxCell().k;
    for (const c of fx.C) for (const z of c.z) Object.assign(z, { k, u: false, sd: '' });
  },
  sh() {
    const [i, j] = fx.sel,
      q = fxCell(),
      L = fx.C[i].z;
    if (L.length > 9 || (q.y1 - q.y0) * fxH() < 150) return;
    fxSave();
    const m = (q.y0 + q.y1) / 2;
    L.splice(j + 1, 0, { ...q, y0: m, s: 9, u: false });
    q.y1 = m;
    q.u = false;
  },
  sv() {
    const i = fx.sel[0],
      c = fx.C[i];
    if (fx.C.length > 7 || (c.x1 - c.x0) * fx.W < 260) return;
    fxSave();
    const m = (c.x0 + c.x1) / 2,
      n = structuredClone(c);
    n.x0 = m;
    n.s = 9;
    c.x1 = m;
    for (const o of [c, n]) for (const z of o.z) if (z.k === 'door2') z.k = 'door';
    fx.C.splice(i + 1, 0, n);
  },
  jh() {
    fxSave();
    const [i, j] = fx.sel,
      L = fx.C[i].z,
      a = j < L.length - 1 ? j : j - 1;
    L[a].y1 = L[a + 1].y1;
    L[a].k = L[j].k;
    L.splice(a + 1, 1);
    fx.sel = [i, a];
  },
  jv() {
    fxSave();
    const i = fx.sel[0],
      a = i < fx.C.length - 1 ? i : i - 1;
    fx.C[a].x1 = fx.C[a + 1].x1;
    fx.C[a].z = fx.C[i].z;
    fx.C.splice(a + 1, 1);
    fx.sel = [a, Math.min(fx.sel[1], fx.C[a].z.length - 1)];
  },
  less() {
    fx.more = Math.min(8, fx.more * 1.6);
    fxFind();
  },
  more() {
    fx.more = Math.max(0.15, fx.more / 1.6);
    fxFind();
  },
  undo() {
    const o = fx.old.pop();
    if (o) {
      [fx.C, fx.b] = JSON.parse(o);
      fx.sel = [0, 0];
    }
  },
  sup(v) {
    fx.sup = v;
    if (v !== 'n' && !fx.b) fx.b = clamp(80 / fxH(), [0.02, 0.2]);
    fxFloor();
  },
  hs(v) {
    fx.hs = v;
  },
  make() {
    const s = fxMake();
    if (!s) return;
    if (fx.key && fxHas() && openP(fx.key)) {
      s.id = J.items[0].id;
      s.name = J.items[0].name;
      J.items[0] = s;
      J.cur = 0;
      J.frozen = null;
    } else {
      keep();
      J = { ...newJ(s), name: s.name };
      put(J);
      wipe();
      fx.key = J.key;
    }
    sel = { c: 0, z: 0 };
    mw = 0;
    mk = '';
    os = -1;
    inR = false;
    stp = -1;
    ds = 'e';
    note = '';
    refresh();
    setTab('d');
    note = 'Diseño creado desde la foto. Revisa las medidas y agrega lo que va por dentro antes de cortar.';
    panel();
    commit();
    fxShow(false);
    $('stage').inert = $('side').inert = false;
    edit();
  }
};
// El último espacio de cada columna llega hasta el zócalo o el piso
function fxFloor() {
  const e = fx.sup === 'n' ? 1 : 1 - fx.b;
  for (const c of fx.C) {
    while (c.z.length > 1 && c.z[c.z.length - 1].y0 > e - 0.03) c.z.pop();
    c.z[c.z.length - 1].y1 = e;
  }
  fx.sel = [Math.min(fx.sel[0], fx.C.length - 1), 0];
}
$('fx').addEventListener('click', e => {
  const b = e.target.closest('[data-x]');
  if (!b || b.disabled) return;
  const a = b.dataset.x,
    y = $('fxp').scrollTop;
  FXA[a](b.dataset.v);
  if (fxOn && fx && fx.step === 2 && !['close', 'next', 'pick', 'back', 'auto'].includes(a)) {
    fxPanel();
    fxDraw();
    $('fxp').scrollTop = y;
    $('fxp')
      .querySelector(`[data-x="${a}"][data-v="${CSS.escape(b.dataset.v)}"]`)
      ?.focus({ preventScroll: true });
  }
});
$('fx').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.n) {
    fx[t.dataset.n] = fxN(t.value);
    $('fxm').hidden = true;
    fxMsg(false);
  } else if (t.dataset.m) {
    fx[t.dataset.m] = t.value;
    fxPrev();
  }
});
// Mueve una esquina o una línea hasta x, y (en puntos de la imagen)
function fxPut(d, x, y) {
  if (d.c !== undefined) {
    fx.p[d.c] = { x: clamp(x, [0, fx.w]), y: clamp(y, [0, fx.h]) };
    return;
  }
  const H = fxH(),
    mx = 130 / fx.W,
    my = 70 / H,
    u = x / fx.rw,
    v = y / fx.rh;
  if (d.lv) {
    const a = fx.C[d.lv - 1],
      b = fx.C[d.lv];
    b.s = 9;
    a.x1 = b.x0 = clamp(u, [a.x0 + mx, Math.max(a.x0 + mx, b.x1 - mx)]);
  } else if (d.lh) {
    const [i, j] = d.lh,
      L = fx.C[i].z;
    L[j].s = 9;
    L[j - 1].y1 = L[j].y0 = clamp(v, [L[j - 1].y0 + my, Math.max(L[j - 1].y0 + my, L[j].y1 - my)]);
  } else if (d.lb) {
    const lo = Math.max(...fx.C.map(c => c.z[c.z.length - 1].y0)) + my;
    fx.b = 1 - clamp(v, [Math.max(lo, 1 - 300 / H), 1 - 22 / H]);
    for (const c of fx.C) c.z[c.z.length - 1].y1 = 1 - fx.b;
  }
}
const fxWhat = t => {
    const g = t.closest?.('.fxh,.fxl');
    if (!g) return null;
    const s = g.dataset;
    return s.c !== undefined ? { c: +s.c } : s.lv ? { lv: +s.lv } : s.lh ? { lh: s.lh.split('.').map(Number) } : { lb: 1 };
  },
  fxPos = d =>
    d.c !== undefined
      ? [fx.p[d.c].x, fx.p[d.c].y]
      : d.lv
        ? [fx.C[d.lv].x0 * fx.rw, 0]
        : d.lh
          ? [0, fx.C[d.lh[0]].z[d.lh[1]].y0 * fx.rh]
          : [0, (1 - fx.b) * fx.rh];
const fxXY = e => {
  const m = $('fxv').querySelector('svg').getScreenCTM().inverse();
  return [e.clientX * m.a + m.e, e.clientY * m.d + m.f];
};
$('fxv').addEventListener('pointerdown', e => {
  if (fxd || !fx?.cv) return;
  const d = fxWhat(e.target);
  if (!d) {
    const z = e.target.closest?.('.fxz');
    if (z) {
      fx.sel = z.dataset.z.split('.').map(Number);
      const y = $('fxp').scrollTop;
      fxPanel();
      $('fxp').scrollTop = y;
      fxDraw();
    }
    return;
  }
  e.preventDefault();
  const [x, y] = fxXY(e),
    [a, b] = fxPos(d);
  if (d.c === undefined) fxSave();
  fxd = { ...d, id: e.pointerId, dx: a - x, dy: b - y };
  $('fxv').setPointerCapture(e.pointerId);
  fxDraw();
});
$('fxv').addEventListener('pointermove', e => {
  if (!fxd || e.pointerId !== fxd.id) return;
  const [x, y] = fxXY(e);
  fxPut(fxd, x + fxd.dx, y + fxd.dy);
  fxDraw();
});
for (const n of ['pointerup', 'pointercancel'])
  $('fxv').addEventListener(n, e => {
    if (!fxd || e.pointerId !== fxd.id) return;
    fxd = null;
    fxDraw();
    if (fx.step === 2) {
      const y = $('fxp').scrollTop;
      fxPanel();
      $('fxp').scrollTop = y;
    } else fxMsg();
  });
$('fxv').addEventListener('keydown', e => {
  const z = e.target.closest?.('.fxz');
  if (z && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    fx.sel = z.dataset.z.split('.').map(Number);
    fxPanel();
    fxDraw();
    $('fxv').querySelector(`[data-z="${z.dataset.z}"]`)?.focus();
    return;
  }
  const d = fxWhat(e.target),
    m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!d || !m) return;
  e.preventDefault();
  const [x, y] = fxPos(d),
    q = ((e.shiftKey ? 12 : 2) * (d.c !== undefined ? fx.w : fx.rw)) / 800,
    i = [...$('fxv').querySelectorAll('.fxh,.fxl')].indexOf(e.target);
  if (d.c === undefined) fxSave();
  fxPut(d, x + m[0] * q, y + m[1] * q);
  fxDraw();
  $('fxv').querySelectorAll('.fxh,.fxl')[i]?.focus();
  if (d.c !== undefined) fxMsg();
  else fxPrev();
});
document.addEventListener('keydown', e => {
  if (fxOn && e.key === 'Escape') fxClose();
});
new ResizeObserver(() => {
  if (fxOn && !fxd) fxDraw();
}).observe($('fxv'));
$('fxi').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const u = URL.createObjectURL(f),
    im = new Image();
  try {
    await new Promise((a, b) => {
      im.onload = a;
      im.onerror = b;
      im.src = u;
    });
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k));
    c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(im, 0, 0, c.width, c.height);
    fxNew(c);
  } catch {
    fx = { err: 'No se pudo abrir esa imagen. Prueba con otra, en JPG o PNG.' };
  }
  URL.revokeObjectURL(u);
  fxShow(true);
};
