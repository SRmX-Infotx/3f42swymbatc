// Pestaña Precio y candado de precios.

// ---------- Candado de precios ----------
// Oculta precios, costos y ganancia en un dispositivo que comparten el encargado y los ayudantes.
// Solo se guarda la huella del PIN, aparte de los proyectos, así que no viaja en copias ni enlaces.
const NKEY = 'taller-melamina-candado',
  PMON = /(^|\.)(price|rate|margin|extra|rt|mg|skp|hrs)$|\.pr\.|^CT\.pr$/;
let cnd = null,
  pinA = false,
  pinT = 0,
  pinR = '',
  pinM = '',
  pinF = false,
  pinW = false;
try {
  const o = JSON.parse(localStorage.getItem(NKEY));
  if (o && typeof o.s === 'string' && typeof o.h === 'string' && typeof o.r === 'string')
    cnd = { s: o.s, h: o.h, r: o.r, f: +o.f || 0, u: +o.u || 0 };
} catch {}
const pinLk = () => !!cnd && !pinA && !wk,
  pinSv = () => {
    try {
      cnd ? localStorage.setItem(NKEY, JSON.stringify(cnd)) : localStorage.removeItem(NKEY);
      return true;
    } catch {
      return false;
    }
  };
const hex = u => [...new Uint8Array(u)].map(b => b.toString(16).padStart(2, '0')).join('');
async function pinH(t, s) {
  const e = new TextEncoder();
  try {
    const k = await crypto.subtle.importKey('raw', e.encode(t), 'PBKDF2', false, ['deriveBits']);
    return hex(
      await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(s), iterations: 200000 }, k, 256)
    );
  } catch {
    let a = 7,
      b = 11;
    for (let n = 0; n < 20000; n++)
      for (const c of s + t + (n % 7)) {
        a = Math.imul(a ^ c.charCodeAt(0), 16777619);
        b = Math.imul(b + c.charCodeAt(0), 2654435761) ^ (a >>> 5);
      }
    return 'f' + (a >>> 0).toString(16) + (b >>> 0).toString(16);
  }
}
const pinI = (i, l, s = '', a = '') =>
    `<label class="f">${lbl(l, s)}<input type="text" class="pin" id="${i}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" ${a || 'inputmode="numeric"'}></label>`,
  pinE = () => (pinM ? `<p class="pine" role="alert">${pinM}</p>` : '');
const pLock =
  () => `<h2>Precios con candado</h2><p>Solo los ve el encargado del taller. El diseño, los cortes y el armado siguen abiertos.</p>
  ${pinF ? `${pinI('pinc', 'Código de rescate', 'El que anotaste al poner el candado', 'inputmode="text"')}${pinE()}<div class="row">${btn('pinO', 'Abrir y quitar el PIN', '', 'class="big"')}${btn('pinB', 'Volver')}</div>` : `${pinI('pini', 'PIN del encargado')}${pinE()}<div class="row">${btn('pinO', 'Abrir', '', 'class="big"')}${btn('pinB', 'Olvidé el PIN')}</div>`}`;
const pinNew = t =>
  `${pinI('pin1', cnd ? 'PIN nuevo' : 'PIN', 'De 4 a 8 números')}${pinI('pin2', 'Repite el PIN')}${pinE()}<div class="row">${btn('pinS', t, '', 'class="big"')}</div>`;
const pPin = () =>
  pinR
    ? `<div class="box"><p><b>Anota este código de rescate</b></p><p class="pinr">${pinR}</p><p>Es la única forma de entrar si olvidas el PIN. Guárdalo fuera de este dispositivo: no se vuelve a mostrar.</p><div class="row">${btn('pinK', 'Ya lo anoté', '', 'class="big"')}</div></div>`
    : !cnd
      ? `<p class="mut">Para un iPad que usan varios. Con candado, solo quien tenga el PIN ve Precio, los precios de materiales, las horas y la ganancia, y puede hacer presupuestos y copias.</p>${pinNew('Poner candado')}`
      : pinLk()
        ? `<p>Está cerrado.</p><div class="row">${btn('pinG', 'Abrir con el PIN')}</div>`
        : `<p>Está abierto ahora. Se cierra solo tras 5 minutos sin tocar la app, al dejarla un minuto o al cerrarla.</p><div class="row">${btn('pinL', 'Cerrar ahora', '', 'class="big"')}${btn('pinX', 'Quitar el candado')}</div><h3>Cambiar el PIN</h3>${pinNew('Cambiar PIN')}`;
// Aviso arriba de Precio: cerrar el candado, o cómo ponerlo
const pinTop = () => (cnd ? `<div class="row">${btn('pinL', 'Cerrar candado')}</div>` : ''),
  pinTip = () =>
    cnd
      ? ''
      : `<h3>¿Comparten este dispositivo?</h3><p class="mut">Ponle un PIN a los precios para que solo los vea el encargado.</p><div class="row">${btn('pinN', 'Poner candado a los precios')}</div>`;
const pinBody = () => document.body.classList.toggle('plk', pinLk());
function pinShut() {
  if (!cnd || !pinA) return;
  pinA = false;
  pinM = '';
  pinF = false;
  pinR = '';
  if ($('pv').open) $('pv').close();
  pinBody();
  if (!$('home').hidden) home();
  panel();
}
const pinAsk = () => {
  note = '';
  edit();
  setTab('p');
};
async function pinOpen() {
  if (pinW || !cnd) return;
  const t = ($(pinF ? 'pinc' : 'pini')?.value || '').toUpperCase().replace(/[^0-9A-Z]/g, ''),
    left = Math.ceil((cnd.u - Date.now()) / 1000);
  if (left > 0) {
    pinM = `Demasiados intentos. Espera ${left} segundos.`;
    panel();
    return;
  }
  if (!t) return;
  pinW = true;
  const h = await pinH(t, cnd.s);
  pinW = false;
  if (!cnd) return;
  if (h === (pinF ? cnd.r : cnd.h)) {
    cnd.f = 0;
    cnd.u = 0;
    pinM = '';
    pinA = true;
    pinT = Date.now();
    if (pinF) {
      cnd = null;
      pinF = false;
      pinSv();
      pinBody();
      goShop('pin', 'p');
      note = 'Candado quitado. Pon un PIN nuevo.';
      panel();
      return;
    }
    pinSv();
    pinBody();
    panel();
    return;
  }
  cnd.f++;
  if (cnd.f >= 5) {
    cnd.u = Date.now() + Math.min(900, 30 * 2 ** (cnd.f - 5)) * 1000;
    pinM = 'Demasiados intentos. Espera antes de probar otra vez.';
  } else pinM = pinF ? 'Ese código no es.' : 'Ese PIN no es.';
  pinSv();
  panel();
}
async function pinSet() {
  if (pinW || pinLk()) return;
  const a = $('pin1').value.trim(),
    b = $('pin2').value.trim();
  if (!/^\d{4,8}$/.test(a)) {
    pinM = 'Usa de 4 a 8 números.';
    panel();
    return;
  }
  if (a !== b) {
    pinM = 'Los dos no son iguales.';
    panel();
    return;
  }
  pinW = true;
  const r = crypto.getRandomValues(new Uint8Array(24)),
    A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
    s = hex(r.slice(8)),
    c = [...r.slice(0, 8)].map(x => A[x % 32]).join(''),
    h = await pinH(a, s),
    rh = await pinH(c, s);
  pinW = false;
  const old = cnd;
  cnd = { s, h, r: rh, f: 0, u: 0 };
  if (!pinSv()) {
    cnd = old;
    pinM = 'No se pudo guardar en este dispositivo.';
    panel();
    return;
  }
  pinM = '';
  pinA = true;
  pinT = Date.now();
  pinR = c.slice(0, 4) + '-' + c.slice(4);
  pinBody();
  panel();
}
{
  const hit = () => {
    if (pinA) pinT = Date.now();
  };
  for (const e of ['pointerdown', 'keydown', 'input', 'wheel']) addEventListener(e, hit, { capture: true, passive: true });
  let hid = 0;
  setInterval(() => {
    if (cnd && pinA && Date.now() - pinT > 3e5) pinShut();
  }, 5000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hid = Date.now();
    else if (cnd && pinA && (Date.now() - hid > 6e4 || Date.now() - pinT > 3e5)) pinShut();
  });
  $('panel').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.id === 'pini' || e.target.id === 'pinc') {
      e.preventDefault();
      pinOpen();
    } else if (e.target.id === 'pin2') {
      e.preventDefault();
      pinSet();
    }
  });
}
// ---------- Precio ----------
function costOut() {
  const { Q, P, C } = plan(),
    b = G.biz,
    t = C.tot,
    miss = noPrice(C);
  return `<p class="tot">${money(C.total)}</p><p class="mut">${b.tax ? `Precio al cliente con ${esc(b.taxn)} de ${fmt(b.tax, b.tax % 1 ? 1 : 0)} %.` : 'Precio al cliente, sin impuestos.'}</p>${miss.length ? `<ul class="warn"><li class="e">El total está incompleto. Falta el precio de: ${esc(joinY(miss))}.</li></ul><div class="row">${btn('goP', 'Poner los precios', '', 'class="big"')}</div>` : ''}
  <div class="sum"><span>Tableros</span><span class="n">${money(C.mat)}</span><span>Herrajes y canto</span><span class="n">${money(C.hw)}</span><span>Mano de obra</span><span class="n">${money(C.lab)}</span>${C.top.cost ? `<span>Cubierta</span><span class="n">${money(C.top.cost)}</span>` : ''}<b>Costo</b><b class="n">${money(C.cost)}</b><span>Ganancia, ${fmt(mgOf(J, G), mgOf(J, G) % 1 ? 1 : 0)} % sobre el costo</span><span class="n">${money(C.profit)}</span>${J.extra ? `<span>Transporte e instalación</span><span class="n">${money(J.extra)}</span>` : ''}${b.tax ? `<span>${esc(b.taxn)}</span><span class="n">${money(C.tax)}</span>` : ''}</div>
  <p class="mut">Para comprar: ${[
    ...C.boards.map(x => x.n && `${x.n} tablero${x.n > 1 ? 's' : ''} de ${esc(nameOf(x))}`),
    t.edge && `${Math.ceil(t.edge)} m de canto (con 10 % extra)`,
    ...Object.entries(t.ht).map(([k, n]) => {
      const [h, m] = k.split('|');
      return `${n} bisagras ${esc(HG(h).name)}, ${MOUNT[m][0]}s`;
    }),
    t.push && `${t.push} pulsador${t.push > 1 ? 'es' : ''} de apertura`,
    t.lift && `${t.lift} ${t.lift > 1 ? 'pistones o elevadores' : 'pistón o elevador'}`,
    t.stay && `${t.stay} ${t.stay > 1 ? 'compases' : 'compás'} con freno`,
    ...Object.entries(t.slide).map(([l, n]) => `${n} par${n > 1 ? 'es' : ''} de correderas de ${l} mm`),
    (L => L.length && `correderas con cierre suave para ${esc(joinY(L.map(s => s.name)))}`)(
      J.items.filter(s => s.sc === 'y' && s.cols.some(c => c.zones.some(q => (q.k === 'drawer' && !q.ff) || q.i)))
    ),
    t.pull && `${t.pull} agarradera${t.pull > 1 ? 's' : ''}`,
    t.rod && `${t.rod} barra${t.rod > 1 ? 's' : ''} con soportes`,
    ...Object.entries(t.leg).map(([l, n]) => `${n} pata${n > 1 ? 's' : ''} de ${l} mm`),
    t.ls && `${t.ls} tornillos para las patas`,
    ...t.sink.map(
      ({ q, S }) =>
        `${q} tarja${q > 1 ? 's' : ''} de ${S.skw} × ${S.skd} mm, ${S.skn === 2 ? 'dos tinas' : 'una tina'}${S.skf ? ', con llave' : ''}`
    ),
    t.sink.length && 'cespol, desagüe y silicón',
    J.mon?.ct?.mm && `${ctM(J.mon.ct.mm)} de cubierta de ${esc(J.mon.ct.n)}${J.mon.ct.pr ? '' : ', sin precio'}`,
    t.pin && `${t.pin} soportes de repisa`,
    `unos ${t.screw} tornillos`,
    ...Object.entries(joinN()).map(([l, n]) => `${n} tornillos de ${l} mm para unir los muebles`)
  ]
    .filter(Boolean)
    .join(', ')}.</p>`;
}
function pCost() {
  if (pinLk()) return pLock();
  return `${pinTop()}<h2>Presupuesto</h2><div id="out">${costOut()}</div>
  ${canSave() ? `<div class="row">${btn('quote', 'Ver presupuesto (PDF)', '', 'class="big"')}</div>` : noSave}${say()}<p class="mut">El PDF muestra al cliente el precio de cada mueble. No incluye tus costos ni tu ganancia.</p>
  ${sec('cli', 'Proyecto y cliente', `${txt('J.name', 'Nombre del proyecto')}${txt('J.client', 'Cliente', 'Nombre y contacto')}${txt('J.num', 'Número de presupuesto')}`)}
  ${sec(
    'mano',
    'Mano de obra y ganancia',
    `${J.items.map((s, i) => num(`I.${i}.hrs`, `Horas para ${esc(s.name)}`, s.q > 1 ? `Por cada uno; son ${s.q}` : '')).join('')}
  ${num('J.rt', 'Precio por hora', 'Vacío = el de tu taller', String(G.biz.rate))}${num('J.mg', 'Ganancia sobre el costo (%)', 'Vacío = la de tu taller', String(G.biz.margin))}${num('J.extra', 'Transporte e instalación', 'Se suma sin ganancia')}`,
    1
  )}
  ${pCare()}
  <h3>Del taller, para todos los proyectos</h3><div class="row">${btn('goP', 'Precios de materiales')}${btn('goG', 'Hora y ganancia normales')}${btn('goB', 'Logo, impuesto y condiciones')}</div>${pinTip()}${nxt('Siguiente: ver los cortes', 'tab', 'c')}`;
}
