// Iguala el volumen de las sílabas con «r» suave (data/voces/silabas/suave/) al de las sílabas normales: a cada archivo se le aplica
// la ganancia que le falta (se mide como en medir-r-suave.mjs) con un limitador para que no se corte, y se mide de nuevo; si el limitador
// se comió parte de la subida, se repite una vez. Después anota el nuevo `nivelDb` en data/voces/silabas-suaves.json (queda cerca de 0).
//
// OJO: reescribe los mp3. Si se regeneran con generar-r-suave.mjs hay que volver a correr este script.
//   node herramientas/igualar-r-suave.mjs

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FFMPEG = process.env.FFMPEG || 'D:/Program Files/ImageMagick-7.1.1-Q16-HDRI/ffmpeg';
const LISTA = join(RAIZ, 'data/voces/silabas-suaves.json');
const NORMALES = ['ma', 'pa', 'ta', 'ca', 'no', 'so', 'la', 'di', 'ne', 'pe', 'mo', 'ti', 'lu', 'ga', 'fa', 'ba', 'se', 'me', 'te', 'sa'];
const TOLERANCIA_DB = 0.7;

const { archivoDeSilaba } = await import(pathToFileURL(join(RAIZ, 'js/silabas-voz.js')).href);

function pcm(ruta) {
  const b = execFileSync(FFMPEG, ['-v', 'quiet', '-i', ruta, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4)));
}
function rmsDb(ruta) {
  const d = pcm(ruta);
  let pico = 0;
  for (const x of d) pico = Math.max(pico, Math.abs(x));
  let s = 0;
  let n = 0;
  for (const x of d) if (Math.abs(x) > pico * 0.1) { s += x * x; n++; }
  return 20 * Math.log10(Math.sqrt(s / Math.max(1, n)));
}
function aplicarGanancia(ruta, db) {
  const salida = execFileSync(FFMPEG, [
    '-v', 'quiet', '-i', ruta, '-af', `volume=${db.toFixed(2)}dB,alimiter=limit=0.89:level=disabled`,
    '-c:a', 'libmp3lame', '-b:a', '128k', '-f', 'mp3', '-',
  ], { maxBuffer: 1 << 26 });
  writeFileSync(ruta, salida);
}

const normales = NORMALES.map((s) => rmsDb(join(RAIZ, 'data/voces/silabas', `${archivoDeSilaba(s)}.mp3`)));
const referencia = normales.reduce((a, b) => a + b, 0) / normales.length;
console.log(`Referencia (sílabas normales): ${referencia.toFixed(1)} dB`);

const registro = JSON.parse(readFileSync(LISTA, 'utf8'));
let cambiadas = 0;
for (const silaba of Object.keys(registro)) {
  const ruta = join(RAIZ, 'data/voces/silabas/suave', `${archivoDeSilaba(silaba)}.mp3`);
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const falta = referencia - rmsDb(ruta);
    if (Math.abs(falta) <= TOLERANCIA_DB) break;
    aplicarGanancia(ruta, falta);
    if (vuelta === 0) cambiadas += 1;
  }
  registro[silaba].nivelDb = Math.round((rmsDb(ruta) - referencia) * 10) / 10;
}
writeFileSync(LISTA, JSON.stringify(registro, null, 1) + '\n');
const niveles = Object.values(registro).map((v) => v.nivelDb);
console.log(`${cambiadas} archivos igualados. Ahora: media ${(niveles.reduce((a, b) => a + b, 0) / niveles.length).toFixed(1)} dB, de ${Math.min(...niveles)} a ${Math.max(...niveles)} dB respecto a las normales.`);
