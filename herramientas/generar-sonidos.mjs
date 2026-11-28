// Genera los efectos de sonido de la app con la API de efectos de sonido de ElevenLabs (POST /v1/sound-generation).
// Clave: variable de entorno de usuario ELEVENLABS_API_KEY (nunca va al repositorio). Salta lo que ya existe; `--forzar` regenera.
//   node herramientas/generar-sonidos.mjs            genera lo que falte
//   node herramientas/generar-sonidos.mjs --forzar   regenera todo
// Los mp3 quedan en data/sonidos/ y se anotan a mano en PRECACHE de sw.js (y se sube VERSION).

import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Una sola hoja. La muestra actual (data/sonidos/pagina.mp3) se eligió a oído entre tres generaciones: la generación no es repetible,
// así que el script no la regenera si el archivo existe (usa --forzar solo si de verdad se quiere otra).
const TEXTO_PAGINA = 'Clean dry studio recording of one single page of a paperback book being turned, one short soft paper swish, '
  + 'no background noise, no room reverb, no hiss, no music, no voice';
const SONIDOS = [{ archivo: 'data/sonidos/pagina.mp3', texto: TEXTO_PAGINA, segundos: 0.8 }];

const clave = process.env.ELEVENLABS_API_KEY;
if (!clave) {
  console.error('Falta la variable de entorno ELEVENLABS_API_KEY.');
  process.exit(1);
}
const forzar = process.argv.includes('--forzar');

for (const s of SONIDOS) {
  const destino = resolve(RAIZ, s.archivo);
  const existe = await access(destino).then(() => true, () => false);
  if (existe && !forzar) {
    console.log(`ya existe: ${s.archivo}`);
    continue;
  }
  const r = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': clave, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: s.texto, duration_seconds: s.segundos, prompt_influence: 0.85 }),
  });
  if (!r.ok) {
    console.error(`${s.archivo}: error ${r.status} ${(await r.text()).slice(0, 300)}`);
    process.exitCode = 1;
    continue;
  }
  await mkdir(dirname(destino), { recursive: true });
  await writeFile(destino, Buffer.from(await r.arrayBuffer()));
  console.log(`generado: ${s.archivo}`);
}
