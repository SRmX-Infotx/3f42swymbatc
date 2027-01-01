// Dibujo de frente (2D): el mueble, sus medidas y lo que se arrastra con el dedo (repisas, separaciones, agarraderas).

// ---------- Dibujo de frente ----------
// La tarja vista de frente: contorno de la tina y su ceja
const sinkF = (R, r, dx = 0, dy = 0, up = 0) => {
  const k = R.sink;
  dy += up;
  return k
    ? r(
        k.x - k.bw / 2 + dx,
        k.yb + dy,
        k.bw,
        k.y1 - k.yb,
        'none',
        'stroke="#ffd23f" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"'
      ) + r(k.x - k.bw / 2 - 20 + dx, k.y1 + dy, k.bw + 40, 8, '#d3d9e1', 'pointer-events="none"')
    : '';
};
function draw() {
  const sv = $('front'),
    w = sv.clientWidth,
    h = sv.clientHeight;
  if (!w || !h || !S) return;
  syncTex();
  if (isSet()) {
    drawMon();
    return;
  }
  const E = R.ext,
    TW = E.x1 - E.x0,
    k = Math.min((w - 96) / TW, (h - 78) / (E.y1 + R.lg)),
    ox = (w - TW * k) / 2 + 14,
    gd = h - 38,
    fl = gd - R.lg * k,
    X = x => ox + (x - E.x0) * k,
    Y = y => fl - y * k,
    sq = cur()[1],
    seen = q => q.k === 'open' || (q.k === 'door' && opened);
  K = k;
  for (const p of $('defs').children)
    p.setAttribute('patternTransform', `translate(${X(0)} ${Y(0)}) scale(${k})${p.dataset.g === 'x' ? ' rotate(90)' : ''}`);
  const mb = M(S.cb),
    mf = M(S.cf),
    fill = (m, g) => (m.tex ? `url(#t-${m.id}-${g})` : m.color);
  const r = (x, y, ww, hh, f, o = '') =>
    `<rect x="${X(x).toFixed(1)}" y="${Y(y + hh).toFixed(1)}" width="${Math.max(0, ww * k).toFixed(1)}" height="${Math.max(0, hh * k).toFixed(1)}" fill="${f}" ${o}/>`;
  let o =
    `<rect x="0" y="${gd - 1}" width="${w}" height="60" fill="var(--floor)"/>` +
    R.legs.map(b => r(b.x, b.y, b.w, b.h, LEGC)).join('') +
    r(0, 0, S.W, S.H, fill(mb, 'y')) +
    r(0, 0, S.W, S.H, '#000', 'opacity=".38"');
  const st = 'stroke="#0000004d" stroke-width="1"';
  R.boxes
    .filter(b => b.mat === 'b' && b.slide === undefined)
    .sort((a, b) => a.z + a.d - b.z - b.d)
    .forEach(b => (o += r(b.x, b.y, b.w, b.h, fill(mb, b.g), st)));
  const xc = b => (o += r(b.x, b.y, b.w, b.h, fill(M(b.cm), b.g), st));
  xpF(R, false, xc);
  R.boxes.filter(b => b.mat === 'l').forEach(b => (o += r(b.x, b.y, b.w, b.h, fill(FCL(S, b), b.g), st)));
  R.boxes.filter(b => b.inner).forEach(b => (o += r(b.x, b.y, b.w, b.h, fill(mb, b.g), st)));
  R.boxes.filter(b => b.mat === 'm').forEach(b => (o += r(b.x, b.y, b.w, b.h, '#dfe3ea', st)));
  R.boxes
    .filter(b => b.mat === 'f')
    .forEach(b => {
      if (opened) {
        o += r(b.x, b.y, b.w, b.h, fill(mf, b.g), `fill-opacity=".22" stroke="#fff" stroke-dasharray="5 4"`);
        return;
      }
      o += r(b.x, b.y, b.w, b.h, fill(mf, b.g), st);
      if (mf.veta && !mf.tex)
        for (let i = 1; i < 5; i++)
          o +=
            b.g === 'y'
              ? r(b.x + (b.w * i) / 5, b.y + 4, 1 / k, b.h - 8, '#0000001c')
              : r(b.x + 4, b.y + (b.h * i) / 5, b.w - 8, 1 / k, '#0000001c');
      if (b.nopull) return;
      const hd = handle(b, S.H);
      o += r(hd.x, hd.y, hd.w, hd.h, dark(mf.color) ? '#e9e9ec' : '#22252e');
    });
  xpF(R, true, xc);
  o += sinkF(R, r);
  const gn = gapN();
  if (!wk) {
    R.cols.forEach((c, ci) =>
      c.zones.forEach((q, zi) => {
        const on = ci === sel.c && zi === sel.z && (gn < 0 || !seen(sq)),
          qs = S.cols[ci].zones[zi];
        o += r(
          q.x,
          q.y,
          q.w,
          q.h,
          'transparent',
          `class="z" data-c="${ci}" data-z="${zi}" ${on ? 'stroke="#ffd23f" stroke-width="4"' : ''}`
        );
        if (seen(qs))
          gapsQ(qs, q).forEach((g, i) => {
            const on = ci === sel.c && zi === sel.z && i === gn;
            o += r(
              q.x,
              q.y1 + g.lo,
              q.w,
              g.hi - g.lo,
              'transparent',
              `class="z" data-c="${ci}" data-z="${zi}" data-g="${i}" ${on ? 'stroke="#ffd23f" stroke-width="4"' : ''}`
            );
          });
      })
    );
    // repisas fijas junto al espacio elegido: también se arrastran
    if (!hdrag)
      R.cols[sel.c].zones.forEach((z, i, Q) => {
        if (i === Q.length - 1 || (i !== sel.z && i !== sel.z - 1)) return;
        const cy = Y(z.y - S.t / 2),
          cx = X(z.x + z.w / 2);
        o += `<rect x="${cx - 15}" y="${cy - 5}" width="30" height="10" rx="5" fill="#ffd23f" stroke="#141a33" pointer-events="none"/><rect class="g" data-f="${i}" x="${X(z.x)}" y="${cy - 11}" width="${z.w * k}" height="22" fill="transparent"/>`;
      });
    const q = zone(),
      vis = seen(sq) && q.pos?.length;
    const pill = (tx, yy, px = q.x + q.w / 2) => {
      const tw = tx.length * 7.4 + 14;
      return `<g pointer-events="none"><rect x="${X(px) - tw / 2}" y="${Y(yy) - 12}" width="${tw}" height="24" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${X(px)}" y="${Y(yy) + 5}">${tx}</text></g>`;
    };
    if (fdrag) for (const z of R.cols[sel.c].zones.slice(fdrag.a, fdrag.a + 2)) o += pill(z.h + ' mm', z.y + z.h / 2);
    else if (vis) {
      const ed = [-S.t, ...q.pos.slice().sort((a, b) => a - b), q.h1],
        gap = ed.slice(1).map((e, i) => ({ lo: ed[i] + S.t, hi: e }));
      q.pos.forEach((p, i) => {
        const cy = Y(q.y1 + p + S.t / 2),
          hh = clamp(Math.min(...gap.map(g => g.hi - g.lo)) * k + S.t * k, [14, 36]),
          cx = X(q.x + q.w / 2);
        o += `<rect x="${cx - 15}" y="${cy - 5}" width="30" height="10" rx="5" fill="#ffd23f" stroke="#141a33" pointer-events="none"/><rect class="g" data-s="${i}" x="${X(q.x)}" y="${cy - hh / 2}" width="${q.w * k}" height="${hh}" fill="transparent"/>`;
      });
      if (drag) {
        const p = q.pos[drag.i];
        for (const g of gap)
          if (Math.abs(g.hi - p) < 1 || Math.abs(g.lo - p - S.t) < 1)
            o += pill(Math.round(g.hi - g.lo) + ' mm', q.y1 + (g.lo + g.hi) / 2);
      } else if (gn >= 0) o += pill(`${q.w} × ${Math.round(gap[gn].hi - gap[gn].lo)}`, q.y1 + (gap[gn].lo + gap[gn].hi) / 2);
      else {
        const g = gap.reduce((a, b) => (b.hi - b.lo > a.hi - a.lo + 1 ? b : a));
        o += pill(`${q.w} × ${q.h}`, q.y1 + (g.lo + g.hi) / 2);
      }
    } else {
      const F = sq.k === 'open' || opened ? [] : fronts(),
        hs = F.map(b => [b, handle(b, S.H)]),
        pc = q.x + q.w / 2,
        clr = y =>
          hs.every(([, h]) => Math.abs(pc - h.x - h.w / 2) > h.w / 2 + 44 / k || Math.abs(y - h.y - h.h / 2) > h.h / 2 + 14 / k),
        yy = [0.5, 0.3, 0.7, 0.15, 0.85].map(f => q.y + q.h * f).find(clr),
        side = yy === undefined && (q.w - hs[0][1].w) * k > 210,
        px = side ? q.x + (hs[0][1].x + hs[0][1].w / 2 > pc - q.w * 0.2 ? 50 / k : q.w - 50 / k) : pc;
      if (!hdrag && (side || yy !== undefined)) o += pill(`${q.w} × ${q.h}`, yy ?? q.y + q.h / 2, px);
      hs.forEach(([b, h], i) => {
        const ww = Math.max(h.w * k + 16, 36),
          hh = Math.max(h.h * k + 16, Math.min(36, b.h * k)),
          cx = X(h.x + h.w / 2),
          cy = Y(h.y + h.h / 2),
          on = hdrag?.i === i;
        o += `<rect x="${X(h.x) - 3}" y="${Y(h.y + h.h) - 3}" width="${h.w * k + 6}" height="${h.h * k + 6}" rx="4" fill="none" stroke="#ffd23f" stroke-width="${on ? 3 : 2}" pointer-events="none"/><rect class="g h" data-h3="${i}" x="${cx - ww / 2}" y="${cy - hh / 2}" width="${ww}" height="${hh}" fill="transparent"/>`;
        if (on) {
          const t = `${Math.round(h.cx)} del ${b.door ? 'canto' : 'borde'}, ${Math.round(h.cy)} de abajo`,
            tw = t.length * 7.2 + 16,
            tx = clamp(cx, [tw / 2 + 4, w - tw / 2 - 4]),
            ty = cy - hh / 2 - 20 < 16 ? cy + hh / 2 + 18 : cy - hh / 2 - 18;
          o += `<g pointer-events="none"><rect x="${tx - tw / 2}" y="${ty - 13}" width="${tw}" height="26" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${tx}" y="${ty + 5}">${t}</text></g>`;
        }
      });
    }
    o += xpHit(X, Y, k);
  }
  const ln = (a, b, c, d) => `<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="1.5"/>`,
    yb = gd + 13,
    xl = X(E.x0) - 14;
  o +=
    ln(X(E.x0), yb, X(E.x1), yb) +
    ln(X(E.x0), yb - 5, X(E.x0), yb + 5) +
    ln(X(E.x1), yb - 5, X(E.x1), yb + 5) +
    `<text x="${X((E.x0 + E.x1) / 2)}" y="${yb + 17}">${TW} mm de ancho${TW > S.W ? (S.xp?.length ? ' en total' : ' con forro') : ''}, ${S.D} de fondo</text>`;
  o +=
    ln(xl, gd, xl, Y(E.y1)) +
    ln(xl - 5, gd, xl + 5, gd) +
    ln(xl - 5, Y(E.y1), xl + 5, Y(E.y1)) +
    `<text transform="translate(${xl - 8} ${(gd + Y(E.y1)) / 2}) rotate(-90)">${E.y1 + R.lg} mm${S.pat ? ' con patas' : ''}</text>`;
  if (S.cols.length > 1) R.cols.forEach(c => (o += `<text x="${X(c.x + c.w / 2)}" y="${Y(E.y1) - 8}">${c.w}</text>`));
  sv.innerHTML = o;
}
// En el enlace del empleado el dibujo es solo para ver. Lo único que se puede tocar es un mueble de la pared, para saber cuál es
for (const n of ['pointerdown', 'click'])
  $('front').addEventListener(
    n,
    e => {
      if (wk && e.target.dataset.u === undefined) e.stopImmediatePropagation();
    },
    true
  );
$('front').addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.c === undefined) return;
  const G = d.g === undefined ? -1 : +d.g;
  sel = { c: +d.c, z: +d.z, g: G >= 0 && sel.c === +d.c && sel.z === +d.z && sel.g === G ? -1 : G };
  tab = 'd';
  ds = 'e';
  draw();
  panel();
  const p = $('panel');
  p.scrollTop += $('esp').getBoundingClientRect().top - p.getBoundingClientRect().top - 66;
});
// ---------- Huecos entre repisas ----------
// Cada repisa móvil parte el espacio en huecos, contados de abajo hacia arriba. sel.g es el elegido; -1, todo el espacio
const gapsQ = (q, g) =>
  q.k === 'drawer' || !q.s || q.i
    ? []
    : [-S.t, ...g.pos.slice().sort((a, b) => a - b), g.h1].reduce(
        (L, e, i, E) => (i ? [...L, { lo: E[i - 1] + S.t, hi: e }] : L),
        []
      );
const gapN = () => {
  const q = cur()[1];
  return q.k !== 'drawer' && q.s && !q.i && sel.g <= q.s ? sel.g : -1;
};
const gapName = (i, n) => (n === 2 ? ['Abajo', 'Arriba'][i] : n === 3 ? ['Abajo', 'En medio', 'Arriba'][i] : String(i + 1));
// Convierte el hueco j en un espacio propio: las repisas que lo limitan pasan a ser fijas, en el mismo sitio
function carve(c, q, j, v, o = {}) {
  const g = zone(),
    t = S.t,
    ps = g.pos
      .slice()
      .sort((a, b) => a - b)
      .map(Math.round),
    h1 = Math.round(g.h1),
    own = q.sp.length === q.s,
    L = [],
    piece = (h, s, sp) => ({ ...noTr(structuredClone(q)), h, s, sp: own && s ? sp : [], rod: false });
  if (c.zones.length + (j < q.s) + (j > 0) > 10) {
    note = 'Esta columna ya tiene 10 espacios. Quita uno para poder dividir otro.';
    return false;
  }
  if (j < q.s)
    L.push(
      piece(
        h1 - ps[j] - t,
        q.s - j - 1,
        ps.slice(j + 1).map(p => p - ps[j] - t)
      )
    );
  const lo = j ? ps[j - 1] + t : 0,
    h = (j < q.s ? ps[j] : h1) - lo,
    m =
      v === 'drawer'
        ? Z('drawer', { n: clamp(Math.round(h / 190), [1, 6]) })
        : v === 'door'
          ? Z('door', { d: R.cols[sel.c].w > 600 ? 2 : 1 })
          : Z('open');
  Object.assign(m, { h, ...o });
  L.push(m);
  if (j > 0) L.push(piece(ps[j - 1], j - 1, ps.slice(0, j - 1)));
  if (q.rod && L[0].k !== 'drawer') L[0].rod = true;
  if (!q.h && c.zones.every(z => z === q || z.h)) L.filter(z => z !== m).reduce((a, b) => (b.h > a.h ? b : a)).h = 0; // si cambia el alto del mueble, se ajusta el hueco más grande y no el nuevo
  c.zones.splice(sel.z, 1, ...L);
  sel = { c: sel.c, z: sel.z + L.indexOf(m) };
  return true;
}
// Mueve d mm hacia arriba la repisa fija entre el espacio a y el de abajo. Las demás repisas no se mueven
const minH = (q, g) => (q.k === 'drawer' ? Math.min(g.h, 100 * q.n) : q.i ? Math.min(g.h, (g.ih || 0) + S.t + 60) : 60);
function fixLim(c, a) {
  const Q = R.cols[sel.c].zones,
    U = c.zones[a],
    L = c.zones[a + 1],
    u = Q[a],
    l = Q[a + 1],
    own = q => q.k !== 'drawer' && q.s && !q.i && q.sp.length === q.s;
  return [
    -(own(L) ? l.h - Math.max(...L.sp) - S.t - 20 : l.h - Math.max(minH(L, l), L.s * (S.t + 40))),
    own(U) ? Math.min(...U.sp) - 20 : u.h - Math.max(minH(U, u), U.s * (S.t + 40))
  ].map(Math.round);
}
function fixPut(c, a, b, d) {
  const U = c.zones[a],
    L = c.zones[a + 1],
    rest = c.zones.some((z, i) => i !== a && i !== a + 1 && !z.h);
  if (rest || b.U.h) U.h = b.hu - d;
  if (rest || b.L.h || !b.U.h) L.h = b.hl + d;
  if (b.U.sp.length && !U.i && U.k !== 'drawer') U.sp = b.U.sp.map(p => p - d);
}
// Arrastrar repisas: de 5 en 5 mm, sin cruzar a sus vecinas.
const own = q => {
  const g = zone();
  if (q.sp.length !== q.s) q.sp = g.pos.map(Math.round);
  return g;
};
$('front').addEventListener('pointerdown', e => {
  const i = e.target.dataset.s;
  if (i === undefined || drag) return;
  e.preventDefault();
  drag = { i: +i, id: e.pointerId, y: e.clientY, p: zone().pos[i] };
  $('front').setPointerCapture(e.pointerId);
  draw();
});
$('front').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dy = drag.y - e.clientY;
  if (!drag.on && Math.abs(dy) < 3) return;
  drag.on = true;
  const q = cur()[1],
    g = own(q),
    i = drag.i,
    lo = i ? q.sp[i - 1] + S.t + 20 : 20,
    hh = i < q.s - 1 ? q.sp[i + 1] - S.t - 20 : g.h1 - S.t - 20;
  if (hh < lo) return;
  q.sp[i] = clamp(Math.round((drag.p + dy / K) / 5) * 5, [lo, hh]);
  refresh();
});
for (const n of ['pointerup', 'pointercancel'])
  $('front').addEventListener(n, e => {
    if (!drag || e.pointerId !== drag.id) return;
    const m = drag.on;
    drag = null;
    draw();
    if (m) {
      panel();
      commit();
    }
  });
$('front').addEventListener('pointerdown', e => {
  const a = e.target.dataset.f;
  if (a === undefined || drag || hdrag || fdrag) return;
  e.preventDefault();
  const c = cur()[0],
    Q = R.cols[sel.c].zones;
  fdrag = {
    a: +a,
    id: e.pointerId,
    y: e.clientY,
    lim: fixLim(c, +a),
    b: { U: structuredClone(c.zones[+a]), L: structuredClone(c.zones[+a + 1]), hu: Q[+a].h, hl: Q[+a + 1].h }
  };
  $('front').setPointerCapture(e.pointerId);
  draw();
});
$('front').addEventListener('pointermove', e => {
  if (!fdrag || e.pointerId !== fdrag.id) return;
  const dy = fdrag.y - e.clientY,
    [lo, hi] = fdrag.lim;
  if ((!fdrag.on && Math.abs(dy) < 3) || hi < lo) return;
  fdrag.on = true;
  fixPut(
    cur()[0],
    fdrag.a,
    fdrag.b,
    clamp(Math.round((fdrag.b.hl + dy / K) / 5) * 5 - fdrag.b.hl, [Math.min(0, lo), Math.max(0, hi)])
  );
  refresh();
});
for (const n of ['pointerup', 'pointercancel'])
  $('front').addEventListener(n, e => {
    if (!fdrag || e.pointerId !== fdrag.id) return;
    const m = fdrag.on;
    fdrag = null;
    draw();
    if (m) {
      panel();
      commit();
    }
  });
// Arrastrar agarraderas: de 5 en 5 mm; se detiene en el centro. Mueve todas las del espacio.
$('front').addEventListener('pointerdown', e => {
  const i = e.target.dataset.h3;
  if (i === undefined || drag || hdrag) return;
  e.preventDefault();
  const b = fronts()[+i],
    h = handle(b, S.H);
  hdrag = { i: +i, id: e.pointerId, x: e.clientX, y: e.clientY, cx: h.cx, cy: h.cy, s: b.door > 0 ? -1 : 1 };
  $('front').setPointerCapture(e.pointerId);
  draw();
});
$('front').addEventListener('pointermove', e => {
  if (!hdrag || e.pointerId !== hdrag.id) return;
  const dx = e.clientX - hdrag.x,
    dy = hdrag.y - e.clientY;
  if (!hdrag.on && Math.hypot(dx, dy) < 4) return;
  hdrag.on = true;
  const b = fronts()[hdrag.i];
  if (!b) return;
  const h = handle(b, S.H),
    q = cur()[1],
    put = (v, m, [a, z]) =>
      z < a ? 0 : Math.max(1, Math.round(clamp(Math.abs(v - m) < Math.min(8, 6 / K) ? m : Math.round(v / 5) * 5, [a, z])));
  q.tx = put(hdrag.cx + (hdrag.s * dx) / K, b.w / 2, h.X);
  q.ty = put(hdrag.cy + dy / K, b.h / 2, h.Y);
  refresh();
});
for (const n of ['pointerup', 'pointercancel'])
  $('front').addEventListener(n, e => {
    if (!hdrag || e.pointerId !== hdrag.id) return;
    const m = hdrag.on;
    hdrag = null;
    draw();
    if (m) {
      panel();
      commit();
    }
  });
const ro = new ResizeObserver(() => {
  draw();
  if (is3) size3();
});
ro.observe($('view'));
