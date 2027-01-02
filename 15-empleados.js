// Empleados: lista, asignaciones, enlaces de trabajo y de avance, y la vista que ve el empleado.

// ---------- Empleados: lista, asignaciones y envío del trabajo ----------
// G.emp = [{id, name, r: a (arma) | i (instala) | t (las dos), tel}]
// J.asg = [{e: empleado, r, d y f: fechas AAAA-MM-DD, s: cuándo se envió, h: huella del diseño enviado, t: último avance recibido}]
// J.wn: indicaciones; J.wc: enviar también los datos del cliente. En J.mon.pl, arm = armado y ok = colocado
const ROLE = { a: 'Armar', i: 'Instalar', t: 'Las dos' },
  DOES = { a: 'armar', i: 'instalar', t: 'armar e instalar' },
  WKEY = 'taller-melamina-trabajo';
const EM = i => G.emp.find(e => e.id === i),
  isDay = s => (typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) ? s : '');
const cleanE = o =>
  o && isId(o.id)
    ? { id: String(o.id), name: str(o.name, 60) || 'Empleado', r: Object.hasOwn(ROLE, o.r) ? o.r : 't', tel: str(o.tel, 30) }
    : null;
const cleanA = L => {
  const s = new Set();
  return (Array.isArray(L) ? L : [])
    .slice(0, 30)
    .filter(a => a && isId(a.e) && !s.has(a.e) && s.add(a.e))
    .map(a => ({
      e: String(a.e),
      r: Object.hasOwn(ROLE, a.r) ? a.r : 't',
      d: isDay(a.d),
      f: isDay(a.f),
      s: numIn(a.s, [0, 1e14], 0),
      h: str(a.h, 20),
      t: numIn(a.t, [0, 1e14], 0)
    }));
};
let pg = 'shop',
  emo = null,
  emx = null,
  wk = null; // pg: pantalla general (taller o empleados); emo: empleado abierto; wk: vista del empleado
const day = s => (s ? new Date(s + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'short' }) : ''),
  span = a =>
    a.d && a.f && a.d !== a.f
      ? `del ${day(a.d)} al ${day(a.f)}`
      : a.d
        ? `el ${day(a.d)}`
        : a.f
          ? `hasta el ${day(a.f)}`
          : 'sin fecha';
const today0 = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-');
};
const stamp = t => new Date(t).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const jobsOf = i =>
    allP()
      .filter(j => j.asg?.some(a => a.e === i))
      .map(j => ({ j, a: j.asg.find(a => a.e === i) })),
  armed = j => (j.mon ? j.mon.pl.filter(p => p.arm || p.ok).length : 0);
const openJ = i => jobsOf(i).filter(x => !isDone(x.j));
function emState(e) {
  const t = today0(),
    L = openJ(e.id),
    now = L.filter(({ a }) => a.d && a.d <= t && (a.f || a.d) >= t);
  return now.length
    ? `Hoy: ${now.map(x => x.j.name).join(', ')}`
    : L.length
      ? `${L.length} proyecto${L.length > 1 ? 's' : ''}: ${L.map(x => x.j.name).join(', ')}`
      : 'Libre';
}
// Dos trabajos sin terminar con fechas que se cruzan
function emClash(i) {
  const L = openJ(i).filter(x => x.a.d);
  for (let p = 0; p < L.length; p++)
    for (let q = p + 1; q < L.length; q++) {
      const a = L[p].a,
        b = L[q].a;
      if (a.d <= (b.f || b.d) && b.d <= (a.f || a.d)) return `${L[p].j.name} y ${L[q].j.name} coinciden en fechas.`;
    }
  return '';
}
// Cambia un proyecto aunque no sea el abierto
function modP(k, f) {
  if (k === J.key) {
    f(J);
    commit();
  } else {
    const j = Object.values(saved).find(j => j.key === k);
    if (j) {
      f(j);
      store();
    }
  }
}
// Huella de lo que ve el empleado: avisa si el diseño cambió después de enviarlo.
// No depende del orden de los datos ni de si la app se volvió a abrir. Las de antes de la 1.56 (sin el 2- delante) se comparan como entonces
const sortK = (k, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort((a, b) => (a[0] < b[0] ? -1 : 1)))
      : v,
  sentOk = (h, j) => h === finger(j, !h.startsWith('2-'));
function finger(j, old) {
  const D = [
    j.items.map(x => {
      const { hrs, seq, ...s } = old ? x : cleanS(structuredClone(x));
      return [s, seq?.m, seq?.o];
    }),
    j.mon?.pl.map(p => [p.id, p.n, p.c, p.w, p.x, p.y]),
    j.mon?.walls,
    j.mon?.room,
    j.wn || ''
  ];
  const t = JSON.stringify(D, old ? undefined : sortK);
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return (old ? '' : '2-') + h.toString(36);
}
const barH = (t, n, m) =>
  `<div class="pgr"><span>${t}</span><div class="bar" role="img" aria-label="${n} de ${m}"><i style="width:${m ? (n / m) * 100 : 0}%"></i></div><b>${n} de ${m}</b></div>`;
const progH = j => barH('Armados', armed(j), total(j)) + barH('Colocados', placed(j), total(j));
const canLink = () => {
  try {
    return window.top === window && /^http/.test(location.protocol);
  } catch {
    return false;
  }
};
// Tarjeta de una asignación. by: e, se ve en la ficha del empleado; j, en el proyecto
function asgCard(j, a, by) {
  const e = EM(a.e);
  if (!e) return '';
  const k = j.key + '|' + a.e,
    old = a.s && a.h && !sentOk(a.h, j);
  return `<div class="ag"><div class="hd"><b>${esc(by === 'e' ? j.name : e.name)}</b>${btn('agX', 'Quitar', k, `aria-label="Quitar a ${esc(e.name)} de ${esc(j.name)}"`)}</div>
  ${seg(
    'agR',
    Object.entries(ROLE).map(([r, n]) => [k + '|' + r, n]),
    k + '|' + a.r
  )}
  <div class="two">${[
    ['d', 'Empieza'],
    ['f', 'Termina']
  ]
    .map(
      ([f, l]) =>
        `<label class="dt"><small>${l}</small><input type="date" data-ag="${k}|${f}" value="${a[f]}"${f === 'f' && a.d ? ` min="${a.d}"` : ''}></label>`
    )
    .join('')}</div>
  ${by === 'e' ? progH(j) : ''}${old ? '<p class="e2">El diseño cambió después de enviarlo. Envíalo otra vez.</p>' : ''}
  <div class="row">${btn('agS', a.s ? 'Enviar otra vez' : 'Enviar el trabajo', k, `${a.s && !old ? '' : 'class="big"'}${off(!canLink())}`)}${by === 'e' ? btn('agO', 'Abrir proyecto', j.key) : ''}</div>
  <p class="mut">${a.s ? `Enviado ${stamp(a.s)}. ` : ''}${a.t ? `Último avance: ${stamp(a.t)}.` : a.s ? 'Todavía sin avance recibido.' : ''}</p></div>`;
}
const linkNote = () =>
  canLink() ? '' : '<p class="mut">Para enviar trabajos, usa la app desde tu página: aquí no se pueden crear enlaces.</p>';
const recvH = () =>
  `<h2>Recibir avance</h2><p class="mut">Pega el enlace que te mandó el empleado desde su teléfono.</p><div class="rcv"><input type="text" id="rcv" autocomplete="off" placeholder="Enlace de avance" aria-label="Enlace de avance">${btn('rcv', 'Recibir', '', 'class="big"')}</div>`;
// Pestaña Equipo del proyecto
function pCrew() {
  const A = (J.asg || []).filter(a => EM(a.e)),
    F = G.emp.filter(e => !A.some(a => a.e === e.id));
  return `<h2>Quién hace ${esc(J.name)}</h2>${say()}${progH(J)}${A.map(a => asgCard(J, a, 'j')).join('') || '<p>Todavía no hay nadie asignado.</p>'}
  ${G.emp.length ? (F.length ? `<label class="f">${lbl('Asignar a')}<select data-agn="${J.key}"><option value="">Elegir…</option>${F.map(e => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></label>` : '') : ''}
  <div class="row">${btn('goE', G.emp.length ? 'Ver empleados' : 'Añadir empleados', '', G.emp.length ? '' : 'class="big"')}</div>${linkNote()}
  ${txt('J.wn', 'Indicaciones para el equipo', 'Dirección, llaves, horario, qué llevar', 1)}${chk('J.wc', 'Enviar también los datos del cliente', 'Nombre y contacto. Los precios nunca se envían')}
  <h2>Avance por mueble</h2><table class="av"><thead><tr><th>Mueble</th><th>Armado</th><th>Colocado</th></tr></thead><tbody>${[
    ...J.mon.pl
  ]
    .sort((a, b) => a.c - b.c)
    .map(
      p =>
        `<tr><td><b>${code(p)}</b><small>${esc(J.items.find(s => s.id === p.id).name)}</small></td><td><input type="checkbox" data-arm="${pkey(p)}" aria-label="${code(p)} armado"${p.arm || p.ok ? ' checked' : ''}${p.ok ? ' disabled' : ''}></td><td><input type="checkbox" data-ok="${pkey(p)}" aria-label="${code(p)} colocado"${p.ok ? ' checked' : ''}></td></tr>`
    )
    .join('')}</tbody></table>
  ${recvH()}`;
}
// Pantalla de empleados
function pTeam() {
  const free = G.emp.filter(e => !openJ(e.id).length).length;
  return `<div class="shopb">${btn('shopB', shopFrom === 'h' ? '← Inicio' : '← Volver al diseño')}<h1>Empleados</h1></div>${say()}
  ${G.emp.length ? `<p>${G.emp.length} empleado${G.emp.length > 1 ? 's' : ''}, ${free} libre${free === 1 ? '' : 's'}.</p>` : '<p>Añade a quienes arman e instalan. Después les asignas proyectos y les envías un enlace: en su teléfono ven los pasos en 3D y marcan lo que terminan.</p>'}
  ${G.emp
    .map(e => {
      const on = emo === e.id,
        L = jobsOf(e.id),
        cl = emClash(e.id),
        F = allP().filter(j => !isDone(j) && !j.asg?.some(a => a.e === e.id));
      return `<button class="mat emb" data-a="emO" data-v="${e.id}" aria-expanded="${on}"><span class="avt" aria-hidden="true">${esc([...e.name.trim()][0] || '?').toUpperCase()}</span><span>${esc(e.name)}<br><span class="mut" style="font-weight:400">${esc(emState(e))}${cl ? ' <span class="e2">Fechas cruzadas</span>' : ''}</span></span><span class="mut">${on ? 'Cerrar' : 'Abrir'}</span></button>${
        on
          ? `<div class="box">
    ${cl ? `<ul class="warn"><li class="e">${esc(cl)}</li></ul>` : ''}${txt(`E.${e.id}.name`, 'Nombre')}<div class="f w"><span>Qué hace</span>${seg(
      'emR',
      Object.entries(ROLE).map(([r, n]) => [r, n]),
      e.r
    )}</div>${txt(`E.${e.id}.tel`, 'Teléfono', 'Opcional, con código de país. Para enviarle el trabajo por WhatsApp', 0, '+41 …')}
    <h3>Sus proyectos</h3>${L.map(x => asgCard(x.j, x.a, 'e')).join('') || '<p>Ninguno por ahora.</p>'}
    ${F.length ? `<label class="f">${lbl('Asignar un proyecto')}<select data-agp="${e.id}"><option value="">Elegir…</option>${F.map(j => `<option value="${j.key}">${esc(j.name)}</option>`).join('')}</select></label>` : allP().length ? '' : '<p class="mut">Cuando crees un proyecto, lo podrás asignar aquí.</p>'}
    <div class="row">${emx === e.id ? `${btn('emDD', 'Sí, quitar a ' + esc(e.name), e.id)}${btn('emD', 'No', '')}` : btn('emD', 'Quitar empleado', e.id)}${btn('emO', 'Listo', e.id)}</div></div>`
          : ''
      }`;
    })
    .join('')}
  <div class="row">${btn('emA', '+ Añadir empleado', '', 'class="big"')}</div>${linkNote()}${G.emp.length ? recvH() : ''}`;
}
function goTeam(i, from) {
  shopFrom = from;
  shopDs = ds;
  pg = 'team';
  emo = i || null;
  emx = null;
  setTab('g');
  if (from === 'h') edit();
  $('panel').scrollTop = 0;
}
// ----- Enlaces: todo el trabajo va comprimido dentro del enlace, sin pasar por ningún servidor -----
const b64 = u => {
    let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pump(u, st, max) {
  const w = st.writable.getWriter();
  w.write(u).catch(() => {});
  w.close().catch(() => {});
  const r = st.readable.getReader(),
    L = [];
  let n = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    n += value.length;
    if (n > max) {
      r.cancel().catch(() => {});
      throw 0;
    }
    L.push(value);
  }
  const o = new Uint8Array(n);
  n = 0;
  for (const v of L) {
    o.set(v, n);
    n += v.length;
  }
  return o;
}
async function enc(o) {
  const u = new TextEncoder().encode(JSON.stringify(o));
  try {
    return 'z' + b64(await pump(u, new CompressionStream('deflate'), 1e8));
  } catch {
    return 'j' + b64(u);
  }
}
async function dec(s) {
  if (s.length > 3e5) throw 0;
  let u = un64(s.slice(1));
  if (s[0] === 'z') u = await pump(u, new DecompressionStream('deflate'), 4e6);
  else if (s[0] !== 'j') throw 0;
  return JSON.parse(new TextDecoder().decode(u));
}
const base = () => location.origin + location.pathname;
// Lo que recibe el empleado: diseño, colores y herrajes. Nada de precios, horas ni ganancias
function jobData(j, a) {
  const ms = new Set(j.items.flatMap(s => [s.cb, s.cf, s.cl, ...(s.xp || []).map(p => p.m)])),
    hs = new Set([
      G.hw.hinge,
      ...j.items.flatMap(s => s.cols.flatMap(c => c.zones.flatMap(q => [q.hg, pushH(s, q, G.hinges, G.hw.hinge)])))
    ]),
    e = EM(a.e);
  return {
    v: 1,
    app: typeof APP === 'string' ? APP : '',
    J: {
      name: j.name,
      client: j.wc ? j.client : '',
      key: j.key,
      items: j.items.map(({ hrs, skp, ...s }) => ({ ...s, seq: s.seq && { ...s.seq, ok: [] } })),
      mon: { ...j.mon, fill: undefined, ct: j.mon.ct && { ...j.mon.ct, pr: 0 } }
    },
    G: {
      mats: G.mats.filter(m => ms.has(m.id)).map(({ tex, price, ...m }) => m),
      hinges: G.hinges.filter(h => hs.has(h.id)).map(({ price, ...h }) => h),
      hw: G.hw,
      cut: G.cut,
      fondo: { SL: G.fondo.SL, SA: G.fondo.SA },
      biz: { name: G.biz.name }
    },
    w: { e: a.e, n: e.name, r: a.r, d: a.d, f: a.f, t: j.wn || '' }
  };
}
async function sendJob(k, i) {
  const j = k === J.key ? J : Object.values(saved).find(j => j.key === k),
    a = j?.asg?.find(a => a.e === i),
    e = EM(i);
  if (!a || !e) return;
  if (!j.mon) {
    note = 'Abre primero ese proyecto una vez para preparar la guía.';
    panel();
    return;
  }
  const url = base() + '#t=' + (await enc(jobData(j, a))),
    t = `${e.name}, te toca ${DOES[a.r]}: ${j.name}${a.d || a.f ? `, ${span(a)}` : ''}. Abre el enlace para ver los pasos en 3D y marcar tu avance.`;
  if (await sendT(t, url, e.tel, `Trabajo para ${e.name}`))
    modP(k, j => {
      const a = j.asg.find(a => a.e === i);
      a.s = Date.now();
      a.h = finger(j);
    });
  panel();
}
// Muestra cómo mandar un enlace; devuelve si se compartió o se copió
let sendBox = null;
function sendT(text, url, tel, title) {
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.className = 'snd';
    const n = (tel || '').replace(/\D/g, '').replace(/^00/, ''),
      full = text + '\n' + url;
    d.innerHTML = `<h2>${esc(title)}</h2><p>Quien tenga el enlace puede verlo, así que mándalo solo a esa persona.</p><div class="row">${navigator.share ? '<button data-x="s" class="big">Compartir…</button>' : ''}${n.length > 6 ? `<a data-x="w" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(full)}">WhatsApp</a>` : ''}<button data-x="c"${navigator.share ? '' : ' class="big"'}>Copiar enlace</button><button data-x="n">Cerrar</button></div><p role="status"></p>`;
    let ok = false;
    const end = () => {
      if (d.open) d.close();
      d.remove();
      sendBox = null;
      res(ok);
    };
    sendBox = d;
    d.addEventListener('close', end, { once: true });
    d.onclick = async e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (!x) return;
      const m = d.querySelector('[role=status]');
      if (x === 'n') return end();
      if (x === 'w') {
        ok = true;
        m.textContent = 'Se abrió WhatsApp. Revisa el mensaje y envíalo allí.';
        return;
      }
      if (x === 's') {
        try {
          await navigator.share({ title, text: full });
          ok = true;
          end();
        } catch (e) {
          if (e.name !== 'AbortError') m.textContent = 'No se pudo compartir. Copia el enlace.';
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        ok = true;
        m.textContent = 'Enlace copiado. Pégalo en un mensaje.';
      } catch {
        const i = document.createElement('textarea');
        i.value = url;
        i.readOnly = true;
        m.replaceChildren('Copia este enlace:', i);
        i.select();
        ok = true;
      }
    };
    document.body.append(d);
    d.showModal();
  });
}
// Avance que manda el empleado: solo lo que tocó
async function recv(s) {
  let o = null;
  const m = /#a=([\w-]+)/.exec(s) || /^\s*([zj][\w-]{20,})\s*$/.exec(s);
  try {
    o = await dec(m[1]);
  } catch {}
  if (!o || typeof o.k !== 'string' || !o.u || typeof o.u !== 'object') {
    note = /#t=/.test(s)
      ? 'Ese enlace es el del trabajo. Pega el que manda el empleado al tocar “Enviar mi avance”.'
      : 'Ese enlace no es de un avance. Cópialo completo.';
    return false;
  }
  const j = o.k === J.key ? J : Object.values(saved).find(j => j.key === o.k);
  if (!j?.mon) {
    note = 'Ese proyecto no está en este dispositivo. Abre la app donde lo diseñaste y pega allí el enlace, en Empleados.';
    return false;
  }
  let n = 0;
  const at = numIn(o.t, [0, 1e14], 0),
    a0 = j.asg?.find(a => a.e === o.e);
  if (a0 && at && at < a0.t) {
    note = `Ya tienes un avance más nuevo de ${EM(o.e)?.name || 'ese empleado'}.`;
    return false;
  }
  modP(o.k, j => {
    for (const p of j.mon.pl) {
      const v = Object.hasOwn(o.u, pkey(p)) ? o.u[pkey(p)] : null;
      if (!Array.isArray(v)) continue;
      n++;
      if (v[0] === 0 || v[0] === 1) p.arm = !!v[0];
      if (v[1] === 0 || v[1] === 1) p.ok = !!v[1];
    }
    const a = j.asg?.find(a => a.e === o.e);
    if (a) a.t = at || Date.now();
  });
  note = `Avance recibido${EM(o.e) ? ` de ${EM(o.e).name}` : ''}, ${j.name}: ${armed(j)} de ${total(j)} armados y ${placed(j)} colocados.`;
  return true;
}
// ----- Vista del empleado: solo pasos, 3D y avance. No toca los proyectos guardados en el dispositivo -----
const wkAll = () => {
  try {
    return JSON.parse(localStorage.getItem(WKEY)) || {};
  } catch {
    return {};
  }
};
function wkStore() {
  const A = wkAll(),
    L = Object.keys(A).sort((a, b) => A[b].t - A[a].t);
  for (const k of L.slice(30)) delete A[k];
  A[J.key] = { u: wk.u, q: Object.fromEntries(J.items.filter(s => s.seq).map(s => [s.id, s.seq])), t: Date.now() };
  try {
    localStorage.setItem(WKEY, JSON.stringify(A));
    full = false;
  } catch {
    full = true;
  }
}
async function bootWork(s) {
  document.body.classList.add('work');
  $('home').hidden = true;
  let o = null;
  try {
    o = await dec(s);
  } catch {}
  const j = o && cleanJ(o.J, false);
  if (!j || !o.w) {
    $('panel').innerHTML =
      `<h2>No se pudo abrir el trabajo</h2><p>El enlace está incompleto${o && o.v > 1 ? ' o es de una versión más nueva de la app' : ''}. Pide que te lo envíen otra vez y ábrelo tocándolo, sin copiar solo una parte.</p>`;
    return;
  }
  G = cleanG(o.G);
  G.biz.name = str(o.G?.biz?.name, 120);
  J = j;
  if (isId(o.J.key)) J.key = String(o.J.key);
  J.name = str(o.J.name, 60) || J.name;
  wk = {
    e: isId(o.w.e) ? String(o.w.e) : '',
    n: str(o.w.n, 60),
    r: Object.hasOwn(ROLE, o.w.r) ? o.w.r : 't',
    d: isDay(o.w.d),
    f: isDay(o.w.f),
    t: str(o.w.t, 800),
    u: {}
  };
  tab = 'm';
  ms = wk.r === 'i' ? 'u' : 'a';
  vm = 'i';
  refresh();
  const m = wkAll()[J.key];
  if (m) {
    for (const p of J.mon.pl) {
      const v = m.u && Object.hasOwn(m.u, pkey(p)) ? m.u[pkey(p)] : null;
      if (Array.isArray(v)) {
        wk.u[pkey(p)] = [v[0] ? 1 : 0, v[1] ? 1 : 0];
        p.arm = !!v[0];
        p.ok = !!v[1];
      }
    }
    for (const s of J.items) {
      const q = m.q && Object.hasOwn(m.q, s.id) ? m.q[s.id] : null;
      if (q && s.seq && q.m === s.seq.m && Array.isArray(q.ok)) s.seq.ok = q.ok.filter(x => typeof x === 'string').slice(0, 400);
    }
  }
  $('name').readOnly = true;
  document.title = J.name;
  refresh();
  wk.j = structuredClone({ items: J.items, mon: J.mon });
  wk.h = finger(J);
  panel();
  syncView();
  commit();
  if (!is3) go3();
}
// Vuelve al diseño que se recibió. Solo se conservan las marcas de avance
function wkBack() {
  const n = structuredClone(wk.j),
    q = new Map(J.items.map(s => [s.id, s.seq?.ok])),
    p = new Map(J.mon.pl.map(x => [pkey(x), x]));
  for (const s of n.items) if (s.seq && q.get(s.id)) s.seq.ok = q.get(s.id);
  for (const x of n.mon.pl) {
    const a = p.get(pkey(x));
    if (a) {
      x.arm = a.arm;
      x.ok = a.ok;
    }
  }
  J.items = n.items;
  J.mon = n.mon;
  refresh();
}
function pWork() {
  const both = wk.r === 't',
    n = total(J),
    steps = ms === 'u' && sst >= 0 && setSteps()[sst];
  const hd = `<div class="wkh"><p>${[wk.n && `Hola, ${esc(wk.n)}.`, `Te toca ${DOES[wk.r]}${wk.d || wk.f ? `, ${span(wk)}` : ''}.`].filter(Boolean).join(' ')}</p>${wk.t ? `<div class="wkn"><b>Indicaciones</b><p>${esc(wk.t).replace(/\n/g, '<br>')}</p></div>` : ''}${J.client ? `<p class="mut">${esc(J.client).replace(/\n/g, '<br>')}</p>` : ''}
  ${wk.r !== 'i' ? barH('Armados', armed(J), n) : ''}${wk.r !== 'a' ? barH('Colocados', placed(J), n) : ''}<div class="row">${btn('wkS', 'Enviar mi avance', '', 'class="big"')}</div>${say()}</div>`,
    on = steps || (ms === 'a' && stp >= 0); // con un paso abierto, primero va el paso
  return `${on ? '' : hd}${
    both
      ? sub(
          'ms',
          [
            ['a', 'Armar'],
            ['u', 'Instalar']
          ],
          ms
        )
      : ''
  }
  ${ms === 'a' ? `${pArm()}` : steps ? pSetStep() : `<h2>Instalación</h2>${J.mon.pl.length > 1 ? `<div class="row">${btn('stepG', 'Ver paso a paso', 0, 'class="big"')}</div><p class="mut">O pulsa Reproducir en el 3D para ver todo el orden.</p>` : ''}<div id="mlist">${monList()}</div><div class="row">${btn('mguide', 'Ver guía de montaje (PDF)')}</div>`}${on ? `<h2>Tu trabajo</h2>${hd}` : ''}`;
}
const armList = () =>
  `<h3>${S.q > 1 ? 'Marca los que ya armaste' : 'Al terminar'}</h3>${J.mon.pl
    .filter(p => p.id === S.id)
    .sort((a, b) => a.c - b.c)
    .map(
      p =>
        `<label class="f"><span><b>${code(p)}</b> ya está armado</span><input type="checkbox" data-arm="${pkey(p)}"${p.arm || p.ok ? ' checked' : ''}${p.ok ? ' disabled' : ''}></label>`
    )
    .join('')}`;
// Marcas de armado y colocado, del taller o del empleado
function markP(k, f, v) {
  const p = J.mon.pl.find(p => pkey(p) === k);
  if (!p) return;
  p[f] = v;
  if (wk) wk.u[k] = [p.arm || p.ok ? 1 : 0, p.ok ? 1 : 0];
  commit();
  if (wk || ms === 'q') panel();
}
async function wkSend() {
  const url = base() + '#a=' + (await enc({ v: 1, k: J.key, e: wk.e, u: wk.u, t: Date.now() }));
  await sendT(
    `Avance de ${wk.n || 'mi trabajo'} en ${J.name}: ${armed(J)} de ${total(J)} armados, ${placed(J)} colocados.`,
    url,
    '',
    'Enviar mi avance'
  );
}
