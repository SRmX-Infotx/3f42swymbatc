// Lo que hace cada botón del panel. A = acciones que cambian el diseño y se pueden deshacer. B = las demás (abrir, ver, descargar).
// Un botón con data-a="nombre" ejecuta la función del mismo nombre de una de estas dos listas.

// ---------- Acciones ----------
function addShelf(q) {
  if (q.s >= 12) return;
  if (!q.s || q.sp.length !== q.s) {
    q.s++;
    q.sp = [];
    return;
  }
  const h = zone().h1,
    ed = [-S.t, ...q.sp, h];
  let b = 0;
  for (let i = 1; i <= q.s; i++) if (ed[i + 1] - ed[i] > ed[b + 1] - ed[b]) b = i;
  q.sp.splice(b, 0, Math.round((ed[b] + ed[b + 1]) / 2));
  q.s++;
}
const goto = i => {
  sel = { c: 0, z: 0 };
  J.cur = i;
};
const A = {
  // cambian el diseño: se pueden deshacer
  feA(c, q, v) {
    const W = wall();
    (W.o ??= []).push(newO(v, mw));
    os = W.o.length - 1;
  },
  feD() {
    wall().o.splice(os, 1);
    os = -1;
  },
  feC() {
    const L = wall().o,
      o = structuredClone(L[os]),
      W = wid();
    o.x = o.x + 2 * o.w + 30 <= W ? o.x + o.w + 30 : Math.max(0, o.x - o.w - 30);
    L.push(o);
    os = L.length - 1;
  },
  feR(c, q, v) {
    const o = feats()[os];
    if (+v) o.r = 1;
    else delete o.r;
  },
  feK(c, q, v) {
    const o = feats()[os];
    if (v === 'rec') o.k = v;
    else delete o.k;
  },
  refit() {
    const n = refit();
    note = n ? 'Listo: los muebles se repartieron en los espacios libres. Si no te gusta, usa deshacer.' : '';
  },
  xpA(c, q, v) {
    const L = (S.xp ??= []),
      n = L.map(p => p.n),
      p = {
        n: n.includes(XPN[v]) ? numNm(XPN[v], n, 40) : XPN[v],
        o: v,
        x: 0,
        y: 0,
        z: 0,
        w: 300,
        h: 300,
        d: 300,
        m: '',
        c: v === 'f' ? '4' : '1',
        gr: false,
        nt: ''
      };
    xpPut(p, q.k === 'drawer' && !q.ff ? 'r' : 'e');
    L.push(p);
    xi = L.length - 1;
    OPEN.lib = true;
    note = q.k === 'drawer' && !q.ff ? 'El espacio marcado tiene cajones, así que la pieza quedó por fuera, a la derecha.' : '';
  },
  xpP(c, q, v) {
    xpPut(cxp(), v);
  },
  xpC(c, q, v) {
    cxp().c = v;
  },
  xpG(c, q, v) {
    cxp().gr = v === '1';
  },
  xpX() {
    S.xp.splice(xi, 1);
    xi = -1;
  },
  xpD() {
    const p = structuredClone(cxp());
    p.n = numNm(
      p.n,
      S.xp.map(x => x.n),
      40
    );
    p.o === 'h' ? (p.y += 100) : (p.x += 100);
    delete p.rf;
    S.xp.push(p);
    xi = S.xp.length - 1;
  },
  ctO(c, q, v) {
    J.mon.ct = v === '1' ? newCt() : undefined;
    OPEN.cub = true;
  },
  ctM(c, q, v) {
    [J.mon.ct.n, J.mon.ct.c] = CTM[+v];
  },
  ctE() {
    const U = J.mon.walls.flatMap((_, w) => onWall(w)).filter(isTop),
      n = {};
    for (const u of U) n[u.h] = (n[u.h] || 0) + 1;
    const h = +Object.keys(n).sort((a, b) => n[b] - n[a] || a - b)[0],
      ch = [];
    J.items.forEach((s, i) => {
      const u = U.find(u => u.i === i);
      if (!u || Math.abs(u.h - h) < 0.5) return;
      s.H = Math.round(clamp(s.H + h - u.h, LIM['S.H']));
      ch.push(s.name);
    });
    note = ch.length ? `${joinY(ch)} ahora ${ch.length > 1 ? 'miden' : 'mide'} ${h} mm de alto, como los demás.` : '';
  },
  rf(c, q, v) {
    os = -1;
    setForm(v);
    if (isLU()) aimC();
  },
  rs(c, q, v) {
    if ((room().s || 'r') === v) return;
    flipL();
    aimC();
    setV = null;
    note = 'La esquina cambió de lado. Los muebles y lo que hay en la pared quedaron a la misma distancia de ella.';
  },
  delR() {
    J.mon.room = undefined;
  },
  ct(c, q, v) {
    const [i, t] = v.split('|');
    room().c[i].t = t;
  },
  co(c, q, v) {
    const [i, o] = v.split('|');
    room().c[i].o = o;
  },
  bs(c, q, v) {
    S.bs = v;
    if (v) {
      if (!S.bw) S.bw = Math.min(room() ? room().dl + 50 : 650, Math.max(60, S.W - 300));
      for (const z of S.cols[v === 'l' ? 0 : S.cols.length - 1].zones) {
        z.i = 0;
        if (z.k === 'drawer') Object.assign(z, { k: 'door', dir: 'side', s: 0, sp: [] });
      }
    }
  },
  ajA() {
    const o = { ...aj, w: mw },
      e = ajDo(o);
    if (e) {
      note = e;
      return;
    }
    J.mon.aj = (J.mon.aj || []).filter(a => a.w !== mw || a.row !== aj.row);
    if (aj.au) J.mon.aj.push({ w: mw, row: aj.row, m: aj.m, no: [...aj.no] });
    note = `Listo: los muebles de ${wall().name} llenan el ancho. Si no te gusta, usa deshacer.`;
    aj = null;
    $('panel').scrollTop = 0;
  },
  fitW() {
    const f = fitOf();
    if (!f) return;
    S.W = f.W;
    refresh();
    const D = new Set(J.mon.pl.filter(p => p.id === S.id).map(p => p.w + rowOf(unit(p))));
    for (const k of D) packRow(+k.slice(0, -1), k.slice(-1));
  },
  addF(c, q, v) {
    const [t, n, w] = v.split('|');
    if (J.items.length >= 40) return;
    const s = looks(newS(t));
    s.t = S.t;
    s.b = S.b;
    s.bg = S.bg;
    copyKb(s, S);
    copySd(s, S);
    s.fo = S.fo;
    for (const k of ['dl', 'db', 'dr', 'bk', 'dpos', 'sc', 'hs', 'hg']) s[k] = S[k];
    s.W = +w;
    if (t !== 'Ropero' && +w < 500) for (const z of s.cols[0].zones) z.d = 1;
    if (t === 'Ropero') {
      if (+w < 1000) s.cols = s.cols.slice(0, 1);
      if (room().h) {
        s.H = clamp(room().h - 100, [1200, 2400]);
        setTot(s);
      }
    }
    s.q = +n;
    for (let i = 2; J.items.some(x => x.name === s.name); i++) s.name = `${t} ${i}`;
    J.items.push(s);
    J.cur = J.items.length - 1;
    refresh();
    const p = J.mon.pl[J.mon.pl.length - 1];
    if (p) mk = pkey(p);
  },
  addB(c, q, v) {
    const [i, row] = v.split('|'),
      k = room().c[i],
      w = k.o === 'a' ? +i : +i + 1,
      o = k.o === 'a' ? +i + 1 : +i,
      sd = k.o === 'a' ? 'r' : 'l',
      n = row === 'h' ? 'Alacena' : 'Bajo de cocina',
      P0 = newS(n),
      y = row === 'h' ? hangY(hTot(P0)) : 0,
      [a, b] = [y, y + hTot(P0)],
      L = gaps(w, a, b),
      e = sd === 'r' ? L[L.length - 1] : L[0],
      end = e && (sd === 'r' ? e[1] >= wid(w) - resv(w, 'r', a, b) - 1 : e[0] <= resv(w, 'l', a, b) + 1),
      d = cdep(o, sd === 'r' ? 'l' : 'r', a, b) + k.f,
      W = end ? Math.min(d + 450, Math.floor(e[1] - e[0])) : 0;
    if (J.items.length >= 40) return;
    if (W < d + 250) {
      note = `No hay sitio en esa esquina: hacen falta al menos ${Math.round(d + 250)} mm libres en ${J.mon.walls[w].name}. Mueve o quita el mueble que está ahí.`;
      return;
    }
    const s = blindOf(n, sd, d, W);
    s.t = S.t;
    s.b = S.b;
    s.bg = S.bg;
    copyKb(s, S);
    copySd(s, S);
    s.fo = S.fo;
    pushI(s, [[w, sd === 'r' ? e[1] - W : e[0], y]]);
    J.cur = J.items.length - 1;
    mw = w;
    const p = J.mon.pl[J.mon.pl.length - 1];
    mk = pkey(p);
  },
  delS(c, q, v) {
    sel.g = -1;
    if (q.sp.length === q.s) q.sp.splice(v, 1);
    q.s--;
  },
  even(c, q) {
    q.sp = [];
  },
  zu(c, q, v) {
    zMove(+v, -1);
  },
  zd(c, q, v) {
    zMove(+v, 1);
  },
  zx(c, q, v) {
    zDel(+v);
  },
  za(c, q, v) {
    zAdd(v);
  },
  addS(c, q) {
    if (q.k === 'drawer') c.zones.splice(sel.z, 0, Z('open', { s: 1 }));
    else if (gapN() >= 0) {
      if (q.s >= 12) return;
      const j = gapN(),
        e = gapsQ(q, zone())[j];
      q.sp = zone()
        .pos.map(Math.round)
        .sort((a, b) => a - b);
      q.sp.splice(j, 0, Math.round((e.lo + e.hi - S.t) / 2));
      q.s++;
      sel.g = -1;
    } else addShelf(q);
  },
  addP(c, q) {
    if (q.k === 'drawer') c.zones.splice(sel.z, 0, Z('door'));
    else if (gapN() >= 0 && q.k !== 'door') carve(c, q, gapN(), 'door');
    else {
      q.k = 'door';
      if (q.dir === 'side') q.d = R.cols[sel.c].w > 600 ? 2 : 1;
    }
  },
  addC(c, q) {
    if (gapN() >= 0) carve(c, q, gapN(), 'drawer', { n: 1 });
    else if (q.k === 'drawer') {
      q.n = Math.min(10, q.n + 1);
      if (q.h) q.h += 160;
    } else {
      const h = zone().h,
        nh = Math.min(200, Math.max(100, Math.round((h - S.t) / 2)));
      c.zones.splice(sel.z + 1, 0, Z('drawer', { h: nh, n: 1 }));
      if (q.h) q.h = Math.max(60, h - nh - S.t);
      sel.z++;
    }
  },
  addD() {
    if (S.cols.length < 8) {
      S.cols.splice(sel.c + 1, 0, { w: 0, zones: [Z('open')] });
      sel = { c: sel.c + 1, z: 0 };
    }
  },
  split(c, q) {
    if (c.zones.length < 10) {
      const f = zone().h - S.t,
        h = Math.floor(f / 2);
      c.zones.splice(sel.z + 1, 0, Z('open', { h }));
      if (q.h) q.h = f - h;
    }
  },
  up(c) {
    c.zones.splice(sel.z - 1, 0, c.zones.splice(sel.z, 1)[0]);
    sel.z--;
  },
  down(c) {
    c.zones.splice(sel.z + 1, 0, c.zones.splice(sel.z, 1)[0]);
    sel.z++;
  },
  delZ(c) {
    c.zones.splice(sel.z, 1);
  },
  delC() {
    S.cols.splice(sel.c, 1);
  },
  dupC(c) {
    if (S.cols.length < 8) S.cols.splice(sel.c + 1, 0, structuredClone(c));
  },
  dir(c, q, v) {
    if (v !== q.dir) noTr(q);
    q.dir = v;
    q.i = 0;
    q.ih = 0;
    q.d = v === 'side' && R.cols[sel.c].w > 600 ? 2 : 1;
  },
  ff(c, q, v) {
    if (v === '1') {
      q.ff = true;
      q.n = 1;
    } else delete q.ff;
  },
  skn(c, q, v) {
    S.skn = +v;
    const a = v === '2' ? 800 : 550;
    S.skw = Math.max(250, Math.min(a, Math.floor(Math.max(...R.cols.map(c => c.w)) - (S.skm === 'e' ? 30 : 20))));
  },
  skm(c, q, v) {
    S.skm = v;
  },
  skt(c, q, v) {
    S.skt = v;
  },
  skO(c, q, v) {
    if (v !== '1') {
      S.sk = false;
      for (const c of S.cols) for (const z of c.zones) delete z.ff;
      note = 'Sin tarja: el techo vuelve a ser completo. Revisa los espacios de arriba, porque pudieron cambiar al ponerla.';
      return;
    }
    S.sk = true;
    OPEN.tar = true;
    const i = R.cols.reduce((a, c, j, L) => (c.w > L[a].w + 0.5 ? j : a), 0),
      rc = R.cols[i],
      cz = S.cols[i].zones,
      done = [];
    S.skx = 0;
    S.skw = Math.max(250, Math.min(S.skw, Math.floor(rc.w - (S.skm === 'e' ? 30 : 20))));
    S.skd = Math.max(200, Math.min(S.skd, Math.floor(S.D - (isIn() ? S.t : 0) - 2 * S.t - (S.fo ? bfOf(S) : 0) + 25)));
    const lim = S.H - S.skh - 20; // lo que queda por encima tiene que ir libre
    cz.forEach((z, j) => {
      const g = rc.zones[j];
      if (g.y + g.h <= lim) return;
      if (z.k === 'drawer') {
        if (g.h <= 260 && j < cz.length - 1) {
          z.ff = true;
          z.n = 1;
          done.push('el cajón de arriba es ahora un frente falso');
        } else {
          Object.assign(z, Z('door', { h: z.h, d: rc.w > 600 ? 2 : 1 }));
          noTr(z);
          done.push('los cajones de arriba pasaron a ser puerta');
        }
        return;
      }
      if (z.k === 'door' && z.i) {
        z.i = 0;
        z.ih = 0;
        done.push('se quitaron los cajones de detrás de la puerta');
      }
      if (z.s) {
        const ok = (g.pos || []).filter(p => g.y1 + p + S.t <= S.H - S.skh - 150).map(Math.round);
        if (ok.length < z.s) {
          done.push('se quitaron las repisas que chocaban');
          z.s = ok.length;
          z.sp = ok;
        }
      }
    });
    note = `Tarja puesta.${done.length ? ` Para hacerle sitio, ${joinY([...new Set(done)])}.` : ''} Escribe abajo las medidas de la tuya.`;
  },
  k(c, q, v) {
    if (gapN() >= 0) {
      if (v !== q.k) carve(c, q, gapN(), v);
      return;
    }
    if (v !== q.k) noTr(q);
    q.k = v;
    if (v === 'door' && q.dir === 'side') q.d = R.cols[sel.c].w > 600 ? 2 : 1;
  },
  d(c, q, v) {
    q.d = +v;
  },
  side(c, q, v) {
    q.side = v;
  },
  's+'(c, q) {
    sel.g = -1;
    addShelf(q);
  },
  's-'(c, q) {
    sel.g = -1;
    if (q.s) {
      if (q.sp.length === q.s) q.sp.pop();
      q.s--;
    }
  },
  'i+'(c, q) {
    q.i = Math.min(8, q.i + 1);
  },
  'i-'(c, q) {
    q.i = Math.max(0, q.i - 1);
    if (!q.i) q.ih = 0;
  },
  'n+'(c, q) {
    q.n = Math.min(10, q.n + 1);
  },
  'n-'(c, q) {
    q.n = Math.max(1, q.n - 1);
  },
  cm(c, q, v) {
    J.cm = v;
    cq = null;
  },
  vg(c, q, v) {
    S.vg = v;
  },
  vgAll() {
    for (const s of J.items) s.vg = S.vg;
    note = 'Veta cambiada en todos los muebles.';
  },
  top(c, q, v) {
    S.top = v;
  },
  lto(c, q, v) {
    if (v === '1') S.lto = true;
    else delete S.lto;
  },
  cst(c, q, v) {
    const [d, x] = v.split('|'),
      l = d === 'l' ? +x : +topOn(S, 'l'),
      r = d === 'r' ? +x : +topOn(S, 'r');
    S.top = l && r ? 'over' : l ? 'l' : r ? 'r' : 'in';
  },
  bot(c, q, v) {
    S.bot = v;
  },
  fo(c, q, v) {
    S.fo = v === '1';
  },
  dpos(c, q, v) {
    S.dpos = v;
  },
  dpAll() {
    const v = isIn() ? 'inset' : 'over';
    for (const s of J.items) s.dpos = v;
    note = 'Posición cambiada en todos los muebles.';
  },
  bk(c, q, v) {
    S.bk = v;
  },
  dl(c, q, v) {
    S.dl = v;
  },
  db(c, q, v) {
    S.db = v;
  },
  sc(c, q, v) {
    S.sc = v;
  },
  sd(c, q, v) {
    if (v) S.sd = v;
    else delete S.sd;
    for (const z of zsOf(S)) if (z.k === 'door') z.hg = '';
  },
  zsd(c, q, v) {
    const n = HG('');
    q.hg = '';
    if (!!doorH(S, q).soft !== (v === 'y')) q.hg = softH(S, G.hinges, G.hw.hinge, v === 'y') || n.id;
  },
  sdAll() {
    const o = { sd: S.sd };
    for (const s of J.items) {
      copySd(s, o);
      if (s !== S) for (const z of zsOf(s)) if (z.k === 'door') z.hg = '';
    }
    note = 'Cierre cambiado en todos los muebles.';
  },
  hs(c, q, v) {
    S.hs = v;
    zsOf(S).forEach(clrO);
  },
  hb(c, q, v) {
    S.hb = v;
    for (const z of zsOf(S)) delete z.ob;
  },
  zhs(c, q, v) {
    if (v === S.hs) delete q.os;
    else q.os = v || 'a';
  },
  zhb(c, q, v) {
    if ((v === 'b' ? 'b' : '') === (S.hb || '')) delete q.ob;
    else q.ob = v;
  },
  zAll(c, q) {
    const m = opOf(S, q),
      h = ghOf(S, q),
      b = hbOf(S, q);
    S.hs = m;
    if (m === 'g') {
      S.hg = h;
      if (q.k === 'door' && q.dir === 'side' && !q.i) S.hb = b;
    }
    zsOf(S).forEach(clrO);
    note = 'Todo el mueble se abre igual.';
  },
  tv(c, q, v) {
    S.tv = v === '1';
    if (S.tv) S.top = 'over';
  },
  hsAll() {
    for (const s of J.items) {
      for (const k of ['hs', 'hg', 'hb']) s[k] = S[k];
      if (s !== S) zsOf(s).forEach(clrO);
    }
    note = 'Todos los muebles se abren igual.';
  },
  clAll() {
    for (const s of J.items) if (hasF(s)) s.cl = S.cl;
    note = 'Color cambiado en todos los muebles con forro.';
  },
  djAll() {
    const o = { ...S };
    for (const s of J.items) {
      for (const k of ['dl', 'db', 'dr', 'sc']) s[k] = S[k];
      copyKb(s, o);
    }
    note = 'Cajones cambiados en todos los muebles.';
  },
  sup(c, q, v) {
    // entre zócalo y patas se conserva el alto total: el cuerpo gana o pierde lo que medía el apoyo
    const was = S.pat ? 'p' : S.z ? 'z' : 'n';
    if (v === was) return;
    if (was === 'z') S.zp = S.z;
    if (v === 'p') {
      if (was === 'z') {
        S.ph = clamp(S.z, LIM['S.ph']);
        S.H = clamp(S.H - S.ph, LIM['S.H']);
      }
      S.z = 0;
      S.pat = true;
    } else {
      if (was === 'p' && v === 'z') {
        S.z = clamp(S.ph, LIM['S.z']);
        S.H = clamp(S.H + S.z, LIM['S.H']);
      } else S.z = v === 'z' ? S.zp || 70 : 0;
      S.pat = false;
      S.tot = 0;
    }
  },
  hm(c, q, v) {
    S.tot = v === 't' ? S.H + S.ph : 0;
  },
  tp(c, q, v) {
    q.tp = v;
    q.ty = 0;
  },
  tq(c, q, v) {
    q.tq = v;
    q.tx = 0;
  },
  to(c, q, v) {
    q.to = v;
  },
  trNo(c, q) {
    noTr(q);
  },
  trAll(c, q) {
    for (const z of likeTr(q)) for (const k of TR) z[k] = q[k];
    note = 'Agarraderas cambiadas en todo el mueble.';
  },
  item(c, q, v) {
    if (ds === 'l') {
      if (des() && is3 && room()) inR = true;
      ds = 'm';
    }
    goto(+v);
  },
  sepU() {
    const p = curU(),
      o = S,
      s = structuredClone(S);
    if (!p || o.q < 2) return;
    s.id = uid();
    s.q = 1;
    const n = s.name.replace(/ \d+$/, '');
    for (let i = 2; J.items.some(x => x.name === s.name); i++) s.name = `${n} ${i}`;
    o.q--;
    for (const v of J.mon.pl) if (v.id === o.id && v.n > p.n) v.n--;
    p.id = s.id;
    p.n = 1;
    mk = pkey(p);
    J.items.push(s);
    J.cur = J.items.length - 1;
    note = 'Ahora es independiente: lo que cambies aquí no toca a los demás.';
  },
  addW() {
    J.mon.walls.push({ name: `Pared ${J.mon.walls.length + 1}`, w: 0 });
    mw = J.mon.walls.length - 1;
    OPEN.org = true;
  },
  delW() {
    J.mon.walls.splice(mw, 1);
    let x = Math.max(0, ...onWall(0).map(u => u.p.x + u.w));
    for (const p of J.mon.pl)
      if (p.w === mw) {
        const u = unit(p);
        p.w = 0;
        if (mw) {
          p.x = x;
          x += u.w;
        }
      } else if (p.w > mw) p.w--;
    mw = 0;
  },
  mto(c, q, v) {
    const u = unit(curU());
    if (room()) {
      u.p.w = mw = +v;
      place(u.p, [+v]);
      if (isLU()) aimC();
      return;
    }
    u.p.x = Math.max(
      0,
      ...onWall(+v)
        .filter(o => o.p.y < 1 === u.p.y < 1)
        .map(o => o.p.x + o.w)
    );
    u.p.w = mw = +v;
  },
  mh(c, q, v) {
    curU().y = v === 'h' ? 1400 : 0;
  },
  mL() {
    swapU(-1);
  },
  mR() {
    swapU(1);
  },
  enM(c, q, v) {
    J.mon.seq = { m: v, o: v === 'own' ? setOrder().map(e => pkey(e.u.p)) : J.mon.seq?.o || [] };
    SC = null;
  },
  enU(c, q, v) {
    const o = setOrder().map(e => pkey(e.u.p)),
      i = o.indexOf(v);
    if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]];
    J.mon.seq = { m: 'own', o };
    SC = null;
  },
  enD(c, q, v) {
    const o = setOrder().map(e => pkey(e.u.p)),
      i = o.indexOf(v);
    if (i >= 0 && i < o.length - 1) [o[i + 1], o[i]] = [o[i], o[i + 1]];
    J.mon.seq = { m: 'own', o };
    SC = null;
  },
  enJ(c, q, v) {
    (J.mon.nj ??= []).push(v);
    SC = null;
    note = 'Quedan sin unir. Puedes cambiarlo en “Unión entre muebles”.';
  },
  addU(c, q, v) {
    const n = J.items.length;
    A.addI(c, q, v);
    if (J.items.length > n) {
      refresh();
      const p = J.mon.pl.find(p => p.id === J.items[n].id);
      if (p) {
        mk = pkey(p);
        mw = p.w;
      }
      OPEN.traer = false;
    }
  },
  mtidy() {
    for (const row of [0, 1]) {
      const U = onWall()
        .filter(u => u.p.y >= 1 == row)
        .sort((a, b) => a.p.x - b.p.x);
      let last = [];
      for (const u of U) {
        const near = last.filter(o => o.p.y < u.p.y + u.h - 1 && u.p.y < o.p.y + o.h - 1);
        u.p.x = last.length ? Math.max(U[0].p.x, ...near.map(o => o.p.x + o.w)) : u.p.x;
        last.push(u);
      }
    }
  },
  mnum() {
    let c = 0;
    J.mon.walls.forEach((w, i) => {
      for (const u of byPlace(onWall(i))) u.p.c = ++c;
    });
  },
  bring(c, q, v) {
    const [a, b] = v.split('.'),
      L = saved[Object.keys(saved)[a]]?.items || [];
    for (const s of b === '*' ? L : [L[+b]])
      if (s && J.items.length < 40) {
        const n = cleanS(s),
          L = J.items.map(x => x.name);
        delete n.id;
        if (L.includes(n.name)) n.name = numNm(n.name, L);
        J.items.push(n);
      }
    note = 'Añadido al final de la primera pared. Arrástralo a su sitio.';
    mw = 0;
    OPEN.traer = false;
    refresh();
    const p = J.mon.pl[J.mon.pl.length - 1];
    if (p) mk = pkey(p);
  },
  addI(c, q, v) {
    adding = false;
    if (J.items.length < 40) {
      if (ds === 'l') ds = 'm';
      const s = newS(v);
      s.t = S.t;
      s.b = S.b;
      s.bg = S.bg;
      copyKb(s, S);
      copySd(s, S);
      s.fo = S.fo;
      for (const k of ['dl', 'db', 'dr', 'bk', 'dpos', 'sc', 'hs', 'hg']) s[k] = S[k];
      for (const k of ['cb', 'cf']) if (!G.mats.some(m => m.id === s[k])) s[k] = S[k];
      if (J.items.some(x => x.name === v))
        s.name = numNm(
          v,
          J.items.map(x => x.name)
        );
      if (room() && wid()) {
        const u = hangs(s),
          [y0, y1] = u ? [hangY(s.H), hangY(s.H) + s.H] : [0, s.H],
          g = big(gaps(mw, y0, y1)),
          f = Math.floor(g[1] - g[0]);
        if (f < s.W && !J.mon.walls.some((_, i) => gaps(i, y0, y1).some(x => x[1] - x[0] >= s.W - 1))) {
          if (f >= 300) {
            s.W = f;
            note = `Se ajustó a ${f} mm, lo que queda libre en ${wall().name}.`;
          } else note = `En ${wall().name} ya no queda sitio para otro mueble en esa fila.`;
        }
      }
      J.items.push(s);
      goto(J.items.length - 1);
    }
  },
  dupI() {
    if (J.items.length < 40) {
      const s = structuredClone(S);
      delete s.id;
      s.name = numNm(
        s.name,
        J.items.map(x => x.name)
      );
      J.items.splice(J.cur + 1, 0, s);
      J.cur++;
    }
  },
  delI() {
    J.items.splice(J.cur, 1);
    goto(Math.max(0, J.cur - 1));
  },
  seqM(c, q, v) {
    const was = seqOf(S);
    setSeq(v);
    noF = false;
    if (v === 'own' && (was !== 'own' || !S.seq.o.length)) sed = true;
  },
  seqAll() {
    for (const s of J.items) s.seq = { m: seqOf(S), o: s.seq?.o || [], ok: s.seq?.ok || [] };
    note = 'Secuencia aplicada a todos los muebles.';
  },
  sqA(c, q, v) {
    S.seq.o = S.seq.o.filter(k => k !== v);
    S.seq.o.push(v);
    pk = null;
  },
  sqX(c, q, v) {
    S.seq.o = S.seq.o.filter(k => k !== v);
  },
  sqV() {
    S.seq.o = [];
  },
  sqU(c, q, v) {
    const o = S.seq.o,
      i = o.indexOf(v);
    if (i > 0) [o[i - 1], o[i]] = [o[i], o[i - 1]];
  },
  sqD(c, q, v) {
    const o = S.seq.o,
      i = o.indexOf(v);
    if (i >= 0 && i < o.length - 1) [o[i + 1], o[i]] = [o[i], o[i + 1]];
  },
  okA(c, q, v) {
    S.seq.ok = [...new Set([...S.seq.ok, v])];
    pk = null;
  },
  okX(c, q, v) {
    S.seq.ok = S.seq.ok.filter(k => k !== v);
  },
  okV() {
    S.seq.ok = [];
  },
  thaw() {
    J.frozen = null;
  }
};
const expJ = J => {
  const ids = new Set(J.items.flatMap(s => [s.cb, s.cf, s.cl]));
  give(
    fname(J.name) + '.json',
    JSON.stringify({
      v: 2,
      app: APP,
      J: { ...J, frozen: null, asg: [] },
      mats: G.mats.filter(m => ids.has(m.id)),
      hinges: G.hinges.filter(h =>
        J.items.some(s =>
          s.cols.some(c => c.zones.some(q => q.hg === h.id || (q.k === 'door' && pushH(s, q, G.hinges, G.hw.hinge) === h.id)))
        )
      )
    })
  );
};
const bajarA = i => requestAnimationFrame(() => $(i)?.scrollIntoView());
let imgFor = null;
const wipe = () => {
  hist = [];
  hi = -1;
};
const B = {
  ajO() {
    inR = false;
    ds = 'l';
    if (tab !== 'd') setTab('d');
    ajNew();
    note = '';
    panel();
    $('panel').scrollTop = 0;
  },
  ajX() {
    aj = null;
    panel();
    $('panel').scrollTop = 0;
  },
  ajm(v) {
    aj.m = v;
    panel();
  },
  ajr(v) {
    ajNew(v);
    panel();
  },
  ajall(v) {
    aj.no = new Set(+v ? [] : rowU(mw, aj.row).map(u => u.p.c));
    panel();
  },
  goF() {
    ds = 'x';
    OPEN.for = true;
    note = '';
    panel();
    $('s-for')?.scrollIntoView({ block: 'start' });
  },
  mv3() {
    if (!is3) go3();
    if (!des()) setVm('d');
    setMv(true);
  },
  plv(v) {
    plv = v;
    panel();
  },
  gp(v) {
    cur();
    sel = { ...sel, g: +v };
    draw();
    panel();
    dims3();
  }, // no pasan por deshacer
  ds(v) {
    if (v === 'l' || ds === 'l') inR = false;
    ds = v;
    note = '';
    $('panel').scrollTop = 0;
    panel();
  },
  cs(v) {
    if (v !== 't') cs = v;
    setTab(v === 't' ? 't' : 'c');
  },
  tab(v) {
    if (v === 'm') ms = 'a';
    setTab(v);
  },
  jump(v) {
    jumpTo(FI[+v][3]);
  },
  adding() {
    adding = !adding;
    panel();
    if (adding) $('panel').scrollTop = 0;
  },
  rrow(v) {
    rrow = v;
    panel();
  },
  goL() {
    inR = false;
    ds = 'l';
    setTab('d');
  },
  solo() {
    inR = false;
    panel();
  },
  toR() {
    pickR(pkey(J.mon.pl.find(p => p.id === S.id)));
  },
  freeR() {
    freeR();
  },
  mpick2(v) {
    if (des() && is3) {
      pickR(v);
      return;
    }
    selU(v);
    draw();
    if (is3) build3();
    panel();
  },
  feS(v) {
    os = +v === os ? -1 : +v;
    draw();
    if (is3) build3();
    panel();
  },
  mwall(v) {
    mw = +v;
    os = -1;
    const u = onWall()[0];
    if (u) mk = pkey(u.p);
    if (isLU()) aimC();
    draw();
    if (is3) build3();
    panel();
  },
  mpick(v) {
    selU(v);
    draw();
    if (is3) build3();
    panel();
    $('panel').scrollTop = 0;
  },
  medit() {
    ds = room() ? 'm' : 'e';
    J.cur = unit(curU()).i;
    sel = { c: 0, z: 0 };
    refresh();
    setTab('d');
  },
  noF() {
    noF = !noF;
    build3();
    panel();
  },
  sqE() {
    sback = null;
    sed = true;
    pk = null;
    S.seq.o = orderOf(S, R, 'own', S.seq.o).slice(0, S.seq.o.length);
    build3();
    panel();
    $('panel').scrollTop = 0;
  },
  sqOk() {
    sed = false;
    pk = null;
    noF = false;
    commit();
    build3();
    panel();
    $('panel').scrollTop = 0;
  },
  enAdd() {
    OPEN.traer = true;
    panel();
    bajarA('s-traer');
  },
  armU(v) {
    J.cur = +v;
    sel = { c: 0, z: 0 };
    refresh();
    setMs('a');
  },
  goSeq() {
    if (isSet() && J.mon.pl.length > 1) {
      if (sst >= 0) setStep(-1);
      OPEN.ens = true;
      panel();
      bajarA('s-ens');
      return;
    }
    if (tab !== 'm') setTab('m');
    if (ms !== 'a') setMs('a');
    OPEN.seq = true;
    if (!is3) go3();
    panel();
    bajarA('s-seq');
  },
  ms(v) {
    setMs(v);
  },
  armI(v) {
    sed = false;
    pk = null;
    J.cur = +v;
    sel = { c: 0, z: 0 };
    stp = -1;
    shown = null;
    refresh();
    syncView();
    panel();
  },
  stepB() {
    setStep(stepNow() - 1);
  },
  stepF() {
    setStep(stepNow() + 1);
  },
  stepG(v) {
    setStep(+v);
  },
  armPdf(v) {
    J.mon.fix = true;
    commit();
    const L = v === '*' ? J.items.map((x, i) => i) : [J.cur];
    showPdf(fname(v === '*' ? J.name : S.name) + ' guia de armado.pdf', () => armadoPdf(L));
  },
  mguide() {
    J.mon.fix = true;
    commit();
    showPdf(fname(J.name) + ' guia de montaje.pdf', () => guidePdf());
  },
  mtags() {
    J.mon.fix = true;
    commit();
    showPdf(fname(J.name) + ' rotulos.pdf', () => tagsPdf());
  },
  async upd() {
    const m = t => {
      if ($('updmsg')) $('updmsg').textContent = t;
    };
    if (!reg) {
      m('Este navegador no guarda la app; recarga la página para tener la última versión.');
      return;
    }
    if (!navigator.onLine) {
      m('Sin conexión. Vuelve a intentarlo cuando tengas internet.');
      return;
    }
    m('Buscando…');
    try {
      await reg.update();
      if (reg.installing || reg.waiting) {
        m('Descargando la actualización…');
        return;
      }
      if (await pending()) return;
      const t = await (await fetch('version.js?' + Date.now(), { cache: 'no-store' })).text();
      m(
        t.includes(VERSION)
          ? `Ya tienes la última versión, la ${APP}.`
          : 'Hay una versión nueva, pero todavía se está publicando. Prueba en unos minutos.'
      );
    } catch {
      m('No se pudo comprobar. Revisa tu conexión.');
    }
  },
  apply() {
    applyUpd();
  },
  askback() {
    back = true;
    panel();
  },
  noback() {
    back = false;
    panel();
  },
  goback() {
    goBack();
  },
  lab(v) {
    lab = v;
    panel();
  },
  goM() {
    em = S.cf;
    goShop('mats', 'd');
  },
  goB() {
    goShop('biz', 'p');
  },
  goLg() {
    goShop('logo', 'p');
  },
  goP() {
    goShop('prec', 'p');
  },
  goG() {
    goShop('gan', 'p');
  },
  shopB() {
    leaveShop();
  },
  goE() {
    goTeam('', 'm');
  },
  emA() {
    const e = { id: uid(), name: 'Empleado ' + (G.emp.length + 1), r: 't', tel: '' };
    G.emp.push(e);
    emo = e.id;
    emx = null;
    note = '';
    store();
    panel();
    const i = $(id(`E.${e.id}.name`));
    i?.focus();
    i?.select();
  },
  emO(v) {
    emo = emo === v ? null : v;
    emx = null;
    note = '';
    panel();
  },
  emR(v) {
    EM(emo).r = v;
    store();
    panel();
  },
  emD(v) {
    emx = v || null;
    panel();
  },
  emDD(v) {
    for (const { j } of jobsOf(v))
      modP(j.key, j => {
        j.asg = j.asg.filter(a => a.e !== v);
      });
    G.emp = G.emp.filter(e => e.id !== v);
    emo = emx = null;
    store();
    panel();
  },
  agX(v) {
    const [k, e] = v.split('|');
    modP(k, j => {
      j.asg = j.asg.filter(a => a.e !== e);
    });
    panel();
  },
  agR(v) {
    const [k, e, r] = v.split('|');
    modP(k, j => {
      j.asg.find(a => a.e === e).r = r;
    });
    panel();
  },
  agS(v) {
    sendJob(...v.split('|'));
  },
  agO(k) {
    if (openP(k)) {
      ms = 'q';
      setTab('m');
    }
  },
  async rcv() {
    const e = $('rcv');
    if (!e?.value.trim()) return;
    const ok = await recv(e.value);
    if (ok) refresh();
    panel();
    $('panel').scrollTop = 0;
  },
  wkS() {
    wkSend();
  },
  toHome() {
    location.hash = 'inicio';
    showHome(true);
  },
  imp() {
    $('file').click();
  },
  exp() {
    pinLk() ? pinAsk() : expJ(J);
  },
  pinO() {
    pinOpen();
  },
  pinB() {
    pinF = !pinF;
    pinM = '';
    panel();
  },
  pinS() {
    pinSet();
  },
  pinK() {
    pinR = '';
    panel();
  },
  pinG() {
    pinAsk();
  },
  pinL() {
    pinShut();
  },
  pinN() {
    goShop('pin', 'p');
  },
  pinX() {
    if (pinLk()) return;
    cnd = null;
    pinA = false;
    pinSv();
    pinBody();
    note = 'Candado quitado.';
    panel();
  },
  async backup() {
    if (pinLk()) return pinAsk();
    keep();
    if (await give('Copia del taller.json', JSON.stringify({ v: 2, app: APP, J, G, saved }))) {
      try {
        localStorage.setItem(CKEY, Date.now());
      } catch {}
    }
  },
  csv() {
    give(fname(J.name) + ' cortes.csv', '\ufeff' + list(';'));
  },
  labels() {
    J.mon.fix = true;
    commit();
    showPdf(fname(J.name) + ' etiquetas.pdf', () => labelsPdf());
  },
  pdfcut() {
    showPdf(fname(J.name) + ' plano de corte.pdf', () => cutPdf());
  },
  mnE(v) {
    mnE = mnE === v ? '' : v;
    panel();
  },
  mnS(v) {
    mnS = v;
    panel();
  },
  mnA(v) {
    const [k, g] = v.split('|'),
      D = mnD(mnS, k);
    D.a ??= [];
    if (D.a.length >= 20) return;
    const i = uid();
    D.a.push({ i, x: '', ...(g ? { g } : {}) });
    panel();
    $('panel').querySelector(`[data-me="${k}|${i}"]`)?.focus();
  },
  mnN() {
    const k = 'x' + uid();
    Object.assign(mnD(mnS, k), { t: 'Tema nuevo', a: [{ i: uid(), x: '' }] });
    mnE = k;
    mnSave();
    panel();
    const e = $('panel').querySelector(`[data-me="${k}|t"]`);
    e?.focus();
    e?.select();
  },
  mnR(v) {
    delete J.mn.ed[v];
    if (mnS === 'G') delete G.man.ed[v];
    mnSave();
    panel();
  },
  mnX(v) {
    if (G.man.ed[v] && mnS !== 'G') {
      J.mn.on = J.mn.on.filter(x => x !== v);
      if (mnOn(v)) J.mn.off.push(v);
      note = 'Este tema es de todos los proyectos: aquí solo se dejó de incluir.';
    } else {
      delete G.man.ed[v];
      delete J.mn.ed[v];
    }
    mnE = '';
    mnSave();
    panel();
  },
  care() {
    if (pinLk()) return pinAsk();
    showPdf(fname(J.name) + ' manual de cuidado.pdf', () => carePdf());
  },
  quote() {
    if (pinLk()) return pinAsk();
    showPdf(fname(J.name) + ' presupuesto.pdf', () => quotePdf());
  },
  async copy() {
    try {
      await navigator.clipboard.writeText(list('\t'));
      note = 'Lista copiada. Puedes pegarla en una hoja de cálculo.';
    } catch {
      note = 'No se pudo copiar.';
    }
    panel();
  },
  ed(v) {
    em = em === v ? null : v;
    note = '';
    panel();
  },
  addM() {
    const m = mat(uid(), 'Melamina nueva', '#d8d2c6', false),
      l = G.mats[G.mats.length - 1];
    m.SL = l.SL;
    m.SA = l.SA;
    G.mats.push(m);
    em = m.id;
    note = '';
    panel();
    store();
    const e = $(`i-M-${m.id}-name`);
    e.focus();
    e.select();
  },
  delM(v) {
    if (G.mats.length > 1 && !used(v)) {
      G.mats = G.mats.filter(m => m.id !== v);
      G.off = G.off.filter(o => o.mat !== v);
      em = null;
      refresh();
      panel();
      store();
    }
  },
  tex(v) {
    imgFor = v;
    $('img').click();
  },
  logo() {
    imgFor = 'logo';
    $('img').click();
  },
  nologo() {
    G.biz.logo = null;
    panel();
    store();
  },
  wm(v) {
    G.biz.wm = +v;
    panel();
    store();
  },
  fxo() {
    fxShow(true);
  },
  zs(v) {
    const [z, g] = v.split('.').map(Number);
    sel = { c: sel.c, z, g };
    draw();
    panel();
    dims3();
  },
  zc(v) {
    sel = { c: +v, z: 0, g: -1 };
    draw();
    panel();
    dims3();
  },
  xpS(v) {
    xi = +v === xi ? -1 : +v;
    draw();
    if (is3) build3();
    panel();
  },
  cvs(v) {
    const [a, b] = v.split('-').map(Number);
    goSh(a, b);
    cpk = 0;
    panel();
  },
  cvp(v) {
    cutOn = true;
    pickPc(+v);
    panel();
    $('panel').querySelector('tr.on')?.scrollIntoView({ block: 'nearest' });
  },
  cqo(v) {
    const [a, b] = v.split('-').map(Number);
    goSh(a, b);
    cpk = 0;
    cq = { g: a, s: b, n: 0 };
    panel();
    $('cq' + v)?.scrollIntoView({ block: 'start' });
  },
  cqx() {
    const k = cq && `cq${cq.g}-${cq.s}`;
    cq = null;
    panel();
    $(k)?.scrollIntoView({ block: 'start' });
  },
  cqn(v) {
    if (!cq) return;
    const n0 = cq.n;
    cq.n = +v;
    const s = plan().P[cq.g]?.sheets[cq.s];
    if (!s) {
      cq = null;
      panel();
      return;
    }
    if (cq.n) cqSave(cqId(s), cq.n);
    panel();
    if (!n0 !== !cq.n) $(`cq${cq.g}-${cq.s}`)?.scrollIntoView({ block: 'start' });
  },
  vetaS(v) {
    M(v).veta = true;
    note = 'Listo: sus piezas ya no se giran.';
    refresh();
    panel();
    store();
  },
  vetaN(v) {
    M(v).liso = true;
    panel();
    store();
  },
  notex(v) {
    M(v).tex = '';
    refresh();
    panel();
    store();
  },
  turn(v) {
    const m = M(v),
      i = IMG.get(m.id)?.img;
    if (!i?.naturalWidth) return;
    m.tex = toJpeg(i, 512, 512, true);
    [m.tw, m.th] = [Math.round(clamp(m.th, LIM['M.tw'])), m.tw];
    refresh();
    panel();
    store();
  },
  eh(v) {
    eh = eh === v ? null : v;
    panel();
  },
  addH() {
    const h = hin(uid(), 'Bisagra nueva', 110, 15, 22);
    G.hinges.push(h);
    eh = h.id;
    panel();
    store();
    const e = $(`i-H-${h.id}-name`);
    e.focus();
    e.select();
  },
  df(v) {
    const [k, x] = v.split('|');
    G.def[k] = x === 'true' ? true : x === 'false' ? false : x;
    store();
    panel();
  },
  dfR() {
    G.def = newG().def;
    note = 'Listo: los proyectos nuevos usan otra vez los valores de fábrica.';
    store();
    panel();
  },
  dfS() {
    const d = G.def;
    for (const k of ['t', 'b', 'bg', 'fo', 'bk', 'bot', 'dl', 'db', 'sc', 'hs', 'cb', 'cf']) d[k] = S[k];
    copyKb(d, S);
    d.sd = S.sd || '';
    d.top = S.top === 'over' ? 'over' : 'in';
    d.sup = S.pat ? 'p' : S.z ? 'z' : d.sup;
    if (S.pat) d.ph = S.ph;
    else if (S.z) d.z = S.z;
    note = 'Guardado. Los proyectos nuevos empezarán con los materiales, el fondo, el apoyo y el armado de este mueble.';
    store();
    panel();
  },
  delH(v) {
    if (G.hinges.length > 1 && !usedH(v)) {
      G.hinges = G.hinges.filter(h => h.id !== v);
      eh = null;
      refresh();
      panel();
      store();
    }
  },
  addO() {
    const g = k => Math.round(parseFloat($('o-' + k).value.replace(',', '.')) || 0),
      o = { id: uid(), mat: $('o-mat').value, t: g('t'), l: g('l'), a: g('a'), q: g('q') || 1 };
    if (o.t > 0 && o.l >= 50 && o.a >= 50) {
      G.off.push(o);
      note = '';
    } else note = 'Escribe el espesor, el largo y el ancho del retazo.';
    const y = $('panel').scrollTop;
    panel();
    $('panel').scrollTop = y;
    store();
  },
  delO(v) {
    G.off.splice(v, 1);
    panel();
    store();
  },
  cutdone() {
    const { Q, P } = plan();
    for (const g of P)
      for (const s of g.sheets) {
        if (s.off) {
          const o = G.off.find(o => o.id === s.off);
          if (o && --o.q < 1) G.off.splice(G.off.indexOf(o), 1);
        }
        for (const r of s.rest) {
          const e = G.off.find(o => o.mat === g.mat && o.t === g.th && o.l === r.l && o.a === r.a);
          e ? e.q++ : G.off.push({ id: uid(), mat: g.mat, t: g.th, l: r.l, a: r.a, q: 1 });
        }
      }
    J.upd = Date.now();
    J.frozen = { P, sig: Q.sig, date: today() };
    wipe();
    act();
    note = 'Retazos actualizados.';
    panel();
  }
};
