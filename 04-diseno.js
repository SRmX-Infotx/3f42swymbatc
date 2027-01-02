// Pestaña Diseño: campos y botones del panel (num, txt, chk, seg, btn, sec), medidas, espacios, agarraderas y piezas a medida.

// ---------- Campos: data-p dice qué dato cambia ----------
// S = mueble actual, I.n = mueble n, M.id = melamina, G = taller, J = proyecto, q/c = espacio y columna elegidos
function ref(p) {
  const a = p.split('.');
  let o = {
    S,
    G,
    J,
    U: curU(),
    W: wall(),
    V: J.mon.walls,
    Q: room(),
    CT: J.mon.ct,
    X: cxp(),
    O: oRef(),
    D: G.def,
    I: J.items,
    q: cur()[1],
    c: cur()[0]
  }[a[0]];
  if (a[0] === 'M' || a[0] === 'H' || a[0] === 'E') {
    o = a[0] === 'M' ? M(a[1]) : a[0] === 'H' ? HG(a[1]) : EM(a[1]);
    a.splice(1, 1);
  }
  for (const k of a.slice(1, -1)) o = o?.[k];
  return [o, a[a.length - 1]];
}
const lim = p =>
    LIM[
      p
        .replace(/^([MH])\.[^.]+/, '$1')
        .replace(/^I\.\d+/, 'I')
        .replace(/^V\.\d+/, 'V')
        .replace(/^Q\.c\.\d+/, 'Q.c')
    ],
  id = p => 'i-' + p.replaceAll('.', '-');
const lbl = (l, s) => `<span>${l}${s ? `<small>${s}</small>` : ''}</span>`;
const num = (p, l, s = '', ph = '') => {
  if (pinLk() && PMON.test(p)) return '';
  const [o, k] = ref(p),
    z =
      (/^(q\.(h|ih|hn|rw|tx|ty|oh)|c\.w)$|price$|\.pr\.|rate$|extra$|hrs$|^CT\.pr$|^J\.mn\.[wc]$|^S\.(g[dcm]|pn|skx|skp)$|^[SD]\.kb$|^W\.w$|^V\.\d+\.w$|^Q\.(h|fr)$/.test(
        p
      ) &&
        !o[k]) ||
      o[k] == null;
  return `<label class="f">${lbl(l, s)}<input type="text" inputmode="decimal" autocomplete="off" id="${id(p)}" data-p="${p}" value="${z ? '' : o[k]}" placeholder="${ph || (z ? 0 : '')}"></label>`;
};
const txt = (p, l, s = '', area = 0, ph = '') => {
  const [o, k] = ref(p);
  return `<label class="f w">${lbl(l, s)}${area ? `<textarea rows="3" id="${id(p)}" data-p="${p}" data-t placeholder="${ph}">${esc(o[k])}</textarea>` : `<input type="text" id="${id(p)}" data-p="${p}" data-t value="${esc(o[k])}" placeholder="${ph}">`}</label>`;
};
const pick = (p, l, list, s = '') => {
  const [o, k] = ref(p);
  return `<label class="f">${lbl(l, s)}<select id="${id(p)}" data-p="${p}">${list.map(([v, n]) => `<option value="${v}"${v == o[k] ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
};
const chk = (p, l, s = '') => {
  const [o, k] = ref(p);
  return `<label class="f">${lbl(l, s)}<input type="checkbox" id="${id(p)}" data-p="${p}"${o[k] ? ' checked' : ''}></label>`;
};
const step = (a, l, v) =>
  `<div class="f"><span>${l}</span><span class="st"><button data-a="${a}-" aria-label="Menos: ${l}">−</button><b>${v}</b><button data-a="${a}+" aria-label="Más: ${l}">+</button></span></div>`;
const seg = (a, list, v) =>
  `<div class="seg">${list.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${k == v}">${n}</button>`).join('')}</div>`;
const btn = (a, t, v = '', o = '') => `<button data-a="${a}" data-v="${v}" ${o}>${t}</button>`,
  off = c => (c ? ' disabled' : '');
const say = () =>
  `<p class="mut" role="status">${full ? 'No queda espacio en este navegador: los últimos cambios no se están guardando. Descarga una copia y quita alguna textura o proyecto.' : esc(note)}</p>`;
const canSave = () => dl || !window.claude?.use,
  noSave = '<p class="mut">En esta vista no se pueden descargar archivos.</p>';
const mats = () => G.mats.map(m => [m.id, m.name]);

// ---------- Categorías plegables ----------
// Cada una recuerda si está abierta y, cerrada, resume lo que contiene
const OKEY = 'taller-melamina-secciones';
let OPEN = {};
try {
  OPEN = JSON.parse(localStorage.getItem(OKEY)) || {};
} catch {}
const FCL = (s, b) => M(b.bf ? s.cf : s.cl || s.cf); // color de una hoja exterior: el frente ciego va como las puertas
const plus = a => a.filter(Boolean).join(', ');
const mil = v => fmt(v, v % 1 ? 1 : 0),
  lights = (a, b, c) => (a === b && b === c ? `${mil(a)} mm` : `${mil(a)}, ${mil(b)} y ${mil(c)} mm`);
const isIn = (s = S) => (s.dpos || G.hw.door) === 'inset',
  posSeg = () =>
    seg(
      'dpos',
      [
        ['over', 'Por fuera'],
        ['inset', 'Por dentro']
      ],
      isIn() ? 'inset' : 'over'
    ); // frentes por fuera del cuerpo o entre las paredes
const SUM = {
  def: () => `Tablero de ${G.def.t} mm, ${G.def.fo ? `fondo de ${G.def.bg ? G.def.t : G.def.b} mm` : 'sin fondo'}`,
  lib: () => (S.xp?.length ? `${S.xp.length} pieza${S.xp.length > 1 ? 's' : ''}` : 'Repisas y paneles'),
  cub: () => (J.mon?.ct ? `${J.mon.ct.n}, ${ctM(J.mon.ct.mm)}` : 'No lleva'),
  pin: () => (!cnd ? 'Sin candado' : pinLk() ? 'Cerrado' : 'Abierto ahora'),
  luz: () => `${isIn() ? 'Por dentro' : 'Por fuera'}, luz ` + lights(S.gd || G.hw.gap, S.gc || G.hw.gapc, S.gm || G.hw.gapm),
  med: () => `${S.W} × ${S.pat && S.tot ? S.H + S.ph : S.H} × ${S.D} mm${S.q > 1 ? `, ${S.q} iguales` : ''}`,
  mel: () => `${M(S.cb).name}${S.cf !== S.cb ? ` y ${M(S.cf).name}` : ''}, ${S.t} mm`,
  for: () =>
    plus([S.ll && 'izquierdo', S.lr && 'derecho', S.lt && 'arriba', lbOn(S) && 'abajo']) +
      (hasF(S) && S.cl && S.cl !== S.cf ? `, ${M(S.cl).name}` : '') || 'Sin forro',
  tar: () => (S.sk ? `${S.skn === 2 ? 'Dos tinas' : 'Una tina'}, ${S.skw} × ${S.skd} mm` : 'No lleva'),
  fon: () =>
    S.fo ? `Por ${S.bk === 'in' ? 'dentro' : 'fuera'}, ${S.bg ? 'igual que el cuerpo, ' : ''}${bfOf(S)} mm` : 'Sin fondo',
  cjs: () =>
    `Laterales por ${S.dl === 'in' ? 'dentro' : 'fuera'}, base ${S.db === 'in' ? 'interna' : 'externa'} de ${kbOf(S)} mm`,
  tir: () => {
    const q = cur()[1];
    return hasTr(q) ? 'A tu medida' : 'Automática';
  },
  bis: () => `${doorH(S, cur()[1]).name}, ${zone().hp?.length || 0} por hoja`,
  pro: () => J.name,
  ver: () => (newV ? 'Hay una nueva' : APP),
  mats: () => `${G.mats.length} melaminas`,
  puer: () => `${G.hw.door === 'inset' ? 'Dentro del cuerpo' : 'Por fuera'}, luz ${lights(G.hw.gap, G.hw.gapc, G.hw.gapm)}`,
  hin: () => HG('').name,
  caj: () => `Riel de ${fmt(G.hw.rail, G.hw.rail % 1 ? 1 : 0)} mm`,
  rep: () => `Holgura ${fmt(G.hw.shelf, G.hw.shelf % 1 ? 1 : 0)} mm, retiro ${G.hw.back} mm`,
  cut: () => `Sierra ${fmt(G.cut.kerf, G.cut.kerf % 1 ? 1 : 0)} mm, refilado ${G.cut.trim} mm`,
  ret: () => {
    const n = G.off.reduce((a, o) => a + o.q, 0);
    return n ? `${n} guardado${n > 1 ? 's' : ''}` : 'Ninguno';
  },
  biz: () => G.biz.name || 'Sin completar',
  logo: () => (G.biz.logo ? ['Sin marca de agua', 'Marca suave', 'Marca media', 'Marca fuerte'][G.biz.wm] : 'Sin logo'),
  cor: () =>
    `${{ over: 'Techo encima', in: 'Techo entre costados', l: 'Techo sobre el izquierdo', r: 'Techo sobre el derecho' }[S.top]}, ${S.bot === 'under' ? 'base debajo' : 'base entre costados'}`,
  ord: () => {
    const g = zone();
    return `${S.cols.length > 1 ? S.cols.length + ' columnas' : 'Una columna'}, ${g.w} mm`;
  },
  man: () => {
    const n = careOf().filter(t => !mnOn(t.k)).length,
      e = Object.keys(J.mn.ed).length || Object.keys(G.man.ed).length;
    return (
      [e && 'Con tus cambios', n && `${n} tema${n > 1 ? 's' : ''} sin incluir`].filter(Boolean).join(', ') ||
      'Textos, temas y garantía'
    );
  },
  cli: () => [J.name, J.client.split('\n')[0]].filter(Boolean).join(', '),
  mano: () =>
    `${fmt(
      J.items.reduce((a, s) => a + s.hrs * s.q, 0),
      1
    )} h, ganancia ${fmt(mgOf(J, G), mgOf(J, G) % 1 ? 1 : 0)} %`,
  gan: () => `${G.biz.rate ? money(G.biz.rate) + ' por hora, ' : ''}${fmt(G.biz.margin, G.biz.margin % 1 ? 1 : 0)} %`,
  copia: () => 'Todo en un archivo',
  prec: () => {
    const n = [...G.mats, ...G.hinges, G.fondo].filter(x => !x.price).length + ['c', 's', 'j', 'p'].filter(k => !G.pr[k]).length;
    return n ? `${n} sin precio` : 'Completos';
  },
  cie: () => (S.bs ? `${S.bw} mm a la ${S.bs === 'l' ? 'izquierda' : 'derecha'}` : 'No lleva'),
  esq0: () => CT[room()?.c[0].t] || '',
  esq1: () => CT[room()?.c[1].t] || '',
  hol: () => `${room()?.hg} mm contra la pared`,
  seq: () => MODES[seqOf(S)][0],
  ens: () => EMODES[eMode()][0],
  uni: () => {
    const n = Object.values(joinN()).reduce((a, b) => a + b, 0);
    return n ? `${n} tornillos` : 'Ninguna';
  },
  lista: () => `${J.mon.pl.length} mueble${J.mon.pl.length > 1 ? 's' : ''}`,
  org: () => (J.mon.walls.length > 1 ? `${J.mon.walls.length} paredes` : wall().w ? `${wall().w} mm de ancho` : '1 pared'),
  traer: () => 'Nuevo o de otro proyecto'
};
const sec = (id, t, html, def) =>
  `<details class="sec" id="s-${id}" data-sec="${id}"${(OPEN[id] ?? def) ? ' open' : ''}><summary><span>${t}</span>${SUM[id] ? `<small data-sum="${id}">${esc(SUM[id]())}</small>` : ''}</summary>${html}</details>`;
$('panel').addEventListener(
  'toggle',
  e => {
    const k = e.target.dataset?.sec;
    if (!k || OPEN[k] === e.target.open) return;
    OPEN[k] = e.target.open;
    try {
      localStorage.setItem(OKEY, JSON.stringify(OPEN));
    } catch {}
  },
  true
);
// ---------- Diseño ----------
const warns = (L = [R]) => {
  const w = (r, t, c) =>
    r[t].map(x => `<li class="${c}">${L.length > 1 ? esc(J.items[L.indexOf(r)].name) + '. ' : ''}${x}</li>`).join('');
  const h = L.map(r => w(r, 'err', 'e')).join('') + (L.length > 1 ? '' : w(L[0], 'warn', ''));
  return h ? `<ul class="warn">${h}</ul>` : '';
};
function shelves(q, g) {
  if (!q.s) return '';
  return (
    `<p class="mut">${q.k === 'door' && !opened ? 'Pulsa Puertas, arriba, para abrirlas y arrastra las repisas' : 'Arrastra las repisas en el dibujo'}, o escribe su altura: el espacio libre desde ${q.k === 'door' && q.i ? 'la repisa que cubre los cajones' : 'la base'} hasta la repisa.</p>` +
    g.pos
      .map(
        (p, i) =>
          `<div class="f"><label for="i-q-sp-${i}">Altura de la repisa ${i + 1} (mm)${q.s > 1 && (!i || i === q.s - 1) ? `<small>${i ? 'La de más arriba' : 'La de más abajo'}</small>` : ''}</label><span class="st"><input type="text" inputmode="numeric" autocomplete="off" id="i-q-sp-${i}" data-p="q.sp.${i}" value="${Math.round(p)}"><button data-a="delS" data-v="${i}" aria-label="Quitar la repisa ${i + 1}">✕</button></span></div>`
      )
      .reverse()
      .join('') +
    `<div class="row">${btn('even', 'Repartir por igual')}</div>`
  );
}
const boxInfo = () => {
    const g = zone();
    return g.bw > 0
      ? `La caja mide ${g.bw} mm de ancho por fuera, y la trasera ${Math.max(0, g.bw - (S.dl === 'in' ? 0 : 2 * S.t))} mm.`
      : '';
  },
  rails = () =>
    num('q.rw', 'Ancho del riel (mm)', 'Por lado. Vacío = el del taller', G.hw.rail) +
    `<p class="mut" id="binfo">${boxInfo()}</p>`;
const pinfo = () =>
  `Lleva ${R.hw.leg} pata${R.hw.leg > 1 ? 's' : ''} y ${R.hw.ls} tornillo${R.hw.ls > 1 ? 's' : ''} para fijarlas. Elige tornillos más cortos que el tablero de ${S.t} mm. El cuerpo mide ${R.ext.y1 + R.lb} mm de alto; con las patas, ${R.ext.y1 + R.lg} mm.`;
const linfo = () => {
  const E = R.ext;
  return `Con forro, el mueble mide ${E.x1 - E.x0} × ${E.y1 + R.lb} mm${S.pat ? ', sin contar las patas' : ''}. Las hojas tienen ${Math.round(R.ld)} mm de fondo. Atorníllalas desde dentro del cuerpo con tornillos de ${Math.floor((2 * S.t - 5) / 5) * 5} mm como máximo, para que no asomen.`;
};
const joinY = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : String(a[0] ?? ''));
const lift = g =>
  !g.ns
    ? ''
    : g.q === 'up'
      ? ` Lleva ${g.ns} ${g.ns > 1 ? 'pistones o elevadores' : 'pistón o elevador'}. Factor de potencia (alto × peso): ${g.lf}. Con pistones, entre ${Math.ceil(g.lf / 180) * 10} y ${Math.ceil(g.lf / 90) * 10} N en total, según dónde se fijen; elige con la tabla del fabricante.`
      : ` Lleva ${g.ns} ${g.ns > 1 ? 'compases' : 'compás'} con freno para sostenerla abierta a 90°.`;
const hinfo = g =>
  g.hp
    ? `Montaje: ${joinY(g.mt.map(m => `${MOUNT[m][0]} (${MOUNT[m][1]})`))}. Cada hoja pesa unos ${Math.round(g.kg)} kg. ${g.ns ? `Perforado desde el borde izquierdo: ${joinY(g.hp)} mm.` : `Alturas de perforado desde abajo: ${joinY(g.hp)} mm.`}${lift(g)}${HG(g.hg).push ? ' Se abre empujando, sin agarradera.' : ''}${HG(g.hg).zero && !g.ns ? (g.zn ? ' Aquí la puerta no despeja del todo el hueco, por la puerta o el cajón de al lado, o por ir dentro del cuerpo: los cajones interiores sí llevan suplemento en ese lado.' : ' Los cajones interiores no necesitan suplemento.') : ''}`
    : '';
// Cierre suave o normal: de todo el mueble (Detalles) o solo de las puertas del espacio q
const CIERRES = [
  ['', 'Según la bisagra'],
  ['y', 'Suave'],
  ['n', 'Normal']
];
function pClose(q) {
  const D = zsOf(S).filter(z => z.k === 'door'),
    no = G.hinges.some(h => h.soft && !h.push)
      ? ''
      : 'No hay bisagras con cierre suave en tu taller. Agrega una en Herrajes y holguras';
  if (!D.length) return '';
  if (q) {
    const h = doorH(S, q);
    return opOf(S, q) === 'p' || h.push
      ? ''
      : segO(
          'zsd',
          q.d === 2 && q.dir === 'side' ? 'Cierre de estas puertas' : 'Cierre de esta puerta',
          no || `Bisagra: ${esc(h.name)}`,
          CIERRES.slice(1),
          h.soft ? 'y' : 'n'
        );
  }
  const L = [...new Set(D.filter(z => opOf(S, z) !== 'p').map(z => doorH(S, z).name))],
    own = D.filter(z => z.hg).length;
  return (
    segO(
      'sd',
      'Cierre de las puertas',
      no || (L.length ? `Bisagra: ${esc(joinY(L))}` : 'Con pulsador no llevan cierre suave'),
      CIERRES,
      S.sd || ''
    ) +
    (own
      ? `<p class="mut">${own > 1 ? `${own} espacios tienen` : 'Un espacio tiene'} su propia bisagra. Lo que elijas aquí cambia todos.</p>`
      : '') +
    (J.items.some(s => (s.sd || '') !== (S.sd || '') && zsOf(s).some(z => z.k === 'door'))
      ? `<div class="row">${btn('sdAll', 'Usar este cierre en todos los muebles')}</div>`
      : '')
  );
}
// Espesor de la base de los cajones. p = S (este mueble) o D (proyectos nuevos)
function pKb(p) {
  const o = p === 'S' ? S : G.def;
  return (
    chk(p + '.kg', 'Base de la misma melamina del cuerpo', `De ${o.t} mm, el espesor del tablero`) +
    (o.kg
      ? ''
      : num(p + '.kb', 'Espesor de la base de los cajones (mm)', `Vacío = ${o.b} mm, el del tablero de fondo`, String(o.b)))
  );
}
// ---------- Agarraderas ----------
const fronts = () => R.boxes.filter(b => b.mat === 'f' && !b.nopull && b.mv.slice(1).startsWith(`${sel.c}-${sel.z}-`)),
  tinfo = () => {
    const b = fronts()[0];
    return b ? `Para perforar: ${handleAt(b, S.H)}.` : '';
  };
const TR = ['to', 'tp', 'ty', 'tq', 'tx'],
  hasTr = q => TR.some(k => q[k]),
  noTr = q => Object.assign(q, { to: '', tp: '', ty: 0, tq: '', tx: 0 }),
  likeTr = q => S.cols.flatMap(c => c.zones).filter(z => z !== q && z.k === q.k && z.dir === q.dir);
// Cómo se abren puertas y cajones: en todo el mueble (Detalles) o solo en el espacio q
const hsT = {
    g: 'Sin agarraderas: queda un hueco sobre cada frente, con una tira de melamina metida detrás',
    p: 'Sin agarraderas: un pulsador por cada puerta y cajón'
  },
  HSL = [
    ['', 'Agarradera'],
    ['g', 'Hueco para la mano'],
    ['p', 'Al empujar']
  ];
const ownO = q => !!(q.os || q.ob || q.oh),
  clrO = q => {
    delete q.os;
    delete q.ob;
    delete q.oh;
  },
  segO = (a, t, s, L, v) => `<div class="f w">${lbl(t, s)}${seg(a, L, v)}</div>`;
function pRoof() {
  const ov = S.top === 'over' && S.tv;
  return S.sk || isIn()
    ? ''
    : segO(
        'tv',
        'Techo',
        ov
          ? `Va encima de los costados y sale ${S.t + 1} mm, al ras con los frentes`
          : 'Hasta la cara de los frentes, tapa por arriba el hueco',
        [
          ['0', 'Normal'],
          ['1', 'Hasta los frentes']
        ],
        ov ? '1' : '0'
      );
}
function pOpen(q) {
  if (q) {
    const m = opOf(S, q),
      dr = q.k === 'drawer',
      side = !dr && q.dir === 'side',
      Z = zsOf(S).filter(z => z.k !== 'open'),
      key = z => opOf(S, z) + (opOf(S, z) === 'g' ? ghOf(S, z) + '|' + hbOf(S, z) : '');
    return (
      segO(
        'zhs',
        dr ? 'Cómo se abren estos cajones' : q.d === 2 && side ? 'Cómo se abren estas puertas' : 'Cómo se abre esta puerta',
        hsT[m] || 'Solo cambia este espacio',
        HSL,
        m
      ) +
      (m === 'g'
        ? num('q.oh', 'Alto del hueco (mm)', 'De 20 a 50. Lo cómodo es de 30 a 40', S.hg) +
          (side
            ? q.i
              ? '<p class="mut">Con cajones detrás, el hueco va arriba.</p>'
              : segO(
                  'zhb',
                  'Hueco de esta puerta'.replace('esta puerta', q.d === 2 ? 'estas puertas' : 'esta puerta'),
                  'En lo alto conviene abajo',
                  [
                    ['t', 'Arriba'],
                    ['b', 'Abajo']
                  ],
                  hbOf(S, q) || 't'
                )
            : '') +
          (sel.z ? '' : pRoof())
        : '') +
      (Z.some(z => key(z) !== key(q)) ? `<div class="row">${btn('zAll', 'Usar en todo el mueble')}</div>` : '')
    );
  }
  const n = zsOf(S).filter(z => z.k !== 'open' && ownO(z)).length;
  return (
    segO('hs', 'Cómo se abren', hsT[S.hs] || 'Para un solo espacio, tócalo en el dibujo', HSL, S.hs) +
    (n
      ? `<p class="mut">${n > 1 ? `${n} espacios tienen` : 'Un espacio tiene'} su propio ajuste. Lo que elijas aquí cambia todos.</p>`
      : '') +
    (S.hs === 'g'
      ? num('S.hg', 'Alto del hueco (mm)', 'De 20 a 50. Lo cómodo es de 30 a 40') +
        (zsOf(S).some(q => q.k === 'door' && q.dir === 'side')
          ? segO(
              'hb',
              'Hueco de las puertas',
              'En muebles colgados conviene abajo',
              [
                ['', 'Arriba'],
                ['b', 'Abajo']
              ],
              S.hb
            )
          : '')
      : '') +
    (anyG(S) ? pRoof() : '') +
    (J.items.some(s => s.hs !== S.hs || (S.hs === 'g' && (s.hg !== S.hg || s.hb !== S.hb)))
      ? `<div class="row">${btn('hsAll', 'Usar en todos los muebles')}</div>`
      : '')
  );
}
function pHandle(q) {
  const b = fronts()[0];
  if (!b) return '';
  const h = handle(b, S.H),
    dr = q.k === 'drawer',
    side = !!b.door,
    many = likeTr(q).length;
  return sec(
    'tir',
    dr ? 'Agarraderas de estos cajones' : q.d === 2 ? 'Agarraderas de estas puertas' : 'Agarradera de esta puerta',
    `<p class="mut">${opened ? 'Pulsa Puertas, arriba, para cerrarlas y arrástrala' : 'Arrástrala en el dibujo'}, o elige su sitio aquí.</p>
  <div class="f w"><span>Altura</span>${seg('tp', [...(dr ? [] : [['', 'Auto']]), ['t', 'Arriba'], ['m', 'Centro'], ['b', 'Abajo']], q.ty ? '-' : q.tp || (dr ? 'm' : ''))}</div>
  ${num('q.ty', 'Altura exacta (mm)', `Del borde de abajo ${dr ? 'del frente' : 'de la puerta'} al centro de la agarradera`, Math.round(h.cy))}
  ${
    side
      ? ''
      : `<div class="f w"><span>De lado a lado</span>${seg(
          'tq',
          [
            ['l', 'Izquierda'],
            ['c', 'Centro'],
            ['r', 'Derecha']
          ],
          q.tx ? '-' : q.tq || 'c'
        )}</div>`
  }
  ${num('q.tx', side ? 'Distancia al canto (mm)' : 'Desde la izquierda (mm)', side ? 'Del canto que se abre al centro de la agarradera' : 'Del borde izquierdo al centro de la agarradera', Math.round(h.cx))}
  <div class="f w"><span>Cómo va puesta</span>${seg(
    'to',
    [
      ['v', 'Vertical'],
      ['h', 'Horizontal']
    ],
    h.o
  )}</div><p class="mut" id="tinfo">${tinfo()}</p>
  <div class="row">${many ? btn('trAll', dr ? 'Usar en todos los cajones' : 'Usar en todas las puertas') : ''}${btn('trNo', 'Volver a la automática', '', off(!hasTr(q)))}</div>`
  );
}
const warnE = () => (R.err.length ? `<ul class="warn">${R.err.map(x => `<li class="e">${x}</li>`).join('')}</ul>` : ''),
  warnT = () => (R.warn.length ? `<h3>Ten en cuenta</h3><ul class="warn">${R.warn.map(x => `<li>${x}</li>`).join('')}</ul>` : ''); // errores arriba, consejos al final
let ds = 'm',
  cs = 'l'; // parte abierta de Diseño y de Cortes
const sub = (a, L, v) =>
    `<div class="sub" role="group" style="grid-template-columns:repeat(${L.length},auto)">${L.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div>`,
  nxt = (t, a, v) => `<div class="nxt">${btn(a, t, v)}</div>`;
const icn = p =>
    `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${p}</svg>`,
  IC = {
    s: icn('<path d="M4 3h16v18H4zM4 12h16"/>'),
    p: icn('<path d="M4 3h16v18H4zM15.500 10v4"/>'),
    c: icn('<path d="M4 3h16v18H4zM4 12h16M10 7.500h4M10 16.500h4"/>'),
    d: icn('<path d="M4 3h16v18H4zM12 3v18"/>')
  };
const subC = () =>
  sub(
    'cs',
    [
      ['l', 'Piezas'],
      ['t', 'Plano de corte'],
      ['e', 'Etiquetas']
    ],
    tab === 't' ? 't' : cs
  );
const isB = () => !!S.bs && sel.c === (S.bs === 'l' ? 0 : S.cols.length - 1);
// Qué parte se cambia: todo el espacio o uno de los huecos que dejan sus repisas
function pGaps(q, g) {
  const L = gapsQ(q, g),
    n = L.length;
  if (!n) return '';
  const O = [[-1, 'Todo'], ...L.map((_, i) => [i, gapName(i, n)]).reverse()],
    i = gapN();
  return `<h3>Qué parte quieres cambiar</h3><div class="gaps">${O.map(([k, t]) => `<button data-a="gp" data-v="${k}" aria-pressed="${k === i}">${t}${k < 0 ? '' : `<small>${Math.round(L[k].hi - L[k].lo)} mm</small>`}</button>`).join('')}</div>
  <p class="mut">${i < 0 ? `Cada repisa separa dos huecos. Elige uno para ponerle puerta o cajones y dejar ${n > 2 ? 'los demás' : 'el otro'} como ${n > 2 ? 'están' : 'está'}.${n > 3 ? ' El 1 es el de más abajo.' : ''}` : 'Al ponerle puerta o cajones, las repisas que lo limitan pasan a ser fijas.'}</p>`;
}
// Encabezado fijo de Diseño: el lugar, los muebles en dos filas (arriba los colgados, abajo los del piso) y las partes del mueble
function pHead() {
  const row = { h: [], f: [] };
  J.items.forEach((s, i) => {
    for (const k of ['h', 'f']) {
      const L = J.mon.pl.filter(p => p.id === s.id && (p.y >= 1 ? 'h' : 'f') === k);
      if (L.length) row[k].push({ s, i, n: L.length, at: Math.min(...L.map(p => p.w * 1e6 + p.x)) });
    }
  });
  const two = row.h.length && row.f.length,
    fila = (k, t) => {
      const L = row[k].sort((a, b) => a.at - b.at || a.i - b.i);
      return L.length
        ? `<div class="mrow">${row.h.length ? `<small>${t}</small>` : ''}<div class="chips" role="group" aria-label="${t}">${L.map(({ s, i, n }) => btn('item', esc(s.name) + (n > 1 ? ` × ${n}` : ''), i, `data-n="${n}" aria-pressed="${ds !== 'l' && i === J.cur}"`)).join('')}</div></div>`
        : '';
    };
  return `<div class="dhead"><div class="dnav"><button data-a="ds" data-v="l" class="lug" aria-pressed="${ds === 'l'}"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 23V6l10-3 10 3v17M3 18l6-3h8l6 3M9 15V5M17 15V5"/></svg>Lugar</button><div class="mrows">${fila('h', 'Colgados')}${fila('f', 'En el piso')}</div>${btn('adding', '<b aria-hidden="true">+</b>', '', 'class="mas" aria-label="Añadir un mueble" aria-expanded="' + adding + '"')}</div>
  ${
    ds === 'l'
      ? ''
      : `${
          des() && is3 && room()
            ? `<div class="dver">${[
                ['solo', 'Ver solo este mueble', !inRoom()],
                ['toR', 'Verlo en el lugar', inRoom()]
              ]
                .map(([a, t, on]) => btn(a, t, '', `aria-pressed="${on}"`))
                .join('')}</div>`
            : ''
        }${sub(
          'ds',
          [
            ['m', 'Medidas'],
            ['e', 'Espacios'],
            ['a', 'Materiales'],
            ['x', 'Detalles']
          ],
          ds
        )}`
  }</div>`;
}
// Con poca altura (teléfono) solo quedan fijas las partes del mueble; lo demás del encabezado se va con el desplazamiento
function headY() {
  const p = $('panel'),
    h = p.querySelector('.dhead');
  if (!h) {
    p.style.removeProperty('--sm');
    return;
  }
  const s = h.querySelector('.sub')?.offsetHeight || 0,
    all = p.clientHeight >= 540,
    H = h.offsetHeight;
  h.style.top = all ? '0px' : `${s - H}px`;
  p.style.setProperty('--sm', (all ? H : s) + 12 + 'px');
}
// Color del forro. Vacío = el de las puertas
const hasF = s => s.ll || s.lr || s.lt || lbOn(s),
  clP = () => pick('S.cl', 'Forro exterior', [['', 'Igual que las puertas'], ...mats()]);
const clAll = () =>
  J.items.filter(s => s !== S && hasF(s) && s.cl !== S.cl).length
    ? `<div class="row">${btn('clAll', 'Usar este color de forro en todos')}</div>`
    : '';
const pCl = () =>
  hasF(S)
    ? clP() + clAll()
    : `<div class="f"><span>Forro exterior<small>Este mueble no lleva</small></span>${btn('goF', 'Poner forro')}</div>`;
// Tarja: dónde va, qué hueco pide y qué cambia en el mueble
const skI = () => {
  const k = R.sink;
  if (!k) return '';
  const m = Math.round;
  return `Hueco de unos ${m(k.cw)} × ${m(k.cd)} mm, con el centro a ${m(k.x)} mm de la izquierda y el borde a ${m(S.D - k.cz - k.cd)} mm del frente. Antes de cortar, usa la plantilla que trae tu tarja.`;
};
const pSink = () =>
  sec(
    'tar',
    'Tarja',
    `${seg(
      'skO',
      [
        ['0', 'Sin tarja'],
        ['1', 'Con tarja']
      ],
      S.sk ? '1' : '0'
    )}${
      S.sk
        ? `
  <div class="f w"><span>Tinas</span>${seg(
    'skn',
    [
      [1, 'Una'],
      [2, 'Dos']
    ],
    S.skn
  )}</div>
  ${num('S.skw', 'Ancho (mm)', 'De lado a lado, con la ceja. Viene en la ficha de tu tarja')}${num('S.skd', 'Fondo (mm)', 'De adelante hacia atrás')}${num('S.skh', 'Profundidad de la tina (mm)')}${num('S.skx', 'Centro desde la izquierda (mm)', 'Vacío = centrada', R.sink ? Math.round(R.sink.x) : '')}
  <p class="mut" id="skinfo">${skI()}</p>
  <div class="f w">${lbl('Montaje', S.skm === 'e' ? 'Se fija por debajo de una cubierta de piedra o similar' : 'La ceja se apoya encima')}${seg(
    'skm',
    [
      ['s', 'Sobrepuesta'],
      ['e', 'Bajo cubierta']
    ],
    S.skm
  )}</div>
  ${
    S.cols.length === 1
      ? `<div class="f w">${lbl('Techo del mueble', S.skt === 'c' ? 'Una hoja entera; el hueco se corta con caladora' : 'Dos tiras de canto, adelante y atrás. Es lo habitual con cubierta')}${seg(
          'skt',
          [
            ['r', 'Dos amarres'],
            ['c', 'Con hueco']
          ],
          S.skt
        )}</div>`
      : '<p class="mut">Con varias columnas, el techo va completo y con hueco.</p>'
  }
  ${chk('S.skf', 'Con llave', 'Solo cambia el dibujo y la lista de compra')}${S.fo ? chk('S.skb', 'Hueco en el fondo para la tubería', 'De 400 × 300 mm como máximo') : ''}${num('S.skp', 'Precio de la tarja y la llave', 'Vacío = no se incluye en el presupuesto')}`
        : '<p class="mut">Al ponerla, el mueble se adapta: cambia el techo, y el cajón de arriba pasa a ser un frente falso.</p>'
    }`
  );
// ---------- Piezas a medida ----------
// xi: la elegida, o -1. Las medidas se guardan con el tamaño que tenía el mueble; si el mueble cambia, la pieza lo sigue (xpEff)
let xi = -1,
  xdrag = null;
const XPN = { h: 'Repisa a medida', v: 'Panel vertical', f: 'Panel de frente' },
  XPI = { h: 'M4 15h20', v: 'M14 4v20', f: 'M6 5h16v18H6z' },
  xic = o =>
    `<svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="${XPI[o]}"/></svg>`;
const cxp = () => S.xp?.[xi],
  xpDes = () => tab === 'd' && ds === 'e';
function cleanXp(L) {
  return (Array.isArray(L) ? L : [])
    .slice(0, 30)
    .filter(p => p && Object.hasOwn(XPN, p.o))
    .map(p => {
      const r = { n: str(p.n, 40) || XPN[p.o], o: p.o };
      for (const k of 'xyzwhd') r[k] = Math.round(numIn(p[k], LIM['X.' + k], k < 'h' || k > 'w' ? 0 : 300));
      r.m = isId(p.m) ? String(p.m) : '';
      r.c = ['0', '1', '4'].includes(p.c) ? p.c : '1';
      r.gr = !!p.gr;
      r.nt = str(p.nt, 120);
      if (Array.isArray(p.rf) && p.rf.length === 3 && p.rf.every(v => v > 0 && v < 1e4) && /^[lrs]{3}$/.test(p.an)) {
        r.rf = p.rf.map(Number);
        r.an = p.an;
      }
      return r;
    });
}
// Pone la pieza en el espacio marcado, o por fuera del mueble
function xpPut(p, at) {
  const q = cur()[1],
    g = zone(),
    c = R.cols[sel.c],
    t = S.t,
    G0 = gapN(),
    gp = G0 >= 0 ? gapsQ(q, g)[G0] : null,
    b0 = g.y1 ?? g.y,
    lo = b0 + (gp ? gp.lo : 0),
    hi = b0 + (gp ? gp.hi : (g.h1 ?? g.h)),
    z0 = S.fo ? bfOf(S) : 0,
    d = S.D - z0 - (isIn() && q.k !== 'open' ? t : 0),
    xl = S.ll ? -t : 0,
    xr = S.W + (S.lr ? t : 0),
    yt = S.H + (S.lt ? t : 0);
  if (at === 'e')
    Object.assign(
      p,
      p.o === 'h'
        ? { x: c.x, w: c.w, y: (lo + hi) / 2 - t / 2, z: z0, d }
        : p.o === 'v'
          ? { x: c.x + c.w / 2 - t / 2, y: lo, h: hi - lo, z: z0, d }
          : { x: c.x, w: c.w, y: lo, h: hi - lo, z: z0 }
    );
  else if (at === 't')
    Object.assign(
      p,
      { y: yt },
      p.o === 'h'
        ? { x: 0, w: S.W, z: 0, d: S.D }
        : p.o === 'v'
          ? { x: 0, z: 0, d: S.D, h: 300 }
          : { x: 0, w: S.W, z: S.D - t, h: 300 }
    );
  else {
    const w = p.o === 'v' ? t : p.w > S.W / 2 ? 300 : p.w;
    Object.assign(
      p,
      { w, x: at === 'l' ? xl - w : xr },
      p.o === 'h' ? { z: 0, d: S.D, y: S.H / 2 } : p.o === 'v' ? { z: 0, d: S.D, y: 0, h: yt } : { z: S.D - t, y: 0, h: S.H }
    );
  }
  for (const k of 'xyzwhd') p[k] = Math.round(p[k]);
  delete p.rf;
  delete p.an;
}
function pXp() {
  const L = S.xp || [];
  if (xi >= L.length) xi = -1;
  const p = cxp(),
    veta = p && M(p.m || S.cb).veta;
  const at = { h: ['x', 'y', 'z', 'w', 'd'], v: ['x', 'y', 'z', 'h', 'd'], f: ['x', 'y', 'z', 'w', 'h'] }[p?.o],
    T = {
      x: ['Desde la izquierda (mm)', 'Desde el borde del cuerpo. Negativo = por fuera'],
      y: ['Desde abajo (mm)', S.pat ? 'Desde la base del cuerpo, sin las patas' : ''],
      z: ['Desde atrás (mm)', ''],
      w: ['Ancho (mm)', ''],
      h: ['Alto (mm)', ''],
      d: ['Fondo (mm)', '']
    };
  return sec(
    'lib',
    'Piezas a medida',
    `<p class="mut">Repisas y paneles sueltos, del tamaño y en el lugar que quieras. Entran en cortes, precio y armado.</p>
  <div class="add x3">${Object.keys(XPN)
    .map(o => btn('xpA', xic(o) + { h: '+ Repisa', v: '+ Panel vertical', f: '+ Panel de frente' }[o], o, off(L.length > 29)))
    .join('')}</div>
  ${L.length ? `<div class="chips">${L.map((q, i) => btn('xpS', esc(q.n), i, `aria-pressed="${i === xi}"`)).join('')}</div>` : ''}${
    p
      ? `
  ${txt('X.n', 'Nombre')}<div class="f w">${lbl('Colocar', 'La ajusta de tamaño. Después puedes cambiar las medidas o arrastrarla en el dibujo de frente')}<div class="row">${btn('xpP', 'En el espacio marcado', 'e', off(cur()[1].k === 'drawer' && !cur()[1].ff))}${btn('xpP', 'A la izquierda', 'l')}${btn('xpP', 'A la derecha', 'r')}${btn('xpP', 'Arriba', 't')}</div></div>
  ${at.map(k => num('X.' + k, ...T[k])).join('')}
  ${pick('X.m', 'Melamina', [['', `La del cuerpo (${M(S.cb).name})`], ...mats()])}
  <div class="f w"><span>Canto</span>${seg(
    'xpC',
    [
      ['0', 'Sin canto'],
      ['1', p.o === 'f' ? 'Arriba' : 'Al frente'],
      ['4', 'Los 4 lados']
    ],
    p.c
  )}</div>
  ${
    veta
      ? `<div class="f w"><span>Veta</span>${seg(
          'xpG',
          p.o === 'h'
            ? [
                ['0', 'De lado a lado'],
                ['1', 'De frente a fondo']
              ]
            : p.o === 'v'
              ? [
                  ['0', 'Vertical'],
                  ['1', 'De frente a fondo']
                ]
              : [
                  ['0', 'Vertical'],
                  ['1', 'Horizontal']
                ],
          p.gr ? '1' : '0'
        )}</div>`
      : ''
  }
  ${txt('X.nt', 'Nota para el taller', 'Sale en la lista de cortes. Por ejemplo: esquina redondeada de 50')}
  <div class="row">${btn('xpD', 'Duplicar', xi, off(L.length > 29))}${btn('xpX', 'Quitar pieza', xi)}${btn('xpS', 'Listo', xi)}</div>`
      : ''
  }`,
    L.length > 0
  );
}
// Arrastrar una pieza en el dibujo de frente. Se pega a los bordes de lo que tiene cerca
$('front').addEventListener('pointerdown', e => {
  const i = e.target.dataset.xp;
  if (i === undefined || drag || hdrag || fdrag || xdrag) return;
  e.preventDefault();
  xi = +i;
  const b = xpEff(cxp(), S);
  xdrag = { id: e.pointerId, x: e.clientX, y: e.clientY, b };
  $('front').setPointerCapture(e.pointerId);
  draw();
});
$('front').addEventListener('pointermove', e => {
  if (!xdrag || e.pointerId !== xdrag.id) return;
  const dx = e.clientX - xdrag.x,
    dy = xdrag.y - e.clientY;
  if (!xdrag.on && Math.hypot(dx, dy) < 5) return;
  xdrag.on = true;
  const p = cxp(),
    b = xdrag.b,
    O = R.boxes.filter(o => o.xi !== xi && 'LRTPSVXG'.includes(o.sp[0]));
  const snap = (v, s, a, n) => {
    let m = 9 / K,
      r = Math.round(v);
    for (const o of O)
      for (const c of [o[a], o[a] + o[n]])
        for (const w of [c, c - s])
          if (Math.abs(w - v) < m) {
            m = Math.abs(w - v);
            r = Math.round(w);
          }
    return r;
  };
  p.x = clamp(snap(b.x + dx / K, b.w, 'x', 'w'), LIM['X.x']);
  p.y = clamp(snap(b.y + dy / K, b.h, 'y', 'h'), LIM['X.y']);
  refresh();
});
for (const n of ['pointerup', 'pointercancel'])
  $('front').addEventListener(n, e => {
    if (!xdrag || e.pointerId !== xdrag.id) return;
    const m = xdrag.on;
    xdrag = null;
    if (tab !== 'd' || ds !== 'e') {
      tab = 'd';
      ds = 'e';
    }
    OPEN.lib = true;
    panel();
    draw();
    if (m) commit();
  });
// Vista de frente: las que quedan delante se dibujan al final
const xpF = (R, fr, f) => {
  for (const b of R.boxes) if (b.mat === 'c' && !!b.out === fr) f(b);
};
function xpHit(X, Y, k) {
  if (tab !== 'd' || ds === 'l') return '';
  let o = '';
  for (const b of R.boxes)
    if (b.mat === 'c') {
      const on = b.xi === xi && xpDes();
      if (b.o === 'f' && !on && !b.out) continue;
      const w = Math.max(b.w * k, 22),
        h = Math.max(b.h * k, 22),
        cx = X(b.x + b.w / 2),
        cy = Y(b.y + b.h / 2);
      o += `<rect x="${X(b.x) - 1}" y="${Y(b.y + b.h) - 1}" width="${b.w * k + 2}" height="${b.h * k + 2}" fill="${on ? '#ffd23f55' : 'none'}" stroke="#ffd23f" stroke-width="${on ? 3 : 1.5}"${on ? '' : ' stroke-dasharray="5 4"'} pointer-events="none"/><rect class="g" style="cursor:move" data-xp="${b.xi}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="transparent"/>`;
      if (on && xdrag?.on) {
        const t = `${Math.round(b.x)} de la izquierda, ${Math.round(b.y)} de abajo`,
          tw = t.length * 7.2 + 16,
          tx = clamp(cx, [tw / 2 + 4, $('front').clientWidth - tw / 2 - 4]);
        o += `<g pointer-events="none"><rect x="${tx - tw / 2}" y="${cy - h / 2 - 34}" width="${tw}" height="26" rx="4" fill="#ffd23f"/><text style="fill:#141a33" x="${tx}" y="${cy - h / 2 - 16}">${t}</text></g>`;
      }
    }
  return o;
}
// ---------- Orden de los espacios ----------
// Una fila por espacio, de arriba abajo. En los abiertos, cada hueco entre repisas es una fila
const zRows = () =>
  S.cols[sel.c].zones.flatMap((q, z) => {
    const g = R.cols[sel.c].zones[z],
      L = q.k === 'open' ? gapsQ(q, g) : [];
    return L.length ? L.map((e, i) => ({ q, z, g: i, h: e.hi - e.lo })).reverse() : [{ q, z, g: -1, h: g.h }];
  });
const zName = ({ q, g }) =>
  q.k === 'drawer'
    ? q.ff
      ? 'Frente falso'
      : q.n > 1
        ? `${q.n} cajones`
        : 'Un cajón'
    : q.k === 'door'
      ? (q.dir === 'up'
          ? 'Puerta hacia arriba'
          : q.dir === 'down'
            ? 'Puerta hacia abajo'
            : q.d === 2
              ? 'Dos puertas'
              : 'Puerta') +
        (q.i ? `, ${q.i > 1 ? q.i + ' cajones' : 'un cajón'} dentro` : '') +
        (q.s ? `, ${q.s > 1 ? q.s + ' repisas' : 'una repisa'} dentro` : '')
      : q.rod && (g < 0 || g === q.s)
        ? 'Abierto con barra'
        : 'Abierto';
// Convierte cada hueco del espacio abierto z en un espacio propio, sin mover nada de sitio
function zBoom(z) {
  const c = S.cols[sel.c],
    q = c.zones[z],
    L = q.k === 'open' ? gapsQ(q, R.cols[sel.c].zones[z]) : [];
  if (!L.length) return;
  const N = L.map(e => Z('open', { h: Math.round(e.hi - e.lo) })).reverse();
  N[0].rod = q.rod;
  if (!q.h) {
    if (q.sp.length !== q.s && c.zones.length === 1) for (const n of N) n.h = 0;
    else if (c.zones.every(v => v === q || v.h)) N.reduce((a, b) => (b.h > a.h ? b : a)).h = 0;
  }
  c.zones.splice(z, 1, ...N);
}
// Separa las filas indicadas si son huecos. Devuelve false si la columna pasaría de 10 espacios
function zSplit(ix) {
  const L = zRows(),
    zs = [
      ...new Set(
        ix
          .map(i => L[i])
          .filter(r => r?.g >= 0)
          .map(r => r.z)
      )
    ].sort((a, b) => b - a);
  if (S.cols[sel.c].zones.length + zs.reduce((a, z) => a + S.cols[sel.c].zones[z].s, 0) > 10) {
    note = 'Una columna admite hasta 10 espacios. Quita alguna repisa para poder moverlos.';
    return false;
  }
  for (const z of zs) zBoom(z);
  R = calc(S, G.hw, G.hinges);
  return true;
}
const zAt = () => zRows().findIndex(r => r.z === sel.z && (r.g < 0 || r.g === gapN()));
function zMove(i, d) {
  const n = zRows().length;
  if (i < 0 || i + d < 0 || i + d >= n || !zSplit([i, i + d])) return;
  const L = zRows(),
    a = L[i].z,
    b = L[i + d].z,
    Q = S.cols[sel.c].zones;
  [Q[a], Q[b]] = [Q[b], Q[a]];
  sel = { c: sel.c, z: b, g: -1 };
}
function zAdd(k) {
  let i = zAt();
  if (i < 0) i = zRows().length - 1;
  if (!zSplit([i])) return;
  const Q = S.cols[sel.c].zones,
    z = zRows()[i].z,
    q = Q[z],
    H = R.cols[sel.c].zones[z].h;
  if (Q.length >= 10) {
    note = 'Una columna admite hasta 10 espacios.';
    return;
  }
  const o = k === 'drawer' ? { n: 1 } : k === 'door' ? { d: R.cols[sel.c].w > 600 ? 2 : 1 } : {},
    hd = k === 'drawer' ? Math.min(200, Math.max(100, Math.round((H - S.t) / 2))) : 0;
  if (Q.every(v => v.h)) {
    const f = q.h - S.t,
      h = hd || Math.floor(f / 2);
    o.h = h;
    q.h = Math.max(60, f - h);
  } else o.h = hd;
  Q.splice(z + 1, 0, Z(k, o));
  sel = { c: sel.c, z: z + 1, g: -1 };
}
function zDel(i) {
  const r = zRows()[i],
    c = S.cols[sel.c];
  if (!r) return;
  if (r.g >= 0) {
    const q = r.q,
      p = R.cols[sel.c].zones[r.z].pos.map(Math.round).sort((a, b) => a - b);
    if (q.sp.length === q.s) {
      p.splice(Math.min(r.g, q.s - 1), 1);
      q.sp = p;
    }
    q.s--;
    sel = { c: sel.c, z: r.z, g: -1 };
  } else if (c.zones.length > 1) {
    c.zones.splice(r.z, 1);
    if (c.zones.every(q => q.h))
      (c.zones.filter(q => q.k !== 'drawer').sort((a, b) => b.h - a.h)[0] || c.zones[Math.min(r.z, c.zones.length - 1)]).h = 0;
    sel = { c: sel.c, z: Math.min(r.z, c.zones.length - 1), g: -1 };
  }
}
function pZones() {
  const L = zRows(),
    n = L.length,
    on = gapN(),
    ic = { open: IC.s, door: IC.p, drawer: IC.c },
    many = L.filter(r => r.z === sel.z).length > 1;
  return `<h3>Orden de los espacios</h3>${S.cols.length > 1 ? `<div class="chips">${S.cols.map((c, i) => btn('zc', `Columna ${i + 1}`, i, `aria-pressed="${i === sel.c}"`)).join('')}</div>` : ''}
  <p class="mut">De arriba abajo, como en el mueble. Toca uno para cambiarlo y muévelo con las flechas.</p>
  <ol class="zl">${L.map((r, i) => {
    const p = r.z === sel.z && (r.g < 0 || on < 0 || r.g === on),
      t = zName(r),
      w = `${t}, lugar ${i + 1} de ${n}`;
    return `<li${p ? ' class="on"' : ''}>${btn(r.g >= 0 && r.z === sel.z ? 'gp' : 'zs', `${ic[r.q.k]}<span>${t}<small>${Math.round(r.h)} mm</small></span>`, r.g >= 0 && r.z === sel.z ? r.g : r.z + '.' + r.g, `class="zn" aria-pressed="${p}"`)}${btn('zu', '↑', i, `aria-label="Subir: ${w}"${off(!i)}`)}${btn('zd', '↓', i, `aria-label="Bajar: ${w}"${off(i === n - 1)}`)}${btn('zx', '×', i, `aria-label="Quitar: ${w}"${off(n < 2)}`)}</li>`;
  }).join('')}</ol>
  ${many ? `<div class="row">${btn('gp', on < 0 ? `Los ${L.filter(r => r.z === sel.z).length} huecos marcados cambian juntos` : 'Marcar juntos los huecos de estas repisas', -1, `aria-pressed="${on < 0}"`)}</div>${on < 0 ? '' : '<p class="mut">Al moverlo o ponerle puerta o cajones, sus repisas pasan a ser fijas.</p>'}` : ''}
  <div class="f w"><span>Agregar debajo del marcado</span><div class="row">${btn('za', 'Abierto', 'open')}${btn('za', 'Puerta', 'door')}${btn('za', 'Cajón', 'drawer')}</div></div>
  ${on < 0 ? num('q.h', 'Alto del marcado (mm)', 'Vacío = automático', zone().h) : ''}`;
}
function pDesign() {
  if (aj && (ds !== 'l' || aj.key !== J.key)) aj = null;
  const [c, q] = cur(),
    g = zone(),
    n = J.items.length,
    A = IC;
  const P = {
    m: () => `${num('S.W', 'Ancho (mm)')}<div id="fit">${fitH()}</div>${S.pat && S.tot ? num('S.tot', 'Alto total (mm)', 'Contando las patas') : num('S.H', 'Alto (mm)', S.pat ? 'Sin contar las patas' : '')}${num('S.D', 'Profundidad (mm)', isIn() ? 'Con las puertas, que van dentro del cuerpo' : 'Sin contar el espesor de las puertas')}<div class="f w"><span>Apoyo en el piso</span>${seg(
      'sup',
      [
        ['z', 'Zócalo'],
        ['p', 'Patas'],
        ['n', 'Sin nada']
      ],
      S.pat ? 'p' : S.z ? 'z' : 'n'
    )}</div>${
      S.pat
        ? `<div class="f w">${lbl('Al cambiar las patas, mantener el alto', S.tot ? 'El cuerpo se ajusta y sus cortes cambian' : 'El cuerpo no cambia, ni sus cortes; sube el alto total')}${seg(
            'hm',
            [
              ['m', 'Del mueble'],
              ['t', 'Total, con patas']
            ],
            S.tot ? 't' : 'm'
          )}</div>` +
          num('S.ph', 'Alto de las patas (mm)') +
          num('S.pn', 'Cuántas patas', 'Vacío = automático', R.hw.leg) +
          num('S.ps', 'Tornillos por pata') +
          `<p class="mut" id="pinfo">${pinfo()}</p>`
        : S.z
          ? num('S.z', 'Alto del zócalo (mm)', 'Va incluido en el alto del mueble')
          : ''
    }${num('S.q', 'Cuántos muebles iguales')}
  <div class="row">${btn('dupI', 'Duplicar mueble')}${btn('delI', 'Quitar mueble', '', off(n < 2))}</div>${nxt('Siguiente: espacios', 'ds', 'e')}`,
    e: () => `<h2 id="esp">${S.cols.length > 1 || c.zones.length > 1 ? `Columna ${sel.c + 1}, espacio ${sel.z + 1}` : 'Interior del mueble'}</h2>
  <p class="mut">${S.cols.length > 1 || c.zones.length > 1 ? 'Es el marcado en amarillo. Toca otro en el dibujo para cambiarlo.' : 'Añade lo que lleva dentro. Después toca cada espacio del dibujo para cambiarlo.'}</p>
  <div class="add">${btn('addS', A.s + '+ Repisa')}${btn('addP', A.p + '+ Puerta')}${btn('addC', A.c + '+ Cajón')}${btn('addD', A.d + '+ Columna')}</div>
  ${fx?.key === J.key ? `<div class="row">${btn('fxo', 'Volver a la foto')}</div>` : ''}${pZones()}${q.k === 'door' ? pGaps(q, g) : ''}<h3>${gapN() < 0 ? 'Este espacio es' : 'Este hueco es'}</h3>${seg(
    'k',
    [
      ['open', 'Abierto'],
      ['door', 'Con puerta'],
      ['drawer', 'Cajones']
    ],
    q.k
  )}
  ${
    q.k === 'door'
      ? `<h3>Puerta</h3><div class="f w">${lbl('Posición', 'Cambia todas las puertas y cajones de este mueble')}${posSeg()}</div>${pOpen(q)}${pClose(q)}<div class="f w"><span>Se abre</span>${seg(
          'dir',
          [
            ['side', 'De lado'],
            ['up', 'Hacia arriba'],
            ['down', 'Hacia abajo']
          ],
          q.dir
        )}</div>` +
        (isB()
          ? `<p class="mut">Junto al frente ciego va una sola hoja, que se abre hacia el lado libre.</p>`
          : q.dir === 'side'
            ? `<div class="f"><span>Hojas</span>${seg(
                'd',
                [
                  [1, 'Una'],
                  [2, 'Dos']
                ],
                q.d
              )}</div>`
            : '') +
        (!isB() && q.d === 1 && q.dir === 'side'
          ? `<div class="f"><span>Lado de las bisagras</span>${seg(
              'side',
              [
                ['l', 'Izquierda'],
                ['r', 'Derecha']
              ],
              q.side
            )}</div>`
          : '') +
        sec(
          'bis',
          'Bisagras de esta puerta',
          pick('q.hg', 'Bisagra', [
            [
              '',
              pushH(S, { ...q, hg: '' }, G.hinges, G.hw.hinge)
                ? `Automática (${doorH(S, { ...q, hg: '' }).name})`
                : `La del taller (${HG('').name})`
            ],
            ...G.hinges.map(h => [h.id, h.name])
          ]) +
            num('q.hn', 'Bisagras por hoja', 'Vacío = automático', g.hn) +
            `<p class="mut" id="hinfo">${hinfo(g)}</p>`
        )
      : ''
  }
  ${q.k === 'door' ? pHandle(q) : ''}
  ${
    q.k === 'drawer'
      ? `<div class="f w">${lbl('Frente', q.ff ? 'Va fijo y parece un cajón. Detrás queda libre, por ejemplo para la tarja' : 'Se abre, con su caja')}${seg(
          'ff',
          [
            ['0', 'Cajones'],
            ['1', 'Frente falso']
          ],
          q.ff ? '1' : '0'
        )}</div>` +
        (q.ff ? '' : pOpen(q)) +
        (q.ff ? '' : '<h3>Cajones</h3>' + step('n', 'Cajones', q.n) + rails() + pHandle(q))
      : q.k === 'door' && q.dir === 'side'
        ? '<h3>Cajones interiores</h3>' +
          step('i', 'Cajones detrás de la puerta', q.i) +
          (q.i ? num('q.ih', 'Alto total de esos cajones (mm)', 'Vacío = automático', g.ih) + rails() : '')
        : ''
  }
  ${q.k !== 'drawer' ? '<h3>Repisas y barra</h3>' + step('s', 'Repisas interiores', q.s) + shelves(q, g) + chk('q.rod', 'Barra para colgar') : ''}
  ${pXp()}
  ${sec(
    'ord',
    'Columnas',
    `${num('c.w', 'Ancho de la columna (mm)', 'Vacío = automático', R.cols[sel.c].w)}
  <div class="row">${btn('split', 'Dividir en dos alturas')}${btn('dupC', 'Duplicar columna')}${btn('delC', 'Quitar columna', '', off(S.cols.length < 2))}</div>`
  )}
  ${nxt('Siguiente: materiales', 'ds', 'a')}`,
    a: () => `${pick('S.cb', 'Cuerpo', mats())}${pick('S.cf', 'Puertas y frentes', mats())}${pCl()}${num('S.t', 'Espesor del tablero (mm)', 'Lo habitual es 15 o 18')}${
      M(S.cf).veta
        ? `<div class="f w">${lbl('Veta de puertas y frentes', { v: 'Todo de arriba abajo', h: 'Todo de lado a lado' }[S.vg] || 'Puertas de arriba abajo; cajones y abatibles de lado a lado')}${seg(
            'vg',
            [
              ['', 'Mixta'],
              ['v', 'Vertical'],
              ['h', 'Horizontal']
            ],
            S.vg
          )}</div>${J.items.some(s => s.vg !== S.vg && M(s.cf).veta) ? `<div class="row">${btn('vgAll', 'Usar esta veta en todos')}</div>` : ''}`
        : ''
    }
  <div class="row">${btn('goM', 'Añadir o editar melaminas del taller')}</div>${nxt('Siguiente: detalles', 'ds', 'x')}`,
    x: () => `<p class="mut">Cómo se construye el mueble. Ya viene con lo habitual: cambia solo lo que necesites.</p>
  ${sec(
    'cor',
    'Techo, costados y base',
    `<div class="f w">${lbl('Techo', S.top === 'l' || S.top === 'r' ? 'Ahora es distinto en cada costado' : 'La altura total no cambia')}${seg(
      'top',
      [
        ['in', 'Entre los costados'],
        ['over', 'Encima de los costados']
      ],
      S.top
    )}</div>${[
      ['l', 'Costado izquierdo'],
      ['r', 'Costado derecho']
    ]
      .map(
        ([d, n]) =>
          `<div class="f w">${lbl(n, topOn(S, d) ? 'Queda debajo del techo' : 'Llega hasta arriba, junto al techo')}${seg(
            'cst',
            [
              [d + '|0', 'Por fuera del techo'],
              [d + '|1', 'Por dentro']
            ],
            d + '|' + +topOn(S, d)
          )}</div>`
      )
      .join(
        ''
      )}<div class="f w">${lbl('Base', S.bot === 'under' && S.z ? 'Los costados se apoyan en ella y el zócalo pasa a ser un marco' : 'El piso del mueble. La altura total no cambia')}${seg(
      'bot',
      [
        ['in', 'Entre los costados'],
        ['under', 'Debajo de los costados']
      ],
      S.bot
    )}</div>`
  )}
  ${sec(
    'fon',
    'Fondo del mueble',
    `<div class="f w"><span>Usar fondo</span>${seg(
      'fo',
      [
        ['1', 'Con fondo'],
        ['0', 'Sin fondo']
      ],
      S.fo ? '1' : '0'
    )}</div>${
      S.fo
        ? `<div class="f w">${lbl('Posición', S.bk === 'in' ? 'Entre los costados, el techo y el piso, que llegan hasta atrás' : 'Por detrás, tapa el canto de los costados, el techo y el piso')}${seg(
            'bk',
            [
              ['out', 'Por fuera'],
              ['in', 'Por dentro']
            ],
            S.bk
          )}</div>`
        : ''
    }${S.fo ? chk('S.bg', 'Mismo espesor que lo demás', S.bg ? `Fondo de ${S.t} mm, de la melamina del cuerpo: ${esc(M(S.cb).name)}` : `Haz el fondo de la misma melamina del cuerpo, de ${S.t} mm`) : ''}${S.fo && !S.bg ? num('S.b', 'Espesor del fondo (mm)') : ''}<p class="mut">La profundidad del mueble no cambia.</p>`
  )}
  ${pSink()}
  ${sec(
    'for',
    'Forro exterior',
    `<p class="mut">Una hoja de melamina por fuera del cuerpo, del piso hasta arriba, atornillada al costado, al techo o a la base.</p>
  ${chk('S.ll', 'Lado izquierdo')}${chk('S.lr', 'Lado derecho')}${chk('S.lt', 'Arriba')}${chk('S.lb', 'Abajo', 'Para muebles colgados, con patas o sin zócalo')}${S.lb && !lbOn(S) ? `<p class="mut">Con zócalo no se ve la base y este forro no se pone. Si el mueble va colgado, quita el zócalo.</p><div class="row">${btn('sup', 'Quitar el zócalo', 'n')}</div>` : ''}${
    S.lt && (S.ll || S.lr)
      ? segO(
          'lto',
          'Forro de arriba',
          ltOver(S) ? 'Tapa la punta de los laterales del forro' : 'Los laterales del forro suben hasta arriba',
          [
            ['0', 'Entre los laterales'],
            ['1', 'Encima de los laterales']
          ],
          S.lto ? '1' : '0'
        )
      : ''
  }
  ${S.ll || S.lr || S.lt || lbOn(S) ? clP() + clAll() + (isIn() ? '' : chk('S.lc', 'Tapar el canto de las puertas', 'El forro llega hasta la cara de las puertas')) + `<p class="mut" id="linfo">${linfo()}</p>` : ''}`
  )}
  ${sec(
    'cie',
    'Frente ciego para esquina',
    `<p class="mut">Una tira fija tapa la parte del mueble que queda detrás del vecino. La puerta va en la parte libre.</p>${seg(
      'bs',
      [
        ['', 'No'],
        ['l', 'A la izquierda'],
        ['r', 'A la derecha']
      ],
      S.bs || ''
    )}${S.bs ? num('S.bw', 'Ancho ciego (mm)', 'Fondo del mueble vecino, con sus puertas, más el relleno') : ''}`
  )}
  ${sec('luz', 'Puertas y frentes', `<div class="f w">${lbl('Posición', isIn() ? 'Entre las paredes, al ras con el frente. Vale también para los cajones' : 'Tapan el canto de las paredes. Vale también para los cajones')}${posSeg()}</div>${n > 1 ? `<div class="row">${btn('dpAll', 'Usar en todos los muebles')}</div>` : ''}${pOpen()}${pClose()}<h3>Luces</h3><p class="mut">Vacío = la del taller. Puertas y cajones cambian de tamaño para dejar esa separación.</p>${num('S.gd', 'Entre puertas (mm)', 'También en sus bordes de fuera', mil(G.hw.gap))}${num('S.gc', 'Entre cajones (mm)', 'También en sus bordes de fuera', mil(G.hw.gapc))}${isIn() ? '' : num('S.gm', 'Entre cajón y puerta (mm)', 'Cuando uno va encima del otro', mil(G.hw.gapm))}`)}
  ${
    S.cols.some(c => c.zones.some(q => (q.k === 'drawer' && !q.ff) || (q.k === 'door' && q.i)))
      ? sec(
          'cjs',
          'Armado y cierre de los cajones',
          `<div class="f w">${lbl('Cierre de los cajones', S.sc ? '' : `Ahora: ${softD(S) ? 'suave' : 'normal'}, igual que las bisagras de este mueble`)}${seg(
            'sc',
            [
              ['', 'Como las puertas'],
              ['y', 'Suave'],
              ['n', 'Normal']
            ],
            S.sc
          )}</div><div class="f w">${lbl('Laterales de la caja', S.dl === 'in' ? 'El frente y la trasera pasan de lado a lado' : 'El frente y la trasera van entre los dos')}${seg(
            'dl',
            [
              ['out', 'Por fuera'],
              ['in', 'Por dentro']
            ],
            S.dl
          )}</div><div class="f w">${lbl('Base de la caja', S.db === 'in' ? 'Entre las cuatro piezas, a 10 mm del borde de abajo' : 'Por debajo, de borde a borde')}${seg(
            'db',
            [
              ['out', 'Externa'],
              ['in', 'Interna']
            ],
            S.db
          )}</div>${pKb('S')}${S.db === 'in' && !kbThick(S) ? num('S.dr', 'Ranura para la base (mm)', `Lo que entra en cada pieza, hasta ${Math.floor(S.t / 2)}. 0 = sin ranura, sobre listones`) : ''}<p class="mut">El ancho y el fondo de la caja no cambian; los cortes de sus piezas, sí.</p>${J.items.length > 1 ? `<div class="row">${btn('djAll', 'Usar en todos los muebles')}</div>` : ''}`
        )
      : ''
  }
<div class="row">${btn('dfS', 'Usar estos valores en los proyectos nuevos')}</div>${pinLk() ? nxt('Siguiente: ver los cortes', 'tab', 'c') : nxt('Siguiente: ver el precio', 'tab', 'p')}`
  };
  return (
    `${pHead()}
  ${
    adding
      ? `<div class="box"><p>Elige con qué empezar. Se suma al proyecto.</p><div class="row">${Object.keys(PRESETS)
          .map(x => btn('addI', x, x))
          .join('')}</div></div>`
      : ''
  }
  ${inRoom() ? `<div class="fed"><h3>${code(curU())}, en ${esc(wall().name)}</h3>${S.q > 1 ? `<p class="mut">Es uno de ${S.q} iguales: lo que cambies vale para todos.</p><div class="row">${btn('sepU', 'Cambiar solo este')}</div>` : ''}</div>` : ''}
  ${ds === 'l' ? (aj ? pAdj() : pRoom()) : ''}` +
    (ds === 'l' ? '' : `<div id="warns">${warnE()}</div>${say()}${P[ds]()}<div id="tips">${warnT()}</div>`)
  );
}
