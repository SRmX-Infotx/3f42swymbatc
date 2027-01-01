// Conjunto: cómo se unen los muebles entre sí y los pasos para instalarlos.

// ---------- Conjunto: uniones y secuencia de instalación ----------
// J.mon.seq = {m, o}: orden en que entran los muebles; J.mon.nj = pares que no se unen; sst = paso abierto (-1 = conjunto completo)
let sst = -1,
  SC = null,
  m3 = null,
  setV = null; // m3: mueble que se arrastra en el 3D; setV: encuadre suave al reproducir
const EMODES = {
  rec: [
    'Recomendada',
    'Primero los colgados, que se fijan mejor sin nada delante. Después los del piso, de izquierda a derecha.'
  ],
  base: ['Primero los del piso', 'Los bajos quedan nivelados y sirven de apoyo para los colgados.'],
  lr: ['De izquierda a derecha', 'Uno tras otro desde la izquierda.'],
  rl: ['De derecha a izquierda', 'Uno tras otro desde la derecha.'],
  own: ['Propia', 'El jefe de instalación decide qué mueble entra primero.']
};
const eMode = () => J.mon.seq?.m || 'rec',
  SCREW = [16, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80];
const under = (u, U) =>
  U.filter(o => o !== u && Math.abs(o.p.y + o.h - u.p.y) < 2 && o.p.x < u.p.x + u.w - 1 && u.p.x < o.p.x + o.w - 1);
// Uniones entre vecinos que se tocan: de costado, o uno encima de otro. pts = [x,y,z] de cada tornillo
function joints(w) {
  const U = onWall(w).sort((a, b) => a.p.x - b.p.x || a.p.y - b.p.y),
    L = [],
    len = t => SCREW.filter(v => v <= t - 4).pop() || 16,
    row = (a, b, n) => Array.from({ length: n }, (_, i) => a + (i * (b - a)) / (n - 1));
  for (const a of U)
    for (const b of U) {
      if (a === b) continue;
      const k = [pkey(a.p), pkey(b.p)].sort().join('/'),
        off = !!J.mon.nj?.includes(k),
        dm = Math.min(a.s.D, b.s.D),
        zs = dm > 200 ? [60, dm - 60] : [dm / 2];
      if (Math.abs(a.p.x + a.w - b.p.x) <= 2) {
        // costado con costado
        const lo = u => u.p.y + u.r.lg + (u.s.pat ? 0 : u.s.z) + u.s.t,
          hi = u => u.p.y + u.r.lg + u.s.H - u.s.t,
          y0 = Math.max(lo(a), lo(b)),
          y1 = Math.min(hi(a), hi(b));
        if (y1 - y0 < 120) continue; // entre el piso y el techo, donde entra el taladro
        const T = a.s.t * (a.s.lr ? 2 : 1) + b.s.t * (b.s.ll ? 2 : 1),
          X = b.p.x,
          n = Math.ceil((y1 - y0) / 700) + 1,
          bad = [];
        // Se apartan de las repisas fijas y de las bisagras de los dos lados
        for (const [u, right] of [
          [a, 1],
          [b, 0]
        ]) {
          const dy = u.p.y + u.r.lg,
            ex = right ? u.s.W - u.s.t : u.s.t;
          for (const q of u.r.boxes) {
            const near = right ? Math.abs(q.x + q.w - ex) < 25 : Math.abs(q.x - ex) < 25;
            if (near && (q.sp?.[0] === 'S' || 'PT'.includes(q.sp || '-'))) bad.push([q.y + dy - 15, q.y + q.h + dy + 15]);
            if (near && q.hinge) bad.push([q.y + dy - 25, q.y + q.h + dy + 25]);
          }
        }
        const free = y => !bad.some(([p, q]) => y > p && y < q),
          mg = Math.min(60, (y1 - y0) / 4),
          ys = row(y0 + mg, y1 - mg, y1 - y0 < 400 ? 2 : n).map(y => {
            for (let d = 0; d <= 120; d += 10)
              for (const v of [y + d, y - d]) if (v > y0 + 25 && v < y1 - 25 && free(v)) return Math.round(v);
            return Math.round(y);
          });
        L.push({
          k,
          a,
          b,
          off,
          side: true,
          len: len(T),
          T,
          ys: [...new Set(ys)],
          zs,
          pts: [...new Set(ys)].flatMap(y => zs.map(z => [X, y, z]))
        });
      } else if (Math.abs(a.p.y + a.h - b.p.y) < 2 && !b.s.z && !b.s.pat) {
        // b apoyado sobre a
        const x0 = Math.max(a.p.x, b.p.x),
          x1 = Math.min(a.p.x + a.w, b.p.x + b.w);
        if (x1 - x0 < 150) continue;
        const T = a.s.t * (a.s.lt ? 2 : 1) + b.s.t,
          xs = row(x0 + 70, x1 - 70, x1 - x0 > 900 ? 3 : 2).map(Math.round);
        L.push({ k, a, b, off, side: false, len: len(T), T, xs, zs, pts: xs.flatMap(x => zs.map(z => [x, b.p.y, z])) });
      }
    }
  return L;
}
const joinT = j => (j.side ? `Unir ${code(j.a.p)} con ${code(j.b.p)}` : `Fijar ${code(j.b.p)} sobre ${code(j.a.p)}`);
const joinTx = j =>
  j.side
    ? [
        `Aprieta los dos costados con sargentos, con los frentes ${Math.abs(j.a.d - j.b.d) < 2 ? 'al ras' : 'como se ven en el dibujo'} y los pisos a nivel.`,
        `Pon ${j.pts.length} tornillos de ${j.len} mm: a ${j.ys.join(', ')} mm del piso${j.zs.length > 1 ? `, uno a ${j.zs[0]} y otro a ${j.zs[1]} mm de la pared` : ''}.`,
        `Los dos costados juntos miden ${j.T} mm: un tornillo más largo podría salir por el otro lado.`,
        'Perfora antes, desde el interior, y comprueba que ninguno caiga sobre un riel o una bisagra.'
      ]
    : [
        `Alinea ${code(j.b.p)} sobre ${code(j.a.p)}, por el frente y por los lados.`,
        `Pon ${j.pts.length} tornillos de ${j.len} mm desde el piso de ${code(j.b.p)} hacia abajo: a ${j.xs.join(', ')} mm de la izquierda${j.zs.length > 1 ? `, uno a ${j.zs[0]} y otro a ${j.zs[1]} mm de la pared` : ''}.`,
        'Perfora antes para no abrir la melamina.'
      ];
// Tornillos de unión de todo el proyecto: {largo: cantidad}
function joinN() {
  const n = {};
  J.mon?.walls.forEach((_, w) => {
    for (const j of joints(w)) if (!j.off) n[j.len] = (n[j.len] || 0) + j.pts.length;
  });
  return n;
}
function setOrder() {
  const m = eMode(),
    A = J.mon.walls.flatMap((_, w) => {
      const U = onWall(w);
      return U.map(u => ({ u, w, sup: under(u, U).map(o => pkey(o.p)), hang: u.p.y >= 1 && !under(u, U).length }));
    }),
    o = J.mon.seq?.o || [],
    ix = e => {
      const i = o.indexOf(pkey(e.u.p));
      return i < 0 ? 999 : i;
    },
    base = (a, b) => a.w - b.w || b.hang - a.hang || a.u.p.x - b.u.p.x || a.u.p.y - b.u.p.y;
  A.sort(
    {
      rec: base,
      base: (a, b) => a.w - b.w || a.hang - b.hang || a.u.p.x - b.u.p.x || a.u.p.y - b.u.p.y,
      lr: (a, b) => a.w - b.w || a.u.p.x - b.u.p.x || a.u.p.y - b.u.p.y,
      rl: (a, b) => a.w - b.w || b.u.p.x + b.u.w - a.u.p.x - a.u.w || a.u.p.y - b.u.p.y,
      own: (a, b) => ix(a) - ix(b) || base(a, b)
    }[m]
  );
  // Lo que se apoya en otro mueble espera a que ese esté puesto
  const out = [],
    on = new Set();
  while (A.length) {
    let i = A.findIndex(e => e.sup.every(k => on.has(k)));
    if (i < 0) i = 0;
    const [e] = A.splice(i, 1);
    out.push(e);
    on.add(pkey(e.u.p));
  }
  return out;
}
function setSteps() {
  if (SC) return SC;
  const L = [],
    on = new Set(),
    O = setOrder(),
    many = J.mon.walls.length > 1,
    JW = J.mon.walls.map((_, w) => joints(w)),
    left = J.mon.walls.map((_, w) => O.filter(e => e.w === w).length),
    seen = new Set();
  for (const { u, w, sup, hang } of O) {
    const W = J.mon.walls[w],
      k = pkey(u.p),
      c = code(u.p),
      y = Math.round(u.p.y),
      kg = weight(u);
    if (!seen.has(w)) {
      seen.add(w);
      const H = [...new Set(O.filter(e => e.w === w && e.hang).map(e => Math.round(e.u.p.y)))].sort((a, b) => a - b);
      L.push({
        t: `Preparar ${many ? W.name : 'la pared'}`,
        w,
        un: [],
        tx: [
          'Despeja la pared y busca tubos, cables y los puntos firmes donde vas a fijar.',
          'Con un nivel largo o láser, encuentra la parte más alta del piso. Todos los muebles se nivelan a partir de ese punto.',
          H.length && `Marca una línea a nivel a ${H.join(', ')} mm del piso: ahí va la parte de abajo de los colgados.`,
          W.w && `Comprueba que la pared mida ${wid(w)} mm.`
        ].filter(Boolean)
      });
    }
    const J1 = JW[w].filter(j => !j.off && (j.a.p === u.p ? on.has(pkey(j.b.p)) : j.b.p === u.p && on.has(pkey(j.a.p)))),
      first = ![...on].some(q => onWall(w).some(o => pkey(o.p) === q));
    L.push({
      t: `Colocar ${c}, ${u.s.name}`,
      w,
      un: [k],
      tx: [
        `Su lado izquierdo va a ${Math.round(u.p.x)} mm de la izquierda${y >= 1 ? ` y su parte de abajo a ${y} mm del piso` : ''}.`,
        ...cutsOf(u)
          .filter(c => c.r)
          .map(c => `Antes de colocarlo, recorta el fondo: ${cutT(c)}.`),
        sup.length
          ? `Apóyalo sobre ${O.filter(e => sup.includes(pkey(e.u.p)))
              .map(e => code(e.u.p))
              .join(' y ')}.`
          : hang
            ? 'Sujétalo sobre un listón o un soporte a la altura marcada mientras lo fijas a la pared.'
            : `Nivélalo de lado a lado y de frente a fondo con ${u.s.pat ? 'las patas' : 'cuñas'}.`,
        hang && 'Usa anclajes para tu tipo de muro y para el peso del mueble cargado, no solo vacío.',
        first && 'Es el primero de esta pared: los demás se alinean con él, así que tómate tu tiempo para nivelarlo.',
        !hang && J1.length ? 'No lo fijes a la pared todavía: primero únelo con su vecino.' : '',
        `Pesa unos ${kg} kg vacío${kg >= 70 ? ': ármalo en su sitio o muévelo en partes' : kg >= 25 ? ': muévelo entre dos personas' : ''}.`
      ].filter(Boolean)
    });
    on.add(k);
    for (const j of J1) L.push({ t: joinT(j), w, un: [], j, tx: joinTx(j) });
    if (!--left[w])
      L.push({
        t: `Fijar y revisar${many ? ` ${W.name}` : ''}`,
        w,
        un: [],
        end: true,
        tx: [
          ...strips()
            .filter(f => f.w === w)
            .map(
              f =>
                `Cierra la esquina junto a ${code(f.u.p)} con el relleno de ${f.wd} × ${Math.round(f.h)} mm, al ras de las puertas.`
            ),
          'Comprueba el nivel de todo el conjunto y corrige con cuñas o patas.',
          'Fija a la pared los muebles del piso, sobre todo los altos, para que no se vuelquen.',
          'Ajusta las puertas hasta que las luces queden parejas entre un mueble y otro.',
          'Abre y cierra todo: nada debe rozar.'
        ]
      });
  }
  {
    const T = tops(),
      C = J.mon.ct,
      W = [...new Set(T.map(t => t.w))].sort((a, b) => a - b);
    for (const w of isLU() && W.length ? [W[W.length - 1]] : W) {
      const Tw = isLU() ? T : T.filter(t => t.w === w);
      L.push({
        t: `Colocar la cubierta${!isLU() && W.length > 1 ? ` de ${J.mon.walls[w].name}` : ''}`,
        w,
        un: [],
        top: true,
        tx: [
          'Antes de pedirla o cortarla, mide otra vez con los muebles ya fijos y nivelados. Las paredes casi nunca están a escuadra.',
          ...Tw.map(
            t =>
              `Pieza ${topC(T.indexOf(t))}: ${t.l} × ${t.d} × ${C.th} mm, sobre ${joinY(t.U.map(u => code(u.p)))}${t.ho.length ? `, con hueco para la tarja de ${joinY(t.ho.map(h => code(h.u.p)))}` : ''}.`
          ),
          Tw.some(t => t.j) && 'Presenta las dos piezas de la esquina sin pegar y revisa que la unión cierre parejo.',
          Tw.some(t => t.cor) && 'En la esquina cerrada, fija antes un listón a la pared para apoyarla.',
          Tw.some(t => t.gap) && 'Pon un refuerzo donde pasa sobre un hueco sin mueble.',
          'Pégala a los muebles con puntos de silicón. La piedra pesa mucho: muévela entre varias personas y de canto.',
          C.bs && `Coloca el zoclo de ${C.bs} mm.`,
          'Sella con silicón la unión con la pared.'
        ].filter(Boolean)
      });
    }
  }
  return (SC = L);
}
const PS = () => (isSet() ? setSteps() : stepsOf(J.cur)),
  stepNow = () => (isSet() ? sst : stp);
// Encuadre del paso: en una unión, se acerca a los dos muebles
function setGoal() {
  const E = grow(setExt()),
    st = sst >= 0 ? setSteps()[sst] : null;
  if (st?.j) {
    const { a, b } = st.j,
      x0 = Math.min(a.p.x, b.p.x),
      x1 = Math.max(a.p.x + a.w, b.p.x + b.w),
      y0 = Math.min(a.p.y, b.p.y),
      y1 = Math.max(a.p.y + a.h, b.p.y + b.h),
      d = Math.max(a.d, b.d);
    return [(x0 + x1) / 2, (y0 + y1) / 2, d / 2, Math.hypot(x1 - x0, y1 - y0, d) / 2];
  }
  if (room() && sst < 0) {
    const q = (q => {
        const g = grow({ x0: q.x0, x1: q.x1, y1: q.y1, d: q.z1 });
        return { ...q, x0: g.x0, x1: g.x1, y1: g.y1, z1: g.d };
      })(rm3()),
      a = q.x1 - q.x0,
      b = q.z1 - q.z0;
    return [
      (q.x0 + q.x1) / 2,
      (q.y1 / 2) * (isLU() ? 0.8 : 1),
      (q.z0 + q.z1) / 2,
      (Math.hypot(a, q.y1, b) / 2) * (isLU() ? 0.93 : 1) * (des() && dz.cot ? 1.08 : 1)
    ];
  }
  return [(E.x0 + E.x1) / 2, E.y1 / 2, E.d / 2, (Math.hypot(E.x1 - E.x0, E.y1, E.d) / 2) * (des() && dz.cot ? 1.08 : 1)];
}
const setSeen = () => {
  if (sst < 0) return null;
  const A = setSteps();
  return new Set(A.slice(0, sst + 1).flatMap(s => s.un));
};
// Marco del mueble elegido, distancias mientras se arrastra y tornillos de la unión, sobre el 3D
function set3(W, H) {
  if (document.body.classList.contains('show')) return '';
  const v = view3(),
    px = P => {
      const q = T.project(P, ...v);
      return q[0] === 9 ? null : [((q[0] + 1) / 2) * W, ((1 - q[1]) / 2) * H];
    },
    st = sst >= 0 ? setSteps()[sst] : null;
  let o = '';
  const lab = (x, y, t) => {
    const w = t.length * 8.2 + 12;
    return `<g class="hot"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="4"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}">${t}</text></g>`;
  };
  if (st?.j) {
    for (const P of st.j.pts) {
      const a = px(P);
      if (a) o += `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="6"/>`;
    }
    return o;
  }
  if (lug() && feats()[os]) {
    // lo elegido en la pared
    const f = feats()[os],
      z = (f.d || 20) + 6,
      C = [
        [f.x, f.y, z],
        [f.x + f.w, f.y, z],
        [f.x + f.w, f.y + f.h, z],
        [f.x, f.y + f.h, z]
      ].map(px);
    if (C.some(c => !c)) return o;
    o += `<path class="sel" d="M${C.map(c => c.map(n => n.toFixed(1)).join(' ')).join('L')}Z"/>`;
    const ln = (A, B, t) => {
        const a = px(A),
          b = px(B);
        if (a && b)
          o +=
            `<path class="gap" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}"/>` +
            lab((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t);
      },
      m = f.y + f.h / 2,
      d = Math.round(f.r ? wid() - f.x - f.w : f.x);
    if (d > 0) ln([f.r ? f.x + f.w : 0, m, z], [f.r ? wid() : f.x, m, z], String(d));
    if (f.y > 0) ln([f.x + f.w / 2, 0, z], [f.x + f.w / 2, f.y, z], String(Math.round(f.y)));
    return o;
  }
  if (!inst() && !des() && !m3?.on) return o; // al cliente se le muestra limpio
  if (des() && lug() && !m3?.on) return o; // nada elegido
  const p = curU(),
    seen = setSeen();
  if (!p || p.w !== mw || (seen && !seen.has(mk)) || (st && !st.un.length)) return o;
  const u = unit(p),
    x0 = p.x,
    x1 = p.x + u.w,
    y0 = p.y,
    y1 = p.y + u.h,
    z = Math.cos(cam.a) >= 0 ? u.d : 0,
    C = [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z]
    ].map(px);
  if (C.some(c => !c)) return o;
  o += `<path class="sel" d="M${C.map(c => c.map(n => n.toFixed(1)).join(' ')).join('L')}Z"/>`;
  if (inRoom() && marks()) o += mark3(px, p.x - u.E.x0, p.y + u.r.lg);
  if (m3?.on) {
    // huecos con lo que tiene a los lados y altura
    const O = onWall().filter(v => v.p !== p && v.p.y < y1 - 1 && y0 < v.p.y + v.h - 1),
      W0 = wid(),
      l = Math.max(0, ...O.filter(v => v.p.x + v.w <= x0 + 1).map(v => v.p.x + v.w)),
      r = Math.min(...O.filter(v => v.p.x >= x1 - 1).map(v => v.p.x), W0 >= x1 ? W0 : 1 / 0),
      ym = (y0 + y1) / 2;
    const seg = (A, B, t) => {
      const a = px(A),
        b = px(B);
      return a && b
        ? `<path class="gap" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}"/>` +
            lab((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t)
        : '';
    };
    if (x0 - l > 0.5) o += seg([l, ym, z], [x0, ym, z], String(Math.round(x0 - l)));
    if (r < 1 / 0 && r - x1 > 0.5) o += seg([x1, ym, z], [r, ym, z], String(Math.round(r - x1)));
    if (y0 >= 1) o += seg([(x0 + x1) / 2, 0, z], [(x0 + x1) / 2, y0, z], String(Math.round(y0)));
    if (x0 - l <= 0.5 && !(y0 >= 1) && !(r < 1 / 0 && r - x1 > 0.5) && O.length) {
      const c = C[0];
      o += lab(c[0], (C[0][1] + C[3][1]) / 2, 'Pegado');
    }
  }
  return o;
}
// Mueve el mueble elegido con imán: bordes de los vecinos, pared, piso, sus alturas y la de partida
function moveU(x, y, y0, E) {
  const u = unit(curU()),
    O = onWall().filter(v => pkey(v.p) !== mk),
    W = wid(),
    RL = room() ? [resv(mw, 'l', u.p.y, u.p.y + u.h), W - resv(mw, 'r', u.p.y, u.p.y + u.h) - u.w].filter(v => v >= 0) : [],
    near = (v, L) => {
      let b = null;
      for (const c of L) if (Math.abs(c - v) <= E && (b === null || Math.abs(c - v) < Math.abs(b - v))) b = c;
      return b ?? Math.round(v / 5) * 5;
    };
  J.mon.fix = true;
  SC = null;
  u.p.x = clamp(
    near(x, [
      0,
      ...RL,
      ...(W ? [W - u.w] : []),
      ...O.flatMap(v => [v.p.x + v.w, v.p.x - u.w, v.p.x, v.p.x + v.w - u.w]),
      ...blk(mw, u.p.y, u.p.y + u.h).flatMap(v => [v.p.x + v.w, v.p.x - u.w])
    ]),
    [0, 20000]
  );
  u.p.y = clamp(
    near(y, [
      0,
      y0,
      ...O.flatMap(v => [v.p.y, v.p.y + v.h, v.p.y + v.h - u.h, v.p.y - u.h]),
      ...feats().flatMap(o => [o.y + o.h, o.y - u.h])
    ]),
    [0, 4000]
  );
}
// Vecino de la misma fila, a la izquierda (-1) o a la derecha (1)
const besideU = d => {
  const u = curU() && unit(curU());
  if (!u) return null;
  const h = u.p.y >= 1,
    L = onWall(u.p.w)
      .filter(o => o.p.y >= 1 === h)
      .sort((a, b) => a.p.x - b.p.x),
    i = L.findIndex(o => o.p === u.p);
  return L[i + d] || null;
};
function swapU(d) {
  const u = unit(curU()),
    v = besideU(d);
  if (!v) return;
  const [a, b] = d < 0 ? [v, u] : [u, v],
    g = Math.max(0, b.p.x - a.p.x - a.w),
    x = a.p.x;
  b.p.x = x;
  a.p.x = x + b.w + g;
}
function pSetStep() {
  const A = setSteps(),
    st = A[sst],
    p = st.un.length && J.mon.pl.find(p => pkey(p) === st.un[0]);
  return `<div class="row nav3">${btn('stepB', 'Anterior')}<b>Paso ${sst + 1} de ${A.length}</b>${btn('stepF', 'Siguiente', '', `class="big"${off(sst === A.length - 1)}`)}</div>
  <h2>${esc(st.t)}</h2><ul class="steps">${st.tx.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  ${
    p
      ? `<label class="f"><span>${code(p)} ya está colocado</span><input type="checkbox" data-ok="${pkey(p)}"${p.ok ? ' checked' : ''}></label><div class="row">${btn(
          'armU',
          'Ver cómo se arma este mueble',
          J.items.findIndex(s => s.id === p.id)
        )}</div>`
      : ''
  }
  ${st.j && !wk ? `<div class="row">${btn('enJ', 'No unir estos dos', st.j.k)}</div>` : ''}
  <h2>Todos los pasos</h2><div class="list">${A.map((s, i) => btn('stepG', `${i + 1}. ${esc(s.t)}`, i, `aria-pressed="${i === sst}"`)).join('')}</div><div class="nxt">${btn('stepG', 'Volver al conjunto', -1)}</div>`;
}
function pMon() {
  if (sst >= 0 && setSteps()[sst]) return pSetStep();
  const u = curU() && unit(curU()),
    W = J.mon.walls,
    U = onWall().sort((a, b) => a.p.x - b.p.x || a.p.y - b.p.y),
    others = Object.keys(saved).filter(n => saved[n].key !== J.key),
    on = u && u.p.w === mw,
    m = eMode(),
    JT = W.map((_, i) => joints(i)),
    nj = JT.flat().length;
  return `${W.length > 1 ? `<div class="chips" role="group" aria-label="Paredes">${W.map((w, i) => btn('mwall', esc(w.name), i, `aria-pressed="${i === mw}"`)).join('')}</div>` : ''}
  <div class="chips" role="group" aria-label="Muebles de esta pared">${U.map(v => btn('mpick', code(v.p), pkey(v.p), `aria-pressed="${pkey(v.p) === mk}" aria-label="${code(v.p)}, ${esc(v.s.name)}"`)).join('')}${btn('enAdd', '+ Mueble')}</div>
  <div id="mwarn">${monWarns()}</div>${say()}
  ${
    on
      ? `<h2>${code(u.p)}, ${esc(u.s.name)}</h2><p class="mut">Muévelo aquí, o arrástralo en el 3D con la vista Diseñador.</p>
  <div class="two">${btn('mL', '← A la izquierda', '', off(!besideU(-1)))}${btn('mR', 'A la derecha →', '', off(!besideU(1)))}</div>
  <div class="f w"><span>Altura</span>${seg(
    'mh',
    [
      ['f', 'En el piso'],
      ['h', 'Colgado']
    ],
    u.p.y >= 1 ? 'h' : 'f'
  )}</div>
  ${num('U.x', 'Desde la izquierda (mm)')}${u.p.y >= 1 ? num('U.y', 'Desde el piso (mm)') : ''}
  ${
    W.length > 1
      ? `<div class="f w"><span>Pared</span>${seg(
          'mto',
          W.map((w, i) => [i, esc(w.name)]),
          u.p.w
        )}</div>`
      : ''
  }
  <div class="row">${btn('ajO', 'Ajustar a la pared')}${btn('mv3', 'Arrastrarlo en el 3D')}${btn('medit', 'Editar este mueble')}</div>`
      : '<p>Toca un mueble del dibujo para elegirlo.</p>'
  }
  ${
    J.mon.pl.length > 1
      ? `<h2>Instalación</h2><div class="row">${btn('stepG', 'Ver paso a paso', 0, 'class="big"')}</div>
  ${sec(
    'ens',
    'Orden de instalación',
    `<div class="list seq" role="group" aria-label="Orden de los muebles">${Object.entries(EMODES)
      .map(([k, [n, t]]) => btn('enM', `<b>${n}</b><span>${t}</span>`, k, `aria-pressed="${k === m}"`))
      .join('')}</div>
  ${
    m === 'own'
      ? `<h3>Tu orden</h3><ol class="ord">${setOrder()
          .map(
            ({ u: v }, i, L) =>
              `<li><span><i>${i + 1}</i><span><b>${code(v.p)}</b> ${esc(v.s.name)}</span></span><span class="mv">${btn('enU', '↑', pkey(v.p), `aria-label="Subir ${code(v.p)}"${off(!i)}`)}${btn('enD', '↓', pkey(v.p), `aria-label="Bajar ${code(v.p)}"${off(i === L.length - 1)}`)}</span></li>`
          )
          .join('')}</ol><p class="mut">Lo que va apoyado en otro mueble siempre entra después de él.</p>`
      : ''
  }`
  )}
  ${sec(
    'uni',
    'Unión entre muebles',
    nj
      ? `<p class="mut">Los que se tocan se atornillan entre sí. Los tornillos se suman a la lista de compra.</p>${JT.flat()
          .map(
            j =>
              `<label class="f"><span>${joinT(j)}<small>${j.off ? 'No se unen' : `${j.pts.length} tornillos de ${j.len} mm`}</small></span><input type="checkbox" data-nj="${j.k}"${j.off ? '' : ' checked'}></label>`
          )
          .join('')}`
      : '<p>Ningún mueble toca a otro. Júntalos para ver cómo unirlos.</p>'
  )}`
      : ''
  }
  ${sec('lista', 'Dónde va cada mueble', `<div id="mlist">${monList()}</div>`)}
  ${sec('org', 'Ordenar, numerar y paredes', `<div class="row">${btn('mtidy', 'Juntar sin huecos')}${btn('mnum', 'Numerar de izquierda a derecha')}</div>${txt('W.name', 'Nombre de la pared')}${num('W.w', 'Ancho de la pared (mm)', '0 = no comprobar')}${isLU() ? '' : `<div class="row">${btn('addW', '+ Otra pared', '', off(W.length > 5))}${W.length > 1 ? btn('delW', 'Quitar esta pared') : ''}</div>`}<p class="mut">Si las paredes hacen esquina, define la forma en el lugar.</p><div class="row">${btn('goL', 'Forma y esquinas del lugar')}</div>`)}
  ${sec(
    'traer',
    'Añadir un mueble',
    `<h3>Nuevo</h3><div class="row">${Object.keys(PRESETS)
      .map(x => btn('addU', x, x))
      .join(
        ''
      )}</div>${others.length ? `<h3>De otro proyecto</h3><p class="mut">Se copia a este. El original no cambia.</p>${others.map(n => `<h3>${esc(n)}</h3><div class="row">${saved[n].items.map((s, i) => btn('bring', esc(s.name) + (s.q > 1 ? ` × ${s.q}` : ''), Object.keys(saved).indexOf(n) + '.' + i)).join('')}${saved[n].items.length > 1 ? btn('bring', 'Traer todos', Object.keys(saved).indexOf(n) + '.*') : ''}</div>`).join('')}` : '<p class="mut">Cuando tengas otros proyectos, también podrás traer sus muebles.</p>'}`
  )}
  <h2>Para los instaladores</h2>${canSave() ? `<p class="mut">La guía trae la posición de cada mueble, el orden y las uniones. Los rótulos se pegan en los muebles.</p><div class="row">${btn('mguide', 'Ver guía de montaje (PDF)')}${btn('mtags', 'Ver rótulos (PDF)')}</div>` : noSave}`;
}
let modeK = 'd'; // lo que muestra el dibujo: d un mueble, a armado, m el conjunto o el lugar
function syncMode() {
  if (tab === 'g') return; // el dibujo no se ve: al volver sigue como estaba
  const k = isSet() ? 'm' : isArm() ? 'a' : 'd';
  if (k === modeK) return;
  const was = modeK;
  modeK = k;
  cam.r = 1;
  cam.t = [0, 0, 0];
  if (k === 'm') aimC();
  else if (was !== 'd') [cam.a, cam.p] = [0.6, 0.28];
  if (was === 'a') {
    stp = -1;
    sed = false;
    pk = null;
  }
  shown = null;
  sst = -1;
  SC = null;
  if (isArm() && !is3) go3();
  syncView();
  draw();
  if (is3) build3();
}
function setTab(t) {
  if (t !== tab) {
    pinM = '';
    pinF = false;
  }
  if (t !== 'g') pinR = '';
  stopPlay();
  tab = t;
  note = '';
  syncMode();
  $('panel').scrollTop = 0;
  panel();
}
const nameJ = () => isSet() && !inRoom();
// En el 3D los muebles solo se arrastran en Diseñador y con Mover muebles activado, para no moverlos al girar la vista
let mvOn = false;
const canMv = () => is3 && des() && isSet() && sst < 0 && !wk && !document.body.classList.contains('show');
function setMv(on) {
  mvOn = on && canMv();
  if (mvOn) {
    if (Math.abs(Math.cos(cam.a)) < 0.5) {
      if (isLU()) aimC();
      else cam.a = 0.6;
    }
    moving = false;
    $('move').setAttribute('aria-pressed', false);
  }
  syncView();
  $('msg3').hidden = false;
  render3();
}
const HINT = () =>
  mvOn && canMv()
    ? 'Arrastra un mueble para moverlo. Se pega solo a los de al lado.'
    : wk && isSet()
      ? 'Toca un mueble para ver cuál es. Arrastra para girar y usa dos dedos para acercar.'
      : isSet() && tab === 'd' && des()
        ? 'Toca un mueble para ver sus detalles, o fuera para ver los del lugar.'
        : isSet()
          ? (inst() || des() ? 'Toca un mueble para elegirlo.' : 'Toca una puerta o un cajón para abrirlo.') +
            ' Arrastra para girar y usa dos dedos para acercar.'
          : inst()
            ? 'Toca una pieza para ver su número y medidas. Acerca para ver más números.'
            : des()
              ? 'Medidas en mm. Toca una pieza para ver las suyas.'
              : 'Toca una puerta o un cajón para abrirlo. Con dos dedos acercas y mueves.';
