// Reproducir en 3D la secuencia de armado o de instalación, como un video.

// ---------- Reproducir la secuencia ----------
// play: paso en curso con t = segundos desde que empezó; recP: en modo libre se muestra el orden recomendado
const FLY = 0.8;
const stag = n => (n > 1 ? Math.min(0.5, 5 / n) : 0),
  playUn = st => {
    if (!play.un) {
      const o = orderOf(S, R, recP ? 'rec' : seqOf(S), S.seq?.o);
      play.un = st.box
        ? [...st.box.nw, ...(st.box.rl ? ['rL', 'rR'] : [])]
        : stp
          ? st.un.slice().sort((a, b) => o.indexOf(a) - o.indexOf(b))
          : [];
    }
    return play.un;
  };
// 1 = lejos, 0 = en su sitio, null = todavía no sale
const flyOf = un => {
  const i = play.un?.indexOf(un) ?? -1;
  if (i < 0) return 0;
  const t = (play.t - i * stag(play.un.length)) / FLY;
  return t <= 0 ? null : t >= 1 ? 0 : (1 - t) ** 3;
};
function syncPlay() {
  const on = is3 && inst() && (!isSet() || J.mon.pl.length > 1),
    stp = stepNow();
  $('play').hidden = !on;
  if (!on) $('chap').hidden = true;
  if ($('view').classList.contains('playing') !== on) {
    $('view').classList.toggle('playing', on);
    if (is3) size3();
  }
  if (!on) return;
  const A = PS(),
    go = !!play?.on;
  $('pgo').firstElementChild.innerHTML = go ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' : '<path d="M7 4l13 8-13 8z"/>';
  $('pgo').lastElementChild.textContent = go ? 'Pausa' : stp >= A.length - 1 ? 'Repetir' : stp >= 0 ? 'Seguir' : 'Reproducir';
  const G = !isSet() && isArm() && stages(A),
    q = G ? G.reduce((m, g, i) => (stp >= g[1] ? i : m), -1) : -1;
  $('chap').hidden = !G;
  if (G) $('chap').innerHTML = G.map(([t, i], n) => `<button data-i="${i}" aria-pressed="${n === q}">${t}</button>`).join('');
  $('pbar').hidden = $('pspd').hidden = stp < 0;
  $('pbar').max = A.length - 1;
  $('pbar').value = Math.max(0, stp);
  $('pbar').setAttribute(
    'aria-valuetext',
    stp < 0 ? (isSet() ? 'Conjunto completo' : 'Mueble completo') : `Paso ${stp + 1} de ${A.length}`
  );
  $('pspd').textContent = fmt(spd, spd % 1 ? 1 : 0) + '×';
}
function stopPlay() {
  cancelAnimationFrame(praf);
  praf = 0;
  play = null;
  setV = null;
}
function playStep(i) {
  if (isSet()) {
    sst = i;
    const st = setSteps()[i],
      free = play?.free;
    if (mw !== st.w) {
      mw = st.w;
      setV = null;
      aimC();
    }
    if (st.un[0]) mk = st.un[0];
    play = { on: true, t: 0, un: st.un, free, to: st.j ? [0.35, 0.28] : aim() };
    syncView();
    $('msg3').textContent = `${i + 1}. ${st.t}`;
    $('msg3').hidden = false;
    panel();
    $('panel').scrollTop = 0;
    return;
  }
  stp = i;
  shown = null;
  const st = stepsOf(J.cur)[i],
    free = play?.free;
  play = { on: true, t: 0, un: null, free, to: [st.back ? Math.PI - 0.6 : 0.6, st.box ? 0.5 : st.up ? 0.7 : 0.28] };
  playUn(st);
  syncView();
  $('msg3').textContent = `${i + 1}. ${st.t}`;
  $('msg3').hidden = false;
  panel();
  $('panel').scrollTop = 0;
}
function playTick() {
  if (praf) return;
  let last = performance.now();
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f = now => {
    praf = 0;
    if (!play?.on) return;
    const set = isSet(),
      at = stepNow();
    if (!(isArm() || set) || !is3 || at < 0 || !$('home').hidden) {
      stopPlay();
      return;
    }
    const dt = Math.min(0.1, Math.max(0, now - last) / 1000) * spd;
    last = now;
    const n = play.un.length,
      end = n ? (n - 1) * stag(n) + FLY : 0,
      was = play.t;
    play.t = calm && !was ? end : was + dt;
    // Si la persona gira el mueble, la cámara se queda como la puso
    let move = false;
    if (!play.free && play.to) {
      const k = 1 - Math.exp(-dt * 5),
        a = play.to[0] - cam.a,
        p = play.to[1] - cam.p;
      move = Math.abs(a) + Math.abs(p) > 0.002;
      if (move) {
        cam.a += a * k;
        cam.p += p * k;
      }
    }
    if (set) {
      const g = setGoal(),
        k = calm ? 1 : 1 - Math.exp(-dt * 5);
      setV = setV ? setV.map((v, i) => v + (g[i] - v) * k) : g;
      move = move || g.some((v, i) => Math.abs(v - setV[i]) > 1);
    }
    if (was === 0 || was < end) build3();
    else if (move) render3();
    if (play.t >= end + (stepsOf(J.cur)[at]?.box && !set ? 2.2 : n ? 1.5 : 2.2)) {
      const m = PS().length;
      if (at >= m - 1) {
        play.on = false;
        build3();
        panel();
        syncPlay();
        return;
      }
      playStep(at + 1);
    }
    praf = requestAnimationFrame(f);
  };
  praf = requestAnimationFrame(f);
}
function togglePlay() {
  if (play?.on) {
    play.on = false;
    syncPlay();
    return;
  }
  if (isSet()) {
    const A = setSteps();
    if (sst < 0 || sst >= A.length - 1) {
      const g = setGoal();
      stopPlay();
      setV = g;
      cam.r = 1;
      cam.t = [0, 0, 0];
      playStep(0);
    } else if (play) {
      play.on = true;
      syncPlay();
    } else playStep(sst);
    playTick();
    return;
  }
  const last = () => stp >= stepsOf(J.cur).length - 1;
  sed = false;
  pk = null;
  noF = false;
  if (!isArm()) {
    const c = J.cur;
    if (tab !== 'm') setTab('m');
    if (ms !== 'a') setMs('a');
    J.cur = c;
    if (!is3) go3();
  }
  if (!is3) return;
  if (stp < 0 || last()) {
    stopPlay();
    recP = isFree();
    cam.r = 1;
    cam.t = [0, 0, 0];
    playStep(0);
  } else if (play) {
    play.on = true;
    syncPlay();
  } else playStep(stp);
  playTick();
}
$('pgo').onclick = togglePlay;
$('chap').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const go = !!play?.on;
  if (stp < 0 && isFree()) recP = true;
  setStep(+b.dataset.i);
  if (go) togglePlay();
  $('chap').querySelector(`[data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true });
};
$('pspd').onclick = () => {
  spd = spd === 1 ? 2 : spd === 2 ? 0.5 : 1;
  syncPlay();
};
$('pbar').addEventListener('input', e => {
  const v = +e.target.value;
  setStep(v);
});
gl.addEventListener('pointermove', e => {
  if (play && e.buttons) play.free = true;
});
gl.addEventListener(
  'wheel',
  () => {
    if (play) play.free = true;
  },
  { passive: true }
);
