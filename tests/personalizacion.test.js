import test from 'node:test';
import assert from 'node:assert/strict';
import { cumplePersonalizacion, tieneVozPropia, origenDeImagen } from '../js/core/personalizacion.js';

test('personalización de una palabra: voz propia, foto, pictograma e icono', () => {
  const catalogo = { medioAudioId: 'catalogo:data/voces/pan.mp3', emoji: '🍞' };
  const propia = { medioAudioId: 'abc', medioImagenId: 'img', emoji: '🍞' };
  const picto = { medioImagenId: 'img2', arasaacId: 5 };
  assert.equal(tieneVozPropia(catalogo), false);
  assert.equal(tieneVozPropia(propia), true);
  assert.deepEqual([catalogo, propia, picto, {}].map(origenDeImagen), ['icono', 'foto', 'pictograma', 'ninguna']);
  assert.equal(cumplePersonalizacion(propia, 'foto-voz'), true);
  assert.equal(cumplePersonalizacion(catalogo, 'sin'), true);
  assert.equal(cumplePersonalizacion(picto, 'sin'), true);
  assert.equal(cumplePersonalizacion(picto, 'pictograma'), true);
  assert.equal(cumplePersonalizacion(catalogo, 'personalizadas'), false);
  assert.equal(cumplePersonalizacion(null, 'voz'), false);
  assert.equal(cumplePersonalizacion(null, 'todas'), true);
});
