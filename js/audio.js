// Reproducción de voz: grabación del adulto (prioridad) o voz sintética es-CL (respaldo).

import { rutaDeFrase } from './frases-voz.js';
import { rutaDeSilaba, archivoDeSilaba, silabaDeClaveSuave } from './silabas-voz.js';

const PREFERIDAS = ['es-CL', 'es-419', 'es-US', 'es-MX', 'es-ES'];
const normalizarLang = (lang) => String(lang ?? '').replace('_', '-').toLowerCase();

/**
 * Elige la mejor voz en español: es-CL, luego es-419, es-US, es-MX, es-ES y, si no,
 * cualquier es-*. A igual idioma prefiere las voces del propio dispositivo.
 */
export function elegirVoz(voces, preferidas = PREFERIDAS) {
  const espanolas = voces.filter((v) => /^es(-|$)/.test(normalizarLang(v.lang)));
  for (const lang of preferidas) {
    const coincidentes = espanolas.filter((v) => normalizarLang(v.lang) === lang.toLowerCase());
    if (coincidentes.length) return coincidentes.find((v) => v.localService) ?? coincidentes[0];
  }
  return espanolas.find((v) => v.localService) ?? espanolas[0] ?? null;
}

export function hayVozSintetica() {
  return typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
}

/** Las voces cargan de forma asíncrona: espera a que haya (máximo `espera` ms). */
export function cargarVoces(espera = 1500) {
  if (!hayVozSintetica()) return Promise.resolve([]);
  const ahora = speechSynthesis.getVoices();
  if (ahora.length) return Promise.resolve(ahora);
  return new Promise((resolver) => {
    const terminar = () => {
      speechSynthesis.removeEventListener?.('voiceschanged', terminar);
      clearTimeout(plazo);
      resolver(speechSynthesis.getVoices());
    };
    const plazo = setTimeout(terminar, espera);
    speechSynthesis.addEventListener?.('voiceschanged', terminar);
  });
}

/** Qué voz sintética se usaría (para mostrarlo al adulto): { lang, nombre } o null. */
export async function vozSinteticaElegida() {
  const voz = elegirVoz(await cargarVoces());
  return voz ? { lang: voz.lang, nombre: voz.name } : null;
}

let contexto = null;
let desbloqueado = false;
/** En iPhone/Safari el audio solo suena tras un toque: llamar dentro del primer toque del usuario. */
export function desbloquearAudio() {
  if (desbloqueado) return;
  desbloqueado = true;
  try {
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (AC) {
      contexto ??= new AC();
      contexto.resume?.();
    }
  } catch { /* ignorar */ }
  try {
    if (hayVozSintetica()) {
      const u = new SpeechSynthesisUtterance('');
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch { /* ignorar */ }
}

let reproductor = null;

// Las sílabas con «r» suave (data/voces/silabas/suave/) ya están igualadas con las demás (herramientas/igualar-r-suave.mjs); este
// porcentaje es un ajuste fino (100 = tal cual, de 50 a 300). Ajustes lo cambia con `configurarVolumenRSuave`.
let gananciaRSuave = 1;
// Además cada sílaba con «r» suave puede llevar su propio ajuste (por archivo: «ro.mp3» → 1,2), que se multiplica por el general.
let gananciaPorArchivo = {};
export function configurarVolumenRSuave(porcentaje, porSilaba) {
  const n = Number(porcentaje);
  gananciaRSuave = Number.isFinite(n) ? Math.min(3, Math.max(0.5, n / 100)) : 1;
  if (porSilaba && typeof porSilaba === 'object') {
    gananciaPorArchivo = {};
    for (const [clave, pct] of Object.entries(porSilaba)) {
      const silaba = silabaDeClaveSuave(clave); // null: ajuste de una grabación anterior que se rehízo
      if (!silaba) continue;
      const p = Number(pct);
      if (Number.isFinite(p)) gananciaPorArchivo[archivoDeSilaba(silaba)] = Math.min(3, Math.max(0.05, p / 100));
    }
  }
}
const esRSuave = (ruta) => typeof ruta === 'string' && ruta.includes('/silabas/suave/');
const gananciaDeRuta = (ruta) => {
  if (!esRSuave(ruta)) return 1;
  const archivo = ruta.split('/').pop().replace(/\.mp3$/, '');
  return gananciaRSuave * (gananciaPorArchivo[archivo] ?? 1);
};
// Sube cada vez que algo de afuera pide un sonido nuevo o corta el actual: así una frase en curso
// (que dice palabra por palabra) se da cuenta y deja de seguir. Lo que hace la propia frase por
// dentro no lo sube (usa las versiones "internas").
let generacion = 0;

/** Corta el sonido que esté sonando, sin tocar la frase en curso (uso interno). */
function pararSonido() {
  if (reproductor) {
    reproductor.pause();
    reproductor = null;
  }
  if (hayVozSintetica()) speechSynthesis.cancel();
}

/** Corta lo que esté sonando (grabación, voz sintética o una frase a medias). */
export function detener() {
  generacion += 1;
  pararSonido();
}

async function hablarTextoInterno(texto, { velocidad = 1, ruta: rutaPropia = null } = {}) {
  if (!String(texto ?? '').trim()) return false;
  // Las frases fijas de la app (consignas, felicitaciones, tienda, álbum) tienen su grabación; una `ruta` explícita manda
  // (la sílaba con «r» suave de «dinero» no es la grabación de la sílaba suelta «ro»)
  const ruta = rutaPropia ?? rutaDeFrase(texto) ?? rutaDeSilaba(texto);
  if (ruta) {
    try {
      const blob = await blobDeRuta(ruta);
      if (blob && (await reproducirBlobInterno(blob, { velocidad, texto, ruta }))) return true;
    } catch { /* sin el archivo o sin red: voz sintética */ }
  }
  if (!hayVozSintetica()) return false;
  const voz = elegirVoz(await cargarVoces());
  pararSonido();
  const fin = new Promise((resolver) => {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = voz?.lang ?? 'es-CL';
    if (voz) u.voice = voz;
    u.rate = velocidad;
    const plazo = setTimeout(() => resolver(false), 10000); // por si el navegador nunca avisa el final
    u.onend = () => { clearTimeout(plazo); resolver(true); };
    u.onerror = () => { clearTimeout(plazo); resolver(false); };
    speechSynthesis.speak(u);
  });
  avisarVoz({ texto, ruta: null, audio: null, fin });
  return fin;
}

/**
 * Avisa a quien siga la voz (el avatar que felicita, ui/avatar.js) que empezó a sonar un texto: con grabación,
 * `audio` es el elemento que suena; con voz sintética es null y la promesa `fin` avisa cuándo termina.
 */
function avisarVoz(detalle) {
  try {
    globalThis.dispatchEvent?.(new CustomEvent('leo:voz', { detail: detalle }));
  } catch { /* sin eventos (Node): nada que avisar */ }
}

/** Dice un texto con la voz sintética. Devuelve false si no hay voz o falló. */
export function hablarTexto(texto, opciones = {}) {
  generacion += 1;
  return hablarTextoInterno(texto, opciones);
}

/**
 * Si el blob no declara un tipo de audio (p. ej. «application/octet-stream» al bajarlo de Drive), mira sus primeros
 * bytes y le pone el tipo real; si no lo reconoce, lo deja como está.
 */
export async function conTipoDeAudio(blob) {
  if (!blob || String(blob.type).startsWith('audio/')) return blob;
  const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const texto = (desde, n) => String.fromCharCode(...b.slice(desde, desde + n));
  let tipo = null;
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) tipo = 'audio/webm';
  else if (texto(0, 4) === 'OggS') tipo = 'audio/ogg';
  else if (texto(4, 4) === 'ftyp') tipo = 'audio/mp4';
  else if (texto(0, 4) === 'RIFF' && texto(8, 4) === 'WAVE') tipo = 'audio/wav';
  else if (texto(0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) tipo = 'audio/mpeg';
  return tipo ? new Blob([blob], { type: tipo }) : blob;
}

// El volumen propio de una sílaba (la «r» suave) se aplica AL ARCHIVO antes de sonar: se decodifica, se le aplica la ganancia y el
// limitador en un OfflineAudioContext (sin salida al parlante) y se convierte a WAV, que suena por un <audio> normal como todas las
// demás sílabas. Antes la ganancia se aplicaba en vivo con un AudioContext: esa sílaba salía por otra vía de audio del navegador, que
// se abría o despertaba justo al sonar (un «clic» antes de la sílaba) y no sonaba igual la primera vez que la segunda.
const conGanancia = new Map(); // `${ruta}|${ganancia}` -> Promise<Blob WAV>
const FUNDIDO_S = 0.004; // entrada y salida suaves para que el corte no haga «clic»

function aWav(buffer) {
  const canales = buffer.numberOfChannels;
  const n = buffer.length;
  const datos = new DataView(new ArrayBuffer(44 + n * canales * 2));
  const escribir = (pos, texto) => { for (let i = 0; i < texto.length; i++) datos.setUint8(pos + i, texto.charCodeAt(i)); };
  escribir(0, 'RIFF'); datos.setUint32(4, 36 + n * canales * 2, true); escribir(8, 'WAVE');
  escribir(12, 'fmt '); datos.setUint32(16, 16, true); datos.setUint16(20, 1, true); datos.setUint16(22, canales, true);
  datos.setUint32(24, buffer.sampleRate, true); datos.setUint32(28, buffer.sampleRate * canales * 2, true);
  datos.setUint16(32, canales * 2, true); datos.setUint16(34, 16, true);
  escribir(36, 'data'); datos.setUint32(40, n * canales * 2, true);
  const c = Array.from({ length: canales }, (_, k) => buffer.getChannelData(k));
  let pos = 44;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < canales; k++) {
      const v = Math.max(-1, Math.min(1, c[k][i]));
      datos.setInt16(pos, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      pos += 2;
    }
  }
  return new Blob([datos], { type: 'audio/wav' });
}

/** La grabación con la ganancia ya aplicada (WAV), o null si el navegador no puede (entonces suena sin el ajuste). */
function blobConGanancia(blob, ganancia, ruta) {
  const OAC = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext;
  if (!OAC) return Promise.resolve(null);
  const clave = `${ruta}|${ganancia}`;
  if (!conGanancia.has(clave)) {
    conGanancia.set(clave, (async () => {
      try {
        const original = await new OAC(1, 1, 44100).decodeAudioData(await blob.arrayBuffer());
        const fuera = new OAC(original.numberOfChannels, original.length, original.sampleRate);
        const fuente = fuera.createBufferSource();
        fuente.buffer = original;
        const g = fuera.createGain();
        const fin = original.duration;
        g.gain.setValueAtTime(0, 0);
        g.gain.linearRampToValueAtTime(ganancia, FUNDIDO_S);
        g.gain.setValueAtTime(ganancia, Math.max(FUNDIDO_S, fin - FUNDIDO_S));
        g.gain.linearRampToValueAtTime(0, fin);
        // el mismo limitador de antes (con el que se afinaron los porcentajes): evita que lo subido recorte
        const limitador = fuera.createDynamicsCompressor();
        limitador.threshold.value = -6;
        limitador.knee.value = 3;
        limitador.ratio.value = 12;
        fuente.connect(g).connect(limitador).connect(fuera.destination);
        fuente.start(0);
        return aWav(await fuera.startRendering());
      } catch {
        conGanancia.delete(clave);
        return null;
      }
    })());
  }
  return conGanancia.get(clave);
}

// Las grabaciones de sílabas ya bajadas: así la primera vez no espera a la red entre sílaba y sílaba (y suena con el mismo ritmo que la segunda)
const blobsDeRuta = new Map(); // ruta -> Promise<Blob|null>
function blobDeRuta(ruta) {
  if (!blobsDeRuta.has(ruta)) {
    blobsDeRuta.set(ruta, fetch(ruta).then((r) => (r.ok ? r.blob() : null)).catch(() => null).then((b) => {
      if (!b) blobsDeRuta.delete(ruta); // si falló, se reintenta la próxima vez
      return b;
    }));
    if (blobsDeRuta.size > 300) blobsDeRuta.delete(blobsDeRuta.keys().next().value);
  }
  return blobsDeRuta.get(ruta);
}

/**
 * Deja listas (bajadas y, si llevan volumen propio, ya procesadas) las grabaciones de estas rutas, para que una palabra leída sílaba
 * por sílaba suene igual la primera vez que la segunda. Las rutas null se ignoran.
 */
export async function prepararRutas(rutas) {
  await Promise.all(rutas.filter(Boolean).map(async (ruta) => {
    const blob = await blobDeRuta(ruta);
    const ganancia = gananciaDeRuta(ruta);
    if (blob && ganancia !== 1) await blobConGanancia(await conTipoDeAudio(blob), ganancia, ruta);
  }));
}

async function reproducirBlobInterno(original, { velocidad = 1, texto = null, ruta = null } = {}) {
  pararSonido();
  let blob = await conTipoDeAudio(original);
  // Más de 100 % no se puede con `audio.volume` (tope 1): la ganancia va en el archivo (ver `blobConGanancia`)
  const ganancia = gananciaDeRuta(ruta);
  if (ganancia !== 1) blob = (await blobConGanancia(blob, ganancia, ruta)) ?? blob;
  if (reproductor) return false; // mientras se preparaba, algo pidió otro sonido
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.playbackRate = velocidad;
  reproductor = audio;
  try {
    await audio.play();
  } catch {
    URL.revokeObjectURL(url);
    return false;
  }
  if (texto) avisarVoz({ texto, ruta, audio });
  return new Promise((resolver) => {
    const limpiar = (ok) => {
      URL.revokeObjectURL(url);
      if (reproductor === audio) reproductor = null;
      resolver(ok);
    };
    audio.addEventListener('ended', () => limpiar(true));
    audio.addEventListener('error', () => limpiar(false));
    audio.addEventListener('pause', () => limpiar(true));
  });
}

/** Reproduce una grabación. Devuelve false si el navegador no la deja sonar. */
export function reproducirBlob(blob, opciones = {}) {
  generacion += 1;
  return reproducirBlobInterno(blob, opciones);
}

async function decirPalabraInterno(palabra, { obtenerMedio, velocidad = 1 } = {}) {
  if (palabra.medioAudioId && obtenerMedio) {
    const medio = await obtenerMedio(palabra.medioAudioId);
    if (medio?.blob && (await reproducirBlobInterno(medio.blob, { velocidad }))) return true;
  }
  return hablarTextoInterno(palabra.texto, { velocidad });
}

/**
 * Dice una palabra: con la grabación del adulto si la tiene; si no, con voz sintética.
 * `obtenerMedio(id)` devuelve el registro de medio (con su blob).
 */
export function decirPalabra(palabra, opciones = {}) {
  generacion += 1;
  return decirPalabraInterno(palabra, opciones);
}

let clipsDisponibles = null;
/** Nombres de los clips de voz de data/voces/ (sin tildes ni «.mp3»). */
async function cargarClips() {
  if (clipsDisponibles) return clipsDisponibles;
  try {
    const r = await fetch('data/voces/indice.json');
    clipsDisponibles = new Set(r.ok ? await r.json() : []);
  } catch {
    clipsDisponibles = new Set();
  }
  return clipsDisponibles;
}
const claveDeClip = (palabra) => String(palabra).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Parte un texto en trozos que se dicen con la mejor voz que haya para cada uno: la grabación del adulto (si la palabra
 * es del niño y la tiene), el clip de voz de la app (data/voces/) y, solo para lo que no tiene clip, la voz sintética
 * (las palabras seguidas sin clip se dicen juntas, para que la frase suene natural).
 * @returns {{ tipo: 'grabada'|'clip'|'sintetica', texto: string, palabra?: object, ruta?: string }[]}
 */
export function trocearTexto(texto, { palabras = [], clips = new Set() } = {}) {
  const dePalabra = new Map(palabras.filter((p) => p.medioAudioId).map((p) => [claveDeClip(p.texto), p]));
  const trozos = [];
  for (const token of String(texto ?? '').match(/[\p{L}\p{N}]+/gu) ?? []) {
    const clave = claveDeClip(token);
    let trozo;
    if (dePalabra.has(clave)) trozo = { tipo: 'grabada', texto: token, palabra: dePalabra.get(clave) };
    else if (clips.has(clave)) trozo = { tipo: 'clip', texto: token, ruta: `data/voces/${clave}.mp3` };
    else {
      const ultimo = trozos.at(-1);
      if (ultimo?.tipo === 'sintetica') ultimo.texto += ` ${token}`;
      else trozos.push({ tipo: 'sintetica', texto: token });
      continue;
    }
    trozos.push(trozo);
  }
  return trozos;
}

/**
 * Dice un texto (p. ej. la pregunta de un cuento) con los trozos de voz que existan y voz sintética solo para el resto.
 * Si algo corta el sonido en medio, deja de seguir.
 */
export async function decirTexto(texto, { palabras = [], obtenerMedio, velocidad = 1, pausaMs = 40 } = {}) {
  detener();
  const mia = generacion;
  // Una frase fija con grabación (p. ej. una pregunta de cuento) suena entera, no palabra por palabra
  if (rutaDeFrase(texto)) return hablarTextoInterno(texto, { velocidad });
  const trozos = trocearTexto(texto, { palabras, clips: await cargarClips() });
  if (!trozos.length) return false;
  for (const t of trozos) {
    if (mia !== generacion) return false;
    let dicho = false;
    if (t.tipo === 'grabada' && obtenerMedio) {
      const medio = await obtenerMedio(t.palabra.medioAudioId);
      dicho = Boolean(medio?.blob) && (await reproducirBlobInterno(medio.blob, { velocidad }));
    } else if (t.tipo === 'clip') {
      try {
        const r = await fetch(t.ruta);
        dicho = r.ok && (await reproducirBlobInterno(await r.blob(), { velocidad }));
      } catch { /* sin el archivo: voz sintética */ }
    }
    if (mia !== generacion) return false;
    if (!dicho) await hablarTextoInterno(t.texto, { velocidad });
    if (mia !== generacion) return false;
    await new Promise((r) => setTimeout(r, pausaMs));
  }
  return true;
}

/**
 * Dice una frase palabra por palabra (con la voz grabada de cada una si existe). `alPalabra(i)` avisa
 * qué palabra suena, para resaltarla; al terminar o al cortarse avisa `alPalabra(-1)`.
 * Si algo corta el sonido (`detener`) en medio, deja de seguir. Devuelve true si la dijo entera.
 */
export async function decirFrase(palabras, { obtenerMedio, velocidad = 1, alPalabra = () => {}, pausaMs = 120 } = {}) {
  detener();
  const mia = generacion;
  let completa = true;
  for (let i = 0; i < palabras.length; i++) {
    if (mia !== generacion) { completa = false; break; }
    alPalabra(i);
    await decirPalabraInterno(palabras[i], { obtenerMedio, velocidad });
    if (mia !== generacion) { completa = false; break; } // alguien pidió otro sonido mientras sonaba esta palabra
    await new Promise((r) => setTimeout(r, pausaMs));
  }
  alPalabra(-1);
  return completa;
}
