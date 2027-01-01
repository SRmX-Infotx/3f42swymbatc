// Pestaña Cortes: lista de piezas, tableros, veta y orden de cortes. El acomodo en los tableros se calcula en modelo.js.

// ---------- Cortes ----------
const edges = p => {
  const a = [p.el && `${p.el} largo${p.el > 1 ? 's' : ''}`, p.ea && `${p.ea} ancho${p.ea > 1 ? 's' : ''}`].filter(Boolean);
  return (
    (p.el === 2 && p.ea === 2 ? 'canto en los 4 lados' : a.length ? 'canto en ' + a.join(' y ') : 'sin canto') +
    (p.nt ? `, ${p.nt}` : '')
  );
};
function pCuts() {
  const { Q, P } = plan(),
    many = J.items.length > 1,
    np = Q.parts.reduce((a, p) => a + p.q, 0);
  if (cs === 'e')
    return (
      subC() +
      `<h2>${np} etiquetas</h2>${
        canSave()
          ? `<p class="mut">Una por pieza, con su número, medidas y lados con canto.</p>${seg(
              'lab',
              [
                ['a4', 'Hoja A4, 24 de 70 × 37'],
                ['roll', 'Rollo de 80 × 50']
              ],
              lab
            )}<div class="row">${btn('labels', `Ver ${np} etiquetas (PDF)`, '', 'class="big"')}</div>`
          : noSave
      }${say()}${nxt('Siguiente: armar el mueble', 'tab', 'm')}`
    );
  return (
    subC() +
    `<h2>${np} piezas</h2>${warns(Q.items.length > 1 ? Q.items : [R])}<p class="mut">Medidas en mm. En las melaminas con veta, el largo de la pieza va siempre con ella. ${G.cut.canto ? `Ya descuentan el canto de ${mm(G.cut.canto)} mm.` : 'No descuentan el canto.'}</p>
  <div class="row">${btn('copy', 'Copiar lista')}${canSave() ? btn('csv', 'Descargar CSV') : ''}</div>
  ${say()}
  ${P.map(
    (g, gi) =>
      `<h2 id="cutg${gi}">${esc(nameOf(g))}</h2>${vetaQ(g)}<table><thead><tr><th>N.º</th><th>Pieza</th><th class="n">Cant.</th><th class="n">Largo × ancho</th></tr></thead><tbody>${Q.parts
        .filter(p => p.mat === g.mat && p.th === g.th)
        .map(
          p =>
            `<tr data-a="cvp" data-v="${p.id}"${cpk === p.id && bigCut() ? ' class="on"' : ''}><td><button class="pid" data-a="cvp" data-v="${p.id}" aria-label="Ver la pieza ${p.id} en el tablero">${p.id}</button></td><td>${p.name}<small>${many || J.mon.pl.length > 1 ? esc(named(p.it)) + ', ' : ''}${edges(p)}${vetaM(g) ? `, veta ${vetaP(Q, p)}` : ''}</small></td><td class="n">${p.q}</td><td class="n"><b>${mm(p.cL)} × ${mm(p.cA)}</b></td></tr>`
        )
        .join('')}</tbody></table>`
  ).join('')}${recHTML()}<div id="drill">${drillHTML(Q)}</div>${nxt('Siguiente: plano de corte', 'cs', 't')}`
  );
}
// Hojas iguales de cada mueble, con las alturas de sus bisagras
const sideOf = o =>
    o.dir === 'up'
      ? 'se abre hacia arriba, bisagras en el borde superior'
      : o.dir === 'down'
        ? 'se abre hacia abajo, bisagras en el borde inferior'
        : `bisagras a la ${o.left ? 'izquierda' : 'derecha'}`,
  fromOf = o => (o.dir === 'side' ? '' : ' desde la izquierda');
function drillRows(Q) {
  const L = [];
  Q.items.forEach((R, it) =>
    R.doors.forEach(o => {
      const k = [it, o.dir, o.L, o.A, o.hg, o.mt, o.left, o.pos].join('|'),
        r = L.find(x => x.k === k);
      r
        ? (r.n += J.items[it].q)
        : L.push({
            ...o,
            k,
            it,
            n: J.items[it].q,
            id: Q.parts.find(p => p.it === it && p.name === o.pn[0] && p.L === o.pn[1] && p.A === o.pn[2])?.id
          });
    })
  );
  return L;
}
const drillHTML = Q => {
  const L = drillRows(Q);
  return L.length
    ? `<h2>Perforado de puertas</h2><p class="mut">Del borde inferior de la hoja al centro de la cazoleta. En las que abren hacia arriba o abajo, desde el borde izquierdo, vista de frente. La distancia al borde de las bisagras depende del modelo: usa la de la ficha.</p><table><thead><tr><th>N.º</th><th>Hoja</th><th class="n">Cant.</th></tr></thead><tbody>${L.map(o => `<tr><td>${o.id}</td><td>${o.L} × ${o.A}, ${sideOf(o)}<small>${J.items.length > 1 ? esc(named(o.it)) + '. ' : ''}${esc(HG(o.hg).name)}, ${MOUNT[o.mt][0]}, Ø${HG(o.hg).cup}</small><b>A ${joinY(o.pos)} mm${fromOf(o)}</b></td><td class="n">${o.n}</td></tr>`).join('')}</tbody></table>`
    : '';
};
// ---------- Veta ----------
const vetaM = g => g.mat !== 'fondo' && M(g.mat).veta;
// Cómo se ve la veta de una pieza ya puesta en el mueble. El largo de corte siempre va con ella
const vetaP = (Q, p) =>
  ({ y: 'vertical', x: 'horizontal', z: 'de frente a fondo' })[Q.items[p.it].boxes.find(b => b.k === p.k)?.g] || 'a lo largo';
// Con textura y sin marcar: puede ser madera (con veta) o un color liso, y de eso depende que se giren las piezas
const vetaQ = g => {
  if (g.mat === 'fondo') return '';
  const m = M(g.mat);
  return m.tex && !m.veta && !m.liso
    ? `<div class="warn vq"><p>¿${esc(m.name)} tiene veta? Ahora está sin veta y sus piezas pueden salir giradas.</p><div class="row">${btn('vetaS', 'Sí, no girar las piezas', m.id)}${btn('vetaN', 'No, es lisa', m.id)}</div></div>`
    : '';
};
const vetaT = g =>
  g.mat === 'fondo'
    ? ''
    : `<p class="vt">${vetaM(g) ? '<svg width="46" height="12" viewBox="0 0 46 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 6h42M7 1.500 2 6l5 4.500M39 1.500 44 6l-5 4.500"/></svg>La veta va a lo largo del tablero. No se gira ninguna pieza.' : 'Sin veta: las piezas se giran para aprovechar mejor el tablero.'}</p>`;
// Relleno del plano: la textura acostada, a su tamaño real, o líneas a lo largo
function vetaDef(g, i, c, ink) {
  const m = M(g.mat),
    k = 'vt' + i;
  return m.tex
    ? `<pattern id="${k}" width="${m.th}" height="${m.tw}" patternUnits="userSpaceOnUse"><image href="${m.tex}" width="${m.tw}" height="${m.th}" preserveAspectRatio="none" transform="translate(${m.th} 0) rotate(90)"/></pattern>`
    : `<pattern id="${k}" width="900" height="150" patternUnits="userSpaceOnUse"><rect width="900" height="150" fill="${c}"/><g fill="none" stroke="${ink}" stroke-opacity=".2" stroke-width="5"><path d="M0 22h900M0 74C220 74 250 58 450 58S680 74 900 74M0 122h900"/></g></pattern>`;
}
// ---------- Orden de cortes ----------
const QKEY = 'taller-melamina-cortes',
  DIRC = { l: 'A lo largo', a: 'A lo ancho' };
let cq = null,
  cqN = {};
try {
  cqN = JSON.parse(localStorage.getItem(QKEY)) || {};
} catch {}
// La marca de por dónde va el corte se guarda con el dibujo del tablero: si el plano cambia, empieza de nuevo
const cqId = s => {
  let h = 7;
  for (const c of JSON.stringify([s.L, s.A, s.put.map(p => [p.id, p.x, p.y, p.l, p.a])])) h = (h * 31 + c.charCodeAt(0)) | 0;
  return 'c' + (h >>> 0).toString(36);
};
const cqSave = (id, n) => {
  delete cqN[id];
  if (n > 0) cqN[id] = n;
  const k = Object.keys(cqN);
  for (const x of k.slice(0, Math.max(0, k.length - 60))) delete cqN[x];
  try {
    localStorage.setItem(QKEY, JSON.stringify(cqN));
  } catch {}
};
const cutQ = s => cutSeq(s, G.cut.kerf),
  pzs = a => {
    const u = [...new Set(a)].sort((p, q) => p - q),
      c = u.map(i => {
        const n = a.filter(x => x === i).length;
        return n > 1 ? `${i} (×${n})` : String(i);
      });
    return `${a.length > 1 ? 'piezas' : 'pieza'} ${c.length > 6 ? c.slice(0, 5).join(', ') + ` y ${c.length - 5} más` : joinY(c)}`;
  };
const whatT = o =>
  !o
    ? ''
    : o.k === 'p'
      ? `la pieza ${o.ids[0]}, ya a su medida`
      : o.k === 'w'
        ? 'desperdicio'
        : o.k === 'r'
          ? `un sobrante de ${mm(o.l)} × ${mm(o.a)}, para guardar`
          : `un trozo con la${o.ids.length > 1 ? 's' : ''} ${pzs(o.ids)}`;
const blkT = b =>
  b.d ? `Trozo de ${mm(b.l)} × ${mm(b.a)}, con la${b.ids.length > 1 ? 's' : ''} ${pzs(b.ids)}` : 'Tablero completo';
// Renglones: los cortes seguidos con la misma medida y el mismo resultado van juntos
const cutRows = b => {
  const R = [];
  for (const c of b.cuts) {
    const o = R[R.length - 1],
      k = c.d + c.m + c.out.k;
    if (o && o.k === k) o.L.push(c);
    else R.push({ k, L: [c] });
  }
  return R.map(({ L }) => {
    const c = L[0],
      z = L[L.length - 1],
      p = L.flatMap(x => (x.out.k === 'p' ? x.out.ids : []));
    return {
      n: L.map(x => x.n),
      d: c.d,
      m: c.m,
      t:
        (p.length
          ? `Sale${p.length > 1 ? 'n' : ''} la${p.length > 1 ? 's' : ''} ${pzs(p)}`
          : c.out.k === 'w'
            ? 'Se quita desperdicio'
            : L.length > 1
              ? `Salen ${L.length} trozos`
              : `Sale ${whatT(c.out)}`) + (z.left && z.left.k !== 'w' ? `. Queda ${whatT(z.left)}` : '')
    };
  });
};
const nR = n => (n.length > 2 ? `${n[0]} a ${n[n.length - 1]}` : n.join(' y '));
// Números de corte sobre el dibujo: al inicio de cada línea, corridos si chocan con otro
function cutTags(q, r) {
  const T = [];
  for (const b of q.blocks)
    for (const c of b.cuts) {
      const h = c.d === 'l',
        len = h ? c.x2 - c.x1 : c.y2 - c.y1;
      let u = Math.min(r * 1.15, len / 2),
        best = null;
      for (; u <= Math.max(len - r * 0.8, len / 2); u += r * 0.7) {
        const x = h ? c.x1 + u : c.x1,
          y = h ? c.y1 : c.y1 + u,
          d = T.reduce((m, t) => Math.min(m, Math.hypot(t.x - x, t.y - y)), 9e9);
        if (!best || d > best.d) best = { x, y, d };
        if (d >= r * 2.02) break;
      }
      T.push({ n: c.n, x: best.x, y: best.y });
    }
  return T;
}
// En un corte corto el número va al lado, para no tapar la línea
const tagAt = (s, c, f) => {
  const h = c.d === 'l',
    X = (c.x1 + c.x2) / 2,
    Y = (c.y1 + c.y2) / 2,
    o = (h ? c.x2 - c.x1 : c.y2 - c.y1) < f * 5 ? f * 1.4 : 0,
    side = (v, m) => (v + o + f > m ? v - o : v + o),
    cl = (v, m) => Math.min(m - f, Math.max(f, v));
  return [cl(h ? X : side(X, s.L), s.L), cl(h ? side(Y, s.A) : Y, s.A)];
};
const cqAt = (gi, si) => cq && cq.g === gi && cq.s === si;
function cutOv(s, gi, si, t = 100) {
  if (!cqAt(gi, si)) return '';
  const q = cutQ(s);
  if (!q) return '';
  const C = q.blocks.flatMap(b => b.cuts.map(c => ({ c, b }))),
    r = Math.max(s.L * 0.021, 34) * (t < 100 ? 0.72 : 1),
    ln = (c, w, col, o = '') =>
      `<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="${col}" stroke-width="${w}" ${o}/>`,
    tag = (x, y, n, f) =>
      `<circle cx="${x}" cy="${y}" r="${f}" fill="#ffd23f" stroke="#141a33" stroke-width="5"/><text x="${x}" y="${y + f * 0.37}" font-size="${f * (n > 99 ? 0.9 : 1.1)}" font-weight="700" text-anchor="middle" fill="#141a33">${n}</text>`;
  if (!cq.n)
    return (
      C.map(({ c }) => ln(c, 10, '#c22a1f')).join('') +
      cutTags(q, r)
        .map(t => tag(t.x, t.y, t.n, r))
        .join('')
    );
  if (cq.n > q.n) return '';
  const { c, b } = C[cq.n - 1],
    h = c.d === 'l',
    e = c.at - G.cut.kerf / 2,
    o = h ? { x: b.x, y: e - c.m, l: b.l, a: c.m } : { x: e - c.m, y: b.y, l: c.m, a: b.a },
    f = r * 1.6;
  if (h) {
    o.x = c.x1;
    o.l = c.x2 - c.x1;
  } else {
    o.y = c.y1;
    o.a = c.y2 - c.y1;
  }
  return `<path d="M0 0H${s.L}V${s.A}H0ZM${b.x} ${b.y}V${b.y + b.a}H${b.x + b.l}V${b.y}Z" fill="#fff" fill-opacity=".78"/><rect x="${o.x}" y="${o.y}" width="${o.l}" height="${o.a}" fill="#ffd23f" fill-opacity=".45"/>${ln(c, 24, '#c22a1f')}${tag(...tagAt(s, c, f), c.n, f)}`;
}
function cutBox(s, gi, si) {
  const q = cutQ(s),
    k = gi + '-' + si;
  if (!q) return s.put.length ? '<p class="mut">Este tablero no necesita más cortes que emparejar los bordes.</p>' : '';
  const id = cqId(s),
    at = cqN[id] || 0;
  if (!cqAt(gi, si))
    return `<div class="row">${btn('cqo', at ? (at > q.n ? `Orden de cortes (${q.n}), terminado` : `Seguir los cortes: vas en el ${at} de ${q.n}`) : `Orden de cortes (${q.n})`, k)}</div>`;
  const pre = q.t
    ? `Antes de empezar, empareja los cuatro bordes: ${mm(q.t)} mm por lado. El tablero queda de ${mm(s.L - 2 * q.t)} × ${mm(s.A - 2 * q.t)}.`
    : 'Es un retazo: revisa que sus bordes estén rectos antes de empezar.';
  if (!cq.n)
    return `<div class="cqb"><p><b>${q.n} cortes, en el orden de los números.</b> ${pre}</p><p class="mut">La medida es la de la parte que sale, ya sin contar el disco. Mide siempre desde un borde recién cortado.</p><div class="row">${btn('cqn', at && at <= q.n ? `Seguir en el corte ${at}` : 'Empezar paso a paso', at && at <= q.n ? at : 1, 'class="pri"')}${btn('cqx', 'Cerrar')}</div>${q.blocks
      .map(
        b =>
          `<h4>${blkT(b)}</h4><ol>${cutRows(b)
            .map(
              r =>
                `<li><button data-a="cqn" data-v="${r.n[0]}"><b>${nR(r.n)}</b><span><b>${DIRC[r.d]}, a ${mm(r.m)} mm</b><small>${r.t}</small></span></button></li>`
            )
            .join('')}</ol>`
      )
      .join('')}</div>`;
  if (cq.n > q.n)
    return `<div class="cqb"><p class="cqt">Tablero terminado</p><p>Hiciste los ${q.n} cortes. Revisa las medidas y marca cada pieza con su número.</p><div class="row">${btn('cqn', 'Anterior', q.n)}${btn('cqx', 'Cerrar', '', 'class="pri"')}</div><div class="row">${btn('cqn', 'Ver todos los cortes', 0)}</div></div>`;
  const L = q.blocks.flatMap(b => b.cuts.map((c, i) => ({ c, b, i }))),
    { c, b, i } = L[cq.n - 1],
    p = i ? b.cuts[i - 1] : null,
    same = p && p.d === c.d && p.m === c.m;
  return `<div class="cqb" aria-live="polite"><p class="mut">Corte ${c.n} de ${q.n}</p><p class="cqt">${DIRC[c.d]}, a ${mm(c.m)} mm</p>${same ? '<p><b>Misma medida que el anterior:</b> no muevas el tope.</p>' : ''}${c.n === 1 ? `<p>${pre}</p>` : i ? `<p>Sigue con el mismo trozo.</p>` : `<p><b>Toma este trozo:</b> ${mm(b.l)} × ${mm(b.a)}, con la${b.ids.length > 1 ? 's' : ''} ${pzs(b.ids)}.</p>`}<p>Sale ${whatT(c.out)}.${c.left ? ` Queda ${whatT(c.left)}.` : ''}</p><div class="cqn">${btn('cqn', 'Anterior', c.n - 1, c.n < 2 ? 'disabled' : '')}${btn('cqn', c.n === q.n ? 'Terminar' : 'Siguiente corte', c.n + 1, 'class="pri"')}</div><div class="row">${btn('cqn', 'Ver todos los cortes', 0)}${btn('cqx', 'Cerrar')}</div></div>`;
}
// ---------- Tableros ----------
// Las tres formas de acomodar, con lo que da cada una en este proyecto
const CMS = [
  ['', 'Retazos grandes', 'Junta el sobrante para poder guardarlo'],
  ['c', 'Menos cortes', 'Los mismos tableros con menos pasadas de sierra'],
  ['s', 'Tiras a lo largo', 'Primero tiras completas y luego los cortes a lo ancho']
];
function cmsH(Q) {
  return `<h3>Cómo acomodar las piezas</h3><div class="cms" role="group" aria-label="Cómo acomodar las piezas">${CMS.map(
    ([v, n, t]) => {
      const o = packSum(planAll(Q, G, v)),
        on = (J.cm || '') === v;
      return `<button data-a="cm" data-v="${v}" aria-pressed="${on}"><b>${n}</b><small>${t}</small><span>${o.n} tablero${o.n === 1 ? '' : 's'}${o.off ? ` y ${o.off} retazo${o.off > 1 ? 's' : ''}` : ''}, ${o.cuts} cortes</span><span>${o.big ? `Sobrante mayor: ${o.big.l} × ${o.big.a}` : 'Sin sobrante para guardar'}</span></button>`;
    }
  ).join('')}</div><p class="mut">Los cortes no cuentan emparejar los bordes del tablero.</p>`;
}
function sheetsHTML(P) {
  const on = bigCut();
  return P.map((g, gi) => {
    const nn = g.sheets.filter(s => !s.off).length,
      no = g.sheets.length - nn;
    let i = 0;
    return (
      `<h2 id="cutg${gi}">${esc(nameOf(g))}: ${nn} tablero${nn === 1 ? '' : 's'}${no ? ` y ${no} retazo${no > 1 ? 's' : ''}` : ''}</h2>${g.bad.length ? `<p style="color:var(--bad)">No caben en el tablero: pieza ${g.bad.join(', ')}. Usa un tablero más grande${g.mat !== 'fondo' && M(g.mat).veta ? ' o cambia el sentido de la veta de ese mueble' : ''}.</p>` : ''}${vetaT(g)}${vetaQ(g)}` +
      g.sheets
        .map((s, si) => {
          const nm = s.off ? 'Retazo' : `Tablero ${++i}`,
            rs = s.rest.length ? `Sobran ${s.rest.map(r => `${r.l} × ${r.a}`).join(', ')}` : '';
          return on
            ? `<div id="cq${gi}-${si}"><button class="shb" data-a="cvs" data-v="${gi}-${si}" aria-pressed="${cvw.g === gi && cvw.s === si}"><b>${nm}</b><span>${mm(s.L)} × ${mm(s.A)}, ${useP(s)}</span>${rs ? `<small>${rs}</small>` : ''}</button>${cutBox(s, gi, si)}</div>`
            : `<p class="mut" id="cq${gi}-${si}">${nm} de ${mm(s.L)} × ${mm(s.A)}: ${useP(s)}${rs ? '. ' + rs : ''}</p>${boardSvg(g, gi, s, si)}${cutBox(s, gi, si)}`;
        })
        .join('')
    );
  }).join('');
}
// Un tablero dibujado. t es el tamaño de letra en mm: menor en la ventana grande, donde caben más datos
function boardSvg(g, gi, s, si, t = 100, cls = 'sh', extra = '') {
  const vt = vetaM(g),
    c = g.mat === 'fondo' ? FONDO : M(g.mat).color,
    ink = dark(c) ? '#fff' : '#141a33',
    id = `${cls}${gi}-${si}`,
    halo = f => (vt ? ` stroke="${c}" stroke-width="${f * 0.28}" paint-order="stroke" stroke-linejoin="round"` : '');
  const tx = p => {
    const X = p.x + p.l / 2,
      Y = p.y + p.a / 2,
      fit = (l, a) => l > t * 5.2 && a > t * 1.9,
      up = !fit(p.l, p.a) && fit(p.a, p.l),
      big = up || fit(p.l, p.a),
      f = Math.min(t, p.a * 0.8, p.l * 0.4);
    return `<g${up ? ` transform="rotate(-90 ${X} ${Y})"` : ''}><text x="${X}" y="${Y + (big ? -t * 0.08 : f * 0.35)}" font-size="${big ? t : f}" font-weight="700" text-anchor="middle" fill="${ink}"${halo(big ? t : f)}>${p.id}</text>${big ? `<text x="${X}" y="${Y + t * 0.78}" font-size="${t * 0.74}" text-anchor="middle" fill="${ink}"${halo(t * 0.74)}>${mm(p.l)} × ${mm(p.a)}</text>` : ''}</g>`;
  };
  return `<svg class="${cls}" viewBox="0 0 ${s.L} ${s.A}" role="img" aria-label="Plano de corte${vt ? ', con la veta a lo largo' : ''}">${vt ? `<defs>${vetaDef(g, id, c, ink)}</defs>` : ''}${s.put.map(p => `<rect data-p="${p.id}" x="${p.x}" y="${p.y}" width="${p.l}" height="${p.a}" fill="${vt ? `url(#vt${id})` : c}" stroke="#141a33" stroke-width="5"/>${tx(p)}`).join('')}${s.rest.map(r => `<rect x="${r.x + 6}" y="${r.y + 6}" width="${Math.max(1, r.l - 12)}" height="${Math.max(1, r.a - 12)}" fill="none" stroke="#3558cc" stroke-width="8" stroke-dasharray="40 24"/>`).join('')}${extra}${cutOv(s, gi, si, t)}</svg>`;
}
// ---------- Tablero en la ventana grande ----------
// En Cortes, la ventana del modelo muestra el tablero elegido; el botón 3D vuelve al mueble
let cutOn = true,
  cvw = { g: 0, s: 0 },
  cvK = '',
  cpk = 0,
  cz = { k: 1, x: 0, y: 0 };
// En el teléfono la lista de piezas ocupa toda la pantalla hasta que se toca una
const phone = matchMedia('(max-width:859px)'),
  bigCut = () => cutOn && !wk && (tab === 't' || (tab === 'c' && cs !== 'e' && (!phone.matches || cpk > 0)));
phone.addEventListener('change', () => panel());
const allSh = P => P.flatMap((g, gi) => g.sheets.map((s, si) => ({ g, gi, s, si })));
const shName = (g, si) => {
  const s = g.sheets[si],
    L = g.sheets.filter(x => !x.off === !s.off);
  return `${s.off ? 'retazo' : 'tablero'} ${L.indexOf(s) + 1} de ${L.length}`;
};
const useP = s => `${fmt((s.put.reduce((a, p) => a + p.l * p.a, 0) / s.L / s.A) * 100)} % usado`;
const pieceT = (Q, P, id) => {
  const p = Q.parts.find(p => p.id === id);
  if (!p) return '';
  const on = allSh(P)
      .filter(o => o.s.put.some(q => q.id === id))
      .map(o => shName(o.g, o.si).split(' ')),
    wh = k => {
      const n = on.filter(o => o[0] === k).map(o => o[1]);
      return n.length ? `${n.length > 1 ? `los ${k}s` : `el ${k}`} ${joinY(n)}` : '';
    },
    e0 = edges(p);
  return `<b>Pieza ${id}: ${esc(p.name)}, ${mm(p.cL)} × ${mm(p.cA)}</b><span>${J.items.length > 1 || J.mon.pl.length > 1 ? esc(named(p.it)) + ', ' : ''}${J.items.length > 1 || J.mon.pl.length > 1 ? e0 : e0[0].toUpperCase() + e0.slice(1)}. ${p.q > 1 ? `Son ${p.q}, en ` : 'Va en '}${[wh('tablero'), wh('retazo')].filter(Boolean).join(' y en ')}.</span>`;
};
function cutView() {
  const on = bigCut(),
    el = $('cutv');
  $('cutb').hidden = wk || !(tab === 't' || (tab === 'c' && cs !== 'e' && (!phone.matches || on)));
  $('cutb').setAttribute('aria-pressed', on);
  $('stage').classList.toggle('cut', on);
  document.body.classList.toggle('bcut', on);
  $('view').inert = on;
  $('v3').setAttribute('aria-pressed', is3 && !on);
  if (!on) {
    if (!el.hidden) {
      el.hidden = true;
      $('cutd').replaceChildren();
    }
    return;
  }
  const { Q, P } = plan(),
    A = allSh(P);
  el.hidden = false;
  if (cvK !== J.key) {
    cvK = J.key;
    cvw = { g: 0, s: 0 };
    cpk = 0;
    cz = { k: 1, x: 0, y: 0 };
  }
  if (cq) cvw = { g: cq.g, s: cq.s };
  let i = A.findIndex(o => o.gi === cvw.g && o.si === cvw.s);
  if (i < 0) i = 0;
  const o = A[i];
  $('cutp').disabled = i < 1;
  $('cutn').disabled = i >= A.length - 1;
  if (!o) {
    $('cutm').hidden = true;
    $('cutt').textContent = 'Sin piezas para cortar';
    $('cutd').replaceChildren();
    $('cuti').textContent = '';
    return;
  }
  cvw = { g: o.gi, s: o.si };
  matRow(P);
  const { g, gi, s, si } = o,
    n = cqAt(gi, si) ? cq.n : 0,
    q = n ? cutQ(s) : null,
    pc = cpk && !cq ? cpk : 0;
  $('cutt').innerHTML = `<b>${esc(nameOf(g))}, ${shName(g, si)}</b><span>${mm(s.L)} × ${mm(s.A)}, ${useP(s)}</span>`;
  const mk = pc
    ? s.put
        .filter(p => p.id === pc)
        .map(
          p =>
            `<rect x="${p.x}" y="${p.y}" width="${p.l}" height="${p.a}" fill="#ffd23f" fill-opacity=".5" stroke="#c22a1f" stroke-width="16" pointer-events="none"/>`
        )
        .join('')
    : '';
  $('cutd').innerHTML = boardSvg(g, gi, s, si, $('cutd').clientWidth > 560 ? 62 : 100, 'bsh', mk);
  cutZ();
  const c = q && q.blocks.flatMap(b => b.cuts)[n - 1];
  $('cuti').innerHTML = c
    ? `<b>Corte ${n} de ${q.n}: ${DIRC[c.d].toLowerCase()}, a ${mm(c.m)} mm</b><span>Sale ${whatT(c.out)}.</span>`
    : q
      ? '<b>Tablero terminado</b>'
      : pc
        ? pieceT(Q, P, pc)
        : cq
          ? `<span>Los números son el orden de los cortes.</span>`
          : '<span>Toca una pieza para ver cuál es. Usa dos dedos para acercar.</span>';
}
// Un botón por melamina, con su color, para saltar a sus tableros
function matRow(P) {
  const L = P.map((g, gi) => ({ g, gi, n: g.sheets.length })).filter(o => o.n),
    el = $('cutm');
  el.hidden = L.length < 2;
  const h = el.hidden
    ? ''
    : L.map(({ g, gi, n }) => {
        const m = g.mat === 'fondo' ? null : M(g.mat);
        return `<button data-m="${gi}" aria-pressed="${cvw.g === gi}"><i style="background:${m ? m.color : FONDO}${m?.tex ? ` url('${m.tex}') center/cover` : ''}"></i><b>${esc(nameOf(g))}</b><span>${n} tablero${n > 1 ? 's' : ''}</span></button>`;
      }).join('');
  if (el.dataset.h !== h) {
    const x = el.scrollLeft;
    el.innerHTML = h;
    el.dataset.h = h;
    el.scrollLeft = x;
    const b = el.querySelector('[aria-pressed=true]');
    if (b) {
      const l = b.offsetLeft - el.offsetLeft;
      if (l < el.scrollLeft) el.scrollLeft = l - 12;
      else if (l + b.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollLeft = l + b.offsetWidth - el.clientWidth + 12;
    }
  }
}
// Lleva la lista de la derecha a esa melamina
const toMat = (g, s) => {
  const e = tab === 'c' ? $('cutg' + g) : s ? $(`cq${g}-${s}`) : $('cutg' + g);
  e?.scrollIntoView({ block: 'start' });
};
// En el teléfono, la lista de piezas solo muestra el tablero con una pieza elegida: se elige la primera
const keepP = s => (phone.matches && tab === 'c' ? s?.put[0]?.id || 0 : 0);
function cutZ() {
  const v = $('cutd').firstElementChild;
  if (!v) return;
  const w = $('cutd').clientWidth,
    h = $('cutd').clientHeight;
  cz.k = clamp(cz.k, [1, 8]);
  const mx = w * (cz.k - 1),
    my = h * (cz.k - 1);
  cz.x = clamp(cz.x, [-mx, 0]);
  cz.y = clamp(cz.y, [-my, 0]);
  v.style.transform = `translate(${cz.x}px,${cz.y}px) scale(${cz.k})`;
  $('cutc').hidden = cz.k < 1.02;
}
const goSh = (g, s) => {
  if (cq && (cq.g !== g || cq.s !== s)) cq = null;
  if (cvw.g !== g || cvw.s !== s) cz = { k: 1, x: 0, y: 0 };
  cvw = { g, s };
};
function pickPc(id, go) {
  cpk = cpk === id && !go ? 0 : id;
  if (!cpk) return;
  const A = allSh(plan().P),
    has = o => o.s.put.some(p => p.id === id);
  if (!A.some(o => o.gi === cvw.g && o.si === cvw.s && has(o))) {
    const o = A.find(has);
    if (o) goSh(o.gi, o.si);
  }
}
{
  const d = $('cutd'),
    pt = new Map();
  let mv = false,
    st = null;
  const at = e => {
    const r = d.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const zoom = (k, x, y) => {
    const n = clamp(cz.k * k, [1, 8]),
      f = n / cz.k;
    cz = { k: n, x: x - (x - cz.x) * f, y: y - (y - cz.y) * f };
    cutZ();
  };
  d.addEventListener('pointerdown', e => {
    pt.set(e.pointerId, at(e));
    if (pt.size === 1) {
      mv = false;
      st = at(e);
    } else mv = true;
    try {
      d.setPointerCapture(e.pointerId);
    } catch {}
  });
  d.addEventListener('pointermove', e => {
    const o = pt.get(e.pointerId);
    if (!o) return;
    const p = at(e);
    if (!mv && Math.hypot(p.x - st.x, p.y - st.y) < 8) return;
    mv = true;
    if (pt.size === 2) {
      const z = [...pt].find(([k]) => k !== e.pointerId)[1],
        a = Math.hypot(o.x - z.x, o.y - z.y),
        b = Math.hypot(p.x - z.x, p.y - z.y);
      cz.x += (p.x - o.x) / 2;
      cz.y += (p.y - o.y) / 2;
      if (a > 10) zoom(b / a, (p.x + z.x) / 2, (p.y + z.y) / 2);
    } else if (pt.size === 1) {
      cz.x += p.x - o.x;
      cz.y += p.y - o.y;
      cutZ();
    }
    pt.set(e.pointerId, p);
  });
  const end = e => {
    if (!pt.delete(e.pointerId) || mv || e.type !== 'pointerup' || cq) return;
    const t = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.dataset?.p && d.contains(x));
    if (t) pickPc(+t.dataset.p);
    else cpk = 0;
    panel();
    if (cpk && tab === 'c') $('panel').querySelector('tr.on')?.scrollIntoView({ block: 'nearest' });
  };
  d.addEventListener('pointerup', end);
  d.addEventListener('pointercancel', end);
  d.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const p = at(e);
      zoom(Math.exp(-e.deltaY * 0.002), p.x, p.y);
    },
    { passive: false }
  );
  const step = k => {
    const A = allSh(plan().P),
      o = A[A.findIndex(o => o.gi === cvw.g && o.si === cvw.s) + k];
    if (!o) return;
    const g0 = cvw.g;
    goSh(o.gi, o.si);
    cpk = keepP(o.s);
    panel();
    if (tab === 't' || g0 !== o.gi) toMat(o.gi, o.si);
  };
  $('cutm').onclick = e => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    const g = +b.dataset.m;
    if (g !== cvw.g) {
      goSh(g, 0);
      cpk = keepP(plan().P[g].sheets[0]);
    }
    panel();
    toMat(g, 0);
  };
  $('cutp').onclick = () => step(-1);
  $('cutn').onclick = () => step(1);
  $('cutc').onclick = () => {
    cz = { k: 1, x: 0, y: 0 };
    cutZ();
  };
  $('cutb').onclick = () => {
    if (!phone.matches) cutOn = true;
    else if (tab === 'c') cpk = 0;
    else cutOn = !cutOn;
    panel();
  };
  new ResizeObserver(() => {
    if (!$('cutv').hidden) cutView();
  }).observe($('cutv'));
}
function pSheets() {
  const { Q, P } = plan(),
    nr = P.reduce((a, g) => a + g.sheets.reduce((b, s) => b + s.rest.length, 0), 0),
    uo = P.reduce((a, g) => a + g.sheets.filter(s => s.off).length, 0);
  return (
    subC() +
    `<h2>Plano de corte</h2><p class="mut">Reúne las piezas de todos los muebles. Cada número es el de la lista de cortes. Lo punteado son retazos que se pueden guardar. Es una propuesta: confírmala con quien corte.</p>
  ${
    J.frozen
      ? `<div class="warn" style="padding-left:14px">Proyecto cortado el ${esc(J.frozen.date)}. El plano quedó fijo.${J.frozen.sig !== Q.sig ? ' <span class="e">El diseño cambió después de cortar.</span>' : ''}<div class="row">${btn('thaw', 'Volver a calcular')}</div><span class="mut">Los retazos guardados no se deshacen; revísalos en Ajustes.</span></div>`
      : `<div class="row">${btn('cutdone', `Ya corté: ${nr ? `guardar ${nr} retazo${nr > 1 ? 's' : ''}` : 'cerrar el plano'}${uo ? ` y descontar ${uo}` : ''}`)}${canSave() ? btn('pdfcut', 'Ver plano (PDF)') : ''}</div>`
  }${J.frozen && canSave() ? `<div class="row">${btn('pdfcut', 'Ver plano (PDF)')}</div>` : ''}${J.frozen ? '' : cmsH(Q)}${say()}<div id="out">${sheetsHTML(P)}</div>${nxt('Siguiente: etiquetas', 'cs', 'e')}`
  );
}
