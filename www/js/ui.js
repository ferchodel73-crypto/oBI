/* OBI — piezas de interfaz: mascota, ilustraciones, tablatura y el practicador con metrónomo. */
window.OBI_UI = (() => {
  const M = window.OBI_MUSIC;
  const A = window.OBI_AUDIO;
  const D = window.OBI_DATA;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- OBI, la púa ---------- */
  let obiN = 0;
  function obi(mood = 'happy', size = 64, cls = '') {
    const gid = `obig${++obiN}`;
    const eyes = {
      happy: '<ellipse cx="38" cy="40" rx="5" ry="6.5" fill="#1a120d"/><ellipse cx="62" cy="40" rx="5" ry="6.5" fill="#1a120d"/><circle cx="39.6" cy="37.6" r="1.9" fill="#fff"/><circle cx="63.6" cy="37.6" r="1.9" fill="#fff"/>',
      wow: '<circle cx="38" cy="40" r="7.5" fill="#fff"/><circle cx="62" cy="40" r="7.5" fill="#fff"/><circle cx="38" cy="41" r="4" fill="#1a120d"/><circle cx="62" cy="41" r="4" fill="#1a120d"/>',
      sad: '<path d="M31 41 q7 -6 14 0" stroke="#1a120d" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M55 41 q7 -6 14 0" stroke="#1a120d" stroke-width="4" fill="none" stroke-linecap="round"/>',
      rock: '<path d="M31 36 l14 5" stroke="#1a120d" stroke-width="4.5" stroke-linecap="round"/><path d="M69 36 l-14 5" stroke="#1a120d" stroke-width="4.5" stroke-linecap="round"/><circle cx="39" cy="44" r="4" fill="#1a120d"/><circle cx="61" cy="44" r="4" fill="#1a120d"/>',
    }[mood] || '';
    const mouth = {
      happy: '<path d="M38 55 q12 12 24 0" stroke="#1a120d" stroke-width="4" fill="#7a1f12" stroke-linecap="round"/>',
      wow: '<ellipse cx="50" cy="60" rx="6" ry="7" fill="#7a1f12" stroke="#1a120d" stroke-width="3"/>',
      sad: '<path d="M40 62 q10 -8 20 0" stroke="#1a120d" stroke-width="4" fill="none" stroke-linecap="round"/>',
      rock: '<path d="M36 54 h28 q-2 13 -14 13 q-12 0 -14 -13z" fill="#7a1f12" stroke="#1a120d" stroke-width="3.5" stroke-linejoin="round"/><path d="M41 55 h18" stroke="#fff" stroke-width="3"/>',
    }[mood] || '';
    return `<svg class="obi ${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff6a1a"/><stop offset="1" stop-color="#d8420b"/></linearGradient></defs>
      <path d="M50 96 C30 80 8 52 8 30 C8 12 26 5 50 5 C74 5 92 12 92 30 C92 52 70 80 50 96Z" fill="url(#${gid})" stroke="#1a120d" stroke-width="4"/>
      <path d="M20 22 C26 13 40 10 52 10" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${eyes}${mouth}
      <ellipse cx="27" cy="52" rx="6" ry="3.5" fill="#ff3b6b" opacity=".35"/><ellipse cx="73" cy="52" rx="6" ry="3.5" fill="#ff3b6b" opacity=".35"/>
    </svg>`;
  }

  /* ---------- Ilustraciones ---------- */
  function guitarSVG() {
    return `<svg class="illu" viewBox="0 0 360 150" role="img" aria-label="Partes de la guitarra">
      <g class="g-body"><path d="M215 30 C245 8 285 18 292 40 C300 58 318 48 336 62 C352 76 350 104 330 116 C310 130 282 124 262 132 C238 142 214 128 210 104 C206 86 200 50 215 30Z"/></g>
      <rect x="44" y="64" width="190" height="22" rx="3" class="g-neck"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<line x1="${62 + i * 17}" y1="64" x2="${62 + i * 17}" y2="86" class="g-fret"/>`).join('')}
      <rect x="44" y="62" width="5" height="26" class="g-nut"/>
      <path d="M8 56 L44 60 L44 90 L8 94 Z" class="g-head"/>
      ${[0, 1, 2].map((i) => `<circle cx="${16 + i * 11}" cy="54" r="4" class="g-peg"/><circle cx="${16 + i * 11}" cy="96" r="4" class="g-peg"/>`).join('')}
      <rect x="284" y="64" width="12" height="22" rx="2" class="g-bridge"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="30" y1="${66 + i * 3.6}" x2="292" y2="${66 + i * 3.6}" class="g-str"/>`).join('')}
      <rect x="244" y="62" width="22" height="26" rx="3" class="g-pickup"/>
      <g class="g-lbl">
        <text x="24" y="28">Clavijero</text><line x1="28" y1="32" x2="24" y2="50"/>
        <text x="40" y="128">Cejuela</text><line x1="47" y1="114" x2="47" y2="90"/>
        <text x="110" y="28">Mástil y trastes</text><line x1="140" y1="32" x2="140" y2="62"/>
        <text x="300" y="20">Cuerpo</text>
        <text x="282" y="146">Puente</text><line x1="290" y1="134" x2="290" y2="88"/>
      </g>
    </svg>`;
  }
  function handSVG() {
    const f = [['1', 'Índice', 40, 58], ['2', 'Medio', 78, 46], ['3', 'Anular', 116, 52], ['4', 'Meñique', 152, 70]];
    return `<svg class="illu" viewBox="0 0 220 170" role="img" aria-label="Números de los dedos">
      <path d="M30 120 Q28 168 100 166 Q170 166 175 120 L175 100 L30 100Z" class="h-palm"/>
      ${f.map(([n, , x, top]) => `<rect x="${x - 15}" y="${top}" width="30" height="${110 - top}" rx="15" class="h-fing"/><circle cx="${x}" cy="${top + 18}" r="12" class="h-num"/><text x="${x}" y="${top + 23}" class="h-numt">${n}</text>`).join('')}
      <rect x="-2" y="110" width="44" height="26" rx="13" transform="rotate(-25 20 123)" class="h-fing"/>
      <text x="10" y="158" class="h-lbl">pulgar (P)</text>
    </svg>
    <div class="legend">${f.map(([n, name]) => `<span><b>${n}</b> ${name}</span>`).join('')}</div>`;
  }
  function pickSVG() {
    return `<svg class="illu small" viewBox="0 0 200 120" role="img" aria-label="Púa">
      <path d="M70 108 C55 92 40 66 40 44 C40 22 55 14 70 14 C85 14 100 22 100 44 C100 66 85 92 70 108Z" fill="#ff6a1a" stroke="#1a120d" stroke-width="3"/>
      <text x="70" y="52" class="pk-t">OBI</text>
      <path d="M140 20 v70" class="pk-arr"/><path d="M130 78 l10 14 l10 -14" class="pk-arr"/>
      <text x="160" y="60" class="pk-l">↓ abajo</text>
    </svg>`;
  }
  function metroSVG() {
    return `<svg class="illu small" viewBox="0 0 160 130" role="img" aria-label="Metrónomo">
      <path d="M50 120 L70 12 L90 12 L110 120Z" class="mt-body"/>
      <g class="mt-arm"><line x1="80" y1="100" x2="80" y2="26" class="mt-rod"/><rect x="73" y="44" width="14" height="10" rx="2" class="mt-w"/></g>
      <circle cx="80" cy="100" r="5" class="mt-pivot"/>
    </svg>`;
  }
  function stringsSVG() {
    const marks = [1, 2, 3, 4, 5, 6].map((s) => ({ s, f: 0, kind: s === 6 || s === 1 ? 'root' : 'note', label: M.short(M.noteAt(s, 0)) }));
    return M.fretboard({ from: 0, to: 4, marks, stringNums: true, noNumbers: true, aria: 'Las seis cuerdas al aire' });
  }
  function scaleMarks(root, scaleId, from = 0, to = 15, mode = 'notes') {
    const sc = M.SCALES[scaleId];
    const rpc = M.pc(root);
    const flat = M.prefersFlat(root, scaleId);
    const marks = [];
    for (let s = 1; s <= 6; s++) {
      for (let f = from; f <= to; f++) {
        const p = (M.midiAt(s, f) - rpc + 1200) % 12;
        if (sc.iv.includes(p)) {
          const nm = M.nameOf(M.midiAt(s, f), flat);
          const label = mode === 'degrees' ? M.INTERVAL_NAMES[p] : mode === 'none' ? '' : M.short(nm);
          marks.push({ s, f, kind: p === 0 ? 'root' : 'note', label });
        }
      }
    }
    return marks;
  }

  function visual(v) {
    if (!v) return '';
    switch (v.k) {
      case 'guitar': return guitarSVG();
      case 'hand': return handSVG();
      case 'pick': return pickSVG();
      case 'metro': return metroSVG();
      case 'strings': return stringsSVG();
      case 'chord': return `<div class="chord-vis">${M.chordDiagram(v.id)}</div>`;
      case 'tab': return tabSVG(D.EX[v.ex], { compact: true });
      case 'scale': return M.fretboard({ from: v.from, to: v.to, marks: scaleMarks(v.root, v.scale, v.from + 1, v.to - 1) });
      case 'fb': return M.fretboard({ from: v.from, to: v.to, stringNames: v.names, marks: v.marks.map(([s, f, label, kind]) => ({ s, f, label: /^[A-G][#b]?$/.test(label) ? M.short(label) : label, kind })) });
      default: return '';
    }
  }

  /* ---------- Tablatura ---------- */
  function tabSVG(ex, opts = {}) {
    if (!ex) return '';
    const bw = opts.compact ? 34 : 44;
    const sh = 14;
    const padT = 34;
    const padL = 26;
    let x = padL + 10;
    const xs = ex.events.map((ev) => { const cx = x; x += Math.max(opts.compact ? 22 : 26, ev.d * bw); return cx; });
    const W = x + 12;
    const H = padT + sh * 5 + 14;
    const y = (s) => padT + (s - 1) * sh;
    let g = '';
    for (let s = 1; s <= 6; s++) g += `<line x1="8" y1="${y(s)}" x2="${W - 4}" y2="${y(s)}" class="tb-line"/>`;
    g += `<text x="10" y="${y(1) + 30}" class="tb-tab">T</text><text x="10" y="${y(1) + 44}" class="tb-tab">A</text><text x="10" y="${y(1) + 58}" class="tb-tab">B</text>`;
    // barras de compás cada 4 tiempos
    let beatAcc = 0;
    ex.events.forEach((ev, i) => {
      if (i > 0 && Math.abs(ev.t % 4) < 1e-6 && ev.t > 0) g += `<line x1="${xs[i] - 8}" y1="${y(1)}" x2="${xs[i] - 8}" y2="${y(6)}" class="tb-bar"/>`;
      beatAcc += ev.d;
    });
    let lastChord = null;
    let pmOpen = null;
    ex.events.forEach((ev, i) => {
      const cx = xs[i];
      let inner = '';
      ev.n.forEach((p) => {
        const txt = ev.x === 'b' || ev.x === 'b~' ? `${p.f}b${ev.bt}` : String(p.f);
        const w = txt.length * 7 + 5;
        inner += `<rect x="${cx - w / 2}" y="${y(p.s) - 7}" width="${w}" height="14" rx="3" class="tb-bg"/><text x="${cx}" y="${y(p.s) + 4.5}" class="tb-n">${txt}</text>`;
      });
      if (!ev.n.length) inner += `<text x="${cx}" y="${y(3) + 10}" class="tb-rest">·</text>`;
      if ((ev.x === 'h' || ev.x === 'p' || ev.x === 'sl') && ev.n[0]) {
        const sym = ev.x === 'sl' ? (i > 0 && ex.events[i - 1].n[0] && ex.events[i - 1].n[0].f > ev.n[0].f ? '\\' : '/') : ev.x;
        inner += `<text x="${(cx + xs[i - 1]) / 2}" y="${y(ev.n[0].s) - 6}" class="tb-tech">${sym}</text>`;
      }
      if (ev.x === '~' || ev.x === 'b~') inner += `<text x="${cx + 10}" y="${y(1) - 6}" class="tb-tech">~~</text>`;
      if (ev.x === 'down') inner += `<text x="${cx}" y="${padT - 18}" class="tb-pick">↓</text>`;
      if (ev.x === 'up') inner += `<text x="${cx}" y="${padT - 18}" class="tb-pick">↑</text>`;
      if (ev.c && ev.c !== lastChord) {
        inner += `<text x="${cx}" y="${padT - 20}" class="tb-chord">${esc(M.CHORDS[ev.c].name.replace(' (al aire)', ''))}</text>`;
        lastChord = ev.c;
      }
      if (ev.x === 'pm') { if (pmOpen == null) pmOpen = cx; } else if (pmOpen != null) {
        g += `<text x="${pmOpen - 6}" y="${padT - 8}" class="tb-pm">P.M.</text><line x1="${pmOpen + 20}" y1="${padT - 12}" x2="${xs[i - 1] + 6}" y2="${padT - 12}" class="tb-pmline"/>`;
        pmOpen = null;
      }
      g += `<g class="tb-ev" id="te-${i}">${inner}</g>`;
    });
    if (pmOpen != null) g += `<text x="${pmOpen - 6}" y="${padT - 8}" class="tb-pm">P.M.</text><line x1="${pmOpen + 20}" y1="${padT - 12}" x2="${xs[xs.length - 1] + 6}" y2="${padT - 12}" class="tb-pmline"/>`;
    return `<div class="tab-scroll"><svg class="tab" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tablatura: ${esc(ex.title || '')}">${g}</svg></div>`;
  }

  /* ---------- Practicador ---------- */
  // Muestra tablatura + mástil + controles de metrónomo. opts: { ex, bpm, title, text, goal, notes, onPlayed, minBpm, trainerTo }
  function practice(container, opts) {
    const ex = typeof opts.ex === 'string' ? D.EX[opts.ex] : opts.ex;
    let bpm = opts.bpm || 70;
    const st = { click: true, guide: true, loop: true, trainer: false };
    const frets = ex.events.flatMap((e) => e.n.map((p) => p.f)).concat(ex.events.filter((e) => e.bt).map((e) => e.bt));
    const fMin = Math.min(...frets);
    const fMax = Math.max(...frets);
    const from = fMin <= 3 ? 0 : fMin - 1;
    const to = Math.max(from + 4, fMax + 1);
    container.innerHTML = `
      <div class="practice">
        ${opts.title ? `<h3 class="pr-title">${esc(opts.title)}</h3>` : ''}
        ${opts.text ? `<p class="pr-text">${opts.text}</p>` : ''}
        <div class="pr-now"><div class="pr-count" aria-live="polite"></div><div class="pr-label">Pulsa ▶ para empezar</div></div>
        <div class="pr-board">${M.fretboard({ from, to, marks: [] })}</div>
        ${tabSVG(ex)}
        ${opts.goal ? `<div class="pr-goal">🎯 ${esc(opts.goal)}</div>` : ''}
        <div class="pr-controls">
          <div class="bpm-box">
            <button class="icon-btn" data-a="bpm-" aria-label="Bajar tempo">−</button>
            <div class="bpm-val"><b>${bpm}</b><span>BPM</span></div>
            <button class="icon-btn" data-a="bpm+" aria-label="Subir tempo">+</button>
          </div>
          <button class="play-btn" data-a="play" aria-label="Reproducir"><span class="pi">▶</span></button>
        </div>
        <div class="chips pr-toggles">
          <button class="chip on" data-t="click">🥁 Click</button>
          <button class="chip on" data-t="guide">🎸 Guitarra guía</button>
          <button class="chip on" data-t="loop">🔁 Repetir</button>
          <button class="chip" data-t="trainer">🚀 +5 BPM por vuelta</button>
        </div>
      </div>`;
    const root = container.querySelector('.practice');
    const board = root.querySelector('.pr-board');
    const label = root.querySelector('.pr-label');
    const count = root.querySelector('.pr-count');
    const scroll = root.querySelector('.tab-scroll');
    const bpmEl = root.querySelector('.bpm-val b');
    const playBtn = root.querySelector('.play-btn');
    let playing = false;
    let loops = 0;

    const describe = (ev) => {
      if (!ev.n.length) return '<span class="muted">silencio</span>';
      if (ev.c) {
        const c = M.CHORDS[ev.c];
        return `<b>${esc(c.name)}</b> <small>${c.playNotes.map((n) => M.label(n.note)).join(' + ')}</small>`;
      }
      const p = ev.n[0];
      const nm = M.noteAt(p.s, p.f, true);
      const nm2 = M.noteAt(p.s, p.f, false);
      const name = nm === nm2 ? M.label(nm) : `${M.label(nm2)} / ${M.short(nm)}`;
      const tech = { h: ' · hammer-on', p: ' · pull-off', sl: ' · slide', b: ` · bend al ${ev.bt}`, '~': ' · vibrato', pm: ' · palm mute' }[ev.x] || '';
      return `<b>${name}</b> <small>cuerda ${p.s}, traste ${p.f}${tech}</small>`;
    };
    const showEvent = (i) => {
      const ev = ex.events[i];
      $$('.tb-ev.on', root).forEach((e) => e.classList.remove('on'));
      const te = root.querySelector(`#te-${i}`);
      if (te) {
        te.classList.add('on');
        const bb = te.getBBox();
        const target = bb.x - scroll.clientWidth / 2;
        scroll.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
      }
      const marks = ev.n.map((p) => ({ s: p.s, f: p.f, kind: 'root', label: M.short(M.noteAt(p.s, p.f, !!(ev.c && M.CHORDS[ev.c].flat))) }));
      if (ev.x === 'b' && ev.bt) marks.push({ s: ev.n[0].s, f: ev.bt, kind: 'ghost', label: '↑' });
      board.innerHTML = M.fretboard({ from, to, marks });
      label.innerHTML = describe(ev);
    };

    const stop = () => {
      playing = false;
      A.Player.stop();
      playBtn.classList.remove('on');
      playBtn.querySelector('.pi').textContent = '▶';
      count.textContent = '';
    };
    const start = () => {
      playing = true;
      playBtn.classList.add('on');
      playBtn.querySelector('.pi').textContent = '■';
      A.Player.play(ex, bpm, {
        click: st.click, audio: st.guide, loop: st.loop,
        bpmStep: st.trainer ? 5 : 0, bpmMax: opts.trainerTo || bpm + 40,
        onCount: (n) => { count.textContent = n; label.textContent = 'Prepárate…'; },
        onEvent: (i) => { count.textContent = ''; showEvent(i); },
        onLoop: () => { loops++; if (opts.onPlayed) opts.onPlayed(loops); },
        onBpm: (b) => { bpm = b; bpmEl.textContent = b; },
        onEnd: () => { stop(); },
      });
    };
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      const t = e.target.closest('[data-t]');
      if (a) {
        const act = a.dataset.a;
        if (act === 'play') { if (playing) stop(); else start(); }
        if (act === 'bpm-' || act === 'bpm+') {
          bpm = Math.max(opts.minBpm || 30, Math.min(240, bpm + (act === 'bpm+' ? 5 : -5)));
          bpmEl.textContent = bpm;
          if (playing) { stop(); start(); }
        }
      }
      if (t) {
        st[t.dataset.t] = !st[t.dataset.t];
        t.classList.toggle('on', st[t.dataset.t]);
        if (playing) { stop(); start(); }
      }
    });
    root.querySelector('.tab-scroll').addEventListener('click', (e) => {
      const g = e.target.closest('.tb-ev');
      if (!g) return;
      const i = +g.id.slice(3);
      const ev = ex.events[i];
      showEvent(i);
      if (ev.c) A.playChord(ev.c); else ev.n.forEach((p) => A.playNote(p.s, p.f));
    });
    return { stop, get bpm() { return bpm; } };
  }

  /* ---------- Avisos y confeti ---------- */
  function toast(html, ms = 2400) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.innerHTML = html;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), ms);
  }
  function confetti(n = 60) {
    if (document.body.classList.contains('calm')) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    const colors = ['#ff6a1a', '#ffd23d', '#3ddc97', '#2ec4ff', '#ff4d6d', '#8f6bff'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = pick(colors);
      p.style.animationDelay = Math.random() * 0.4 + 's';
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3500);
  }
  function modal(html, { onClose, cls = '' } = {}) {
    const m = document.createElement('div');
    m.className = 'modal-wrap';
    m.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true"><button class="modal-x" aria-label="Cerrar">✕</button>${html}</div>`;
    document.body.appendChild(m);
    requestAnimationFrame(() => m.classList.add('show'));
    const close = () => { m.classList.remove('show'); setTimeout(() => m.remove(), 220); if (onClose) onClose(); };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.modal-x')) close(); });
    return { el: m.querySelector('.modal'), close };
  }

  const ICONS = {
    path: '<svg viewBox="0 0 24 24"><path d="M6 20c0-4 4-4 6-8s-2-5 0-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="6" cy="20" r="2.4" fill="currentColor"/><circle cx="12" cy="4" r="2.4" fill="currentColor"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>',
    learn: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>',
    scales: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 6v12M14 6v12" stroke="currentColor" stroke-width="1.6"/><circle cx="5" cy="10" r="1.6" fill="currentColor"/><circle cx="11" cy="14" r="1.6" fill="currentColor"/><circle cx="17" cy="10" r="1.6" fill="currentColor"/></svg>',
    tools: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 12l6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>',
    collection: '<svg viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 13v4M8 21h8l-1-4H9z" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.4 4.6-.1-2.2 2-1.6-2-3.4-2.4.9-1.8-1.1-.4-2.6h-3.9l-.4 2.6-1.8 1.1-2.4-.9-2 3.4 2 1.6-.1 2.2-2 1.6 2 3.4 2.4-.9 1.8 1.1.4 2.6h3.9l.4-2.6 1.8-1.1 2.4.9 2-3.4z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fire: '<svg viewBox="0 0 24 24"><path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 1.5-4s.5 2.5 2.5 2.5C11 8 12 2 12 2z" fill="currentColor"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
  };
  const NODE_ICONS = {
    guitar: '🎸', tab: '📜', hand: '✋', fingers: '🖐️', metro: '⏱️', notes: '🎼', chord: '⚡', pick: '🔻', trophy: '🏆', scale: '🧭', lick: '🔥',
  };

  return { $, $$, esc, pick, shuffle, obi, visual, tabSVG, practice, toast, confetti, modal, ICONS, NODE_ICONS, scaleMarks, guitarSVG };
})();
