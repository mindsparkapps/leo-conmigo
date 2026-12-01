// Genera por la API de ElevenLabs (voz Catalina) las palabras de una lista (una por línea) y las integra:
// data/voces/<palabra sin tildes>.mp3, data/voces/indice.json y PRECACHE de sw.js. Guía: docs/voces-elevenlabs.md
//
//   node herramientas/generar-palabras.mjs data/voces/top1000-a-generar.txt [--max=N] [--probar]
//
// Salta lo que ya tiene mp3. No sube VERSION ni hace commit.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const VOZ = '5yNXxdAaHAkq8N8bGqwQ'; // Catalina
const CLAVE = process.env.ELEVENLABS_API_KEY;
if (!CLAVE) throw new Error('Falta la variable de entorno ELEVENLABS_API_KEY (ver docs/voces-elevenlabs.md)');

const archivoLista = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!archivoLista) throw new Error('Uso: node herramientas/generar-palabras.mjs <lista.txt> [--max=N] [--probar]');
const MAX = Number(process.argv.find((a) => a.startsWith('--max='))?.split('=')[1] ?? Infinity);
const PARALELO = 3;
const sinTildes = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const ruta = (r) => join(RAIZ, r);

async function generar(texto) {
  for (let intento = 1; intento <= 4; intento++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': CLAVE, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: texto, model_id: 'eleven_v4', language_code: 'es', voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    if (r.status === 429 || r.status >= 500) { await new Promise((s) => setTimeout(s, 2000 * intento)); continue; }
    throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  }
  throw new Error('demasiados reintentos');
}

const vistos = new Set();
const todas = readFileSync(ruta(archivoLista), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  .map((texto) => ({ texto, archivo: `data/voces/${sinTildes(texto)}.mp3` }))
  .filter((t) => !vistos.has(t.archivo) && vistos.add(t.archivo));
const pendientes = todas.filter((t) => !existsSync(ruta(t.archivo))).slice(0, MAX);
console.log(`${pendientes.length} por generar (de ${todas.length} en la lista)`);
if (process.argv.includes('--probar')) process.exit(0);

const hechos = todas.filter((t) => existsSync(ruta(t.archivo)));
let siguiente = 0;
let fallo = null;
async function obrero() {
  while (!fallo && siguiente < pendientes.length) {
    const t = pendientes[siguiente++];
    try {
      writeFileSync(ruta(t.archivo), await generar(t.texto));
      if (!hechos.includes(t)) hechos.push(t);
      if (siguiente % 25 === 0) console.log(`  ${siguiente}/${pendientes.length}`);
    } catch (e) { fallo = `${t.texto}: ${e.message}`; }
  }
}
await Promise.all(Array.from({ length: PARALELO }, obrero));
if (fallo) console.log('ERROR:', fallo, '(lo ya generado se integra igual)');

// ---- integrar ----
const bruto = readFileSync(ruta('data/voces/indice.json'), 'utf8');
const bom = bruto.startsWith('﻿') ? '﻿' : '';
const indice = JSON.parse(bruto.replace(/^﻿/, ''));
for (const t of hechos) { const k = sinTildes(t.texto); if (!indice.includes(k)) indice.push(k); }
writeFileSync(ruta('data/voces/indice.json'), bom + JSON.stringify(indice.sort()));

let sw = readFileSync(ruta('sw.js'), 'utf8');
const crlf = sw.includes('\r\n');
sw = sw.replace(/\r\n/g, '\n');
const lineas = hechos.filter((t) => !sw.includes(`'${t.archivo}'`)).map((t) => `  '${t.archivo}',\n`).join('');
sw = sw.replace("  'data/voces/indice.json',\n", `  'data/voces/indice.json',\n${lineas}`);
writeFileSync(ruta('sw.js'), crlf ? sw.replace(/\n/g, '\r\n') : sw);
console.log(`integradas: ${hechos.length}. Falta: subir VERSION en js/config.js, npm test y commit.`);
