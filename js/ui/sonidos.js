// Efectos de sonido sintetizados (sin archivos): clic de botón, rasgado del sobre y láminas que salen.
// `permitirSonidos(false)` los silencia (lo manda el ajuste «sonido» del perfil).

let contexto = null;
let permitido = true;

export function permitirSonidos(si) {
  permitido = Boolean(si);
}

function ctx() {
  if (!permitido) return null;
  try {
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!AC) return null;
    contexto ??= new AC();
    contexto.resume?.();
    return contexto;
  } catch {
    return null;
  }
}

function ruido(c, segundos) {
  const n = Math.floor(c.sampleRate * segundos);
  const buffer = c.createBuffer(1, n, c.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) datos[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource();
  fuente.buffer = buffer;
  return fuente;
}

/** «Pop» suave de botón: un tono corto que sube. */
export function sonidoClic() {
  const c = ctx();
  if (!c) return;
  try {
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(480, t);
    o.frequency.exponentialRampToValueAtTime(820, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.15);
  } catch { /* sin audio */ }
}

/** Papel que se rasga: ruido filtrado, áspero y con altibajos. */
export function sonidoCorte(duracion = 0.45) {
  const c = ctx();
  if (!c) return;
  try {
    const t = c.currentTime;
    const f = ruido(c, duracion);
    const filtro = c.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = 0.9;
    filtro.frequency.setValueAtTime(2200, t);
    filtro.frequency.linearRampToValueAtTime(5200, t + duracion);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    // la amplitud tiembla para que suene a fibras que se rompen
    for (let i = 1; i <= 10; i++) g.gain.linearRampToValueAtTime(0.14 + Math.random() * 0.22, t + (duracion * i) / 11);
    g.gain.linearRampToValueAtTime(0.0001, t + duracion);
    f.connect(filtro).connect(g).connect(c.destination);
    f.start(t);
    f.stop(t + duracion);
  } catch { /* sin audio */ }
}

/**
 * Una hoja que se pasa: un «fshh» de papel que sube y baja, con un roce suave al final.
 * `retraso` (segundos) lo hace sonar más tarde, para pasar varias hojas seguidas.
 */
export function sonidoPagina(retraso = 0, variacion = 0) {
  const c = ctx();
  if (!c) return;
  try {
    const t = c.currentTime + Math.max(0, retraso);
    const dur = 0.34;
    const f = ruido(c, dur);
    const filtro = c.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = 0.8;
    // el aire de la hoja: arranca grave, sube y se apaga (cada hoja un poco distinta)
    filtro.frequency.setValueAtTime(900 + variacion * 120, t);
    filtro.frequency.exponentialRampToValueAtTime(3800 + variacion * 200, t + dur * 0.55);
    filtro.frequency.exponentialRampToValueAtTime(1800, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.08, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(filtro).connect(g).connect(c.destination);
    f.start(t);
    f.stop(t + dur);
    // el roce de la hoja al caer sobre la otra página
    const r = ruido(c, 0.08);
    const fr = c.createBiquadFilter();
    fr.type = 'lowpass';
    fr.frequency.value = 1400;
    const gr = c.createGain();
    gr.gain.setValueAtTime(0.0001, t + dur - 0.06);
    gr.gain.exponentialRampToValueAtTime(0.1, t + dur - 0.04);
    gr.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
    r.connect(fr).connect(gr).connect(c.destination);
    r.start(t + dur - 0.06);
    r.stop(t + dur + 0.04);
  } catch { /* sin audio */ }
}

// ---------- Paso de página con grabaciones (efectos de sonido de ElevenLabs, ver herramientas/generar-sonidos.mjs) ----------
// Cada hoja que gira suena como UNA página: al pasar 2 o 3 hojas se oyen 2 o 3 páginas, no un hojeo.

const ARCHIVOS_DE_PAGINA = Object.freeze(['data/sonidos/pagina.mp3']); // la variante elegida a oído; cada hoja varía en velocidad y volumen
const VOLUMEN_PAGINA = 0.4; // volumen general del paso de página (1 = el máximo parejo de las muestras)
const HOJAS_CON_SONIDO = 6; // como mucho este número de sonidos por movimiento (en un salto largo se reparten)
const sonidosDePagina = [];
let cargandoPaginas = false;

/** Tramo que suena de verdad (sin el silencio ni el ruido de fondo de los extremos) y cuánto subirlo para que todas suenen parejo. */
function analizarSonido(buffer) {
  const datos = buffer.getChannelData(0);
  let pico = 0;
  for (let i = 0; i < datos.length; i++) pico = Math.max(pico, Math.abs(datos[i]));
  const umbral = pico * 0.12;
  let a = 0;
  let b = datos.length - 1;
  while (a < b && Math.abs(datos[a]) < umbral) a++;
  while (b > a && Math.abs(datos[b]) < umbral) b--;
  const desde = Math.max(0, a / buffer.sampleRate - 0.012);
  const hasta = Math.min(buffer.duration, b / buffer.sampleRate + 0.04);
  return { buffer, desde, duracion: Math.max(0.08, hasta - desde), ganancia: pico > 0 ? Math.min(6, 0.7 / pico) : 1 };
}

/** Deja listos los sonidos de página (llamar al abrir el libro, para que suenen sin demora). */
export function precargarSonidosDePagina() {
  const c = ctx();
  if (!c || cargandoPaginas || sonidosDePagina.length) return;
  cargandoPaginas = true;
  Promise.all(ARCHIVOS_DE_PAGINA.map((ruta) => fetch(ruta)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`sin ${ruta}`))))
    .then((datos) => c.decodeAudioData(datos))
    .then(analizarSonido)
    .catch(() => null))) // sin los archivos se usa el sonido sintetizado
    .then((lista) => { sonidosDePagina.push(...lista.filter(Boolean)); })
    .finally(() => { cargandoPaginas = false; });
}

let ultimaVariante = -1;

/**
 * El sonido de pasar `cantidad` hojas: uno por hoja, justo cuando empieza a girar (`esperas`, en segundos, es el retraso de cada una).
 * Cada uno usa una variante distinta de la anterior, con velocidad y volumen un poco diferentes, y pasa por un filtro que quita
 * el zumbido grave y el siseo agudo.
 */
export function sonidoPasoDePagina(cantidad = 1, esperas = []) {
  const c = ctx();
  if (!c) return;
  if (!sonidosDePagina.length) {
    precargarSonidosDePagina();
    esperas.slice(0, HOJAS_CON_SONIDO).forEach((espera, i) => sonidoPagina(espera, i % 3));
    return;
  }
  try {
    const n = Math.min(cantidad, HOJAS_CON_SONIDO);
    for (let i = 0; i < n; i++) {
      // en un salto largo se reparten los n sonidos entre todas las hojas
      const espera = esperas[n === cantidad ? i : Math.round((i * (cantidad - 1)) / Math.max(1, n - 1))] ?? 0;
      let v = Math.floor(Math.random() * sonidosDePagina.length);
      if (sonidosDePagina.length > 1 && v === ultimaVariante) v = (v + 1) % sonidosDePagina.length;
      ultimaVariante = v;
      tocarMuestra(c, sonidosDePagina[v], c.currentTime + Math.max(0, espera), { rapidez: 0.64 + Math.random() * 0.08 });
    }
  } catch { /* sin audio */ }
}

/**
 * Toca una muestra de página. Con `filtrado` (lo normal) la pasa por el tratamiento del libro: más grave, sin agudos, con cuerpo y
 * volumen general; sin él suena tal como llegó de ElevenLabs (solo recortada y a volumen parejo), para comparar.
 */
function tocarMuestra(c, s, t, { rapidez = 1, filtrado = true } = {}) {
  const dura = s.duracion / rapidez;
  const fuente = c.createBufferSource();
  fuente.buffer = s.buffer;
  fuente.playbackRate.value = rapidez;
  const g = c.createGain();
  const volumen = Math.min(1, s.ganancia * (0.8 + Math.random() * 0.2)) * (filtrado ? VOLUMEN_PAGINA : 0.5);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(volumen, t + 0.01);
  g.gain.setValueAtTime(volumen, t + Math.max(0.011, dura - 0.05));
  g.gain.linearRampToValueAtTime(0.0001, t + dura);
  if (!filtrado) {
    fuente.connect(g).connect(c.destination);
  } else {
    const alto = c.createBiquadFilter();
    alto.type = 'highpass';
    alto.frequency.value = 140;
    const agudos = c.createBiquadFilter(); // baja los agudos que cansan sin apagar el roce del papel
    agudos.type = 'highshelf';
    agudos.frequency.value = 1500;
    agudos.gain.value = -14;
    const cuerpo = c.createBiquadFilter(); // realza el cuerpo grave-medio de la hoja
    cuerpo.type = 'peaking';
    cuerpo.frequency.value = 450;
    cuerpo.Q.value = 0.8;
    cuerpo.gain.value = 5;
    const bajo = c.createBiquadFilter();
    bajo.type = 'lowpass';
    bajo.frequency.value = 3200;
    fuente.connect(alto).connect(agudos).connect(cuerpo).connect(bajo).connect(g).connect(c.destination);
  }
  fuente.start(t, s.desde, s.duracion);
}

/** Una lámina que se desliza hacia afuera: «fiuuu» corto y un toque de papel. */
export function sonidoLamina(indice = 0) {
  const c = ctx();
  if (!c) return;
  try {
    const t = c.currentTime;
    const f = ruido(c, 0.4);
    const filtro = c.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = 1.4;
    filtro.frequency.setValueAtTime(600 + indice * 150, t);
    filtro.frequency.exponentialRampToValueAtTime(2600 + indice * 200, t + 0.35);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    f.connect(filtro).connect(g).connect(c.destination);
    f.start(t);
    f.stop(t + 0.4);
    // «ting» al aparecer
    const o = c.createOscillator();
    const go = c.createGain();
    o.type = 'triangle';
    o.frequency.value = 880 * 1.25 ** indice;
    go.gain.setValueAtTime(0.0001, t + 0.3);
    go.gain.exponentialRampToValueAtTime(0.12, t + 0.32);
    go.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    o.connect(go).connect(c.destination);
    o.start(t + 0.3);
    o.stop(t + 0.75);
  } catch { /* sin audio */ }
}
