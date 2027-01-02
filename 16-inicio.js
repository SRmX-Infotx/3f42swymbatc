// Página principal: proyectos, plantillas y accesos. H = lo que hace cada botón con data-h="nombre".

// ---------- Página principal ----------
// Cada proyecto tiene una clave fija (key); en 'saved' se guarda por su nombre, que no se repite. El abierto se guarda solo al salir de él.
let hf = 'all',
  hq = '',
  hopen = '',
  hdel = '',
  fromHome = false;
const HASH = '#editar',
  CKEY = 'taller-melamina-copia';
function put(j) {
  for (const n in saved) if (saved[n].key === j.key) delete saved[n];
  const base = j.name.slice(0, 54);
  let n = j.name;
  for (let i = 2; Object.hasOwn(saved, n); i++) n = `${base} ${i}`;
  j.name = n;
  saved[n] = structuredClone(j);
}
function keep() {
  if (!J.demo) put(J);
}
const allP = () => {
  const L = Object.values(saved).filter(j => j.key !== J.key);
  if (!J.demo) L.push(J);
  return L.sort((a, b) => b.upd - a.upd);
};
const placed = j => (j.mon ? j.mon.pl.filter(p => p.ok).length : 0),
  total = j => j.items.reduce((a, s) => a + s.q, 0),
  isDone = j => j.done ?? (placed(j) > 0 && placed(j) >= total(j));
const status = j =>
  isDone(j)
    ? ['fin', 'Terminado']
    : placed(j)
      ? ['mon', `Montaje: ${placed(j)} de ${total(j)}`]
      : j.frozen
        ? ['cor', 'Cortado']
        : ['dis', 'En diseño'];
const when = t => {
  if (!t) return '';
  const d = new Date(t),
    n = new Date(),
    k = Math.round(
      (new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5
    );
  return k <= 0
    ? 'hoy'
    : k === 1
      ? 'ayer'
      : k < 7
        ? `hace ${k} días`
        : d.toLocaleDateString('es', {
            day: 'numeric',
            month: 'short',
            year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric'
          });
};
// Texturas de la página principal, en milímetros: la foto de cada melamina o, si tiene veta y no hay foto, una veta dibujada.
// h-<melamina>-y es la veta vertical; -x, la misma girada
const homeTex = () =>
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${G.mats
    .map(m => {
      const t = IMG.get(m.id);
      return t
        ? `<pattern id="h-${m.id}-y" patternUnits="userSpaceOnUse" width="${t.tw}" height="${t.th}"><image href="${t.src}" width="${t.tw}" height="${t.th}" preserveAspectRatio="none"/></pattern><pattern id="h-${m.id}-x" href="#h-${m.id}-y" patternTransform="rotate(90)"/>`
        : '';
    })
    .join('')}</defs></svg>`;
// Relleno de una pieza: su textura o, si no hay, su color
const thF = (m, g) => (IMG.has(m.id) ? `url(#h-${m.id}-${g === 'x' ? 'x' : 'y'}) ${m.color}` : m.color);
// Dibujo de frente en miniatura: todos los muebles de una pared
function thumb(items, mon, wall = 0) {
  const C = items.map(s => calc(s, G.hw, G.hinges)),
    pl = mon?.pl.filter(p => p.w === wall && items.some(s => s.id === p.id)),
    L = [];
  let x = 0;
  if (pl?.length)
    for (const p of pl) {
      const i = items.findIndex(s => s.id === p.id);
      L.push([i, p.x - C[i].ext.x0, p.y]);
    }
  else
    items.forEach((s, i) => {
      for (let k = 0; k < Math.min(s.q, 6); k++) {
        L.push([i, x - C[i].ext.x0, 0]);
        x += C[i].ext.x1 - C[i].ext.x0;
      }
    });
  let X0 = 1e9,
    X1 = 0,
    Y1 = 0,
    o = '';
  for (const [i, a, b] of L) {
    const E = C[i].ext;
    X0 = Math.min(X0, a + E.x0);
    X1 = Math.max(X1, a + E.x1);
    Y1 = Math.max(Y1, b + E.y1 + C[i].lg);
  }
  for (const [i, a, b] of L) {
    const s = items[i],
      r = (q, f) =>
        (o += `<rect x="${(q.x + a - X0).toFixed(1)}" y="${(Y1 - q.y - b - C[i].lg - q.h).toFixed(1)}" width="${q.w.toFixed(1)}" height="${q.h.toFixed(1)}" fill="${f}"/>`);
    for (const q of C[i].legs) r(q, LEGC);
    r({ x: 0, y: 0, w: s.W, h: s.H }, thF(M(s.cb), 'y'));
    r({ x: 0, y: 0, w: s.W, h: s.H }, '#00000066');
    for (const q of C[i].boxes) if (q.mat === 'b' && q.slide === undefined) r(q, thF(M(s.cb), q.g));
    xpF(C[i], false, q => r(q, thF(M(q.cm), q.g)));
    for (const q of C[i].boxes) if (q.mat === 'l') r(q, thF(FCL(s, q), q.g));
    for (const q of C[i].boxes)
      if (q.mat === 'f') {
        r(q, thF(M(s.cf), q.g));
        if (!q.nopull) r(handle(q, s.H), dark(M(s.cf).color) ? '#e9e9ec' : '#22252e');
      }
    xpF(C[i], true, q => r(q, thF(M(q.cm), q.g)));
  }
  return `<svg viewBox="-8 -8 ${X1 - X0 + 16} ${Y1 + 16}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#141a33" stroke-opacity=".55" vector-effect="non-scaling-stroke" stroke-width="${Math.max(4, (X1 - X0) / 260)}">${o}</g></svg>`;
}
const hb = (a, t, v = '', o = '') => `<button data-h="${a}" data-v="${esc(v)}" ${o}>${t}</button>`,
  count = j => {
    const n = total(j);
    return `${n} mueble${n > 1 ? 's' : ''}`;
  };
const card = j => {
  const [c, t] = status(j),
    open = hopen === j.key,
    k = j.key;
  return `<article class="pj"><button class="pjm" data-h="open" data-v="${k}"><span class="th">${thumb(j.items, j.mon)}</span><span class="tx"><b>${esc(j.name)}</b><span>${[j.client && esc(j.client.split('\n')[0]), count(j), when(j.upd)].filter(Boolean).join(', ')}</span>${(j.asg || []).some(a => EM(a.e)) ? `<span>${esc(joinY(j.asg.filter(a => EM(a.e)).map(a => EM(a.e).name)))}</span>` : ''}<i class="st ${c}">${t}</i></span></button><button class="more" data-h="more" data-v="${k}" aria-expanded="${open}" aria-label="Más opciones de ${esc(j.name)}">⋯</button>
  ${open ? `<div class="ops">${hdel === k ? `<p>¿Borrar “${esc(j.name)}”? No se puede recuperar.</p>${hb('del', 'Sí, borrar', k, 'class="red"')}${hb('nodel', 'No')}` : `${hb('view', 'Ver en 3D', k)}${hb('go', 'Guía de armado', k + '|a')}${hb('go', 'Presupuesto', k + '|p')}${hb('done', isDone(j) ? 'Volver a en curso' : 'Marcar terminado', k)}${hb('ren', 'Nombre y cliente', k)}${hb('dup', 'Duplicar', k)}${canSave() ? hb('exp', 'Descargar', k) : ''}${hb('askdel', 'Borrar', k)}`}</div>` : ''}</article>`;
};
function listP() {
  const A = allP(),
    q = hq.trim().toLowerCase(),
    L = A.filter(
      j => (hf === 'all' || (hf === 'fin') === isDone(j)) && (!q || (j.name + ' ' + j.client).toLowerCase().includes(q))
    );
  return L.length
    ? L.slice(0, 60).map(card).join('') +
        (L.length > 60 ? '<p class="mut">Se muestran los 60 más recientes. Usa el buscador para ver otros.</p>' : '')
    : `<p class="none">${!A.length ? 'Aquí aparecerán tus proyectos. Se guardan solos en este dispositivo.' : q ? 'Ningún proyecto coincide con la búsqueda.' : hf === 'fin' ? 'Todavía no hay proyectos terminados. Márcalos en los tres puntos de cada proyecto.' : 'No hay proyectos en curso.'}</p>`;
}
function home() {
  if (wz) {
    $('home').innerHTML = wiz();
    return;
  }
  const A = allP(),
    fin = A.filter(isDone).length,
    off = G.off.reduce((a, o) => a + o.q, 0),
    copy =
      +(() => {
        try {
          return localStorage.getItem(CKEY);
        } catch {}
      })() || 0,
    prep = [
      ['Nombre y moneda', !!(G.biz.name && G.biz.cur), 'g|biz'],
      ['Logo de tu carpintería', !!G.biz.logo, 'g|logo'],
      ['Tus melaminas', G.mats.some(m => m.price > 0 || m.tex), 'g|mats'],
      ['Precio de tu hora y ganancia', G.biz.rate > 0, 'g|gan'],
      ['Precios de tableros y herrajes', !!(G.pr.c || G.pr.s || G.pr.j), 'g|prec']
    ],
    old = A.length > 2 && Date.now() - copy > 30 * 864e5,
    k = J.key;
  $('home').innerHTML =
    `${homeTex()}<header><div class="in"><h1>Taller de melamina</h1><div class="hero"><button class="pic" data-h="open" data-v="${k}" aria-label="Abrir ${esc(J.name)}">${thumb(J.items, J.mon, J.mon.pl.find(p => p.id === S.id)?.w)}</button><div><p>${J.demo ? 'Proyecto de ejemplo' : isDone(J) ? 'Último proyecto' : 'Sigue donde lo dejaste'}</p><h2>${esc(J.name)}</h2><p>${[J.client && esc(J.client.split('\n')[0]), count(J), status(J)[1].toLowerCase(), !J.demo && when(J.upd)].filter(Boolean).join(', ')}</p>
    ${hb('open', J.demo ? 'Explorar el ejemplo' : 'Seguir diseñando', k, 'class="go"')}<div class="acts">${hb('view', 'Mostrar al cliente', k)}${hb('go', 'Cortes y etiquetas', k + '|c')}${hb('go', 'Presupuesto', k + '|p')}${hb('go', 'Armar e instalar', k + '|a')}</div></div></div></div></header>
  <main class="in">${newV ? `<p class="tip">Hay una actualización lista${news[0] ? `: versión ${esc(news[0].v)}` : ''}. ${hb('shop', 'Ver cambios', 'ver')}</p>` : ''}${full ? '<p class="tip">No queda espacio en este dispositivo: los últimos cambios no se están guardando. Descarga una copia y borra algún proyecto o textura.</p>' : ''}
  ${!A.length ? `<section><h2>Cómo funciona</h2><ol class="how"><li><b>1</b><span>Mide el lugar, o elige un mueble parecido al que quieres.</span></li><li><b>2</b><span>Cambia sus medidas y toca cada espacio para poner puertas, cajones o repisas.</span></li><li><b>3</b><span>Recibe el precio, los cortes y la guía para armarlo.</span></li></ol></section>` : ''}
  <section><h2>Crear un proyecto</h2><p>Empieza por el lugar: la app ajusta los muebles a tus paredes.</p><div class="shp">${Object.entries(
    RF
  )
    .map(([k, [t]]) => hb('room', shI(k) + (k === 'I' ? 'Una pared' : t), k))
    .join(
      ''
    )}</div><p>O diseña un mueble suelto:</p><div class="tpl">${['Desde cero', ...Object.keys(PRESETS)].map(n => `<button data-h="new" data-v="${n}"><span class="th">${thumb([blank(n)])}</span>${n}</button>`).join('')}</div></section>
  <section class="fxs"><h2>Copiar un mueble desde una foto</h2><p>Sube la foto de un mueble que te guste y la app te ayuda a convertirla en un diseño, con sus cortes y precio.</p><div class="row">${hb('foto', 'Empezar con una foto', 'n', 'class="big"')}${fx?.cv ? hb('foto', 'Seguir con la última foto', 's') : ''}</div></section>
  <section><div class="hd"><h2>Mis proyectos</h2>${hb('file', 'Abrir archivo')}</div>
  ${
    A.length
      ? `<div class="flt">${[
          ['all', `Todos (${A.length})`],
          ['cur', `En curso (${A.length - fin})`],
          ['fin', `Terminados (${fin})`]
        ]
          .map(([v, t]) => hb('flt', t, v, `aria-pressed="${hf === v}"`))
          .join(
            ''
          )}${A.length > 5 ? `<input type="text" id="hq" placeholder="Buscar por nombre o cliente" aria-label="Buscar proyectos" autocomplete="off" value="${esc(hq)}">` : ''}</div>`
      : ''
  }<div id="hlist">${listP()}</div></section>
  <section><div class="hd"><h2>Empleados</h2>${G.emp.length ? hb('team', 'Ver todos') : ''}</div>${
    G.emp.length
      ? `<div class="shop">${G.emp
          .slice(0, 12)
          .map(
            e =>
              `<button data-h="team" data-v="${e.id}"${emClash(e.id) ? ' class="due"' : ''}><b>${esc(e.name)}</b><span>${esc(emState(e))}</span></button>`
          )
          .join('')}</div>`
      : `<p class="mut">Asigna proyectos a tu gente y envíales un enlace para que vean cómo armar e instalar, paso a paso.</p>${hb('team', '+ Añadir empleados')}`
  }</section>
  ${prep.every(p => p[1]) || hidePrep() ? '' : `<section><div class="hd"><h2>Prepara tu taller</h2>${hb('noprep', 'Ocultar')}</div><p class="mut">Una sola vez. Después, el precio de cada proyecto sale solo.</p><ul class="how">${prep.map(([t, ok, go], i) => `<li${ok ? ' class="ok"' : ''}><b>${ok ? '✓' : i + 1}</b>${hb('setup', t, go)}</li>`).join('')}</ul></section>`}
  <section><h2>Ajustes del taller</h2><div class="shop">${SHOP.filter(
    x =>
      SUM[x[0]] &&
      (WEB || x[0] !== 'ver') &&
      !(pinLk() && ['prec', 'gan', 'copia'].includes(x[0])) &&
      (x[0] !== 'copia' || canSave())
  )
    .map(([i, t]) => {
      const sub = i === 'copia' ? (copy ? `Última: ${when(copy)}` : 'Todavía ninguna') : SUM[i]();
      return `<button data-h="shop" data-v="${i}"${(i === 'copia' && old) || (i === 'ver' && newV) ? ' class="due"' : ''}><b>${t}</b><span>${esc(sub)}</span></button>`;
    })
    .join('')}</div>
  ${old ? '<p class="mut">Tus proyectos están solo en este dispositivo. Descarga una copia para no perderlos.</p>' : ''}</section></main>`;
}
const PKEY = 'taller-melamina-preparar',
  hidePrep = () => {
    try {
      return !!localStorage.getItem(PKEY);
    } catch {
      return false;
    }
  };
const blank = n =>
  n === 'Desde cero'
    ? withD(
        structuredClone({ ...BASE, name: 'Mueble', W: G.def.W, H: G.def.H, D: G.def.D, cols: [{ w: 0, zones: [Z('open')] }] })
      )
    : newS(n);
function showHome(on) {
  if (on && tab === 'g') {
    tab = 'd';
    panel();
  }
  if (on) {
    wz = null;
    stopPlay();
    if (document.body.classList.contains('show')) present(false);
    keep();
    store();
    hopen = hdel = '';
    home();
  }
  $('home').hidden = !on;
  $('stage').inert = $('side').inert = on;
  document.body.classList.toggle('athome', on);
  if (on) $('home').scrollTop = 0;
  else {
    draw();
    if (is3) size3();
  }
}
const route = () => (wk ? 0 : showHome(location.hash !== HASH)),
  edit = () => {
    try {
      location.hash = HASH;
    } catch {}
    if (!$('home').hidden) showHome(false);
  };
function openP(k) {
  // cambia de proyecto; el anterior queda guardado
  if (k !== J.key) {
    const j = Object.values(saved).find(j => j.key === k);
    if (!j) return false;
    keep();
    J = cleanJ(j, true);
    sel = { c: 0, z: 0 };
    mw = 0;
    mk = '';
    os = -1;
    inR = false;
    stp = -1;
    ds = 'm';
    wipe();
    note = '';
    refresh();
    commit();
  }
  return true;
}
const wzFlip = () => {
  const [a, b] = wz.w;
  for (const o of wz.o || [])
    if (o.p < 2) {
      o.x = Math.max(0, (o.p ? b : a) - o.x - o.w);
      o.p = 1 - o.p;
    }
  wz.w = [b, a, wz.w[2]];
  if (wz.l < 2) wz.l = 1 - wz.l;
  if (wz.s) delete wz.s;
  else wz.s = 'l';
};
const wzL = () => Math.min(wz.l ?? (wz.f === 'U' || (wz.f === 'L' && wz.s === 'l') ? 1 : 0), wzN() - 1),
  wzR = () => {
    $('wzf').innerHTML = wzF();
    $('wzp').innerHTML = withJ(() => planSVG(false));
  };
const H = {
  wzs(v) {
    if ((wz.s || 'r') !== v) wzFlip();
    const y = $('home').scrollTop;
    home();
    $('home').scrollTop = y;
  },
  room(f) {
    if (wz && wz.s === 'l' && f !== 'L') {
      if (f === 'I') wzFlip();
      else delete wz.s;
    }
    if (!wz) wz = { f, w: [3000, 2400, 2400], h: 2400, fr: 0, q: {} };
    else wz.f = f;
    if (!wz.q[f]) {
      wz.q[f] = 1;
      const k = wz.w;
      if (f === 'U' && !wz.ed) wz.w = [2400, 3000, 2400];
      else if (f !== 'U' && !wz.ed) wz.w = [3000, 2400, 2400];
    }
    const y = $('home').scrollTop,
      was = !!$('home').querySelector('.wz');
    home();
    $('home').scrollTop = was ? y : 0;
  },
  wzadd(t) {
    const o = (wz.o ??= []);
    if (o.length > 24) return;
    const L = o.filter(v => v.p === wzL()),
      n = withJ(() => newO(t, wzL(), L));
    o.push({ ...n, p: wzL() });
    wzR();
  },
  wzdel(i) {
    wz.o.splice(+i, 1);
    wzR();
  },
  wzp(v) {
    const [i, p] = v.split('|').map(Number),
      o = wz.o[i];
    o.p = wz.l = p;
    Object.assign(o, {
      x: withJ(() =>
        newO(
          o.t,
          p,
          wz.o.filter(z => z !== o && z.p === p)
        )
      ).x
    });
    wzR();
  },
  wzno() {
    wz = null;
    home();
    $('home').scrollTop = 0;
  },
  mkr(v) {
    if (!wzOk()) {
      $('wzm').textContent = wzT();
      $('wzm').className = 'e2';
      $('wzm').scrollIntoView({ block: 'center' });
      return;
    }
    keep();
    const W = wz.w.slice(0, wzN()).map((w, i) => ({ name: 'Pared ' + 'ABC'[i], w, o: wzO(i) })),
      s = looks(blank(v === 'co' ? 'Bajo de cocina' : v === 'cl' ? 'Ropero' : v)),
      r = { ...newRoom(wz.f), h: wz.h, fr: wz.fr },
      bk = wz.f === 'L' && wz.s === 'l' ? 1 : 0;
    if (bk) {
      r.s = 'l';
      r.c[0].o = 'b';
    }
    J = {
      ...newJ(s),
      name: v === 'co' ? 'Cocina' : v === 'cl' ? 'Clóset' : s.name,
      mon: { fix: true, walls: W, room: r, pl: [] }
    };
    mw = bk;
    mk = '';
    sel = { c: 0, z: 0 };
    if (v === 'co' || v === 'cl') {
      fillRoom(v);
      if (!J.items.length) J.items = [s];
    } else {
      const [a, b] = hangs(s) ? HU : FL,
        g = big(gaps(bk, a, b)),
        f = Math.floor(g[1] - g[0]);
      if (f >= 200 && f < s.W) s.W = f;
    }
    wz = null;
    put(J);
    stp = sst = -1;
    vm = 'c';
    wipe();
    note =
      v === 'co' || v === 'cl'
        ? 'Esta es una propuesta. Toca un mueble en la planta o en la lista de arriba para cambiarlo.'
        : '';
    refresh();
    inR = false;
    ds = 'l';
    const n = note;
    setTab('d');
    note = n;
    panel();
    commit();
    edit();
    if (!is3) go3();
    else {
      syncView();
      build3();
    }
  },
  open(k) {
    if (openP(k)) {
      setTab('d');
      edit();
    }
  },
  go(v) {
    const [k, t] = v.split('|');
    if (!openP(k)) return;
    if (t === 'a') {
      ms = 'a';
      stp = -1;
      setTab('m');
      if (!is3) go3();
      syncView();
      if (is3) build3();
      panel();
    } else setTab(t);
    edit();
  },
  view(k) {
    if (!openP(k)) return;
    ms = 'u';
    setTab(J.mon.pl.length > 1 ? 'm' : 'd');
    edit();
    showHome(false);
    vm = 'c';
    if (!is3) go3();
    syncView();
    if (is3) {
      build3();
      center3();
      fromHome = true;
      present(true);
    }
  },
  foto(v) {
    if (v === 'n') fx = null;
    fxShow(true);
  },
  new(n) {
    keep();
    const s = blank(n);
    for (const k of ['cb', 'cf']) if (!G.mats.some(m => m.id === s[k])) s[k] = G.mats[0].id;
    J = { ...newJ(s), name: s.name };
    put(J);
    sel = { c: 0, z: 0 };
    mw = 0;
    mk = '';
    os = -1;
    inR = false;
    stp = -1;
    ds = 'm';
    wipe();
    note = '';
    refresh();
    setTab('d');
    commit();
    edit();
  },
  noprep() {
    try {
      localStorage.setItem(PKEY, 1);
    } catch {}
    home();
  },
  setup(v) {
    const [t, s] = v.split('|');
    if (t === 'g') return goShop(s, 'h');
    edit();
    jumpTo({ t, s });
  },
  ren(k) {
    if (openP(k)) {
      edit();
      jumpTo({ t: 'p', s: 'cli' });
    }
  },
  more(k) {
    hopen = hopen === k ? '' : k;
    hdel = '';
    reList();
  },
  askdel(k) {
    hdel = k;
    reList();
  },
  nodel() {
    hdel = '';
    reList();
  },
  del(k) {
    for (const n in saved) if (saved[n].key === k) delete saved[n];
    if (J.key === k) {
      const L = allP().filter(j => j.key !== k);
      J = L[0] ? cleanJ(L[0], true) : sample();
      sel = { c: 0, z: 0 };
      wipe();
      refresh();
      panel();
      commit();
    }
    hopen = hdel = '';
    store();
    home();
  },
  dup(k) {
    const j = cleanJ(
      allP().find(j => j.key === k),
      false
    );
    j.key = uid();
    j.name = numNm(
      j.name,
      allP().map(x => x.name),
      60
    );
    j.upd = Date.now();
    j.done = undefined;
    j.asg = [];
    for (const s of j.items) if (s.seq) s.seq.ok = [];
    if (j.mon) for (const p of j.mon.pl) p.ok = p.arm = false;
    put(j);
    hopen = '';
    store();
    home();
  },
  done(k) {
    const j = allP().find(j => j.key === k);
    j.done = !isDone(j);
    j.upd = Date.now();
    if (j === J) keep();
    store();
    home();
  },
  exp(k) {
    if (pinLk()) return pinAsk();
    const j = allP().find(j => j.key === k);
    if (j) expJ(j);
  },
  file() {
    $('file').click();
  },
  flt(v) {
    hf = v;
    hopen = '';
    home();
  },
  shop(i) {
    goShop(i, 'h');
  },
  team(i) {
    goTeam(i, 'h');
    if (!G.emp.length) B.emA();
  }
};
const hnote = () => {
    if ($('home').hidden) return;
    const p = document.createElement('p');
    p.className = 'tip';
    p.setAttribute('role', 'alert');
    p.textContent = note;
    $('home').querySelector('main').prepend(p);
    $('home').scrollTop = 0;
  },
  reList = () => {
    $('hlist').innerHTML = listP();
  },
  sample = () => ({ ...newJ(preset('Ropero')), name: 'Dormitorio', demo: true });
