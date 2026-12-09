/* OBI — motor de audio: guitarra sintetizada (Karplus-Strong), ampli, metrónomo y reproductor de tablaturas.
   Todo se genera en el dispositivo, sin archivos de audio: funciona offline. */
window.OBI_AUDIO = (() => {
  const M = window.OBI_MUSIC;
  let ctx = null;
  let master, cleanBus, driveBus, clickBus;
  let tone = 'clean'; // 'clean' | 'crunch'
  const cache = new Map();

  function setSession(type) {
    // iOS 17+: 'playback' suena aunque el iPhone esté en silencio; 'play-and-record' para el afinador.
    try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* nada */ }
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC({ latencyHint: 'interactive' });
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -10;
      master.ratio.value = 4;
      const out = ctx.createGain();
      out.gain.value = 0.9;
      master.connect(out).connect(ctx.destination);

      cleanBus = ctx.createGain();
      cleanBus.gain.value = 0.8;
      cleanBus.connect(master);

      // Ampli "crunch": saturación suave + filtro de caja
      driveBus = ctx.createGain();
      driveBus.gain.value = 3.2;
      const shaper = ctx.createWaveShaper();
      const n = 2048;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        curve[i] = Math.tanh(x * 4) * 0.8;
      }
      shaper.curve = curve;
      shaper.oversample = '4x';
      const cab = ctx.createBiquadFilter();
      cab.type = 'lowpass';
      cab.frequency.value = 3800;
      const mid = ctx.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 900;
      mid.gain.value = 3;
      const post = ctx.createGain();
      post.gain.value = 0.28;
      driveBus.connect(shaper).connect(mid).connect(cab).connect(post).connect(master);

      clickBus = ctx.createGain();
      clickBus.gain.value = 0.7;
      clickBus.connect(master);
      requestAnimationFrame(pump);
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }

  // Desbloqueo de audio en iOS: primer toque reproduce un buffer en silencio
  let unlocked = false;
  function unlock() {
    if (unlocked) return;
    setSession('playback');
    ensure();
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);
    unlocked = true;
  }
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));

  /* ---------- Cola visual sincronizada con el reloj de audio ---------- */
  let queue = [];
  function at(time, fn) {
    queue.push({ time, fn });
    queue.sort((a, b) => a.time - b.time);
  }
  function pump() {
    if (ctx) {
      const t = ctx.currentTime;
      while (queue.length && queue[0].time <= t + 0.01) {
        const q = queue.shift();
        try { q.fn(); } catch (e) { console.error(e); }
      }
    }
    requestAnimationFrame(pump);
  }
  function clearQueue(tag) { queue = tag ? queue.filter((q) => q.fn.tag !== tag) : []; }

  /* ---------- Cuerda sintetizada ---------- */
  function ksBuffer(midi) {
    const key = midi;
    if (cache.has(key)) return cache.get(key);
    const sr = ctx.sampleRate;
    const f = M.freq(midi);
    const len = Math.floor(sr * 2.6);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const N = Math.max(2, Math.round(sr / f));
    // excitación: ruido filtrado (púa media)
    let last = 0;
    for (let i = 0; i < N; i++) {
      const r = Math.random() * 2 - 1;
      last = last * 0.45 + r * 0.55;
      d[i] = last;
    }
    const decay = midi < 50 ? 0.9965 : midi < 60 ? 0.9958 : 0.9945;
    for (let i = N; i < len; i++) {
      d[i] = decay * 0.5 * (d[i - N] + d[i - N + 1]);
    }
    // normalizar y quitar DC
    let mx = 0;
    let mean = 0;
    for (let i = 0; i < len; i++) mean += d[i];
    mean /= len;
    for (let i = 0; i < len; i++) { d[i] -= mean; mx = Math.max(mx, Math.abs(d[i])); }
    const g = 0.9 / (mx || 1);
    for (let i = 0; i < len; i++) d[i] *= g;
    cache.set(key, buf);
    return buf;
  }

  const live = new Set();
  function track(node, endTime) {
    live.add(node);
    node.onended = () => live.delete(node);
    return node;
  }
  function stopAll() {
    live.forEach((n) => { try { n.stop(); } catch (e) { /* ya terminó */ } });
    live.clear();
  }

  /* opts: dur (s), vel, mute (palm mute), bendTo (semitonos), bendAt (s desde inicio), bendDur,
     vibrato, slideTo (semitonos), slideAt */
  function pluck(midi, when, opts = {}) {
    ensure();
    const t = Math.max(when ?? ctx.currentTime, ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = ksBuffer(midi);
    const g = ctx.createGain();
    const vel = opts.vel ?? 0.8;
    const dur = opts.dur ?? 1.6;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.004);
    if (opts.mute) {
      g.gain.setTargetAtTime(0, t + 0.03, 0.06);
    } else {
      g.gain.setValueAtTime(vel, t + Math.max(0.01, dur - 0.08));
      g.gain.linearRampToValueAtTime(0, t + dur);
    }
    let node = src;
    if (opts.mute) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      lp.Q.value = 0.8;
      src.connect(lp);
      node = lp;
    }
    node.connect(g).connect(tone === 'crunch' ? driveBus : cleanBus);
    const pr = src.playbackRate;
    pr.setValueAtTime(1, t);
    if (opts.bendTo) {
      const bt = t + (opts.bendAt ?? 0.08);
      pr.setValueAtTime(1, bt);
      pr.linearRampToValueAtTime(Math.pow(2, opts.bendTo / 12), bt + (opts.bendDur ?? 0.22));
    }
    if (opts.slideTo) {
      const st = t + (opts.slideAt ?? dur * 0.6);
      pr.setValueAtTime(1, st);
      pr.linearRampToValueAtTime(Math.pow(2, opts.slideTo / 12), st + 0.09);
    }
    if (opts.vibrato) {
      const vt = t + 0.12;
      const base = opts.bendTo ? Math.pow(2, opts.bendTo / 12) : 1;
      const steps = 40;
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i++) curve[i] = base * Math.pow(2, (0.35 * Math.sin(i / steps * Math.PI * 2 * 5)) / 12);
      try { pr.setValueCurveAtTime(curve, vt, Math.max(0.3, dur - 0.2)); } catch (e) { /* algunos navegadores antiguos */ }
    }
    src.start(t);
    src.stop(t + dur + 0.05);
    track(src);
    return src;
  }

  function playPositions(positions, when, opts = {}) {
    ensure();
    const t = when ?? ctx.currentTime + 0.02;
    positions.forEach((p, i) => pluck(M.midiAt(p.s, p.f), t + i * (opts.spread ?? 0.012), opts));
  }

  function playChord(id, when, opts = {}) {
    const c = M.CHORDS[id];
    if (!c) return;
    playPositions(opts.full ? c.fullNotes : c.playNotes, when, { dur: 1.8, vel: 0.75, ...opts });
  }

  function playNote(s, f, opts = {}) {
    ensure();
    pluck(M.midiAt(s, f), ctx.currentTime + 0.01, { dur: 1.4, ...opts });
  }

  function playMidi(midi, opts = {}) {
    ensure();
    pluck(midi, (opts.when ?? ctx.currentTime + 0.01), { dur: 1.6, ...opts });
  }

  // Tono de referencia (afinador)
  function refTone(midi, dur = 2) {
    ensure();
    const t = ctx.currentTime + 0.02;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o2.type = 'sine';
    o.frequency.value = M.freq(midi);
    o2.frequency.value = M.freq(midi) * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.35, t + 0.05);
    g.gain.setValueAtTime(0.35, t + dur - 0.3);
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(cleanBus);
    o.start(t); o2.start(t);
    o.stop(t + dur); o2.stop(t + dur);
    track(o); track(o2);
  }

  /* ---------- Click del metrónomo ---------- */
  let clickSound = 'click';
  function click(when, kind) {
    const t = when;
    const g = ctx.createGain();
    g.connect(clickBus);
    if (clickSound === 'wood') {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(kind === 'accent' ? 1250 : kind === 'sub' ? 700 : 900, t);
      o.frequency.exponentialRampToValueAtTime(300, t + 0.05);
      g.gain.setValueAtTime(kind === 'sub' ? 0.35 : 0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      o.connect(g); o.start(t); o.stop(t + 0.08);
    } else if (clickSound === 'hat') {
      const len = Math.floor(ctx.sampleRate * 0.06);
      const b = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = ctx.createBufferSource();
      s.buffer = b;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = kind === 'accent' ? 5000 : 7000;
      g.gain.value = kind === 'accent' ? 1 : kind === 'sub' ? 0.3 : 0.6;
      s.connect(hp).connect(g); s.start(t);
    } else {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = kind === 'accent' ? 1760 : kind === 'sub' ? 880 : 1320;
      g.gain.setValueAtTime(kind === 'sub' ? 0.12 : kind === 'accent' ? 0.4 : 0.26, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5000;
      o.connect(lp).connect(g); o.start(t); o.stop(t + 0.04);
    }
  }

  /* ---------- Metrónomo ---------- */
  const Metro = {
    bpm: 80, beats: 4, sub: 1, accent: true, running: false,
    trainer: null, // { every: compases, add: bpm, max }
    listeners: new Set(),
    start() {
      ensure();
      this.stop();
      this.running = true;
      this.next = ctx.currentTime + 0.12;
      this.beat = 0; this.subi = 0; this.bar = 0;
      this.timer = setInterval(() => this.tick(), 25);
      this.tick();
    },
    tick() {
      while (this.running && this.next < ctx.currentTime + 0.12) {
        const isBeat = this.subi === 0;
        const kind = isBeat ? (this.beat === 0 && this.accent ? 'accent' : 'beat') : 'sub';
        click(this.next, kind);
        const b = this.beat; const s = this.subi; const bar = this.bar;
        const fn = () => this.listeners.forEach((l) => l(b, s, bar));
        fn.tag = 'metro';
        at(this.next, fn);
        this.next += 60 / this.bpm / this.sub;
        this.subi++;
        if (this.subi >= this.sub) {
          this.subi = 0; this.beat++;
          if (this.beat >= this.beats) {
            this.beat = 0; this.bar++;
            const tr = this.trainer;
            if (tr && this.bar % tr.every === 0 && this.bpm < tr.max) {
              this.bpm = Math.min(tr.max, this.bpm + tr.add);
              const f2 = () => this.listeners.forEach((l) => l(-1, 0, this.bar));
              f2.tag = 'metro';
              at(this.next, f2);
            }
          }
        }
      }
    },
    stop() {
      this.running = false;
      clearInterval(this.timer);
      clearQueue('metro');
    },
  };

  /* ---------- Reproductor de ejercicios (tablatura + click) ---------- */
  // ev: { t: inicio en tiempos, d: duración en tiempos, n: [{s,f}], x: técnica, bt: traste destino del bend }
  const Player = {
    playing: false,
    play(ex, bpm, opts = {}) {
      ensure();
      this.stop();
      this.playing = true;
      this.ex = ex; this.bpm = bpm; this.opts = opts;
      const spb = 60 / bpm;
      const countIn = opts.countIn === false ? 0 : (opts.countBeats || 4);
      let t0 = ctx.currentTime + 0.15;
      // cuenta regresiva
      for (let i = 0; i < countIn; i++) {
        if (opts.click !== false) click(t0 + i * spb, i === 0 ? 'accent' : 'beat');
        const n = countIn - i;
        const fn = () => opts.onCount && opts.onCount(n);
        fn.tag = 'player';
        at(t0 + i * spb, fn);
      }
      t0 += countIn * spb;
      this.loopIndex = 0;
      this.scheduleLoop(t0);
    },
    scheduleLoop(t0) {
      const { ex, bpm, opts } = this;
      const spb = 60 / bpm;
      const total = ex.length;
      // clicks
      if (opts.click !== false) {
        for (let b = 0; b < total; b++) click(t0 + b * spb, b % 4 === 0 ? 'accent' : 'beat');
      }
      let prev = null;
      ex.events.forEach((ev, i) => {
        const t = t0 + ev.t * spb;
        const dur = Math.max(0.12, ev.d * spb * (ev.x === 'pm' ? 0.6 : 0.98));
        if (opts.audio !== false && ev.n.length) {
          if (ev.x === 'sl' && prev) {
            // el deslizamiento lo hace la nota anterior; aquí no se pulsa
          } else {
            const next = ex.events[i + 1];
            ev.n.forEach((p, k) => {
              const o = {
                dur: next && (next.x === 'sl') ? (ev.d + next.d) * spb : dur,
                vel: (ev.x === 'h' || ev.x === 'p') ? 0.5 : (ev.n.length > 1 ? 0.62 : 0.8),
                mute: ev.x === 'pm',
              };
              if (ev.x === 'b' && ev.bt != null) { o.bendTo = ev.bt - p.f; o.bendAt = Math.min(0.1, spb * 0.2); o.bendDur = spb * 0.35; }
              if (ev.x === 'b~' && ev.bt != null) { o.bendTo = ev.bt - p.f; o.bendAt = 0.06; o.bendDur = spb * 0.3; o.vibrato = true; }
              if (ev.x === '~') o.vibrato = true;
              if (next && next.x === 'sl' && next.n[0]) { o.slideTo = next.n[0].f - p.f; o.slideAt = ev.d * spb - 0.05; }
              pluck(M.midiAt(p.s, p.f), t + k * 0.01, o);
            });
          }
        }
        const fn = () => opts.onEvent && opts.onEvent(i, this.loopIndex);
        fn.tag = 'player';
        at(t, fn);
        prev = ev;
      });
      const tEnd = t0 + total * spb;
      const endFn = () => {
        if (!this.playing) return;
        this.loopIndex++;
        if (opts.onLoop) opts.onLoop(this.loopIndex);
        if (opts.loop) {
          if (opts.bpmStep && opts.bpmMax && this.bpm < opts.bpmMax) {
            this.bpm = Math.min(opts.bpmMax, this.bpm + opts.bpmStep);
            if (opts.onBpm) opts.onBpm(this.bpm);
          }
        } else {
          this.playing = false;
          if (opts.onEnd) opts.onEnd();
        }
      };
      endFn.tag = 'player';
      at(tEnd - 0.02, endFn);
      if (opts.loop) {
        // programa la siguiente vuelta un poco antes de que termine esta
        clearTimeout(this.loopTimer);
        this.loopTimer = setTimeout(() => {
          if (this.playing) this.scheduleLoop(tEnd);
        }, Math.max(0, (tEnd - ctx.currentTime - 0.35) * 1000));
      }
    },
    stop() {
      this.playing = false;
      clearTimeout(this.loopTimer);
      clearQueue('player');
      stopAll();
    },
  };

  return {
    ensure, unlock, setSession, at, pluck, playChord, playNote, playMidi, playPositions, refTone, click,
    Metro, Player, stopAll,
    get ctx() { return ctx; },
    set tone(v) { tone = v; }, get tone() { return tone; },
    set clickSound(v) { clickSound = v; }, get clickSound() { return clickSound; },
  };
})();
