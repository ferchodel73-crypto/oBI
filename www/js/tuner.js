/* OBI — afinador por micrófono (autocorrelación con interpolación parabólica). */
window.OBI_TUNER = (() => {
  const A = window.OBI_AUDIO;
  let stream = null;
  let analyser = null;
  let source = null;
  let raf = 0;
  let buf = null;
  const hist = [];

  function supported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  }

  async function permissionState() {
    try {
      if (!navigator.permissions) return 'unknown';
      const p = await navigator.permissions.query({ name: 'microphone' });
      return p.state; // granted | denied | prompt
    } catch (e) { return 'unknown'; }
  }

  function autoCorrelate(raw, srRaw) {
    // diezmado x2 para que el cálculo sea liviano en teléfonos
    const b = new Float32Array(raw.length >> 1);
    for (let i = 0; i < b.length; i++) b[i] = (raw[2 * i] + raw[2 * i + 1]) * 0.5;
    const sr = srRaw / 2;
    const SIZE = b.length;
    let rms = 0;
    for (let i = 0; i < SIZE; i++) rms += b[i] * b[i];
    rms = Math.sqrt(rms / SIZE);
    if (rms < 0.008) return { f: -1, rms };
    // recorta silencios de los bordes
    let r1 = 0; let r2 = SIZE - 1;
    const th = 0.2;
    for (let i = 0; i < SIZE / 2; i++) if (Math.abs(b[i]) < th) { r1 = i; break; }
    for (let i = 1; i < SIZE / 2; i++) if (Math.abs(b[SIZE - i]) < th) { r2 = SIZE - i; break; }
    const x = b.slice(r1, r2);
    const n = x.length;
    const minLag = Math.floor(sr / 1100);
    const maxLag = Math.min(n - 1, Math.floor(sr / 60));
    const c = new Float32Array(maxLag + 1);
    for (let lag = 0; lag <= maxLag; lag++) {
      let s = 0;
      for (let i = 0; i < n - lag; i++) s += x[i] * x[i + lag];
      c[lag] = s;
    }
    let d = 0;
    while (d < maxLag && c[d] > c[d + 1]) d++;
    d = Math.max(d, minLag);
    let maxv = -1; let T0 = -1;
    for (let i = d; i <= maxLag; i++) if (c[i] > maxv) { maxv = c[i]; T0 = i; }
    if (T0 <= 0 || maxv < c[0] * 0.3) return { f: -1, rms };
    const x1 = c[T0 - 1] ?? c[T0]; const x2 = c[T0]; const x3 = c[T0 + 1] ?? c[T0];
    const a = (x1 + x3 - 2 * x2) / 2; const bb = (x3 - x1) / 2;
    const T = a ? T0 - bb / (2 * a) : T0;
    return { f: sr / T, rms };
  }

  async function start(onData) {
    if (!supported()) {
      const e = new Error('insecure');
      e.name = window.isSecureContext === false ? 'InsecureContext' : 'NotSupported';
      throw e;
    }
    A.setSession('play-and-record');
    const ctx = A.ensure();
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    if (ctx.state !== 'running') await ctx.resume();
    source = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 4096;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 55;
    source.connect(hp).connect(analyser);
    buf = new Float32Array(analyser.fftSize);
    hist.length = 0;
    let frame = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (frame++ % 2) return; // ~30 fps es suficiente
      analyser.getFloatTimeDomainData(buf);
      const { f, rms } = autoCorrelate(buf, ctx.sampleRate);
      if (f > 0) {
        hist.push(f);
        if (hist.length > 5) hist.shift();
        const sorted = [...hist].sort((p, q) => p - q);
        const med = sorted[Math.floor(sorted.length / 2)];
        const midiF = 69 + 12 * Math.log2(med / 440);
        const midi = Math.round(midiF);
        const cents = Math.round((midiF - midi) * 100);
        onData({ freq: med, midi, cents, rms });
      } else {
        if (hist.length) hist.shift();
        onData({ freq: -1, rms });
      }
    };
    loop();
  }

  function stop() {
    cancelAnimationFrame(raf);
    if (source) try { source.disconnect(); } catch (e) { /* nada */ }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; source = null; analyser = null;
    A.setSession('playback');
  }

  const TUNINGS = [
    { id: 'std', name: 'Estándar', notes: [64, 59, 55, 50, 45, 40] },
    { id: 'dropd', name: 'Drop D', notes: [64, 59, 55, 50, 45, 38] },
    { id: 'eb', name: 'Medio tono abajo (Eb)', notes: [63, 58, 54, 49, 44, 39] },
    { id: 'dstd', name: 'Un tono abajo (D)', notes: [62, 57, 53, 48, 43, 38] },
    { id: 'dropc', name: 'Drop C', notes: [62, 57, 53, 48, 43, 36] },
    { id: 'dropb', name: 'Drop B', notes: [61, 56, 52, 47, 42, 35] },
  ];

  return { start, stop, supported, permissionState, TUNINGS, get active() { return !!stream; } };
})();
