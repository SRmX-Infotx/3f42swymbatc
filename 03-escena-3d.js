// Vista 3D: qué piezas se dibujan, cómo se abren puertas y cajones, cámara y gestos. El motor que pinta está en vista3d.js.

// ---------- 3D ----------
let T = null,
  cam = { a: 0.6, p: 0.28, r: 1, t: [0, 0, 0] },
  solids = [],
  moving = false;
// Cuánto está abierta cada puerta o cajón: v = ahora, to = destino (0 cerrado, 1 abierto)
let mov = new Map(),
  movOf = -1,
  raf = 0;
const amt = k => {
    const m = k.includes('#') ? rmv : mov;
    if (!m.has(k)) m.set(k, { v: 0, to: m === mov ? +opened : 0 });
    return m.get(k);
  },
  ez = v => v * v * (3 - 2 * v);
// Posición de una pieza abierta en la proporción a. La bisagra mete la hoja hacia el hueco y, pasados 90°, la adelanta
function pose(b, a) {
  if (!b.door && !b.flap) return { x: b.x, y: b.y, z: b.z + (b.slide || 0) * a, piv: null };
  const th = ((b.deg * Math.PI) / 180) * a,
    s = (b.sh || 0) * Math.sin(Math.min(th, Math.PI / 2)),
    z =
      b.z + (b.thr ? b.d * (th < Math.PI / 2 ? Math.min(1, 4 * Math.sin(th)) : 1) : b.ov ? b.d * Math.max(0, -Math.cos(th)) : 0),
    pz = z + (b.ov ? 0 : b.d);
  if (b.door) {
    const x = b.x + b.door * s;
    return { x, y: b.y, z, piv: { x: b.door > 0 ? x : x + b.w, z: pz, a: -b.door * th } };
  }
  const y = b.y - b.flap * s;
  return { x: b.x, y, z, piv: { ax: 'x', y: b.flap > 0 ? y + b.h : y, z: pz, a: -b.flap * th } };
}
const knob = (b, s = S) => {
  const h = handle(b, s.H);
  return { ox: h.x - b.x, oy: h.y - b.y, w: h.w, h: h.h };
};
// Piezas que se mueven juntas: hoja o frente con su agarradera, y la caja del cajón como un solo bloque
let units = [],
  fixed = [],
  frame = 0;
function unitsMv(B, pre = '', s, o) {
  const m = new Map();
  for (const b of B) {
    if (!b.mv) continue;
    let u = m.get(b.mv);
    if (!u)
      m.set(
        b.mv,
        (u = {
          id: pre + b.mv,
          zone: pre + b.mv.slice(1).replace(/-\d+$/, ''),
          door: b.mv[0] === 'p',
          main: null,
          box: null,
          s,
          o
        })
      );
    if (b.door || b.flap || b.front || b.inner) u.main = b;
    else if (!u.box) u.box = { ...b };
    else {
      const q = u.box;
      for (const [k, l] of [
        ['x', 'w'],
        ['y', 'h'],
        ['z', 'd']
      ]) {
        const e = Math.max(q[k] + q[l], b[k] + b[l]);
        q[k] = Math.min(q[k], b[k]);
        q[l] = e - q[k];
      }
    }
  }
  return [...m.values()].sort((a, b) => a.door - b.door);
}
function makeUnits() {
  fixed = R.boxes.filter(b => b.mat === 'l' || b.mat === 'c');
  units = unitsMv(R.boxes);
}
function shapes(u, v) {
  const a = ez(v),
    b = u.main,
    p = pose(b, a),
    L = [{ ...b, ...p }];
  if (b.mat === 'f' && !b.nopull) {
    const k = knob(b, u.s);
    L.push({ x: p.x + k.ox, y: p.y + k.oy, z: p.z + b.d, w: k.w, h: k.h, d: 22, piv: p.piv });
  }
  if (u.box) L.push({ ...u.box, ...pose(u.box, a) });
  return u.o ? L.map(q => placeR(q, u.o)) : L;
}
function blocker(u, v) {
  const L = shapes(u, v);
  if (u.o && !u.fx) {
    const C = shapes(u, 0),
      k = u.id.split('#')[0];
    u.fx = fixed.filter(f => f.own !== k && !C.some(s => Vista3D.hit(s, f)));
  } // lo que ya toca cerrada no cuenta
  if ((u.fx || fixed).some(f => L.some(s => Vista3D.hit(s, f)))) return true;
  return units.find(o => o !== u && (o.cur ??= shapes(o, amt(o.id).v)).some(f => L.some(s => Vista3D.hit(s, f))));
}
// Un paso de movimiento: cada pieza avanza hasta tocar algo. Un cajón empuja la puerta vecina que le estorba.
// Bisagra que lleva la puerta del espacio q del mueble s
const doorH = (s, q) => HG(pushH(s, q, G.hinges, G.hw.hinge));
const softD = (s, z) =>
  s.sc
    ? s.sc === 'y'
    : opOf(s, z) === 'p'
      ? false
      : (L => (L.length ? L.some(q => doorH(s, q).soft) : HG('').soft))(s.cols.flatMap(c => c.zones.filter(q => q.k === 'door')));
const softU = u => {
  const s = u.s || S,
    k = u.id.slice(u.id.indexOf('#') + 1);
  const [c, z] = k.slice(1).split('-');
  if (k[0] !== 'p') return softD(s, s.cols[c]?.zones[z]);
  return doorH(s, s.cols[c]?.zones[z] || {}).soft;
};
// Al cerrar: con cierre suave frena en el último tramo; sin él llega a la misma velocidad y golpea
const braking = (u, m) =>
  m.to >= m.v || m.v > 0.42
    ? 1
    : (u.sf ??= softU(u))
      ? Math.max(0.17, (m.v / 0.42) * 0.6)
      : Math.min(5, 0.24 / Math.max(0.01, m.v * (1 - m.v)));
function advance(dt0) {
  let more = false;
  frame++;
  const put = (u, v) => {
    amt(u.id).v = v;
    u.cur = null;
    more = true;
  };
  for (const u of units) {
    const m = amt(u.id);
    if (m.v === m.to || m.hold === frame) continue;
    const dt = dt0 * braking(u, m);
    let w = null;
    for (const k of [1, 0.5, 0.25, 0.1, 0.03]) {
      const v = m.to > m.v ? Math.min(m.to, m.v + dt * k) : Math.max(m.to, m.v - dt * k);
      w = blocker(u, v);
      if (!w) {
        put(u, v);
        break;
      }
    }
    if (w && w !== true && !u.door && w.door && w.zone !== u.zone && amt(w.id).v > 0.4) {
      const o = amt(w.id),
        v = Math.max(0.4, o.v - dt * 0.5);
      if (!blocker(w, v)) {
        put(w, v);
        o.hold = frame;
      }
    }
  }
  return more;
}
// Al cambiar el diseño: vuelve a colocar todo desde cerrado, sin animación
function settle() {
  shutR();
  if (!T) return;
  if (movOf !== J.cur) {
    mov.clear();
    movOf = J.cur;
    cam.r = 1;
    cam.t = [0, 0, 0];
  }
  makeUnits();
  const ids = new Set(units.map(u => u.id));
  for (const k of [...mov.keys()]) if (!ids.has(k)) mov.delete(k);
  for (const u of units) amt(u.id).v = 0;
  for (let i = 0; i < 150 && advance(0.04); i++);
}
let aniT = 0;
function animate() {
  aniT = performance.now();
  if (raf) return;
  let last = aniT;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f = now => {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000) / 0.45;
    last = now;
    let more;
    if (calm) {
      for (let i = 0; i < 150 && advance(0.04); i++);
      more = false;
    } else {
      more = advance(Math.max(0.01, dt));
      if (now - aniT > 6000) more = false;
    }
    if (is3) build3();
    if (more && is3) raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
}
function openAll() {
  makeUnits();
  for (const b of R.boxes) if (b.mv) amt(b.mv).to = +opened;
  if (is3) animate();
}
// ---------- Puertas y cajones en el lugar completo ----------
let rmv = new Map(),
  opR = false; // como mov, con clave 'mueble#pieza'
const canOp = () => isSet() && is3 && !inst() && !wk && sst < 0;
function shutR() {
  rmv.clear();
  opR = false;
}
// Todo lo que se mueve en el lugar, con lo que puede estorbarle: otros muebles, sus forros, paredes y aparatos
function makeR() {
  units = [];
  fixed = [];
  const LU = isLU();
  for (const w of LU ? J.mon.walls.keys() : [mw]) {
    const wv = relW(w);
    for (const u of onWall(w)) {
      const k = pkey(u.p),
        o = { x: u.p.x - u.E.x0, y: u.p.y + u.r.lg, wv };
      fixed.push({ x: u.p.x, y: u.p.y, z: 0, w: u.w, h: u.h, d: u.s.D, wv, own: k });
      for (const b of u.r.boxes) if (b.mat === 'l' || b.mat === 'c') fixed.push(placeR(b, o));
      units.push(...unitsMv(u.r.boxes, k + '#', u.s, o));
    }
    if (room() && LU) fixed.push({ x: -1e3, y: 0, z: -14, w: (wid(w) || 4e3) + 2e3, h: 4e3, d: 12, wv, wall: 1 });
    for (const f of feats(w)) if (f.d > 100) fixed.push({ x: f.x, y: f.y, z: 0, w: f.w, h: f.h, d: f.d, wv });
  }
  units.sort((a, b) => a.door - b.door);
}
const placeR = (q, o) => ({
  ...q,
  x: q.x + o.x,
  y: q.y + o.y,
  piv: q.piv ? (q.piv.ax ? { ...q.piv, y: q.piv.y + o.y } : { ...q.piv, x: q.piv.x + o.x }) : null,
  wv: o.wv
});
function tapR(s) {
  const id = s.u + '#' + s.mu,
    m = amt(id);
  m.to = m.to ? 0 : 1;
  if (s.mu[0] === 'p' && !m.to) {
    const z = s.u + '#n' + s.mu.slice(1).replace(/-\d+$/, '-');
    for (const [k, o] of rmv) if (k.startsWith(z)) o.to = 0;
  }
  $('msg3').hidden = true;
  makeR();
  animate();
}
function openR() {
  opR = !opR;
  makeR();
  for (const u of units) amt(u.id).to = +opR;
  syncView();
  animate();
}
// Elige un mueble del lugar y muestra sus detalles
function pickR(k) {
  selU(k);
  inR = true;
  if (ds === 'l') ds = 'm';
  const i = J.items.findIndex(s => s.id === curU().id);
  if (i !== J.cur) goto(i);
  act();
  $('panel').scrollTop = 0;
}
// Sin nada elegido, el panel vuelve a los detalles del lugar
function freeR() {
  inR = false;
  ds = 'l';
  os = -1;
  note = '';
  build3();
  panel();
  $('panel').scrollTop = 0;
}
// Con el mueble ya elegido, otro toque elige el espacio tocado
function zoneR(P) {
  const u = unit(curU()),
    x = P[0] - u.p.x + u.E.x0,
    y = P[1] - u.p.y - u.r.lg,
    C = u.r.cols;
  let c = C.findIndex(q => x <= q.x + q.w + u.s.t / 2);
  if (c < 0) c = C.length - 1;
  let z = C[c].zones.findIndex(q => y >= q.y - u.s.t / 2);
  if (z < 0) z = C[c].zones.length - 1;
  const g = gapAt(c, z, y, u.s, u.r);
  sel = { c, z, g };
  ds = 'e';
  note = '';
  panel();
  render3();
}
// Hueco de ese espacio a la altura y
const gapAt = (c, z, y, s, r) => {
  const q = s.cols[c].zones[z],
    g = r.cols[c].zones[z];
  return q.k === 'drawer' || !q.s || q.i ? -1 : g.pos.filter(p => y > g.y1 + p + s.t / 2).length;
};
function tap3(x, y) {
  const hit = T?.pick(...ndc(x, y), ghost() ? solids.filter(s => !s.gh) : solids, ...view3()),
    s = hit?.s; // lo transparente deja pasar el toque
  if (s?.xi !== undefined && tab === 'd' && ds !== 'l' && des() && (!s.u || s.u === mk)) {
    xi = s.xi;
    ds = 'e';
    OPEN.lib = true;
    build3();
    panel();
    $('s-lib')?.scrollIntoView({ block: 'start' });
    return;
  }
  if (isSet() && tab === 'd' && des()) {
    if (s?.ob) {
      inR = false;
      ds = 'l';
    } else {
      if (s?.u) {
        if (inRoom() && s.u === mk) zoneR(hit.p);
        else pickR(s.u);
      } else if (inR || os >= 0) freeR();
      return;
    }
  }
  if (s?.mu && canOp() && !des() && !inst()) {
    tapR(s);
    return;
  }
  if (s?.ob && lug() && !document.body.classList.contains('show')) {
    goW(s.ob[0]);
    os = s.ob[1];
    setV = null;
    build3();
    panel();
    return;
  }
  if (s?.u) {
    os = -1;
    if (document.body.classList.contains('show')) return;
    if (selU(s.u)) {
      setV = null;
      build3();
    } else render3();
    panel();
    if (tab === 'm') $('panel').scrollTop = 0;
    return;
  }
  if (s && !isSet() && (des() || (tab === 'd' && ds === 'e' && !inst() && !document.body.classList.contains('show')))) {
    // la columna y el espacio tocados son los que muestran sus altos
    let c = -1,
      z = -1;
    if (s.mv) [c, z] = s.mv.slice(1).split('-').map(Number);
    else {
      c = R.cols.findIndex(q => hit.p[0] <= q.x + q.w + S.t / 2);
      if (c < 0) c = R.cols.length - 1;
      z = R.cols[c].zones.findIndex(q => hit.p[1] - R.lg >= q.y - S.t / 2);
      if (z < 0) z = R.cols[c].zones.length - 1;
    }
    const g = s.mv ? -1 : gapAt(c, z, hit.p[1] - R.lg, S, R);
    if (c !== sel.c || z !== sel.z || g !== (sel.g ?? -1)) {
      sel = { c, z, g };
      if (tab === 'd') {
        ds = 'e';
        panel();
      }
      dims3();
    }
  }
  if (s?.pc) {
    shown = s.pc.id;
    $('msg3').textContent = pcText(s.pc);
    $('msg3').hidden = false;
    tags3();
  }
  if (track() && s?.un) {
    pk = s.un;
    panel();
    $('panel').scrollTop = 0;
    if (!s.mv) build3();
  }
  if (!s?.mv || des() || inst()) return; // solo se abren al tocarlas en la vista de cliente
  makeUnits();
  const m = amt(s.mv);
  m.to = m.to ? 0 : 1;
  // Al cerrar una puerta entran también los cajones que tiene detrás
  if (s.mv[0] === 'p' && !m.to) {
    const z = 'n' + s.mv.slice(1).replace(/-\d+$/, '-');
    for (const [k, o] of mov) if (k.startsWith(z)) o.to = 0;
  }
  $('msg3').hidden = true;
  animate();
}
function go3() {
  if (bigCut()) {
    cutOn = false;
    if (is3) {
      panel();
      return;
    }
    setTimeout(panel);
  }
  stopPlay();
  is3 = !is3;
  $('v3').setAttribute('aria-pressed', is3);
  $('front').toggleAttribute('hidden', is3);
  $('gl').hidden = !is3;
  $('msg3').hidden = $('tools3').hidden = $('tags3').hidden = !is3;
  if (!is3) $('dims3').setAttribute('hidden', '');
  if (!is3) {
    syncView();
    draw();
    return;
  }
  try {
    T ??= new Vista3D($('gl'));
    syncView();
    settle();
    build3();
    size3();
  } catch {
    is3 = false;
    $('v3').setAttribute('aria-pressed', false);
    $('front').removeAttribute('hidden');
    $('gl').hidden = $('tools3').hidden = true;
    $('msg3').textContent = 'Este dispositivo no pudo abrir la vista 3D.';
    draw();
  }
}
function build3() {
  if (!T) return;
  syncTex();
  const floor = inst() ? '#1f3a99' : des() ? '#d3daec' : '#d9d0c3';
  if (isSet()) {
    const seen = setSeen(),
      st = seen && setSteps()[sst],
      fz = u => (st?.un.includes(pkey(u.p)) && play ? flyOf(pkey(u.p)) : 0),
      pair = st?.j && [st.j.a.p, st.j.b.p],
      q = rm3(),
      tp = !st || st.top ? tops() : [],
      wc = inst() ? '#2f4db8' : des() ? '#eaeefa' : '#efe9df';
    solids = [];
    VK = visK();
    for (const w of isLU() ? J.mon.walls.keys() : [mw]) {
      const pv = relW(w),
        U = onWall(w).filter(u => (!seen || seen.has(pkey(u.p))) && fz(u) !== null);
      if (room() && slab(w)) solids.push({ x: 0, y: 0, z: -14, w: wid(w) || q.x1, h: q.y1, d: 12, color: wc, g: 'y', piv: pv });
      if ((showW(w) && slab(w)) || (deep(w).length && showW(w))) solids.push(...featS(w, pv, wc));
      if (!showW(w)) {
        for (const u of U)
          if (rowOf(u) === 'f')
            solids.push({ x: u.p.x, y: 0, z: 0, w: u.w, h: 3, d: u.d, color: mix(floor, '#141a33', 0.18), g: 'y', piv: pv });
        continue;
      }
      solids.push(
        ...U.flatMap(u =>
          pieces(u.s, u.r, {
            put: b => {
              const m = b.mv && !st && rmv.get(pkey(u.p) + '#' + b.mv);
              if (m?.v) {
                const q = placeR(pose(b, ez(m.v)), { x: u.p.x - u.E.x0, y: u.p.y + u.r.lg, wv: pv });
                return q.piv ? q : { ...q, piv: pv, wv: null };
              }
              return {
                x: b.x + u.p.x - u.E.x0,
                y: b.y + u.p.y + u.r.lg + (b.sk && tp.length ? sinkUp(b, u, topOf(u, tp)) : 0),
                z: b.z + fz(u) * 1400,
                piv: pv
              };
            },
            pale: pair && !pair.includes(u.p),
            u: pkey(u.p),
            gh: ghost()
          })
        )
      );
      for (const t of tp) if (t.w === w) solids.push(...topS(t, pv));
      if (!st || st.top || (st.end && st.w >= w))
        for (const f of strips())
          if (f.w === w) {
            const m = M(f.u.s.cf),
              i = IMG.get(m.id)?.img;
            solids.push({
              x: f.x,
              y: f.y,
              z: f.z,
              w: f.wd,
              h: f.h,
              d: f.d,
              color: m.color,
              img: i?.complete && i.naturalWidth ? i : null,
              tw: m.tw,
              th: m.th,
              g: 'y',
              piv: pv
            });
          }
    }
    T.build(solids, [
      (q.x0 + q.x1) / 2,
      (q.z0 + q.z1) / 2,
      Math.max(q.x1 - q.x0, q.y1, q.z1 - q.z0) * (perOn() && !isLU() ? 1.05 : 0.9),
      floor
    ]);
    render3();
    return;
  }
  const up = (p, l) => (l ? { ...p, y: p.y + l, piv: p.piv && p.piv.y !== undefined ? { ...p.piv, y: p.piv.y + l } : p.piv } : p);
  if (isArm()) unitsOf(S, R);
  const st = isArm() && stp >= 0,
    done = play && stp === stepsOf(J.cur).length - 1,
    lg = st && !done ? R.lb : R.lg;
  solids = pieces(S, R, {
    put: b => up(st || !b.mv ? { x: b.x, y: b.y, z: b.z, piv: null } : pose(b, ez(amt(b.mv).v)), lg),
    inst: inst() || des(),
    hinges: true,
    gh: ghost(),
    ids: inst() || des() ? pids(J.cur) : null,
    steps: st && !done ? stepsOf(J.cur) : null,
    step: stp,
    fly: play ? flyOf : null,
    ...(isArm() && stp < 0 ? { noF: noF && track(), gone: track() ? goneOf() : null, pk: track() ? pk : null } : {})
  });
  const q = stBox(),
    low = Math.min(0, ...solids.map(s => s.y));
  T.build(
    solids,
    q
      ? [q.c[0], q.c[2], q.r * 1.3, floor]
      : [S.W / 2, S.D / 2, Math.max(S.W, S.H, perOn() ? S.W / 2 + 1000 : 0) * 1.1, floor, st && !q && R.lb ? low : 0]
  );
  render3(); // el piso baja si el forro de abajo se separa
}
const stBox = () => {
    const st = isArm() && stp >= 0 ? stepsOf(J.cur)[stp] : null;
    return st?.box ? boxView(R, st) : null;
  },
  ext3 = () => (isSet() ? setExt() : { ...R.ext, y1: R.ext.y1 + R.lg }),
  view3 = () => {
    if (isSet()) {
      if (m3?.on) return m3.v;
      const g = setV || setGoal();
      return [[g[0] + cam.t[0], g[1] + cam.t[1], g[2] + cam.t[2]], g[3], cam];
    }
    const E = grow(ext3()),
      q = stBox();
    if (!(isArm() && stp >= 0)) E.y1 += R.sink?.up || 0;
    if (q) return [q.c.map((v, i) => v + cam.t[i]), q.r, cam];
    return [
      [(E.x0 + E.x1) / 2 + cam.t[0], E.y1 / 2 + cam.t[1], E.d / 2 + cam.t[2]],
      (Math.hypot(E.x1 - E.x0, E.y1, E.d) / 2) * (des() && dz.cot ? 1.08 : 1),
      cam
    ];
  },
  render3 = () => {
    if (T && isSet() && (room() || isLU()) && visK() !== VK) {
      build3();
      return;
    }
    if (T) {
      if (perOn()) {
        if (!T.fig) T.figure(perMesh());
        T.at = perAt();
      } else T.at = null;
    }
    T?.render(...view3());
    tags3();
    dims3();
    $('center').disabled = cam.r === 1 && cam.t.every(v => !v);
  };
const ndc = (x, y) => {
  const r = gl.getBoundingClientRect();
  return [((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2];
};
// El centro de la vista nunca sale del mueble, para no perderlo de vista
const hold = () =>
  (isSet() ? (q => [q.x1 - q.x0, q.y1, q.z1 - q.z0])(rm3()) : [ext3().x1 - ext3().x0, ext3().y1, ext3().d]).forEach(
    (v, i) => (cam.t[i] = clamp(cam.t[i], [-v / 2, v / 2]))
  );
function pan3(dx, dy) {
  const r = gl.getBoundingClientRect(),
    s = T.shift((dx / r.width) * 2, (-dy / r.height) * 2, view3()[1], cam);
  cam.t = cam.t.map((v, i) => v - s[i]);
  hold();
}
// Acerca hacia el punto del mueble que está bajo los dedos o el ratón; al alejar, vuelve poco a poco al centro
function zoom3(x, y, k) {
  const r = clamp(cam.r * k, [0.08, 2.5]),
    f = r / cam.r;
  if (f === 1) return;
  if (f < 1) {
    const [c] = view3(),
      p = T.pick(...ndc(x, y), solids, ...view3()).p;
    cam.t = cam.t.map((v, i) => v + (p[i] - c[i]) * (1 - f));
  } else {
    const g = clamp((1.1 - r) / (1.1 - cam.r), [0, 1]);
    cam.t = cam.t.map(v => (cam.r >= 1.1 ? 0 : v * g));
  }
  cam.r = r;
  hold();
}
const center3 = () => {
  cam.r = 1;
  cam.t = [0, 0, 0];
  if (isSet() && isLU()) aimC();
  render3();
};
function size3() {
  const v = gl;
  if (!T || !v.clientWidth || !v.clientHeight) return;
  T.size(v.clientWidth, v.clientHeight);
  render3();
}
const pts = new Map(),
  gl = $('gl');
let tap = null;
gl.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  T = null;
  if (is3) go3();
});
gl.addEventListener('contextmenu', e => e.preventDefault());
gl.addEventListener('pointerdown', e => {
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  tap = pts.size === 1 ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
  gl.setPointerCapture(e.pointerId);
  if (m3) {
    const m = m3.on;
    m3 = null;
    if (m) {
      if (inRoom() && curU().id !== S.id) pickR(mk);
      else {
        build3();
        panel();
        commit();
      }
    }
  } // un segundo dedo suelta el mueble
  if (pdg && pts.size > 1) pdg = null;
  if (T) perDown(e);
  if (pdg) return;
  if (
    T &&
    mvOn &&
    canMv() &&
    pts.size === 1 &&
    !moving &&
    !e.shiftKey &&
    !e.button &&
    (isLU() || Math.abs(Math.cos(cam.a)) > 0.3)
  ) {
    let h = T.pick(...ndc(e.clientX, e.clientY), solids, ...view3());
    const pw = h.s?.u && J.mon.pl.find(p => pkey(p) === h.s.u)?.w;
    if (pw !== undefined && pw !== mw && isLU()) {
      goW(pw);
      setV = null;
      build3();
      h = T.pick(...ndc(e.clientX, e.clientY), solids, ...view3());
    }
    if (h.s?.ob && lug() && h.s.ob[0] === mw) {
      os = h.s.ob[1];
      const o = feats()[os];
      m3 = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        p: h.p,
        px: o.x,
        py: o.y,
        o: true,
        v: view3().map((v, i) => (i === 2 ? { ...v, t: [...v.t] } : v))
      };
    } else {
      const p = h.s?.u && J.mon.pl.find(p => pkey(p) === h.s.u);
      if (p && p.w === mw && Math.abs(Math.cos(cam.a)) > 0.3)
        m3 = {
          k: h.s.u,
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          p: h.p,
          px: p.x,
          py: p.y,
          v: view3().map((v, i) => (i === 2 ? { ...v, t: [...v.t] } : v))
        };
    }
  }
});
gl.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId);
  if (!p || !T) return;
  if (tap) {
    if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8) return;
    tap = null;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    return;
  }
  $('msg3').hidden = true;
  const two = () => {
    const [a, b] = [...pts.values()];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]))];
  };
  if (pdg && e.pointerId === pdg.id) {
    perMove(e);
    return;
  }
  if (m3 && e.pointerId === m3.id) {
    // el punto que se tocó sigue al dedo, en el plano del frente
    const q = T.onPlane(...ndc(e.clientX, e.clientY), m3.p[2], ...m3.v);
    if (!q) return;
    if (!m3.on && m3.k && m3.k !== mk) {
      mk = m3.k;
      os = -1;
    }
    const d = T.shift(28 / Math.max(1, gl.clientHeight), 0, m3.v[1], m3.v[2]);
    m3.on = true;
    const sx = Math.abs(e.clientX - m3.x),
      sy = Math.abs(e.clientY - m3.y);
    if (sy > 24 && sy > sx * 0.6) m3.up = true; // de lado no cambia de altura, aunque la perspectiva engañe
    const ny = m3.up ? m3.py + q[1] - m3.p[1] : m3.py;
    if (m3.o) moveO(m3.px + q[0] - m3.p[0], ny, m3.py, Math.max(8, Math.hypot(...d)));
    else moveU(m3.px + q[0] - m3.p[0], ny < 120 ? 0 : ny, m3.py, Math.max(8, Math.hypot(...d)));
    if (!m3.raf)
      m3.raf = requestAnimationFrame(() => {
        if (m3) {
          m3.raf = 0;
          build3();
          m3.o ? oLive() : monLive();
        }
      });
    return;
  }
  if (pts.size === 2) {
    const a = two();
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const b = two();
    pan3(b[0] - a[0], b[1] - a[1]);
    zoom3(b[0], b[1], a[2] / b[2]);
  } else if (pts.size > 2) pts.set(e.pointerId, [e.clientX, e.clientY]);
  else if (moving || e.shiftKey || e.buttons & 6) {
    pan3(e.clientX - p[0], e.clientY - p[1]);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  } else {
    cam.a -= (e.clientX - p[0]) * 0.01;
    cam.p = clamp(cam.p + (e.clientY - p[1]) * 0.01, [-0.1, 1.5]);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  }
  render3();
});
for (const n of ['pointerup', 'pointercancel'])
  gl.addEventListener(n, e => {
    pts.delete(e.pointerId);
    const t = tap;
    tap = null;
    if (perEnd(e)) return;
    if (m3 && m3.id === e.pointerId) {
      const m = m3.on;
      m3 = null;
      if (m) {
        if (inRoom() && curU().id !== S.id) pickR(mk);
        else {
          build3();
          panel();
          commit();
        }
        return;
      }
    }
    if (n === 'pointerup' && t && !e.button && e.timeStamp - t.t < 700) tap3(t.x, t.y);
  });
gl.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    if (!T) return;
    zoom3(e.clientX, e.clientY, Math.exp(clamp(e.deltaY, [-200, 200]) * 0.0015));
    render3();
  },
  { passive: false }
);
