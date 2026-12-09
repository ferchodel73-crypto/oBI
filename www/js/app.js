/* OBI — app principal: estado, navegación y pantallas. */
(() => {
  const M = window.OBI_MUSIC;
  const A = window.OBI_AUDIO;
  const T = window.OBI_TUNER;
  const D = window.OBI_DATA;
  const U = window.OBI_UI;
  const { $, $$, esc, pick, shuffle, ICONS } = U;

  /* =========================================================
     Estado (guardado en el dispositivo)
     ========================================================= */
  const KEY = 'obi.v1';
  const DEFAULTS = {
    v: 1, name: '', onboarded: false, xp: 0, streak: 0, lastDay: null, today: { d: '', xp: 0 }, goal: 30,
    done: {}, chords: {}, songs: {}, notation: 'both', tone: 'clean', click: 'click', calm: false,
    tuning: 'std', scale: { root: 'A', id: 'pmin', mode: 'notes', pos: 'all' }, metro: { bpm: 80, beats: 4, sub: 1, accent: true },
  };
  let S;
  try { S = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { S = { ...DEFAULTS }; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* almacenamiento lleno o bloqueado */ } };
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function applySettings() {
    M.setNotation(S.notation);
    A.tone = S.tone;
    A.clickSound = S.click;
    document.body.classList.toggle('calm', !!S.calm);
  }
  applySettings();

  function addXP(n) {
    const today = dayStr();
    if (S.today.d !== today) S.today = { d: today, xp: 0 };
    if (S.lastDay !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      S.streak = S.lastDay === dayStr(y) ? S.streak + 1 : 1;
      S.lastDay = today;
    }
    const before = S.today.xp;
    S.xp += n; S.today.xp += n;
    save();
    renderTop();
    if (before < S.goal && S.today.xp >= S.goal) setTimeout(() => { U.toast(`${U.obi('rock', 34)} <b>¡Meta diaria cumplida!</b>`); U.confetti(40); }, 600);
  }
  function streakAlive() {
    if (!S.lastDay) return 0;
    const y = new Date(); y.setDate(y.getDate() - 1);
    return S.lastDay === dayStr() || S.lastDay === dayStr(y) ? S.streak : 0;
  }

  /* ---------- Orden de la ruta ---------- */
  const ALL = [];
  D.UNITS.forEach((u) => u.lessons.forEach((l) => ALL.push({ ...l, unit: u })));
  const lessonById = (id) => ALL.find((l) => l.id === id);
  const isUnlocked = (id) => {
    const i = ALL.findIndex((l) => l.id === id);
    return i === 0 || !!S.done[ALL[i - 1].id] || !!S.done[id];
  };
  const currentLesson = () => ALL.find((l) => !S.done[l.id]) || null;
  const songUnlockLesson = (songId) => ALL.find((l) => l.reward && l.reward.songs && l.reward.songs.includes(songId));

  /* =========================================================
     Navegación (con historial, así funciona el botón atrás en Android)
     ========================================================= */
  const view = $('#view');
  let cleanup = [];
  let current = { name: 'path', params: {} };
  const TABS = ['path', 'learn', 'scales', 'tools', 'collection'];

  function teardown() {
    cleanup.forEach((f) => { try { f(); } catch (e) { /* nada */ } });
    cleanup = [];
    A.Player.stop();
    A.Metro.stop();
    A.Metro.listeners.clear();
    if (T.active) T.stop();
  }
  function go(name, params = {}, push = true) {
    teardown();
    current = { name, params };
    if (push) history.pushState(current, '', '#' + name);
    render();
  }
  window.addEventListener('popstate', (e) => {
    const st = e.state || { name: 'path', params: {} };
    teardown();
    current = st;
    render();
  });

  function render() {
    const { name, params } = current;
    const immersive = ['lesson'].includes(name);
    document.body.classList.toggle('immersive', immersive);
    $$('#nav [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tabOf(name)));
    view.scrollTop = 0;
    window.scrollTo(0, 0);
    const fn = VIEWS[name] || VIEWS.path;
    fn(params);
  }
  const tabOf = (name) => ({ lesson: 'path', song: 'learn', technique: 'learn', lick: 'learn', settings: '' }[name] ?? name);

  /* ---------- Barra superior ---------- */
  function renderTop() {
    $('#top').innerHTML = `
      <button class="brand" data-go="path" aria-label="Inicio">${U.obi('happy', 34)}<span>OBI</span></button>
      <div class="top-stats">
        <span class="stat fire ${streakAlive() ? '' : 'off'}" title="Racha de días">${ICONS.fire}<b>${streakAlive()}</b></span>
        <span class="stat bolt" title="XP total">${ICONS.bolt}<b>${S.xp}</b></span>
        <button class="icon-btn ghost" data-go="settings" aria-label="Ajustes">${ICONS.gear}</button>
      </div>`;
  }
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.dataset.go, g.dataset.p ? JSON.parse(g.dataset.p) : {}); }
  });

  const header = (title, sub = '', back = true) => `
    <div class="sub-head">${back ? `<button class="icon-btn ghost" data-back aria-label="Volver">${ICONS.back}</button>` : ''}
      <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div></div>`;
  view.addEventListener('click', (e) => { if (e.target.closest('[data-back]')) history.back(); });

  const seg = (items, active, attr = 'seg') => `<div class="seg" role="tablist">${items.map(([id, label]) => `<button role="tab" data-${attr}="${id}" class="${id === active ? 'on' : ''}">${label}</button>`).join('')}</div>`;

  // Confirmación propia (los diálogos del navegador no funcionan en todas partes)
  function ask(title, text, okLabel, onOk) {
    const m = U.modal(`<div class="perm">${U.obi('wow', 70)}<h3>${esc(title)}</h3><p>${esc(text)}</p><button class="btn bad big" data-ok>${esc(okLabel)}</button><button class="link-btn" data-no>Cancelar</button></div>`);
    m.el.querySelector('[data-ok]').onclick = () => { m.close(); onOk(); };
    m.el.querySelector('[data-no]').onclick = () => m.close();
  }

  /* =========================================================
     Pantallas
     ========================================================= */
  const VIEWS = {};

  /* ---------- Bienvenida ---------- */
  function onboarding() {
    const m = U.modal(`
      <div class="onb">
        ${U.obi('rock', 110, 'bounce')}
        <h2>¡Hola! Soy OBI.</h2>
        <p>Una púa con sueños de rockstar. Te voy a enseñar guitarra desde cero: dedos, ritmo, power chords, solos… y cada prueba que pases te regala <b>una canción real</b>.</p>
        <label class="field"><span>¿Cómo te llamo?</span><input id="onb-name" maxlength="24" placeholder="Tu nombre de escenario" autocomplete="nickname"></label>
        <p class="muted small">¿Necesitas afinar primero? Tienes afinador y metrónomo en <b>Herramientas</b>.</p>
        <button class="btn primary big" id="onb-go">¡A tocar!</button>
      </div>`, { cls: 'onb-modal' });
    m.el.querySelector('#onb-go').onclick = () => {
      S.name = m.el.querySelector('#onb-name').value.trim().slice(0, 24);
      S.onboarded = true; save(); m.close(); render();
    };
  }

  /* ---------- Ruta ---------- */
  VIEWS.path = () => {
    const cur = currentLesson();
    const pct = Math.min(100, Math.round((S.today.d === dayStr() ? S.today.xp : 0) / S.goal * 100));
    const hi = S.name ? `¡Hola, ${esc(S.name)}!` : '¡Hola, rockstar!';
    let html = `
      <section class="hero">
        <div class="hero-txt">
          <h1>${hi}</h1>
          <p>${cur ? `Siguiente: <b>${esc(cur.title)}</b>` : '¡Terminaste la ruta! Ahora a dominar tus canciones.'}</p>
          <div class="goal"><div class="goal-bar"><i style="width:${pct}%"></i></div><span>${S.today.d === dayStr() ? S.today.xp : 0}/${S.goal} XP hoy</span></div>
        </div>
        ${U.obi(pct >= 100 ? 'rock' : 'happy', 84, 'float')}
      </section>`;
    D.UNITS.forEach((u, ui) => {
      const doneCount = u.lessons.filter((l) => S.done[l.id]).length;
      html += `<section class="unit" style="--uc:${u.color}">
        <header class="unit-head"><div><small>Unidad ${ui + 1}</small><h3>${esc(u.title)}</h3><p>${esc(u.sub)}</p></div><span class="unit-prog">${doneCount}/${u.lessons.length}</span></header>
        <div class="nodes">`;
      u.lessons.forEach((l, li) => {
        const done = !!S.done[l.id];
        const open = isUnlocked(l.id);
        const isCur = cur && cur.id === l.id;
        const off = [0, 1, 2, 1, 0, -1, -2, -1][li % 8];
        html += `<div class="node-row" style="--off:${off}">
          <button class="node ${done ? 'done' : ''} ${open ? '' : 'locked'} ${isCur ? 'cur' : ''} ${l.test ? 'test' : ''}" data-lesson="${l.id}" aria-label="${esc(l.title)}${done ? ' (completada)' : open ? '' : ' (bloqueada)'}">
            <span class="node-ic">${open ? (done && !l.test ? ICONS.check : U.NODE_ICONS[l.icon] || '🎸') : ICONS.lock}</span>
            ${isCur ? '<span class="bubble">¡Empieza!</span>' : ''}
          </button>
          <span class="node-t">${esc(l.title)}</span>
        </div>`;
      });
      html += '</div></section>';
    });
    view.innerHTML = html;
    view.querySelectorAll('[data-lesson]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.lesson;
      if (!isUnlocked(id)) { U.toast(`${ICONS.lock} Termina la lección anterior para abrir esta.`); return; }
      go('lesson', { id });
    }));
    const c = view.querySelector('.node.cur');
    if (c) setTimeout(() => c.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
    if (!S.onboarded) onboarding();
  };

  /* ---------- Lección ---------- */
  VIEWS.lesson = ({ id }) => {
    const L = lessonById(id);
    if (!L) return go('path', {}, false);
    const steps = L.steps.map((s) => (s.t === 'quiz' ? { ...s, order: shuffle(s.o.map((_, i) => i)) } : s));
    let i = 0;
    const missed = [];
    let firstTry = true;
    let practiceCtl = null;
    const startXP = S.xp;

    view.innerHTML = `
      <div class="lesson">
        <div class="ls-top"><button class="icon-btn ghost" data-x aria-label="Salir">${ICONS.close}</button><div class="ls-bar"><i></i></div><span class="ls-unit">${L.test ? '🏆 Prueba' : esc(L.unit.title)}</span></div>
        <div class="ls-body"></div>
        <div class="ls-foot"></div>
      </div>`;
    const body = view.querySelector('.ls-body');
    const foot = view.querySelector('.ls-foot');
    view.querySelector('[data-x]').onclick = () => {
      if (i === 0) { history.back(); return; }
      ask('¿Salir de la lección?', 'Perderás el avance de esta lección.', 'Salir', () => history.back());
    };
    cleanup.push(() => practiceCtl && practiceCtl.stop());

    const setBar = () => { view.querySelector('.ls-bar i').style.width = `${(i / steps.length) * 100}%`; };
    const footBtn = (label, fn, cls = 'primary') => {
      foot.className = 'ls-foot';
      foot.innerHTML = `<button class="btn ${cls} big">${label}</button>`;
      foot.querySelector('button').onclick = fn;
    };
    const next = () => {
      if (practiceCtl) { practiceCtl.stop(); practiceCtl = null; }
      i++;
      if (i >= steps.length) finish(); else show();
    };

    function show() {
      setBar();
      const s = steps[i];
      body.scrollTop = 0;
      body.classList.remove('enter'); void body.offsetWidth; body.classList.add('enter');
      if (s.t === 'info') {
        body.innerHTML = `<h2 class="st-title">${esc(s.title)}</h2><div class="st-vis">${U.visual(s.v)}</div><div class="st-text">${s.text}</div>`;
        bindVisual(body);
        footBtn('Continuar', next);
      } else if (s.t === 'chord') {
        const c = M.CHORDS[s.id];
        body.innerHTML = `<div class="new-tag">Nuevo acorde</div><h2 class="st-title big">${esc(c.name)}</h2>
          <div class="st-vis chord-big" id="cbig">${M.chordDiagram(s.id, { fretW: 62, stringH: 26 })}</div>
          <div class="chips center"><button class="chip on" data-v="notes">Notas</button><button class="chip" data-v="fingers">Dedos</button><button class="chip" data-play>🔊 Escuchar</button></div>
          <div class="notes-line">${c.fullNotes.map((n) => `<span class="note-pill ${n.role}">${M.label(n.note)}<small>${n.role === 'root' ? 'raíz' : n.role === 'fifth' ? 'quinta' : 'octava (opcional)'}</small></span>`).join('')}</div>
          <div class="st-text">${s.text}</div>`;
        body.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
          body.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
          body.querySelector('#cbig').innerHTML = M.chordDiagram(s.id, { fretW: 62, stringH: 26, fingers: b.dataset.v === 'fingers' });
        });
        body.querySelector('[data-play]').onclick = () => A.playChord(s.id, null, { full: true });
        setTimeout(() => A.playChord(s.id, null, { full: true }), 250);
        footBtn('¡Lo tengo!', next);
      } else if (s.t === 'practice') {
        body.innerHTML = '<div class="pr-host"></div>';
        let played = false;
        foot.className = 'ls-foot';
        foot.innerHTML = '<button class="btn primary big" disabled>¡Lo logré!</button><button class="link-btn" data-skip>Lo practico después</button><p class="foot-hint">Toca ▶ y completa una vuelta para habilitarlo</p>';
        const ok = foot.querySelector('.btn');
        ok.onclick = next;
        foot.querySelector('[data-skip]').onclick = next;
        practiceCtl = U.practice(body.querySelector('.pr-host'), {
          ex: s.ex, bpm: s.bpm, title: s.title, text: s.text, goal: s.goal,
          onPlayed: () => { if (!played) { played = true; ok.disabled = false; foot.querySelector('.foot-hint').textContent = '¿Te salió? ¡Dale!'; } },
        });
      } else if (s.t === 'quiz') {
        renderQuiz(s);
      }
    }

    function bindVisual(root) {
      root.querySelectorAll('.fb-mark').forEach((m) => m.addEventListener('click', () => A.playNote(+m.dataset.s, +m.dataset.f)));
      root.querySelectorAll('.chord-vis').forEach((c) => c.addEventListener('click', () => {
        const id = (steps[i].v || {}).id; if (id) A.playChord(id);
      }));
    }

    function renderQuiz(s) {
      const isDiagramOpts = typeof s.o[0] === 'object';
      let wrongHere = false;
      body.innerHTML = `<h2 class="st-title">${esc(s.q)}</h2>${s.v ? `<div class="st-vis">${U.visual(s.v)}</div>` : ''}
        <div class="opts ${isDiagramOpts ? 'grid' : ''}">${s.order.map((k) => {
          const o = s.o[k];
          return `<button class="opt" data-k="${k}">${isDiagramOpts ? M.chordDiagram(o.chord, { fretW: 34, stringH: 14 }) : esc(o)}</button>`;
        }).join('')}</div>`;
      bindVisual(body);
      foot.className = 'ls-foot';
      foot.innerHTML = '<p class="foot-hint">Elige una respuesta</p>';
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
        const k = +b.dataset.k;
        if (k === s.a) {
          b.classList.add('right');
          body.querySelectorAll('.opt').forEach((x) => { x.disabled = true; });
          if (!wrongHere) addXP(2);
          if (s.v && s.v.k === 'chord') A.playChord(s.v.id);
          else if (isDiagramOpts) A.playChord(s.o[k].chord);
          foot.className = 'ls-foot fb-ok';
          foot.innerHTML = `<div class="fb-msg">${U.obi('happy', 44)}<div><b>${pick(D.LINES.right)}</b>${wrongHere ? '<span>Esta vez a la segunda, pero cuenta.</span>' : ''}</div></div><button class="btn ok big">Continuar</button>`;
          foot.querySelector('button').onclick = next;
        } else {
          b.classList.add('wrong');
          b.disabled = true;
          if (!wrongHere) { wrongHere = true; firstTry = false; missed.push(s); }
          navigator.vibrate && navigator.vibrate(80);
          foot.className = 'ls-foot fb-bad';
          foot.innerHTML = `<div class="fb-msg">${U.obi('sad', 44)}<div><b>${pick(D.LINES.wrong)}</b><span>💡 Pista: ${esc(s.hint || 'Revisa el diagrama.')}</span></div></div><button class="btn bad big">Reintentar</button>`;
          foot.querySelector('button').onclick = () => { foot.className = 'ls-foot'; foot.innerHTML = '<p class="foot-hint">Elige otra respuesta</p>'; };
        }
      });
    }

    function finish() {
      setBar();
      view.querySelector('.ls-bar i').style.width = '100%';
      const first = !S.done[L.id];
      S.done[L.id] = S.done[L.id] || dayStr();
      const newChords = [];
      if (L.reward && L.reward.chords) L.reward.chords.forEach((c) => { if (!S.chords[c]) { S.chords[c] = Date.now(); newChords.push(c); } });
      const xp = first ? (L.test ? 15 : 10) + (L.test && firstTry ? 10 : 0) : 3;
      addXP(xp);
      const songs = (L.reward && L.reward.songs) || [];
      const newSongs = songs.filter((sid) => !S.songs[sid]);
      newSongs.forEach((sid) => { S.songs[sid] = { at: Date.now(), perfect: firstTry, steps: [false, false, false, false], plays: 0 }; });
      save();
      const total = S.xp - startXP;

      if (L.test && newSongs.length) {
        if (firstTry) {
          body.innerHTML = `<div class="finish">${U.obi('rock', 120, 'bounce')}<h2>¡Primer intento perfecto!</h2><p>Sin errores. Te ganaste el premio inmediato.</p><div class="xp-pill">+${total} XP</div></div>`;
          U.confetti(80);
          footBtn('🎁 Abrir mi canción', () => revealSongs(newSongs));
        } else {
          body.innerHTML = `<div class="finish">${U.obi('sad', 110)}<h2>Aprobado… con ${missed.length} tropiezo${missed.length > 1 ? 's' : ''}</h2><p>Tu canción está lista, pero las reglas son las reglas: primero un video corto de <b>OBI TV</b> con lo que te faltó.</p><div class="xp-pill">+${total} XP</div></div>`;
          footBtn('📼 Ver el video (no se puede adelantar)', () => punishVideo(missed, () => revealSongs(newSongs)), 'bad');
        }
        return;
      }
      body.innerHTML = `<div class="finish">${U.obi('rock', 110, 'bounce')}<h2>${pick(D.LINES.done)}</h2><div class="xp-pill">+${total} XP</div>
        ${newChords.length ? `<h4>Nuevo en tu galería</h4><div class="mini-chords">${newChords.map((c) => `<div class="mini-chord">${M.chordDiagram(c, { fretW: 30, stringH: 12 })}<b>${esc(M.CHORDS[c].name)}</b></div>`).join('')}</div>` : ''}
        </div>`;
      if (first) U.confetti(50);
      footBtn('Continuar', () => history.back(), 'ok');
    }

    function revealSongs(ids) {
      const sid = ids[0];
      const song = D.SONGS[sid];
      body.innerHTML = `<div class="reveal" style="--sc:${song.color}">
        <div class="vinyl spin"><div class="vinyl-label">${U.obi('rock', 52)}</div></div>
        <small class="muted">Canción desbloqueada</small>
        <h2>${esc(song.title)}</h2><p class="artist">${esc(song.artist)} · ${song.year}</p>
        <p>${esc(song.blurb)}</p>
        <div class="chips center">${song.chords.map((c) => `<span class="chip on">${esc(M.CHORDS[c].name)}</span>`).join('')}</div>
        ${S.songs[sid].perfect ? `<div class="perfect">${ICONS.star} Ganada al primer intento</div>` : ''}
        <p class="muted small">Se guardó en tu Cuaderno de canciones.</p></div>`;
      U.confetti(90);
      A.playChord(song.chords[0], null, { full: true });
      foot.className = 'ls-foot';
      foot.innerHTML = '<button class="btn primary big">🎸 Aprenderla ahora</button><button class="link-btn">Volver a la ruta</button>';
      foot.querySelector('.btn').onclick = () => { history.replaceState({ name: 'path', params: {} }, '', '#path'); go('song', { id: sid }); };
      foot.querySelector('.link-btn').onclick = () => history.back();
    }

    show();
  };

  /* ---------- OBI TV: el "castigo" ---------- */
  function punishVideo(missed, done) {
    const wrap = document.createElement('div');
    wrap.className = 'tv-wrap';
    document.body.appendChild(wrap);
    const finish = () => { wrap.remove(); done(); };
    if (D.PUNISH_VIDEOS.length) {
      const src = pick(D.PUNISH_VIDEOS);
      wrap.innerHTML = `<div class="tv"><video src="${esc(src)}" playsinline autoplay controlslist="nodownload noplaybackrate" disablepictureinpicture></video><div class="tv-bar"><i></i></div></div><button class="btn primary big tv-go" disabled>Esperando el final…</button>`;
      const v = wrap.querySelector('video');
      v.addEventListener('timeupdate', () => { wrap.querySelector('.tv-bar i').style.width = `${(v.currentTime / (v.duration || 1)) * 100}%`; });
      let last = 0;
      v.addEventListener('timeupdate', () => { if (v.currentTime > last + 1.5) v.currentTime = last; else last = v.currentTime; });
      v.addEventListener('ended', () => { const b = wrap.querySelector('.tv-go'); b.disabled = false; b.textContent = 'Ver mi canción'; b.onclick = finish; });
      v.play().catch(() => {});
      return;
    }
    const scenes = [{ k: 'intro' }, ...missed.slice(0, 3).map((q) => ({ k: 'q', q })), { k: 'outro' }];
    const durs = scenes.map((s) => (s.k === 'q' ? 5200 : 2800));
    const total = durs.reduce((a, b) => a + b, 0);
    wrap.innerHTML = `<div class="tv"><div class="tv-screen"></div><div class="tv-noise"></div><div class="tv-rec">● REC</div><div class="tv-bar"><i></i></div></div>
      <p class="tv-cap">No se puede adelantar. OBI lo sabe.</p><button class="btn primary big tv-go" disabled>⏳ Mirando…</button>`;
    const scr = wrap.querySelector('.tv-screen');
    let idx = 0;
    const t0 = performance.now();
    const bar = wrap.querySelector('.tv-bar i');
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / total);
      bar.style.width = p * 100 + '%';
      if (p < 1 && document.body.contains(wrap)) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const showScene = () => {
      const s = scenes[idx];
      scr.classList.remove('in'); void scr.offsetWidth; scr.classList.add('in');
      if (s.k === 'intro') {
        scr.innerHTML = `<div class="tv-card">${U.obi('rock', 90, 'bounce')}<h3>OBI TV</h3><p>${esc(pick(D.LINES.punish))}</p></div>`;
      } else if (s.k === 'outro') {
        scr.innerHTML = `<div class="tv-card">${U.obi('happy', 90, 'bounce')}<h3>Ahora sí.</h3><p>Tu canción te espera…</p></div>`;
      } else {
        const q = s.q;
        const v = q.teach || q.v;
        const ans = typeof q.o[q.a] === 'object' ? M.CHORDS[q.o[q.a].chord].name : q.o[q.a];
        scr.innerHTML = `<div class="tv-q"><small>${esc(q.q)}</small>${v ? `<div class="tv-vis">${U.visual(v)}</div>` : ''}<div class="tv-ans">✔ ${esc(ans)}</div><p>${esc(q.why || '')}</p></div>`;
        if (v && v.k === 'chord') { setTimeout(() => A.playChord(v.id, null, { full: true }), 600); setTimeout(() => A.playChord(v.id, null, { full: true }), 2600); }
      }
      const d = durs[idx];
      idx++;
      if (idx < scenes.length) setTimeout(showScene, d);
      else setTimeout(() => {
        const b = wrap.querySelector('.tv-go');
        b.disabled = false; b.textContent = '🎁 Ver mi canción'; b.onclick = finish;
        wrap.querySelector('.tv-cap').textContent = 'Castigo cumplido. Eres libre.';
      }, d);
    };
    showScene();
  }

  /* ---------- Practicar: canciones, técnicas y licks ---------- */
  VIEWS.learn = ({ tab = 'songs' } = {}) => {
    let html = `<div class="page-head"><h2>Practicar</h2><p>Canciones paso a paso, técnicas y licks.</p></div>${seg([['songs', 'Canciones'], ['tech', 'Técnicas'], ['licks', 'Licks']], tab)}<div class="seg-body"></div>`;
    view.innerHTML = html;
    const sb = view.querySelector('.seg-body');
    const fill = (t) => {
      history.replaceState({ name: 'learn', params: { tab: t } }, '', '#learn');
      view.querySelectorAll('[data-seg]').forEach((b) => b.classList.toggle('on', b.dataset.seg === t));
      if (t === 'songs') {
        sb.innerHTML = `<div class="cards">${D.SONG_ORDER.map((sid) => {
          const s = D.SONGS[sid];
          const st = S.songs[sid];
          if (!st) {
            const l = songUnlockLesson(sid);
            return `<div class="song-card locked"><div class="cover mystery">?</div><div><h4>Canción secreta</h4><p>Se desbloquea al aprobar <b>${esc(l ? l.title : '')}</b></p></div>${ICONS.lock}</div>`;
          }
          const n = st.steps.filter(Boolean).length;
          return `<button class="song-card" data-go="song" data-p='{"id":"${sid}"}' style="--sc:${s.color}"><div class="cover"><div class="vinyl sm"></div></div><div><h4>${esc(s.title)}</h4><p>${esc(s.artist)} · ${s.chords.map((c) => M.CHORDS[c].name.replace(' (al aire)', '')).join(' ')}</p><div class="mini-prog"><i style="width:${n * 25}%"></i></div></div><span class="medal m${n}">${medal(n)}</span></button>`;
        }).join('')}</div>`;
      } else if (t === 'tech') {
        sb.innerHTML = `<div class="grid2">${D.TECHNIQUES.map((x) => `<button class="tech-card" data-go="technique" data-p='{"id":"${x.id}"}'><span class="tech-ic">${x.icon}</span><b>${esc(x.name)}</b><small>${esc(x.text.split('.')[0])}.</small></button>`).join('')}</div>`;
      } else {
        sb.innerHTML = `<p class="muted">Frases cortas y memorables en la pentatónica de La menor. Cada lick que domines es vocabulario para tus solos.</p><div class="cards">${D.LICKS.map((x) => `<button class="lick-card" data-go="lick" data-p='{"id":"${x.id}"}'><span class="lvl">Nivel ${x.level}</span><h4>${esc(x.name)}</h4><p>${esc(x.text)}</p></button>`).join('')}</div>`;
      }
    };
    view.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => fill(b.dataset.seg));
    fill(tab);
  };
  const medal = (n) => ['Nueva', 'Bronce', 'Plata', 'Oro', '🏆 Oro'][n] && ['🆕', '🥉', '🥈', '🥇', '🏆'][n];

  VIEWS.technique = ({ id }) => {
    const x = D.TECHNIQUES.find((t) => t.id === id);
    view.innerHTML = `${header(esc(x.name), 'Técnica')}<div class="card"><p>${esc(x.text)}</p><ul class="tips">${x.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="pr-host"></div>`;
    const ctl = U.practice(view.querySelector('.pr-host'), { ex: x.ex, bpm: x.bpm, goal: 'Lento y limpio primero; la velocidad llega sola', onPlayed: (n) => { if (n === 1) addXP(1); } });
    cleanup.push(() => ctl.stop());
  };
  VIEWS.lick = ({ id }) => {
    const x = D.LICKS.find((t) => t.id === id);
    view.innerHTML = `${header(esc(x.name), 'Lick · Pentatónica de La menor')}<div class="card"><p>${esc(x.text)}</p></div><div class="pr-host"></div>`;
    const ctl = U.practice(view.querySelector('.pr-host'), { ex: id, bpm: x.bpm, goal: 'Memorízalo y luego cámbiale el ritmo: así nace tu estilo', onPlayed: (n) => { if (n === 1) addXP(1); } });
    cleanup.push(() => ctl.stop());
  };

  /* ---------- Canción paso a paso ---------- */
  VIEWS.song = ({ id }) => {
    const s = D.SONGS[id];
    const st = S.songs[id];
    if (!s || !st) return go('learn', {}, false);
    const n = st.steps.filter(Boolean).length;
    const slow = Math.max(50, Math.round(s.bpm * 0.6 / 5) * 5);
    const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${s.title} ${s.artist}`)}`;
    const steps = [
      { t: '1. Los acordes', d: 'Arma cada forma y escucha cómo suena.' },
      { t: '2. Cambios lentos', d: 'Pasa de un acorde a otro sin cortar el ritmo.' },
      { t: `3. Secciones a ${slow} BPM`, d: 'Toca cada parte a velocidad cómoda.' },
      { t: `4. A tempo original (${s.bpm} BPM)`, d: 'El entrenador sube 5 BPM por vuelta hasta el tempo real.' },
    ];
    view.innerHTML = `${header('', '', true)}
      <section class="song-hero" style="--sc:${s.color}">
        <div class="vinyl"><div class="vinyl-label">${U.obi('rock', 40)}</div></div>
        <div><small>${esc(s.artist)} · ${s.year}</small><h2>${esc(s.title)}</h2>
        <div class="song-meta"><span class="medal m${n}">${medal(n)} ${['Nueva', 'Bronce', 'Plata', 'Oro', 'Trofeo de oro'][n]}</span>${st.perfect ? `<span class="perfect">${ICONS.star} Primer intento</span>` : ''}</div>
        <a class="btn ghost small" href="${yt}" target="_blank" rel="noopener">▶ Escuchar el original</a></div>
      </section>
      <p class="muted small pad">Versión simplificada en power chords para principiantes. Escucha el original para captar el ritmo y la intención.</p>
      <div class="steps">${steps.map((x, k) => `<details class="step ${st.steps[k] ? 'ok' : ''}" ${!st.steps[k] && st.steps.slice(0, k).every(Boolean) ? 'open' : ''} data-k="${k}">
        <summary><span class="sdot">${st.steps[k] ? ICONS.check : k + 1}</span><div><b>${x.t}</b><small>${x.d}</small></div></summary><div class="step-body"></div></details>`).join('')}</div>`;
    const ctls = [];
    cleanup.push(() => ctls.forEach((c) => c.stop()));
    const markBtn = (k) => `<button class="btn ${st.steps[k] ? 'ghost' : 'ok'} big mark" data-mark="${k}">${st.steps[k] ? '✔ Logrado' : 'Marcar como logrado'}</button>`;
    const fillStep = (det) => {
      const k = +det.dataset.k;
      const b = det.querySelector('.step-body');
      if (b.dataset.ready) return;
      b.dataset.ready = 1;
      if (k === 0) {
        b.innerHTML = `<div class="chord-grid">${s.chords.map((c) => `<button class="chord-card" data-chord="${c}">${M.chordDiagram(c)}<b>${esc(M.CHORDS[c].name)}</b><small>${M.chordNotesText(c)}</small></button>`).join('')}</div>${markBtn(0)}`;
        b.querySelectorAll('[data-chord]').forEach((x) => x.onclick = () => A.playChord(x.dataset.chord, null, { full: true }));
      } else if (k === 1) {
        b.innerHTML = `<div class="pr-host"></div>${markBtn(1)}`;
        ctls.push(U.practice(b.querySelector('.pr-host'), { ex: D.changesExercise(s.chords), bpm: 60, goal: 'Cambia en el "1" de cada compás' }));
      } else if (k === 2) {
        b.innerHTML = s.sections.map((sec, j) => `<div class="section"><h4>${esc(sec.name)}</h4><div class="chips">${sec.prog.map((c) => `<span class="chip on">${esc(M.CHORDS[c].name.replace(' (al aire)', ''))}</span>`).join('<span class="arrow">→</span>')}</div><p class="muted small">💡 ${esc(sec.tip)}</p><div class="pr-host" data-j="${j}"></div></div>`).join('') + markBtn(2);
        b.querySelectorAll('.pr-host').forEach((h) => ctls.push(U.practice(h, { ex: D.sectionExercise(s.sections[+h.dataset.j]), bpm: slow })));
      } else {
        const main = s.sections[0];
        b.innerHTML = `<div class="pr-host"></div>${markBtn(3)}`;
        const ctl = U.practice(b.querySelector('.pr-host'), { ex: D.sectionExercise(main), bpm: slow, trainerTo: s.bpm, goal: `Llega a ${s.bpm} BPM sin perder el pulso` });
        ctls.push(ctl);
        b.querySelector('[data-t="trainer"]').click();
      }
      b.querySelectorAll('[data-mark]').forEach((btn) => btn.onclick = () => {
        const kk = +btn.dataset.mark;
        if (!st.steps[kk]) {
          st.steps[kk] = true; st.plays++; save(); addXP(5);
          const nn = st.steps.filter(Boolean).length;
          U.toast(`${medal(nn)} <b>${nn === 4 ? '¡Trofeo de oro!' : 'Paso logrado'}</b>`);
          if (nn === 4) U.confetti(90);
          VIEWS.song({ id });
          ctls.forEach((c) => c.stop());
        }
      });
    };
    view.querySelectorAll('details.step').forEach((d) => {
      if (d.open) fillStep(d);
      d.addEventListener('toggle', () => { if (d.open) fillStep(d); else ctls.forEach((c) => c.stop()); });
    });
  };

  /* ---------- Escalas (modo libre) ---------- */
  VIEWS.scales = () => {
    const sc = S.scale;
    const POS = [['all', 'Todo el mástil', 0, 15], ['p0', 'Trastes 0–4', 0, 4], ['p3', 'Trastes 3–7', 3, 7], ['p5', 'Trastes 5–9', 5, 9], ['p7', 'Trastes 7–11', 7, 11], ['p9', 'Trastes 9–13', 9, 13], ['p12', 'Trastes 12–15', 12, 15]];
    view.innerHTML = `<div class="page-head"><h2>Escalas · Modo libre</h2><p>Elige tónica y escala, mira el mástil y toca a tu ritmo.</p></div>
      <div class="card scale-ctl">
        <div class="roots">${M.SHARP.map((r) => `<button class="root-btn ${r === sc.root ? 'on' : ''}" data-root="${r}">${M.short(r)}</button>`).join('')}</div>
        <label class="field"><span>Escala</span><select id="sc-sel">${M.SCALE_GROUPS.map(([g, list]) => `<optgroup label="${g}">${list.map(([id, name]) => `<option value="${id}" ${id === sc.id ? 'selected' : ''}>${name}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <div class="row2">
          <label class="field"><span>Ver</span><select id="sc-mode"><option value="notes">Notas</option><option value="degrees">Grados</option><option value="none">Solo puntos</option></select></label>
          <label class="field"><span>Zona</span><select id="sc-pos">${POS.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</select></label>
        </div>
      </div>
      <div class="card sc-info"></div>
      <div class="sc-board"></div>
      <div class="card sc-play">
        <div class="pr-controls">
          <div class="bpm-box"><button class="icon-btn" data-a="b-">−</button><div class="bpm-val"><b>${S.metro.bpm}</b><span>BPM</span></div><button class="icon-btn" data-a="b+">+</button></div>
          <button class="play-btn" data-a="play" aria-label="Tocar escala"><span class="pi">▶</span></button>
        </div>
        <div class="chips center"><button class="chip" data-a="metro">🥁 Metrónomo libre</button><button class="chip" data-a="drone">🎵 Bordón de la tónica</button></div>
        <p class="muted small center">Toca cualquier punto del mástil para escuchar la nota. ▶ recorre la escala en la zona elegida.</p>
      </div>`;
    $('#sc-mode').value = sc.mode || 'notes';
    $('#sc-pos').value = sc.pos || 'all';
    let bpm = S.metro.bpm;
    let drone = null;
    let playing = false;
    const range = () => { const p = POS.find((x) => x[0] === sc.pos) || POS[0]; return [p[2], p[3]]; };
    const draw = () => {
      const s = M.SCALES[sc.id];
      const flat = M.prefersFlat(sc.root, sc.id);
      const rootName = flat ? M.FLAT[M.pc(sc.root)] : sc.root;
      const notes = s.iv.map((iv) => M.nameOf(M.pc(sc.root) + iv, flat));
      view.querySelector('.sc-info').innerHTML = `<h3>${M.label(rootName)} · ${esc(s.name)}</h3><p>${esc(s.desc)}</p>
        <div class="notes-line">${notes.map((nn, k) => `<span class="note-pill ${k === 0 ? 'is-root' : ''}">${M.short(nn)}<small>${M.INTERVAL_NAMES[s.iv[k]]}</small></span>`).join('')}</div>
        <p class="muted small">Fórmula: <b>${M.formula(s.iv)}</b> · ${s.group}</p>`;
      const [a, b] = range();
      view.querySelector('.sc-board').innerHTML = `<div class="board-scroll">${M.fretboard({ from: 0, to: 15, marks: U.scaleMarks(sc.root, sc.id, 0, 15, sc.mode).map((m) => ({ ...m, cls: m.f < a || m.f > b ? 'dim' : '' })), tappable: true })}</div>`;
      view.querySelectorAll('.sc-board .fb-hit').forEach((h) => h.addEventListener('pointerdown', () => {
        const s2 = +h.dataset.s; const f2 = +h.dataset.f;
        A.playNote(s2, f2);
        const mk = view.querySelector(`#m-${s2}-${f2}`);
        if (mk) { mk.classList.remove('hit'); void mk.getBoundingClientRect(); mk.classList.add('hit'); }
      }));
      S.scale = sc; save();
      if (drone) { stopDrone(); startDrone(); }
    };
    const scaleExercise = () => {
      const [a, b] = range();
      const s = M.SCALES[sc.id];
      const rpc = M.pc(sc.root);
      const pos = [];
      const seen = new Set();
      for (let st = 6; st >= 1; st--) {
        for (let f = a; f <= b; f++) {
          const m = M.midiAt(st, f);
          if (s.iv.includes((m - rpc + 1200) % 12) && !seen.has(m)) {
            // la nota se toca en la cuerda más grave que la tenga dentro de la zona (salvo que ya esté)
            seen.add(m); pos.push({ s: st, f, m });
          }
        }
      }
      pos.sort((x, y) => x.m - y.m);
      let list = pos;
      if (sc.pos === 'all') {
        // una octava y media desde la tónica más grave
        const start = pos.findIndex((p) => (p.m - rpc) % 12 === 0);
        list = pos.slice(Math.max(0, start), Math.max(0, start) + s.iv.length * 2 + 1);
      }
      const evs = [...list, ...[...list].reverse().slice(1)].map((p) => D.N(p.s, p.f, 0.5));
      return D.build(evs, 'Escala');
    };
    const stopPlay = () => { playing = false; A.Player.stop(); const pb = view.querySelector('[data-a="play"]'); pb.classList.remove('on'); pb.querySelector('.pi').textContent = '▶'; view.querySelectorAll('.fb-mark.on').forEach((m) => m.classList.remove('on')); };
    const startDrone = () => {
      const ctx = A.ensure();
      const o = ctx.createOscillator(); const o2 = ctx.createOscillator(); const g = ctx.createGain(); const lp = ctx.createBiquadFilter();
      const midi = 40 + ((M.pc(sc.root) - 4 + 12) % 12);
      o.type = 'sawtooth'; o2.type = 'sawtooth';
      o.frequency.value = M.freq(midi); o2.frequency.value = M.freq(midi + 7) ; o2.detune.value = 4;
      lp.type = 'lowpass'; lp.frequency.value = 600;
      g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.6);
      o.connect(lp); o2.connect(lp); lp.connect(g).connect(ctx.destination);
      o.start(); o2.start();
      drone = { o, o2, g, ctx };
    };
    const stopDrone = () => {
      if (!drone) return;
      const { o, o2, g, ctx } = drone;
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      o.stop(ctx.currentTime + 0.6); o2.stop(ctx.currentTime + 0.6);
      drone = null;
    };
    cleanup.push(stopDrone);
    view.addEventListener('click', (e) => {
      const r = e.target.closest('[data-root]');
      if (r) { sc.root = r.dataset.root; view.querySelectorAll('[data-root]').forEach((x) => x.classList.toggle('on', x === r)); stopPlay(); draw(); }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      const act = a.dataset.a;
      if (act === 'b-' || act === 'b+') {
        bpm = Math.max(30, Math.min(240, bpm + (act === 'b+' ? 5 : -5)));
        view.querySelector('.sc-play .bpm-val b').textContent = bpm;
        S.metro.bpm = bpm; save();
        A.Metro.bpm = bpm;
        if (playing) { stopPlay(); a.closest('.sc-play').querySelector('[data-a="play"]').click(); }
      } else if (act === 'play') {
        if (playing) { stopPlay(); return; }
        playing = true;
        a.classList.add('on'); a.querySelector('.pi').textContent = '■';
        const ex = scaleExercise();
        A.Player.play(ex, bpm, {
          loop: false, countBeats: 2,
          onEvent: (i) => {
            view.querySelectorAll('.fb-mark.on').forEach((m) => m.classList.remove('on'));
            const p = ex.events[i].n[0];
            const mk = view.querySelector(`#m-${p.s}-${p.f}`);
            if (mk) mk.classList.add('on');
          },
          onEnd: stopPlay,
        });
      } else if (act === 'metro') {
        if (A.Metro.running) { A.Metro.stop(); a.classList.remove('on'); } else { A.Metro.bpm = bpm; A.Metro.beats = 4; A.Metro.sub = 1; A.Metro.trainer = null; A.Metro.start(); a.classList.add('on'); }
      } else if (act === 'drone') {
        if (drone) { stopDrone(); a.classList.remove('on'); } else { startDrone(); a.classList.add('on'); }
      }
    });
    $('#sc-sel').onchange = (e) => { sc.id = e.target.value; stopPlay(); draw(); };
    $('#sc-mode').onchange = (e) => { sc.mode = e.target.value; draw(); };
    $('#sc-pos').onchange = (e) => { sc.pos = e.target.value; stopPlay(); draw(); };
    draw();
  };

  /* ---------- Herramientas: afinador y metrónomo ---------- */
  VIEWS.tools = ({ tab = 'tuner' } = {}) => {
    view.innerHTML = `<div class="page-head"><h2>Herramientas</h2></div>${seg([['tuner', 'Afinador'], ['metro', 'Metrónomo']], tab)}<div class="seg-body"></div>`;
    const sb = view.querySelector('.seg-body');
    const fill = (t) => {
      teardown();
      history.replaceState({ name: 'tools', params: { tab: t } }, '', '#tools');
      view.querySelectorAll('[data-seg]').forEach((b) => b.classList.toggle('on', b.dataset.seg === t));
      if (t === 'tuner') tunerView(sb); else metroView(sb);
    };
    view.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => fill(b.dataset.seg));
    fill(tab);
  };

  function tunerView(sb) {
    const tun = () => T.TUNINGS.find((x) => x.id === S.tuning) || T.TUNINGS[0];
    sb.innerHTML = `
      <div class="card tuner">
        <label class="field"><span>Afinación</span><select id="tun-sel">${T.TUNINGS.map((x) => `<option value="${x.id}" ${x.id === S.tuning ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
        <div class="gauge">
          <svg viewBox="0 0 300 170" class="gauge-svg" aria-hidden="true">
            <path d="M30 150 A120 120 0 0 1 270 150" class="g-arc"/>
            <path d="M134 32 A120 120 0 0 1 166 32" class="g-ok"/>
            ${Array.from({ length: 11 }, (_, k) => { const ang = Math.PI * (1 - k / 10); const x1 = 150 + Math.cos(ang) * 120; const y1 = 150 - Math.sin(ang) * 120; const x2 = 150 + Math.cos(ang) * (k % 5 ? 108 : 100); const y2 = 150 - Math.sin(ang) * (k % 5 ? 108 : 100); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="g-tick"/>`; }).join('')}
            <text x="26" y="168" class="g-lbl">−50</text><text x="274" y="168" class="g-lbl" text-anchor="end">+50</text>
            <g class="needle" style="transform:rotate(0deg)"><line x1="150" y1="150" x2="150" y2="40"/><circle cx="150" cy="150" r="8"/></g>
          </svg>
          <div class="g-note"><b id="tn-note">—</b><span id="tn-sub">Toca una cuerda</span></div>
        </div>
        <div class="tn-status" id="tn-status">Pulsa “Activar micrófono”</div>
        <div class="strings">${tun().notes.map((m, k) => `<button class="str-btn" data-m="${m}" data-k="${k}"><small>${k + 1}</small>${M.short(M.nameOf(m, tun().id !== 'std' && tun().id !== 'dropd'))}</button>`).reverse().join('')}</div>
        <p class="muted small center">Toca un botón de cuerda para oír su nota de referencia.</p>
        <button class="btn primary big" id="tn-go">🎤 Activar micrófono</button>
      </div>`;
    const sel = sb.querySelector('#tun-sel');
    sel.onchange = () => { S.tuning = sel.value; save(); tunerView(sb); };
    sb.querySelectorAll('.str-btn').forEach((b) => b.onclick = () => A.refTone(+b.dataset.m, 1.8));
    const btn = sb.querySelector('#tn-go');
    const needle = sb.querySelector('.needle');
    const noteEl = sb.querySelector('#tn-note');
    const subEl = sb.querySelector('#tn-sub');
    const status = sb.querySelector('#tn-status');
    const tuner = sb.querySelector('.tuner');
    let lastSeen = 0;
    const onData = (d) => {
      if (d.freq < 0) {
        if (performance.now() - lastSeen > 1200) { status.textContent = 'Escuchando… toca una cuerda'; tuner.classList.remove('in-tune'); }
        return;
      }
      lastSeen = performance.now();
      const notes = tun().notes;
      // cuerda objetivo: la más cercana en semitonos
      let best = notes[0];
      notes.forEach((m) => { if (Math.abs(m - (d.midi + d.cents / 100)) < Math.abs(best - (d.midi + d.cents / 100))) best = m; });
      const diff = (d.midi + d.cents / 100) - best;
      const cents = Math.max(-50, Math.min(50, Math.round(diff * 100)));
      const nm = M.nameOf(d.midi);
      noteEl.textContent = M.short(nm);
      subEl.textContent = `${d.freq.toFixed(1)} Hz · ${cents > 0 ? '+' : ''}${cents} cents`;
      needle.style.transform = `rotate(${cents * 1.6}deg)`;
      sb.querySelectorAll('.str-btn').forEach((b) => b.classList.toggle('on', +b.dataset.m === best));
      const ok = Math.abs(diff * 100) <= 5;
      tuner.classList.toggle('in-tune', ok);
      if (Math.abs(diff) > 2.5) status.textContent = `Lejos de ${M.label(M.nameOf(best))}: ${diff > 0 ? 'suelta' : 'tensa'} bastante`;
      else status.textContent = ok ? `✔ ${M.label(M.nameOf(best))} afinada` : diff > 0 ? '▼ Muy alta: suelta un poco la clavija' : '▲ Muy baja: tensa un poco la clavija';
    };
    const startMic = async () => {
      btn.disabled = true;
      status.textContent = 'Pidiendo permiso…';
      try {
        await T.start(onData);
        btn.disabled = false;
        btn.textContent = '⏹ Detener';
        btn.classList.replace('primary', 'ghost');
        status.textContent = 'Escuchando… toca una cuerda';
        btn.onclick = () => { T.stop(); tunerView(sb); };
      } catch (e) {
        btn.disabled = false;
        micError(e, status);
      }
    };
    btn.onclick = async () => {
      const p = await T.permissionState();
      if (p === 'granted') return startMic();
      const m = U.modal(`<div class="perm">${U.obi('wow', 80)}<h3>OBI necesita tus oídos… digo, tu micrófono</h3>
        <p>El afinador escucha tu guitarra para decirte si cada cuerda está alta o baja. El audio se procesa en tu dispositivo y <b>no se graba ni se envía</b> a ningún lado.</p>
        <button class="btn primary big" id="perm-ok">Permitir micrófono</button><button class="link-btn" id="perm-no">Ahora no</button></div>`);
      m.el.querySelector('#perm-ok').onclick = () => { m.close(); startMic(); };
      m.el.querySelector('#perm-no').onclick = () => m.close();
    };
    cleanup.push(() => T.stop());
  }

  function micError(e, status) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    let msg;
    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') {
      msg = ios
        ? 'Bloqueaste el micrófono. En Safari toca <b>aA</b> en la barra de direcciones → <b>Ajustes del sitio web</b> → <b>Micrófono: Permitir</b>. Si instalaste OBI en la pantalla de inicio: <b>Ajustes → Apps → Safari → Micrófono</b>.'
        : 'Bloqueaste el micrófono. Toca el <b>candado</b> junto a la dirección → <b>Permisos</b> → <b>Micrófono: Permitir</b>. En la app Android: <b>Ajustes → Apps → OBI → Permisos</b>.';
    } else if (e.name === 'NotFoundError') msg = 'No encontramos ningún micrófono en este dispositivo.';
    else if (e.name === 'InsecureContext') msg = 'El micrófono solo funciona en conexiones seguras (https). En Netlify ya viene con https.';
    else if (e.name === 'NotReadableError') msg = 'Otra app está usando el micrófono. Ciérrala y vuelve a intentar.';
    else msg = 'No se pudo activar el micrófono en este navegador.';
    status.innerHTML = `<span class="err">${msg}</span>`;
  }

  function metroView(sb) {
    const MT = A.Metro;
    const ms = S.metro;
    MT.bpm = ms.bpm; MT.beats = ms.beats; MT.sub = ms.sub; MT.accent = ms.accent; MT.trainer = null;
    const tempoName = (b) => (b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 168 ? 'Allegro' : 'Presto');
    sb.innerHTML = `
      <div class="card metro">
        <div class="beats"></div>
        <div class="metro-bpm"><button class="icon-btn" data-d="-5">−5</button><button class="icon-btn" data-d="-1">−</button>
          <div class="bpm-big"><b id="mt-bpm">${ms.bpm}</b><span id="mt-name">${tempoName(ms.bpm)}</span></div>
          <button class="icon-btn" data-d="1">+</button><button class="icon-btn" data-d="5">+5</button></div>
        <input type="range" min="30" max="250" value="${ms.bpm}" id="mt-range" aria-label="BPM">
        <div class="row2">
          <label class="field"><span>Compás</span><select id="mt-beats">${[2, 3, 4, 5, 6, 7].map((b) => `<option value="${b}" ${b === ms.beats ? 'selected' : ''}>${b}/4</option>`).join('')}</select></label>
          <label class="field"><span>Subdivisión</span><select id="mt-sub">${[[1, '♩ Negras'], [2, '♪♪ Corcheas'], [3, '³ Tresillos'], [4, '♬ Semicorcheas']].map(([v, n]) => `<option value="${v}" ${v === ms.sub ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        </div>
        <div class="row2">
          <label class="field"><span>Sonido</span><select id="mt-snd">${[['click', 'Click'], ['wood', 'Bloque de madera'], ['hat', 'Hi-hat']].map(([v, n]) => `<option value="${v}" ${v === S.click ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="field check"><input type="checkbox" id="mt-acc" ${ms.accent ? 'checked' : ''}><span>Acento en el 1</span></label>
        </div>
        <details class="trainer"><summary>🚀 Entrenador de velocidad</summary>
          <div class="row3"><label class="field"><span>Cada</span><select id="tr-every">${[1, 2, 4, 8].map((v) => `<option value="${v}" ${v === 4 ? 'selected' : ''}>${v} compás${v > 1 ? 'es' : ''}</option>`).join('')}</select></label>
          <label class="field"><span>Sube</span><select id="tr-add">${[1, 2, 5, 10].map((v) => `<option value="${v}" ${v === 5 ? 'selected' : ''}>+${v} BPM</option>`).join('')}</select></label>
          <label class="field"><span>Hasta</span><input type="number" id="tr-max" value="${Math.min(250, ms.bpm + 40)}" min="40" max="250"></label></div>
          <label class="field check"><input type="checkbox" id="tr-on"><span>Activar</span></label>
        </details>
        <div class="metro-act"><button class="btn ghost" id="mt-tap">👆 Tap tempo</button><button class="play-btn big" id="mt-go" aria-label="Iniciar metrónomo"><span class="pi">▶</span></button></div>
      </div>`;
    const beatsEl = sb.querySelector('.beats');
    const drawBeats = () => { beatsEl.innerHTML = Array.from({ length: MT.beats }, (_, k) => `<i class="${k === 0 && MT.accent ? 'acc' : ''}"></i>`).join(''); };
    drawBeats();
    const setBpm = (b) => {
      b = Math.max(30, Math.min(250, Math.round(b)));
      MT.bpm = b; ms.bpm = b; save();
      sb.querySelector('#mt-bpm').textContent = b;
      sb.querySelector('#mt-name').textContent = tempoName(b);
      sb.querySelector('#mt-range').value = b;
    };
    sb.querySelectorAll('[data-d]').forEach((x) => x.onclick = () => setBpm(MT.bpm + +x.dataset.d));
    sb.querySelector('#mt-range').oninput = (e) => setBpm(+e.target.value);
    sb.querySelector('#mt-beats').onchange = (e) => { MT.beats = ms.beats = +e.target.value; save(); drawBeats(); };
    sb.querySelector('#mt-sub').onchange = (e) => { MT.sub = ms.sub = +e.target.value; save(); };
    sb.querySelector('#mt-snd').onchange = (e) => { S.click = e.target.value; A.clickSound = S.click; save(); };
    sb.querySelector('#mt-acc').onchange = (e) => { MT.accent = ms.accent = e.target.checked; save(); drawBeats(); };
    const syncTrainer = () => {
      MT.trainer = sb.querySelector('#tr-on').checked ? { every: +sb.querySelector('#tr-every').value, add: +sb.querySelector('#tr-add').value, max: +sb.querySelector('#tr-max').value } : null;
    };
    sb.querySelectorAll('.trainer select, .trainer input').forEach((x) => x.onchange = syncTrainer);
    const taps = [];
    sb.querySelector('#mt-tap').onclick = () => {
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
      taps.push(now);
      if (taps.length > 5) taps.shift();
      if (taps.length >= 2) {
        const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
        setBpm(60000 / avg);
      }
      A.ensure(); A.click(A.ctx.currentTime + 0.01, 'beat');
    };
    MT.listeners.clear();
    MT.listeners.add((b, s) => {
      if (b < 0) { setBpm(MT.bpm); return; }
      if (s !== 0) return;
      const dots = beatsEl.querySelectorAll('i');
      dots.forEach((d, k) => d.classList.toggle('on', k === b));
    });
    const go2 = sb.querySelector('#mt-go');
    go2.onclick = () => {
      if (MT.running) { MT.stop(); go2.classList.remove('on'); go2.querySelector('.pi').textContent = '▶'; beatsEl.querySelectorAll('i').forEach((d) => d.classList.remove('on')); } else { syncTrainer(); MT.start(); go2.classList.add('on'); go2.querySelector('.pi').textContent = '■'; }
    };
  }

  /* ---------- Colección: acordes y cuaderno de canciones ---------- */
  VIEWS.collection = ({ tab = 'chords' } = {}) => {
    view.innerHTML = `<div class="page-head"><h2>Tu colección</h2></div>${seg([['chords', 'Galería de acordes'], ['songs', 'Cuaderno de canciones']], tab)}<div class="seg-body"></div>`;
    const sb = view.querySelector('.seg-body');
    const fill = (t) => {
      history.replaceState({ name: 'collection', params: { tab: t } }, '', '#collection');
      view.querySelectorAll('[data-seg]').forEach((b) => b.classList.toggle('on', b.dataset.seg === t));
      if (t === 'chords') {
        const ids = Object.keys(M.CHORDS);
        const got = ids.filter((c) => S.chords[c]).length;
        sb.innerHTML = `<p class="muted">${got} de ${ids.length} acordes coleccionados. Cada acorde que aprendes en la ruta se guarda aquí.</p>
          <div class="chord-grid">${ids.map((c) => (S.chords[c]
            ? `<button class="chord-card" data-chord="${c}">${M.chordDiagram(c)}<b>${esc(M.CHORDS[c].name)}</b><small>${M.chordNotesText(c)}</small></button>`
            : '<div class="chord-card locked"><div class="q">?</div><b>???</b><small>Sigue la ruta</small></div>')).join('')}</div>`;
        sb.querySelectorAll('[data-chord]').forEach((b) => b.onclick = () => chordModal(b.dataset.chord));
      } else {
        const ids = D.SONG_ORDER.filter((sid) => S.songs[sid]);
        sb.innerHTML = ids.length ? `<div class="trophies">${ids.map((sid) => {
          const s = D.SONGS[sid]; const st = S.songs[sid]; const n = st.steps.filter(Boolean).length;
          return `<button class="trophy" data-go="song" data-p='{"id":"${sid}"}' style="--sc:${s.color}"><div class="vinyl sm ${n === 4 ? 'gold' : ''}"></div><span class="medal m${n}">${medal(n)}</span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small><div class="mini-prog"><i style="width:${n * 25}%"></i></div>${st.perfect ? `<span class="perfect sm">${ICONS.star}</span>` : ''}<small class="date">Ganada el ${new Date(st.at).toLocaleDateString('es')}</small></button>`;
        }).join('')}</div><p class="muted small center">Completa los 4 pasos de una canción para ganar el trofeo de oro.</p>`
          : `<div class="empty">${U.obi('sad', 90)}<h3>Tu cuaderno está vacío</h3><p>Aprueba tu primera prueba en la ruta y gana tu primera canción.</p><button class="btn primary" data-go="path">Ir a la ruta</button></div>`;
      }
    };
    view.querySelectorAll('[data-seg]').forEach((b) => b.onclick = () => fill(b.dataset.seg));
    fill(tab);
  };

  function chordModal(id) {
    const c = M.CHORDS[id];
    const m = U.modal(`<h2 class="center">${esc(c.name)}</h2><div class="chord-big" id="cm-d">${M.chordDiagram(id, { fretW: 60, stringH: 26 })}</div>
      <div class="chips center"><button class="chip on" data-v="notes">Notas</button><button class="chip" data-v="fingers">Dedos</button></div>
      <div class="notes-line">${c.fullNotes.map((n) => `<span class="note-pill ${n.role}">${M.label(n.note)}<small>${n.role === 'root' ? 'raíz' : n.role === 'fifth' ? 'quinta' : 'octava'}</small></span>`).join('')}</div>
      <p class="muted small center">Cuerda ${c.string}, traste ${c.fret}${c.fret === 0 ? ' (al aire)' : ''} · Aprendido el ${new Date(S.chords[id]).toLocaleDateString('es')}</p>
      <div class="row2"><button class="btn ghost" data-p="clean">🔊 Limpio</button><button class="btn primary" data-p="crunch">🔥 Distorsión</button></div>`);
    m.el.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => {
      m.el.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
      m.el.querySelector('#cm-d').innerHTML = M.chordDiagram(id, { fretW: 60, stringH: 26, fingers: b.dataset.v === 'fingers' });
    });
    m.el.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => {
      const prev = A.tone; A.tone = b.dataset.p; A.playChord(id, null, { full: true }); setTimeout(() => { A.tone = prev; }, 50);
    });
  }

  /* ---------- Ajustes ---------- */
  VIEWS.settings = () => {
    view.innerHTML = `${header('Ajustes')}
      <div class="card form">
        <label class="field"><span>Tu nombre</span><input id="st-name" value="${esc(S.name)}" maxlength="24"></label>
        <label class="field"><span>Nombres de notas</span><select id="st-not"><option value="both">Ambos (E · Mi)</option><option value="us">Americano (C D E)</option><option value="lat">Latino (Do Re Mi)</option></select></label>
        <label class="field"><span>Sonido de la guitarra guía</span><select id="st-tone"><option value="clean">Limpio</option><option value="crunch">Distorsión (crunch)</option></select></label>
        <label class="field"><span>Meta diaria</span><select id="st-goal">${[[10, 'Relajada · 10 XP'], [30, 'Normal · 30 XP'], [50, 'Seria · 50 XP'], [80, 'Modo bestia · 80 XP']].map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
        <label class="field check"><input type="checkbox" id="st-calm" ${S.calm ? 'checked' : ''}><span>Reducir animaciones</span></label>
      </div>
      <div class="card">
        <h3>Micrófono</h3>
        <p class="muted small">OBI usa el micrófono solo en el afinador, y el sonido nunca sale de tu dispositivo. Si lo bloqueaste:</p>
        <ul class="tips small"><li><b>iPhone (Safari):</b> aA → Ajustes del sitio web → Micrófono → Permitir.</li><li><b>iPhone (app en inicio):</b> Ajustes → Apps → Safari → Micrófono.</li><li><b>Android:</b> Ajustes → Apps → OBI (o Chrome) → Permisos → Micrófono.</li><li><b>PC:</b> el candado junto a la dirección → Micrófono.</li></ul>
      </div>
      <div class="card">
        <h3>Tus datos</h3>
        <p class="muted small">Tu progreso se guarda solo en este dispositivo. Haz un respaldo para pasarlo a otro.</p>
        <div class="row2"><button class="btn ghost" id="st-exp">⬇ Exportar</button><label class="btn ghost">⬆ Importar<input type="file" id="st-imp" accept="application/json" hidden></label></div>
        <button class="link-btn danger" id="st-reset">Borrar todo el progreso</button>
      </div>
      <p class="muted small center">OBI v1.0 · Hecho para principiantes con ganas de hacer ruido.</p>`;
    $('#st-not').value = S.notation; $('#st-tone').value = S.tone; $('#st-goal').value = String(S.goal);
    $('#st-name').oninput = (e) => { S.name = e.target.value.trim(); save(); };
    $('#st-not').onchange = (e) => { S.notation = e.target.value; save(); applySettings(); };
    $('#st-tone').onchange = (e) => { S.tone = e.target.value; save(); applySettings(); A.playChord('E5', null, { full: true }); };
    $('#st-goal').onchange = (e) => { S.goal = +e.target.value; save(); };
    $('#st-calm').onchange = (e) => { S.calm = e.target.checked; save(); applySettings(); };
    $('#st-exp').onclick = () => {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = `obi-respaldo-${dayStr()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
    };
    $('#st-imp').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { const d = JSON.parse(t); if (!d || d.v !== 1) throw new Error('x'); S = { ...DEFAULTS, ...d }; save(); applySettings(); renderTop(); U.toast('✔ Respaldo restaurado'); }).catch(() => U.toast('Ese archivo no es un respaldo de OBI'));
    };
    $('#st-reset').onclick = () => ask('¿Borrar TODO tu progreso?', 'No se puede deshacer.', 'Borrar', () => { try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } location.reload(); });
  };

  /* =========================================================
     Arranque
     ========================================================= */
  $('#nav').innerHTML = [['path', 'Ruta'], ['learn', 'Practicar'], ['scales', 'Escalas'], ['tools', 'Herramientas'], ['collection', 'Colección']]
    .map(([id, n]) => `<button data-tab="${id}">${ICONS[id]}<span>${n}</span></button>`).join('');
  $('#nav').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b && b.dataset.tab !== tabOf(current.name)) go(b.dataset.tab);
    else if (b) { view.scrollTo({ top: 0, behavior: 'smooth' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  renderTop();
  const start = (location.hash || '#path').slice(1);
  current = { name: TABS.includes(start) || start === 'settings' ? start : 'path', params: {} };
  history.replaceState(current, '', '#' + current.name);
  render();
  if (window.OBI_ADS) window.OBI_ADS.init();

  // Mantener la pantalla encendida mientras se practica (si el navegador lo permite)
  let lock = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { A.Player.stop(); A.Metro.stop(); }
  });
  window.addEventListener('pointerdown', async () => {
    try { if (!lock && 'wakeLock' in navigator) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) { /* sin wake lock */ }
  }, { passive: true });

  // Service worker (offline). En la app nativa no hace falta.
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor?.isNativePlatform?.()) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && navigator.serviceWorker.controller) { reloaded = true; U.toast('🎸 OBI se actualizó'); } });
  }

  window.OBI = { S, go, addXP };
})();
