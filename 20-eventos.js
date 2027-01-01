// Conecta la pantalla con el código: toques, campos, botones de la barra y archivos que se abren.

$('panel').addEventListener('input', e => {
  if (e.target.id === 'fq') {
    fq = e.target.value;
    $('flist').innerHTML = findL();
  }
});
$('panel').addEventListener('change', e => {
  if (e.target.id === 'rty') {
    rty[rrow] = e.target.value;
    $('rfree').innerHTML = freeH();
  }
});
$('panel').addEventListener('change', e => {
  if (e.target.id !== 'sqF' || !e.target.value) return;
  S.seq.o = orderOf(S, R, e.target.value);
  pk = null;
  act(true);
});
$('seqb').onclick = () => B.goSeq();
$('home').addEventListener('click', e => {
  const b = e.target.closest('[data-h]');
  if (b) H[b.dataset.h](b.dataset.v);
});
$('home').addEventListener('input', e => {
  if (e.target.dataset.wzo && wz) {
    const [i, k] = e.target.dataset.wzo.split('|');
    wz.o[i][k] = Math.max(0, Math.round(parseFloat(e.target.value.replace(',', '.'))) || 0);
    $('wzp').innerHTML = withJ(() => planSVG(false));
    return;
  }
  const z = e.target.dataset.wz;
  if (z !== undefined && wz) {
    const v = Math.round(parseFloat(e.target.value.replace(',', '.'))) || 0;
    wz.ed = true;
    if (z === 'h' || z === 'fr') wz[z] = v;
    else wz.w[z] = v;
    $('wzp').innerHTML = withJ(() => planSVG(false));
    $('wzm').textContent = wzT();
    $('wzm').className = wzOk() ? 'mut' : 'e2';
    return;
  }
  if (e.target.id === 'hq') {
    hq = e.target.value;
    reList();
  }
});
$('homeb').onclick = () => {
  location.hash = 'inicio';
  showHome(true);
};
addEventListener('hashchange', () => {
  if (/^#[ta]=/.test(location.hash)) {
    location.reload();
    return;
  }
  if (wk) return;
  if ($('home').hidden !== (location.hash === HASH)) route();
});
$('panel').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a,
    v = b.dataset.v;
  if (B[a]) return B[a](v);
  const [c, q] = cur();
  if (isSet() && !/^(bring|addW|addU|en[A-Z])$/.test(a)) J.mon.fix = true;
  SC = null;
  note = '';
  A[a](c, q, v);
  act(true);
});
function setP(el, final) {
  const p = el.dataset.p,
    [o, k] = ref(p);
  if (/^U\./.test(p)) J.mon.fix = true;
  if (el.type === 'checkbox') {
    o[k] = el.checked;
    if (k === 'kg' && !el.checked) delete o.kg;
    return;
  }
  if (k === 'size') {
    [o.SL, o.SA] = el.value.split('x').map(Number);
    const b = p.slice(0, -5);
    for (const x of ['SL', 'SA']) $(id(b + '.' + x)).value = o[x];
    return;
  }
  if (k === 'canto' || k === 'cup') {
    o[k] = +el.value;
    return;
  }
  if (el.tagName === 'SELECT') {
    o[k] = el.value;
    return;
  }
  if ('t' in el.dataset) {
    o[k] = el.value.slice(0, el.tagName === 'TEXTAREA' ? 800 : 120);
    if (final && k === 'name' && !o[k].trim())
      el.value = o[k] =
        p[0] === 'J'
          ? 'Proyecto'
          : p[0] === 'H'
            ? 'Bisagra'
            : p[0] === 'E'
              ? 'Empleado'
              : p[0] === 'W'
                ? `Pared ${mw + 1}`
                : 'Melamina';
    if (final && k === 'lens' && !lensOf(G.hw).length) el.value = o[k] = newG().hw.lens;
    return;
  }
  if (p === 'D.z' && !el.value.trim()) {
    o.z = null;
    return;
  }
  const v = parseFloat(String(el.value).replace(',', '.'));
  if (k === 'rt' || k === 'mg') {
    const L = lim(p);
    if (!el.value.trim()) o[k] = null;
    else if (v >= L[0] && v <= L[1]) o[k] = r2(v);
    if (final) el.value = o[k] ?? '';
    return;
  }
  if (p.startsWith('q.sp.')) {
    const q = cur()[1],
      i = +k;
    if (v >= 0) {
      const g = own(q);
      q.sp[i] = Math.round(v);
      if (final) {
        q.sp[i] = clamp(q.sp[i], [0, Math.floor(g.h1 - S.t)]);
        q.sp.sort((a, b) => a - b);
      }
    }
    if (final) el.value = Math.round((q.sp.length === q.s ? q.sp : zone().pos)[i]);
    return;
  }
  if (k === 'rw') {
    o[k] = v > 0 ? r2(Math.min(40, v)) : 0;
    if (final && v > 0) el.value = o[k];
    return;
  }
  if (k === 'kb') {
    if (v > 0) {
      o.kb = Math.round(v);
      if (final) el.value = o.kb = clamp(o.kb, LIM['S.kb']);
    } else delete o.kb;
    return;
  }
  if (k === 'oh') {
    if (v > 0) {
      o.oh = Math.round(v);
      if (final) el.value = o.oh = clamp(o.oh, LIM['S.hg']);
    } else delete o.oh;
    return;
  }
  if (/^(q\.|c\.)/.test(p)) {
    o[k] = v > 0 ? Math.min(k === 'hn' ? 8 : 4000, Math.round(v)) : 0;
    return;
  }
  const L = lim(p),
    n = INT.test(p) && !/price/.test(p) ? Math.round(v) : r2(v);
  const was = o[k];
  if (n >= L[0] && n <= L[1]) o[k] = n;
  else if (final && isFinite(n)) o[k] = clamp(n, L);
  else if (!isFinite(n) && L[0] === 0) o[k] = 0;
  if (k === 'tot' || k === 'ph') {
    fixH(o);
    if (final && o.tot) o.tot = o.H + o.ph;
  }
  if (k === 'tw' && was) o.th = (o.th * o[k]) / was;
  if (final && el.value !== '') el.value = o[k];
  if (final && el.value === '' && L[0] > 0) el.value = o[k];
}
// Al entrar en un campo, el cursor va al final. Un segundo toque lo deja donde se toque.
let fresh = null;
const toEnd = e => {
  if (document.activeElement === e && e.selectionStart === e.selectionEnd) e.setSelectionRange(e.value.length, e.value.length);
};
const isTxt = e => e.matches?.('input[type=text],input:not([type]),textarea');
document.addEventListener('focusin', e => {
  const t = e.target;
  if (!isTxt(t)) return;
  fresh = t;
  setTimeout(() => toEnd(t));
  setTimeout(() => {
    if (fresh === t) fresh = null;
  }, 700);
});
document.addEventListener('click', e => {
  const t = e.target;
  if (t !== fresh) return;
  fresh = null;
  toEnd(t);
  setTimeout(() => toEnd(t));
});
// Al escribir una medida, lo demás de la fila se acomoda
function setPR(t, final) {
  if (!ref(t.dataset.p)[0]) return;
  const p = t.dataset.p,
    W = p === 'S.W',
    V = /^V\./.test(p),
    o = W && room() ? R.ext.x1 - R.ext.x0 : 0,
    w0 = V && room() ? J.mon.walls.map((_, i) => wid(i)) : null;
  setP(t, final);
  refresh();
  if (o && R.ext.x1 - R.ext.x0 !== o) {
    shiftW(S.id, o);
    refresh();
  }
  if (w0) {
    J.mon.walls.forEach((_, i) => {
      const d = wid(i) - w0[i];
      if (!d) return;
      for (const u of onWall(i)) if (u.s.bs === 'r') u.p.x = Math.max(0, u.p.x + d);
      for (const o of feats(i)) if (o.r) o.x = Math.max(0, o.x + d);
    });
    refresh();
  }
}
$('panel').addEventListener('input', e => {
  const t = e.target;
  if (!t.dataset.p) return;
  setPR(t);
  if ($('swbig') && t.type === 'color') $('swbig').style.backgroundColor = t.value;
});
$('panel').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.nj) {
    const k = t.dataset.nj;
    J.mon.nj = (J.mon.nj || []).filter(x => x !== k);
    if (!t.checked) J.mon.nj.push(k);
    SC = null;
    panel();
    commit();
    return;
  }
  if (t.dataset.ok) {
    markP(t.dataset.ok, 'ok', t.checked);
    return;
  }
  if (t.dataset.arm) {
    markP(t.dataset.arm, 'arm', t.checked);
    return;
  }
  if (t.dataset.ag) {
    const [k, e, f] = t.dataset.ag.split('|');
    modP(k, j => {
      const a = j.asg.find(a => a.e === e);
      a[f] = isDay(t.value);
      if (a.d && a.f && a.f < a.d) a[f === 'd' ? 'f' : 'd'] = a[f];
    });
    panel();
    return;
  }
  if ('agn' in t.dataset || 'agp' in t.dataset) {
    if (!t.value) return;
    const k = t.dataset.agn || t.value,
      e = t.dataset.agn ? t.value : t.dataset.agp;
    modP(k, j => {
      (j.asg ??= []).push({ e, r: EM(e).r, d: '', f: '', s: 0, h: '', t: 0 });
    });
    panel();
    return;
  }
  if (t.dataset.aj) {
    const n = +t.dataset.aj;
    t.checked ? aj.no.delete(n) : aj.no.add(n);
    panel();
    return;
  }
  if (t.dataset.mn) {
    const k = t.dataset.mn,
      no = (o, p) => {
        o[p] = o[p].filter(x => x !== k);
      };
    no(J.mn, 'off');
    no(J.mn, 'on');
    if (mnS === 'G') {
      no(G.man, 'off');
      if (!t.checked) G.man.off.push(k);
    } else if (t.checked !== mnOn(k)) J.mn[t.checked ? 'on' : 'off'].push(k);
    mnSave();
    return;
  }
  if (t.dataset.me) {
    const [k, q] = t.dataset.me.split('|');
    if (mnPut(k, q, t.value))
      setTimeout(() => {
        if (t.isConnected) panel();
      }, 250);
    else if (q === 't') {
      const v = mnT(k)?.t || '',
        e = $('panel').querySelector(`[data-mt="${k}"]`);
      t.value = v;
      if (e) e.textContent = v;
    }
    return;
  }
  if ('ajau' in t.dataset) {
    aj.au = t.checked;
    panel();
    return;
  }
  if (!t.dataset.p) return;
  setPR(t, true);
  const au = /^(V\.\d+\.w|W\.w|Q\.(fr|hg))$/.test(t.dataset.p) && ajAuto();
  commit();
  if (au) panel();
  else if (/^[SD]\.(bg|kg)$/.test(t.dataset.p)) {
    const i = t.id;
    panel();
    $(i)?.focus({ preventScroll: true });
  }
  if (/^S\.(l[lrtb]|c[lf])$/.test(t.dataset.p)) panel();
});
document.querySelector('nav').addEventListener('click', e => {
  const t = e.target.closest('[data-tab]')?.dataset.tab;
  if (t) setTab(t);
  if (t === 'h' && matchMedia('(pointer:fine)').matches) $('fq').focus();
});
$('name').maxLength = 50;
let wasName = '';
$('name').addEventListener('focus', () => {
  wasName = S.name;
});
$('name').addEventListener('input', e => {
  (nameJ() ? J : S).name = e.target.value;
});
$('name').addEventListener('change', () => {
  if (nameJ()) {
    J.name = J.name.trim() || 'Proyecto';
    $('name').value = J.name;
    commit();
    return;
  }
  S.name = S.name.trim() || 'Mueble';
  if (J.items.length === 1 && J.name.replace(/ \d+$/, '') === wasName) J.name = S.name;
  $('name').value = S.name;
  commit();
  for (const b of document.querySelectorAll(`.chips [data-a=item][data-v="${J.cur}"]`))
    b.textContent = S.name + (b.dataset.n > 1 ? ` × ${b.dataset.n}` : '');
});
const jump = d => {
  if (!hist[hi + d]) return;
  hi += d;
  J = JSON.parse(hist[hi]);
  refresh();
  panel();
  store();
};
$('undo').onclick = () => jump(-1);
$('redo').onclick = () => jump(1);
$('open').onclick = () => {
  if (isSet()) {
    openR();
    return;
  }
  opened = !opened;
  $('open').setAttribute('aria-pressed', opened);
  draw();
  if (tab === 'd') panel();
  openAll();
};
$('v3').onclick = () => {
  go3();
  if (inR) panel();
};
$('cli').onclick = () => setVm('c');
$('ins').onclick = () => setVm('i');
$('dis').onclick = () => setVm('d');
$('numb').onclick = () => setDz('num');
$('ghb').onclick = () => setDz('gh');
$('perb').onclick = setPer;
$('mvb').onclick = () => setMv(!mvOn);
$('full').onclick = () => present(!document.body.classList.contains('show'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('show')) present(false);
});
$('center').onclick = center3;
$('move').onclick = () => {
  moving = !moving;
  if (moving && mvOn) setMv(false);
  $('move').setAttribute('aria-pressed', moving);
};
$('file').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let o = null;
  try {
    o = JSON.parse(await f.text());
  } catch {}
  if (o?.v > 2) {
    note = `Ese archivo se hizo con una versión más nueva de la app${typeof o.app === 'string' ? ` (${o.app.slice(0, 12)})` : ''}. Actualízala para abrirlo.`;
    panel();
    hnote();
    return;
  }
  if (o?.cols) {
    const m = migrate({ cur: o });
    o = { J: m.J };
  } // archivo de la primera versión
  const j = cleanJ(o?.J, !!o?.G);
  if (!j) {
    note = 'Ese archivo no es un proyecto de esta app.';
    panel();
    hnote();
    return;
  }
  if (o.G) {
    G = cleanG(o.G);
    for (const n in o.saved || {}) {
      const x = cleanJ(o.saved[n], true);
      if (x) put(x);
    }
  } else
    for (const m of (Array.isArray(o.mats) ? o.mats : []).map(cleanM).filter(Boolean))
      if (!G.mats.some(x => x.id === m.id)) G.mats.push(m);
  if (!o.G)
    for (const h of (Array.isArray(o.hinges) ? o.hinges : []).map(cleanH).filter(Boolean))
      if (!G.hinges.some(x => x.id === h.id)) G.hinges.push(h);
  if (!o.G) {
    j.key = uid();
    j.upd = Date.now();
  }
  keep();
  for (const n in saved) if (saved[n].key === j.key) delete saved[n];
  J = j;
  put(J);
  sel = { c: 0, z: 0 };
  mw = 0;
  mk = '';
  stp = -1;
  wipe();
  act();
  setTab('d');
  edit();
};
$('img').onchange = async e => {
  const f = e.target.files[0],
    to = imgFor;
  e.target.value = '';
  if (!f || !to) return;
  let nt = '';
  try {
    const i = await loadImg(f),
      w = i.naturalWidth,
      h = i.naturalHeight;
    if (to === 'logo') {
      const k = Math.min(1, 600 / Math.max(w, h)),
        a = Math.max(1, Math.round(w * k)),
        b = Math.max(1, Math.round(h * k));
      G.biz.logo = { d: logoJpeg(i, a, b), w: a, h: b };
    } else {
      const m = M(to),
        nu = !m.tex && !m.veta;
      m.tex = toJpeg(i, 512, 512);
      m.th = (m.tw * h) / w;
      m.color = average(i);
      if (nu) {
        m.veta = true;
        nt = 'La marqué con veta, para que sus piezas no se giren al cortar. Si es un color liso, quita esa casilla.';
      }
    }
    note = nt;
  } catch {
    note = 'No se pudo leer esa imagen. Prueba con una foto JPG o PNG.';
  }
  refresh();
  store();
  panel();
};
