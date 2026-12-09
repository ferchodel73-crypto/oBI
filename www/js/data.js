/* OBI — contenido: ejercicios, ruta de aprendizaje, canciones, técnicas y licks.
   Las canciones se enseñan solo con su progresión de power chords (versión simplificada),
   sin letras ni tablaturas de riffs: para escuchar el original hay un botón a YouTube. */
window.OBI_DATA = (() => {
  const CH = window.OBI_MUSIC.CHORDS;

  /* ---------- Constructores de ejercicios ---------- */
  const N = (s, f, d = 1, x, bt) => ({ n: [{ s, f }], d, x, bt });
  const C = (id, d = 1, x) => ({ c: id, n: CH[id].playNotes.map((p) => ({ s: p.s, f: p.f })), d, x });
  const R = (d = 1) => ({ n: [], d });
  const rep = (arr, k) => Array.from({ length: k }, () => arr).flat();
  function build(list, title) {
    let t = 0;
    const events = list.map((e) => { const o = { ...e, t }; t += e.d; return o; });
    return { title, events, length: Math.ceil(t - 1e-6) };
  }
  const chordsEach = (ids, d, x, k = 1) => ids.flatMap((id) => rep([C(id, d, x)], k));

  const EX = {};
  EX.crom6 = build(rep([1, 2, 3, 4].map((f) => N(6, f)), 2), '1-2-3-4 en la 6ª cuerda');
  EX.cromAll = build([6, 5, 4, 3, 2, 1].flatMap((s) => [1, 2, 3, 4].map((f) => N(s, f))), '1-2-3-4 en todas las cuerdas');
  EX.cromUD = build([
    ...[6, 5, 4, 3, 2, 1].flatMap((s) => [1, 2, 3, 4].map((f) => N(s, f, 0.5))),
    ...[1, 2, 3, 4, 5, 6].flatMap((s) => [4, 3, 2, 1].map((f) => N(s, f, 0.5))),
  ], 'Ida y vuelta (corcheas)');
  EX.cromShift = build([1, 2, 3, 4, 5].flatMap((p) => [6, 5, 4].flatMap((s) => [0, 1, 2, 3].map((k) => N(s, p + k, 0.5)))), '1-2-3-4 subiendo de traste');
  EX.str6 = build([N(6, 0), N(6, 1), N(6, 3), N(6, 5), N(6, 7), N(6, 8), N(6, 10), N(6, 12)], 'Notas naturales de la 6ª cuerda');
  EX.str5 = build([N(5, 0), N(5, 2), N(5, 3), N(5, 5), N(5, 7), N(5, 8), N(5, 10), N(5, 12)], 'Notas naturales de la 5ª cuerda');
  EX.pcG = build(chordsEach(['G5'], 1, null, 8), 'G5 a negras');
  EX.pcGAF = build(chordsEach(['G5', 'A5', 'F5', 'G5'], 1, null, 2), 'G5 – A5 – F5 – G5');
  EX.pcEGA = build(chordsEach(['E5', 'G5', 'A5', 'G5'], 1, null, 2), 'E5 – G5 – A5 – G5');
  EX.pc5 = build(chordsEach(['D5', 'C5', 'B5', 'A5o'], 1, null, 2), 'D5 – C5 – B5 – A5');
  EX.pcADE = build(chordsEach(['A5o', 'D5', 'E5', 'D5'], 1, null, 2), 'A5 – D5 – E5 – D5');
  EX.pcJump = build(chordsEach(['E5', 'A5o', 'G5', 'C5', 'A5', 'D5'], 1, null, 2), 'Saltos entre 6ª y 5ª');
  EX.down8 = build([...rep([C('E5', 0.5, 'down')], 8), ...rep([C('A5o', 0.5, 'down')], 8)], 'Downpicking a corcheas');
  EX.pm8 = build([...rep([C('E5', 0.5, 'pm')], 6), C('G5', 1), ...rep([C('E5', 0.5, 'pm')], 6), C('A5', 1)], 'Palm mute + acentos');
  EX.pmMix = build([...rep([N(6, 0, 0.5, 'pm')], 6), C('G5', 0.5), C('A5', 0.5), ...rep([N(6, 0, 0.5, 'pm')], 4), C('D5', 1), C('C5', 1)], 'Chugs con cambios');
  EX.pcFlat = build(chordsEach(['F5', 'Bb5', 'Ab5', 'Db5'], 1, null, 2), 'F5 – Bb5 – Ab5 – Db5');
  EX.pcCGF = build(chordsEach(['C5', 'G5', 'F5', 'G5'], 1, null, 2), 'C5 – G5 – F5 – G5');
  const PENTA = [[6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8]];
  EX.penta = build([...PENTA.map(([s, f]) => N(s, f, 0.5)), ...[...PENTA].reverse().map(([s, f]) => N(s, f, 0.5))], 'Pentatónica de La menor (caja 1)');
  EX.lick1 = build([N(3, 7, 0.5), N(2, 5, 0.5), N(2, 8, 0.5), N(1, 5, 2.5), R(0)], 'Lick 1: El saludo');
  EX.lick2 = build([N(3, 5, 0.5), N(3, 7, 0.5, 'h'), N(3, 5, 0.5, 'p'), N(4, 7, 0.5), N(4, 5, 0.5), N(4, 7, 0.5, 'h'), N(5, 7, 2)], 'Lick 2: Martillo y tirón');
  EX.lick3 = build([N(3, 5, 0.5), N(3, 7, 0.5, 'sl'), N(2, 5, 0.5), N(2, 8, 0.5), N(1, 5, 0.5), N(1, 8, 0.5), N(1, 10, 0.5, 'sl'), N(1, 8, 0.5), N(1, 5, 2)], 'Lick 3: Deslizando');
  EX.lick4 = build([N(2, 8, 0.5), N(2, 5, 0.5), N(3, 7, 1, 'b', 9), N(2, 5, 0.5), N(3, 7, 0.5), N(4, 7, 2, '~')], 'Lick 4: Bend y vibrato');
  EX.lick5 = build([N(1, 5, 0.5), N(2, 8, 0.5), N(2, 5, 0.5), N(3, 7, 0.5), N(3, 5, 0.5), N(4, 7, 0.5), N(4, 5, 0.5), N(5, 7, 0.5), N(5, 5, 0.5), N(6, 8, 0.5), N(6, 5, 2, '~')], 'Lick 5: Bajada en cascada');
  // Técnicas
  EX.altPick = build([1, 2, 3, 4].flatMap((f) => rep([N(1, f + 4, 0.25, null)], 4)).map((e, i) => ({ ...e, x: i % 2 ? 'up' : 'down' })), 'Púa alternada');
  EX.hammer = build(rep([N(3, 5, 1), N(3, 7, 1, 'h')], 4), 'Hammer-on 5h7');
  EX.pull = build(rep([N(3, 7, 1), N(3, 5, 1, 'p')], 4), 'Pull-off 7p5');
  EX.slide = build(rep([N(3, 5, 1), N(3, 7, 1, 'sl'), N(3, 5, 1, 'sl'), R(1)], 2), 'Slide 5/7/5');
  EX.bend = build(rep([N(2, 5, 1), N(3, 7, 2, 'b', 9), R(1)], 2), 'Bend de tono completo (compáralo con el Mi)');
  EX.vibrato = build(rep([N(2, 8, 2, '~'), N(1, 5, 2, '~')], 2), 'Vibrato');
  EX.gallop = build(rep([N(6, 0, 0.5, 'pm'), N(6, 0, 0.25, 'pm'), N(6, 0, 0.25, 'pm')], 6).concat([C('G5', 1), C('A5', 1)]), 'Galope (gallop)');
  EX.muting = build(rep([C('E5', 0.5), R(0.5)], 4).concat(rep([C('G5', 0.5), R(0.5)], 4)), 'Cortar el sonido (staccato)');

  /* ---------- Ruta de aprendizaje ---------- */
  const fb = (from, to, marks, extra = {}) => ({ k: 'fb', from, to, marks, ...extra });

  const UNITS = [
    {
      id: 'u1', title: 'Hola, guitarra', sub: 'Partes, cuerdas y cómo agarrarla', color: '#ff6a1a',
      lessons: [
        {
          id: 'u1l1', title: 'Conoce tu guitarra', icon: 'guitar',
          steps: [
            { t: 'info', title: 'Esto es una guitarra (sí, en serio)', v: { k: 'guitar' },
              text: 'Arriba está el <b>clavijero</b> (las clavijas afinan). Luego la <b>cejuela</b>, el <b>mástil</b> con sus <b>trastes</b> (las rayitas de metal) y el <b>cuerpo</b>, donde la púa hace la magia.' },
            { t: 'info', title: 'Seis cuerdas, seis nombres', v: { k: 'strings' },
              text: 'Las cuerdas se cuentan desde la más <b>delgada</b> (1) hasta la más <b>gruesa</b> (6). Al aire suenan: <b>Mi · Si · Sol · Re · La · Mi</b> (E B G D A E).<br><br>Truco para la 6 → 1: <i>"<b>M</b>i <b>L</b>oro <b>R</b>eal <b>S</b>e <b>S</b>ienta <b>M</b>ejor"</i>.' },
            { t: 'quiz', q: '¿Cuál es la cuerda número 6?', v: { k: 'strings' },
              o: ['La más gruesa', 'La más delgada', 'La del medio', 'La que está más cerca de tu cara (siempre)'], a: 0,
              hint: 'La 1 es la más fina y aguda. La 6 está en el otro extremo.', why: 'La cuerda 6 es la más gruesa: el Mi grave.' },
            { t: 'quiz', q: '¿Qué nota suena la 5ª cuerda al aire?', v: { k: 'strings' },
              o: ['A · La', 'E · Mi', 'D · Re', 'G · Sol'], a: 0,
              hint: 'Mi, La, Re, Sol, Si, Mi… contando desde la 6.', why: 'De la 6 a la 1: Mi, La, Re, Sol, Si, Mi. La 5ª es La (A).' },
            { t: 'quiz', q: '¿Para qué sirven las clavijas?', v: { k: 'guitar' },
              o: ['Para afinar las cuerdas', 'Para colgar llaveros', 'Para cambiar de traste', 'Para subir el volumen'], a: 0,
              hint: 'Giran y tensan la cuerda…', why: 'Las clavijas tensan o sueltan la cuerda: así se afina.' },
          ],
        },
        {
          id: 'u1l2', title: 'Leer tablatura', icon: 'tab',
          steps: [
            { t: 'info', title: 'La tablatura: el mapa del guitarrista', v: { k: 'tab', ex: 'str6' },
              text: 'Son 6 líneas, una por cuerda. <b>Arriba va la cuerda 1</b> (la delgada) y abajo la 6. El número te dice <b>qué traste pisar</b>. Un <b>0</b> significa "cuerda al aire".' },
            { t: 'quiz', q: 'En la tablatura, un 3 en la línea de abajo significa…', v: { k: 'tab', ex: 'pcG' },
              o: ['Traste 3 de la 6ª cuerda', 'Tocar 3 veces', 'Traste 3 de la 1ª cuerda', 'Usar el dedo 3 sí o sí'], a: 0,
              hint: 'La línea de abajo es la cuerda más gruesa.', why: 'La línea inferior es la cuerda 6, y el número es el traste.' },
            { t: 'quiz', q: '¿Qué significa un 0 en la tablatura?', v: null,
              o: ['Cuerda al aire (sin pisar)', 'Silencio', 'No tocar esa cuerda', 'Error de imprenta'], a: 0,
              hint: 'Traste "cero" = no pisas ningún traste.', why: '0 es cuerda al aire: la tocas sin pisar nada.' },
          ],
        },
        {
          id: 'u1l3', title: 'Mano y púa', icon: 'hand',
          steps: [
            { t: 'info', title: 'Tus dedos tienen número', v: { k: 'hand' },
              text: 'En la mano que pisa: <b>1 = índice, 2 = medio, 3 = anular, 4 = meñique</b>. El pulgar va detrás del mástil, relajado, como si sostuvieras un sándwich delicado.' },
            { t: 'info', title: 'La púa', v: { k: 'pick' },
              text: 'Tómala entre el pulgar y el costado del índice, dejando salir solo la puntita. Si la púa sale volando, tranqui: le pasa a todo el mundo.' },
            { t: 'info', title: 'Dónde pisar', v: fb(0, 4, [[6, 1, '1', 'root']]),
              text: 'Pisa <b>justo antes del traste metálico</b>, no encima ni en la mitad. Menos fuerza y mejor sonido. Magia barata.' },
            { t: 'quiz', q: '¿Qué dedo es el número 3?', v: { k: 'hand' },
              o: ['Anular', 'Medio', 'Meñique', 'Pulgar'], a: 0,
              hint: 'Cuenta desde el índice: 1, 2, 3…', why: 'Índice 1, medio 2, anular 3, meñique 4.' },
          ],
        },
      ],
    },
    {
      id: 'u2', title: 'Soltando dedos', sub: 'El clásico 1-2-3-4 y el metrónomo', color: '#ffb020',
      lessons: [
        {
          id: 'u2l1', title: 'El 1-2-3-4', icon: 'fingers',
          steps: [
            { t: 'info', title: 'El ejercicio que todos hicieron', v: fb(0, 5, [[6, 1, '1', 'root'], [6, 2, '2'], [6, 3, '3'], [6, 4, '4']]),
              text: 'Un dedo por traste: dedo 1 en el traste 1, dedo 2 en el 2… Toca cada nota una vez. Aburrido, sí. Efectivo, mucho.' },
            { t: 'practice', title: 'Solo la 6ª cuerda', ex: 'crom6', bpm: 60,
              text: 'Activa el metrónomo y toca una nota por click. No corras: lento y limpio le gana a rápido y sucio.', goal: 'Tócalo 2 vueltas seguidas sin parar' },
          ],
        },
        {
          id: 'u2l2', title: 'Cuerda por cuerda', icon: 'fingers',
          steps: [
            { t: 'info', title: 'Ahora en las 6 cuerdas', v: { k: 'tab', ex: 'cromAll' },
              text: 'Haces 1-2-3-4 en la 6ª, saltas a la 5ª y repites, hasta llegar a la 1ª. Deja los dedos cerca del mástil, sin levantarlos como si quemara.' },
            { t: 'practice', title: '1-2-3-4 en todas', ex: 'cromAll', bpm: 60, goal: 'Una vuelta completa sin perder el click' },
          ],
        },
        {
          id: 'u2l3', title: 'El metrónomo', icon: 'metro',
          steps: [
            { t: 'info', title: '¿Qué son los BPM?', v: { k: 'metro' },
              text: '<b>BPM</b> = golpes por minuto. A 60 BPM hay un click por segundo. El metrónomo es tu baterista personal: nunca se cansa y nunca te deja ganar.' },
            { t: 'quiz', q: 'Si subes de 60 a 120 BPM, el click va…', v: { k: 'metro' },
              o: ['El doble de rápido', 'La mitad de rápido', 'Igual, pero más fuerte', 'Hacia atrás'], a: 0,
              hint: '120 es 60 × 2.', why: 'El doble de BPM es el doble de clicks por minuto.' },
            { t: 'info', title: 'Cuenta en voz alta', v: { k: 'metro' },
              text: 'Cuenta <b>1 - 2 - 3 - 4</b> con el click. El <b>1</b> suena distinto (acento): es el inicio de cada compás.' },
            { t: 'practice', title: 'Ida y vuelta', ex: 'cromUD', bpm: 60,
              text: 'Ahora dos notas por click (corcheas): "1-y-2-y-3-y-4-y". Subes por las cuerdas con 1-2-3-4 y bajas con 4-3-2-1.', goal: 'Completo y parejito' },
          ],
        },
        {
          id: 'u2l4', title: 'Subiendo el mástil', icon: 'fingers',
          steps: [
            { t: 'practice', title: '1-2-3-4 en movimiento', ex: 'cromShift', bpm: 70,
              text: 'Haces el ejercicio en las cuerdas 6, 5 y 4, y luego mueves la mano un traste más arriba. Así recorres el mástil.', goal: 'Hasta el traste 8 sin enredarte' },
          ],
        },
      ],
    },
    {
      id: 'u3', title: 'Mapa del mástil', sub: 'Las notas reales de las cuerdas 6 y 5', color: '#3ddc97',
      lessons: [
        {
          id: 'u3l1', title: 'La 6ª cuerda', icon: 'notes',
          steps: [
            { t: 'info', title: 'Notas naturales en la 6ª', v: fb(0, 12, [[6, 0, 'E', 'root'], [6, 1, 'F'], [6, 3, 'G'], [6, 5, 'A'], [6, 7, 'B'], [6, 8, 'C'], [6, 10, 'D'], [6, 12, 'E', 'root']], { names: true }),
              text: 'Al aire es <b>Mi (E)</b>. Traste 1: <b>Fa</b>. Traste 3: <b>Sol</b>. Traste 5: <b>La</b>. Traste 7: <b>Si</b>. Traste 8: <b>Do</b>. Traste 10: <b>Re</b>. Y en el 12 vuelve a ser <b>Mi</b>, una octava más aguda.' },
            { t: 'practice', title: 'Tócalas diciendo su nombre', ex: 'str6', bpm: 60, goal: 'Dila en voz alta mientras la tocas', notes: true },
            { t: 'quiz', q: '¿Qué nota es el traste 3 de la 6ª cuerda?', v: fb(0, 5, [[6, 3, '?', 'root']]),
              o: ['G · Sol', 'A · La', 'F · Fa', 'C · Do'], a: 0, hint: 'Mi (0), Fa (1)… y en el 3?', why: 'Traste 3 de la 6ª cuerda = Sol (G).' },
            { t: 'quiz', q: '¿Y el traste 5 de la 6ª cuerda?', v: fb(3, 7, [[6, 5, '?', 'root']]),
              o: ['A · La', 'B · Si', 'G · Sol', 'D · Re'], a: 0, hint: 'Es la misma nota que la 5ª cuerda al aire.', why: 'Traste 5 de la 6ª = La (A), igual que la 5ª cuerda al aire.' },
          ],
        },
        {
          id: 'u3l2', title: 'La 5ª cuerda', icon: 'notes',
          steps: [
            { t: 'info', title: 'Notas naturales en la 5ª', v: fb(0, 12, [[5, 0, 'A', 'root'], [5, 2, 'B'], [5, 3, 'C'], [5, 5, 'D'], [5, 7, 'E'], [5, 8, 'F'], [5, 10, 'G'], [5, 12, 'A', 'root']], { names: true }),
              text: 'Al aire es <b>La (A)</b>. Traste 2: <b>Si</b>. Traste 3: <b>Do</b>. Traste 5: <b>Re</b>. Traste 7: <b>Mi</b>. Traste 8: <b>Fa</b>. Traste 10: <b>Sol</b>. Traste 12: <b>La</b> otra vez.' },
            { t: 'practice', title: 'Recórrela', ex: 'str5', bpm: 60, goal: 'Nombra cada nota', notes: true },
            { t: 'quiz', q: '¿Qué nota es el traste 3 de la 5ª cuerda?', v: fb(0, 5, [[5, 3, '?', 'root']]),
              o: ['C · Do', 'D · Re', 'B · Si', 'G · Sol'], a: 0, hint: 'La (0), Si (2)…', why: 'Traste 3 de la 5ª = Do (C).' },
          ],
        },
        {
          id: 'u3l3', title: 'Sostenidos y bemoles', icon: 'notes',
          steps: [
            { t: 'info', title: 'Las notas "del medio"', v: fb(0, 5, [[6, 1, 'F', 'root'], [6, 2, 'F#'], [6, 3, 'G', 'root']]),
              text: 'Entre Fa y Sol hay un traste: <b>Fa#</b> (sostenido) o <b>Solb</b> (bemol). Es la misma nota con dos nombres. Cada traste = <b>medio tono</b>.' },
            { t: 'info', title: 'Las dos excepciones', v: fb(0, 9, [[6, 0, 'E', 'root'], [6, 1, 'F', 'root'], [6, 7, 'B', 'root'], [6, 8, 'C', 'root']]),
              text: 'Entre <b>Mi-Fa</b> y entre <b>Si-Do</b> no hay nota intermedia: están pegadas, a un solo traste.' },
            { t: 'quiz', q: '¿Qué nota hay entre Sol (G) y La (A)?', v: fb(2, 6, [[6, 3, 'G'], [6, 4, '?', 'root'], [6, 5, 'A']]),
              o: ['G# / Ab', 'F#', 'No hay ninguna', 'B'], a: 0, hint: 'Sol sostenido o La bemol…', why: 'Entre G y A está G#, que también se llama Ab.' },
            { t: 'quiz', q: '¿Entre qué notas NO hay sostenido?', v: null,
              o: ['Mi-Fa y Si-Do', 'Do-Re y Sol-La', 'La-Si y Re-Mi', 'Entre todas hay'], a: 0, hint: 'Las dos parejas "pegadas".', why: 'Mi-Fa y Si-Do están a medio tono: no hay nada entre ellas.' },
          ],
        },
      ],
    },
    {
      id: 'u4', title: 'Power chords I', sub: 'Acordes quintas en la 6ª cuerda', color: '#ff4d6d',
      lessons: [
        {
          id: 'u4l1', title: 'Tu primer power chord', icon: 'chord', reward: { chords: ['G5'] },
          steps: [
            { t: 'info', title: '¿Qué es un power chord?', v: { k: 'chord', id: 'G5' },
              text: 'Dos notas: la <b>raíz</b> (le da el nombre) y su <b>quinta</b>. Sin tercera, así que no es ni mayor ni menor: es puro poder. El "5" del nombre viene de ahí.' },
            { t: 'chord', id: 'G5', text: 'Dedo 1 en el traste 3 de la 6ª cuerda (<b>Sol</b>). Dedo 3 en el traste 5 de la 5ª cuerda (<b>Re</b>). Opcional: dedo 4 en el traste 5 de la 4ª (<b>Sol</b> otra vez, una octava arriba). Las demás cuerdas, silenciadas.' },
            { t: 'practice', title: 'G5 a negras', ex: 'pcG', bpm: 70, goal: 'Que suenen solo esas cuerdas' },
          ],
        },
        {
          id: 'u4l2', title: 'A5 y F5', icon: 'chord', reward: { chords: ['A5', 'F5'] },
          steps: [
            { t: 'info', title: 'La forma se mueve', v: fb(0, 8, [[6, 1, 'F', 'root'], [5, 3, 'C'], [6, 3, 'G', 'root'], [5, 5, 'D'], [6, 5, 'A', 'root'], [5, 7, 'E']]),
              text: 'Lo mejor del power chord: <b>la forma es siempre la misma</b>. La mueves a otro traste y cambia el nombre según la nota de la 6ª cuerda.' },
            { t: 'chord', id: 'A5', text: 'Raíz en el traste 5 (<b>La</b>) y quinta en el traste 7 de la 5ª (<b>Mi</b>).' },
            { t: 'chord', id: 'F5', text: 'Raíz en el traste 1 (<b>Fa</b>) y quinta en el traste 3 de la 5ª (<b>Do</b>). Abre un poco la mano: es el traste más ancho.' },
            { t: 'practice', title: 'G5 – A5 – F5 – G5', ex: 'pcGAF', bpm: 70, goal: 'Cambia sin detener el ritmo' },
          ],
        },
        {
          id: 'u4l3', title: 'E5 al aire', icon: 'chord', reward: { chords: ['E5'] },
          steps: [
            { t: 'chord', id: 'E5', text: 'El más fácil del universo: 6ª cuerda <b>al aire (Mi)</b> + traste 2 de la 5ª (<b>Si</b>). Opcional: traste 2 de la 4ª (<b>Mi</b> octava).' },
            { t: 'quiz', q: 'En E5, ¿cuál es la quinta?', v: { k: 'chord', id: 'E5' },
              o: ['B · Si', 'G · Sol', 'A · La', 'E · Mi'], a: 0, hint: 'Mira la nota del traste 2 de la 5ª cuerda.', why: 'E5 = Mi + Si. La quinta de Mi es Si (B).' },
            { t: 'practice', title: 'E5 – G5 – A5 – G5', ex: 'pcEGA', bpm: 75, goal: 'Suena a rock. Porque lo es.' },
          ],
        },
        {
          id: 'u4test', title: 'Prueba: 6ª cuerda', icon: 'trophy', test: true, reward: { songs: ['yrgm'] },
          steps: [
            { t: 'quiz', q: '¿Qué power chord es este?', v: { k: 'chord', id: 'G5' }, o: ['G5', 'A5', 'F5', 'E5'], a: 0, hint: 'La raíz está en el traste 3 de la 6ª cuerda: ¿qué nota era?', why: 'Raíz en el traste 3 de la 6ª = Sol → G5.' },
            { t: 'quiz', q: '¿Y este?', v: { k: 'chord', id: 'A5' }, o: ['A5', 'B5', 'G5', 'D5'], a: 0, hint: 'Traste 5 de la 6ª cuerda = la 5ª al aire.', why: 'Traste 5 de la 6ª = La → A5.' },
            { t: 'quiz', q: '¿Cuál es el dibujo de F5?', o: [{ chord: 'F5' }, { chord: 'G5' }, { chord: 'E5' }, { chord: 'A5' }], a: 0, hint: 'Fa está pegado al Mi: traste 1.', why: 'F5 tiene la raíz en el traste 1 de la 6ª (Fa).', teach: { k: 'chord', id: 'F5' } },
            { t: 'quiz', q: '¿Qué notas reales suenan en A5?', v: { k: 'chord', id: 'A5' }, o: ['La + Mi', 'La + Re', 'Sol + Re', 'Mi + Si'], a: 0, hint: 'La quinta de La…', why: 'A5 = La (raíz) + Mi (quinta).' },
          ],
        },
      ],
    },
    {
      id: 'u5', title: 'Power chords II', sub: 'La misma forma en la 5ª cuerda', color: '#8f6bff',
      lessons: [
        {
          id: 'u5l1', title: 'Mismo dibujo, otra cuerda', icon: 'chord', reward: { chords: ['D5', 'C5'] },
          steps: [
            { t: 'info', title: 'Baja una cuerda', v: fb(2, 8, [[5, 3, 'C', 'root'], [4, 5, 'G'], [5, 5, 'D', 'root'], [4, 7, 'A']]),
              text: 'Pon la raíz en la <b>5ª cuerda</b> y la quinta en la 4ª, dos trastes más arriba. Ahora el nombre lo da la nota de la 5ª cuerda.' },
            { t: 'chord', id: 'D5', text: 'Raíz en el traste 5 de la 5ª cuerda (<b>Re</b>) + traste 7 de la 4ª (<b>La</b>). Silencia la 6ª apoyando suavemente la punta del dedo 1.' },
            { t: 'chord', id: 'C5', text: 'Raíz en el traste 3 de la 5ª (<b>Do</b>) + traste 5 de la 4ª (<b>Sol</b>).' },
          ],
        },
        {
          id: 'u5l2', title: 'A5 al aire y B5', icon: 'chord', reward: { chords: ['A5o', 'B5'] },
          steps: [
            { t: 'chord', id: 'A5o', text: '5ª cuerda <b>al aire (La)</b> + traste 2 de la 4ª (<b>Mi</b>). Mismo nombre que el A5 del traste 5, otra posición.' },
            { t: 'chord', id: 'B5', text: 'Raíz en el traste 2 de la 5ª (<b>Si</b>) + traste 4 de la 4ª (<b>Fa#</b>).' },
            { t: 'practice', title: 'D5 – C5 – B5 – A5', ex: 'pc5', bpm: 70, goal: 'Bajando sin trabas' },
          ],
        },
        {
          id: 'u5l3', title: 'Saltando entre cuerdas', icon: 'chord',
          steps: [
            { t: 'info', title: 'El truco del salto', v: fb(0, 7, [[6, 0, 'E', 'root'], [5, 2, 'B'], [5, 0, 'A', 'root'], [4, 2, 'E'], [5, 5, 'D', 'root'], [4, 7, 'A']]),
              text: 'Mueve la mano como un bloque: no rearmes la forma, solo traslada. Ojos en el traste de destino <b>antes</b> de llegar.' },
            { t: 'practice', title: 'A5 – D5 – E5 – D5', ex: 'pcADE', bpm: 75, goal: 'Cambio limpio en cada compás' },
            { t: 'practice', title: 'Saltos 6ª ↔ 5ª', ex: 'pcJump', bpm: 70, goal: 'Sin mirar la mano (bueno, mírala poquito)' },
          ],
        },
        {
          id: 'u5test', title: 'Prueba: 5ª cuerda', icon: 'trophy', test: true, reward: { songs: ['wildthing'] },
          steps: [
            { t: 'quiz', q: '¿Qué power chord es este?', v: { k: 'chord', id: 'D5' }, o: ['D5', 'A5', 'G5', 'C5'], a: 0, hint: 'Traste 5 de la 5ª cuerda: La (0), Si (2), Do (3)…', why: 'Raíz en el traste 5 de la 5ª = Re → D5.' },
            { t: 'quiz', q: '¿Cuál es el dibujo de C5?', o: [{ chord: 'C5' }, { chord: 'D5' }, { chord: 'G5' }, { chord: 'B5' }], a: 0, hint: 'Do está en el traste 3 de la 5ª cuerda.', why: 'C5: raíz en el traste 3 de la 5ª (Do).', teach: { k: 'chord', id: 'C5' } },
            { t: 'quiz', q: '¿Qué notas suenan en B5?', v: { k: 'chord', id: 'B5' }, o: ['Si + Fa#', 'Si + Fa', 'Do + Sol', 'La + Mi'], a: 0, hint: 'La quinta de Si no es Fa natural…', why: 'B5 = Si + Fa# (la quinta justa de Si es Fa sostenido).' },
            { t: 'quiz', q: 'Este acorde está en la 5ª cuerda al aire. ¿Cómo se llama?', v: { k: 'chord', id: 'A5o' }, o: ['A5', 'E5', 'D5', 'B5'], a: 0, hint: 'Cuerda 5 al aire = …', why: 'La 5ª cuerda al aire es La: A5.' },
          ],
        },
      ],
    },
    {
      id: 'u6', title: 'Ritmo y púa', sub: 'Downpicking y palm mute', color: '#2ec4ff',
      lessons: [
        {
          id: 'u6l1', title: 'Downpicking', icon: 'pick',
          steps: [
            { t: 'info', title: 'Todo hacia abajo', v: { k: 'pick' },
              text: 'Cada golpe de púa va <b>hacia abajo</b> (↓). Suena más parejo y agresivo: es el secreto del punk y del thrash. Mueve la muñeca, no todo el brazo.' },
            { t: 'practice', title: 'Corcheas hacia abajo', ex: 'down8', bpm: 80, goal: 'Todas iguales de fuerte', tech: 'down' },
          ],
        },
        {
          id: 'u6l2', title: 'Palm mute', icon: 'pick',
          steps: [
            { t: 'info', title: 'Apaga con la palma', v: { k: 'pick' },
              text: 'Apoya el costado de la palma de la mano de la púa <b>sobre las cuerdas, justo encima del puente</b>. Suena apagado y "chug". En la tablatura se marca <b>P.M.</b>' },
            { t: 'quiz', q: '¿Dónde apoyas la palma para hacer palm mute?', v: { k: 'guitar' },
              o: ['Sobre las cuerdas, cerca del puente', 'Sobre el traste 12', 'En el clavijero', 'En tu rodilla'], a: 0, hint: 'Lejos del mástil, al final de las cuerdas.', why: 'El palm mute se hace apoyando la palma sobre las cuerdas junto al puente.' },
            { t: 'practice', title: 'Chugs + acentos', ex: 'pm8', bpm: 80, goal: 'Apagado en el P.M., abierto en el acento', tech: 'pm' },
          ],
        },
        {
          id: 'u6l3', title: 'Mezcla rítmica', icon: 'pick',
          steps: [
            { t: 'practice', title: 'Chugs con cambios', ex: 'pmMix', bpm: 85, goal: 'Que suene a banda', tech: 'pm' },
            { t: 'practice', title: 'Cortar el sonido', ex: 'muting', bpm: 80, text: 'Toca el acorde y en el silencio afloja la presión de la mano izquierda (sin soltar la cuerda): el sonido se corta.', goal: 'Silencios limpios', tech: 'mute' },
          ],
        },
        {
          id: 'u6test', title: 'Prueba de ritmo', icon: 'trophy', test: true, reward: { songs: ['blitzkrieg'] },
          steps: [
            { t: 'quiz', q: '¿Qué significa P.M. en una tablatura?', v: null, o: ['Palm mute', 'Pasado meridiano', 'Púa media', 'Pisa más'], a: 0, hint: 'Tiene que ver con la palma…', why: 'P.M. = palm mute: apagar con la palma cerca del puente.' },
            { t: 'quiz', q: 'En downpicking, la púa va…', v: { k: 'pick' }, o: ['Siempre hacia abajo', 'Abajo y arriba', 'Siempre hacia arriba', 'En círculos'], a: 0, hint: 'Down = abajo.', why: 'Downpicking: todos los golpes hacia abajo.' },
            { t: 'quiz', q: 'A 80 BPM tocando corcheas, ¿cuántas notas tocas por click?', v: { k: 'metro' }, o: ['2', '1', '4', '3'], a: 0, hint: '"1-y-2-y…"', why: 'Las corcheas dividen cada pulso en dos.' },
            { t: 'quiz', q: '¿Qué acorde es este?', v: { k: 'chord', id: 'E5' }, o: ['E5', 'A5', 'B5', 'G5'], a: 0, hint: 'La 6ª cuerda al aire es…', why: '6ª al aire (Mi) + traste 2 de la 5ª (Si) = E5.' },
          ],
        },
      ],
    },
    {
      id: 'u7', title: 'Repertorio', sub: 'Bemoles, cambios rápidos y clásicos', color: '#ffd23d',
      lessons: [
        {
          id: 'u7l1', title: 'Bb5, Ab5 y Db5', icon: 'chord', reward: { chords: ['Bb5', 'Ab5', 'Db5'] },
          steps: [
            { t: 'chord', id: 'Bb5', text: 'Traste 1 de la 5ª cuerda (<b>Sib</b>) + traste 3 de la 4ª (<b>Fa</b>).' },
            { t: 'chord', id: 'Ab5', text: 'Traste 4 de la 6ª cuerda (<b>Lab</b>) + traste 6 de la 5ª (<b>Mib</b>).' },
            { t: 'chord', id: 'Db5', text: 'Traste 4 de la 5ª cuerda (<b>Reb</b>) + traste 6 de la 4ª (<b>Lab</b>).' },
            { t: 'practice', title: 'F5 – Bb5 – Ab5 – Db5', ex: 'pcFlat', bpm: 80, goal: 'Esta progresión te va a sonar conocida…' },
          ],
        },
        {
          id: 'u7test1', title: 'Prueba: bemoles', icon: 'trophy', test: true, reward: { songs: ['teenspirit'] },
          steps: [
            { t: 'quiz', q: '¿Qué power chord es este?', v: { k: 'chord', id: 'Bb5' }, o: ['Bb5', 'B5', 'A5', 'C5'], a: 0, hint: 'Traste 1 de la 5ª cuerda: medio tono sobre La.', why: 'Traste 1 de la 5ª = Sib → Bb5.' },
            { t: 'quiz', q: '¿Cuál es el dibujo de Ab5?', o: [{ chord: 'Ab5' }, { chord: 'A5' }, { chord: 'G5' }, { chord: 'Db5' }], a: 0, hint: 'Lab está entre Sol (3) y La (5) en la 6ª cuerda.', why: 'Ab5: raíz en el traste 4 de la 6ª.', teach: { k: 'chord', id: 'Ab5' } },
            { t: 'quiz', q: 'Ab y G# son…', v: null, o: ['La misma nota con dos nombres', 'Notas distintas', 'Acordes', 'Marcas de guitarra'], a: 0, hint: 'Bemol de una, sostenido de la otra…', why: 'Ab y G# suenan igual: es la misma tecla, el mismo traste.' },
          ],
        },
        {
          id: 'u7l2', title: 'Cambios rápidos', icon: 'chord',
          steps: [
            { t: 'info', title: 'Anticipa el cambio', v: { k: 'tab', ex: 'pcCGF' },
              text: 'Empieza a mover la mano en el último golpe del acorde anterior. Así llegas justo en el "1" del siguiente.' },
            { t: 'practice', title: 'C5 – G5 – F5 – G5', ex: 'pcCGF', bpm: 90, goal: 'Sin huecos entre acordes' },
          ],
        },
        {
          id: 'u7test2', title: 'Prueba: velocidad', icon: 'trophy', test: true, reward: { songs: ['smallthings'] },
          steps: [
            { t: 'quiz', q: 'Para cambiar más rápido conviene…', v: null, o: ['Mover la mano como bloque y mirar el destino antes', 'Levantar todos los dedos bien alto', 'Cerrar los ojos y rezar', 'Tocar más fuerte'], a: 0, hint: 'Economía de movimiento.', why: 'La forma se traslada entera y la vista llega primero al traste de destino.' },
            { t: 'quiz', q: '¿Qué acorde es este?', v: { k: 'chord', id: 'C5' }, o: ['C5', 'D5', 'G5', 'F5'], a: 0, hint: 'Traste 3 de la 5ª cuerda.', why: 'Traste 3 de la 5ª = Do → C5.' },
            { t: 'quiz', q: '¿Cuál es el dibujo de G5?', o: [{ chord: 'G5' }, { chord: 'C5' }, { chord: 'A5' }, { chord: 'F5' }], a: 0, hint: 'Sol en la 6ª cuerda, traste 3.', why: 'G5: raíz en el traste 3 de la 6ª.', teach: { k: 'chord', id: 'G5' } },
          ],
        },
      ],
    },
    {
      id: 'u8', title: 'Tu primer solo', sub: 'Pentatónica y licks desde cero', color: '#ff7ad9',
      lessons: [
        {
          id: 'u8l1', title: 'La caja pentatónica', icon: 'scale',
          steps: [
            { t: 'info', title: 'La escala del rock', v: { k: 'scale', root: 'A', scale: 'pmin', from: 4, to: 9 },
              text: 'La <b>pentatónica menor de La</b>, posición 1 (trastes 5 a 8). Cinco notas: <b>La, Do, Re, Mi, Sol</b>. Casi todos los solos de rock y metal salen de aquí.' },
            { t: 'practice', title: 'Sube y baja la caja', ex: 'penta', bpm: 60, goal: 'Dedo 1 en el traste 5, dedo 3 o 4 en el 7-8', notes: true },
          ],
        },
        {
          id: 'u8l2', title: 'Lick 1: El saludo', icon: 'lick',
          steps: [
            { t: 'practice', title: 'El saludo', ex: 'lick1', bpm: 70, text: 'Cuatro notas que suben y la última se queda sonando. Sencillo, pero ya suena a solo.', goal: 'Que la última nota cante', notes: true },
          ],
        },
        {
          id: 'u8l3', title: 'Hammer-on y pull-off', icon: 'lick',
          steps: [
            { t: 'info', title: 'Notas sin púa', v: fb(4, 8, [[3, 5, '1', 'root'], [3, 7, '3']]),
              text: '<b>Hammer-on (h)</b>: tocas una nota y "martillas" otro dedo más arriba sin usar la púa. <b>Pull-off (p)</b>: al revés, tiras del dedo hacia abajo para que suene la nota de atrás.' },
            { t: 'practice', title: 'Martillo y tirón', ex: 'lick2', bpm: 65, goal: 'Las notas ligadas deben sonar casi igual de fuerte', notes: true },
          ],
        },
        {
          id: 'u8l4', title: 'Slides', icon: 'lick',
          steps: [
            { t: 'info', title: 'Deslizar', v: fb(4, 8, [[3, 5, '3', 'root'], [3, 7, '3']]),
              text: 'Un <b>slide (/)</b> es pisar una nota y deslizar el mismo dedo hasta otro traste sin soltar la presión. Suena como una sirena chiquitita.' },
            { t: 'practice', title: 'Deslizando', ex: 'lick3', bpm: 65, goal: 'No pierdas la presión en el deslizamiento', notes: true },
          ],
        },
        {
          id: 'u8l5', title: 'Bends y vibrato', icon: 'lick',
          steps: [
            { t: 'info', title: 'Empujar la cuerda', v: fb(4, 10, [[3, 7, '3', 'root'], [3, 9, '→', 'ghost']]),
              text: 'Un <b>bend (b)</b> es empujar la cuerda hacia arriba para subir la nota. Usa el dedo 3 ayudado por el 2. "7b9" = pisas el 7 y subes hasta que suene como el traste 9. El <b>vibrato (~)</b> es mover la cuerda arriba-abajo para que la nota "respire".' },
            { t: 'practice', title: 'Bend y vibrato', ex: 'lick4', bpm: 60, goal: 'Que el bend llegue a la nota (afinado)', notes: true },
            { t: 'practice', title: 'Bajada en cascada', ex: 'lick5', bpm: 70, goal: 'Termina con vibrato', notes: true },
          ],
        },
        {
          id: 'u8test', title: 'Prueba: solista', icon: 'trophy', test: true, reward: { songs: ['paranoid'] },
          steps: [
            { t: 'quiz', q: '¿Cuántas notas tiene una escala pentatónica?', v: { k: 'scale', root: 'A', scale: 'pmin', from: 4, to: 9 }, o: ['5', '7', '12', '4'], a: 0, hint: 'Penta = …', why: 'Penta = cinco: La, Do, Re, Mi, Sol.' },
            { t: 'quiz', q: 'En la tablatura, "5h7" significa…', v: null, o: ['Tocar el 5 y martillar el 7', 'Tocar el 5 durante 7 tiempos', 'Bend del 5 al 7', 'Quinta hasta la séptima cuerda'], a: 0, hint: 'h = hammer.', why: 'h = hammer-on: del traste 5 martillas el 7 sin púa.' },
            { t: 'quiz', q: '"7b9" quiere decir…', v: fb(4, 10, [[3, 7, '7', 'root'], [3, 9, '9', 'ghost']]), o: ['Pisar el 7 y empujar hasta que suene como el 9', 'Tocar el 7 y luego el 9 con púa', 'Deslizar del 7 al 9', 'Silenciar del 7 al 9'], a: 0, hint: 'b = bend.', why: 'Bend: pisas el 7 y subes la afinación empujando la cuerda hasta la nota del 9.' },
            { t: 'quiz', q: '¿Qué notas tiene la pentatónica menor de La?', v: { k: 'scale', root: 'A', scale: 'pmin', from: 4, to: 9 }, o: ['La, Do, Re, Mi, Sol', 'La, Si, Do, Re, Mi', 'Do, Re, Mi, Sol, La', 'La, Do#, Mi, Fa#, Sol'], a: 0, hint: 'Mira las notas del diagrama.', why: 'A pentatónica menor: La, Do, Re, Mi, Sol.' },
          ],
        },
      ],
    },
  ];

  /* ---------- Canciones (progresiones simplificadas) ---------- */
  const SONGS = {
    yrgm: {
      id: 'yrgm', title: 'You Really Got Me', artist: 'The Kinks', year: 1964, bpm: 136, unit: 'u4',
      chords: ['F5', 'G5', 'A5'], color: '#ff6a1a',
      blurb: 'Uno de los primeros riffs de power chords de la historia. Muchos dicen que aquí nace el hard rock.',
      sections: [
        { name: 'Riff (parte 1)', prog: ['F5', 'G5'], beats: 2, rhythm: 'quarter', tip: 'Golpes cortos y secos. El ritmo es sincopado: escúchala para captar el "swing".' },
        { name: 'Riff (parte 2)', prog: ['G5', 'A5'], beats: 2, rhythm: 'quarter', tip: 'La misma idea, un tono (2 trastes) más arriba.' },
      ],
    },
    wildthing: {
      id: 'wildthing', title: 'Wild Thing', artist: 'The Troggs', year: 1966, bpm: 108, unit: 'u5',
      chords: ['A5o', 'D5', 'E5'], color: '#8f6bff',
      blurb: 'Tres acordes y una actitud. La han tocado desde Hendrix hasta bandas de colegio.',
      sections: [
        { name: 'Riff principal', prog: ['A5o', 'D5', 'E5', 'D5'], beats: 2, rhythm: 'eighth', tip: 'Rasgueo relajado, con todo el acorde sonando.' },
      ],
    },
    blitzkrieg: {
      id: 'blitzkrieg', title: 'Blitzkrieg Bop', artist: 'Ramones', year: 1976, bpm: 176, unit: 'u6',
      chords: ['A5o', 'D5', 'E5'], color: '#2ec4ff',
      blurb: 'El himno del punk: puro downpicking a toda velocidad. Empieza lento, en serio.',
      sections: [
        { name: 'Verso', prog: ['A5o', 'D5', 'E5', 'E5'], beats: 4, rhythm: 'eighthDown', tip: 'Todas las corcheas hacia abajo. Antebrazo relajado o no llegas al final.' },
      ],
    },
    teenspirit: {
      id: 'teenspirit', title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: 1991, bpm: 117, unit: 'u7',
      chords: ['F5', 'Bb5', 'Ab5', 'Db5'], color: '#ffd23d',
      blurb: 'Cuatro power chords que definieron los 90. Fuerte en el coro, suave en el verso.',
      sections: [
        { name: 'Intro y coro', prog: ['F5', 'Bb5', 'Ab5', 'Db5'], beats: 4, rhythm: 'eighth', tip: 'Con fuerza. Entre acordes, deja sonar las cuerdas al aire un instante (es parte del sonido).' },
        { name: 'Verso (versión simple)', prog: ['F5', 'Bb5', 'Ab5', 'Db5'], beats: 4, rhythm: 'pm', tip: 'Los mismos acordes, suaves y con palm mute.' },
      ],
    },
    smallthings: {
      id: 'smallthings', title: 'All the Small Things', artist: 'blink-182', year: 1999, bpm: 148, unit: 'u7',
      chords: ['C5', 'G5', 'F5'], color: '#ff4d6d',
      blurb: 'Pop-punk de manual: tres acordes, mucha energía y downpicking parejo.',
      sections: [
        { name: 'Verso y coro', prog: ['C5', 'G5', 'F5', 'G5'], beats: 4, rhythm: 'eighthDown', tip: 'Corcheas hacia abajo, constantes como un tren.' },
      ],
    },
    paranoid: {
      id: 'paranoid', title: 'Paranoid', artist: 'Black Sabbath', year: 1970, bpm: 162, unit: 'u8',
      chords: ['E5', 'D5', 'G5'], color: '#ff7ad9',
      blurb: 'Metal en estado puro. Y el solo usa la pentatónica menor de Mi: la misma caja que aprendiste, en el traste 12.',
      sections: [
        { name: 'Verso (versión simple)', prog: ['E5', 'E5', 'D5', 'G5'], beats: 4, rhythm: 'eighthDown', tip: 'Downpicking rápido. Si te cansas, baja el tempo y sube de a poco.' },
        { name: 'Bonus: el solo', prog: ['E5'], beats: 8, rhythm: 'quarter', tip: 'Sobre este E5 improvisa con la pentatónica de Mi en el traste 12 (pruébala en Escalas: Mi, Pentatónica menor).' },
      ],
    },
  };
  const SONG_ORDER = ['yrgm', 'wildthing', 'blitzkrieg', 'teenspirit', 'smallthings', 'paranoid'];

  // Ejercicio de play-along a partir de una sección de canción
  function sectionExercise(sec) {
    const list = [];
    sec.prog.forEach((id) => {
      const b = sec.beats;
      if (sec.rhythm === 'quarter') for (let i = 0; i < b; i++) list.push(C(id, 1));
      else if (sec.rhythm === 'pm') for (let i = 0; i < b * 2; i++) list.push(C(id, 0.5, 'pm'));
      else if (sec.rhythm === 'eighthDown') for (let i = 0; i < b * 2; i++) list.push(C(id, 0.5, 'down'));
      else for (let i = 0; i < b * 2; i++) list.push(C(id, 0.5));
    });
    return build(list, sec.name);
  }
  function changesExercise(chords) {
    const list = [];
    const ids = chords.length > 1 ? chords : [chords[0], chords[0]];
    for (let i = 0; i < ids.length; i++) {
      const a = ids[i]; const b = ids[(i + 1) % ids.length];
      list.push(C(a, 1), C(a, 1), C(b, 1), C(b, 1));
    }
    return build(list, 'Cambios lentos');
  }

  /* ---------- Técnicas ---------- */
  const TECHNIQUES = [
    { id: 'down', name: 'Downpicking', ex: 'down8', bpm: 90, icon: '↓', text: 'Todos los golpes de púa hacia abajo. Sonido parejo y agresivo (punk, thrash). Mueve la muñeca, el codo descansa.', tips: ['Mantén el ángulo de la púa constante', 'Sube 5 BPM solo cuando salga limpio 3 veces'] },
    { id: 'alt', name: 'Púa alternada', ex: 'altPick', bpm: 70, icon: '↕', text: 'Abajo-arriba-abajo-arriba. La base de la velocidad para solos y riffs rápidos.', tips: ['El movimiento es pequeño: casi no sales de la cuerda', 'Siempre "abajo" en el tiempo fuerte'] },
    { id: 'pm', name: 'Palm mute', ex: 'pm8', bpm: 80, icon: '✋', text: 'Apoya la palma sobre las cuerdas junto al puente para un sonido apagado y percusivo. El "chug" del metal.', tips: ['Más cerca del puente = menos apagado', 'Si se desafina, estás apretando demasiado'] },
    { id: 'gallop', name: 'Galope', ex: 'gallop', bpm: 80, icon: '🐎', text: 'Una corchea + dos semicorcheas: ta-taka, ta-taka. Ritmo de caballo, clásico del heavy metal.', tips: ['Cuenta "1-y-a" en cada tiempo', 'Con palm mute queda mucho mejor'] },
    { id: 'mute', name: 'Cortar el sonido', ex: 'muting', bpm: 80, icon: '⏹', text: 'Para hacer silencios, afloja la presión de la mano que pisa sin soltar la cuerda. Hace que los riffs suenen "apretados".', tips: ['No levantes los dedos del todo', 'Usa la mano de la púa para silenciar las cuerdas graves'] },
    { id: 'hammer', name: 'Hammer-on', ex: 'hammer', bpm: 60, icon: 'h', text: 'Toca una nota y martilla otro dedo más arriba en la misma cuerda sin usar la púa.', tips: ['Golpea con la punta del dedo, rápido y firme', 'Pisa justo detrás del traste'] },
    { id: 'pull', name: 'Pull-off', ex: 'pull', bpm: 60, icon: 'p', text: 'Con dos dedos pisando, tira del de arriba hacia abajo (como pellizcando) para que suene la nota de atrás.', tips: ['El dedo de abajo ya debe estar pisando', 'Tira hacia el suelo, no lo levantes sin más'] },
    { id: 'slide', name: 'Slide', ex: 'slide', bpm: 60, icon: '/', text: 'Desliza el dedo de un traste a otro manteniendo la presión. "/" sube, "\\" baja.', tips: ['Presión constante durante el viaje', 'Llega exacto al traste de destino'] },
    { id: 'bend', name: 'Bend', ex: 'bend', bpm: 60, icon: '⤴', text: 'Empuja la cuerda para subir la nota. El ejercicio te da la nota de destino primero para que compares la afinación.', tips: ['Usa 2 o 3 dedos juntos para empujar', 'Gira la muñeca, no solo el dedo'] },
    { id: 'vibrato', name: 'Vibrato', ex: 'vibrato', bpm: 60, icon: '〰', text: 'Mueve la cuerda arriba y abajo con un ritmo parejo para que la nota respire. Es tu firma como guitarrista.', tips: ['Empieza lento y amplio', 'El movimiento sale de la muñeca'] },
  ];

  const LICKS = [
    { id: 'lick1', name: 'El saludo', bpm: 70, level: 1, text: 'Cuatro notas de la pentatónica de La que terminan en la tónica.' },
    { id: 'lick2', name: 'Martillo y tirón', bpm: 65, level: 1, text: 'Hammer-ons y pull-offs en las cuerdas 3 y 4.' },
    { id: 'lick3', name: 'Deslizando', bpm: 65, level: 2, text: 'Slides para cambiar de posición sin cortar la frase.' },
    { id: 'lick4', name: 'Bend y vibrato', bpm: 60, level: 2, text: 'El combo más rockero: bend de tono completo y vibrato al final.' },
    { id: 'lick5', name: 'Bajada en cascada', bpm: 70, level: 2, text: 'Recorre la caja de arriba abajo y cierra con vibrato en el La grave.' },
  ];

  /* ---------- Frases de OBI ---------- */
  const LINES = {
    right: ['¡Eso! Suena a rock.', '¡Clavado!', 'Tus dedos ya no son de mantequilla.', 'Hendrix estaría orgulloso. Bueno, algo.', '¡Así se hace, leyenda!', 'Un aplauso para ese cerebro.', 'Correcto. Que suene el ampli.'],
    wrong: ['Uy, casi. La guitarra perdona, el metrónomo no.', 'Error de principiante… porque eres principiante. Tranqui.', 'Nop. Pero equivocarse también es tocar.', 'Mmm, no. Respira y mira la pista.', 'Casi casi. Ese "casi" lo vamos a matar.'],
    done: ['Lección terminada. Tus dedos te odian un poquito, y está bien.', '¡Listo! Un paso más cerca de tu primera banda.', 'Terminaste. OBI está orgulloso (y un poco celoso).'],
    punish: ['Esto pasa por apurarse 😤', 'OBI TV: lo que debiste ver', 'Siéntate. Mira. Aprende.', 'No se puede adelantar. Así es la vida.'],
  };

  // Videos propios opcionales para el "castigo" (pon archivos en www/videos/ y sus rutas aquí).
  // Si la lista está vacía, OBI muestra su repaso animado.
  const PUNISH_VIDEOS = [];

  return { EX, UNITS, SONGS, SONG_ORDER, TECHNIQUES, LICKS, LINES, PUNISH_VIDEOS, sectionExercise, changesExercise, build, N, C, R };
})();
