import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AJUSTES_CALENDARIO_POR_DEFECTO, normalizarAjustesCalendario, caraDe, porcentajeDelDia, resumenDelDia, semanaDeEstudio,
} from '../js/core/calendario.js';
import { normalizarAjustes } from '../js/core/modelos.js';

// Miércoles 2026-11-25 (hora local). Semana: lunes 2026-11-23 a domingo 2026-11-29.
const HOY = new Date(2026, 10, 25, 12, 0, 0);
const en = (dia, hora, minutos = 5, extra = {}) => ({
  id: `${dia}-${hora}`,
  inicio: new Date(2026, 10, dia, hora, 0, 0).toISOString(),
  fin: new Date(2026, 10, dia, hora, minutos, 0).toISOString(),
  ensayos: [{ elementoId: 'p1', actividad: 'L1' }, { elementoId: 'p2', actividad: 'L4' }],
  ...extra,
});

test('normalizarAjustesCalendario: acota y mantiene feliz por encima de neutra', () => {
  assert.deepEqual(normalizarAjustesCalendario(undefined), AJUSTES_CALENDARIO_POR_DEFECTO);
  assert.deepEqual(normalizarAjustesCalendario({ metaSesiones: 99, caraNeutra: 0, caraFeliz: 0 }), { metaSesiones: 10, caraNeutra: 1, caraFeliz: 2 });
  assert.deepEqual(normalizarAjustesCalendario({ caraNeutra: 5, caraFeliz: 2 }), { metaSesiones: 3, caraNeutra: 5, caraFeliz: 6 });
  assert.equal(normalizarAjustes({ calendario: { metaSesiones: 4 } }).calendario.metaSesiones, 4);
  assert.deepEqual(normalizarAjustes({}).calendario, AJUSTES_CALENDARIO_POR_DEFECTO);
});

test('caraDe y porcentajeDelDia siguen los umbrales configurados', () => {
  const a = { metaSesiones: 4, caraNeutra: 2, caraFeliz: 4 };
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => caraDe(n, a)), ['triste', 'triste', 'neutra', 'neutra', 'feliz', 'feliz']);
  assert.deepEqual([0, 1, 2, 4, 9].map((n) => porcentajeDelDia(n, a)), [0, 25, 50, 100, 100]);
});

test('resumenDelDia: cuenta solo sesiones completas, suma el tiempo y separa lectura de escritura', () => {
  const sesiones = [
    en(25, 9, 10),
    en(25, 15, 5, { tipo: 'escritura', ensayos: [{ elementoId: 'esc:sol', actividad: 'E07' }] }),
    en(25, 18, 30, { interrumpida: true }),
    en(25, 19, 30, { deleted: true }),
    en(24, 9),
  ];
  const r = resumenDelDia(sesiones, '2026-11-25');
  assert.equal(r.sesiones, 2);
  assert.equal(r.interrumpidas, 1);
  assert.equal(r.segundos, 15 * 60);
  assert.equal(r.lectura, 1);
  assert.equal(r.escritura, 1);
  assert.deepEqual(r.actividades, ['E07', 'L1', 'L4']);
  assert.equal(r.palabras, 3);
});

test('semanaDeEstudio: de lunes a domingo, con carita solo en días ya vividos', () => {
  const sesiones = [en(23, 9), en(23, 10), en(23, 11), en(24, 9), en(25, 9)];
  const s = semanaDeEstudio({ sesiones, hoy: HOY });
  assert.equal(s.desde, '2026-11-23');
  assert.equal(s.hasta, '2026-11-29');
  assert.deepEqual(s.dias.map((d) => d.nombre), ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);
  assert.deepEqual(s.dias.map((d) => d.estado), ['pasado', 'pasado', 'hoy', 'futuro', 'futuro', 'futuro', 'futuro']);
  assert.deepEqual(s.dias.map((d) => d.cara), ['feliz', 'neutra', 'neutra', null, null, null, null]);
  assert.deepEqual(s.dias.map((d) => d.porcentaje), [100, 33, 33, 0, 0, 0, 0]);
  assert.equal(s.totalSesiones, 5);
  assert.equal(s.diasConMeta, 1);
});

test('semanaDeEstudio: hoy sin sesiones no lleva carita; un día pasado vacío es triste; el domingo cae en su semana', () => {
  const s = semanaDeEstudio({ sesiones: [], hoy: HOY });
  assert.equal(s.dias[2].cara, null);
  assert.equal(s.dias[0].cara, 'triste');
  const domingo = semanaDeEstudio({ sesiones: [], hoy: new Date(2026, 10, 29, 20, 0, 0) });
  assert.equal(domingo.desde, '2026-11-23');
  assert.equal(domingo.dias[6].estado, 'hoy');
});

test('semanaDeEstudio: el desplazamiento mira otras semanas', () => {
  const anterior = semanaDeEstudio({ sesiones: [en(17, 9)], hoy: HOY, desplazamiento: -1 });
  assert.equal(anterior.desde, '2026-11-16');
  assert.equal(anterior.dias[1].sesiones, 1);
  assert.ok(anterior.dias.every((d) => d.estado === 'pasado'));
  const siguiente = semanaDeEstudio({ sesiones: [], hoy: HOY, desplazamiento: 1 });
  assert.ok(siguiente.dias.every((d) => d.estado === 'futuro' && d.cara === null));
});
