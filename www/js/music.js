/* OBI — teoría musical y dibujo del mástil.
   Cuerdas numeradas como en la tablatura: 1 = Mi aguda (la más delgada), 6 = Mi grave. */
window.OBI_MUSIC = (() => {
  const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const LATIN = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  const STD = [64, 59, 55, 50, 45, 40]; // midi de cuerda 1..6 al aire

  let notation = 'both'; // 'us' | 'lat' | 'both'
  const setNotation = (n) => { notation = n; };

  const pc = (name) => {
    let i = SHARP.indexOf(name);
    if (i < 0) i = FLAT.indexOf(name);
    return i;
  };
  const nameOf = (p, flat = false) => (flat ? FLAT : SHARP)[((p % 12) + 12) % 12];
  const latin = (n) => {
    if (!n) return '';
    const base = LATIN[n[0]];
    const acc = n.slice(1).replace('#', '#').replace('b', 'b');
    return base + acc;
  };
  const label = (n, mode = notation) => {
    if (mode === 'us') return n;
    if (mode === 'lat') return latin(n);
    return `${n} · ${latin(n)}`;
  };
  const short = (n, mode = notation) => (mode === 'lat' ? latin(n) : n);
  const midiAt = (s, f, tuning = STD) => tuning[s - 1] + f;
  const noteAt = (s, f, flat = false, tuning = STD) => nameOf(midiAt(s, f, tuning), flat);
  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- Power chords ---------- */
  // id: [nombre visible, nota raíz, cuerda raíz, traste, usa bemoles]
  const PC_DEFS = [
    ['E5', 'E5', 'E', 6, 0],
    ['F5', 'F5', 'F', 6, 1],
    ['G5', 'G5', 'G', 6, 3],
    ['Ab5', 'Ab5', 'Ab', 6, 4],
    ['A5', 'A5', 'A', 6, 5],
    ['A5o', 'A5 (al aire)', 'A', 5, 0],
    ['Bb5', 'Bb5', 'Bb', 5, 1],
    ['B5', 'B5', 'B', 5, 2],
    ['C5', 'C5', 'C', 5, 3],
    ['Db5', 'Db5', 'Db', 5, 4],
    ['D5', 'D5', 'D', 5, 5],
  ];
  const CHORDS = {};
  PC_DEFS.forEach(([id, name, root, s, f]) => {
    const flat = root.includes('b');
    const open = f === 0;
    const notes = [
      { s, f, role: 'root', finger: open ? 0 : 1 },
      { s: s - 1, f: f + 2, role: 'fifth', finger: open ? 1 : 3 },
      { s: s - 2, f: f + 2, role: 'octave', finger: open ? 2 : 4, optional: true },
    ].map((n) => ({ ...n, note: noteAt(n.s, n.f, flat) }));
    CHORDS[id] = {
      id, name, root, flat, string: s, fret: f, notes,
      fifth: notes[1].note,
      playNotes: notes.slice(0, 2),
      fullNotes: notes,
      mutedStrings: [1, 2, 3, 4, 5, 6].filter((x) => !notes.some((n) => n.s === x)),
    };
  });

  /* ---------- Escalas ---------- */
  const SCALE_GROUPS = [
    ['Esenciales', [
      ['pmin', 'Pentatónica menor', [0, 3, 5, 7, 10], 'La reina del rock y el metal. Cinco notas, cero notas "feas". Empieza aquí.'],
      ['pmaj', 'Pentatónica mayor', [0, 2, 4, 7, 9], 'Alegre y country-rock. Misma forma que la menor, empezando en otro lugar.'],
      ['blues', 'Blues (menor)', [0, 3, 5, 6, 7, 10], 'Pentatónica menor + la "blue note" (b5). Ese toque sucio y sabroso.'],
      ['bluesM', 'Blues mayor', [0, 2, 3, 4, 7, 9], 'Pentatónica mayor con la b3 de paso. Muy de rock clásico.'],
      ['major', 'Mayor (Jónica)', [0, 2, 4, 5, 7, 9, 11], 'La escala madre: Do Re Mi Fa Sol La Si. Todo sale de aquí.'],
      ['minor', 'Menor natural (Eólica)', [0, 2, 3, 5, 7, 8, 10], 'Triste, épica, muy usada en metal y baladas.'],
      ['harm', 'Menor armónica', [0, 2, 3, 5, 7, 8, 11], 'Menor con la 7 mayor: suena neoclásica, oscura y dramática.'],
      ['melo', 'Menor melódica', [0, 2, 3, 5, 7, 9, 11], 'Menor con 6 y 7 mayores. Jazzera y elegante.'],
    ]],
    ['Modos griegos', [
      ['ionian', 'Jónico', [0, 2, 4, 5, 7, 9, 11], 'Igual que la mayor. Brillante y estable.'],
      ['dorian', 'Dórico', [0, 2, 3, 5, 7, 9, 10], 'Menor con 6 mayor: funky, rockero, Santana.'],
      ['phrygian', 'Frigio', [0, 1, 3, 5, 7, 8, 10], 'La b2 le da ese aire metalero y oscuro.'],
      ['lydian', 'Lidio', [0, 2, 4, 6, 7, 9, 11], 'Mayor con #4: soñador, flotante, de película.'],
      ['mixo', 'Mixolidio', [0, 2, 4, 5, 7, 9, 10], 'Mayor con b7: rock clásico y blues-rock.'],
      ['aeolian', 'Eólico', [0, 2, 3, 5, 7, 8, 10], 'Igual que la menor natural.'],
      ['locrian', 'Locrio', [0, 1, 3, 5, 6, 8, 10], 'Inestable y tenso. Muy usado en metal extremo.'],
    ]],
    ['Avanzadas', [
      ['phrdom', 'Frigia dominante', [0, 1, 4, 5, 7, 8, 10], 'Quinto modo de la armónica: metal neoclásico y flamenco.'],
      ['lyddom', 'Lidia dominante', [0, 2, 4, 6, 7, 9, 10], 'Mixolidio con #4. Jazz-fusión.'],
      ['altered', 'Alterada', [0, 1, 3, 4, 6, 8, 10], 'Máxima tensión sobre acordes dominantes.'],
      ['dimWH', 'Disminuida (T-S)', [0, 2, 3, 5, 6, 8, 9, 11], 'Simétrica: tono, semitono, tono…'],
      ['dimHW', 'Disminuida (S-T)', [0, 1, 3, 4, 6, 7, 9, 10], 'Simétrica: semitono, tono… tensa y metalera.'],
      ['whole', 'Tonos enteros', [0, 2, 4, 6, 8, 10], 'Todo a un tono. Suena a sueño raro.'],
      ['bebop', 'Bebop dominante', [0, 2, 4, 5, 7, 9, 10, 11], 'Mixolidio con 7 mayor de paso. Jazz puro.'],
      ['chrom', 'Cromática', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'Las 12 notas. Para soltar dedos (hola, 1-2-3-4).'],
    ]],
    ['Exóticas', [
      ['hunmin', 'Húngara menor', [0, 2, 3, 6, 7, 8, 11], 'Gitana y oscura. Dos saltos de tono y medio.'],
      ['dblharm', 'Doble armónica (árabe)', [0, 1, 4, 5, 7, 8, 11], 'Sonido de Medio Oriente. Muy usada en metal.'],
      ['hirajoshi', 'Hirajoshi (japonesa)', [0, 2, 3, 7, 8], 'Pentatónica japonesa, misteriosa.'],
      ['egypt', 'Egipcia', [0, 2, 5, 7, 10], 'Pentatónica suspendida, abierta y antigua.'],
    ]],
  ];
  const SCALES = {};
  SCALE_GROUPS.forEach(([g, list]) => list.forEach(([id, name, iv, desc]) => { SCALES[id] = { id, name, iv, desc, group: g }; }));

  const INTERVAL_NAMES = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
  const INTERVAL_LONG = ['Raíz', '2ª menor', '2ª mayor', '3ª menor', '3ª mayor', '4ª justa', '4ª aum / 5ª dism', '5ª justa', '6ª menor', '6ª mayor', '7ª menor', '7ª mayor'];
  const formula = (iv) => {
    const out = [];
    for (let i = 0; i < iv.length; i++) {
      const step = (i < iv.length - 1 ? iv[i + 1] : 12) - iv[i];
      out.push(step === 1 ? 'S' : step === 2 ? 'T' : step === 3 ? 'T½' : step === 4 ? '2T' : `${step}s`);
    }
    return out.join(' – ');
  };
  const prefersFlat = (root, scaleId) => {
    if (root.includes('b')) return true;
    if (root.includes('#')) return false;
    const flatMinorish = ['pmin', 'blues', 'minor', 'harm', 'phrygian', 'aeolian', 'locrian', 'dorian', 'phrdom', 'hunmin', 'dblharm', 'altered', 'hirajoshi'];
    if (flatMinorish.includes(scaleId) && ['C', 'D', 'F', 'G'].includes(root)) return true;
    if (root === 'F') return true;
    return false;
  };

  /* ---------- SVG: mástil ---------- */
  const INLAYS = [3, 5, 7, 9, 15, 17];
  function fretboard(opts = {}) {
    const from = opts.from ?? 0;
    const to = opts.to ?? 12;
    const marks = opts.marks || [];
    const fw = opts.fretW || 58;
    const sh = opts.stringH || 26;
    const padL = from === 0 ? 40 : 22;
    const padT = 18;
    const padB = opts.noNumbers ? 10 : 26;
    const nFrets = to - from + (from === 0 ? 0 : 1);
    const W = padL + nFrets * fw + (opts.stringNums ? 28 : 12);
    const H = padT + sh * 5 + padB;
    const firstFret = from === 0 ? 1 : from;
    const xOfFret = (f) => {
      if (f === 0) return padL - 20;
      return padL + (f - firstFret) * fw + fw / 2;
    };
    const yOf = (s) => padT + (s - 1) * sh;
    let g = '';
    // madera
    g += `<rect x="${padL}" y="${padT - 8}" width="${nFrets * fw}" height="${sh * 5 + 16}" rx="4" class="fb-wood"/>`;
    // inlays
    for (let f = firstFret; f <= to; f++) {
      const x = xOfFret(f);
      if (f % 12 === 0) {
        g += `<circle cx="${x}" cy="${yOf(2) + sh / 2}" r="5" class="fb-inlay"/><circle cx="${x}" cy="${yOf(4) + sh / 2}" r="5" class="fb-inlay"/>`;
      } else if (INLAYS.includes(f)) {
        g += `<circle cx="${x}" cy="${yOf(3) + sh / 2}" r="5.5" class="fb-inlay"/>`;
      }
    }
    // trastes
    for (let i = 0; i <= nFrets; i++) {
      const x = padL + i * fw;
      const isNut = from === 0 && i === 0;
      g += `<line x1="${x}" y1="${padT - 8}" x2="${x}" y2="${padT + sh * 5 + 8}" class="${isNut ? 'fb-nut' : 'fb-fret'}"/>`;
    }
    // cuerdas
    for (let s = 1; s <= 6; s++) {
      const y = yOf(s);
      g += `<line x1="${padL - (from === 0 ? 30 : 0)}" y1="${y}" x2="${padL + nFrets * fw + 6}" y2="${y}" class="fb-string" style="stroke-width:${0.9 + s * 0.38}"/>`;
    }
    // números de traste
    if (!opts.noNumbers) {
      for (let f = firstFret; f <= to; f++) {
        g += `<text x="${xOfFret(f)}" y="${H - 7}" class="fb-num">${f}</text>`;
      }
    }
    // nombres de cuerdas al aire (opcional)
    if (opts.stringNames) {
      for (let s = 1; s <= 6; s++) {
        g += `<text x="${8}" y="${yOf(s) + 4}" class="fb-sname">${short(nameOf(STD[s - 1]))}</text>`;
      }
    }
    if (opts.stringNums) {
      for (let s = 1; s <= 6; s++) {
        g += `<text x="${W - 4}" y="${yOf(s) + 4}" class="fb-snum">${s}</text>`;
      }
    }
    // marcas
    marks.forEach((m) => {
      const x = xOfFret(m.f);
      const y = yOf(m.s);
      const cls = `fb-mark k-${m.kind || 'note'}${m.cls ? ' ' + m.cls : ''}`;
      if (m.kind === 'x') {
        g += `<text x="${padL - 20}" y="${y + 5}" class="fb-x">×</text>`;
        return;
      }
      const lbl = m.label == null ? '' : String(m.label);
      const r = Math.min(lbl.length > 3 ? 13 : 11.5, sh * 0.46);
      g += `<g class="${cls}" data-s="${m.s}" data-f="${m.f}" id="${m.id || `m-${m.s}-${m.f}`}">`;
      g += `<circle cx="${x}" cy="${y}" r="${r}"/>`;
      if (lbl) g += `<text x="${x}" y="${y + 4}" style="font-size:${Math.min(lbl.length > 2 ? 9 : 11, sh * 0.48)}px">${lbl}</text>`;
      g += '</g>';
    });
    // zonas tocables
    if (opts.tappable) {
      for (let s = 1; s <= 6; s++) {
        for (let f = from; f <= to; f++) {
          const x = f === 0 ? padL - 20 : xOfFret(f);
          g += `<rect class="fb-hit" data-s="${s}" data-f="${f}" x="${x - fw / 2}" y="${yOf(s) - sh / 2}" width="${f === 0 ? 30 : fw}" height="${sh}"/>`;
        }
      }
    }
    return `<svg class="fretboard${opts.cls ? ' ' + opts.cls : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${opts.aria || 'Diagrama del mástil'}">${g}</svg>`;
  }

  // Diagrama compacto de un power chord con sus notas reales
  function chordDiagram(id, opts = {}) {
    const c = CHORDS[id];
    if (!c) return '';
    const from = c.fret === 0 ? 0 : Math.max(1, c.fret - 1);
    const to = from === 0 ? 4 : from + 4;
    const marks = c.fullNotes.map((n) => ({
      s: n.s, f: n.f,
      kind: n.role === 'root' ? 'root' : n.optional ? 'ghost' : 'note',
      label: opts.fingers ? (n.finger || '0') : short(n.note),
    }));
    c.mutedStrings.forEach((s) => marks.push({ s, f: 0, kind: 'x' }));
    return fretboard({ from, to, marks, fretW: opts.fretW || 46, stringH: opts.stringH || 20, cls: 'chord-svg', aria: `Diagrama de ${c.name}` });
  }

  function chordNotesText(id) {
    const c = CHORDS[id];
    return `Raíz ${label(c.root)} + quinta ${label(c.fifth)}`;
  }

  return {
    SHARP, FLAT, STD, CHORDS, SCALES, SCALE_GROUPS, INTERVAL_NAMES, INTERVAL_LONG,
    pc, nameOf, latin, label, short, midiAt, noteAt, freq, formula, prefersFlat,
    fretboard, chordDiagram, chordNotesText, setNotation,
    get notation() { return notation; },
  };
})();
