// Mide qué tan bajas salieron las sílabas con «r» suave (data/voces/silabas/suave/) frente a las sílabas normales y lo anota como
// `nivelDb` en data/voces/silabas-suaves.json (negativo = más baja; p. ej. -11.5 dB ≈ hay que subirla ×3,8 para igualarla).
// La pantalla de Ajustes lo muestra junto a cada sonido para elegir el volumen de la «r» suave.
//
// Medida: RMS de lo que suena (muestras por encima del 10 % del pico), en dB, contra el promedio de 20 sílabas normales sin «r».
// Usa ffmpeg (variable FFMPEG, o el de ImageMagick de este PC).
//   node herramientas/medir-r-suave.mjs

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FFMPEG = process.env.FFMPEG || 'D:/Program Files/ImageMagick-7.1.1-Q16-HDRI/ffmpeg';
const LISTA = join(RAIZ, 'data/voces/silabas-suaves.json');
const NORMALES = ['ma', 'pa', 'ta', 'ca', 'no', 'so', 'la', 'di', 'ne', 'pe', 'mo', 'ti', 'lu', 'ga', 'fa', 'ba', 'se', 'me', 'te', 'sa'];

const { archivoDeSilaba } = await import(pathToFileURL(join(RAIZ, 'js/silabas-voz.js')).href);

function rmsDb(ruta) {
  const b = execFileSync(FFMPEG, ['-v', 'quiet', '-i', ruta, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
  const d = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4)));
  let pico = 0;
  for (const x of d) pico = Math.max(pico, Math.abs(x));
  let s = 0;
  let n = 0;
  for (const x of d) if (Math.abs(x) > pico * 0.1) { s += x * x; n++; }
  return 20 * Math.log10(Math.sqrt(s / Math.max(1, n)));
}

const normales = NORMALES.map((s) => rmsDb(join(RAIZ, 'data/voces/silabas', `${archivoDeSilaba(s)}.mp3`)));
const referencia = normales.reduce((a, b) => a + b, 0) / normales.length;
const registro = JSON.parse(readFileSync(LISTA, 'utf8'));
for (const silaba of Object.keys(registro)) {
  const db = rmsDb(join(RAIZ, 'data/voces/silabas/suave', `${archivoDeSilaba(silaba)}.mp3`)) - referencia;
  registro[silaba].nivelDb = Math.round(db * 10) / 10;
}
writeFileSync(LISTA, JSON.stringify(registro, null, 1) + '\n');
const niveles = Object.values(registro).map((v) => v.nivelDb);
console.log(`Referencia (sílabas normales): ${referencia.toFixed(1)} dB. ${niveles.length} sílabas suaves: media ${(niveles.reduce((a, b) => a + b, 0) / niveles.length).toFixed(1)} dB, de ${Math.min(...niveles)} a ${Math.max(...niveles)} dB.`);
