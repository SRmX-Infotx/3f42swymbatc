// El lugar: paredes, esquinas, ventanas y tomas, cubierta, ajuste al ancho de la pared y asistente de cocina o clóset.

// ---------- Montaje: todos los muebles en su sitio, pared por pared ----------
// J.mon.pl: un registro por mueble físico. id+n = mueble y unidad; c = número fijo (M1, M2…); x = desde la izquierda, y = desde el piso
let RS = [],
  mw = 0,
  mk = '',
  md = null;
const wall = () => J.mon.walls[(mw = clamp(mw, [0, J.mon.walls.length - 1]))],
  pkey = p => p.id + '|' + p.n,
  code = p => 'M' + p.c,
  curU = () => J.mon?.pl.find(p => pkey(p) === mk);
const unit = p => {
    const i = J.items.findIndex(s => s.id === p.id),
      r = RS[i],
      E = r.ext;
    return { p, i, s: J.items[i], r, E, w: E.x1 - E.x0, h: E.y1 + r.lg, d: E.d };
  },
  onWall = (w = mw) => J.mon.pl.filter(p => p.w === w).map(unit);
const weight = u => Math.round(u.r.parts.reduce((a, p) => a + p.q * p.L * p.A * (p.mat === 'fondo' ? p.th || u.s.b : u.s.t), 0) * 6.8e-7);
function syncMon() {
  const m = (J.mon ??= { walls: [{ name: 'Pared 1', w: 0 }], pl: [] }),
    ids = new Set(),
    have = new Set();
  for (const s of J.items) {
    if (!s.id || ids.has(s.id)) s.id = uid();
    ids.add(s.id);
  }
  RS = J.items.map(s => (s === S ? R : calc(s, G.hw, G.hinges)));
  syncRoom();
  m.pl = m.pl.filter(p => {
    const s = J.items.find(s => s.id === p.id),
      k = pkey(p);
    if (!s || p.n > s.q || have.has(k)) return false;
    have.add(k);
    if (!m.walls[p.w]) p.w = 0;
    return true;
  });
  for (const s of J.items)
    for (let n = 1; n <= s.q; n++)
      if (!have.has(s.id + '|' + n))
        m.pl.push({
          id: s.id,
          n,
          c: Math.max(0, ...m.pl.map(p => p.c)) + 1,
          w: 0,
          x: Math.max(0, ...onWall(0).map(u => u.p.x + u.w)),
          y: 0,
          ok: false
        });
  if (m.room) {
    for (const p of m.pl)
      if (!have.has(pkey(p))) {
        const s = J.items.find(s => s.id === p.id),
          w = clamp(mw, [0, m.walls.length - 1]);
        p.y = hangs(s) ? hangY(unit(p).h) : 0;
        place(p, [w, ...m.walls.map((_, i) => i).filter(i => i !== w)]);
      }
  }
  // Mientras nadie haya colocado ni impreso nada, siguen en fila y numerados en el orden del proyecto
  if (!m.fix) {
    m.pl.sort((a, b) => J.items.findIndex(s => s.id === a.id) - J.items.findIndex(s => s.id === b.id) || a.n - b.n);
    let x = 0;
    m.pl.forEach((p, i) => {
      p.c = i + 1;
      p.x = x;
      x += unit(p).w;
    });
  }
  if (!curU()) mk = m.pl[0] ? pkey(m.pl[0]) : '';
  if (os >= feats().length) os = -1;
  const F = strips();
  m.fill = F.length ? F.map(f => ({ id: f.u.s.id, L: Math.round(f.h), A: f.wd, cd: code(f.u.p) })) : undefined;
  if (m.ct) m.ct.mm = topMm(tops());
}
const codes = i =>
    J.mon.pl
      .filter(p => p.id === J.items[i].id)
      .sort((a, b) => a.n - b.n)
      .map(code),
  named = i => J.items[i].name + (J.mon.pl.length > 1 ? ` (${codes(i).join(', ')})` : '');
const setExt = (w = mw) => {
  const U = onWall(w),
    W = wid(w);
  return {
    x0: 0,
    x1: Math.max(W, ...U.map(u => u.p.x + u.w)) || 1000,
    y1: Math.max(0, ...U.map(u => u.p.y + u.h)) || 1000,
    d: Math.max(0, ...U.map(u => u.d)) || 600
  };
};
const clash = (a, b) => a.p.x < b.p.x + b.w - 1 && b.p.x < a.p.x + a.w - 1 && a.p.y < b.p.y + b.h - 1 && b.p.y < a.p.y + a.h - 1;
function monWarns() {
  const U = onWall(),
    L = [],
    W = room() ? 0 : wall().w;
  if (!room())
    U.forEach((a, i) =>
      U.slice(i + 1).forEach(b => {
        if (clash(a, b)) L.push(`${code(a.p)} y ${code(b.p)} se enciman.`);
      })
    );
  if (W)
    for (const u of U) if (u.p.x + u.w > W + 0.5) L.push(`${code(u.p)} se sale ${Math.round(u.p.x + u.w - W)} mm de la pared.`);
  const top = U.some(
    u => u.p.y > 0 && !U.some(o => o !== u && Math.abs(o.p.y + o.h - u.p.y) < 2 && o.p.x < u.p.x + u.w && u.p.x < o.p.x + o.w)
  );
  return (
    warnL(roomWarns()) +
    (L.length ? `<ul class="warn">${L.map(x => `<li class="e">${x}</li>`).join('')}</ul>` : '') +
    (top
      ? '<ul class="warn"><li>Los muebles colgados van fijados a la pared con anclajes para su tipo de muro y para el peso del mueble cargado, no solo vacío.</li></ul>'
      : '')
  );
}
// Muebles del piso de izquierda a derecha y, debajo, sus anchos y los huecos entre ellos
const floorRow = (U, x1) => {
  const L = [];
  let x = 0;
  for (const u of U.filter(u => u.p.y < 1).sort((a, b) => a.p.x - b.p.x)) {
    if (u.p.x - x > 0.5) L.push([x, u.p.x, 1]);
    L.push([u.p.x, u.p.x + u.w, 0]);
    x = Math.max(x, u.p.x + u.w);
  }
  if (x1 - x > 0.5) L.push([x, x1, 1]);
  return L;
};
function drawMon() {
  const sv = $('front'),
    w = sv.clientWidth,
    h = sv.clientHeight,
    E = setExt(),
    W = wid(),
    U = onWall(),
    rh = room() ? room().h || 2300 : 0,
    k = Math.min((w - 72) / E.x1, (h - 96) / Math.max(E.y1, rh)),
    ox = (w - E.x1 * k) / 2 + 10,
    fl = h - 62,
    X = x => ox + x * k,
    Y = y => fl - y * k;
  K = k;
  for (const p of $('defs').children)
    p.setAttribute('patternTransform', `translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g === 'x' ? ' rotate(90)' : ''}`);
  const r = (x, y, ww, hh, f, o = '') =>
      `<rect x="${X(x).toFixed(1)}" y="${Y(y + hh).toFixed(1)}" width="${Math.max(0, ww * k).toFixed(1)}" height="${Math.max(0, hh * k).toFixed(1)}" fill="${f}" ${o}/>`,
    fill = (m, g) => (m.tex ? `url(#t-${m.id}-${g})` : m.color),
    st = 'stroke="#0000004d" stroke-width="1"';
  let o = `<rect x="0" y="${fl - 1}" width="${w}" height="80" fill="var(--floor)"/>`;
  if (W) o += r(0, 0, W, rh || E.y1, '#ffffff14', 'stroke="#ffffff80" stroke-dasharray="6 5"');
  for (const sd of ['l', 'r']) {
    const c = cor(mw, sd);
    if (!c) continue;
    if (c.c.t === 'esq') {
      const e = c.c.e;
      o += r(sd === 'l' ? 0 : W - e, 0, e, rh, '#ffd23f1f', 'stroke="#ffd23f" stroke-dasharray="3 4"');
    }
    for (const u of onWall(c.w))
      if ((c.sd === 'l' ? u.p.x : wid(c.w) - u.p.x - u.w) < 700) {
        const d = depU(u),
          x = sd === 'l' ? 0 : W - d;
        o += r(x, u.p.y, d, u.h, '#0f1c5266', 'stroke="#ffffff66"');
        if (d * k > 28) o += `<text x="${X(x + d / 2)}" y="${Y(u.p.y + u.h / 2) + 5}" opacity=".8">${code(u.p)}</text>`;
      }
  }
  for (const f of feats()) o += feat2(f, r);
  const TP = tops();
  U.sort((a, b) => (pkey(a.p) === mk) - (pkey(b.p) === mk));
  for (const u of U) {
    const dx = u.p.x - u.E.x0,
      dy = u.p.y + u.r.lg,
      mb = M(u.s.cb),
      mf = M(u.s.cf),
      ml = M(u.s.cl || u.s.cf);
    for (const b of u.r.legs) o += r(b.x + dx, b.y + dy, b.w, b.h, LEGC);
    o += r(dx, dy, u.s.W, u.s.H, fill(mb, 'y')) + r(dx, dy, u.s.W, u.s.H, '#000', 'opacity=".38"');
    for (const b of u.r.boxes.filter(b => b.mat === 'b' && b.slide === undefined).sort((a, b) => a.z + a.d - b.z - b.d))
      o += r(b.x + dx, b.y + dy, b.w, b.h, fill(mb, b.g), st);
    const xc = b => (o += r(b.x + dx, b.y + dy, b.w, b.h, fill(M(b.cm), b.g), st));
    xpF(u.r, false, xc);
    for (const b of u.r.boxes) if (b.mat === 'l') o += r(b.x + dx, b.y + dy, b.w, b.h, fill(b.bf ? mf : ml, b.g), st);
    for (const b of u.r.boxes)
      if (b.mat === 'f') {
        o += r(b.x + dx, b.y + dy, b.w, b.h, fill(mf, b.g), st);
        if (!b.nopull) {
          const t = handle(b, u.s.H);
          o += r(t.x + dx, t.y + dy, t.w, t.h, dark(mf.color) ? '#e9e9ec' : '#22252e');
        }
      }
    xpF(u.r, true, xc);
    o += sinkF(u.r, r, dx, dy, u.r.sink && u.s.skm !== 'e' ? topOf(u, TP) : 0);
  }
  for (const t of TP)
    if (t.w === mw) {
      const C = J.mon.ct;
      o += r(t.x, t.y, t.l, C.th, C.c, st + ' pointer-events="none"');
      if (C.bs) o += r(t.bx, t.y + C.th, t.be - t.bx, C.bs, C.c, st + ' opacity=".85" pointer-events="none"');
    }
  for (const f of strips()) if (f.w === mw) o += r(f.x, f.y, f.wd, f.h, fill(M(f.u.s.cf), 'y'), st);
  for (const u of U) {
    const on = pkey(u.p) === mk && !(lug() && os >= 0),
      bad = U.some(v => v !== u && clash(u, v)) || (W && u.p.x + u.w > W + 0.5) || !!clashO(u),
      cx = X(u.p.x + u.w / 2),
      cy = Y(u.p.y + u.h / 2),
      t = code(u.p),
      tw = t.length * 11 + 14;
    o +=
      `<g pointer-events="none"><rect x="${cx - tw / 2}" y="${cy - 15}" width="${tw}" height="30" rx="6" fill="${on ? '#ffd23f' : '#fff'}" stroke="#141a33"/><text style="fill:#141a33;font-size:18px;font-weight:700" x="${cx}" y="${cy + 6}">${t}</text></g>` +
      r(
        u.p.x,
        u.p.y,
        u.w,
        u.h,
        'transparent',
        `class="u" data-u="${pkey(u.p)}" ${bad ? 'stroke="#ff6b5e" stroke-width="4"' : on ? 'stroke="#ffd23f" stroke-width="4"' : ''}`
      );
  }
  // tomas y tubos detrás de un mueble se marcan encima; en Lugar todo se puede arrastrar
  feats().forEach((f, i) => {
    const sl = lug() && i === os;
    if (f.k === 'rec' || sl)
      o += r(
        f.x,
        f.y,
        f.w,
        f.h,
        '#ffffff30',
        `stroke="${sl ? '#ffd23f' : '#fff'}" stroke-width="${sl ? 4 : 1.5}"${sl ? '' : ' stroke-dasharray="4 3"'} pointer-events="none"`
      );
    if (lug()) {
      const e = Math.max(0, (36 / k - f.w) / 2),
        g = Math.max(0, (36 / k - f.h) / 2);
      o += r(f.x - e, f.y - g, f.w + 2 * e, f.h + 2 * g, 'transparent', `class="u" data-o="${i}"`);
    }
    if (sl) {
      const L = (x, y, t) => {
          const w = t.length * 8 + 12;
          o += `<g pointer-events="none"><rect x="${X(x) - w / 2}" y="${Y(y) - 11}" width="${w}" height="22" rx="4" fill="#ffd23f"/><text style="fill:#141a33;font-size:14px;font-weight:700" x="${X(x)}" y="${Y(y) + 5}">${t}</text></g>`;
        },
        m = f.y + f.h / 2,
        z = f.r ? W - f.x - f.w : f.x,
        x0 = f.r ? f.x + f.w : 0;
      if (z > 0) {
        o += r(x0, m, z, 2 / k, '#ffd23f', 'pointer-events="none"');
        L(x0 + z / 2, m, String(Math.round(z)));
      }
      if (f.y > 0) {
        o += r(f.x + f.w / 2, 0, 2 / k, f.y, '#ffd23f', 'pointer-events="none"');
        L(f.x + f.w / 2, f.y / 2, String(Math.round(f.y)));
      }
    }
  });
  const yb = fl + 13,
    ln = (a, b, c, d, s = '#fff') => `<path d="M${a} ${b}L${c} ${d}" stroke="${s}" stroke-width="1.5"/>`;
  for (const [a, b, g] of floorRow(U, E.x1)) {
    o += ln(X(a), yb, X(b), yb, g ? '#ffffff70' : '#fff') + ln(X(a), yb - 5, X(a), yb + 5) + ln(X(b), yb - 5, X(b), yb + 5);
    const t = String(Math.round(b - a));
    if ((b - a) * k > t.length * 7.5 + 4)
      o += `<text x="${X((a + b) / 2)}" y="${yb + 17}" ${g ? 'opacity=".75"' : ''}>${t}</text>`;
  }
  o += `<text x="${X(E.x1 / 2)}" y="${yb + 38}">${esc(wall().name)}: ${Math.round(E.x1)} mm de ancho, ${Math.round(E.y1)} de alto</text>`;
  sv.innerHTML = o;
}
$('front').addEventListener('pointerdown', e => {
  const f = e.target.dataset.o;
  if (f !== undefined && !md) {
    e.preventDefault();
    os = +f;
    const o = feats()[os];
    md = { id: e.pointerId, x: e.clientX, y: e.clientY, px: o.x, py: o.y, o: true };
    $('front').setPointerCapture(e.pointerId);
    drawMon();
  }
});
$('front').addEventListener('pointerdown', e => {
  const u = e.target.dataset.u;
  if (u === undefined || md) return;
  if (wk) {
    mk = u;
    drawMon();
    return;
  }
  if (tab !== 'd') {
    selU(u);
    drawMon();
    panel();
    return;
  }
  e.preventDefault();
  mk = u;
  os = -1;
  const p = curU();
  md = { id: e.pointerId, x: e.clientX, y: e.clientY, px: p.x, py: p.y };
  $('front').setPointerCapture(e.pointerId);
  drawMon();
});
$('front').addEventListener('pointermove', e => {
  if (!md || e.pointerId !== md.id) return;
  const mx = e.clientX - md.x,
    my = md.y - e.clientY;
  if (!md.on && Math.hypot(mx, my) < 5) return;
  md.on = true;
  if (md.o) {
    moveO(md.px + mx / K, md.py + my / K, md.py, 10 / K);
    drawMon();
    oLive();
    return;
  }
  moveU(md.px + mx / K, md.py + my / K, md.py, 14 / K);
  drawMon();
  monLive();
});
for (const n of ['pointerup', 'pointercancel'])
  $('front').addEventListener(n, e => {
    if (!md || e.pointerId !== md.id) return;
    const m = md.on;
    md = null;
    drawMon();
    panel();
    if (m) commit();
  });
function monLive() {
  SC = null;
  const p = curU();
  if (!p) return;
  for (const k of ['x', 'y']) {
    const e = $('i-U-' + k);
    if (e && e !== document.activeElement) e.value = Math.round(p[k]);
  }
  if ($('mwarn')) $('mwarn').innerHTML = monWarns();
  if ($('mlist')) $('mlist').innerHTML = monList();
}
const byPlace = L => L.sort((a, b) => (a.p.y >= 1) - (b.p.y >= 1) || a.p.x - b.p.x);
const monList = () =>
  J.mon.walls
    .map((w, i) => {
      const U = byPlace(onWall(i));
      return U.length
        ? `<h3>${esc(w.name)}</h3>${U.map(u => `<div class="f"><button class="mat" style="grid-template-columns:52px minmax(0,1fr)" data-a="mpick" data-v="${pkey(u.p)}"><b class="tag"${pkey(u.p) === mk ? ' style="background:var(--tape);color:#141a33"' : ''}>${code(u.p)}</b><span>${esc(u.s.name)}<br><span class="mut" style="font-weight:400">${Math.round(u.p.x)} mm desde la izquierda, ${u.p.y < 1 ? 'en el piso' : `a ${Math.round(u.p.y)} mm del piso`}. ${u.w} × ${u.h} mm, unos ${weight(u)} kg</span></span></button><label class="done"><input type="checkbox" data-ok="${pkey(u.p)}"${u.p.ok ? ' checked' : ''}><small>Colocado</small></label></div>`).join('')}`
        : '';
    })
    .join('');
// ---------- Lugar: forma, medidas y esquinas ----------
// J.mon.room = {f: I|L|U, h: alto del techo, fr: ancho en la boca de la U, hg: holgura contra la pared, dl y dh: fondo previsto de los del piso y los colgados, pas: paso mínimo, c: esquinas}
// Las paredes van de izquierda a derecha, mirando desde dentro. La esquina i une el final de la pared i con el principio de la i+1.
// c[i] = {t: ciego|cer|esq, o: a|b (pared que ocupa la esquina), f: relleno, e: lo que se reserva para un esquinero}
const RF = { I: ['Recta', 1], L: ['En L', 2], U: ['En U', 3] },
  CT = { ciego: 'Mueble ciego', cer: 'Cerrada', esq: 'Esquinero' },
  FL = [0, 500],
  HU = [1450, 1800];
const room = () => J.mon?.room,
  isLU = () => 'LU'.includes(room()?.f || '-'),
  rowOf = u => (u.p.y >= 1 ? 'h' : 'f');
const newRoom = f => ({
  f,
  h: 0,
  fr: 0,
  hg: 10,
  dl: 600,
  dh: 350,
  pas: 1000,
  c: [
    { t: 'ciego', o: 'a', f: 50, e: 900 },
    { t: 'ciego', o: 'b', f: 50, e: 900 }
  ]
});
// En L, s:'l' es la esquina a la izquierda: la pared 0 es la del lado y la 1 la del fondo. Sin s, la 0 es la del fondo y la 1 queda a la derecha
const sideL = () => room()?.f === 'L' && room().s === 'l',
  backW = () => (room()?.f === 'U' || sideL() ? 1 : 0),
  posW = i => {
    const f = room()?.f;
    return f === 'U'
      ? ['A la izquierda', 'Al fondo', 'A la derecha'][i]
      : f === 'L'
        ? (sideL() ? ['A la izquierda', 'Al fondo'] : ['Al fondo', 'A la derecha'])[i]
        : '';
  };
// Pasa la esquina de la L al otro lado: todo queda como en un espejo, a la misma distancia de la esquina
function flipL() {
  const m = J.mon,
    r = room(),
    U = m.pl.map(p => unit(p)),
    W = [wid(0), wid(1)];
  for (const u of U) u.nx = Math.max(0, Math.round(W[u.p.w] - u.p.x - u.w));
  m.walls.forEach((w, i) => {
    for (const o of w.o || []) {
      o.x = Math.max(0, Math.round(W[i] - o.x - o.w));
      if (o.r) delete o.r;
      else o.r = 1;
    }
  });
  for (const u of U) {
    u.p.x = u.nx;
    u.p.w = 1 - u.p.w;
  }
  for (const s of J.items) if (s.top === 'l' || s.top === 'r') s.top = s.top === 'l' ? 'r' : 'l';
  for (const s of J.items)
    if (s.bs) {
      s.bs = s.bs === 'l' ? 'r' : 'l';
      s.cols.reverse();
      fixB(s);
    }
  m.walls.reverse();
  m.walls.forEach((w, i) => {
    if (/^Pared [AB]$/.test(w.name)) w.name = 'Pared ' + 'AB'[i];
  });
  if (m.walls[0].name === m.walls[1].name) m.walls[1].name = 'Pared B';
  const c = r.c[0];
  c.o = c.o === 'a' ? 'b' : 'a';
  if (r.s) delete r.s;
  else r.s = 'l';
  mw = 1 - mw;
  os = -1;
  SC = null;
}
const wid = (w = mw) => {
  const r = room(),
    v = J.mon.walls[w].w;
  return r?.f === 'U' && w === 1 && r.fr ? Math.min(v || r.fr, r.fr) : v || (isLU() ? 1000 : 0);
};
const depU = u => Math.max(u.s.D, ...u.r.boxes.filter(b => b.mat === 'f' || b.bf || b.mat === 'c').map(b => b.z + b.d)),
  frontD = s => (isIn(s) ? s.D : s.D + s.t + 1);
// Esquina de un extremo de la pared: la otra pared, de qué extremo de ella se trata y si esta pared la ocupa
const cor = (w, sd) => {
  if (!isLU()) return null;
  const i = sd === 'l' ? w - 1 : w;
  return i < 0 || i > J.mon.walls.length - 2
    ? null
    : {
        c: room().c[i],
        i,
        w: sd === 'l' ? w - 1 : w + 1,
        sd: sd === 'l' ? 'r' : 'l',
        own: room().c[i].o === (sd === 'l' ? 'b' : 'a')
      };
};
const yOv = (u, a, b) => u.p.y < b - 1 && u.p.y + u.h > a + 1,
  atEnd = (w, sd, a, b) =>
    [...onWall(w), ...deep(w)].filter(u => yOv(u, a, b) && (sd === 'l' ? u.p.x : wid(w) - u.p.x - u.w) < 700);
const cdep = (w, sd, a, b) => {
  const U = atEnd(w, sd, a, b);
  return U.length ? Math.max(...U.map(depU)) : a >= 1000 ? room().dh : room().dl;
};
// Lo que no se puede usar en cada extremo, para un mueble entre las alturas a y b
function resv(w, sd, a, b) {
  const r = room(),
    k = cor(w, sd);
  if (!r) return 0;
  if (!k || (k.c.t === 'ciego' && k.own)) return r.hg;
  if (k.c.t === 'esq') return a >= 1000 ? Math.max(300, k.c.e - 250) : k.c.e;
  return cdep(k.w, k.sd, a, b) + k.c.f;
}
// Tramos libres entre L y R, quitando lo que ocupan los de occ
function freeSeg(L, R, occ) {
  const G = [];
  let x = L;
  for (const u of [...occ].sort((p, q) => p.p.x - q.p.x)) {
    if (Math.min(R, u.p.x) - x > 0.5) G.push([x, Math.min(R, u.p.x)]);
    x = Math.max(x, u.p.x + u.w);
  }
  if (R - x > 0.5) G.push([x, R]);
  return G;
}
const gaps = (w, a, b, skip) =>
  freeSeg(resv(w, 'l', a, b), wid(w) - resv(w, 'r', a, b), [
    ...onWall(w).filter(u => u.p !== skip && yOv(u, a, b)),
    ...blk(w, a, b)
  ]);
// Tramos de una fila sin contar sus propios muebles, y a cuál pertenece cada uno
const rowSeg = (w, row, a, b) => {
    const G = freeSeg(resv(w, 'l', a, b), wid(w) - resv(w, 'r', a, b), [
      ...blk(w, a, b),
      ...(row === 'h' ? onWall(w).filter(v => rowOf(v) === 'f' && yOv(v, a, b)) : [])
    ]);
    return G.length ? G : [[resv(w, 'l', a, b), resv(w, 'l', a, b)]];
  },
  segOf = (G, u) => {
    const c = u.p.x + u.w / 2,
      d = g => (c < g[0] ? g[0] - c : c > g[1] ? c - g[1] : 0);
    return G.reduce((p, g) => (d(g) < d(p) ? g : p));
  };
const big = L => L.reduce((a, g) => (g[1] - g[0] > a[1] - a[0] ? g : a), [0, 0]),
  hangs = s => s.z === 0 && !s.pat && s.H <= 1100 && s.D <= 400,
  hangY = h => (room()?.h ? clamp(1400, [1, Math.max(1, room().h - h)]) : 1400);
// Coloca el mueble p en el primer hueco donde cabe
function place(p, W) {
  const u = unit(p);
  for (const w of W) {
    const L = gaps(w, p.y, p.y + u.h, p).filter(g => g[1] - g[0] >= u.w - 1);
    if (!L.length) continue;
    p.w = w;
    p.x = u.s.bs === 'r' ? L[L.length - 1][1] - u.w : L[0][0];
    return true;
  }
  p.w = W[0];
  p.x = Math.max(
    0,
    ...onWall(p.w)
      .filter(v => v.p !== p && yOv(v, p.y, p.y + u.h))
      .map(v => v.p.x + v.w)
  );
  return false;
}
function syncRoom() {
  const r = room(),
    W = J.mon.walls;
  if (!r) return;
  if (!isLU()) return;
  const n = RF[r.f][1];
  J.mon.fix = true;
  while (W.length < n) W.push({ name: 'Pared ' + 'ABC'[W.length], w: 2400 });
  while (W.length > n) {
    W.pop();
    for (const p of J.mon.pl) if (p.w >= W.length) p.w = W.length - 1;
  }
}
function setForm(f) {
  if (room()?.f === f) return;
  if (sideL() && f === 'I') flipL();
  const m = J.mon,
    had = !!m.room,
    n = RF[f][1],
    was = m.room?.f;
  (m.room ??= newRoom(f)).f = f;
  delete m.room.s;
  if (was === 'U' && f === 'L') m.room.s = 'l';
  m.fix = true;
  if (f !== 'I' || m.walls.length === 1 || isLU())
    m.walls.forEach((w, i) => {
      if (/^Pared \d+$/.test(w.name) && i < 3) w.name = 'Pared ' + 'ABC'[i];
    });
  const gone = m.pl.filter(p => p.w >= n);
  while (m.walls.length > n) m.walls.pop();
  m.walls.forEach((w, i) => {
    if (!w.w) w.w = Math.max(3000, ...onWall(i).map(u => Math.ceil(u.p.x + u.w + 20)));
  });
  syncRoom();
  mw = clamp(mw, [0, n - 1]);
  for (const p of gone) {
    p.w = 0;
    place(
      p,
      m.walls.map((_, i) => i)
    );
  }
  if (!had)
    m.walls.forEach((_, i) => {
      packRow(i, 'f');
      packRow(i, 'h');
    });
}
// Junta los muebles de una fila desde la izquierda; los ciegos quedan en su esquina
function packRow(w, row) {
  const U = onWall(w)
    .filter(u => rowOf(u) === row)
    .sort((a, b) => (b.s.bs === 'l') - (a.s.bs === 'l') || a.p.x - b.p.x);
  if (!U.length) return;
  const a = Math.min(...U.map(u => u.p.y)),
    b = Math.max(...U.map(u => u.p.y + u.h)),
    G = rowSeg(w, row, a, b),
    R0 = U.filter(u => u.s.bs === 'r').pop(),
    L = [];
  const own = U.map(u => (u.s.bs === 'l' ? G[0] : segOf(G, u)));
  U.forEach((u, i) => {
    if (u === R0) {
      u.p.x = Math.max(0, Math.round(G[G.length - 1][1] - u.w));
      return;
    }
    const x = Math.max(own[i][0], ...L.filter(v => v.g === own[i] && yOv(v.u, u.p.y, u.p.y + u.h)).map(v => v.u.p.x + v.u.w));
    u.p.x = Math.round(x);
    L.push({ u, g: own[i] });
  });
}
// Al cambiar el ancho de un mueble, los que siguen en su fila se corren lo mismo
function shiftW(id, was) {
  for (const p of J.mon.pl.filter(p => p.id === id).sort((a, b) => b.x - a.x)) {
    const u = unit(p),
      d = u.w - was;
    if (!d) continue;
    if (u.s.bs === 'r') {
      p.x = Math.max(0, p.x - d);
      continue;
    }
    for (const v of onWall(p.w))
      if (v.p !== p && rowOf(v) === rowOf(u) && v.s.bs !== 'r' && v.p.x >= p.x + was - 1) v.p.x = Math.max(0, v.p.x + d);
  }
}
// Cuánto puede medir el mueble abierto para llenar lo que sobra en su pared
function fitOf() {
  if (!room()) return null;
  let best = null;
  const done = new Set();
  for (const p of J.mon.pl.filter(p => p.id === S.id)) {
    const u = unit(p),
      w = p.w,
      row = rowOf(u);
    if (!wid(w)) continue;
    const G = rowSeg(w, row, p.y, p.y + u.h),
      g = segOf(G, u),
      k = w + row + G.indexOf(g);
    if (done.has(k)) continue;
    done.add(k);
    const U = onWall(w).filter(v => rowOf(v) === row && yOv(v, p.y, p.y + u.h) && segOf(G, v) === g),
      n = U.filter(v => v.p.id === S.id).length,
      fr = g[1] - g[0] - U.reduce((t, v) => t + v.w, 0),
      W = S.W + Math.floor(fr / n);
    if (!best || W < best.W) best = { W, fr: Math.round(fr), w, n, row };
  }
  return best;
}
const fitH = () => {
  const f = fitOf();
  if (!f) return '';
  const nm = esc(J.mon.walls[f.w].name),
    ok = f.W >= LIM['S.W'][0] && f.W <= LIM['S.W'][1] && f.W !== S.W && (f.fr < 0 || f.fr >= 10),
    ea = f.n > 1 ? `cada uno de los ${f.n}` : 'este';
  return `<div class="free${f.fr < 0 ? ' bad' : ''}"><p>${f.fr >= 10 ? `En ${nm} sobran <b>${f.fr} mm</b>.` : f.fr < 0 ? `En ${nm} faltan <b>${-f.fr} mm</b>: los muebles no caben.` : `En ${nm} queda justo.`}${ok ? ` Para llenarla, ${ea} mediría ${f.W} mm.` : ''}</p>${ok ? btn('fitW', `Usar ${f.W} mm de ancho`) : ''}</div>`;
};
// Medidas normales de cada tipo: mínimo, máximo e ideal
const TW = {
  'Bajo de cocina': [300, 1000, 700],
  'Mueble para tarja': [620, 1200, 900],
  Alacena: [300, 1000, 700],
  Ropero: [900, 2400, 1500],
  Cómoda: [600, 1400, 1000],
  'Cómoda sin agarraderas': [600, 1400, 800],
  Estante: [400, 1000, 800],
  'Mueble de TV': [1000, 2600, 1700],
  Velador: [350, 700, 450]
};
let rrow = 'f',
  rty = { f: 'Bajo de cocina', h: 'Alacena' };
const optsW = (g, ty) => {
  const [a, b, i] = TW[ty],
    L = [];
  for (let n = 1; n <= 12; n++) {
    const w = Math.floor(g / n);
    if (w >= a && w <= b) L.push([n, w]);
  }
  return L.sort((p, q) => Math.abs(p[1] - i) - Math.abs(q[1] - i))
    .slice(0, 3)
    .sort((p, q) => p[0] - q[0]);
};
function freeH() {
  const [a, b] = rrow === 'h' ? HU : FL,
    W = wid();
  if (!W) return '<p>Escribe el ancho de la pared para saber cuánto cabe.</p>';
  const L = gaps(mw, a, b).filter(g => g[1] - g[0] >= 20),
    g = big(L),
    s = Math.floor(g[1] - g[0]),
    ty = rty[rrow],
    O = optsW(s, ty),
    nm = esc(wall().name),
    re = [
      ['l', 'izquierda'],
      ['r', 'derecha']
    ]
      .map(([d, t]) => {
        const k = cor(mw, d),
          v = Math.round(resv(mw, d, a, b));
        return k && !(k.c.t === 'ciego' && k.own) ? `${v} mm en la ${t} para la esquina` : '';
      })
      .filter(Boolean);
  return `<div class="free"><p>${s > 0 ? `Libre en ${nm}: <b>${s} mm</b>${L.length > 1 ? ` en el hueco más grande, de ${L.length}` : ''}.` : `${nm} está llena en esta fila.`}</p>${re.length ? `<p class="mut">Ya están descontados ${joinY(re)}.</p>` : ''}</div>
  ${
    s > 0
      ? `${
          rrow === 'f'
            ? `<label class="f">${lbl('Mueble')}<select id="rty">${Object.keys(TW)
                .filter(k => k !== 'Alacena')
                .map(k => `<option${k === ty ? ' selected' : ''}>${k}</option>`)
                .join('')}</select></label>`
            : ''
        }${O.length ? `<p>Para llenarla con ${ty === 'Alacena' ? 'alacenas' : 'este mueble'}:</p><div class="row">${O.map(([n, w]) => btn('addF', `${n > 1 ? `${n} de ` : 'Uno de '}${w} mm`, `${ty}|${n}|${w}`)).join('')}</div>` : `<p class="mut">No queda sitio para ${ty === 'Alacena' ? 'una alacena' : 'ese mueble'} de medida normal: necesita al menos ${TW[ty][0]} mm.</p>`}`
      : ''
  }`;
}
// Problemas de esquina, techo y paso
const nmU = u => (u.ob ? FT[u.ob.t].g : code(u.p));
function roomWarns() {
  const r = room(),
    L = [],
    add = (e, t) => {
      if (!L.some(x => x[1] === t)) L.push([e, t]);
    };
  if (!r) return L;
  const n = J.mon.walls.length;
  for (let w = 0; w < n; w++) {
    const U = onWall(w);
    U.forEach((a, i) =>
      U.slice(i + 1).forEach(b => {
        if (clash(a, b)) add(1, `${code(a.p)} y ${code(b.p)} se enciman.`);
      })
    );
  }
  for (let w = 0; w < n; w++)
    for (const u of onWall(w)) {
      const v = clashO(u);
      if (v) add(1, `${code(u.p)} tapa ${FT[v.ob.t].g} de ${J.mon.walls[w].name}.`);
      for (const c of cutsOf(u))
        if (c.hit) add(1, `${code(u.p)}: una repisa, división o costado cae sobre ${FT[c.o.t].g}. Mueve una de las dos cosas.`);
      for (const d of ['l', 'r'])
        if (cor(w, d)?.c.t === 'esq') {
          const e = resv(w, d, u.p.y, u.p.y + u.h);
          if (d === 'l' ? u.p.x < e - 1 : u.p.x + u.w > wid(w) - e + 1)
            add(1, `${code(u.p)} ocupa el espacio reservado para el esquinero.`);
        }
      const over = u.p.x + u.w - wid(w);
      if (wid(w) && over > 0.5) add(1, `${code(u.p)} se sale ${Math.round(over)} mm de ${J.mon.walls[w].name}.`);
      if (r.h && u.p.y + u.h > r.h) add(1, `${code(u.p)} llega a ${Math.round(u.p.y + u.h)} mm y el techo está a ${r.h}.`);
    }
  if (!isLU()) return L;
  const hit = new Set();
  for (let i = 0; i < n - 1; i++)
    for (const a of [...onWall(i), ...deep(i)])
      for (const b of [...onWall(i + 1), ...deep(i + 1)]) {
        if (a.ob && b.ob) continue;
        if (!yOv(a, b.p.y, b.p.y + b.h)) continue;
        const W = wid(i),
          da = depU(a),
          db = depU(b),
          A1 = a.p.x + a.w,
          A = nmU(a),
          B = nmU(b);
        if (A1 > W - db + 1 && b.p.x < da - 1) {
          add(1, `${A} y ${B} chocan en la esquina. Mueve uno o cambia su medida.`);
          hit.add(a.p).add(b.p);
          continue;
        }
        if (hit.has(a.p) || hit.has(b.p)) continue;
        const see = (u, v, f, g) =>
            u.r.boxes
              .filter(
                q =>
                  q.mat === 'f' &&
                  g < (q.door ? q.w : u.s.D - 40) &&
                  q.y + u.p.y + u.r.lg < v.p.y + v.h - 1 &&
                  q.y + q.h + u.p.y + u.r.lg > v.p.y + 1
              )
              .reduce((m, q) => Math.max(m, f(q)), -1e9),
          say = (d, x, y) => {
            if (d > 2)
              add(
                1,
                `${x} no puede abrir del todo: ${y} tapa parte de su frente. ${/^M\d/.test(y) ? 'Usa un mueble ciego en la esquina' : 'Sepáralos un poco más'}.`
              );
            else if (d > -30) add(0, `${x} puede rozar las agarraderas de ${y}. Deja al menos 30 mm de relleno.`);
          };
        if (b.p.x < da + 600) say(see(a, b, q => a.p.x - a.E.x0 + q.x + q.w, b.p.x - da) - (W - db), A, B);
        if (A1 > W - db - 600) say(da + see(b, a, q => -(b.p.x - b.E.x0 + q.x), W - db - A1), B, A);
      }
  if (r.f === 'U') {
    const m = w => Math.max(0, ...[...onWall(w), ...deep(w)].filter(u => yOv(u, ...FL)).map(depU)),
      a = m(0),
      c = m(2),
      p = Math.round(wid(1) - a - c);
    if (a && c && p < r.pas)
      add(
        1,
        `Entre los muebles de ${J.mon.walls[0].name} y ${J.mon.walls[2].name} quedan ${p} mm de paso; quieres al menos ${r.pas}.`
      );
  }
  return L;
}
const warnL = L =>
  L.length
    ? `<ul class="warn">${L.slice(0, 5)
        .map(([e, t]) => `<li${e ? ' class="e"' : ''}>${esc(t)}</li>`)
        .join('')}${L.length > 5 ? `<li>Y ${L.length - 5} aviso${L.length > 6 ? 's' : ''} más.</li>` : ''}</ul>`
    : '';
// Tiras que cierran la esquina entre el mueble y el frente de la otra pared
function strips() {
  const L = [];
  if (!isLU()) return L;
  const r = room();
  J.mon.walls.slice(1).forEach((_, i) => {
    const c = r.c[i];
    if (c.t === 'esq' || !c.f) return;
    for (const [w, sd, ow, os] of [
      [i, 'r', i + 1, 'l'],
      [i + 1, 'l', i, 'r']
    ]) {
      if (c.t === 'ciego' && (sd === 'r' ? 'a' : 'b') === c.o) continue;
      for (const u of onWall(w)) {
        const N = atEnd(ow, os, u.p.y, u.p.y + u.h).filter(v => !v.ob);
        if (!N.length) continue;
        const d = Math.max(...N.map(depU)),
          g = Math.round(sd === 'r' ? wid(w) - d - u.p.x - u.w : u.p.x - d);
        if (g < 5 || g > 200) continue;
        const y = u.p.y + u.r.lg + (u.s.pat ? 0 : u.s.z),
          ex = c.t === 'cer' && sd === 'r' ? u.s.t : 0;
        L.push({ w, u, x: sd === 'r' ? u.p.x + u.w : d, wd: g + ex, y, h: u.p.y + u.h - y, z: depU(u) - u.s.t, d: u.s.t });
      }
    }
  });
  return L;
}
// ---------- Cubierta ----------
// J.mon.ct = {n: material, c: color, th: grueso, ov: vuelo al frente, sd: vuelo en los lados libres, bs: alto del zoclo, br: pasar sobre huecos, pr: precio por metro, mm: largo total ya calculado}
// Va sobre los muebles apoyados en el piso, de hasta TOPH de alto. Los seguidos del mismo alto comparten una pieza.
const TOPH = 1100,
  CTM = [
    ['Granito gris', '#85888c'],
    ['Granito negro', '#2b2c30'],
    ['Cuarzo blanco', '#ece9e2'],
    ['Mármol beige', '#d6c8ae'],
    ['Madera', '#a8733f']
  ];
const newCt = () => ({ n: CTM[0][0], c: CTM[0][1], th: 20, ov: 20, sd: 10, bs: 100, br: false, pr: 0, mm: 0 }),
  isTop = u => u.p.y < 1 && u.h <= TOPH && u.h >= 300;
function cleanCt(o) {
  if (!o || typeof o !== 'object') return undefined;
  const r = newCt();
  r.n = str(o.n, 40) || r.n;
  if (/^#[0-9a-f]{6}$/i.test(o.c)) r.c = o.c;
  for (const k of ['th', 'ov', 'sd', 'bs', 'pr']) r[k] = numIn(o[k], LIM['CT.' + k], r[k]);
  r.br = !!o.br;
  r.mm = Math.round(numIn(o.mm, [0, 2e5], 0));
  return r;
}
// Piezas: {w: pared, x, l: largo, d: fondo, y: alto donde se apoya, U: muebles, ho: huecos de tarja, bx: desde dónde va el zoclo, j: se une a la pieza de la otra pared}
function tops(C = J.mon?.ct) {
  const T = [];
  T.no = [];
  if (!C) return T;
  const LU = isLU();
  J.mon.walls.forEach((_, w) => {
    const U = onWall(w)
        .filter(isTop)
        .sort((a, b) => a.p.x - b.p.x),
      W = wid(w),
      block = [...onWall(w).filter(u => !isTop(u)), ...deep(w)];
    let t = null;
    for (const u of U) {
      const g = t ? u.p.x - t.e : 0,
        hit = t && g > 1 && block.some(v => v.p.y < t.y && v.p.x < u.p.x - 1 && v.p.x + v.w > t.e + 1);
      if (t && Math.abs(u.h - t.y) > 2 && g <= 100) T.no.push([t.U[t.U.length - 1], u]);
      if (!t || Math.abs(u.h - t.y) > 2 || hit || g > (C.br ? 700 : 100)) {
        t = { w, x: u.p.x, e: u.p.x + u.w, y: u.h, U: [u] };
        T.push(t);
      } else {
        if (g > 100) t.gap = true;
        t.U.push(u);
        t.e = Math.max(t.e, u.p.x + u.w);
      }
    }
    const L = T.filter(t => t.w === w);
    L.forEach((t, i) => {
      t.d = Math.round(Math.max(...t.U.map(depU)) + C.ov);
      const near = (a, b) =>
        [...block, ...U.filter(u => !t.U.includes(u))].some(v => v.p.y < t.y + C.th && v.p.x < b && v.p.x + v.w > a);
      // Hasta la pared si está cerca; si el lado queda libre, sobresale un poco
      if (t.x <= 60) t.x = 0;
      else if (!near(t.x - C.sd - 20, t.x)) t.x -= C.sd;
      if (W && W - t.e <= 60 && W - t.e >= -1) t.e = W;
      else if (!near(t.e, t.e + C.sd + 20)) t.e += C.sd;
    });
  });
  if (LU)
    for (let i = 0; i < J.mon.walls.length - 1; i++) {
      const A = T.filter(t => t.w === i).pop(),
        B = T.find(t => t.w === i + 1),
        W = wid(i);
      if (!A || !B || Math.abs(A.y - B.y) > 2) continue;
      const c = room().c[i];
      const ra = W - A.U[A.U.length - 1].p.x - A.U[A.U.length - 1].w,
        rb = B.U[0].p.x;
      if (ra > B.d + 250 || rb > A.d + 250) continue; // no llegan a la esquina
      if (c.t !== 'ciego') A.cor = true;
      if (c.o === 'b') {
        B.x = 0;
        A.e = W - B.d;
        A.j = B;
        A.be = W;
      } else {
        A.e = W;
        B.x = A.d;
        B.j = A;
        B.bx = 0;
      }
    }
  for (const t of T) {
    t.x = Math.round(t.x);
    t.l = Math.round(t.e - t.x);
    t.bx ??= t.x;
    t.be ??= t.e;
    t.ho = t.U.filter(u => u.r.sink).map(u => {
      const k = u.r.sink,
        x = u.p.x - u.E.x0 + k.x;
      return { x: x - k.cw / 2, z: k.cz, w: k.cw, d: k.cd, u };
    });
  }
  return T;
}
const topOf = (u, T = tops()) => (T.some(t => t.U.some(v => v.p === u.p)) ? J.mon.ct.th : 0),
  topMm = T => T.reduce((a, t) => a + t.l, 0),
  topC = i => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] || String(i + 1),
  ctM = mm => `${fmt(mm / 1000, 2)} m`;
const holesOf = (b, H) => H.reduce((L, h) => L.flatMap(q => holed({ ...q, ho: h })), [b]);
// La tarja sube con la cubierta. Bajo cubierta, la tina se queda y solo sube la llave
const sinkUp = (b, u, th) => (th && b.sk && (u.s.skm !== 'e' || b.sk === 2) ? th : 0);
function topS(t, pv) {
  const C = J.mon.ct,
    z = { color: C.c, g: 'x', piv: pv, top: 1 },
    L = holesOf({ x: t.x, y: t.y, z: 0, w: t.l, h: C.th, d: t.d, ...z }, t.ho);
  if (C.bs) L.push({ x: t.bx, y: t.y + C.th, z: 0, w: t.be - t.bx, h: C.bs, d: Math.min(C.th, 25), ...z });
  return L;
}
function topW(T) {
  const C = J.mon.ct,
    L = [],
    add = (e, t) => L.push([e, t]);
  for (const [a, b] of T.no)
    add(
      0,
      `${code(a.p)} mide ${Math.round(a.h)} mm de alto y ${code(b.p)}, ${Math.round(b.h)}: la cubierta se corta entre los dos.`
    );
  for (const t of T) {
    const y1 = t.y + C.th,
      nm = J.mon.walls[t.w].name;
    for (const u of onWall(t.w))
      if (u.p.y >= 1 && u.p.x < t.e && u.p.x + u.w > t.x && u.p.y < y1 + (C.bs || 0))
        add(1, `${code(u.p)} choca con la cubierta${u.p.y < y1 ? '' : ' o su zoclo'}. Súbelo.`);
    for (const f of featU(t.w)) {
      if (f.p.x >= t.e || f.p.x + f.w <= t.x || f.ob.t === 'est' || f.ob.t === 'ref') continue;
      const g = FT[f.ob.t].g;
      if (f.p.y < y1 && f.p.y + f.h > y1 && f.ob.k !== 'rec') add(1, `La cubierta tapa parte de ${g} de ${nm}.`);
      else if (C.bs && f.p.y >= y1 && f.p.y < y1 + C.bs) add(0, `El zoclo tapa parte de ${g} de ${nm}.`);
    }
    if (t.gap) add(0, 'La cubierta pasa sobre un hueco sin mueble: pon refuerzo o un apoyo ahí.');
    if (t.cor) add(0, 'En la esquina cerrada no hay mueble debajo: pon un listón en la pared para apoyar la cubierta.');
  }
  return L;
}
const topInfo = () => {
  const T = tops(),
    C = J.mon.ct;
  return !T.length
    ? `<p>No hay muebles donde ponerla. Va sobre los apoyados en el piso de entre 300 y ${TOPH} mm de alto.</p>`
    : `${warnL(topW(T))}${T.no.length ? `<div class="row">${btn('ctE', 'Igualar los altos')}</div>` : ''}<h3>Piezas para pedir</h3>${T.map((t, i) => `<div class="f"><span>${topC(i)}, ${esc(J.mon.walls[t.w].name)}<small>Sobre ${joinY(t.U.map(u => code(u.p)))}${t.ho.length ? `. Con ${t.ho.length > 1 ? t.ho.length + ' huecos' : 'hueco'} de tarja` : ''}</small></span><b>${t.l} × ${t.d}</b></div>`).join('')}<p class="mut">En total ${ctM(topMm(T))}, a ${Math.round(T[0].y + C.th)} mm del piso${T.some(t => Math.abs(t.y - T[0].y) > 2) ? ' en la primera pieza' : ''}. Las medidas salen también en la guía de montaje.</p>`;
};
function pTop() {
  const C = J.mon.ct;
  return sec(
    'cub',
    'Cubierta',
    `${seg(
      'ctO',
      [
        ['0', 'Sin cubierta'],
        ['1', 'Con cubierta']
      ],
      C ? '1' : '0'
    )}${
      C
        ? `
  <div class="chips">${CTM.map(([n, c], i) => btn('ctM', `<i class="ctc" style="background:${c}"></i>${n}`, i, `aria-pressed="${C.n === n && C.c === c}"`)).join('')}</div>
  ${txt('CT.n', 'Material')}<label class="f">${lbl('Color')}<input type="color" id="i-CT-c" data-p="CT.c" data-t value="${C.c}"></label>
  ${num('CT.th', 'Grueso (mm)')}${num('CT.ov', 'Vuelo al frente (mm)', 'Lo que sobresale de las puertas')}${num('CT.sd', 'Vuelo a los lados (mm)', 'Solo donde el lado queda libre')}${num('CT.bs', 'Alto del zoclo (mm)', 'La tira contra la pared. 0 = sin zoclo')}
  ${chk('CT.br', 'Pasar sobre huecos', 'De hasta 700 mm, por ejemplo para una lavavajillas. En la estufa siempre se corta')}${num('CT.pr', 'Precio por metro', 'Lo que te cuesta. Vacío = no se incluye en el presupuesto')}<div id="ctinfo">${topInfo()}</div>`
        : '<p class="mut">Una cubierta corrida sobre los muebles del piso que tienen el mismo alto.</p>'
    }`
  );
}
// ---------- Lo que ya hay en la pared: ventanas, tomas, estufa… ----------
// J.mon.walls[i].o = [{t, x, y, w, h, d: cuánto sale de la pared, r: se mide desde la derecha, k: ev (dejar libre) | rec (recortar el fondo del mueble)}]
// m: aire a cada lado al dejarlo libre; c: margen del recorte; e: se puede elegir entre dejar libre y recortar; b: siempre en el piso
const FT = {
  ven: { n: 'Ventana', g: 'la ventana', w: 1200, h: 1000, y: 1100, m: 10, s: 'Mide con el marco' },
  pue: { n: 'Puerta', g: 'la puerta', w: 900, h: 2100, m: 10, b: 1, s: 'Mide con el marco' },
  tom: { n: 'Toma', g: 'la toma', w: 80, h: 120, y: 1100, m: 30, c: 15, k: 'rec', e: 1 },
  apa: { n: 'Apagador', g: 'el apagador', w: 80, h: 120, y: 1200, m: 30, c: 15, e: 1 },
  caj: { n: 'Centro de carga', g: 'el centro de carga', w: 350, h: 450, y: 1350, m: 20, c: 20, e: 1 },
  agu: { n: 'Agua y desagüe', g: 'el agua y desagüe', w: 300, h: 300, y: 300, m: 20, c: 20, k: 'rec', e: 1 },
  est: { n: 'Estufa', g: 'la estufa', w: 760, h: 900, d: 650, m: 3, b: 1, s: 'La medida del aparato' },
  ref: { n: 'Refrigerador', g: 'el refrigerador', w: 900, h: 1800, d: 700, m: 20, b: 1, s: 'La medida del aparato' },
  col: { n: 'Columna o tubo', g: 'la columna', w: 300, h: 2400, d: 200, m: 5, b: 1 }
};
const FI2 = {
  ven: 'M5 5h18v18H5zM14 5v18M5 14h18',
  pue: 'M8 24V4h12v20M4 24h20M16.5 14v1',
  tom: 'M6 6h16v16H6zM11.5 12v4M16.5 12v4',
  apa: 'M8 4h12v20H8zM12 9h4v10h-4z',
  caj: 'M6 4h16v20H6zM15 8l-4 7h6l-4 6',
  agu: 'M14 4c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z',
  est: 'M5 7h18v17H5zM5 12h18M9 9.5h0M14 9.5h0M19 9.5h0M9 16h10v4H9z',
  ref: 'M7 3h14v22H7zM7 11h14M10 6.5v2M10 14v4',
  col: 'M10 3h8v22h-8zM10 10l8-5M10 17l8-5M10 24l8-5'
};
const ftI = t =>
  `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FI2[t]}"/></svg>`;
let os = -1; // lo elegido en la pared mw, o -1
const lug = () => tab === 'd' && ds === 'l',
  feats = (w = mw) => (room() && J.mon.walls[w]?.o) || [],
  featU = w =>
    feats(w).map((o, i) => ({
      ob: o,
      i,
      p: { x: o.x, y: o.y, w },
      w: o.w,
      h: o.h,
      d: o.d || 0,
      s: { D: o.d || 0, t: 0 },
      r: { boxes: [], lg: 0, legs: [] },
      E: { x0: 0 }
    }));
// Lo que no se puede tapar entre las alturas a y b, con su aire a los lados
const blk = (w, a, b) =>
  featU(w)
    .filter(u => u.ob.k !== 'rec' && yOv(u, a, b))
    .map(u => {
      const m = FT[u.ob.t].m;
      return { ...u, p: { ...u.p, x: u.p.x - m }, w: u.w + 2 * m };
    });
const deep = w => featU(w).filter(u => u.d > 100),
  clashO = u => blk(u.p.w, u.p.y, u.p.y + u.h).find(v => u.p.x < v.p.x + v.w - 1 && u.p.x + u.w > v.p.x + 1),
  anyClash = () => J.mon.walls.some((_, w) => onWall(w).some(clashO));
const cleanO = L => {
  const A = (Array.isArray(L) ? L : [])
    .slice(0, 30)
    .filter(o => o && Object.hasOwn(FT, o.t))
    .map(o => {
      const f = FT[o.t],
        n = k => Math.round(numIn(o[k], LIM['O.' + k], f[k] || 0)),
        r = { t: o.t, x: n('x'), y: f.b ? 0 : n('y'), w: n('w'), h: n('h') };
      if (f.d) r.d = n('d');
      if (o.r) r.r = 1;
      if (f.e ? o.k === 'rec' : f.k) r.k = 'rec';
      return r;
    });
  return A.length ? A : undefined;
};
// Lo elegido, con la distancia a cualquiera de los dos lados
const oRef = () => {
  const o = feats()[os];
  return (
    o && {
      get x() {
        return o.x;
      },
      set x(v) {
        o.x = v;
      },
      get xr() {
        return Math.round(wid() - o.x - o.w);
      },
      set xr(v) {
        o.x = Math.max(0, wid() - v - o.w);
      },
      get y() {
        return o.y;
      },
      set y(v) {
        o.y = v;
      },
      get w() {
        return o.w;
      },
      set w(v) {
        if (o.r) o.x = Math.max(0, o.x + o.w - v);
        o.w = v;
      },
      get h() {
        return o.h;
      },
      set h(v) {
        o.h = v;
      },
      get d() {
        return o.d;
      },
      set d(v) {
        o.d = v;
      }
    }
  );
};
// Lo nuevo cae centrado en el tramo más ancho que no tiene nada a su altura
function newO(t, w, L = feats(w)) {
  const f = FT[t],
    W = wid(w),
    fy = f.y || 0,
    S0 = L.filter(o => o.y < fy + f.h && o.y + o.h > fy).sort((a, b) => a.x - b.x);
  let x = 0,
    g = [0, W],
    bw = 0;
  for (const o of [...S0, { x: W, w: 0 }]) {
    if (o.x - x > bw) {
      bw = o.x - x;
      g = [x, o.x];
    }
    x = Math.max(x, o.x + o.w);
  }
  const ww = Math.min(f.w, Math.max(80, W)),
    o = {
      t,
      x: Math.round(clamp((g[0] + g[1] - ww) / 2, [0, Math.max(0, W - ww)]) / 10) * 10,
      y: f.y || 0,
      w: ww,
      h: (t === 'col' && room()?.h) || f.h
    };
  if (f.d) o.d = f.d;
  if (f.k) o.k = f.k;
  return o;
}
function moveO(x, y, y0, E) {
  const o = feats()[os],
    W = wid(),
    O = feats().filter(v => v !== o),
    near = (v, L) => {
      let b = null;
      for (const c of L) if (Math.abs(c - v) <= E && (b === null || Math.abs(c - v) < Math.abs(b - v))) b = c;
      return b ?? Math.round(v / 10) * 10;
    };
  o.x = clamp(near(x, [0, W - o.w, (W - o.w) / 2, ...O.flatMap(v => [v.x, v.x + v.w, v.x - o.w])]), [0, Math.max(0, W - o.w)]);
  if (!FT[o.t].b) o.y = clamp(near(y, [y0, ...O.map(v => v.y)]), LIM['O.y']);
  o.x = Math.round(o.x);
  SC = null;
}
function oLive() {
  for (const k of ['x', 'xr', 'y']) {
    const e = $('i-O-' + k);
    if (e && e !== document.activeElement) e.value = Math.round(oRef()[k]);
  }
  same('rplan', planSVG);
  same('rfree', freeH);
  same('rwarn', () => warnL(roomWarns()));
  same('rfix', tapaH);
}
// Recortes en el fondo de un mueble, en mm desde la esquina de abajo a la izquierda del fondo, visto de frente
function cutsOf(u) {
  const F = u.r.boxes.find(b => b.sp === 'F' && b.mat === 'k'),
    dx = u.p.x - u.E.x0,
    dy = u.p.y + u.r.lg;
  return featU(u.p.w)
    .filter(v => v.ob.k === 'rec')
    .flatMap(v => {
      const c = FT[v.ob.t].c,
        x0 = v.p.x - c - dx,
        x1 = v.p.x + v.w + c - dx,
        y0 = v.p.y - c - dy,
        y1 = v.p.y + v.h + c - dy;
      if (x1 <= u.E.x0 + 1 || x0 >= u.E.x0 + u.w - 1 || y1 <= 1 || y0 >= u.s.H - 1) return [];
      const hit =
        u.r.boxes.filter(
          b =>
            b.mat === 'b' &&
            b.slide === undefined &&
            !b.inner &&
            b.z < 80 &&
            b.x < x1 - 1 &&
            b.x + b.w > x0 + 1 &&
            b.y < y1 - 1 &&
            b.y + b.h > y0 + 1
        ).length > 0;
      let r = null;
      if (F) {
        const X0 = Math.max(0, x0 - F.x),
          X1 = Math.min(F.w, x1 - F.x),
          Y0 = Math.max(0, y0 - F.y),
          Y1 = Math.min(F.h, y1 - F.y);
        if (X1 - X0 > 5 && Y1 - Y0 > 5)
          r = { x: Math.round(X0), y: Math.round(Y0), w: Math.round(X1 - X0), h: Math.round(Y1 - Y0) };
      }
      return r || hit ? [{ o: v.ob, r, hit }] : [];
    });
}
const cutT = c => `${c.r.w} × ${c.r.h} mm, a ${c.r.x} mm de la izquierda y ${c.r.y} mm de abajo, para ${FT[c.o.t].g}`;
const allCuts = () =>
  J.mon.walls.flatMap((_, w) =>
    onWall(w).flatMap(u =>
      cutsOf(u)
        .filter(c => c.r)
        .map(c => ({ u, c }))
    )
  );
const recHTML = () => {
  const L = room() ? allCuts() : [];
  return L.length
    ? `<h2>Recortes en los fondos</h2><p class="mut">Se miden desde la esquina de abajo a la izquierda del fondo, visto de frente. Comprueba la posición en la obra antes de cortar.</p><table><thead><tr><th>Mueble</th><th>Para</th><th class="n">Recorte</th><th class="n">Izq. / abajo</th></tr></thead><tbody>${L.map(({ u, c }) => `<tr><td>${code(u.p)}</td><td>${FT[c.o.t].n}</td><td class="n"><b>${c.r.w} × ${c.r.h}</b></td><td class="n">${c.r.x} / ${c.r.y}</td></tr>`).join('')}</tbody></table>`
    : '';
};
const backTxt = (i, A) => {
  if (!room()) return A;
  const L = allCuts().filter(x => x.u.s === J.items[i]);
  if (!L.length) return A;
  const many = J.items[i].q > 1;
  let k = A.findIndex(s => s.back);
  if (k < 0) k = A.findIndex(s => /fondo/i.test(s.t));
  if (k < 0) k = 0;
  return A.map((s, j) =>
    j === k
      ? {
          ...s,
          tx: [
            ...L.map(({ u, c }) => `${many ? `Solo en ${code(u.p)}: r` : 'R'}ecorta el fondo antes de ponerlo: ${cutT(c)}.`),
            ...s.tx
          ]
        }
      : s
  );
};
// Rehace las filas que tapan algo: conserva el estilo de los muebles y los reparte en los tramos libres
function refit() {
  let n = 0;
  const keepId = S.id;
  J.mon.walls.forEach((_, w) => {
    for (const row of ['f', 'h']) {
      const U = onWall(w)
        .filter(u => rowOf(u) === row)
        .sort((a, b) => a.p.x - b.p.x);
      if (!U.some(clashO)) continue;
      const bl = U.filter(u => u.s.bs && !clashO(u)),
        A = U.filter(u => !bl.includes(u));
      if (!A.length) continue;
      n++;
      const a = Math.min(...A.map(u => u.p.y)),
        b = Math.max(...A.map(u => u.p.y + u.h)),
        lo = Math.min(...A.map(u => u.p.x)),
        hi = Math.max(...A.map(u => u.p.x + u.w)),
        src = A.map(u => ({ s: structuredClone(u.s), c: u.p.x + u.w / 2, y: u.p.y, w: u.w, bs: u.s.bs }));
      for (const u of A) {
        const s = u.s;
        J.mon.pl.splice(J.mon.pl.indexOf(u.p), 1);
        s.q--;
        J.mon.pl
          .filter(p => p.id === s.id)
          .sort((p, q) => p.n - q.n)
          .forEach((p, i) => (p.n = i + 1));
      }
      // si se quitó un ciego, su esquina queda libre hasta pasar el mueble de la otra pared
      let L = resv(w, 'l', a, b),
        X = wid(w) - resv(w, 'r', a, b);
      for (const d of ['l', 'r'])
        if (src.some(v => v.bs === d)) {
          const c = cor(w, d),
            e = c ? cdep(c.w, c.sd, a, b) + c.c.f : 0;
          d === 'l' ? (L = Math.max(L, e)) : (X = Math.min(X, wid(w) - e));
        }
      const reg = src.filter(v => !v.bs),
        pool = reg.length ? reg : src.map(v => ({ ...v, s: { ...v.s, bs: '' }, w: 700 })),
        avg = pool.reduce((t, v) => t + v.w, 0) / pool.length,
        got = new Map();
      for (let [x, e] of freeSeg(L, X, [...blk(w, a, b), ...onWall(w).filter(u => yOv(u, a, b))])) {
        x = Math.max(x, lo);
        e = Math.min(e, hi);
        const f = e - x;
        if (f < 250) continue;
        let m = Math.max(1, Math.round(f / avg));
        while (f / m > Math.max(900, avg * 1.25)) m++;
        while (m > 1 && f / m < 300) m--;
        const q = Math.floor(f / m);
        for (let i = 0; i < m; i++) {
          const c = x + (i + 0.5) * q,
            v = pool.reduce((p, z) => (Math.abs(z.c - c) < Math.abs(p.c - c) ? z : p)),
            k = v.s.id + '|' + q;
          if (!got.has(k)) got.set(k, { v, q, ws: [] });
          got.get(k).ws.push([w, x + i * q, v.y]);
        }
      }
      for (const { v, q, ws } of got.values()) {
        if (J.items.length >= 40) break;
        const s = structuredClone(v.s),
          dw = v.w - v.s.W;
        s.W = Math.max(200, q - dw);
        s.name = s.name.replace(/ \d+$/, '');
        if (Math.abs(s.W - v.s.W) > 1) {
          if (s.W < v.s.W * 0.7 && s.cols.length > 1 && s.W / s.cols.length < 350) s.cols = s.cols.slice(0, 1);
          for (const c of s.cols) {
            c.w = 0;
            for (const z of c.zones) if (z.k === 'door' && z.dir === 'side') z.d = s.W / s.cols.length < 500 ? 1 : 2;
          }
        }
        const same = J.items.find(
          t =>
            t.q > 0 &&
            t.W === s.W &&
            t.name.replace(/ \d+$/, '') === s.name &&
            JSON.stringify({ ...t, id: 0, q: 0, name: 0 }) === JSON.stringify({ ...s, id: 0, q: 0, name: 0 })
        );
        if (same) {
          for (const [pw, px, py] of ws)
            J.mon.pl.push({
              id: same.id,
              n: ++same.q,
              c: Math.max(0, ...J.mon.pl.map(p => p.c)) + 1,
              w: pw,
              x: Math.round(px),
              y: py,
              ok: false
            });
        } else pushI(s, ws);
      }
      RS = J.items.map(s => calc(s, G.hw, G.hinges));
    }
  });
  const L = J.items.filter(s => s.q > 0);
  if (L.length) J.items = L;
  else J.items[0].q = 1;
  J.cur = Math.max(
    0,
    J.items.findIndex(s => s.id === keepId)
  );
  return n;
}
const tapaH = () => {
  if (!anyClash()) return '';
  const T = [
    ...new Set(
      J.mon.walls.flatMap((_, w) =>
        onWall(w)
          .map(clashO)
          .filter(Boolean)
          .map(v => FT[v.ob.t].g)
      )
    )
  ];
  return `<div class="free bad"><p>Hay muebles que tapan ${joinY(T)}.</p>${btn('refit', 'Acomodar los muebles alrededor', '', 'class="big"')}</div>`;
};
function pFeat() {
  const L = feats(),
    o = L[os],
    f = o && FT[o.t],
    cnt = {},
    nm = L.map(v => {
      const n = L.filter(z => z.t === v.t).length;
      cnt[v.t] = (cnt[v.t] || 0) + 1;
      return FT[v.t].n + (n > 1 ? ` ${cnt[v.t]}` : '');
    });
  return `<h2>Qué hay en ${esc(wall().name)}</h2><p class="mut">Toca para añadir y arrástralo en el dibujo hasta su lugar.</p><div class="ftg">${Object.entries(
    FT
  )
    .map(([k, v]) => btn('feA', ftI(k) + v.n, k, off(L.length > 29)))
    .join('')}</div>
  <div id="rfix">${tapaH()}</div>${L.length ? `<div class="chips">${nm.map((n, i) => btn('feS', n, i, `aria-pressed="${i === os}"`)).join('')}</div>` : ''}
  ${
    o
      ? `<div class="fed"><h3>${nm[os]}</h3>${seg(
          'feR',
          [
            [0, 'Desde la izquierda'],
            [1, 'Desde la derecha']
          ],
          o.r ? 1 : 0
        )}${num(o.r ? 'O.xr' : 'O.x', `Distancia a la ${o.r ? 'derecha' : 'izquierda'} (mm)`, 'Hasta el borde más cercano')}${f.b ? '' : num('O.y', 'Del piso al borde de abajo (mm)')}${num('O.w', 'Ancho (mm)', f.s || '')}${num('O.h', 'Alto (mm)')}${f.d ? num('O.d', 'Cuánto sale de la pared (mm)') : ''}
  ${
    f.e
      ? `<div class="f w"><span>Si coincide con un mueble</span>${seg(
          'feK',
          [
            ['ev', 'Dejarlo libre'],
            ['rec', 'Recortar el fondo']
          ],
          o.k || 'ev'
        )}</div>${o.t === 'caj' ? '<p class="mut">El centro de carga debe quedar siempre accesible. Confirma con tu electricista el espacio libre que pide la norma de tu zona.</p>' : ''}`
      : ''
  }
  <div class="row">${btn('feC', 'Otra igual', '', off(L.length > 29))}${btn('feD', 'Quitar')}</div></div>`
      : ''
  }`;
}
// Cómo se ven en el 3D: cajas simples por cada tipo
function featS(w, pv, wc) {
  return featU(w).flatMap(({ ob: o, i }) => {
    const B = (x, y, z, ww, h, d, color) => ({ x: o.x + x, y: o.y + y, z, w: ww, h, d, color, g: 'y', piv: pv, ob: [w, i] }),
      { w: a, h: b, d } = o,
      s = k => Math.min(a, b) * k;
    switch (o.t) {
      case 'ven':
        return [
          B(0, 0, 0, a, b, 18, '#ffffff'),
          B(50, 50, 18, Math.max(10, a / 2 - 75), Math.max(10, b - 100), 4, '#a9d3f5'),
          B(a / 2 + 25, 50, 18, Math.max(10, a / 2 - 75), Math.max(10, b - 100), 4, '#a9d3f5')
        ];
      case 'pue':
        return [
          B(0, 0, 0, a, b, 16, '#ffffff'),
          B(60, 0, 16, Math.max(10, a - 120), Math.max(10, b - 60), 6, '#b98a5a'),
          B(a - 130, b * 0.47, 22, 30, 30, 40, '#8b8f99')
        ];
      case 'caj':
        return [B(0, 0, 0, a, b, 30, '#aeb4bf'), B(a * 0.12, b * 0.1, 30, a * 0.76, b * 0.8, 5, '#c9ced7')];
      case 'tom':
        return [
          B(0, 0, 0, a, b, 10, '#ffffff'),
          B(a * 0.28, b * 0.35, 10, a * 0.12, b * 0.3, 2, '#3a3f4d'),
          B(a * 0.6, b * 0.35, 10, a * 0.12, b * 0.3, 2, '#3a3f4d')
        ];
      case 'apa':
        return [B(0, 0, 0, a, b, 10, '#ffffff'), B(a * 0.3, b * 0.25, 10, a * 0.4, b * 0.5, 6, '#d5d9e2')];
      case 'agu':
        return [
          B(0, 0, 0, a, b, 3, '#cfe3f7'),
          B(a * 0.15, b * 0.6, 3, s(0.16), s(0.16), 40, '#3b76c9'),
          B(a * 0.69, b * 0.6, 3, s(0.16), s(0.16), 40, '#c94b3b'),
          B(a * 0.4, b * 0.15, 3, s(0.2), s(0.2), 50, '#8b8f99')
        ];
      case 'est':
        return [
          B(0, 0, 0, a, b, d, '#d3d6dc'),
          B(20, b, 40, a - 40, 8, d - 80, '#22252e'),
          B(a * 0.12, b * 0.2, d, a * 0.76, b * 0.45, 6, '#22252e')
        ];
      case 'ref':
        return [
          B(0, 0, 0, a, b, d - 40, '#c3c8d0'),
          B(0, 0, d - 40, a, b * 0.62, 40, '#dde1e7'),
          B(0, b * 0.63, d - 40, a, b * 0.37, 40, '#dde1e7'),
          B(40, b * 0.4, d, 20, b * 0.18, 25, '#7d828d'),
          B(40, b * 0.67, d, 20, b * 0.14, 25, '#7d828d')
        ];
      default:
        return [B(0, 0, 0, a, b, d, mix(wc, '#141a33', 0.12))];
    }
  });
}
// Dibujo de frente de cada cosa; r dibuja un rectángulo en mm
function feat2(o, r) {
  const { w: a, h: b, x, y } = o,
    p = 'stroke="#141a3399" stroke-width="1"';
  switch (o.t) {
    case 'ven':
      return (
        r(x, y, a, b, '#ffffff', p) +
        r(x + 40, y + 40, Math.max(5, a / 2 - 60), Math.max(5, b - 80), '#a9d3f5') +
        r(x + a / 2 + 20, y + 40, Math.max(5, a / 2 - 60), Math.max(5, b - 80), '#a9d3f5')
      );
    case 'pue':
      return (
        r(x, y, a, b, '#ffffff', p) +
        r(x + 50, y, Math.max(5, a - 100), Math.max(5, b - 50), '#b98a5a') +
        r(x + a - 120, y + b * 0.47, 40, 40, '#ffffffcc')
      );
    case 'est':
      return r(x, y, a, b, '#d3d6dc', p) + r(x + a * 0.12, y + b * 0.2, a * 0.76, b * 0.45, '#22252e');
    case 'ref':
      return r(x, y, a, b * 0.62, '#dde1e7', p) + r(x, y + b * 0.63, a, b * 0.37, '#dde1e7', p);
    case 'col':
      return r(x, y, a, b, '#9aa3bd', p);
    case 'caj':
      return r(x, y, a, b, '#aeb4bf', p) + r(x + a * 0.12, y + b * 0.1, a * 0.76, b * 0.8, '#c9ced7');
    case 'agu':
      return (
        r(x, y, a, b, '#cfe3f7', p) +
        r(x + a * 0.15, y + b * 0.6, a * 0.16, a * 0.16, '#3b76c9') +
        r(x + a * 0.69, y + b * 0.6, a * 0.16, a * 0.16, '#c94b3b') +
        r(x + a * 0.4, y + b * 0.15, a * 0.2, a * 0.2, '#8b8f99')
      );
    case 'apa':
      return r(x, y, a, b, '#ffffff', p) + r(x + a * 0.3, y + b * 0.25, a * 0.4, b * 0.5, '#c3c8d0');
    default:
      return (
        r(x, y, a, b, '#ffffff', p) +
        r(x + a * 0.25, y + b * 0.35, a * 0.15, b * 0.3, '#22252e') +
        r(x + a * 0.6, y + b * 0.35, a * 0.15, b * 0.3, '#22252e')
      );
  }
}
// ---------- Las paredes en el espacio ----------
// Todo se dibuja en el marco de la pared elegida (mw): las demás giran 90° alrededor de su esquina
const relW = (w, b = mw) => {
  const k = w - b;
  if (!k || !isLU()) return null;
  if (k === 1) {
    const h = wid(b) / 2;
    return { x: h, z: h, a: -Math.PI / 2 };
  }
  if (k === -1) {
    const h = wid(w) / 2;
    return { x: h, z: h, a: Math.PI / 2 };
  }
  return { x: wid(0) / 2, z: wid(1) / 2, a: Math.PI };
};
// Las paredes que dan la espalda a la cámara se ocultan, para ver dentro
let VK = '';
const showW = w => w === mw || Math.cos(cam.a + ((w - mw) * Math.PI) / 2) > -0.15,
  slab = w => Math.cos(cam.a + (isLU() ? ((w - mw) * Math.PI) / 2 : 0)) > -0.05,
  visK = () => J.mon.walls.map((_, w) => +showW(w) + '' + +slab(w)).join();
function rm3() {
  const E = setExt(),
    h = Math.max(E.y1, room()?.h || (room() ? 2300 : 0));
  if (!isLU()) return { x0: 0, x1: E.x1, z0: 0, z1: E.d, y1: h };
  const P = J.mon.walls.flatMap((_, w) =>
    [
      [0, 0, 0],
      [wid(w), 0, 600]
    ].map(p => spin(p, relW(w)))
  );
  return {
    x0: Math.min(...P.map(p => p[0])),
    x1: Math.max(...P.map(p => p[0])),
    z0: Math.min(...P.map(p => p[2])),
    z1: Math.max(...P.map(p => p[2])),
    y1: h
  };
}
const aim = () =>
    !isLU() ? [0.6, 0.28] : J.mon.walls.length === 3 && mw === 1 ? [0, 0.62] : mw === 0 ? [-0.55, 0.45] : [0.55, 0.45],
  aimC = () => {
    [cam.a, cam.p] = aim();
    cam.r = 1;
    cam.t = [0, 0, 0];
  };
// Elige un mueble; si está en otra pared, el marco cambia sin que la vista salte
function selU(k) {
  mk = k;
  os = -1;
  return goW(curU().w);
}
function goW(w) {
  const d = w - mw;
  if (!d) return false;
  if (isLU()) {
    const q = (-d * Math.PI) / 2,
      c = Math.cos(q),
      s = Math.sin(q),
      [x, y, z] = cam.t;
    cam.a = Math.atan2(Math.sin(cam.a - q), Math.cos(cam.a - q));
    cam.t = [x * c - z * s, y, x * s + z * c];
  }
  mw = w;
  if (isLU() && Math.abs(Math.cos(cam.a)) <= 0.3) aimC();
  return true; // si se ve de canto, gira para poder moverlo
}
// Planta: rectángulos vistos desde arriba, con la pared del fondo arriba
function planO() {
  const b = backW(),
    n = isLU() ? J.mon.walls.length : 1,
    W = [...Array(n).keys()].map(w => (isLU() ? w : mw)),
    q = (w, x0, z0, x1, z1) => {
      const P = [
        [x0, 0, z0],
        [x1, 0, z1]
      ].map(p => spin(p, isLU() ? relW(w, b) : null));
      return {
        x: Math.min(P[0][0], P[1][0]),
        z: Math.min(P[0][2], P[1][2]),
        w: Math.abs(P[1][0] - P[0][0]),
        d: Math.abs(P[1][2] - P[0][2])
      };
    };
  const walls = W.map(w => ({ ...q(w, 0, -90, wid(w) || setExt(w).x1, 0), k: w, len: Math.round(wid(w) || setExt(w).x1) })),
    units = W.flatMap(w => {
      const U = onWall(w).sort((a, b) => a.p.y - b.p.y);
      return U.map(u => ({
        u,
        hung: rowOf(u) === 'h',
        // Sitio del nombre: si hay colgados sobre muebles de piso, el colgado lo lleva junto a la pared y el de piso junto a su frente. t = margen en mm
        at: t => {
          const d = depU(u),
            both = U.some(v => rowOf(v) !== rowOf(u) && v.p.x < u.p.x + u.w - 1 && v.p.x + v.w > u.p.x + 1);
          return spin(
            [u.p.x + u.w / 2, 0, !both ? d / 2 : rowOf(u) === 'h' ? Math.min(t, d / 2) : Math.max(d - t, d / 2)],
            isLU() ? relW(w, b) : null
          );
        },
        up: isLU() && (w - b) % 2 !== 0,
        ...q(w, u.p.x, 0, u.p.x + u.w, depU(u)),
        sk:
          u.r.sink &&
          (k => {
            const x = u.p.x - u.E.x0 + k.x - k.bw / 2;
            return q(w, x, k.z, x + k.bw, k.z + k.bd);
          })(u.r.sink)
      }));
    }),
    fe = W.flatMap(w =>
      featU(w).map(u => ({
        o: u.ob,
        ...(u.d > 100
          ? q(w, u.p.x, 0, u.p.x + u.w, u.d)
          : q(w, u.p.x, -90, u.p.x + u.w, ['ven', 'pue'].includes(u.ob.t) ? 0 : 40))
      }))
    ),
    fill = strips().map(s => q(s.w, s.x, s.z, s.x + s.wd, s.z + s.d));
  const res = isLU()
      ? room()
          .c.slice(0, n - 1)
          .flatMap((c, i) => (c.t === 'esq' ? [q(i, wid(i) - c.e, 0, wid(i), c.e)] : []))
      : [],
    A = [...walls, ...units, ...fe.filter(f => f.o.d > 100)];
  return {
    walls,
    units,
    fill,
    res,
    fe,
    tops: tops()
      .map((t, i) => ({ t, i }))
      .filter(o => W.includes(o.t.w))
      .map(({ t, i }) => ({ t, i, ...q(t.w, t.x, 0, t.e, t.d) })),
    x0: Math.min(...A.map(a => a.x)),
    x1: Math.max(...A.map(a => a.x + a.w)),
    z0: Math.min(...A.map(a => a.z)),
    z1: Math.max(1100, ...A.map(a => a.z + a.d))
  };
}
// Busca sitio para un nombre sin tapar otro: lo corre a lo largo de su pared
function spot(L, x, y, w, h, up) {
  for (const i of [0, 1, -1, 2, -2, 3, -3]) {
    const p = up ? [x, y + i * h] : [x + i * w, y];
    if (!L.some(s => Math.abs(s[0] - p[0]) < w && Math.abs(s[1] - p[1]) < h)) {
      L.push(p);
      return p;
    }
  }
  L.push([x, y]);
  return [x, y];
}
let plv = 'a'; // qué se ve en la planta: a = todo, f = en el piso, h = colgados
function planSVG(pick = true) {
  const P = planO(),
    X = P.x1 - P.x0,
    Z = P.z1 - P.z0,
    k = Math.min(330 / X, 230 / Z),
    f = v => v.toFixed(1),
    px = x => (x - P.x0) * k + 26,
    pz = z => (z - P.z0) * k + 26,
    rc = (r, a) => `<rect x="${f(px(r.x))}" y="${f(pz(r.z))}" width="${f(r.w * k)}" height="${f(r.d * k)}" ${a}/>`;
  let o = '';
  for (const r of P.res) o += rc(r, 'class="re"');
  const v = pick && P.units.some(u => u.hung) && P.units.some(u => !u.hung) ? plv : 'a',
    off = u => v !== 'a' && (v === 'h') !== u.hung,
    on = u => pick && pkey(u.u.p) === mk && !(des() && is3 && lug()),
    pk = u => (pick && !off(u) ? ` data-a="mpick2" data-v="${pkey(u.u.p)}"` : ''),
    ord = [...P.units.filter(u => !u.hung), ...P.units.filter(u => u.hung)];
  for (const u of ord) o += rc(u, `class="${u.hung ? 'hu' : 'fu'}${off(u) ? ' dim' : ''}"${pk(u)}`);
  for (const u of ord) if (u.sk && !off(u)) o += rc(u.sk, 'rx="3" fill="#b9c0ca" stroke="#141a33" pointer-events="none"');
  for (const u of ord) if (on(u) && !off(u)) o += rc(u, 'class="sl"');
  for (const r of P.fill) o += rc(r, 'class="fi"');
  if (v !== 'h') for (const t of P.tops) o += rc(t, 'fill="none" stroke="#141a33" stroke-width="2" pointer-events="none"');
  const f0 = f;
  for (const f of P.fe) if (f.o.d > 100) o += rc(f, 'class="fe dp"');
  const seen = [];
  for (const f of P.fe)
    if (f.o.d > 100) {
      const x = px(f.x + f.w / 2),
        y = pz(f.z + f.d / 2);
      seen.push([x, y]);
      o += `<text x="${f0(x)}" y="${f0(y + 4)}">${{ est: 'Est.', ref: 'Refri', col: '' }[f.o.t]}</text>`;
    }
  for (const u of ord) {
    if (off(u)) continue;
    const t = code(u.u.p),
      w = t.length * 8 + 8,
      a = u.at(v === 'a' ? (u.up ? w / 2 + 4 : 12) / k : 1e9),
      [x, y] = spot(seen, px(a[0]), pz(a[2]), w + 2, 18, u.up);
    o += `<g class="pt ${u.hung ? 'h' : 'f'}${on(u) ? ' on' : ''}"${pk(u)}><rect x="${f(x - w / 2)}" y="${f(y - 8.5)}" width="${f(w)}" height="17" rx="4"/><text x="${f(x)}" y="${f(y + 4)}">${t}</text></g>`;
  }
  for (const w of P.walls) {
    const v = w.d > w.w,
      cx = px(w.x + w.w / 2),
      cy = pz(w.z + w.d / 2),
      n = J.mon.walls[w.k];
    o += rc(w, `class="wa${pick && w.k === mw ? ' on' : ''}"${pick ? ` data-a="mwall" data-v="${w.k}"` : ''}`);
    const t = `${n?.name || ''}: ${w.len}`;
    o += v
      ? `<text class="wt" transform="translate(${f(cx + (w.x <= P.x0 + 1 ? -9 : 17))} ${f(cy)}) rotate(-90)">${esc(t)}</text>`
      : `<text class="wt" x="${f(cx)}" y="${f(cy - 9)}">${esc(t)}</text>`;
  }
  for (const q of P.fe) if (!(q.o.d > 100)) o += rc(q, `class="fe ${q.o.t}"`);
  return `<svg class="plan" viewBox="0 0 ${f(X * k + 52)} ${f(Z * k + 34)}" role="img" aria-label="Planta del lugar">${o}</svg>`;
}
const shI = (f, sd) =>
  `<svg width="44" height="36" viewBox="0 0 44 36" fill="none" stroke="currentColor" stroke-width="7" aria-hidden="true"><path d="${{ I: 'M3 8h38', L: sd === 'l' ? 'M41 8H7v26' : 'M3 8h34v26', U: 'M7 34V8h30v26' }[f]}"/></svg>`;
const SDL = [
  ['l', 'Esquina a la izquierda'],
  ['r', 'Esquina a la derecha']
];
// ---------- Ajustar los muebles al ancho de la pared ----------
let aj = null; // {row, m: s = sumar lo mismo, e = mismo ancho, no: números (M1…) que no cambian, au: repetir si cambia la pared}
const rowU = (w, row) => {
  const o = u => (u.s.bs === 'l' ? 0 : u.s.bs === 'r' ? 2 : 1);
  return onWall(w)
    .filter(u => rowOf(u) === row)
    .sort((a, b) => o(a) - o(b) || a.p.x - b.p.x);
};
const ajHas = (w, row) => J.mon.aj?.find(a => a.w === w && a.row === row);
function ajNew(row, m = aj?.m || 's') {
  const U = onWall();
  row ??= U.some(u => rowOf(u) === 'f') ? 'f' : 'h';
  const k = ajHas(mw, row);
  aj = { key: J.key, w: mw, row, m: k?.m || m, no: new Set(k ? k.no : U.filter(u => u.s.bs).map(u => u.p.c)), au: !!k };
}
// Mueble s con otro ancho; las columnas de ancho fijo cambian en proporción
const wider = (s, W) => {
  const r = structuredClone(s);
  for (const c of r.cols) if (c.w) c.w = Math.max(60, Math.round((c.w * W) / s.W));
  r.W = W;
  return r;
};
// Ancho nuevo de cada mueble. Ventanas y aparatos parten la fila en tramos: cada tramo se llena por separado
function ajPlan({ w, row, m, no }) {
  const U = rowU(w, row);
  if (!U.length || !wid(w)) return null;
  if (
    U.some((u, i) => U.slice(i + 1).some(v => !yOv(u, v.p.y, v.p.y + v.h) && u.p.x < v.p.x + v.w - 1 && v.p.x < u.p.x + u.w - 1))
  )
    return { stack: true };
  const G = rowSeg(w, row, Math.min(...U.map(u => u.p.y)), Math.max(...U.map(u => u.p.y + u.h))),
    T = [];
  for (const g of G) {
    const V = U.filter(u => segOf(G, u) === g);
    if (!V.length) continue;
    const x0 = Math.ceil(g[0]),
      x1 = Math.floor(g[1]),
      sum = V.reduce((t, u) => t + u.w, 0),
      C = V.filter(u => !no.has(u.p.c)),
      av = x1 - x0 - V.filter(u => no.has(u.p.c)).reduce((t, u) => t + u.w, 0);
    const wd = (u, k) => {
        const e = u.w - u.s.W;
        return clamp((m === 'e' ? 0 : u.w) + k, [LIM['S.W'][0] + e, LIM['S.W'][1] + e]);
      },
      tot = k => C.reduce((t, u) => t + wd(u, k), 0);
    let a = -20000,
      b = 20000;
    while (a < b) {
      const k = Math.ceil((a + b) / 2);
      tot(k) <= av ? (a = k) : (b = k - 1);
    }
    T.push({
      x0,
      x1,
      fr: x1 - x0 - sum,
      rest: C.length ? av - tot(a) : x1 - x0 - sum,
      L: V.map(u => ({ u, W: no.has(u.p.c) ? u.s.W : wd(u, a) - (u.w - u.s.W) }))
    });
  }
  return { T, parts: G.filter(g => g[1] - g[0] > 50).length };
}
function ajDo(o) {
  const P = ajPlan(o);
  if (!P || P.stack) return '';
  const N = new Map(P.T.flatMap(t => t.L.map(l => [l.u.p, l.W]))),
    sel = curU(),
    cu = J.items[J.cur],
    D = [];
  for (const s of J.items) {
    const M = new Map();
    for (const p of J.mon.pl.filter(p => p.id === s.id).sort((a, b) => a.n - b.n)) {
      const W = N.get(p) ?? s.W;
      M.has(W) || M.set(W, []);
      M.get(W).push(p);
    }
    if (M.size > 1 || (M.size && !M.has(s.W))) D.push([s, M]);
  }
  if (J.items.length + D.reduce((t, [, M]) => t + M.size - 1, 0) > 40)
    return 'El proyecto llegó a 40 muebles distintos. Elige que todos cambien igual.';
  for (const [s, M] of D) {
    const keep = M.has(s.W) ? s.W : [...M].sort((a, b) => b[1].length - a[1].length)[0][0],
      n0 = s.name.replace(/ \d+$/, '');
    for (const [W, L] of M) {
      if (W === keep) continue;
      const c = wider(s, W);
      c.id = uid();
      c.q = L.length;
      for (let i = 2; J.items.some(x => x.name === c.name); i++) c.name = `${n0} ${i}`;
      L.forEach((p, i) => {
        p.id = c.id;
        p.n = i + 1;
      });
      J.items.push(c);
    }
    const L = M.get(keep);
    L.forEach((p, i) => (p.n = i + 1));
    s.q = L.length;
    if (keep !== s.W) {
      const c = wider(s, keep);
      s.W = c.W;
      s.cols = c.cols;
    }
  }
  J.mon.fix = true;
  if (sel) mk = pkey(sel);
  J.cur = Math.max(0, J.items.indexOf(cu));
  refresh();
  for (const t of P.T) {
    let x = t.x0;
    for (const {
      u: { p }
    } of t.L) {
      const u = unit(p);
      p.x = u.s.bs === 'r' ? Math.max(0, t.x1 - u.w) : x;
      x += u.w;
    }
  }
  refresh();
  return '';
}
const ajAuto = () => {
  const L = (J.mon?.aj || []).filter(a => J.mon.walls[a.w]);
  for (const a of L) ajDo({ ...a, no: new Set(a.no) });
  return L.length > 0;
};
function ajBody() {
  const P = ajPlan({ ...aj, w: mw }),
    nm = esc(wall().name);
  if (!wid()) return '<p>Escribe el ancho de la pared para ajustar los muebles.</p>';
  if (!P) return `<p>No hay muebles en esta fila de ${nm}.</p>`;
  if (P.stack) return '<p>En esta fila hay muebles colgados uno encima de otro. Cambia su ancho en Medidas.</p>';
  const L = P.T.flatMap(t => t.L),
    fr = P.T.reduce((t, s) => t + s.fr, 0),
    rest = P.T.reduce((t, s) => t + s.rest, 0),
    ch = L.filter(l => l.W !== l.u.s.W),
    none = L.every(l => aj.no.has(l.u.p.c));
  let bad = false;
  const sp = new Set(
      L.map(l => l.u.s).filter(
        s => new Set(J.mon.pl.filter(p => p.id === s.id).map(p => L.find(l => l.u.p === p)?.W ?? s.W)).size > 1
      )
    ),
    li = L.map(({ u, W }) => {
      const no = aj.no.has(u.p.c),
        r = W !== u.s.W && calc(wider(u.s, W), G.hw, G.hinges),
        w = r && (r.err[0] || r.warn.find(t => !u.r.warn.includes(t)));
      if (r && r.err.length) bad = true;
      return `<label class="f"><span>${code(u.p)}, ${esc(u.s.name)}<small>${W === u.s.W ? `Se queda en ${W} mm` : `${u.s.W} → <b>${W} mm</b>`}</small>${w ? `<small${r.err.length ? ' class="e"' : ''}>${esc(w)}</small>` : ''}</span><input type="checkbox" data-aj="${u.p.c}"${no ? '' : ' checked'} aria-label="${code(u.p)} cambia de ancho"></label>`;
    }).join('');
  return `<div class="free${fr < 0 ? ' bad' : ''}"><p>${fr > 0 ? `Sobran <b>${fr} mm</b> en ${nm}.` : fr < 0 ? `Faltan <b>${-fr} mm</b> en ${nm}: los muebles no caben.` : `En ${nm} los muebles ya llenan el ancho.`}</p>${P.T.length > 1 || P.parts > 1 ? '<p class="mut">Lo que hay en la pared la divide en tramos. Cada tramo se llena por separado.</p>' : ''}</div>
  <h3>Cómo repartir</h3>${seg(
    'ajm',
    [
      ['s', 'Sumar igual'],
      ['e', 'Mismo ancho']
    ],
    aj.m
  )}<p class="mut">${aj.m === 's' ? 'Cada mueble elegido crece o se reduce los mismos milímetros.' : 'Los muebles elegidos quedan todos del mismo ancho.'}</p>
  <h3>Cuáles cambian</h3><div class="row">${btn('ajall', 'Todos', '1')}${btn('ajall', 'Ninguno', '0')}</div>${li}
  ${none ? '<p class="mut">Elige al menos un mueble.</p>' : rest < 0 ? `<p class="e">Aun así faltan ${-rest} mm. Elige más muebles o quita uno.</p>` : rest >= 1 ? `<p class="mut">${rest === 1 ? 'Quedará 1 mm libre' : `Quedarán ${rest} mm libres`}.</p>` : ''}${sp.size && !none ? '<p class="mut">Los muebles iguales que terminen con otro ancho se separan, con sus propios cortes.</p>' : ''}
  <label class="f"><span>Repetir si cambio la pared<small>Al cambiar su medida, estos muebles se ajustan solos</small></span><input type="checkbox" data-ajau${aj.au ? ' checked' : ''}></label>
  <div class="row">${btn('ajA', 'Ajustar los muebles', '', `class="big"${off(none || bad || rest < 0 || (!ch.length && aj.au === !!ajHas(mw, aj.row) && P.T.every(t => ajPut(t))))}`)}${btn('ajX', 'Volver')}</div>`;
}
const ajPut = t => {
  let x = t.x0;
  return t.L.every(({ u }) => {
    const k = u.s.bs === 'r' || Math.abs(u.p.x - x) < 1;
    x += u.w;
    return k;
  });
}; // ya están juntos y en su sitio
function pAdj() {
  if (aj.w !== mw) ajNew(aj.row);
  const W = J.mon.walls,
    n = W.length,
    rows = ['f', 'h'].filter(r => onWall().some(u => rowOf(u) === r));
  if (rows.length && !rows.includes(aj.row)) ajNew(rows[0]);
  return `<h2>Ajustar a la pared</h2>${say()}${n > 1 ? `<div class="chips">${W.map((w, i) => btn('mwall', esc(w.name), i, `aria-pressed="${i === mw}"`)).join('')}</div>` : ''}${
    rows.length > 1
      ? seg(
          'ajr',
          [
            ['f', 'En el piso'],
            ['h', 'Colgados']
          ],
          aj.row
        )
      : ''
  }
  ${room() ? `<div id="rplan">${planSVG()}</div>` : ''}${num(`V.${mw}.w`, `${esc(wall().name)} (mm)`)}<div id="ajb">${ajBody()}</div>`;
}
// Con muebles arriba y abajo: leyenda y botones para ver las dos filas o una sola
function pRow() {
  const n = isLU() ? J.mon.walls.length : 1,
    U = [...Array(n).keys()].flatMap(w => onWall(isLU() ? w : mw)),
    h = U.filter(u => rowOf(u) === 'h').length;
  if (!h || h === U.length) return '';
  return `<h3>Vista desde arriba</h3>${seg(
    'plv',
    [
      ['a', 'Todo'],
      ['f', 'En el piso'],
      ['h', 'Colgados']
    ],
    plv
  )}<p class="pleg"><span><i class="f"></i>En el piso</span><span><i class="h"></i>Colgado</span></p>`;
}
function pRoom() {
  const r = room(),
    W = J.mon.walls;
  if (!r)
    return `<h2>¿Dónde va?</h2><p>Con la forma y las medidas del lugar, la app te dice qué ancho puede tener cada mueble y revisa las esquinas.</p><div class="shp">${Object.entries(
      RF
    )
      .map(([k, [n]]) => btn('rf', shI(k) + n, k))
      .join('')}</div>${say()}`;
  const nm = i => esc(W[i].name),
    n = isLU() ? W.length : 1,
    has = (i, row) => {
      const c = r.c[i],
        w = c.o === 'a' ? i : i + 1;
      return onWall(w).some(u => rowOf(u) === row && u.s.bs === (c.o === 'a' ? 'r' : 'l'));
    };
  return `<div id="rwarn">${warnL(roomWarns())}</div>${say()}
  <h2>Medidas del lugar</h2>${seg(
    'rf',
    Object.entries(RF).map(([k, [t]]) => [k, t]),
    r.f
  )}${r.f === 'L' ? seg('rs', SDL, r.s || 'r') : ''}${pRow()}<div id="rplan">${planSVG()}</div>${onWall().length ? `<div class="row">${btn('ajO', 'Ajustar muebles a la pared', '', 'class="big"')}</div>` : ''}
  ${W.slice(0, isLU() ? n : W.length)
    .map((w, i) => num(`V.${i}.w`, `${nm(i)} (mm)`, r.f === 'U' && i === 1 ? 'Al fondo, de pared a pared' : posW(i)))
    .join('')}
  ${r.f === 'U' ? num('Q.fr', 'Ancho en la boca de la U (mm)', 'Vacío = igual que al fondo. Se usa el menor') : ''}${num('Q.h', 'Alto del techo (mm)', 'Vacío = no comprobar')}
  <p class="mut">Mide cada pared a dos alturas y usa la menor.</p>
  ${n > 1 ? `<div class="chips wch">${W.map((w, i) => btn('mwall', nm(i), i, `aria-pressed="${i === mw}"`)).join('')}</div>` : ''}${pFeat()}
  ${pTop()}
  <h2>Qué ancho cabe</h2>${n > 1 ? `<div class="chips">${W.map((w, i) => btn('mwall', nm(i), i, `aria-pressed="${i === mw}"`)).join('')}</div>` : ''}
  ${seg(
    'rrow',
    [
      ['f', 'En el piso'],
      ['h', 'Colgados']
    ],
    rrow
  )}<div id="rfree">${freeH()}</div>
  ${
    n > 1
      ? '<h2>Esquinas</h2>' +
        r.c
          .slice(0, n - 1)
          .map((c, i) =>
            sec(
              'esq' + i,
              `${nm(i)} con ${nm(i + 1)}`,
              `${seg(
                'ct',
                Object.entries(CT).map(([k, t]) => [i + '|' + k, t]),
                i + '|' + c.t
              )}
  <p class="mut">${{ ciego: 'Un mueble entra hasta el fondo de la esquina y solo abre por el lado libre. Es lo más habitual.', cer: 'Ningún mueble entra en la esquina. Se pierde ese espacio, pero todo abre bien.', esq: 'Deja libre un cuadrado para un mueble esquinero. La app todavía no diseña el esquinero en sí.' }[c.t]}</p>
  ${
    c.t === 'ciego'
      ? `<div class="f w"><span>Quién ocupa la esquina</span>${seg(
          'co',
          [
            [i + '|a', nm(i)],
            [i + '|b', nm(i + 1)]
          ],
          i + '|' + c.o
        )}</div>`
      : ''
  }${c.t === 'esq' ? num(`Q.c.${i}.e`, 'Espacio por lado (mm)', 'En los colgados se reservan 250 mm menos') : num(`Q.c.${i}.f`, 'Relleno (mm)', 'Para que puertas y agarraderas no choquen. Se suma a los cortes')}
  ${c.t === 'ciego' ? `<div class="row">${has(i, 'f') ? '' : btn('addB', '+ Mueble ciego de piso', i + '|f')}${has(i, 'h') ? '' : btn('addB', '+ Alacena ciega', i + '|h')}</div>` : ''}`,
              1
            )
          )
          .join('')
      : ''
  }
  ${sec('hol', 'Holguras y fondos', `${num('Q.hg', 'Holgura contra la pared (mm)', 'Las paredes no son rectas. Se tapa con un tapajuntas')}${n > 1 ? num('Q.dl', 'Fondo de los muebles de piso (mm)', 'Con puertas. Se usa mientras no haya un mueble junto a la esquina') + num('Q.dh', 'Fondo de los colgados (mm)') : ''}${r.f === 'U' ? num('Q.pas', 'Paso mínimo en el centro (mm)') : ''}<div class="row">${btn('delR', 'Quitar el lugar')}</div>`)}
  ${nxt('Siguiente: los muebles', 'ds', 'm')}`;
}
// ---------- Llenar el lugar ----------
const looks = s => {
  for (const k of ['cb', 'cf'])
    if (!G.mats.some(m => m.id === s[k])) s[k] = S?.[k] && G.mats.some(m => m.id === S[k]) ? S[k] : G.mats[0].id;
  return s;
};
const blindOf = (n, sd, bw, W) =>
  looks({
    ...newS(n),
    name: { 'Bajo de cocina': 'Bajo ciego', Alacena: 'Alacena ciega' }[n] || n + ' ciego',
    W: Math.round(W),
    bs: sd,
    bw: Math.round(bw),
    cols: [
      { w: 0, zones: n === 'Ropero' ? [Z('open', { h: 300 }), Z('door', { d: 1, rod: true })] : [Z('door', { d: 1, s: 1 })] }
    ]
  });
function pushI(s, ws) {
  // añade un mueble con sus lugares: ws = [[pared, x, y]]
  s.id = uid();
  s.q = ws.length;
  const n = s.name;
  for (let i = 2; J.items.some(x => x.name === s.name); i++) s.name = `${n} ${i}`;
  fixB(s);
  J.items.push(s);
  ws.forEach(([w, x, y], i) =>
    J.mon.pl.push({ id: s.id, n: i + 1, c: Math.max(0, ...J.mon.pl.map(p => p.c)) + 1, w, x: Math.round(x), y, ok: false })
  );
}
// Propone todos los muebles: ciegos en las esquinas y el resto repartido en partes iguales
function fillRoom(kind) {
  const r = room(),
    n = J.mon.walls.length,
    rows =
      kind === 'co'
        ? [
            ['Bajo de cocina', 'f'],
            ['Alacena', 'h']
          ]
        : [['Ropero', 'f']],
    dp = {},
    P = {};
  for (const [p, k] of rows) {
    const s = (P[k] = looks(newS(p)));
    if (p === 'Ropero' && r.h) {
      s.H = clamp(r.h - 100, [1200, 2400]);
      setTot(s);
    }
    dp[k] = frontD(s);
  }
  r.dl = dp.f;
  if (dp.h) r.dh = dp.h;
  const bl = k => dp[k] + 50 + 450,
    B = bl('f');
  if (isLU())
    for (let i = 0; i < n - 1; i++) {
      const c = r.c[i],
        a = wid(i),
        b = wid(i + 1),
        mid = n === 3 && wid(1) >= 2 * B + 20;
      c.f = 50;
      c.t = 'ciego';
      c.o = n === 3 ? (mid ? (i ? 'a' : 'b') : i ? 'b' : 'a') : a >= b ? 'a' : 'b';
      if ((c.o === 'a' ? a : b) < B + 20) c.t = 'cer';
    }
  const got = new Map(),
    put = (key, mk, w, x, y) => {
      if (!got.has(key)) got.set(key, { mk, ws: [] });
      got.get(key).ws.push([w, x, y]);
    };
  for (const [p, k] of rows) {
    const y = k === 'h' ? hangY(hTot(P.h)) : 0,
      a = y,
      b = y + hTot(P[k]),
      ide = kind === 'co' ? 750 : 1500,
      mx = kind === 'co' ? 900 : 1800,
      bw = bl(k);
    for (let w = 0; w < n; w++) {
      const x0 = resv(w, 'l', a, b),
        x1 = wid(w) - resv(w, 'r', a, b);
      let E = ['l', 'r'].filter(d => {
        const c = cor(w, d);
        return c && c.c.t === 'ciego' && c.own;
      });
      const cut = () => {
        let L = x0,
          X = x1;
        for (const d of ['l', 'r']) {
          const c = cor(w, d);
          if (c && c.c.t === 'ciego' && c.own && !E.includes(d)) {
            const e = cdep(c.w, c.sd, a, b) + c.c.f;
            d === 'l' ? (L = Math.max(L, e)) : (X = Math.min(X, wid(w) - e));
          }
        }
        return freeSeg(L, X, blk(w, a, b));
      };
      // el ciego solo va si la esquina está despejada y cabe
      for (const d of [...E]) {
        const G = cut(),
          g = d === 'l' ? G[0] : G[G.length - 1],
          ok = g && (d === 'l' ? g[0] <= x0 + 1 : g[1] >= x1 - 1),
          m = E.filter(e => {
            const h = e === 'l' ? G[0] : G[G.length - 1];
            return h === g;
          }).length;
        if (!ok || g[1] - g[0] < (bw - 200) * m) E = E.filter(e => e !== d);
      }
      const G = cut();
      G.forEach((g, gi) => {
        let [x, X] = g;
        const e = E.filter(d => (d === 'l' ? gi === 0 : gi === G.length - 1)),
          rest = X - x - e.length * bw;
        let ex = 0;
        if (e.length && rest < 300) ex = Math.max(-200, Math.floor(rest / e.length));
        for (const d of e) {
          const q = bw + ex;
          put(`${p}|${d}|${q}`, () => ({ ...blindOf(p, d, bw - 450, q), H: P[k].H }), w, d === 'l' ? x : X - q, y);
          d === 'l' ? (x += q) : (X -= q);
        }
        const f = X - x;
        if (f < 300) return;
        let m = Math.max(1, Math.round(f / ide));
        while (f / m > mx) m++;
        const q = Math.floor(f / m);
        for (let i = 0; i < m; i++)
          put(
            `${p}||${q}`,
            () => ({
              ...structuredClone(P[k]),
              W: q,
              ...(p === 'Ropero' && q < 1000
                ? {
                    cols: [
                      { w: 0, zones: [Z('open', { h: 300 }), Z('door', { d: q < 500 ? 1 : 2, rod: true, i: q < 600 ? 0 : 2 })] }
                    ]
                  }
                : p !== 'Ropero' && q < 500
                  ? { cols: [{ w: 0, zones: P[k].cols[0].zones.map(z => ({ ...z, d: 1 })) }] }
                  : {})
            }),
            w,
            x + i * q,
            y
          );
      });
    }
  }
  J.items = [];
  J.mon.pl = [];
  for (const { mk: f, ws } of got.values()) pushI(f(), ws);
}
// ---------- Asistente: del lugar a los muebles ----------
let wz = null;
// En el asistente basta con el tipo, la pared, la posición y el ancho; lo demás sale de las medidas normales
const wzO = i => {
  const L = (wz.o || [])
    .filter(o => o.p === i && o.p < RF[wz.f][1])
    .map(({ p, ...o }) => ({
      ...o,
      w: clamp(o.w || FT[o.t].w, LIM['O.w']),
      x: clamp(o.x, [0, Math.max(0, (wz.w[i] || 1000) - (o.w || 0))])
    }));
  return L.length ? L : undefined;
};
const wzF = () =>
  `<div class="ftg">${Object.entries(FT)
    .map(([k, v]) => hb('wzadd', ftI(k) + v.n, k))
    .join(
      ''
    )}</div>${(wz.o || []).map((o, i) => (o.p >= wzN() ? '' : `<div class="wzo"><b>${FT[o.t].n}</b><button data-h="wzdel" data-v="${i}" aria-label="Quitar ${FT[o.t].n}">Quitar</button>${wzN() > 1 ? `<div class="seg">${Array.from({ length: wzN() }, (_, p) => hb('wzp', `Pared ${'ABC'[p]}`, i + '|' + p, `aria-pressed="${p === o.p}"`)).join('')}</div>` : ''}<div class="wzn">${[['x', 'Desde la izquierda'], ['w', 'Ancho'], ...(FT[o.t].b ? [] : [['y', 'Desde el piso']])].map(([k, l]) => `<label><small>${l}</small><input type="text" inputmode="numeric" autocomplete="off" data-wzo="${i}|${k}" value="${o[k]}"></label>`).join('')}</div></div>`)).join('')}`;
const withJ = f => {
  const j = J,
    r = RS,
    m = mw;
  J = {
    items: [],
    mon: {
      walls: wz.w.slice(0, RF[wz.f][1]).map((v, i) => ({ name: 'Pared ' + 'ABC'[i], w: v || 1000, o: wzO(i) })),
      pl: [],
      room: { ...newRoom(wz.f), h: wz.h, fr: wz.fr, ...(wz.f === 'L' && wz.s === 'l' ? { s: 'l' } : {}) }
    }
  };
  mw = 0;
  try {
    return f();
  } finally {
    J = j;
    RS = r;
    mw = m;
  }
};
const wzN = () => RF[wz.f][1],
  wzOk = () =>
    wz.w.slice(0, wzN()).every(v => v >= 600 && v <= 20000) &&
    (!wz.h || (wz.h >= 1500 && wz.h <= 4000)) &&
    (wz.f !== 'U' || !wz.fr || wz.fr >= 600);
function wiz() {
  const n = wzN(),
    fld = (k, l, s, v) =>
      `<label class="f">${lbl(l, s)}<input type="text" inputmode="numeric" autocomplete="off" data-wz="${k}" value="${v || ''}"></label>`;
  return `<header class="wzh"><div class="in"><button data-h="wzno">← Volver</button><h1>El lugar</h1></div></header><main class="in"><section class="wz"><div><h2>Forma</h2><div class="shp">${Object.entries(
    RF
  )
    .map(([k, [t]]) => hb('room', shI(k, wz.s) + t, k, `aria-pressed="${k === wz.f}"`))
    .join(
      ''
    )}</div>${wz.f === 'L' ? `<div class="seg">${SDL.map(([k, t]) => hb('wzs', t, k, `aria-pressed="${k === (wz.s || 'r')}"`)).join('')}</div>` : ''}<div id="wzp">${withJ(() => planSVG(false))}</div></div>
  <div><h2>Medidas</h2>${Array.from({ length: n }, (_, i) => fld(i, `Pared ${'ABC'[i]} (mm)`, n > 1 ? ['A la izquierda', 'Al fondo', 'A la derecha'][n === 2 && wz.s !== 'l' ? i + 1 : i] : 'De lado a lado', wz.w[i])).join('')}${wz.f === 'U' ? fld('fr', 'Ancho en la boca de la U (mm)', 'Si es distinto que al fondo. Se usa el menor', wz.fr) : ''}${fld('h', 'Alto del techo (mm)', 'Vacío = no comprobar', wz.h)}<p class="mut">Mide cada pared a dos alturas y usa la menor. Puedes corregirlas después.</p></div></section>
  <section><h2>¿Qué hay en las paredes?</h2><p class="mut">Opcional. Toca lo que haya y corrige su posición, en mm. También puedes añadirlo después, sobre el dibujo.</p><div id="wzf">${wzF()}</div></section>
  <section><h2>¿Qué va ahí?</h2><p id="wzm" class="mut" role="status">${wzT()}</p><div class="big2">${hb('mkr', '<b>Cocina completa</b><span>Muebles bajos y alacenas repartidos en todo el lugar</span>', 'co')}${hb('mkr', '<b>Clóset de pared a pared</b><span>Roperos al ancho de cada pared</span>', 'cl')}</div><p>O empieza por uno y sigue tú:</p><div class="tpl">${['Desde cero', ...Object.keys(PRESETS)].map(k => `<button data-h="mkr" data-v="${k}"><span class="th">${thumb([blank(k)])}</span>${k}</button>`).join('')}</div></section></main>`;
}
const wzT = () =>
  wzOk()
    ? 'Todo queda ajustado a tus medidas y lo puedes cambiar después.'
    : 'Revisa las medidas: cada pared va de 600 a 20000 mm, y el techo de 1500 a 4000.';
