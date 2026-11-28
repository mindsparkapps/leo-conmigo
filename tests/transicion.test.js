import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarTransicion, TRANSICION_POR_DEFECTO } from '../js/core/transicion.js';
import { normalizarAjustes } from '../js/core/modelos.js';
import { normalizarParticulas, PARTICULAS_POR_DEFECTO } from '../js/core/particulas.js';

test('normalizarTransicion: por defecto burbujas de colores y color válido', () => {
  assert.deepEqual(normalizarTransicion(undefined), TRANSICION_POR_DEFECTO);
  assert.equal(TRANSICION_POR_DEFECTO.estilo, 'colores');
  assert.deepEqual(normalizarTransicion({ estilo: 'burbujas', color: '#FF8800' }), { estilo: 'burbujas', color: '#ff8800' });
  assert.deepEqual(normalizarTransicion({ estilo: 'raro', color: 'rojo' }), TRANSICION_POR_DEFECTO);
  assert.equal(normalizarTransicion({ estilo: 'ninguna' }).estilo, 'ninguna');
});

test('normalizarParticulas: acota tamaño y dispersión entre 0,4 y 3', () => {
  assert.deepEqual(normalizarParticulas(undefined), PARTICULAS_POR_DEFECTO);
  assert.deepEqual(normalizarParticulas({ tamano: 99, dispersion: 0 }), { tamano: 3, dispersion: 0.4 });
  assert.deepEqual(normalizarParticulas({ tamano: '1.5', dispersion: 'x' }), { tamano: 1.5, dispersion: 1 });
  assert.deepEqual(normalizarAjustes({ particulas: { tamano: 2 } }).particulas, { tamano: 2, dispersion: 1 });
});

test('volumenRSuave: por defecto 100 % y acotado entre 50 y 300', () => {
  assert.equal(normalizarAjustes({}).volumenRSuave, 100);
  assert.equal(normalizarAjustes({ volumenRSuave: 20 }).volumenRSuave, 50);
  assert.equal(normalizarAjustes({ volumenRSuave: 9999 }).volumenRSuave, 300);
  assert.equal(normalizarAjustes({ volumenRSuave: 400 }).volumenRSuave, 300); // el 400 % de antes de igualar los archivos se queda en el tope
  assert.equal(normalizarAjustes({ volumenRSuave: 'x' }).volumenRSuave, 100);
  assert.equal(normalizarAjustes({ volumenRSuave: 230 }).volumenRSuave, 230);
});

test('los ajustes del perfil traen la transición normalizada', () => {
  assert.deepEqual(normalizarAjustes({}).transicion, TRANSICION_POR_DEFECTO);
  assert.equal(normalizarAjustes({ transicion: { estilo: 'burbujas', color: '#112233' } }).transicion.color, '#112233');
});
