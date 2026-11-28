// Rehace las sílabas con «r» suave cuyo TONO no coincide con el de las sílabas normales.
//
// Por qué: generar-r-suave.mjs las cortó del final de «pa» + sílaba («paro», «paran»…). Al final de una palabra la voz baja el tono
// (entonación de cierre), y muchas quedaron 5 a 8 semitonos más graves que la sílaba normal: en «na-RAN-ja» la «ran» sonaba de otra voz.
//
// Método: la sílaba va en el MEDIO de una palabra portadora, «pa» + sílaba + «ta» («parota», «parantá»…), donde la voz no baja el tono.
// Se corta desde el golpe de la lengua (como en generar-r-suave.mjs) hasta el silencio de la «t» siguiente. Se mide el tono (F0 mediano
// de la parte sonora) y se compara con la misma sílaba normal (data/voces/silabas/); de varios intentos queda el más parecido y con una
// sola caída de energía (r suave, no rodada).
//
//   node herramientas/rehacer-r-suave.mjs --medir               solo mide el desfase de tono de todas (no gasta nada)
//   node herramientas/rehacer-r-suave.mjs --desfase=2           rehace las que se alejan 2 semitonos o más de su sílaba normal
//   node herramientas/rehacer-r-suave.mjs ro ran               solo esas
//
// Guarda el original en .modelos/r-suave-originales/ (si no estaba ya). Después: node herramientas/igualar-r-suave.mjs (volumen) y
// subir VERSION en js/config.js. Requiere ELEVENLABS_API_KEY (salvo --medir) y ffmpeg (variable FFMPEG o el de ImageMagick de este PC).

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = join(RAIZ, 'data/voces/silabas/suave');
const NORMALES = join(RAIZ, 'data/voces/silabas');
const ORIGINALES = join(RAIZ, '.modelos/r-suave-originales');
const FFMPEG = process.env.FFMPEG || 'D:/Program Files/ImageMagick-7.1.1-Q16-HDRI/ffmpeg';
const VOZ = '5yNXxdAaHAkq8N8bGqwQ'; // Catalina, la misma de todas las sílabas
const TONO_POR_DEFECTO = 215; // Hz: tono típico de las sílabas normales, si la sílaba no tiene versión normal
const SR = 16000;

const { archivoDeSilaba, LISTA_DE_SILABAS } = await import(pathToFileURL(join(RAIZ, 'js/silabas-voz.js')).href);
const args = process.argv.slice(2);
const opcion = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const SOLO_MEDIR = args.includes('--medir');
// --velocidad=0.85: la voz habla más lento (para una sílaba que suena apurada, como «ri»); --forzar: reemplaza aunque el tono no mejore
const VELOCIDAD = opcion('velocidad') ? Number(opcion('velocidad')) : null;
const FORZAR = args.includes('--forzar');

function pcm(entrada) {
  const opciones = Buffer.isBuffer(entrada) ? { input: entrada } : {};
  const b = execFileSync(FFMPEG, ['-v', 'quiet', '-i', Buffer.isBuffer(entrada) ? 'pipe:0' : entrada, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { ...opciones, maxBuffer: 1 << 26 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4)));
}

/** Tono mediano (Hz) de la parte sonora, por autocorrelación; null si no hay voz clara. */
function tono(datos) {
  const ventana = 640;
  const rms = (i) => { let e = 0; for (let k = 0; k < ventana; k++) e += datos[i + k] ** 2; return Math.sqrt(e / ventana); };
  // umbral según la ventana más fuerte (no según la muestra más alta: un chasquido corto dejaba todo por debajo)
  let maximo = 0;
  for (let i = 0; i + ventana < datos.length; i += 160) maximo = Math.max(maximo, rms(i));
  const tonos = [];
  for (let i = 0; i + ventana < datos.length; i += 160) {
    if (rms(i) < maximo * 0.3) continue;
    let mejor = 0;
    let lag = 0;
    for (let L = Math.floor(SR / 400); L <= Math.floor(SR / 120); L++) {
      let s = 0; let a = 0; let b = 0;
      for (let k = 0; k < ventana - L; k++) { s += datos[i + k] * datos[i + k + L]; a += datos[i + k] ** 2; b += datos[i + k + L] ** 2; }
      const c = s / Math.sqrt(a * b + 1e-12);
      if (c > mejor) { mejor = c; lag = L; }
    }
    if (mejor > 0.75) tonos.push(SR / lag);
  }
  tonos.sort((x, y) => x - y);
  return tonos.length >= 3 ? tonos[tonos.length >> 1] : null;
}
const semitonos = (a, b) => 12 * Math.log2(a / b);

function tonoDeReferencia(archivo) {
  const ruta = join(NORMALES, `${archivo}.mp3`);
  return (existsSync(ruta) && tono(pcm(ruta))) || TONO_POR_DEFECTO;
}

// ---------- solo medir ----------
const archivos = readdirSync(CARPETA).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
function desfaseDe(archivo) {
  const t = tono(pcm(join(CARPETA, `${archivo}.mp3`)));
  return t ? semitonos(t, tonoDeReferencia(archivo)) : null;
}
if (SOLO_MEDIR) {
  const filas = archivos.map((a) => [a, desfaseDe(a)]).sort((x, y) => Math.abs(y[1] ?? 0) - Math.abs(x[1] ?? 0));
  for (const [a, d] of filas) console.log(`${a}\t${d === null ? 'sin tono' : `${d.toFixed(1)} semitonos`}`);
  process.exit(0);
}

const CLAVE = process.env.ELEVENLABS_API_KEY;
if (!CLAVE) { console.error('Falta la variable de entorno ELEVENLABS_API_KEY.'); process.exit(1); }

async function generar(texto) {
  for (let intento = 1; intento <= 5; intento++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': CLAVE, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: texto, model_id: 'eleven_v4', language_code: 'es', apply_text_normalization: 'off',
        voice_settings: { stability: 0.6, similarity_boost: 0.75, ...(VELOCIDAD ? { speed: VELOCIDAD } : {}) },
      }),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 2000 * intento)); continue; }
    throw new Error(`${texto}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  }
  throw new Error(`${texto}: demasiados reintentos`);
}

const PASO_MS = 4;
function envolvente(datos) {
  const paso = (SR / 1000) * PASO_MS;
  const env = [];
  for (let i = 0; i + paso <= datos.length; i += paso) { let s = 0; for (let k = 0; k < paso; k++) s += datos[i + k] ** 2; env.push(Math.sqrt(s / paso)); }
  return env.map((_, i) => (env[Math.max(0, i - 1)] + env[i] + env[Math.min(env.length - 1, i + 1)]) / 3);
}

/**
 * En «pa» + sílaba + «ta»: el golpe de la «r» (primera caída tras la primera vocal) y el silencio de la «t» final.
 * @returns {{ caidas, inicio, fin } | null}  en segundos
 */
function cortes(datos, conComa = false) {
  const s = envolvente(datos);
  const pico = Math.max(...s);
  const a = s.findIndex((x) => x > pico * 0.1);
  if (a < 0) return null;
  const v1 = s.slice(a, a + 40).reduce((m, x, i) => (x > s[a + m] ? i : m), 0) + a;
  const topeVocal = s[v1];
  const caidas = [];
  const v = 8;
  for (let i = v1 + 6; i < s.length - v; i++) {
    const izq = Math.max(...s.slice(i - v, i));
    const der = Math.max(...s.slice(i + 1, i + v + 1));
    if (s[i] < izq * 0.7 && s[i] < der * 0.7 && s[i] < topeVocal * 0.75 && s[i] <= Math.min(...s.slice(i - 3, i + 4))) caidas.push(i);
  }
  if (!caidas.length) return null;
  const golpe = caidas[0];
  const seguidas = caidas.filter((i) => i - golpe <= 22).length;
  // el silencio de la «t»: al menos 20 ms seguidos casi en silencio (< 1,5 % del pico; una «s» o una «n» final suenan más que eso),
  // después de la vocal de la sílaba (≥ 60 ms tras el golpe)
  // con coma («paras, ta»), la pausa de la coma: 100 ms seguidos (así no corta dentro de la «s», que suena bajito)
  const largoSilencio = conComa ? 25 : 5;
  let fin = -1;
  for (let i = golpe + 15; i < s.length - largoSilencio; i++) {
    if (s.slice(i, i + largoSilencio).every((x) => x < pico * 0.015)) { fin = i; break; }
  }
  if (fin < 0) return null;
  return { caidas: seguidas, inicio: Math.max(0, (golpe - 3) * PASO_MS / 1000), fin: (fin + 3) * PASO_MS / 1000 };
}

/** Recorta [inicio, fin] con 10 ms de entrada y 15 ms de salida suaves, y 50 ms de silencio delante (como las otras sílabas). */
function recortar(buffer, inicio, fin) {
  const largo = fin - inicio;
  return execFileSync(FFMPEG, [
    // el corte va con atrim + asetpts en el mismo filtro: así los fundidos se cuentan desde el corte (con -ss después de -i se
    // contarían desde el principio de la palabra, y con -ss antes de -i no se puede buscar en una entrada por tubería)
    '-v', 'quiet', '-i', 'pipe:0',
    '-af', `atrim=start=${inicio.toFixed(3)}:duration=${largo.toFixed(3)},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,afade=t=in:st=0:d=0.01,afade=t=out:st=${Math.max(0, largo - 0.015).toFixed(3)}:d=0.015,adelay=50`,
    '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-f', 'mp3', '-',
  ], { input: buffer, maxBuffer: 1 << 26 });
}

let objetivo = args.filter((a) => !a.startsWith('--')).map((s) => archivoDeSilaba(s));
if (!objetivo.length && opcion('desfase')) {
  const tope = Number(opcion('desfase'));
  objetivo = archivos.filter((a) => { const d = desfaseDe(a); return d !== null && Math.abs(d) >= tope; });
}
if (!objetivo.length) { console.error('Nada que rehacer: indica sílabas o --desfase=N (o usa --medir).'); process.exit(1); }
/** La sílaba con tilde en su vocal fuerte (a, e, o; si no hay, la segunda de «ui»/«iu» o la única): «ro» → «ró», «ria» → «riá». */
function acentuar(silaba) {
  if (/[áéíóú]/.test(silaba)) return silaba;
  const tilde = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  const fuerte = silaba.search(/[aeo]/);
  if (fuerte >= 0) return silaba.slice(0, fuerte) + tilde[silaba[fuerte]] + silaba.slice(fuerte + 1);
  const vocales = [...silaba.matchAll(/[iu]/g)].map((m) => m.index);
  const i = vocales.at(-1);
  return i === undefined ? silaba : silaba.slice(0, i) + tilde[silaba[i]] + silaba.slice(i + 1);
}

// del nombre de archivo a la sílaba tal como se escribe (con su tilde: «ran-t» → «rán»)
const textoDeArchivo = new Map(LISTA_DE_SILABAS.map((s) => [archivoDeSilaba(s.texto), s.texto]));
const silabaDe = (archivo) => textoDeArchivo.get(archivo) ?? archivo;
console.log(`${objetivo.length} sílabas por rehacer: ${objetivo.join(' ')}`);
mkdirSync(ORIGINALES, { recursive: true });

let siguiente = 0;
const resultados = [];
async function trabajador() {
  while (siguiente < objetivo.length) {
    const archivo = objetivo[siguiente++];
    const referencia = tonoDeReferencia(archivo);
    const silaba = silabaDe(archivo);
    // «pa» + sílaba + «ta»: la sílaba queda en el medio (y casi siempre acentuada, como una sílaba dicha sola); la tilde viaja con ella
    // (una «z» final se escribe «s», que es como suena: «parazta» se leía sin la «s»)
    // Con una «s» final, antes de «t» la voz casi no la dice: ahí va una coma («paras, ta»), que deja la «s» entera y no baja el tono
    // (en una enumeración la voz queda en suspenso).
    // Portador «a» + sílaba ACENTUADA («aró», «arán», «ariá»): la «r» entre vocales sale suave y la sílaba acentuada al final sale con
    // el tono de una sílaba dicha sola (medido: «aró» ≈ 216 Hz, igual que la «ro» normal; «paro» daba 142 Hz y «parota» ≈ 160 Hz).
    const portadorTexto = `a${acentuar(silaba)}`;
    let mejor = null;
    for (let intento = 0; intento < 5; intento++) {
      const coma = true; // se corta hasta el silencio final (100 ms seguidos), así no se pierde una «s» o una «n» final
      let portador;
      try { portador = await generar(portadorTexto); } catch (e) { console.log(`  ${archivo}: ${e.message}`); break; }
      const c = cortes(pcm(portador), coma);
      if (!c) { if (args.includes('--detalle')) console.log(`  ${archivo} «${portadorTexto}»: sin corte`); continue; }
      const clip = recortar(portador, c.inicio, c.fin);
      const t = tono(pcm(clip));
      if (args.includes('--detalle')) console.log(`  ${archivo} «${portadorTexto}»: ${t ? semitonos(t, referencia).toFixed(1) : 'sin tono'} st, ${c.caidas} caída(s), ${(c.fin - c.inicio).toFixed(2)} s`);
      if (!t) continue;
      const desfase = semitonos(t, referencia);
      const puntaje = Math.abs(desfase) + (c.caidas > 1 ? 3 : 0); // una rodada pesa como 3 semitonos de desfase
      if (!mejor || puntaje < mejor.puntaje) mejor = { clip, desfase, caidas: c.caidas, puntaje, portador, portadorTexto };
      if (Math.abs(desfase) < 1 && c.caidas === 1) break;
    }
    const antes = desfaseDe(archivo);
    if (!mejor || (!FORZAR && antes !== null && Math.abs(mejor.desfase) >= Math.abs(antes))) {
      resultados.push(`${archivo}: SE QUEDA COMO ESTABA (${antes?.toFixed(1)} st; lo mejor nuevo: ${mejor ? mejor.desfase.toFixed(1) : '—'} st)`);
      continue;
    }
    const ruta = join(CARPETA, `${archivo}.mp3`);
    const copia = join(ORIGINALES, `${archivo}.mp3`);
    if (!existsSync(copia)) copyFileSync(ruta, copia);
    writeFileSync(ruta, mejor.clip);
    mkdirSync(join(ORIGINALES, 'portadores'), { recursive: true });
    writeFileSync(join(ORIGINALES, 'portadores', `${archivo}.mp3`), mejor.portador); // la palabra entera, para revisar el corte
    resultados.push(`${archivo}: ${antes?.toFixed(1)} → ${mejor.desfase.toFixed(1)} semitonos «${mejor.portadorTexto}»${mejor.caidas > 1 ? ' (OJO: 2+ caídas, puede sonar rodada)' : ''}`);
  }
}
await Promise.all([trabajador(), trabajador(), trabajador()]);
console.log(resultados.sort().join('\n'));
console.log('Ahora: node herramientas/igualar-r-suave.mjs y subir VERSION en js/config.js.');
