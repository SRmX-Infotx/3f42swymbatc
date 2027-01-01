// Ajustes del taller: melaminas, herrajes, logo, valores de los proyectos nuevos. También panel(), que escribe la pestaña abierta.

// ---------- Taller ----------
const sw = m => `style="background-color:${m.color}${m.tex ? `;background-image:url(${m.tex})` : ''}"`,
  used = i =>
    [J, ...Object.values(saved)].some(j =>
      j.items.some(s => s.cb === i || s.cf === i || s.cl === i || s.xp?.some(p => p.m === i))
    );
const SHEETS = ['2440x1220', '2440x1830', '2440x2150', '2500x1830', '2750x1830', '2800x2070'];
const board = p => {
  const [o] = ref(p + '.SL'),
    v = o.SL + 'x' + o.SA;
  return `<label class="f">${lbl('Tamaño del tablero')}<select id="${id(p + '.size')}" data-p="${p}.size">${[...new Set([...SHEETS, v])].map(x => `<option value="${x}"${x === v ? ' selected' : ''}>${x.replace('x', ' × ')}</option>`).join('')}</select></label>${num(p + '.SL', 'Largo del tablero (mm)', p[0] === 'M' && o.veta ? (o.SL < o.SA ? 'Ojo: es menor que el ancho. La veta va con el largo' : 'En el sentido de la veta') : '')}${num(p + '.SA', 'Ancho del tablero (mm)')}${num(p + '.price', 'Precio por tablero')}`;
};
const matEd = m => `<div class="box"><div class="sw big" id="swbig" ${sw(m)}></div>
  ${txt(`M.${m.id}.name`, 'Nombre')}<label class="f">${lbl('Color', m.tex ? 'Se toma de la textura. Se ve en el plano de corte y en el presupuesto' : '')}<input type="color" id="${id(`M.${m.id}.color`)}" data-p="M.${m.id}.color" data-t value="${m.color}"></label>
  <div class="row">${btn('tex', m.tex ? 'Cambiar textura' : 'Cargar textura', m.id, 'class="big"')}${m.tex ? btn('turn', 'Girar textura', m.id) + btn('notex', 'Quitar textura', m.id) : ''}</div>
  <p class="mut">${m.tex ? 'Las líneas de la veta deben verse de arriba abajo en la imagen. Si no, gírala.' : 'Usa una foto del tablero tomada de frente, con luz pareja y la veta de arriba abajo.'}</p>
  ${m.tex ? num(`M.${m.id}.tw`, 'Ancho real de la imagen (mm)', 'Cuánto tablero se ve en la foto, de lado a lado') : ''}
  ${chk(`M.${m.id}.veta`, 'Tiene veta', 'Va a lo largo del tablero; las piezas no se giran al cortar')}${board('M.' + m.id)}
  <div class="row">${btn('delM', 'Quitar melamina', m.id, off(G.mats.length < 2 || used(m.id)))}${btn('ed', 'Listo', m.id)}</div>${used(m.id) ? '<p class="mut">Está en uso en un proyecto, por eso no se puede quitar.</p>' : ''}</div>`;
let eh = null;
const usedH = i =>
  G.hw.hinge === i || [J, ...Object.values(saved)].some(j => j.items.some(s => s.cols.some(c => c.zones.some(q => q.hg === i))));
const hingeEd = h => {
  const p = 'H.' + h.id;
  return `<div class="box">${txt(p + '.name', 'Nombre o modelo', 'Por ejemplo, la marca y la referencia')}${num(p + '.ang', 'Ángulo de apertura (grados)')}${pick(
    p + '.cup',
    'Cazoleta',
    [
      [35, '35 mm'],
      [26, '26 mm']
    ]
  )}${num(p + '.tmin', 'Puerta desde (mm de espesor)')}${num(p + '.tmax', 'Puerta hasta (mm de espesor)')}
  ${chk(p + '.soft', 'Cierre suave')}${chk(p + '.push', 'Se abre empujando', 'Quita las agarraderas y suma un pulsador por hoja')}${chk(p + '.zero', 'Protrusión cero', 'Al abrirse, la puerta despeja el hueco: los cajones interiores van sin suplemento, salvo junto a otra puerta o cajón')}${num(p + '.price', 'Precio por unidad')}
  <div class="row">${btn('delH', 'Quitar bisagra', h.id, off(G.hinges.length < 2 || usedH(h.id)))}${btn('eh', 'Listo', h.id)}</div>${usedH(h.id) ? '<p class="mut">Está en uso, por eso no se puede quitar.</p>' : ''}</div>`;
};
const hdesc = h =>
  `${h.ang}°, puertas de ${h.tmin} a ${h.tmax} mm${h.soft ? ', cierre suave' : ''}${h.push ? ', sin agarradera' : ''}${h.zero ? ', protrusión cero' : ''}`;
// ---------- Logo y marca de agua de los PDF ----------
const WMA = [0, 0.07, 0.13, 0.22]; // opacidad: no, suave, media, fuerte
let WMC = null; // {k: logo del que sale, d, w, h}
// Logo para guardar: si es claro y sin fondo, se le pone uno oscuro para que se vea en papel blanco
function logoJpeg(img, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, w, h);
  const p = x.getImageData(0, 0, w, h).data;
  let a = 0,
    l = 0,
    n = w * h;
  for (let i = 0; i < p.length; i += 4) {
    a += p[i + 3];
    l += p[i + 3] * (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11);
  }
  x.globalCompositeOperation = 'destination-over';
  x.fillStyle = a / 255 / n < 0.95 && a && l / a > 205 ? '#141a33' : '#fff';
  x.fillRect(0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.9);
}
// Tinta del logo sobre blanco y sin márgenes: se quita el fondo de color y lo muy claro se oscurece
async function wmark() {
  const g = G.biz.logo;
  if (!g) return null;
  if (WMC?.k === g.d) return WMC;
  const im = new Image();
  im.src = g.d;
  await im.decode();
  const w = g.w,
    h = g.h,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0, w, h);
  const D = x.getImageData(0, 0, w, h),
    p = D.data;
  const at = (X, Y) => {
      const i = (clamp(Y, [0, h - 1]) * w + clamp(X, [0, w - 1])) * 4;
      return [p[i], p[i + 1], p[i + 2]];
    },
    far = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])),
    K = [at(1, 1), at(w - 2, 1), at(1, h - 2), at(w - 2, h - 2)],
    bg = K[0],
    flat = K.every(q => far(q, bg) < 28);
  let s = 0,
    m = 0,
    x0 = w,
    x1 = -1,
    y0 = h,
    y1 = -1;
  const T = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const q = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]],
      t = (T[i] = flat ? clamp((far(q, bg) - 14) / 50, [0, 1]) : 1);
    s += t;
    m += t * (q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11);
    if (t > 0.3) {
      const X = i % w,
        Y = (i / w) | 0;
      if (X < x0) x0 = X;
      if (X > x1) x1 = X;
      if (Y < y0) y0 = Y;
      if (Y > y1) y1 = Y;
    }
  }
  if (x1 < 0) return null;
  const f = s && m / s > 150 ? 90 / (m / s) : 1;
  for (let i = 0; i < w * h; i++) for (let j = 0; j < 3; j++) p[i * 4 + j] = 255 * (1 - T[i]) + p[i * 4 + j] * f * T[i];
  x.putImageData(D, 0, 0);
  const o = document.createElement('canvas');
  o.width = x1 - x0 + 1;
  o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, -x0, -y0);
  return (WMC = { k: g.d, d: o.toDataURL('image/jpeg', 0.88), w: o.width, h: o.height });
}
function pLogo() {
  const g = G.biz.logo,
    a = WMA[G.biz.wm];
  if (g && WMC?.k !== g.d)
    wmark()
      .then(m => {
        const e = $('wmi');
        if (m && e) e.src = m.d;
      })
      .catch(() => {});
  return `${g ? `<img src="${g.d}" alt="Logo del taller" class="lgo">` : '<p class="mut">Carga el logo de tu carpintería en JPG o PNG. Saldrá en el presupuesto y como marca de agua en todos los PDF.</p>'}
  <div class="row">${btn('logo', g ? 'Cambiar logo' : 'Cargar logo', '', g ? '' : 'class="big"')}${g ? btn('nologo', 'Quitar logo') : ''}</div>
  ${
    g
      ? `<div class="f w">${lbl('Marca de agua en los PDF', 'El logo en diagonal, en todas las páginas')}${seg(
          'wm',
          [
            [0, 'No'],
            [1, 'Suave'],
            [2, 'Media'],
            [3, 'Fuerte']
          ],
          G.biz.wm
        )}</div><div class="wmp" aria-hidden="true">${'<i></i>'.repeat(9)}${a ? `<img id="wmi" src="${WMC?.k === g.d ? WMC.d : g.d}" style="opacity:${a}" alt="">` : ''}</div>`
      : ''
  }`;
}
const SHOP = [
  ['def', 'Proyectos nuevos'],
  ['mats', 'Melaminas y fondo'],
  ['prec', 'Precios de materiales'],
  ['ret', 'Retazos'],
  ['puer', 'Puertas y frentes'],
  ['hin', 'Bisagras'],
  ['caj', 'Cajones y correderas'],
  ['rep', 'Repisas móviles'],
  ['cut', 'Sierra y canto'],
  ['pin', 'Candado de precios'],
  ['gan', 'Mano de obra y ganancia'],
  ['logo', 'Logo y marca de agua'],
  ['biz', 'Datos, moneda y condiciones'],
  ['copia', 'Copia de seguridad'],
  ['ver', 'Versión y actualizaciones']
];
let shopFrom = 'h',
  shopDs = 'm'; // h: se abrió desde el inicio; si no, la pestaña del diseño a la que se vuelve
function goShop(i, from) {
  if (pinLk() && ['prec', 'gan', 'copia'].includes(i)) return pinAsk();
  if (i === 'pin') {
    pinM = '';
    pinF = false;
  }
  pg = 'shop';
  shopFrom = from;
  shopDs = ds;
  for (const [k] of SHOP) OPEN[k] = k === i;
  setTab('g');
  if (from === 'h') edit();
  requestAnimationFrame(() => {
    const e = $('s-' + i),
      p = $('panel');
    if (e) p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - 72;
  });
}
function leaveShop() {
  if (shopFrom === 'h') {
    location.hash = 'inicio';
    showHome(true);
    return;
  }
  ds = shopDs;
  setTab(shopFrom);
}
// Materiales sin precio que este proyecto necesita
function noPrice(C) {
  const t = C.tot;
  return [
    ...new Set(
      C.boards.filter(x => x.n && !x.price).map(x => (x.mat === 'fondo' ? 'tablero de fondo' : `tablero de ${M(x.mat).name}`))
    ),
    t.edge && !G.pr.c && 'canto',
    ...new Set(
      Object.keys(t.ht)
        .map(k => HG(k.split('|')[0]))
        .filter(h => !h.price)
        .map(h => `bisagra ${h.name}`)
    ),
    t.push && !G.pr.e && 'pulsador de apertura',
    t.lift && !G.pr.l && 'pistón o elevador',
    t.stay && !G.pr.b && 'compás con freno',
    C.nslide && !G.pr.s && 'correderas',
    t.pull && !G.pr.j && 'agarraderas',
    t.rod && !G.pr.r && 'barra con soportes',
    t.ls && !G.pr.p && 'patas'
  ].filter(Boolean);
}
const dfl = () => JSON.stringify(G.def) !== JSON.stringify(newG().def);
function pDef() {
  const d = G.def,
    g = (k, t, L, s = '') =>
      `<div class="f w">${lbl(t, s)}${seg(
        'df',
        L.map(([v, n]) => [k + '|' + v, n]),
        k + '|' + d[k]
      )}</div>`;
  return `<p class="mut">Con estos valores empieza cada proyecto nuevo. Los que ya tienes no cambian, y en cada diseño puedes poner otros. Un mueble que agregues a un proyecto copia los espesores, colores y armado del que tengas abierto.</p>
  <h3>Materiales</h3>${pick('D.cb', 'Cuerpo', [['', 'La de cada modelo'], ...mats()])}${pick('D.cf', 'Puertas y frentes', [['', 'La de cada modelo'], ...mats()])}${num('D.t', 'Espesor del tablero (mm)')}
  <h3>Fondo</h3>${g('fo', 'Usar fondo', [
    ['true', 'Con fondo'],
    ['false', 'Sin fondo']
  ])}${
    d.fo
      ? g('bk', 'Posición', [
          ['out', 'Por fuera'],
          ['in', 'Por dentro']
        ]) + chk('D.bg', 'Mismo espesor que lo demás', 'El fondo sale de la misma melamina del cuerpo')
      : ''
  }${d.fo && !d.bg ? num('D.b', 'Espesor del fondo (mm)') : ''}
  <h3>Apoyo en el piso</h3>${g(
    'sup',
    'Apoyo',
    [
      ['', 'Cada modelo'],
      ['z', 'Zócalo'],
      ['p', 'Patas'],
      ['n', 'Nada']
    ],
    'Los muebles colgados no cambian'
  )}${d.sup === 'p' ? num('D.ph', 'Alto de las patas (mm)', 'El alto total del mueble se mantiene') : d.sup === 'n' ? '' : num('D.z', 'Alto del zócalo (mm)', 'Vacío = el de cada modelo')}
  <h3>Armado</h3>${g('top', 'Techo', [
    ['in', 'Entre los costados'],
    ['over', 'Encima']
  ])}${g('bot', 'Base', [
    ['in', 'Entre los costados'],
    ['under', 'Debajo']
  ])}${g('dl', 'Laterales de los cajones', [
    ['out', 'Por fuera'],
    ['in', 'Por dentro']
  ])}${g('db', 'Base de los cajones', [
    ['out', 'Por debajo'],
    ['in', 'Por dentro']
  ])}${pKb('D')}
  <h3>Puertas y cajones</h3>${g('hs', 'Cómo se abren', [
    ['', 'Agarradera'],
    ['g', 'Hueco para la mano'],
    ['p', 'Al empujar']
  ])}${g('sd', 'Cierre de las puertas', CIERRES, 'Suave usa la primera bisagra de tu taller con cierre suave')}${g(
    'sc',
    'Cierre de los cajones',
    [
      ['', 'Como las puertas'],
      ['y', 'Suave'],
      ['n', 'Normal']
    ]
  )}<p class="mut">La posición de las puertas, las luces y la bisagra que usas normalmente están más abajo, en Herrajes y holguras.</p>
  <h3>Medidas al empezar desde cero</h3>${num('D.W', 'Ancho (mm)')}${num('D.H', 'Alto (mm)')}${num('D.D', 'Profundidad (mm)')}
  <div class="row">${btn('dfR', 'Volver a los valores de fábrica', '', off(!dfl()))}</div>`;
}
function pShop() {
  const H = G.hw;
  return `<div class="shopb">${btn('shopB', shopFrom === 'h' ? '← Inicio' : '← Volver al diseño')}<h1>Ajustes del taller</h1></div><p class="mut">Valen para todos tus proyectos, también los que ya tienes, salvo los de Proyectos nuevos. Lo que cambia de un trabajo a otro se elige dentro de cada diseño.</p>${say()}<h2>Al empezar</h2>${sec('def', 'Proyectos nuevos', pDef())}<h2>Materiales</h2>${sec(
    'mats',
    'Melaminas y fondo',
    `<p class="mut">Toca una para cambiar su nombre, color, textura, tablero o precio.</p>
  ${G.mats.map(m => `<button class="mat" data-a="ed" data-v="${m.id}" aria-expanded="${em === m.id}"><span class="sw" ${sw(m)}></span><span>${esc(m.name)}<br><span class="mut" style="font-weight:400">${m.tex ? 'Con textura, ' : ''}${m.SL} × ${m.SA}</span></span><span class="mut">${em === m.id ? 'Cerrar' : 'Editar'}</span></button>${em === m.id ? matEd(m) : ''}`).join('')}
  <div class="row">${btn('addM', '+ Añadir melamina', '', 'class="big"')}</div>
  <h3>Tablero de fondo</h3>${board('G.fondo')}`
  )}
  ${
    pinLk()
      ? ''
      : sec(
          'prec',
          'Precios de materiales',
          `<h3>Tableros, por pieza entera</h3>${G.mats.map(m => num(`M.${m.id}.price`, esc(m.name), `${m.SL} × ${m.SA} mm`)).join('')}${num('G.fondo.price', 'Fondo', `${G.fondo.SL} × ${G.fondo.SA} mm`)}
  <h3>Bisagras, por unidad</h3>${G.hinges.map(h => num(`H.${h.id}.price`, esc(h.name))).join('')}
  <h3>Lo demás</h3>${num('G.pr.c', 'Canto', 'Por metro')}${num('G.pr.s', 'Correderas', 'Por par')}${num('G.pr.j', 'Agarradera', 'Por unidad')}${num('G.pr.e', 'Pulsador de apertura', 'Por unidad')}${num('G.pr.l', 'Pistón o elevador', 'Por unidad')}${num('G.pr.b', 'Compás con freno', 'Por unidad')}${num('G.pr.r', 'Barra con soportes', 'Por unidad')}${num('G.pr.p', 'Pata', 'Por unidad, con sus tornillos')}${num('G.pr.x', 'Tornillería y varios', 'Por mueble')}`
        )
  }
  ${sec(
    'ret',
    'Retazos',
    `<p class="mut">El plano de corte los usa antes de abrir un tablero nuevo.</p>
  ${G.off.map((o, i) => `<div class="f"><span>${mm(o.l)} × ${mm(o.a)}${o.q > 1 ? ` (${o.q})` : ''}<small>${o.mat === 'fondo' ? 'Fondo' : esc(M(o.mat).name)} ${o.t} mm</small></span>${btn('delO', 'Quitar', i)}</div>`).join('') || '<p>Todavía no hay retazos.</p>'}
  <div class="box"><label class="f">${lbl('Material')}<select id="o-mat">${[...mats(), ['fondo', 'Fondo']].map(([v, n]) => `<option value="${v}">${esc(n)}</option>`).join('')}</select></label>
  ${[
    ['t', 'Espesor (mm)', 18],
    ['l', 'Largo, en el sentido de la veta (mm)', ''],
    ['a', 'Ancho (mm)', ''],
    ['q', 'Cantidad', 1]
  ]
    .map(
      ([k, l, v]) =>
        `<label class="f">${lbl(l)}<input type="text" inputmode="numeric" autocomplete="off" id="o-${k}" value="${v}"></label>`
    )
    .join('')}<div class="row">${btn('addO', 'Añadir retazo')}</div></div>
  ${num('G.cut.minL', 'Guardar sobrantes desde (mm de largo)')}${num('G.cut.minA', 'y desde (mm de ancho)')}`
  )}
  <h2>Herrajes y holguras</h2>${sec(
    'puer',
    'Puertas y frentes',
    `${pick(
      'G.hw.door',
      'Posición',
      [
        ['over', 'Por fuera del cuerpo'],
        ['inset', 'Dentro del cuerpo']
      ],
      'La que usan los muebles sin una propia'
    )}${num('G.hw.gap', 'Luz entre puertas (mm)')}${num('G.hw.gapc', 'Luz entre cajones (mm)')}${num('G.hw.gapm', 'Luz entre cajón y puerta (mm)', 'Cuando uno va encima del otro')}<p class="mut">Cada mueble puede llevar otra posición y otras luces, en Diseño.</p>`
  )}
  ${sec(
    'hin',
    'Bisagras',
    `<p class="mut">Son bisagras de cazoleta con valores orientativos. Ajústalos con la ficha de la tuya, o añade tus modelos.</p>
  ${pick(
    'G.hw.hinge',
    'La que usas normalmente',
    G.hinges.map(h => [h.id, h.name]),
    'En cada puerta puedes elegir otra'
  )}
  ${G.hinges.map(h => `<button class="mat" style="grid-template-columns:minmax(0,1fr) auto" data-a="eh" data-v="${h.id}" aria-expanded="${eh === h.id}"><span>${esc(h.name)}<br><span class="mut" style="font-weight:400">${hdesc(h)}</span></span><span class="mut">${eh === h.id ? 'Cerrar' : 'Editar'}</span></button>${eh === h.id ? hingeEd(h) : ''}`).join('')}
  <div class="row">${btn('addH', '+ Añadir bisagra')}</div>`
  )}
  ${sec('caj', 'Cajones y correderas', `${num('G.hw.rail', 'Ancho del riel (mm)', 'Por lado. Lo estándar es 12,7 (½ pulgada). La caja mide el hueco menos dos rieles')}${txt('G.hw.lens', 'Largos de corredera que usas (mm)', 'Separados por comas')}${num('G.hw.rear', 'Espacio libre detrás del cajón (mm)')}${num('G.hw.sup', 'Tiras de suplemento', 'Capas de melamina junto a la bisagra, para cajones detrás de puertas')}`)}
  ${sec('rep', 'Repisas móviles', `${num('G.hw.shelf', 'Holgura (mm)', 'Total, sumando los dos lados')}${num('G.hw.back', 'Retiro (mm)', 'Lo que queda más atrás que el borde')}`)}
  ${sec(
    'cut',
    'Sierra y canto',
    `${num('G.cut.kerf', 'Ancho de la sierra (mm)')}${num('G.cut.trim', 'Refilado del borde (mm)')}${pick(
      'G.cut.canto',
      'Descontar canto',
      [
        [0, 'No (canto delgado)'],
        [1, '1 mm'],
        [2, '2 mm']
      ]
    )}`
  )}
  <h2>Tu negocio</h2>${sec('pin', 'Candado de precios', pPin())}${pinLk() ? '' : sec('gan', 'Mano de obra y ganancia', `${num('G.biz.rate', 'Precio por hora')}${num('G.biz.margin', 'Ganancia sobre el costo (%)')}<p class="mut">Un proyecto puede llevar otros valores, en Precio.</p>`)}${sec('logo', 'Logo y marca de agua', pLogo())}${sec('biz', 'Datos, moneda y condiciones', `${txt('G.biz.name', 'Nombre del taller')}${txt('G.biz.info', 'Dirección y contacto', '', 1)}${txt('G.biz.cur', 'Moneda', '', 0, 'CHF, €, S/…')}${txt('G.biz.taxn', 'Nombre del impuesto')}${num('G.biz.tax', 'Impuesto (%)', '0 = no aparece')}${num('G.biz.valid', 'Días de validez')}${txt('G.biz.terms', 'Condiciones', 'Forma de pago, plazo, garantía', 1)}`)}
  ${canSave() && !pinLk() ? `<h2>Tus datos</h2>` : ''}${canSave() && !pinLk() ? sec('copia', 'Copia de seguridad', `<p class="mut">Guarda melaminas, texturas, herrajes, retazos y proyectos en un archivo.</p><div class="row">${btn('backup', 'Descargar copia')}${btn('imp', 'Restaurar copia')}</div>`) : ''}
  ${WEB ? pVer() : ''}`;
}
// Versión, actualizaciones e historial
function pVer() {
  return `${sec(
    'ver',
    'Versión y actualizaciones',
    `<p><b>Versión ${APP}</b></p><p class="mut">Última actualización: ${new Date(VERSION).toLocaleString('es', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p><p>${navigator.serviceWorker?.controller ? 'Guardada en este dispositivo: funciona sin internet.' : 'Todavía no está guardada para usarla sin internet. Déjala abierta un momento con conexión.'}</p><div class="row">${newV ? btn('apply', 'Aplicar actualización', '', 'class="big"') : btn('upd', 'Buscar actualizaciones')}</div>${
      newV
        ? `<p>${news[0] ? `La versión ${esc(news[0].v)} está lista.` : 'Hay una versión nueva lista.'} Se aplica solo cuando la confirmes.</p>${
            news.length
              ? `<ul>${news
                  .flatMap(x => x.c)
                  .map(t => `<li>${esc(t)}</li>`)
                  .join('')}</ul>`
              : ''
          }`
        : ''
    }<p class="mut" role="status" id="updmsg"></p>
  ${prevV ? (back ? `<div class="box"><p>¿Volver a la versión ${esc(prevV.v)}? Tus diseños se conservan, pero lo que hayas usado de las funciones nuevas puede perderse. Descarga antes una copia.</p><div class="row">${btn('goback', 'Volver a esa versión')}${btn('noback', 'Cancelar')}</div></div>` : `<div class="row">${btn('askback', `Volver a la versión ${esc(prevV.v)}`)}</div>`) : ''}
  ${HIST.length ? `<details><summary style="padding:12px 0;font-weight:600;cursor:pointer">Historial de cambios</summary>${HIST.map(x => `<p style="margin-bottom:0"><b>${esc(x.v)}</b> <span class="mut">${/^\d{4}-\d\d-\d\d$/.test(x.f) ? new Date(x.f + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</span></p><ul style="margin:4px 0 12px">${x.c.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</details>` : ''}`
  )}`;
}
// Al redibujar, el navegador avisa del campo que se va; lo escrito ya se aplicó y el campo puede ser de algo que ya no existe
let redraw = false;
window.addEventListener(
  'change',
  e => {
    if (redraw) e.stopImmediatePropagation();
  },
  true
);
function panel() {
  J.items.forEach(xpBake);
  syncMode();
  cutView();
  pinBody();
  document.body.classList.toggle('wide', 'pcth'.includes(tab));
  document
    .querySelectorAll('nav button')
    .forEach(b => b.setAttribute('aria-selected', b.dataset.tab === (tab === 't' ? 'c' : tab)));
  const p = $('panel'),
    y = p.scrollTop,
    cx = [...p.querySelectorAll('.chips')].map(c => c.scrollLeft),
    ht = {
      h: pFind,
      d: pDesign,
      m: () =>
        wk
          ? pWork()
          : `${sub(
              'ms',
              [
                ['a', 'Armar'],
                ['u', 'Colocar'],
                ['q', 'Equipo']
              ],
              ms
            )}` + (ms === 'a' ? pArm() : ms === 'q' ? pCrew() : pMon()),
      c: pCuts,
      t: pSheets,
      p: pCost,
      g: () => (pg === 'team' ? pTeam() : pShop())
    }[tab]();
  redraw = true;
  try {
    p.innerHTML = ht;
  } finally {
    redraw = false;
  }
  const sh = tab === 'g';
  if (document.body.classList.contains('atshop') !== sh) {
    document.body.classList.toggle('atshop', sh);
    if (!sh) {
      syncView();
      draw();
      if (is3) {
        size3();
        build3();
      }
    }
  }
  p.scrollTop = y;
  headY();
  p.querySelectorAll('.chips').forEach((c, i) => {
    c.scrollLeft = cx[i] || 0;
  });
  showChip();
  $('name').value = nameJ() ? J.name : S.name;
  $('name').setAttribute('aria-label', nameJ() ? 'Nombre del proyecto' : 'Nombre del mueble');
  btns();
  if (T && is3) dims3();
}
// El mueble elegido queda a la vista en su fila
let chipK = '';
function showChip() {
  const k = tab + J.key + J.cur + (ds === 'l');
  if (k === chipK) return;
  chipK = k;
  for (const b of $('panel').querySelectorAll('.dhead .chips [aria-pressed=true]')) {
    const c = b.parentElement,
      x = b.offsetLeft - c.offsetLeft;
    if (x < c.scrollLeft || x + b.offsetWidth > c.scrollLeft + c.clientWidth) c.scrollLeft = x - 20;
  }
}
// Actualiza resultados sin redibujar los campos, para no perder el foco al escribir.
// No vuelve a crear botones si nada cambió: se perdería el toque que se está haciendo
const same = (i, f) => {
  const e = $(i);
  if (!e) return;
  const t = document.createElement('template');
  t.innerHTML = f();
  if (t.innerHTML !== e.innerHTML) e.innerHTML = t.innerHTML;
};
function live() {
  for (const e of $('panel').querySelectorAll('[data-sum]')) e.textContent = SUM[e.dataset.sum]();
  if (isSet()) monLive();
  same('fit', fitH);
  if (aj && $('ajb')) same('ajb', ajBody);
  if (room()) {
    same('rplan', planSVG);
    same('rfree', freeH);
    same('rwarn', () => warnL(roomWarns()));
    same('rfix', tapaH);
    if (J.mon.ct) same('ctinfo', topInfo);
  }
  if ($('warns')) {
    $('warns').innerHTML = warnE();
    $('tips').innerHTML = warnT();
  }
  if (tab === 'p' && !pinLk() && $('out')) $('out').innerHTML = costOut();
  const z = zone();
  if ($('i-q-h')) {
    $('i-q-h').placeholder = z.h;
    $('i-c-w').placeholder = R.cols[sel.c].w;
    z.pos?.forEach((p, i) => {
      const e = $('i-q-sp-' + i);
      if (e && e !== document.activeElement) e.value = Math.round(p);
    });
  }
  if ($('linfo')) $('linfo').textContent = linfo();
  if ($('skinfo')) {
    $('skinfo').textContent = skI();
    $('i-S-skx').placeholder = Math.round(R.sink?.x || 0);
  }
  if ($('pinfo')) {
    $('pinfo').textContent = pinfo();
    $('i-S-pn').placeholder = R.hw.leg;
  }
  if ($('tinfo')) {
    const q = cur()[1],
      b = fronts()[0];
    if (b) {
      const h = handle(b, S.H);
      $('tinfo').textContent = tinfo();
      for (const [k, v] of [
        ['tx', h.cx],
        ['ty', h.cy]
      ]) {
        const e = $('i-q-' + k);
        e.placeholder = Math.round(v);
        if (e !== document.activeElement) e.value = q[k] || '';
      }
      for (const e of $('panel').querySelectorAll('[data-a=tp],[data-a=tq]')) {
        const y = e.dataset.a === 'tp';
        e.setAttribute(
          'aria-pressed',
          !(y ? q.ty : q.tx) && e.dataset.v === (q[e.dataset.a] || (y ? (q.k === 'drawer' ? 'm' : '') : 'c'))
        );
      }
      const n = $('panel').querySelector('[data-a=trNo]');
      if (n) n.disabled = !hasTr(q);
    }
  }
  if ($('binfo')) $('binfo').textContent = boxInfo();
  if ($('hinfo')) {
    $('hinfo').textContent = hinfo(z).replace(/&\w+;/g, '');
    $('i-q-hn').placeholder = z.hn;
  }
  if ($('i-q-ih')) $('i-q-ih').placeholder = z.ih;
}
