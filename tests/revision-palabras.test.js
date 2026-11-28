import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  armarFilasDeRevision, aprobacionesDe, conCampo, conTodo, conTodoDeVarias, estaAprobadaDelTodo, filtrarFilasDeRevision, resumenDeRevision,
} from '../js/core/revision-palabras.js';
import { esRSuave, esSilabaConR } from '../js/core/r-suave.js';
import { RUTAS_DE_SILABAS_SUAVES, rutaDeSilaba, rutaDeSilabaEnPalabra, rutaDeSilabaSuave } from '../js/silabas-voz.js';

const catalogo = [
  { texto: 'dinero', silabas: ['di', 'ne', 'ro'], emoji: '💵' },
  { texto: 'casa', silabas: ['ca', 'sa'], emoji: '🏠' },
];
const banco = [
  { texto: 'a', silabas: ['a'], nivel: 'E01', modelo: 'abeja', emoji: '🐝' },
  { texto: 'a', silabas: ['a'], nivel: 'E01', modelo: 'avión', emoji: '✈️' },
  { texto: 'casa', silabas: ['ca', 'sa'], nivel: 'E07', emoji: '🏠' },
];

test('la «r» suave: solo cuando no va al principio ni después de n, l o s', () => {
  assert.equal(esSilabaConR('ro'), true);
  assert.equal(esSilabaConR('rro'), false);
  assert.equal(esSilabaConR('tro'), false);
  assert.equal(esRSuave(['di', 'ne', 'ro'], 2), true); // dinero
  assert.equal(esRSuave(['ro', 'sa'], 0), false); // rosa
  assert.equal(esRSuave(['en', 'ri', 'que'], 1), false); // Enrique
  assert.equal(esRSuave(['al', 're', 'de', 'dor'], 1), false); // alrededor
  assert.equal(esRSuave(['pa', 'ra'], 1), true);
  assert.equal(esRSuave(['ca', 'sa'], 1), false);
});

test('la sílaba de «dinero» usa la grabación de «r» suave; «rosa» y «Enrique», la de siempre', () => {
  const suave = rutaDeSilabaSuave('ro');
  assert.ok(suave && suave.includes('/suave/'));
  assert.equal(rutaDeSilabaEnPalabra(['di', 'ne', 'ro'], 2), suave);
  assert.equal(rutaDeSilabaEnPalabra(['ro', 'sa'], 0), rutaDeSilaba('ro'));
  assert.equal(rutaDeSilabaEnPalabra(['en', 'ri', 'que'], 1), rutaDeSilaba('ri'));
  assert.equal(rutaDeSilabaEnPalabra(['Di', 'Ne', 'Ro'], 2), suave); // mayúsculas de una oración
  assert.notEqual(suave, rutaDeSilaba('ro'));
});

test('cada grabación de «r» suave existe como archivo', () => {
  assert.ok(RUTAS_DE_SILABAS_SUAVES.length > 50);
  for (const ruta of RUTAS_DE_SILABAS_SUAVES) assert.ok(existsSync(new URL(`../${ruta}`, import.meta.url)), `falta ${ruta}`);
});

test('armarFilasDeRevision: catálogo y banco, sin repetir claves', () => {
  const filas = armarFilasDeRevision({ catalogo, banco });
  assert.deepEqual(filas.map((f) => f.clave), ['cat:dinero', 'cat:casa', 'esc:abeja', 'esc:avión', 'esc:casa']);
  assert.equal(filas.find((f) => f.clave === 'esc:abeja').decir, 'abeja');
  assert.equal(armarFilasDeRevision({ catalogo: [...catalogo, ...catalogo] }).length, 2);
});

test('aprobaciones: por campo, todo a la vez y sin tocar lo anterior', () => {
  let a = {};
  a = conCampo(a, 'cat:casa', 'imagen', true);
  assert.deepEqual(aprobacionesDe(a, 'cat:casa'), { imagen: true, palabra: false, lectura: false, mala: false });
  assert.equal(estaAprobadaDelTodo(a, 'cat:casa'), false);
  const b = conTodo(a, 'cat:casa', true);
  assert.equal(estaAprobadaDelTodo(b, 'cat:casa'), true);
  assert.equal(estaAprobadaDelTodo(a, 'cat:casa'), false); // `a` no cambió
  assert.deepEqual(conTodo(b, 'cat:casa', false), {}); // sin nada aprobado, la fila se quita
  assert.throws(() => conCampo({}, 'x', 'otro', true));
  const varias = conTodoDeVarias({}, ['cat:casa', 'cat:dinero']);
  assert.equal(estaAprobadaDelTodo(varias, 'cat:dinero'), true);
});

test('filtros: por aprobación, origen y búsqueda', () => {
  const filas = armarFilasDeRevision({ catalogo, banco });
  let a = conTodo({}, 'cat:casa', true);
  a = conCampo(a, 'cat:dinero', 'palabra', true);
  const claves = (opciones) => filtrarFilasDeRevision(filas, a, opciones).map((f) => f.clave);
  assert.deepEqual(claves({ filtro: 'aprobadas' }), ['cat:casa']);
  assert.deepEqual(claves({ filtro: 'palabra' }), ['cat:dinero', 'cat:casa']);
  assert.deepEqual(claves({ filtro: 'sin-imagen', origen: 'catalogo' }), ['cat:dinero']);
  assert.equal(claves({ filtro: 'nada' }).length, 3);
  assert.equal(claves({ filtro: 'pendientes' }).length, 4);
  assert.deepEqual(claves({ busqueda: 'AVION' }), ['esc:avión']);
  assert.deepEqual(resumenDeRevision(filas, a), { total: 5, imagen: 1, palabra: 2, lectura: 1, todo: 1, malas: 0 });
});

test('«mala»: se marca aparte, entra al filtro de malas y no cuenta como aprobada del todo', () => {
  const filas = armarFilasDeRevision({ catalogo, banco });
  let a = conTodo({}, 'cat:casa', true);
  a = conCampo(a, 'cat:dinero', 'mala', true);
  assert.equal(aprobacionesDe(a, 'cat:dinero').mala, true);
  assert.equal(aprobacionesDe(a, 'cat:dinero').imagen, false); // marcar mala no toca las aprobaciones
  assert.deepEqual(filtrarFilasDeRevision(filas, a, { filtro: 'malas' }).map((f) => f.clave), ['cat:dinero']);
  assert.equal(filtrarFilasDeRevision(filas, a, { filtro: 'sin-malas' }).length, 4);
  // una mala no está en ninguna otra lista (solo en «Todas» y «Malas»)
  for (const filtro of ['nada', 'pendientes', 'sin-imagen', 'sin-palabra', 'sin-lectura', 'imagen', 'palabra', 'lectura', 'aprobadas']) {
    assert.ok(!filtrarFilasDeRevision(filas, a, { filtro }).some((f) => f.clave === 'cat:dinero'), `mala en «${filtro}»`);
  }
  assert.ok(filtrarFilasDeRevision(filas, a, { filtro: 'todas' }).some((f) => f.clave === 'cat:dinero'));
  // una aprobada del todo que luego se marca mala deja de estar aprobada del todo
  const b = conCampo(a, 'cat:casa', 'mala', true);
  assert.equal(estaAprobadaDelTodo(b, 'cat:casa'), false);
  assert.deepEqual(filtrarFilasDeRevision(filas, b, { filtro: 'aprobadas' }), []);
  assert.deepEqual(resumenDeRevision(filas, b), { total: 5, imagen: 1, palabra: 1, lectura: 1, todo: 0, malas: 2 });
  // aprobar todo quita la marca de mala; desaprobar todo la conserva
  assert.equal(aprobacionesDe(conTodo(b, 'cat:casa', true), 'cat:casa').mala, false);
  assert.equal(aprobacionesDe(conTodo(b, 'cat:casa', false), 'cat:casa').mala, true);
  // una fila con solo la marca de mala se guarda; al quitarla, se borra
  const c = conCampo({}, 'cat:casa', 'mala', true);
  assert.deepEqual(Object.keys(c), ['cat:casa']);
  assert.deepEqual(conCampo(c, 'cat:casa', 'mala', false), {});
});

import { ejemplosDeRSuave } from '../js/core/r-suave.js';

test('ejemplosDeRSuave: la palabra más corta por cada sílaba con «r» suave', () => {
  const palabras = [
    { texto: 'dinero', silabas: ['di', 'ne', 'ro'] },
    { texto: 'tablero', silabas: ['ta', 'ble', 'ro'] },
    { texto: 'oro', silabas: ['o', 'ro'] },
    { texto: 'rosa', silabas: ['ro', 'sa'] }, // «ro» al principio: rodada, no cuenta
    { texto: 'honra', silabas: ['hon', 'ra'] }, // tras «n»: rodada, no cuenta
    { texto: 'para', silabas: ['pa', 'ra'] },
  ];
  const e = ejemplosDeRSuave(palabras, () => true);
  assert.deepEqual(e.map((x) => [x.silaba, x.texto, x.indice]), [['ra', 'para', 1], ['ro', 'oro', 1]]);
  assert.deepEqual(ejemplosDeRSuave(palabras, (s) => s === 'ro').map((x) => x.silaba), ['ro']);
  assert.deepEqual(ejemplosDeRSuave([], () => true), []);
});

import { claveDeAjusteSuave, silabaDeClaveSuave } from '../js/silabas-voz.js';
import { normalizarAjustes } from '../js/core/modelos.js';

test('ajustes de la «r» suave: una grabación rehecha usa «sílaba@2» y lo de la grabación anterior se ignora', () => {
  assert.equal(claveDeAjusteSuave('ro'), 'ro@2'); // rehecha
  assert.equal(claveDeAjusteSuave('rar'), 'rar'); // no se rehízo («tirar» estaba bien)
  assert.equal(silabaDeClaveSuave('ro@2'), 'ro');
  assert.equal(silabaDeClaveSuave('ro'), null); // ajuste de la «ro» anterior
  assert.equal(silabaDeClaveSuave('rar'), 'rar');
  assert.equal(claveDeAjusteSuave('ri'), 'ri@3'); // «ri» se rehízo dos veces
  assert.equal(silabaDeClaveSuave('ri@2'), null);
  const a = normalizarAjustes({ volumenRSuaveSilabas: { 'ro@2': 80, ran: 50 }, ejemplosRBien: ['rar', 'rás@2'], ejemplosRListos: ['ro'] });
  assert.deepEqual(a.volumenRSuaveSilabas, { 'ro@2': 80, ran: 50 });
  assert.deepEqual(a.ejemplosRBien, ['rar', 'rás@2']);
  assert.equal(a.ejemplosRListos, undefined); // la lista vieja se dejó de leer: todas vuelven a mostrarse
});

import { marcarFaltantes, conPalabraAgregada, conAjusteDeFalta } from '../js/core/revision-palabras.js';

test('palabras agregadas a mano y filtros «falta sonido» / «falta palabra»', () => {
  const agregadas = conPalabraAgregada(conPalabraAgregada([], 'Zapato', ['za', 'pa', 'to']), 'zapato', ['za', 'pa', 'to']);
  assert.equal(agregadas.length, 1); // sin repetir
  const filas = armarFilasDeRevision({ catalogo: [{ texto: 'casa', silabas: ['ca', 'sa'] }], agregadas });
  assert.deepEqual(filas.map((f) => [f.clave, f.origen]), [['cat:casa', 'catalogo'], ['add:zapato', 'agregada']]);
  marcarFaltantes(filas, { tieneSonido: (s, i) => s[i] !== 'za', tieneClip: (t) => t === 'casa' });
  assert.deepEqual(filas[1].faltanSonidos, ['za']);
  assert.equal(filas[1].faltaPalabra, true);
  assert.equal(filas[0].faltaPalabra, false);
  assert.deepEqual(filtrarFilasDeRevision(filas, {}, { filtro: 'falta-sonido' }).map((f) => f.texto), ['Zapato']);
  assert.deepEqual(filtrarFilasDeRevision(filas, {}, { filtro: 'falta-palabra' }).map((f) => f.texto), ['Zapato']);
  assert.deepEqual(filtrarFilasDeRevision(filas, {}, { origen: 'agregada' }).map((f) => f.texto), ['Zapato']);
  // falso positivo: se desmarca a mano y deja de salir en «falta palabra»; se marca a mano algo que no se detectó
  let ajustes = conAjusteDeFalta({}, filas[1], 'palabra', false);
  ajustes = conAjusteDeFalta(ajustes, filas[0], 'sonido', true);
  marcarFaltantes(filas, { tieneSonido: (s, i) => s[i] !== 'za', tieneClip: (t) => t === 'casa', ajustes });
  assert.equal(filas[1].faltaPalabra, false);
  assert.deepEqual(filtrarFilasDeRevision(filas, {}, { filtro: 'falta-palabra' }), []);
  assert.deepEqual(filtrarFilasDeRevision(filas, {}, { filtro: 'falta-sonido' }).map((f) => f.texto), ['casa', 'Zapato']);
  assert.deepEqual(conAjusteDeFalta(ajustes, filas[1], 'palabra', true)[filas[1].clave], undefined); // volver a lo detectado quita el ajuste
});
