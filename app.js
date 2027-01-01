// Arranque: se carga al final. Abre lo guardado, muestra la primera pantalla y busca actualizaciones.

function start(d) {
  if (/^#t=/.test(location.hash)) {
    bootWork(location.hash.slice(3));
    return;
  }
  let l = null;
  try {
    l = JSON.parse(localStorage.getItem(KEY));
    if (!l) {
      const o = JSON.parse(localStorage.getItem(OLD));
      if (o) l = migrate(o);
    }
  } catch {}
  G = cleanG(l?.G);
  for (const n in l?.saved || {}) {
    const j = cleanJ(l.saved[n], true);
    if (j) {
      j.name = n;
      saved[n] = j;
    }
  }
  J = cleanJ(d?.J, true) || cleanJ(l?.J, true) || sample();
  {
    const t = saved[J.name];
    if (
      t &&
      t.key !== J.key &&
      JSON.stringify([t.items.map(x => ({ ...x, id: 0 })), t.client]) ===
        JSON.stringify([J.items.map(x => ({ ...x, id: 0 })), J.client])
    )
      J.key = t.key;
  }
  if ('dmctpgh'.includes(d?.tab || '-')) tab = d.tab;
  if (d?.sel) sel = d.sel;
  refresh();
  panel();
  syncView();
  commit();
  if (d?.J) showHome(false);
  else route();
  if (/^#a=/.test(location.hash)) {
    const h = location.hash;
    location.hash = 'inicio';
    recv(h).then(ok => {
      if (ok) refresh();
      const n = note;
      goTeam('', 'h');
      note = n;
      panel();
    });
  }
}
// Uso sin internet: sw.js guarda la app. Una versión nueva se descarga y espera hasta que la persona la confirme.
// Cada versión tiene su almacén; el de nombre 'estado' dice cuál se usa. Cerrar la app no cambia de versión.
const PRE = 'taller-melamina-',
  STATE = PRE + 'estado';
let reg = null,
  HIST = [],
  prevV = null,
  back = false;
const isList = l => (Array.isArray(l) ? l.filter(x => x && typeof x.v === 'string' && Array.isArray(x.c)) : []);
const newer = (a, b) => {
  const p = a.split('.').map(Number),
    q = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) > (q[i] || 0);
  return false;
};
const listOf = async n => {
  try {
    return isList(await (await (await caches.open(n)).match('versiones.json')).json());
  } catch {
    return [];
  }
};
const state = async (k, v) => {
  const c = await caches.open(STATE);
  if (v !== undefined) return c.put(k, new Response(v));
  const x = await c.match(k);
  return x ? x.text() : null;
};
if (WEB)
  fetch('versiones.json')
    .then(x => x.json())
    .then(l => {
      HIST = isList(l);
      if (tab === 'g' && S) panel();
    })
    .catch(() => {});
// La versión anterior se conserva para poder volver a ella
async function findPrev() {
  const n = await state('anterior');
  if (!n || n === PRE + VERSION || !(await caches.has(n))) return;
  const l = await listOf(n);
  prevV = { n, v: l[0]?.v || 'anterior' };
  if (tab === 'g') panel();
}
async function goBack() {
  if (!prevV) return;
  commit();
  try {
    await state('omitida', VERSION);
    await state('activa', prevV.n);
    await state('anterior', PRE + VERSION);
    location.reload();
  } catch {
    back = false;
    panel();
  }
}
async function pending() {
  let best = null;
  for (const n of await caches.keys()) {
    const v = n.slice(PRE.length);
    if (!n.startsWith(PRE + '2') || !(new Date(v) > new Date(best || VERSION))) continue;
    if (await (await caches.open(n)).match('version.js')) best = v;
  }
  if (best && best !== newV) {
    newV = best;
    news = (await listOf(PRE + best)).filter(x => newer(x.v, APP));
    $('updtxt').textContent = news[0] ? `Hay una actualización lista: versión ${news[0].v}.` : 'Hay una actualización lista.';
    $('updlist').replaceChildren(
      ...news
        .flatMap(x => x.c)
        .slice(0, 4)
        .map(t => {
          const e = document.createElement('li');
          e.textContent = t;
          return e;
        })
    );
    if ((await state('omitida')) !== best) $('upd').hidden = false;
    if (tab === 'g') panel();
    if (!$('home').hidden) home();
  }
  return best;
}
async function applyUpd() {
  if (!newV) return;
  document.activeElement?.blur();
  commit();
  $('updgo').disabled = true;
  $('updgo').textContent = 'Actualizando…';
  try {
    await state('anterior', PRE + VERSION);
    await state('omitida', '');
    await state('activa', PRE + newV);
    for (const n of await caches.keys())
      if (n.startsWith(PRE + '2') && n !== PRE + newV && n !== PRE + VERSION) await caches.delete(n);
    location.reload();
  } catch {
    $('updgo').disabled = false;
    $('updgo').textContent = 'Actualizar';
  }
}
if (WEB) {
  $('updgo').onclick = applyUpd;
  $('updno').onclick = () => {
    $('upd').hidden = true;
  };
}
if (WEB && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const sw = navigator.serviceWorker;
  sw.addEventListener('controllerchange', () => {
    if (tab === 'g') panel();
  });
  const watch = w =>
    w?.addEventListener('statechange', () => {
      if (w.state === 'activated') pending().catch(() => {});
      if (w.state === 'redundant' && $('updmsg')) $('updmsg').textContent = 'No se pudo descargar completa. Vuelve a intentarlo.';
    });
  pending().catch(() => {});
  findPrev().catch(() => {});
  sw.register('sw.js', { updateViaCache: 'none' })
    .then(x => {
      reg = x;
      watch(x.installing);
      x.addEventListener('updatefound', () => watch(x.installing));
      let last = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && navigator.onLine && Date.now() - last > 18e5) {
          last = Date.now();
          x.update().catch(() => {});
        }
      });
    })
    .catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ J, tab, sel }));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
window.claude
  ?.use?.('downloads')
  .then(d => {
    dl = d;
    if (d && S && !$('panel').contains(document.activeElement)) panel();
  })
  .catch(() => {});
