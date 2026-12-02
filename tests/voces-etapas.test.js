import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ETAPAS_DE_VOCES, TRAMOS, minimoDominadas, archivosDeEtapa, claveDePalabra, dominioPorTramo, etapasAbiertas, megasEstimados,
  puestoDe, tramoActual,
} from '../js/core/voces-etapas.js';

const raiz = new URL('../', import.meta.url);
const frecuencias = { de: 1, casa: 91, mama: 196, tata: 32025, perro: 622, todos: 75 };

/** n palabras con puesto ≤ `puesto` (nombres inventados) con el estado dado. */
const filasDe = (n, estado, puesto = 50) => {
  const f = {};
  const filas = Array.from({ length: n }, (_, i) => { f[`p${puesto}x${estado}${i}`] = puesto; return { palabra: { texto: `p${puesto}x${estado}${i}` }, estado }; });
  return { filas, f };
};

test('claveDePalabra: sin tildes ni mayúsculas, como los nombres de los mp3', () => {
  assert.equal(claveDePalabra('Mamá'), 'mama');
  assert.equal(claveDePalabra(' AÑO '), 'ano');
  assert.equal(claveDePalabra(null), '');
});

test('puestoDe: busca por clave sin tildes y da null si no está', () => {
  assert.equal(puestoDe('Mamá', frecuencias), 196);
  assert.equal(puestoDe('xyz', frecuencias), null);
  assert.equal(puestoDe('casa', undefined), null);
});

test('dominioPorTramo: cuenta dominadas y vocabulario dentro de cada tramo', () => {
  const filas = [
    { palabra: { texto: 'de' }, estado: 'aprendida' },
    { palabra: { texto: 'casa' }, estado: 'completa' },
    { palabra: { texto: 'mamá' }, estado: 'leida' },
    { palabra: { texto: 'perro' }, estado: 'nueva' },
    { palabra: { texto: 'tata' }, estado: 'completa' },
    { palabra: { texto: 'inventada' }, estado: 'completa' },
  ];
  const d = dominioPorTramo({ filas, frecuencias, conVoz: ['de', 'casa', 'todos', 'perro'] });
  const en = (t) => d.find((x) => x.tramo === t);
  assert.equal(en(100).enVocabulario, 2);
  assert.equal(en(100).dominadas, 2);
  assert.equal(en(300).enVocabulario, 3);
  assert.equal(en(300).dominadas, 2);
  assert.equal(en(1000).enVocabulario, 4);
  assert.equal(en(5000).enVocabulario, 4, 'tata (puesto 32025) y la inventada no están entre las 5000');
  assert.equal(en(100).conVoz, 3, 'de (1), todos (75) y casa (91) tienen voz; perro es el 622');
});

test('dominioPorTramo: «leida» y «practica» no cuentan como dominadas', () => {
  const { filas, f } = filasDe(4, 'leida');
  const d = dominioPorTramo({ filas, frecuencias: f });
  assert.equal(d[0].dominadas, 0);
  assert.equal(d[0].enVocabulario, 4);
});

test('un tramo se cumple con el mínimo de dominadas y el 60 % de las que tiene', () => {
  const dom = filasDe(minimoDominadas(100), 'completa');
  assert.equal(dominioPorTramo({ filas: dom.filas, frecuencias: dom.f })[0].cumplido, true);
  const pocas = filasDe(minimoDominadas(100) - 1, 'completa');
  assert.equal(dominioPorTramo({ filas: pocas.filas, frecuencias: pocas.f })[0].cumplido, false, 'menos del mínimo');
  const a = filasDe(10, 'completa', 50);
  const b = filasDe(10, 'nueva', 60);
  const mezcla = dominioPorTramo({ filas: [...a.filas, ...b.filas], frecuencias: { ...a.f, ...b.f } })[0];
  assert.equal(mezcla.dominadas, 10);
  assert.equal(mezcla.cumplido, false, '10 de 20 es 50 %: menos del 60 %');
});

test('un vocabulario chico no cumple los tramos grandes solo por tener pocas palabras en ellos', () => {
  const { filas, f } = filasDe(12, 'completa', 50);
  const d = dominioPorTramo({ filas, frecuencias: f });
  const en = (t) => d.find((x) => x.tramo === t);
  assert.equal(en(100).cumplido, true, '12 dominadas cumplen el tramo 100 (mínimo 10)');
  assert.equal(en(500).cumplido, false, 'el tramo 500 pide 50');
  assert.equal(en(5000).cumplido, false);
  assert.equal(tramoActual(d), 200, 'el tramo 200 pide 20');
  assert.deepEqual([minimoDominadas(100), minimoDominadas(500), minimoDominadas(1000), minimoDominadas(5000)], [10, 50, 100, 500]);
  const otras = Object.fromEntries(Array.from({ length: 488 }, (_, i) => [`v${i}`, 1 + i]));
  const con = dominioPorTramo({ filas, frecuencias: { ...f, ...otras }, conVoz: Object.keys(otras) }).find((x) => x.tramo === 500);
  assert.equal(con.conVoz, 488);
  assert.ok(con.fraccion < 0.05, 'la barra muestra lo poco que domina «de las 500»: 12 de 488');
});

test('tramoActual: el primero que no cumple (y null si cumple todos)', () => {
  const cumple = (hasta) => TRAMOS.map((tramo) => ({ tramo, cumplido: tramo <= hasta }));
  assert.equal(tramoActual(cumple(0)), 100);
  assert.equal(tramoActual(cumple(200)), 300);
  assert.equal(tramoActual(cumple(5000)), null);
});

test('etapasAbiertas: se abren en orden según el tramo que requiere cada una', () => {
  const dominio = (cumplidos) => TRAMOS.map((tramo) => ({ tramo, cumplido: cumplidos.includes(tramo) }));
  assert.deepEqual(etapasAbiertas(dominio([])), []);
  assert.deepEqual(etapasAbiertas(dominio([100])), [1]);
  assert.deepEqual(etapasAbiertas(dominio([100, 500])), [1, 2]);
  assert.deepEqual(etapasAbiertas(dominio([500, 1000])), [], 'sin el tramo 100 no se abre ninguna: es en orden');
  assert.deepEqual(etapasAbiertas(dominio(TRAMOS)), [1, 2, 3, 4, 5]);
});

test('las etapas piden un tramo que existe en la barra', () => {
  for (const e of ETAPAS_DE_VOCES) assert.ok(TRAMOS.includes(e.requiere), `la etapa ${e.id} pide el tramo ${e.requiere}`);
  assert.deepEqual(ETAPAS_DE_VOCES.map((e) => e.hasta), [500, 1000, 2000, 3000, 5000]);
});

test('archivosDeEtapa y megasEstimados', () => {
  const etapas = { 500: ['como', 'ha'], 1000: [] };
  assert.deepEqual(archivosDeEtapa(etapas, ETAPAS_DE_VOCES[0]), ['data/voces/como.mp3', 'data/voces/ha.mp3']);
  assert.deepEqual(archivosDeEtapa(etapas, ETAPAS_DE_VOCES[4]), []);
  assert.equal(megasEstimados(1024), 12);
});

test('datos reales: cada mp3 de las etapas existe, está en el índice y NO está en PRECACHE', () => {
  const { etapas } = JSON.parse(readFileSync(new URL('data/voces/etapas-vocabulario.json', raiz), 'utf8'));
  const indice = new Set(JSON.parse(readFileSync(new URL('data/voces/indice.json', raiz), 'utf8').replace(/^﻿/, '')));
  const sw = readFileSync(new URL('sw.js', raiz), 'utf8');
  for (const e of ETAPAS_DE_VOCES) assert.ok(etapas[String(e.hasta)]?.length, `la etapa ${e.id} tiene voces`);
  for (const nombre of Object.values(etapas).flat()) {
    assert.ok(indice.has(nombre), `${nombre} no está en indice.json`);
    assert.ok(!sw.includes(`'data/voces/${nombre}.mp3'`), `${nombre}.mp3 no debe estar en PRECACHE`);
  }
});

test('datos reales: las etapas son puestos de uso crecientes y la lista de frecuencia las respalda', () => {
  const { etapas } = JSON.parse(readFileSync(new URL('data/voces/etapas-vocabulario.json', raiz), 'utf8'));
  const frec = JSON.parse(readFileSync(new URL('data/frecuencia-5000.json', raiz), 'utf8'));
  let anterior = 0;
  for (const e of ETAPAS_DE_VOCES) {
    for (const nombre of etapas[String(e.hasta)]) {
      assert.ok(frec[nombre] > anterior && frec[nombre] <= e.hasta, `${nombre} (${frec[nombre]}) debe estar entre ${anterior + 1} y ${e.hasta}`);
    }
    anterior = e.hasta;
  }
});

test('sw.js y el módulo comparten el nombre de la caché de voces, y los archivos nuevos están en PRECACHE', async () => {
  const sw = readFileSync(new URL('sw.js', raiz), 'utf8');
  const { NOMBRE_CACHE_VOCES } = await import('../js/core/voces-etapas.js');
  assert.ok(sw.includes(`const CACHE_VOCES = '${NOMBRE_CACHE_VOCES}'`));
  assert.ok(!NOMBRE_CACHE_VOCES.startsWith('leo-conmigo-'), 'si no, activate la borraría al actualizar');
  for (const f of ['js/core/voces-etapas.js', 'js/voces-etapas.js', 'js/adulto/voces-etapas.js', 'data/frecuencia-5000.json', 'data/voces/etapas-vocabulario.json']) {
    assert.ok(sw.includes(`'${f}'`), `${f} no está en PRECACHE`);
  }
});
