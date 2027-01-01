// Visor para ver los PDF dentro de la app.

// ---------- Visor de PDF ----------
// Dibuja las páginas con los mismos datos del archivo, así se ve igual sin internet y sin depender del navegador
const pv = $('pv'),
  pvb = $('pvb');
let pvs = '',
  mtm = 0,
  pdoc = null,
  pz = 1,
  pbase = 0,
  plive = new Set(),
  ptm = 0,
  pio = null;
const canShare = () => {
  try {
    return (
      !dl &&
      matchMedia('(pointer:coarse)').matches &&
      !!navigator.canShare?.({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] })
    );
  } catch {
    return false;
  }
};
function showPdf(name, make) {
  clearTimeout(mtm);
  pdoc = null;
  pz = 1;
  {
    const m = name.match(/^(.*) (guia de armado|guia de montaje|rotulos|etiquetas|plano de corte|presupuesto)\.pdf$/),
      k = m ? m[2].replace('guia', 'guía').replace('rotulos', 'rótulos') : name;
    $('pvt').textContent = k[0].toUpperCase() + k.slice(1);
    pvs = m ? m[1] : '';
  }
  $('pvn').textContent = pvs;
  $('pvm').textContent = 'Preparando el documento…';
  pvb.replaceChildren();
  $('pvs').hidden = true;
  pvz();
  if (!pv.open) pv.showModal();
  setTimeout(async () => {
    // deja que se vea el aviso antes de crear un documento largo
    let m = null;
    try {
      m = await wmark();
    } catch {}
    if (!pv.open) return;
    Pdf.mark = m && { ...m, a: WMA[G.biz.wm] };
    let b;
    try {
      b = make();
    } catch {
      $('pvm').textContent = 'Este dispositivo no pudo crear el documento.';
      return;
    }
    pdoc = { name, b, d: b.doc };
    $('pvm').textContent = '';
    $('pvs').hidden = !canSave();
    $('pvs').textContent = canShare() ? 'Compartir' : 'Descargar';
    layPdf();
  }, 60);
}
const pvz = () => {
  $('pvo').disabled = !pdoc || pz <= 1;
  $('pvi').disabled = !pdoc || pz >= 5;
  $('pvf').disabled = !pdoc;
  $('pvf').textContent = Math.round(pz * 100) + ' %';
};
function layPdf() {
  const { d } = pdoc;
  pio?.disconnect();
  plive = new Set();
  pbase = Math.min(pvb.clientWidth - 24, d.w * 4.6);
  pvb.replaceChildren(
    ...d.ops.map((_, i) => {
      const p = document.createElement('div');
      p.className = 'pg';
      p.dataset.i = i;
      p.setAttribute('role', 'img');
      p.setAttribute('aria-label', `Página ${i + 1} de ${d.ops.length}`);
      return p;
    })
  );
  sizePdf();
  pio = new IntersectionObserver(
    L => {
      for (const e of L) {
        const p = e.target;
        if (e.isIntersecting) {
          plive.add(p);
          inkPdf(p);
        } else {
          plive.delete(p);
          p.replaceChildren();
          delete p.dataset.k;
        }
      }
    },
    { root: pvb, rootMargin: '300px' }
  );
  for (const p of pvb.children) pio.observe(p);
  pvb.scrollTo(0, 0);
  pvn();
  pvz();
}
const sizePdf = () => {
  const w = pbase * pz;
  for (const p of pvb.children) {
    p.style.width = w + 'px';
    p.style.height = (w * pdoc.d.h) / pdoc.d.w + 'px';
  }
};
async function inkPdf(p) {
  const { d } = pdoc,
    w = pbase * pz,
    k = Math.min(w * (devicePixelRatio || 1), Math.sqrt((9e6 * d.w) / d.h)) / d.w;
  if (Math.abs((+p.dataset.k || 0) - k) < 0.01) return;
  p.dataset.k = k; // tope de píxeles por la memoria de las tabletas
  const c = document.createElement('canvas');
  c.width = Math.round(d.w * k);
  c.height = Math.round(d.h * k);
  await d.draw(c, +p.dataset.i, k);
  if (pdoc?.d === d && plive.has(p) && +p.dataset.k === k) p.replaceChildren(c);
}
function pvn() {
  if (!pdoc) return;
  const y = pvb.scrollTop + pvb.clientHeight / 2,
    L = [...pvb.children];
  let i = L.findIndex(p => p.offsetTop + p.offsetHeight + 6 >= y);
  if (i < 0) i = L.length - 1;
  if (pvb.scrollTop < 4) i = 0;
  $('pvn').textContent = (L.length > 1 ? `Página ${i + 1} de ${L.length}` : '1 página') + (pvs ? `, ${pvs}` : '');
}
// Acerca dejando fijo el punto (x, y) de la pantalla
function zoomPdf(z, x, y) {
  if (!pdoc) return;
  z = clamp(z, [1, 5]);
  const r = pvb.getBoundingClientRect(),
    X = x ?? r.left + r.width / 2,
    Y = y ?? r.top + r.height / 2,
    p = [...pvb.children].find(e => e.getBoundingClientRect().bottom + 6 >= Y) || pvb.lastElementChild,
    q = p.getBoundingClientRect(),
    fx = (X - q.left) / q.width,
    fy = (Y - q.top) / q.height;
  pz = z;
  sizePdf();
  const n = p.getBoundingClientRect();
  pvb.scrollLeft += n.left + fx * n.width - X;
  pvb.scrollTop += n.top + fy * n.height - Y;
  pvz();
  pvn();
  clearTimeout(ptm);
  ptm = setTimeout(() => {
    if (pdoc) for (const p of plive) inkPdf(p);
  }, 140);
}
pvb.addEventListener('scroll', pvn, { passive: true });
pvb.addEventListener(
  'wheel',
  e => {
    if (e.ctrlKey) {
      e.preventDefault();
      zoomPdf(pz * Math.exp(-e.deltaY / 200), e.clientX, e.clientY);
    }
  },
  { passive: false }
);
let pin = null,
  ltap = null;
const pdist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
pvb.addEventListener(
  'touchstart',
  e => {
    if (e.touches.length === 2) {
      e.preventDefault();
      pin = { d: pdist(e.touches), z: pz };
      ltap = null;
    }
  },
  { passive: false }
);
pvb.addEventListener(
  'touchmove',
  e => {
    if (pin && e.touches.length === 2) {
      e.preventDefault();
      const t = e.touches;
      zoomPdf((pin.z * pdist(t)) / pin.d, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
    }
  },
  { passive: false }
);
pvb.addEventListener(
  'touchend',
  e => {
    if (e.touches.length < 2) pin = null;
  },
  { passive: true }
);
pvb.addEventListener('dblclick', e => zoomPdf(pz > 1.2 ? 1 : 2.5, e.clientX, e.clientY));
$('pvi').onclick = () => zoomPdf(pz * 1.4);
$('pvo').onclick = () => zoomPdf(pz / 1.4);
$('pvf').onclick = () => zoomPdf(1);
$('pvx').onclick = () => pv.close();
$('pvs').onclick = async () => {
  if (!pdoc) return;
  await give(pdoc.name, pdoc.b);
  if (pv.open) {
    $('pvm').textContent = note;
    clearTimeout(mtm);
    mtm = setTimeout(() => {
      $('pvm').textContent = '';
    }, 3500);
  }
};
pv.addEventListener('close', () => {
  pio?.disconnect();
  pdoc = null;
  plive.clear();
  clearTimeout(ptm);
  pvb.replaceChildren();
  note = '';
  if (!isSet()) panel();
});
addEventListener('resize', headY);
addEventListener('resize', () => {
  if (!pdoc || !pv.open) return;
  const b = Math.min(pvb.clientWidth - 24, pdoc.d.w * 4.6);
  if (Math.abs(b - pbase) < 1) return;
  const f = pvb.scrollTop / Math.max(1, pvb.scrollHeight);
  pbase = b;
  sizePdf();
  pvb.scrollTop = f * pvb.scrollHeight;
  for (const p of plive) inkPdf(p);
});
