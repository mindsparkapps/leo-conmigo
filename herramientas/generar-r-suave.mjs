// Genera la «r» suave (vibrante simple) de las sílabas que empiezan con una sola «r» (ra, re, ri, ro, ru…) con ElevenLabs.
//
// Por qué: una sílaba suelta como «ro» suena con «rr» (vibrante múltiple, como al principio de «rosa»). Pero en «dinero» la «r» es
// suave: di-ne-ro. Estas grabaciones (data/voces/silabas/suave/) se usan cuando la sílaba NO va al principio de la palabra ni
// después de n, l o s (ver `rutaDeSilabaEnPalabra` en js/silabas-voz.js).
//
// Método: pedirle a la voz una palabra con la sílaba al final precedida de «pa» («paro», «para», «pare»…); dentro de una palabra
// real la «r» sale suave. Se mide la envolvente del audio (ffmpeg: variable FFMPEG, o el de ImageMagick de este PC): entre la
// primera vocal y el final debe haber UNA sola caída de energía (el golpe de la lengua); con 2 o más sería rodada y se reintenta.
// Se recorta desde ese golpe, con un fundido de entrada corto, y queda «ro», «ra»… con la «r» suave.
//
//   node herramientas/generar-r-suave.mjs            genera lo que falte
//   node herramientas/generar-r-suave.mjs ro ra      solo esas sílabas (las regenera)
// OJO: cortadas del final de «paro» muchas quedaron más graves que las sílabas normales (la voz baja el tono al terminar la palabra).
// herramientas/rehacer-r-suave.mjs las rehace con «a» + sílaba acentuada («aró») y elige el tono más parecido: úsalo después de este.
// Después: subir VERSION en js/config.js y copiar las rutas nuevas a PRECACHE de sw.js y la lista a SUAVES de js/silabas-voz.js
// (el script imprime ambas al terminar).

import { mkdir, writeFile, access, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = join(RAIZ, 'data/voces/silabas/suave');
const LISTA = join(RAIZ, 'data/voces/silabas-suaves.json');
const FFMPEG = process.env.FFMPEG || 'D:/Program Files/ImageMagick-7.1.1-Q16-HDRI/ffmpeg';
const clave = process.env.ELEVENLABS_API_KEY;
if (!clave) { console.error('Falta la variable de entorno ELEVENLABS_API_KEY.'); process.exit(1); }

const { LISTA_DE_SILABAS, archivoDeSilaba } = await import(pathToFileURL(join(RAIZ, 'js/silabas-voz.js')).href);
const { esSilabaConR } = await import(pathToFileURL(join(RAIZ, 'js/core/r-suave.js')).href);

const pedidas = process.argv.slice(2);
const todas = LISTA_DE_SILABAS.map((s) => s.texto).filter(esSilabaConR);
const objetivo = pedidas.length ? pedidas : todas;
const existe = (ruta) => access(ruta).then(() => true, () => false);

async function generar(texto) {
  for (let intento = 0; intento < 6; intento++) {
    const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/5yNXxdAaHAkq8N8bGqwQ?output_format=mp3_44100_128', {
      method: 'POST',
      headers: { 'xi-api-key': clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: texto, model_id: 'eleven_v4', language_code: 'es', apply_text_normalization: 'off',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    });
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 1500 * (intento + 1))); continue; }
    if (!r.ok) throw new Error(`${texto}: ${r.status} ${(await r.text()).slice(0, 200)}`);
    return Buffer.from(await r.arrayBuffer());
  }
  throw new Error(`${texto}: demasiados reintentos`);
}

const PASO_MS = 4;
function envolvente(buffer) {
  const b = execFileSync(FFMPEG, ['-v', 'quiet', '-i', 'pipe:0', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { input: buffer, maxBuffer: 1 << 26 });
  const datos = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4)));
  const paso = 16 * PASO_MS;
  const env = [];
  for (let i = 0; i + paso <= datos.length; i += paso) { let s = 0; for (let k = 0; k < paso; k++) s += datos[i + k] ** 2; env.push(Math.sqrt(s / paso)); }
  return env.map((_, i) => (env[Math.max(0, i - 1)] + env[i] + env[Math.min(env.length - 1, i + 1)]) / 3);
}

/**
 * Busca el golpe de lengua de la «r» en «pa» + sílaba: la primera caída de energía después de la primera vocal.
 * @returns {{ caidas: number, corte: number } | null} `caidas`: cuántas hay desde la primera vocal; `corte`: segundos donde recortar
 */
function buscarGolpe(buffer) {
  const s = envolvente(buffer);
  const pico = Math.max(...s);
  const a = s.findIndex((x) => x > pico * 0.1);
  if (a < 0) return null;
  const v1 = s.slice(a, a + 40).reduce((m, x, i) => (x > s[a + m] ? i : m), 0) + a; // primera vocal: el mayor pico de los primeros 160 ms
  const topeVocal = s[v1];
  const caidas = [];
  const v = 8;
  for (let i = v1 + 6; i < s.length - v; i++) {
    const izq = Math.max(...s.slice(i - v, i));
    const der = Math.max(...s.slice(i + 1, i + v + 1));
    if (s[i] < izq * 0.7 && s[i] < der * 0.7 && s[i] < topeVocal * 0.75 && s[i] <= Math.min(...s.slice(i - 3, i + 4))) caidas.push(i);
  }
  if (!caidas.length) return null;
  // la rodada vibra 2 o más veces seguidas (cada 25 a 50 ms); las caídas lejanas, ya dentro de la vocal final, no cuentan
  const seguidas = caidas.filter((i) => i - caidas[0] <= 22).length; // 88 ms
  return { caidas: seguidas, corte: Math.max(0, (caidas[0] - 3) * PASO_MS / 1000) }; // 12 ms antes del fondo de la caída
}

/** Recorta desde `corte`, con fundido de entrada de 10 ms y sin el silencio del final. */
function recortar(buffer, corte) {
  return execFileSync(FFMPEG, [
    '-v', 'quiet', '-i', 'pipe:0', '-ss', corte.toFixed(3),
    '-af', 'afade=t=in:st=0:d=0.01,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse',
    '-c:a', 'libmp3lame', '-b:a', '128k', '-f', 'mp3', '-',
  ], { input: buffer, maxBuffer: 1 << 26 });
}

await mkdir(CARPETA, { recursive: true });
const registro = (await existe(LISTA)) ? JSON.parse(await readFile(LISTA, 'utf8')) : {};
const pendientes = objetivo.filter((s) => pedidas.length || registro[s]?.metodo !== 'portador');
console.log(`${pendientes.length} sílabas por generar de ${todas.length}`);

let siguiente = 0;
async function trabajador() {
  while (siguiente < pendientes.length) {
    const texto = pendientes[siguiente++];
    let mejor = null;
    for (let intento = 0; intento < 5; intento++) {
      const portador = await generar(`pa${texto}`);
      const golpe = buscarGolpe(portador);
      if (!golpe) continue;
      if (!mejor || golpe.caidas < mejor.golpe.caidas) mejor = { portador, golpe };
      if (golpe.caidas === 1) break;
    }
    if (!mejor) { console.log(`${texto}: SIN GOLPE detectable (se queda sin versión suave)`); delete registro[texto]; continue; }
    await writeFile(join(CARPETA, `${archivoDeSilaba(texto)}.mp3`), recortar(mejor.portador, mejor.golpe.corte));
    registro[texto] = { metodo: 'portador', vibraciones: mejor.golpe.caidas };
    console.log(`${texto}: ${mejor.golpe.caidas} caída(s) en «pa${texto}»`);
  }
}
await Promise.all([trabajador(), trabajador(), trabajador()]);

const ordenado = Object.fromEntries(Object.entries(registro).sort(([a], [b]) => a.localeCompare(b, 'es')));
await writeFile(LISTA, JSON.stringify(ordenado, null, 1) + '\n');
const dudosas = Object.entries(ordenado).filter(([, v]) => v.vibraciones >= 2).map(([s]) => s);
console.log(`Listo: ${Object.keys(ordenado).length} sílabas suaves.${dudosas.length ? ` Con 2 caídas o más (pueden sonar rodadas; revisar a oído): ${dudosas.join(', ')}` : ''}`);
console.log(`SUAVES = ${JSON.stringify(Object.keys(ordenado))}`);
