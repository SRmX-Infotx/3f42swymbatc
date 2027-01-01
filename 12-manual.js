// Manual de cuidado para el cliente: textos, edición y PDF. Los consejos se cambian en careOf().

// ---------- Manual de cuidado para el cliente ----------
// Cada tema sale de lo que llevan los muebles del proyecto. k = clave, t = título, at = muebles a los que se refiere, L = consejos {q, x, g}: q = su sitio en la lista, x = texto, g = cada cuándo (calendario)
// Los cambios del encargado se guardan por q: los consejos nuevos de la app van siempre al final de su lista, para no mover los demás
// Cambios: {clave: {t: título, e: {q: texto, '' = quitado}, a: [{i, x, g}] añadidos}}, en J.mn.ed (este proyecto) y G.man.ed (todos). Las claves con x son temas propios
function careOf() {
  const I = J.items.map((s, i) => {
    const z = zsOf(s),
      d = z.filter(q => q.k === 'door'),
      c = z.filter(q => q.k === 'drawer' && !q.ff),
      f = [...d, ...c];
    return {
      s,
      i,
      r: RS[i],
      d,
      c,
      f,
      in: d.some(q => q.i),
      up: J.mon.pl.some(p => p.id === s.id && p.y >= 1) || hangs(s),
      soft: d.some(q => HG(pushH(s, q, G.hinges)).soft),
      sh: z.some(q => q.k !== 'drawer' && q.s),
      rod: z.some(q => q.k !== 'drawer' && q.rod),
      wide: Math.max(0, ...RS[i].boxes.filter(b => b.sp === 'W').map(b => b.w)),
      op: k => f.some(q => opOf(s, q) === k)
    };
  });
  const has = f => I.filter(f),
    T = [],
    n = J.mn || {},
    ct = J.mon.ct,
    sk = has(x => x.s.sk),
    wet = sk.length || ct,
    cols = [...new Set(J.items.flatMap(s => [s.cb, s.cf, ...(hasF(s) ? [s.cl || s.cf] : [])]))].map(M);
  const add = (k, t, A, L) => {
    if (A.length) T.push({ k, t, at: A.length < I.length ? [...new Set(A.map(x => x.s.name))] : [], L });
  };
  const dr = has(x => x.d.length),
    cj = has(x => x.c.length || x.in),
    fl = has(x => x.d.some(q => q.dir !== 'side')),
    hk = has(x => x.op('') && x.r.hw.pull),
    hg = has(x => x.op('g')),
    pu = has(x => x.r.hw.push),
    rp = has(x => x.sh),
    rd = has(x => x.rod),
    hu = has(x => x.up),
    pt = has(x => x.s.pat);
  add('ini', 'Los primeros días', I, [
    'Deja las puertas y los cajones abiertos unas horas al día durante la primera semana, para que se ventile el olor a nuevo.',
    sk.length && 'Espera a que seque el silicón de la tarja antes de mojarla. El tiempo viene en su envase; suele ser de un día.',
    'Guarda este manual: trae los colores y las medidas de tus muebles, por si un día necesitas una pieza.'
  ]);
  add('lim', 'Limpieza', I, [
    'Limpia con un trapo suave, apenas húmedo, y unas gotas de jabón neutro. Seca enseguida con otro trapo.',
    'Para grasa o manchas difíciles, deja el trapo húmedo con jabón un minuto sobre la mancha y retíralo sin tallar.',
    'No uses cloro, acetona, thinner, amoniaco, polvos para tallar, fibras metálicas ni limpiadores de vapor: quitan el color y despegan los cantos.',
    cols.some(m => dark(m.color)) &&
      'En los colores oscuros se notan más el polvo y las huellas: usa un trapo de microfibra y termina siempre en seco.',
    cols.some(m => m.veta) && 'En los acabados con veta, pasa el trapo a lo largo de la veta.',
    'Las ceras y los abrillantadores dejan una capa que atrapa el polvo. La melamina no los necesita.'
  ]);
  add('hum', 'Humedad', I, [
    'El agua es lo que más daña la melamina: si entra por un canto o una unión, el tablero se hincha y ya no vuelve a su forma. Seca los derrames en el momento.',
    has(x => !x.up && !x.s.pat && x.s.z).length && 'Al trapear, usa el trapeador bien exprimido y no dejes agua junto al zócalo.',
    pt.length && 'Con patas puedes limpiar debajo. No dejes agua encharcada en el piso.',
    wet &&
      'El vapor de ollas, hervidores y lavavajillas también cuenta: enciende la campana o abre una ventana, y no los uses justo debajo de un mueble.',
    'Si un canto se despega, avísanos pronto. Es un arreglo sencillo mientras no le haya entrado agua.'
  ]);
  add('cal', 'Calor y sol', I, [
    wet && 'No apoyes ollas, sartenes ni planchas calientes sobre los muebles. Usa siempre un salvamanteles.',
    !wet && 'No apoyes tazas, planchas ni aparatos calientes directamente. Usa un salvamanteles o un posavasos.',
    'El sol directo durante meses cambia el color. Una cortina o una persiana lo evita.',
    'Deja unos centímetros libres entre los muebles y estufas, calefactores u hornos que no sean empotrados.'
  ]);
  if (ct)
    add('cub', 'Cubierta', I, [
      { x: `Tu cubierta es de ${ct.n}. Sigue las instrucciones de limpieza de su fabricante.`, v: ct.n },
      'Corta siempre sobre una tabla y usa salvamanteles para lo caliente.',
      'No te sientes ni te pares encima, sobre todo cerca de los huecos y de las uniones.',
      'Revisa el silicón contra la pared. Si se abre o se pone negro, hay que cambiarlo para que no pase agua a los muebles.'
    ]);
  add('tar', 'Tarja', sk, [
    'Seca el agua que quede alrededor de la tarja y de la llave después de usarlas.',
    'No cuelgues trapos mojados en las puertas de este mueble.',
    'Una vez al mes, vacía la parte de abajo y pasa la mano por el desagüe y las conexiones. Una gota que no se ve acaba por hinchar el piso del mueble.',
    'Guarda los productos de limpieza de pie y bien cerrados, dentro de una charola. Ponlos donde no los alcancen los niños.'
  ]);
  add('pue', 'Puertas y bisagras', dr, [
    'Abre y cierra las puertas sin forzarlas más allá de su tope, y no te cuelgues ni te apoyes en ellas.',
    has(x => x.soft).length &&
      'Las bisagras de cierre suave frenan solas: suelta la puerta y deja que termine. Empujarla gasta el freno.',
    'Con el tiempo es normal que una puerta se desnivele un poco. Se corrige con los tornillos de la bisagra, sin desmontar nada.',
    'Limpia las bisagras en seco. No les pongas aceite: atrapa polvo.'
  ]);
  add('abm', 'Puertas que abren hacia arriba o hacia abajo', fl, [
    has(x => x.d.some(q => q.dir === 'up')).length &&
      'Acompaña con la mano las que abren hacia arriba. Si dejan de sostenerse solas, no las uses hasta cambiar el pistón o elevador.',
    has(x => x.d.some(q => q.dir === 'down')).length &&
      'Las que abren hacia abajo no son una mesa: no pongas peso encima cuando estén abiertas.',
    'No desmontes los brazos ni los pistones: están a presión.'
  ]);
  add('caj', 'Cajones', cj, [
    n.c && { x: `Pon como máximo ${n.c} kg en cada cajón, repartidos en todo el fondo.`, v: n.c + ' kg' },
    !n.c && 'Reparte el peso en todo el fondo del cajón y deja lo más pesado para los de abajo.',
    'Abre un solo cajón cargado a la vez y no dejes que los niños se suban en ellos.',
    has(x => x.in).length && 'Abre la puerta por completo antes de sacar los cajones de adentro, para que no la rocen.',
    has(x => x.c.length && softD(x.s, x.c[0])).length && 'Los de cierre suave frenan solos al final. No los empujes de golpe.',
    'Cada seis meses, pasa un trapo seco o una brocha por los rieles. Si uno corre duro, revisa primero que no haya caído algo detrás.'
  ]);
  add('man', 'Agarraderas', hk, [
    'Límpialas con el mismo trapo húmedo y sécalas: así no se manchan.',
    'Si una se afloja, aprieta su tornillo desde dentro con un desarmador de mano. No uses taladro, porque puede barrer la rosca.'
  ]);
  add('hue', 'Huecos para la mano', hg, [
    'Ahí se juntan polvo y migas. Pasa el trapo por la tira de atrás cuando limpies los frentes.',
    'Abre metiendo los dedos en el hueco, sin jalar del canto con las uñas ni con objetos.'
  ]);
  add('emp', 'Puertas y cajones que se abren al empujar', pu, [
    'Empuja con la mano abierta, sin golpear, cerca del lado que se abre.',
    'Para cerrar, empuja hasta sentir el clic.',
    'Si uno deja de abrir o queda salido, el pulsador solo necesita un ajuste.'
  ]);
  add('rep', 'Repisas', rp, [
    n.w && { x: `Pon como máximo ${n.w} kg en cada repisa, repartidos a todo lo largo.`, v: n.w + ' kg' },
    !n.w && 'Reparte el peso a todo lo largo y pon lo más pesado cerca de los lados.',
    has(x => x.wide > 700).length &&
      (v => ({
        x: `Las repisas más largas (${v}) son las que más se pueden vencer: no juntes ahí libros, vajillas ni aparatos pesados.`,
        v
      }))(Math.round(Math.max(...I.map(x => x.wide))) + ' mm'),
    'Para cambiar una repisa móvil de altura, vacíala primero y pon los cuatro soportes al mismo nivel antes de apoyarla.',
    'No arrastres cosas ásperas ni macetas. Ponles fieltro debajo.'
  ]);
  add('bar', 'Barra para colgar', rd, [
    'Reparte la ropa a todo lo largo. Si la barra se dobla, lleva demasiado peso.',
    'Revisa cada seis meses que los soportes sigan firmes. No la uses para colgarte ni para hacer ejercicio.'
  ]);
  add('pat', 'Patas', pt, [
    'No arrastres el mueble: vacíalo y levántalo entre dos personas.',
    'Si se mueve o una puerta se descuadra, revisa primero que todas las patas apoyen. Se ajustan girándolas.'
  ]);
  add('seg', 'Fijación a la pared y seguridad', I, [
    'Los muebles van fijos a la pared para que no se vuelquen. No quites esos tornillos ni muevas un mueble sin volver a fijarlo.',
    hu.length &&
      (v => ({
        v,
        x: `${v}No te cuelgues de los muebles altos ni los cargues de más. Si ves que uno se separa de la pared, vacíalo y avísanos antes de volver a usarlo.`
      }))(hu.length < I.length ? `Colgado${hu.length > 1 ? 's' : ''}: ${joinY([...new Set(hu.map(x => x.s.name))])}. ` : ''),
    'No dejes que los niños trepen por cajones, repisas o puertas.'
  ]);
  const R = [
    [
      'Cada semana',
      [
        'Quitar el polvo y limpiar los frentes con un trapo húmedo; secar.',
        hg.length && 'Limpiar los huecos para la mano.',
        sk.length && 'Secar alrededor de la tarja y la llave.'
      ]
    ],
    [
      'Cada mes',
      [sk.length && 'Revisar que no haya fugas debajo de la tarja.', 'Revisar que no haya cantos despegados ni zonas hinchadas.']
    ],
    [
      'Cada seis meses',
      [
        cj.length && 'Limpiar los rieles de los cajones.',
        hk.length && 'Apretar las agarraderas flojas.',
        dr.length && 'Revisar que las puertas cierren parejas.',
        rd.length && 'Revisar los soportes de la barra.',
        pt.length && 'Revisar que todas las patas apoyen.'
      ]
    ],
    [
      'Cada año',
      [
        'Revisar que los muebles sigan firmes a la pared.',
        wet && 'Revisar el silicón y cambiarlo si está abierto o negro.',
        fl.length && 'Revisar los pistones y compases de las puertas que abren hacia arriba o abajo.'
      ]
    ]
  ];
  T.push({
    k: 'cale',
    t: 'Calendario de mantenimiento',
    at: [],
    cal: R.map(x => x[0]),
    L: R.flatMap(([g, L]) => L.map(x => x && { x, g }))
  });
  T.push({
    k: 'avi',
    t: 'Cuándo llamarnos',
    at: [],
    L: [
      'Un canto se despega o una parte se hincha.',
      dr.length && 'Una puerta roza o no cierra después de ajustarla.',
      cj.length && 'Un cajón se sale del riel o no corre.',
      'Un mueble se mueve o se separa de la pared. En ese caso, vacíalo y no lo uses mientras tanto.'
    ]
  });
  // Los cambios del encargado: los del proyecto mandan sobre los del taller
  const own = [...new Set([...Object.keys(G.man.ed), ...Object.keys(n.ed || {})])]
    .filter(k => k[0] === 'x')
    .map(k => ({ k, t: 'Tema nuevo', at: [], L: [], own: 1 }));
  T.splice(T.length - 2, 0, ...own);
  T.unshift({ k: 'port', t: 'Manual de cuidado y mantenimiento', at: [], L: [], cov: 1 });
  for (const t of T) {
    const g = G.man.ed[t.k] || {},
      p = n.ed?.[t.k] || {},
      put = (x, v) => (v ? x.replaceAll('{dato}', v) : x.replaceAll('{dato}', ''));
    t.t0 = t.t;
    t.t = p.t || g.t || t.t;
    t.L = [
      ...t.L.map((l, q) => {
        if (!l) return null;
        const o = typeof l === 'string' ? { x: l } : l;
        return { q: String(q), x: p.e?.[q] ?? (g.e?.[q] !== undefined ? put(g.e[q], o.v) : o.x), x0: o.x, v: o.v, g: o.g };
      }).filter(Boolean),
      ...(g.a || []).map(a => ({ q: a.i, x: p.e?.[a.i] ?? a.x, x0: a.x, g: a.g, s: 'G' })),
      ...(p.a || []).map(a => ({ q: a.i, x: a.x, x0: '', g: a.g, s: 'J' }))
    ];
  }
  return T;
}
const mnOn = k => J.mn.on.includes(k) || (!J.mn.off.includes(k) && !G.man.off.includes(k));
let mnE = '',
  mnS = 'J'; // tema que se está editando; dónde se guardan los cambios: J = este proyecto, G = todos
const mnT = k => careOf().find(t => t.k === k),
  mnD = (s, k) => ((s === 'G' ? G.man : J.mn).ed[k] ??= {}),
  mnSave = () => {
    for (const o of [G.man.ed, J.mn.ed])
      for (const k in o) {
        const d = o[k];
        if (d.e && !Object.keys(d.e).length) delete d.e;
        if (d.a && !d.a.length) delete d.a;
        if (!Object.keys(d).length) delete o[k];
      }
    commit();
    store();
    live();
  };
// Guarda un texto del manual. q = 't' (título) o el consejo. Devuelve true si cambió el número de consejos
function mnPut(k, q, v) {
  let t = mnT(k);
  if (!t) return false;
  if (t.own && mnS === 'G' && J.mn.ed[k] && !G.man.ed[k]) {
    G.man.ed[k] = J.mn.ed[k];
    delete J.mn.ed[k];
    t = mnT(k);
  }
  if (q === 't') {
    v = v.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (mnS === 'G') {
      if (J.mn.ed[k]) delete J.mn.ed[k].t;
      const d = mnD('G', k);
      if (v && (v !== t.t0 || t.own)) d.t = v;
      else delete d.t;
    } else {
      const d = mnD('J', k),
        b = G.man.ed[k]?.t || t.t0;
      if (v && (v !== b || (t.own && !G.man.ed[k]))) d.t = v;
      else delete d.t;
    }
    mnSave();
    return false;
  }
  const l = t.L.find(l => l.q === q);
  if (!l) return false;
  const [x = '', ...more] = v
      .split('\n')
      .map(s =>
        s
          .replace(/^[\s•*-]+/, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 400)
      )
      .filter(Boolean),
    D = mnD(mnS, k);
  let n = false;
  if (l.s === 'J') {
    const A = J.mn.ed[k].a,
      i = A.findIndex(a => a.i === q);
    if (!x) {
      A.splice(i, 1);
      n = true;
    } else if (mnS === 'G') {
      const [a] = A.splice(i, 1);
      a.x = x;
      (D.a ??= []).push(a);
      n = true;
    } else A[i].x = x;
  } else if (mnS === 'G') {
    if (J.mn.ed[k]?.e) delete J.mn.ed[k].e[q];
    if (l.s === 'G') {
      const A = D.a,
        i = A.findIndex(a => a.i === q);
      if (x) A[i].x = x;
      else {
        A.splice(i, 1);
        n = true;
      }
    } else if (x === l.x0) {
      if (D.e) delete D.e[q];
    } else (D.e ??= {})[q] = l.v ? x.replaceAll(l.v, '{dato}') : x;
  } else {
    D.e ??= {};
    delete D.e[q];
    if (mnT(k).L.find(l => l.q === q).x !== x) D.e[q] = x;
  }
  if (more.length) {
    D.a ??= [];
    for (const y of more) if (D.a.length < 20) D.a.push({ i: uid(), x: y, ...(l.g ? { g: l.g } : {}) });
    n = true;
  }
  mnSave();
  return n;
}
const mnB = (a, t, v, o = '') => btn(a, t, esc(v), o);
function mnEdit(t) {
  const ta = l =>
      `<textarea rows="${Math.max(2, Math.ceil(l.x.length / 34))}" data-me="${t.k}|${l.q}" maxlength="1200" aria-label="${t.cov ? 'Texto de la portada' : 'Consejo'}" placeholder="${l.x0 ? 'Quitado: ' + esc(l.x0) : 'Escribe aquí'}">${esc(l.x)}</textarea>`,
    add = g =>
      `<div class="row">${mnB('mnA', t.cov ? 'Agregar texto de bienvenida' : 'Agregar consejo', t.k + '|' + (g || ''))}</div>`,
    ch = !!(J.mn.ed[t.k] || (mnS === 'G' && G.man.ed[t.k]));
  return `<div class="mne"><label class="f w"><span>Título</span><input type="text" data-me="${t.k}|t" maxlength="80" value="${esc(t.t)}"></label>${
    t.cal
      ? t.cal
          .map(
            g =>
              `<h4>${g}</h4>${t.L.filter(l => l.g === g)
                .map(ta)
                .join('')}${add(g)}`
          )
          .join('')
      : t.L.map(ta).join('') + (t.cov && t.L.length ? '' : add())
  }
  <div class="row">${t.own ? mnB('mnX', 'Quitar este tema', t.k) : ch ? mnB('mnR', mnS === 'J' && G.man.ed[t.k] ? 'Volver al texto del taller' : 'Volver al texto original', t.k) : ''}</div></div>`;
}
function pCare() {
  const T = careOf(),
    b = G.biz;
  return `<h2>Manual para el cliente</h2><p class="mut">Cuidado y mantenimiento según lo que llevan estos muebles, con tu logo y el nombre del proyecto. No incluye precios.</p>
  ${canSave() ? `<div class="row">${btn('care', 'Ver manual de cuidado (PDF)', '', 'class="big"')}</div>` : noSave}${b.logo && b.name ? '' : `<div class="row">${btn(b.logo ? 'goB' : 'goLg', b.logo ? 'Falta el nombre de tu taller' : 'Falta tu logo: agregarlo')}</div>`}
  ${sec(
    'man',
    'Editar el contenido del manual',
    `<div class="f w">${lbl('Guardar los cambios en', mnS === 'G' ? 'Se usarán en todos los manuales que hagas' : 'Los demás proyectos no cambian')}${seg(
      'mnS',
      [
        ['J', 'Este proyecto'],
        ['G', 'Todos los proyectos']
      ],
      mnS
    )}</div>
  <p class="mut">Desmarca un tema para no entregarlo. Para quitar un consejo, borra su texto.</p>${T.map(t => `<div class="mnr"><label>${t.cov ? '' : `<input type="checkbox" data-mn="${t.k}" aria-label="Incluir" ${mnOn(t.k) ? 'checked' : ''}>`}<span>${t.cov ? 'Portada' : `<b data-mt="${t.k}">${esc(t.t)}</b>`}${t.at.length ? `<small>${esc(joinY(t.at))}</small>` : ''}</span></label>${mnB('mnE', mnE === t.k ? 'Cerrar' : 'Editar', t.k, `aria-expanded="${mnE === t.k}" aria-label="${mnE === t.k ? 'Cerrar' : 'Editar'} ${esc(t.cov ? 'la portada' : t.t)}"`)}</div>${mnE === t.k ? mnEdit(t) : ''}`).join('')}
  <div class="row">${btn('mnN', 'Agregar un tema propio')}</div>
  <h3>Pesos, notas y garantía</h3>${num('J.mn.w', 'Peso máximo por repisa (kg)', 'Vacío = sin cifra')}${num('J.mn.c', 'Peso máximo por cajón (kg)', 'Según la ficha de tu corredera. Vacío = sin cifra')}${txt('J.mn.t', 'Notas para este cliente', 'Solo en este proyecto', 1)}${txt('G.biz.care', 'Garantía', 'Sale en el manual de todos los proyectos', 1, 'Qué cubre, cuánto dura y cómo pedirla')}`
  )}`;
}
function carePdf() {
  const d = new Pdf(),
    b = G.biz,
    L = 18,
    Rr = 192,
    gray = '#565d78',
    A0 = careOf(),
    cov = A0.shift(),
    T = A0.filter(t => mnOn(t.k))
      .map(t => {
        const L = t.L.filter(l => l.x);
        return {
          ...t,
          L: t.cal ? [] : L.map(l => l.x),
          R: t.cal?.map(g => [g, L.filter(l => l.g === g).map(l => l.x)]).filter(x => x[1].length)
        };
      })
      .filter(t => t.L.length || t.R?.length);
  let y = 18;
  if (b.logo) {
    const k = Math.min(60 / b.logo.w, 28 / b.logo.h);
    d.image(b.logo.d, b.logo.w, b.logo.h, L, y, b.logo.w * k, b.logo.h * k);
  }
  {
    const r = !!b.logo,
      x = r ? Rr : L,
      o = { align: r ? 'r' : 'l' };
    if (b.name) d.text(x, y + 5, d.fit(b.name, 14, true, 105), 14, { b: true, ...o });
    let v = y + (b.name ? 11 : 5);
    for (const l of d.wrap(b.info, 9.5, 105).slice(0, 5)) {
      if (l) d.text(x, v, l, 9.5, { color: gray, ...o });
      v += 4.4;
    }
    y = Math.max(v, r ? y + 30 : y) + 8;
  }
  d.line(L, y, Rr, y, 0.8);
  y += 12;
  d.text(L, y, d.fit(cov.t, 13, false, 174), 13, { color: gray });
  y += 10;
  {
    let s = 24;
    while (s > 15 && d.width(J.name, s, true) > 174) s--;
    d.text(L, y, d.fit(J.name, s, true, 174), s, { b: true });
  }
  y += 7;
  const cl = J.client.split('\n')[0];
  d.text(L, y, d.fit([cl, today()].filter(Boolean).join('. '), 11, false, 174), 11, { color: gray });
  y += 9;
  for (const l of cov.L.filter(l => l.x).flatMap(l => d.wrap(l.x, 10.5, 174))) {
    d.text(L, y, l, 10.5);
    y += 4.9;
  }
  if (cov.L.length) y += 3;
  const N = J.items.length,
    c = N === 1 ? 1 : N < 5 ? 2 : 3,
    gp = 8,
    w = N === 1 ? 120 : (174 - gp * (c - 1)) / c,
    iw = w,
    ih = (iw * 2) / 3,
    fin = s => {
      const a = M(s.cb).name,
        f = RS[J.items.indexOf(s)].boxes.some(o => o.mat === 'f'),
        l = hasF(s) && (s.cl || s.cf) !== s.cf ? `, forro ${M(s.cl).name}` : '';
      return f && s.cf !== s.cb ? `Cuerpo ${a}, frentes ${M(s.cf).name}${l}` : a + l;
    };
  for (let i = 0; i < N; i += c) {
    const R = J.items.slice(i, i + c),
      tx = R.map(s => {
        const r = RS[J.items.indexOf(s)],
          E = r.ext,
          m = `${E.x1 - E.x0} × ${E.y1 + r.lg} × ${Math.round(E.d)} mm`;
        return [m + (s.q > 1 ? `, ${s.q} unidades` : ''), ...d.wrap(`${fin(s)}, ${s.t} mm`, 9, N === 1 ? 174 : w)];
      }),
      h = ih + 7 + Math.max(...tx.map(t => t.length)) * 4.2 + 6;
    if (y + h > 282) {
      d.page();
      y = 20;
    }
    R.forEach((s, j) => {
      const x = N === 1 ? L + 27 : L + j * (w + gp),
        g = shot(i + j, -1, 900, 600),
        X = N === 1 ? L : x;
      d.image(g.url, g.W, g.H, x, y, iw, ih);
      d.text(X, y + ih + 5, d.fit(s.name, 11.5, true, N === 1 ? 174 : w), 11.5, { b: true });
      tx[j].forEach((l, k) => d.text(X, y + ih + 10 + k * 4.2, l, 9, { color: gray }));
    });
    y += h;
  }
  const ex = [
      J.mn?.t?.trim() && { t: 'Notas para tus muebles', at: [], P: J.mn.t },
      b.care?.trim() && { t: 'Garantía', at: [], P: b.care }
    ],
    B = [...(ex[0] ? [ex[0]] : []), ...T, ...(ex[1] ? [ex[1]] : [])];
  if (B.length) {
    d.page();
    y = 22;
  }
  for (const t of B) {
    const bl = t.L ? t.L.map(l => d.wrap(l, 10.5, 167)) : [],
      pa = t.P ? d.wrap(t.P.trim(), 10.5, 174) : [],
      at = t.at.length ? d.wrap(`En: ${joinY(t.at)}`, 9.5, 174) : [],
      rw = (t.R || []).map(([k, A]) => [k, A.flatMap(l => d.wrap(l, 10.5, 134))]),
      h =
        9 +
        at.length * 5.4 +
        bl.reduce((a, l) => a + l.length * 4.9 + 1.8, 0) +
        pa.length * 4.9 +
        rw.reduce((a, r) => a + r[1].length * 4.9 + 5, 0) +
        6;
    if (y + Math.min(h, 240) > 282) {
      d.page();
      y = 22;
    }
    d.text(L, y, d.fit(t.t, 14, true, 174), 14, { b: true });
    y += 3;
    d.line(L, y, L + 14, y, 0.9);
    y += 6;
    for (const l of at) {
      d.text(L, y - 0.5, l, 9.5, { color: gray });
      y += 5.4;
    }
    const nl = () => {
      if (y > 282) {
        d.page();
        y = 22;
      }
    };
    for (const l of bl) {
      if (y + (l.length - 1) * 4.9 > 282) {
        d.page();
        y = 22;
      }
      d.text(L, y, '•', 10.5);
      for (const k of l) {
        d.text(L + 6, y, k, 10.5);
        y += 4.9;
      }
      y += 1.8;
    }
    for (const l of pa) {
      nl();
      if (l) d.text(L, y, l, 10.5);
      y += 4.9;
    }
    for (const [k, A] of rw) {
      d.text(L, y, k, 10.5, { b: true });
      for (const l of A) {
        d.text(L + 40, y, l, 10.5);
        y += 4.9;
      }
      d.line(L, y - 1.5, Rr, y - 1.5, 0.15, '#c9cddd');
      y += 5;
    }
    y += 6;
  }
  {
    const P = d.pages,
      O = d.ops,
      t = [b.name, J.name].filter(Boolean).join('. ');
    P.forEach((p, i) => {
      d.pages = [p];
      d.ops = [O[i]];
      d.text(L, 291, d.fit(t, 8.5, false, 140), 8.5, { color: gray });
    });
    d.pages = P;
    d.ops = O;
  }
  numP(d, Rr, 291);
  return d.bytes();
}
