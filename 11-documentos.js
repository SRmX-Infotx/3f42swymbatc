// Archivos y documentos PDF: cortes, armado, montaje, rótulos y presupuesto. Las herramientas para escribir un PDF están en pdf.js.

// ---------- Archivos ----------
const fname = s =>
    s
      .normalize('NFD')
      .replace(/[^\w -]/g, '')
      .trim() || 'proyecto',
  today = () => new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
async function give(filename, data) {
  const type = filename.endsWith('.pdf') ? 'application/pdf' : filename.endsWith('.csv') ? 'text/csv' : 'application/json',
    file = new File([data], filename, { type });
  // En teléfonos y tabletas se abre el menú de compartir y guardar
  if (!dl && matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      note = 'Archivo listo.';
      panel();
      return true;
    } catch (e) {
      if (e.name === 'AbortError') {
        note = '';
        panel();
        return;
      }
    }
  }
  try {
    if (dl) await dl.save({ filename, data });
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
    }
    note = 'Archivo listo.';
    panel();
    return true;
  } catch (e) {
    note =
      e?.code === 'host_unavailable'
        ? 'Esta app no puede guardar archivos. Abre la página en un navegador.'
        : e?.code === 'declined'
          ? 'No se descargó el archivo.'
          : 'No se pudo descargar. Vuelve a intentarlo.';
  }
  panel();
}
const list = sep => {
  const { Q } = plan(),
    q = v =>
      sep === ';'
        ? `"${String(v)
            .replace(/^([=+@-])/, "'$1")
            .replace(/"/g, '""')}"`
        : String(v).replace(/[\t\n]/g, ' ');
  return [
    [
      'N.º',
      'Mueble',
      'Pieza',
      'Material',
      'Espesor mm',
      'Cantidad',
      'Largo mm',
      'Ancho mm',
      'Cantos largos',
      'Cantos anchos',
      ...(Q.parts.some(p => p.nt) ? ['Nota'] : [])
    ],
    ...Q.parts.map(p => [
      p.id,
      named(p.it),
      p.name,
      p.mat === 'fondo' ? 'Fondo' : M(p.mat).name,
      p.th,
      p.q,
      mm(p.cL),
      mm(p.cA),
      p.el,
      p.ea,
      ...(Q.parts.some(x => x.nt) ? [p.nt || ''] : [])
    ])
  ]
    .map(r => r.map(q).join(sep))
    .join('\n');
};
function labelsPdf() {
  const { Q } = plan(),
    a4 = lab === 'a4',
    W = a4 ? 70 : 80,
    H = a4 ? 37 : 50,
    d = new Pdf(a4 ? 210 : 80, a4 ? 297 : 50),
    s = a4 ? 1 : 1.2;
  let i = 0;
  for (const p of Q.parts)
    for (let c = 1; c <= p.q; c++, i++) {
      const n = a4 ? i % 24 : 0;
      if (i && !n) d.page();
      const x = a4 ? (n % 3) * 70 + 5 : 5,
        y = a4 ? Math.floor(n / 3) * 37 + 4 : 5,
        w = W - 10,
        tx = w - 20 * s;
      ((d.cells ??= [])[d.pages.length - 1] ??= []).push({ x: x - 5, y: a4 ? y - 4 : 0, w: W, h: H });
      d.text(x, y + 5 * s, `N.º ${p.id}`, 14 * s, { b: true });
      d.text(x + w, y + 5 * s, `${c} de ${p.q}`, 9 * s, { align: 'r' });
      const fs = (d.width(p.name, 10, true) * s > tx ? 8.2 : 10) * s;
      d.text(x, y + 11 * s, d.fit(p.name, fs, true, tx), fs, { b: true });
      d.text(x, y + 17 * s, `${mm(p.cL)} × ${mm(p.cA)} mm`, 12 * s, { b: true });
      d.text(x, y + 21.5 * s, d.fit(`${p.mat === 'fondo' ? 'Fondo' : M(p.mat).name} ${p.th} mm`, 8 * s, false, tx), 8 * s);
      d.text(
        x,
        y + 25.2 * s,
        edges(p).replace(/^./, z => z.toUpperCase()),
        8 * s
      );
      d.text(
        x,
        y + 29 * s,
        d.fit(
          `${J.mon.pl.length > 1 ? (p.cd ? p.cd : codes(p.it)[Math.ceil(c / (p.q / J.items[p.it].q)) - 1] + ' ') : ''}${J.items[p.it].name}, ${J.name}`,
          7.5 * s,
          false,
          w
        ),
        7.5 * s,
        { color: '#565d78' }
      );
      // Croquis: los lados gruesos llevan canto
      const gx = x + w - 16 * s,
        gy = y + 9.5 * s,
        gw = 16 * s,
        gh = 9 * s;
      d.rect(gx, gy, gw, gh, { stroke: '#8a90a8', lw: 0.2 });
      if (p.el) d.line(gx, gy + gh, gx + gw, gy + gh, 1);
      if (p.el > 1) d.line(gx, gy, gx + gw, gy, 1);
      if (p.ea) d.line(gx, gy, gx, gy + gh, 1);
      if (p.ea > 1) d.line(gx + gw, gy, gx + gw, gy + gh, 1);
    }
  return d.bytes();
}
function cutPdf() {
  const { Q, P } = plan(),
    d = new Pdf(297, 210);
  let first = true;
  for (const g of P) {
    let i = 0;
    const n = g.sheets.filter(s => !s.off).length;
    for (const s of g.sheets) {
      if (!first) d.page();
      first = false;
      d.text(12, 14, d.fit(`${nameOf(g)}, ${s.off ? 'retazo' : `tablero ${++i} de ${n}`}`, 16, true, 170), 16, { b: true });
      d.text(285, 14, `${mm(s.L)} × ${mm(s.A)} mm`, 12, { align: 'r' });
      d.text(12, 20, d.fit(`${J.name}. ${today()}. Medidas en mm, propuesta por confirmar antes de cortar.`, 9, false, 270), 9, {
        color: '#565d78'
      });
      const k = Math.min(273 / s.L, 174 / s.A),
        X = 12,
        Yy = 26,
        c = g.mat === 'fondo' ? FONDO : M(g.mat).color,
        ink = dark(c) ? '#ffffff' : '#141a33',
        vt = vetaM(g),
        vc = mix(c, ink, 0.22);
      d.rect(X, Yy, s.L * k, s.A * k, { fill: '#f1f2f8', stroke: '#141a33', lw: 0.3 });
      for (const p of s.put) {
        const w = p.l * k,
          h = p.a * k;
        d.rect(X + p.x * k, Yy + p.y * k, w, h, { fill: c, stroke: '#141a33', lw: 0.25 });
        if (vt)
          for (let y = 2.2; y < h - 1; y += 3.2)
            d.line(X + p.x * k + 0.8, Yy + p.y * k + y, X + p.x * k + w - 0.8, Yy + p.y * k + y, 0.15, vc);
        const f = Math.max(4, Math.min(13, h * 2, w * 1.2)),
          cx = X + (p.x + p.l / 2) * k,
          cy = Yy + (p.y + p.a / 2) * k,
          two = w > 24 && h > 10;
        if (vt) {
          const tw = two ? 24 : String(p.id).length * f * 0.22 + 1.2,
            th = two ? 10 : f * 0.36 + 0.8;
          d.rect(cx - tw / 2, two ? cy - 5 : cy + f * 0.12 - f * 0.27 - 0.4, tw, th, { fill: c });
        }
        d.text(cx, cy + (two ? -0.5 : f * 0.12), String(p.id), f, { b: true, align: 'c', color: ink });
        if (two) d.text(cx, cy + 4, `${mm(p.l)} × ${mm(p.a)}`, 8, { align: 'c', color: ink });
      }
      if (g.mat !== 'fondo') {
        const y = Yy + s.A * k + 4.5;
        if (vt) {
          d.line(X, y - 1.1, X + 22, y - 1.1, 0.4);
          for (const [a, b] of [
            [X, 2.4],
            [X + 22, -2.4]
          ])
            for (const e of [-1.4, 1.4]) d.line(a, y - 1.1, a + b, y - 1.1 + e, 0.4);
          d.text(X + 25, y, 'Veta a lo largo del tablero. No girar ninguna pieza.', 9, { b: true });
        } else d.text(X, y, 'Sin veta: las piezas se pueden girar.', 9, { color: '#565d78' });
      }
      {
        const N = Q.parts.filter(p => p.nt && s.put.some(q => q.id === p.id)).map(p => `Pieza ${p.id}: ${p.nt}`);
        if (N.length)
          d.text(X, Yy + s.A * k + 8.7, d.fit(`Después de cortar. ${N.join('. ')}.`, 8, true, 285 - X), 8, { b: true });
      }
      for (const r of s.rest) {
        d.rect(X + r.x * k + 0.6, Yy + r.y * k + 0.6, r.l * k - 1.2, r.a * k - 1.2, { stroke: '#3558cc', lw: 0.4, dash: true });
        if (r.l * k > 24 && r.a * k > 6)
          d.text(X + (r.x + r.l / 2) * k, Yy + (r.y + r.a / 2) * k + 1, `Sobra ${r.l} × ${r.a}`, 8, {
            align: 'c',
            color: '#3558cc'
          });
      }
      const q = cutQ(s);
      if (q) {
        for (const b of q.blocks)
          for (const e of b.cuts) d.line(X + e.x1 * k, Yy + e.y1 * k, X + e.x2 * k, Yy + e.y2 * k, 0.45, '#c22a1f');
        for (const e of cutTags(q, 2.5 / k)) {
          const z = String(e.n),
            w = Math.max(4.4, d.width(z, 8, true) + 1.6);
          d.rect(X + e.x * k - w / 2, Yy + e.y * k - 2.1, w, 4.2, { fill: '#ffd23f', stroke: '#141a33', lw: 0.2 });
          d.text(X + e.x * k, Yy + e.y * k + 1, z, 8, { b: true, align: 'c' });
        }
        const tt = `${nameOf(g)}, ${s.off ? 'retazo' : `tablero ${i} de ${n}`}`;
        let col = 0,
          yy = 0;
        const head = () => {
          d.page();
          col = 0;
          yy = 34;
          d.text(12, 14, d.fit(`Orden de cortes: ${tt}`, 16, true, 230), 16, { b: true });
          d.text(285, 14, `${q.n} cortes`, 12, { align: 'r' });
          d.text(
            12,
            20,
            q.t
              ? `Antes de empezar, empareja los cuatro bordes: ${mm(q.t)} mm por lado. El tablero queda de ${mm(s.L - 2 * q.t)} × ${mm(s.A - 2 * q.t)} mm.`
              : 'Es un retazo: revisa que sus bordes estén rectos antes de empezar.',
            10,
            { b: true }
          );
          d.text(
            12,
            25,
            'La medida es la de la parte que sale, sin contar el disco. Mide siempre desde un borde recién cortado. A lo largo: en el sentido del largo del tablero.',
            9,
            { color: '#565d78' }
          );
        };
        const need = h => {
          if (yy + h > 200) {
            if (col) {
              head();
            } else {
              col = 1;
              yy = 34;
            }
          }
        };
        head();
        for (const b of q.blocks) {
          const R = cutRows(b);
          need(17.5);
          const x0 = () => 12 + col * 139;
          d.rect(x0(), yy - 4, 134, 6, { fill: '#f1f2f8' });
          d.text(x0() + 1.5, yy, d.fit(blkT(b), 9.5, true, 131), 9.5, { b: true });
          yy += 7;
          for (const o of R) {
            need(10);
            const x = x0();
            d.rect(x + 0.5, yy - 2.6, 3.4, 3.4, { stroke: '#141a33', lw: 0.25 });
            d.text(x + 6, yy, nR(o.n), 10.5, { b: true });
            d.text(x + 25, yy, `${DIRC[o.d]}, a ${mm(o.m)} mm`, 10.5, { b: true });
            d.text(x + 25, yy + 4, d.fit(o.t, 8.5, false, 109), 8.5, { color: '#565d78' });
            yy += 9.5;
          }
          yy += 2;
        }
      }
    }
  }
  const dr = drillRows(Q);
  let y = 999;
  for (const o of dr) {
    if (y > 190) {
      d.page();
      d.text(12, 14, 'Perforado de puertas', 16, { b: true });
      d.text(
        12,
        20,
        'Hojas: alto × ancho. Medidas en mm desde el borde inferior, o desde el izquierdo si se indica, al centro de la cazoleta. La distancia al otro borde, según la ficha.',
        9,
        { color: '#565d78' }
      );
      y = 32;
    }
    d.text(12, y, `N.º ${o.id}`, 12, { b: true });
    d.text(34, y, `${o.n} hoja${o.n > 1 ? 's' : ''} de ${o.L} × ${o.A}, ${sideOf(o)}`, 11);
    d.text(285, y, `A ${joinY(o.pos)}${fromOf(o)}`, 12, { b: true, align: 'r' });
    d.text(34, y + 5, d.fit(`${named(o.it)}. ${HG(o.hg).name}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}`, 9, false, 240), 9, {
      color: '#565d78'
    });
    d.line(12, y + 8.5, 285, y + 8.5, 0.15, '#c9cddd');
    y += 15;
  }
  return d.bytes();
}
// Dibujo 3D de un paso, en blanco y con números, para el PDF
function shot(i, step, W, H, noF) {
  const s = J.items[i],
    r = RS[i],
    A = seqSteps(s, r),
    E = r.ext;
  P3 ??= new Vista3D(document.createElement('canvas'));
  const up = (step < 0 && r.sink?.up) || 0;
  P3.cv.width = W;
  P3.cv.height = H;
  P3.gl.viewport(0, 0, W, H);
  P3.bg = [1, 1, 1];
  P3.edge = 0.55;
  const L = pieces(s, r, {
      put: b => ({ x: b.x, y: b.y + (step < 0 ? r.lg : 0), z: b.z, piv: null }),
      inst: true,
      noF,
      ids: pids(i),
      steps: step < 0 ? null : A,
      step
    }),
    v = [
      [(E.x0 + E.x1) / 2, (E.y1 + r.lg + up) / 2, E.d / 2],
      Math.hypot(E.x1 - E.x0, E.y1 + r.lg + up, E.d) / 2,
      { a: A[step]?.back ? Math.PI - 0.6 : 0.6, p: A[step]?.up ? 0.7 : 0.28, r: step > 0 ? 1.12 : 0.95 }
    ];
  if (A[step]?.box) {
    const q = boxView(r, A[step]);
    v[0] = q.c;
    v[1] = q.r;
    v[2].p = 0.5;
    v[2].r = 0.95;
  }
  P3.build(L);
  P3.render(...v);
  return { url: P3.cv.toDataURL('image/jpeg', 0.82), W, H, m: marks3(P3, L, v, W, H, 25) };
}
// Número de hoja en todas las páginas; se pone al final, cuando ya se sabe cuántas son
function numP(d, x, y, pre = '') {
  const P = d.pages,
    O = d.ops,
    n = P.length;
  for (let i = 0; i < n; i++) {
    d.pages = [P[i]];
    d.ops = [O[i]];
    d.text(x, y, `${pre}Hoja ${i + 1} de ${n}`, 10, { b: true, align: 'r' });
  }
  d.pages = P;
  d.ops = O;
}
function armadoPdf(list) {
  const d = new Pdf(),
    gray = '#565d78';
  let first = true;
  const pic = (g, x, y, w) => {
    const k = w / g.W;
    d.image(g.url, g.W, g.H, x, y, w, g.H * k);
    d.rect(x, y, w, g.H * k, { stroke: '#c9cddd', lw: 0.2 });
    for (const m of g.m) {
      d.rect(x + (m.x - m.w / 2) * k, y + (m.y - m.h / 2) * k, m.w * k, m.h * k, {
        fill: '#ffd23f',
        stroke: '#141a33',
        lw: 0.15
      });
      d.text(x + m.x * k, y + m.y * k + 25 * k * 0.36, String(m.id), (25 * k * 72) / 25.4, { b: true, align: 'c' });
    }
  };
  for (const i of list) {
    const s = J.items[i],
      r = RS[i],
      A = seqSteps(s, r),
      ids = pids(i),
      E = r.ext,
      h = r.hw,
      foot = () => d.text(15, 292, d.fit(`${named(i)}, ${J.name}. ${today()}`, 8, false, 145), 8, { color: gray });
    if (!first) d.page();
    first = false;
    d.text(15, 20, d.fit(`Guía de armado: ${s.name}`, 18, true, 180), 18, { b: true });
    d.text(
      15,
      27,
      d.fit(
        `${J.mon.pl.length > 1 ? codes(i).join(', ') + '. ' : ''}${E.x1 - E.x0} × ${E.y1 + r.lg} × ${Math.round(E.d)} mm${s.pat ? ', con patas' : ''}.${s.q > 1 ? ` Armar ${s.q} iguales.` : ''} Secuencia: ${MODES[seqOf(s)][0].toLowerCase()}.`,
        11,
        false,
        180
      ),
      11,
      { color: gray }
    );
    pic(shot(i, -1, 900, 600), 30, 32, 150);
    let y = 139;
    const hs = [
        `unos ${h.screw} tornillos`,
        ...Object.entries(h.ht).map(([k, n]) => {
          const [a, m] = k.split('|');
          return `${n} bisagras ${HG(a).name}, ${MOUNT[m][0]}s`;
        }),
        ...Object.entries(h.slide).map(
          ([l, n]) => `${n} par${n > 1 ? 'es' : ''} de correderas de ${l} mm${s.sc === 'y' ? ' con cierre suave' : ''}`
        ),
        h.leg && `${h.leg} patas de ${s.ph} mm`,
        h.ls && `${h.ls} tornillos para las patas`,
        s.sk && `una tarja de ${s.skw} × ${s.skd} mm${s.skf ? ' con llave' : ''}, cespol, desagüe y silicón`,
        h.pin && `${h.pin} soportes de repisa`,
        h.pull && `${h.pull} agarradera${h.pull > 1 ? 's' : ''}`,
        h.push && `${h.push} pulsador${h.push > 1 ? 'es' : ''}`,
        h.lift && `${h.lift} pistón o elevador`,
        h.stay && `${h.stay} compás con freno`,
        h.rod && `${h.rod} barra con soportes`
      ].filter(Boolean),
      hl = d.wrap(`Herrajes por mueble: ${hs.join(', ')}.`, 10, 180);
    for (const l of hl) {
      d.text(15, y, l, 10);
      y += 4.8;
    }
    y += 4;
    const col = [15, 32, 118, 140, 195],
      head = () => {
        d.text(col[0], y, 'N.º', 9, { color: gray });
        d.text(col[1], y, 'Pieza', 9, { color: gray });
        d.text(col[3], y, 'Cantidad', 9, { align: 'r', color: gray });
        d.text(col[4], y, 'Largo × ancho', 9, { align: 'r', color: gray });
        y += 2;
        d.line(15, y, 195, y, 0.3);
        y += 5;
      };
    head();
    for (const p of ids.values()) {
      if (y > 276) {
        foot();
        d.page();
        y = 20;
        head();
      }
      d.text(col[0], y, String(p.id), 11, { b: true });
      d.text(col[1], y, p.name, 10.5);
      d.text(col[3], y, String(p.q / s.q), 10.5, { align: 'r' });
      d.text(col[4], y, `${mm(p.cL)} × ${mm(p.cA)}`, 10.5, { b: true, align: 'r' });
      d.line(15, y + 2, 195, y + 2, 0.1, '#c9cddd');
      y += 6;
    }
    foot();
    if (seqOf(s) === 'free') {
      // sin orden: el interior con números y una lista para marcar
      const U = unitsOf(s, r);
      d.page();
      d.text(15, 20, 'Interior, sin puertas ni frentes', 13, { b: true });
      pic(shot(i, -1, 900, 600, true), 30, 25, 150);
      y = 134;
      d.text(15, y, 'Marca lo que vas colocando', 13, { b: true });
      y += 8;
      for (const u of U) {
        if (y > 280) {
          foot();
          d.page();
          y = 20;
        }
        d.rect(15, y - 3.6, 4.4, 4.4, { stroke: '#141a33', lw: 0.3 });
        d.text(24, y, u.ks.map(k => ids.get(k).id).join(', '), 11, { b: true });
        d.text(52, y, u.name + (u.at ? `, ${u.at}` : ''), 10.5);
        y += 6.6;
      }
      foot();
    }
    const pc = st => st.un.length || st.box;
    let slot = 3;
    A.forEach((st, n) => {
      // tres pasos por hoja, y más alto si el texto es largo
      const tx = st.tx.map(t => d.wrap(t, 9.5, pc(st) ? 76 : 180)),
        need = Math.max(pc(st) ? 70 : 0, 14 + tx.reduce((a, t) => a + t.length * 4.3 + 1.6, 0) + (pc(st) ? 12 : 0));
      if (slot === 3 || y + need > 280) {
        if (n) foot();
        d.page();
        y = 15;
        slot = 0;
      }
      d.text(15, y + 5, `${n + 1}. ${st.t}`, 13, { b: true });
      const top = y + 9;
      if (pc(st)) pic(shot(i, n, 760, 560), 15, top, 94);
      let yy = top + 4;
      const X = pc(st) ? 115 : 15;
      for (const t of tx) {
        for (const l of t) {
          d.text(X, yy, l, 9.5);
          yy += 4.3;
        }
        yy += 1.6;
      }
      if (pc(st)) {
        const c = new Map();
        for (const b of r.boxes) if (b.k && inS(st, b)) c.set(b.k, (c.get(b.k) || 0) + 1);
        if (c.size)
          for (const l of d.wrap('Piezas: ' + [...c].map(([k, q]) => `n.º ${ids.get(k).id} (${q})`).join(', '), 9.5, 76)) {
            d.text(X, yy + 1, l, 9.5, { b: true });
            yy += 4.3;
          }
      }
      y = Math.max(yy, pc(st) ? top + 70 : 0) + 5;
      if (y < 284) d.line(15, y, 195, y, 0.15, '#c9cddd');
      y += 4;
      slot++;
    });
    foot();
  }
  numP(d, 195, 292);
  return d.bytes();
}
// Dibuja una pared en el PDF; hi = mueble resaltado (los demás quedan en blanco)
function pdfWall(d, w, x, y, W, H, hi) {
  const E = setExt(w),
    k = Math.min(W / E.x1, H / Math.max(E.y1, ...feats(w).map(o => o.y + o.h))),
    X = x + (W - E.x1 * k) / 2,
    Yb = y + H,
    U = onWall(w);
  if (wid(w)) d.rect(X, Yb - E.y1 * k, wid(w) * k, E.y1 * k, { fill: '#f1f2f8' });
  if (!hi)
    for (const f of feats(w)) {
      feat2(f, (a, b, ww, h, c) => {
        d.rect(X + a * k, Yb - (b + h) * k, ww * k, h * k, { fill: c.slice(0, 7), stroke: '#565d78', lw: 0.1 });
        return '';
      });
    }
  for (const u of U) {
    const dx = u.p.x - u.E.x0,
      rc = (b, c, lw = 0.1) =>
        d.rect(X + (b.x + dx) * k, Yb - (b.y + u.p.y + u.r.lg + b.h) * k, b.w * k, b.h * k, { fill: c, stroke: '#141a33', lw });
    if (hi) {
      rc({ x: u.E.x0, y: -u.r.lg, w: u.w, h: u.h }, u.p === hi ? '#ffd23f' : '#ffffff', 0.25);
      continue;
    }
    for (const b of u.r.legs) rc(b, LEGC);
    rc({ x: 0, y: 0, w: u.s.W, h: u.s.H }, '#8d8f99');
    u.r.boxes
      .filter(b => b.mat === 'b' && b.slide === undefined)
      .sort((a, b) => a.z + a.d - b.z - b.d)
      .forEach(b => rc(b, M(u.s.cb).color));
    xpF(u.r, false, b => rc(b, M(b.cm).color));
    for (const b of u.r.boxes) if (b.mat === 'l') rc(b, FCL(u.s, b).color);
    for (const b of u.r.boxes)
      if (b.mat === 'f') {
        rc(b, M(u.s.cf).color);
        if (!b.nopull) rc(handle(b, u.s.H), dark(M(u.s.cf).color) ? '#e9e9ec' : '#22252e', 0.05);
      }
    xpF(u.r, true, b => rc(b, M(b.cm).color));
  }
  if (!hi)
    for (const t of tops())
      if (t.w === w) {
        const C = J.mon.ct,
          rc = (a, b, W, H) => d.rect(X + a * k, Yb - (b + H) * k, W * k, H * k, { fill: C.c, stroke: '#141a33', lw: 0.15 });
        rc(t.x, t.y, t.l, C.th);
        if (C.bs) rc(t.bx, t.y + C.th, t.be - t.bx, C.bs);
      }
  return { X, Yb, k, E, U };
}
// Hoja para pedir la cubierta: cada pieza vista desde arriba, con la pared del lado de arriba
function topPdf(d) {
  const T = tops(),
    C = J.mon.ct,
    gray = '#565d78';
  if (!T.length) return;
  const head = () => {
    d.page();
    d.text(12, 14, 'Cubierta', 16, { b: true });
    d.text(285, 14, today(), 10, { align: 'r' });
    d.text(
      12,
      20,
      d.fit(
        `${C.n}, ${C.th} mm de grueso. ${ctM(topMm(T))} en total. Medidas en mm, vistas desde arriba, con la pared arriba.`,
        10,
        true,
        270
      ),
      10,
      { b: true }
    );
    d.text(
      12,
      25,
      'Confirma las medidas en el lugar, con los muebles ya fijos y nivelados. Usa la plantilla de la tarja para su hueco.',
      9.5,
      { color: gray }
    );
  };
  const s = Math.min(230 / Math.max(...T.map(t => t.l)), 42 / Math.max(...T.map(t => t.d)));
  let y = 0;
  head();
  y = 36;
  T.forEach((t, i) => {
    const h = t.d * s;
    if (y + h + 22 > 198) {
      head();
      y = 36;
    }
    const X = 30;
    d.text(12, y + 4, topC(i), 20, { b: true });
    d.text(
      X,
      y,
      d.fit(
        `${J.mon.walls[t.w].name}, sobre ${joinY(t.U.map(u => code(u.p)))}, a ${Math.round(t.y)} mm del piso`,
        9.5,
        false,
        230
      ),
      9.5,
      { color: gray }
    );
    const Y = y + 3;
    d.rect(X, Y, t.l * s, h, { fill: '#f1f2f8', stroke: '#141a33', lw: 0.4 });
    d.line(X, Y, X + t.l * s, Y, 1.2);
    for (const o of t.ho) {
      d.rect(X + (o.x - t.x) * s, Y + o.z * s, o.w * s, o.d * s, { fill: '#ffffff', stroke: '#141a33', lw: 0.3 });
      const cx = X + (o.x - t.x + o.w / 2) * s;
      d.text(cx, Y + (o.z + o.d / 2) * s + 1, `${Math.round(o.w)} × ${Math.round(o.d)}`, 8, { align: 'c' });
    }
    d.text(X + (t.l * s) / 2, Y + h + 5, String(t.l), 11, { b: true, align: 'c' });
    d.text(X + t.l * s + 3, Y + h / 2 + 1.5, String(t.d), 11, { b: true });
    const n = [
      ...t.ho.map(
        o =>
          `Hueco de la tarja de ${code(o.u.p)}: a ${Math.round(o.x - t.x)} del lado izquierdo y ${Math.round(t.d - o.z - o.d)} del frente`
      ),
      t.j && `Se une en la esquina con la pieza ${topC(T.indexOf(t.j))}`,
      C.bs && `Zoclo de ${Math.round(t.be - t.bx)} × ${C.bs}`
    ]
      .filter(Boolean)
      .join('. ');
    d.text(X, Y + h + 10, d.fit(n && n + '.', 9.5, false, 250), 9.5);
    y = Y + h + 22;
  });
}
function guidePdf() {
  const d = new Pdf(297, 210);
  let first = true,
    gray = '#565d78';
  if (isLU()) {
    // planta de todo el lugar
    first = false;
    d.text(12, 14, 'Planta del lugar', 16, { b: true });
    d.text(285, 14, today(), 10, { align: 'r' });
    d.text(
      12,
      20,
      d.fit(
        `${J.name}. Medidas en mm, visto desde arriba. Los colgados van con línea de rayas y su número junto a la pared.`,
        9.5,
        false,
        270
      ),
      9.5,
      { color: gray }
    );
    const P = planO(),
      k = Math.min(245 / (P.x1 - P.x0), 160 / (P.z1 - P.z0)),
      X0 = (297 - (P.x1 - P.x0) * k) / 2,
      px = x => X0 + (x - P.x0) * k,
      pz = z => 34 + (z - P.z0) * k,
      rc = (q, o) => d.rect(px(q.x), pz(q.z), q.w * k, q.d * k, o),
      used = [];
    for (const q of P.res) rc(q, { stroke: '#8a90a8', lw: 0.2 });
    for (const u of P.units)
      if (!u.hung) {
        rc(u, { fill: '#dfe5f8', stroke: '#141a33', lw: 0.35 });
        if (u.sk) rc(u.sk, { fill: '#c3c8d0', stroke: '#141a33', lw: 0.2 });
      }
    for (const u of P.units) if (u.hung) rc(u, { stroke: '#565d78', lw: 0.25, dash: true });
    for (const q of P.fill) rc(q, { fill: '#ffd23f', stroke: '#141a33', lw: 0.15 });
    for (const q of P.tops) rc(q, { stroke: '#141a33', lw: 0.7 });
    for (const f of P.fe)
      if (f.o.d > 100) {
        rc(f, { fill: '#c3c8d0', stroke: '#141a33', lw: 0.25 });
        d.text(px(f.x + f.w / 2), pz(f.z + f.d / 2) + 1.5, FT[f.o.t].n, 8, { align: 'c' });
      }
    for (const w of P.walls) {
      rc(w, { fill: '#141a33' });
      const t = `${J.mon.walls[w.k].name}: ${w.len}`,
        v = w.d > w.w;
      d.text(
        v ? (w.x <= P.x0 + 1 ? px(w.x) - 3 : px(w.x + w.w) + 3) : px(w.x + w.w / 2),
        v ? pz(w.z + w.d / 2) : pz(w.z) - 3,
        t,
        11,
        { b: true, align: v ? (w.x <= P.x0 + 1 ? 'r' : 'l') : 'c' }
      );
    }
    for (const f of P.fe)
      if (!(f.o.d > 100))
        rc(f, { fill: f.o.t === 'ven' ? '#a9d3f5' : f.o.t === 'pue' ? '#ffffff' : '#ffd23f', stroke: '#141a33', lw: 0.15 });
    for (const u of P.units) {
      const a = u.at((u.up ? 7 : 4.5) / k),
        [x, y] = spot(used, px(a[0]), pz(a[2]), 10, 5, u.up);
      d.text(x, y + 1.5, code(u.u.p), 11, { b: !u.hung, align: 'c' });
    }
  }
  J.mon.walls.forEach((w, i) => {
    if (!onWall(i).length) return;
    if (!first) d.page();
    first = false;
    d.text(12, 14, d.fit(`Guía de montaje: ${w.name}`, 16, true, 190), 16, { b: true });
    d.text(285, 14, today(), 10, { align: 'r' });
    d.text(
      12,
      20,
      d.fit(`${J.name}${J.client ? `, ${J.client.split('\n')[0]}` : ''}. Medidas en mm, vista de frente.`, 9.5, false, 270),
      9.5,
      { color: gray }
    );
    const g = pdfWall(d, i, 24, 27, 249, 92),
      { X, Yb, k, E, U } = g;
    d.line(X - 4, Yb, X + E.x1 * k + 4, Yb, 0.5);
    for (const u of U) {
      const t = code(u.p),
        cx = X + (u.p.x + u.w / 2) * k,
        cy = Yb - (u.p.y + u.h / 2) * k,
        s = Math.max(8, Math.min(20, u.w * k * 1.1, u.h * k * 1.6)),
        tw = d.width(t, s, true) + 3,
        th = s * 0.42 + 1.6;
      d.rect(cx - tw / 2, cy - th / 2, tw, th, { fill: '#ffd23f', stroke: '#141a33', lw: 0.25 });
      d.text(cx, cy + s * 0.125, t, s, { b: true, align: 'c' });
    }
    for (const [a, b, h] of floorRow(U, E.x1)) {
      const c = h ? '#8a90a8' : '#141a33';
      d.line(X + a * k, Yb + 4, X + b * k, Yb + 4, 0.25, c);
      for (const v of [a, b]) d.line(X + v * k, Yb + 2.5, X + v * k, Yb + 5.5, 0.25);
      const t = String(Math.round(b - a));
      if ((b - a) * k > d.width(t, 9) + 1) d.text(X + ((a + b) / 2) * k, Yb + 9, t, 9, { align: 'c', color: c });
    }
    d.text(X + (E.x1 * k) / 2, Yb + 14, `Total ${Math.round(E.x1)}`, 10, { b: true, align: 'c' });
    for (const v of [...new Set(U.filter(u => u.p.y >= 1).map(u => Math.round(u.p.y)))]) {
      d.line(X - 6, Yb - v * k, X, Yb - v * k, 0.25);
      d.text(X - 7, Yb - v * k + 1.2, String(v), 9, { align: 'r' });
    }
    let y = 143;
    const head = () => {
      [
        [12, 'Mueble'],
        [78, 'Nombre'],
        [150, 'Ancho × alto × fondo'],
        [206, 'Desde izq.'],
        [232, 'Desde piso'],
        [258, 'Peso aprox.']
      ].forEach(([x, t]) => d.text(x === 12 ? 12 : x - 46, y, x === 12 ? 'N.º' : t, 9, { color: gray }));
      d.text(285, y, 'Colocado', 9, { align: 'r', color: gray });
      y += 2;
      d.line(12, y, 285, y, 0.3);
      y += 6;
    };
    head();
    for (const u of byPlace(U)) {
      if (y > 196) {
        d.page();
        y = 20;
        head();
      }
      d.text(12, y, code(u.p), 13, { b: true });
      d.text(32, y, d.fit(u.s.name, 11, false, 68), 11);
      d.text(104, y, `${u.w} × ${u.h} × ${Math.round(u.d)}`, 11);
      d.text(160, y, String(Math.round(u.p.x)), 12, { b: true });
      d.text(186, y, u.p.y < 1 ? 'Al piso' : String(Math.round(u.p.y)), 12, { b: true });
      d.text(212, y, `${weight(u)} kg`, 11);
      d.rect(276, y - 4, 5, 5, { stroke: '#141a33', lw: 0.3 });
      d.line(12, y + 3, 285, y + 3, 0.1, '#c9cddd');
      y += 8.5;
    }
    if (U.some(u => u.p.y >= 1)) {
      if (y > 204) {
        d.page();
        y = 20;
      }
      d.text(
        12,
        Math.min(205, y + 1),
        'Muebles colgados: usar anclajes para el tipo de muro y para el peso del mueble cargado. El peso indicado es vacío y sin herrajes.',
        9,
        { color: gray }
      );
    }
  });
  if (J.mon.pl.length > 1) {
    // orden de instalación y uniones
    let y = 0;
    const wrap = (t, w) => {
        const L = [];
        let l = '';
        for (const p of t.split(' ')) {
          if (l && d.width(l + ' ' + p, 10.5) > w) {
            L.push(l);
            l = p;
          } else l = l ? l + ' ' + p : p;
        }
        L.push(l);
        return L;
      },
      head = () => {
        d.page();
        d.text(12, 16, 'Orden de instalación', 16, { b: true });
        d.text(285, 16, `${J.name}. ${EMODES[eMode()][0]}`, 10, { align: 'r', color: gray });
        y = 28;
      };
    head();
    setSteps().forEach((s, i) => {
      const L = s.tx.flatMap(t => wrap(t, 250)),
        h = 7 + L.length * 5 + 4;
      if (y + h > 200) head();
      d.rect(12, y - 4, 5, 5, { stroke: '#141a33', lw: 0.3 });
      d.text(21, y, `${i + 1}. ${s.t}`, 12, { b: true });
      y += 6;
      for (const l of L) {
        d.text(21, y, l, 10.5);
        y += 5;
      }
      y += 4;
    });
  }
  topPdf(d);
  numP(d, 285, 206, d.fit(J.name, 10, true, 40) + '   ');
  return d.bytes();
}
function tagsPdf() {
  // ocho rótulos de 105 × 74 por hoja A4
  const d = new Pdf();
  let i = 0;
  J.mon.walls.forEach((w, wi) => {
    for (const u of byPlace(onWall(wi))) {
      const n = i++ % 8;
      if (i > 1 && !n) d.page();
      const x = (n % 2) * 105,
        y = Math.floor(n / 2) * 74;
      ((d.cells ??= [])[d.pages.length - 1] ??= []).push({ x, y, w: 105, h: 74 });
      d.rect(x, y, 105, 74, { stroke: '#c9cddd', lw: 0.15 });
      d.text(x + 7, y + 22, code(u.p), 46, { b: true });
      d.text(x + 98, y + 12, d.fit(w.name, 12, true, 45), 12, { b: true, align: 'r' });
      d.text(x + 98, y + 18, d.fit(J.name, 9, false, 45), 9, { align: 'r', color: '#565d78' });
      d.text(x + 7, y + 31, d.fit(u.s.name, 13, true, 91), 13, { b: true });
      d.text(
        x + 7,
        y + 37,
        `${Math.round(u.p.x)} mm desde la izquierda, ${u.p.y < 1 ? 'en el piso' : `a ${Math.round(u.p.y)} mm del piso`}`,
        10
      );
      d.text(x + 7, y + 42, `${u.w} × ${u.h} × ${Math.round(u.d)} mm, unos ${weight(u)} kg`, 9, { color: '#565d78' });
      const g = pdfWall(d, wi, x + 7, y + 46, 91, 22, u.p);
      d.line(x + 7, g.Yb, x + 98, g.Yb, 0.3);
    }
  });
  return d.bytes();
}
function quotePdf() {
  const { Q, C } = plan(),
    b = G.biz,
    d = new Pdf(),
    L = 18,
    Rr = 192,
    gray = '#565d78';
  let y = 18;
  if (b.logo) {
    const k = Math.min(48 / b.logo.w, 22 / b.logo.h);
    d.image(b.logo.d, b.logo.w, b.logo.h, L, y - 4, b.logo.w * k, b.logo.h * k);
  }
  const tx = b.logo ? L + 54 : L;
  d.text(tx, y + 2, d.fit(b.name || 'Presupuesto', 15, true, 70), 15, { b: true });
  let yy = y + 7;
  for (const l of d.wrap(b.info, 9, 70).slice(0, 5)) {
    if (l) d.text(tx, yy, l, 9, { color: gray });
    yy += 4;
  }
  d.text(Rr, y + 2, b.name ? 'Presupuesto' : '', 15, { b: true, align: 'r' });
  let y2 = y + 8;
  for (const l of [J.num && `N.º ${J.num}`, today(), `Válido por ${b.valid} días`].filter(Boolean)) {
    d.text(Rr, y2, d.fit(l, 9.5, false, 60), 9.5, { align: 'r' });
    y2 += 4.6;
  }
  y = Math.max(yy, y2, y + 24) + 6;
  if (J.client) {
    d.text(L, y, 'Cliente', 9, { color: gray });
    y += 5;
    for (const l of d.wrap(J.client, 11, 170).slice(0, 4)) {
      d.text(L, y, l, 11);
      y += 5;
    }
    y += 2;
  }
  d.text(L, y + 3, d.fit(J.name, 13, true, 170), 13, { b: true });
  y += 8;
  J.items.forEach((s, i) => {
    if (y > 232) {
      d.page();
      y = 20;
    }
    d.line(L, y, Rr, y, 0.2, '#c9cddd');
    const bx = Q.items[i].boxes,
      E = Q.items[i].ext,
      lg = Q.items[i].lg,
      k = Math.min(44 / (E.x1 - E.x0), 36 / (E.y1 + lg)),
      X = L + (44 - (E.x1 - E.x0) * k) / 2 - E.x0 * k,
      Yb = y + 40 - lg * k,
      rc = (o, c) => d.rect(X + o.x * k, Yb - (o.y + o.h) * k, o.w * k, o.h * k, { fill: c, stroke: '#141a33', lw: 0.1 }),
      cb = M(s.cb).color,
      cf = M(s.cf).color;
    Q.items[i].legs.forEach(o => rc(o, LEGC));
    d.rect(X, Yb - s.H * k, s.W * k, s.H * k, { fill: '#8d8f99' });
    bx.filter(o => o.mat === 'b' && o.slide === undefined)
      .sort((p, q) => p.z + p.d - q.z - q.d)
      .forEach(o => rc(o, cb));
    xpF(Q.items[i], false, o => rc(o, M(o.cm).color));
    bx.filter(o => o.mat === 'l').forEach(o => rc(o, FCL(s, o).color));
    bx.filter(o => o.mat === 'f').forEach(o => {
      rc(o, cf);
      if (o.nopull) return;
      const h = handle(o, s.H);
      d.rect(X + h.x * k, Yb - (h.y + h.h) * k, Math.max(0.35, h.w * k), Math.max(0.35, h.h * k), {
        fill: dark(cf) ? '#e9e9ec' : '#22252e'
      });
    });
    xpF(Q.items[i], true, o => rc(o, M(o.cm).color));
    const zs = s.cols.flatMap(c => c.zones),
      sm = f => zs.reduce((a, q) => a + f(q), 0),
      nd = sm(q => (q.k === 'door' ? q.d : 0)),
      nc = sm(q => (q.k === 'drawer' ? (q.ff ? 0 : q.n) : q.k === 'door' ? q.i : 0)),
      ns = sm(q => (q.k === 'drawer' ? 0 : q.s)),
      nb = sm(q => (q.k !== 'drawer' && q.rod ? 1 : 0)),
      pl = (n, a, p) => n && `${n} ${n > 1 ? p : a}`;
    d.text(68, y + 9, d.fit(s.name, 12, true, 78), 12, { b: true });
    const inf = [
      `${s.q > 1 ? `${s.q} unidades, ` : ''}${E.x1 - E.x0} × ${E.y1 + lg} × ${s.D + (isIn(s) || (!nd && !zs.some(q => q.k === 'drawer')) ? 0 : s.t)} mm (ancho, alto, fondo)`,
      `Melamina de ${s.t} mm: ${M(s.cb).name}${s.cf !== s.cb && bx.some(o => o.mat === 'f') ? `, frentes en ${M(s.cf).name}` : ''}`,
      [
        pl(nd, 'puerta', 'puertas') &&
          pl(nd, 'puerta', 'puertas') + (zs.filter(q => q.k === 'door').every(q => doorH(s, q).soft) ? ' con cierre suave' : ''),
        pl(nc, 'cajón', 'cajones'),
        pl(ns, 'repisa móvil', 'repisas móviles'),
        pl(nb, 'barra para colgar', 'barras para colgar'),
        s.sk &&
          (s.skp
            ? `tarja de ${s.skw} × ${s.skd} mm${s.skf ? ' con llave' : ''}`
            : `preparado para tarja de ${s.skw} × ${s.skd} mm, no incluida`),
        s.xp?.length && `${s.xp.length} pieza${s.xp.length > 1 ? 's' : ''} a medida`,
        (L =>
          L.length > 1
            ? `se abre con ${joinY(L.map(k => ({ g: 'hueco para la mano', p: 'pulsador' })[k] || 'agarraderas'))}`
            : { g: 'sin agarraderas, con hueco para la mano', p: 'sin agarraderas, se abre al empujar' }[L[0] ?? s.hs])([
          ...new Set(zs.filter(q => q.k !== 'open' && !q.ff).map(q => opOf(s, q)))
        ]),
        (s.ll || s.lr || s.lt || lbOn(s)) && 'forro exterior' + ((s.cl || s.cf) !== s.cf ? ` en ${M(s.cl).name}` : '')
      ]
        .filter(Boolean)
        .join(', ')
    ];
    let yl = y + 15;
    for (const t of inf)
      for (const l of t ? d.wrap(t, 9.5, 86) : []) {
        d.text(68, yl, l, 9.5, { color: gray });
        yl += 4.6;
      }
    d.text(Rr, y + 9, money(C.rows[i].sale), 12, { b: true, align: 'r' });
    y += 44;
  });
  if (y > 235) {
    d.page();
    y = 20;
  }
  d.line(L, y, Rr, y, 0.2, '#c9cddd');
  y += 7;
  const row = (t, v, o = {}) => {
    d.text(130, y, t, o.s || 10.5, { b: o.b });
    d.text(Rr, y, money(v), o.s || 10.5, { b: o.b, align: 'r' });
    y += o.s ? 9 : 6;
  };
  if (J.mon?.ct?.mm) {
    const c = J.mon.ct;
    d.text(
      L,
      y,
      d.fit(`Cubierta de ${c.n}, ${c.th} mm, ${ctM(c.mm)}${c.bs ? `, con zoclo de ${c.bs} mm` : ''}`, 10.5, false, 135),
      10.5
    );
    d.text(Rr, y, C.top.sale ? money(C.top.sale) : 'No incluida', 10.5, { align: 'r' });
    y += 8;
  }
  if (J.extra) {
    d.text(L, y, 'Transporte e instalación', 10.5);
    d.text(Rr, y, money(J.extra), 10.5, { align: 'r' });
    y += 8;
  }
  if (b.tax) {
    row('Subtotal', C.sub);
    row(`${b.taxn} ${fmt(b.tax, b.tax % 1 ? 1 : 0)} %`, C.tax);
    y += 2;
  }
  row('Total', C.total, { b: true, s: 15 });
  if (b.terms) {
    y += 4;
    const ls = d.wrap(b.terms, 9.5, 174);
    if (y + 8 + ls.length * 4.6 > 285) {
      d.page();
      y = 20;
    }
    d.text(L, y, 'Condiciones', 10.5, { b: true });
    y += 5.5;
    for (const l of ls) {
      d.text(L, y, l, 9.5);
      y += 4.6;
    }
  }
  return d.bytes();
}
