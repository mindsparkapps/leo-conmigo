// Panel del modo adulto: el niño activo, accesos a perfiles y vocabulario, estado de la app y créditos.

import { el } from '../ui/dom.js';
import { TEXTO_VERSION, VERSION, COMMIT } from '../config.js';
import { observar, instalar, aplicarActualizacion, versionPublicada, forzarActualizacion } from '../pwa.js';
import { obtenerStore, perfilActivo } from '../contexto.js';
import { esAlumno } from '../acceso.js';
import { normalizarAjustes } from '../core/modelos.js';
import { crearMiniatura } from '../ui/miniatura.js';
import { describirError } from '../ui/adulto.js';
import { urlDeMedio, liberarUrls } from '../medios.js';
import { fotoQueSeMuestra } from '../core/curso.js';
import { crearBloqueFotoAlumno } from './foto-alumno.js';
import { avisosPendientes, deshacerCambio, marcarVisto, nombreDeAjuste } from '../core/autoajuste.js';
import { FASES, clasePunto, observarAulas, observarNube, refrescarEstado, textoDeEstado } from '../nube.js';
import { subirAhoraAlumno, ultimaSubidaAlumno } from '../nube-alumno.js';
import { haceCuanto } from './alumnos.js';

export const titulo = 'Modo adulto · Leo Conmigo';

let conectadosAhora = 0; // alumnos conectados según la última sincronización de las aulas
const contarConectados = (mapa) => [...mapa.values()].reduce((n, e) => n + (e.alumnos ?? []).filter((a) => a.estado === 'conectado').length, 0);
const textoEnlaceAlumnos = (n) => (n > 0 ? `Alumnos (${n} ${n === 1 ? 'conectado' : 'conectados'})` : 'Alumnos');

export function montar(contenedor, { ir }) {
  const zonaAviso = el('div');
  const zonaAuto = el('div');
  const zonaNino = el('div', { class: 'panel' }, el('p', { class: 'ayuda' }, 'Cargando…'));
  const zonaEstado = el('div', { class: 'panel' });
  const zonaNube = el('div', { class: 'panel' });
  let vivo = true;
  let protegido = null; // true / false / null (sin soporte)

  contenedor.append(
    el(
      'section',
      { class: 'vista-adulto' },
      el(
        'header',
        { class: 'encabezado-adulto' },
        el('h1', {}, 'Modo adulto'),
        el('button', { type: 'button', class: 'boton', onclick: () => ir('/nino') }, 'Volver al modo niño'),
      ),
      zonaAviso,
      zonaAuto,
      zonaNino,
      esAlumno() ? null : zonaNube, // en el celular de un alumno no hay cuenta ni ajustes: menú reducido
      esAlumno() ? panelSubirAvance() : null,
      zonaEstado,
      el(
        'div',
        { class: 'panel' },
        el('h2', {}, 'Ayuda e información'),
        el(
          'div',
          { class: 'acciones' },
          el('a', { class: 'boton secundario', href: '#/adulto/ayuda' }, 'Ayuda'),
          esAlumno() ? null : el('a', { class: 'boton secundario', href: '#/adulto/acerca' }, 'Acerca de, privacidad y créditos'),
        ),
        el('p', { class: 'ayuda' }, 'Para volver aquí desde la pantalla del niño: mantén presionado el candado 3 segundos y resuelve la suma.'),
      ),
    ),
  );

  if (!esAlumno()) pintarAvisosAutomaticos(zonaAuto, () => vivo).catch((error) => console.error(error)); // los ajustes automáticos del alumno los ve su adulto
  pintarNino(zonaNino, () => vivo).catch((error) => {
    zonaNino.replaceChildren(el('h2', {}, 'El niño'), el('p', { class: 'error-texto' }, describirError(error)));
  });

  let ultimoEstado = null;
  const pintarEstado = () => {
    if (ultimoEstado) zonaEstado.replaceChildren(...panelEstado(ultimoEstado, protegido));
  };
  navigator.storage?.persisted?.().then((valor) => {
    protegido = Boolean(valor);
    pintarEstado();
  }).catch(() => {});

  const dejarDeObservar = observar((estado) => {
    ultimoEstado = estado;
    zonaAviso.replaceChildren(...(estado.actualizacionLista ? [avisoActualizacion()] : []));
    pintarEstado();
  });

  const dejarDeObservarNube = observarNube((e) => {
    const punto = el('span', { class: `punto-estado ${clasePunto(e.fase)}`, 'aria-hidden': 'true' });
    zonaNube.replaceChildren(...[
      el('h2', {}, 'Cuenta de Google'),
      el('p', { class: 'estado-nube', role: 'status' }, punto, el('strong', {}, textoDeEstado(e)), e.email ? el('span', { class: 'ayuda' }, ` · ${e.email}`) : null),
      e.mensaje ? el('p', { class: 'error-texto', role: 'alert' }, e.mensaje) : null,
      el('div', { class: 'acciones' }, el('a', { class: 'boton secundario', href: '#/adulto/cuenta' }, e.fase === FASES.SIN_CUENTA ? 'Iniciar sesión' : 'Abrir la cuenta')),
    ].filter(Boolean)); // el replaceChildren nativo escribe «null» si recibe null
  });
  refrescarEstado().catch(() => {});

  // «Alumnos (2 conectados)»: el número sale del estado de las aulas
  const dejarDeObservarAulas = observarAulas((mapa) => {
    conectadosAhora = contarConectados(mapa);
    const enlace = contenedor.querySelector('[data-enlace-alumnos]');
    if (enlace) enlace.textContent = textoEnlaceAlumnos(conectadosAhora);
  });

  return () => {
    vivo = false;
    dejarDeObservar();
    dejarDeObservarNube();
    dejarDeObservarAulas();
    liberarFotoPrevia?.();
    liberarFotoPrevia = null;
    liberarUrls();
  };
}

/**
 * Celular del alumno: cuándo subió su avance por última vez y «Subir su avance ahora» (un toque: puede abrir la ventana de
 * Google con el correo del alumno). Lo normal es que suba solo al terminar cada sesión.
 */
function panelSubirAvance() {
  const ultima = ultimaSubidaAlumno();
  const texto = () => (ultimaSubidaAlumno() ? `Su avance se subió por última vez ${haceCuanto(Date.now() - Date.parse(ultimaSubidaAlumno()))}.` : 'Su avance todavía no se ha subido.');
  const estado = el('p', { class: 'ayuda', role: 'status' }, texto());
  const mensaje = el('p', { class: 'ayuda', role: 'status' });
  const boton = el('button', {
    type: 'button',
    class: 'boton',
    onclick: async () => {
      boton.disabled = true;
      mensaje.className = 'ayuda';
      mensaje.textContent = 'Subiendo su avance…';
      const r = await subirAhoraAlumno();
      mensaje.className = r.ok ? 'ayuda' : 'error-texto';
      mensaje.textContent = r.mensaje;
      estado.textContent = texto();
      boton.disabled = false;
    },
  }, 'Subir su avance ahora');
  const viejo = !ultima || Date.now() - Date.parse(ultima) > 24 * 3_600_000;
  return el('div', { class: 'panel' },
    el('h2', {}, 'Su avance en el Drive'),
    estado,
    el('p', { class: 'ayuda' }, viejo
      ? 'Hace más de un día que no se sube: su adulto no ve lo último que jugó. Toca el botón y, si aparece la ventana de Google, elige la cuenta del alumno.'
      : 'Se sube solo al terminar cada sesión, si hay internet. Con el botón se sube ahora.'),
    el('div', { class: 'acciones' }, boton),
    mensaje);
}

// Avisos de lo que la app ajustó sola (fase 14), con «Deshacer» y «Entendido». El niño nunca los ve.
async function pintarAvisosAutomaticos(zona, estaVivo) {
  const store = await obtenerStore();
  const perfil = await perfilActivo();
  if (!estaVivo()) return;
  const avisos = perfil ? avisosPendientes(perfil) : [];
  if (!avisos.length) {
    zona.replaceChildren();
    return;
  }
  const guardar = async (nuevo) => {
    await store.guardar('perfiles', nuevo);
    await pintarAvisosAutomaticos(zona, estaVivo);
  };
  const texto = (a) => {
    if (a.sugerencia) return `Sugerencia: ${a.motivo}.`;
    const nombre = nombreDeAjuste(a.ajuste);
    return `La app ajustó: ${nombre} ${a.antes} → ${a.despues} (${a.motivo}).`;
  };
  zona.replaceChildren(
    el(
      'div',
      { class: 'aviso aviso-auto', role: 'status' },
      el('h2', {}, 'La app ajustó algo sola'),
      ...avisos.map((a) =>
        el(
          'div',
          { class: 'aviso-auto-fila' },
          el('p', {}, texto(a)),
          el(
            'div',
            { class: 'acciones' },
            a.sugerencia ? null : el('button', { type: 'button', class: 'boton secundario chico', onclick: () => guardar(deshacerCambio(perfil, a.indice)).catch(console.error) }, 'Deshacer'),
            el('button', { type: 'button', class: 'boton chico', onclick: () => guardar(marcarVisto(perfil, a.indice)).catch(console.error) }, 'Entendido'),
          ),
        )),
      el('p', { class: 'ayuda' }, 'Al deshacer, ese ajuste queda en «Lo elijo yo» y la app no lo vuelve a tocar. Puedes cambiarlo en Ajustes.'),
    ),
  );
}

async function pintarNino(zona, estaVivo) {
  const store = await obtenerStore();
  const perfil = await perfilActivo();
  if (!estaVivo()) return;
  if (!perfil) {
    zona.replaceChildren(
      el('h2', {}, 'Empecemos'),
      el('p', {}, 'Todavía no hay ningún niño. Crea su perfil y sus primeras palabras con fotos de su gente.'),
      el('a', { class: 'boton', href: '#/adulto/asistente' }, 'Crear el primer perfil'),
    );
    return;
  }
  const palabras = await store.listar('palabras', { perfilId: perfil.id });
  const url = await urlDeMedio(store, fotoQueSeMuestra(perfil));
  // en el celular de un alumno, la familia elige la foto del alumno (la foto no es del perfil)
  const bloqueFoto = esAlumno() ? await crearBloqueFotoAlumno({ store, perfil, alGuardar: () => pintarNino(zona, estaVivo).catch(console.error) }) : null;
  if (!estaVivo()) { bloqueFoto?.liberar(); return; }
  liberarFotoPrevia?.();
  liberarFotoPrevia = bloqueFoto ? bloqueFoto.liberar : null;
  const activas = palabras.filter((p) => p.activa !== false).length;
  zona.replaceChildren(
    el('h2', {}, 'El niño'),
    el(
      'div',
      { class: 'fila-contenido' },
      crearMiniatura({ url, texto: perfil.nombre }, { grande: true }),
      el(
        'div',
        { class: 'fila-texto' },
        el('strong', {}, perfil.nombre),
        el('span', { class: 'ayuda' }, `${palabras.length} palabra${palabras.length === 1 ? '' : 's'} · ${activas} activa${activas === 1 ? '' : 's'}`),
      ),
    ),
    el(
      'div',
      { class: 'acciones' },
      el('a', { class: 'boton', href: '#/adulto/vocabulario' }, 'Vocabulario'),
      el('a', { class: 'boton', href: '#/adulto/frases' }, 'Frases'),
      el('a', { class: 'boton', href: '#/adulto/libros' }, 'Libros'),
      el('a', { class: 'boton', href: '#/adulto/progreso' }, 'Progreso'),
      el('a', { class: 'boton', href: '#/adulto/calendario' }, 'Calendario'),
      esAlumno() ? null : el('a', { class: 'boton', href: '#/adulto/revision-palabras' }, 'Probar palabras'),
      el('a', { class: 'boton', href: '#/adulto/analisis' }, 'Qué le cuesta'),
      // Escritura (experimental): el adulto abre el menú; en el celular de un alumno solo su progreso, y solo si el curso la habilitó
      esAlumno()
        ? (normalizarAjustes(perfil.ajustes).escritura.habilitada ? el('a', { class: 'boton', href: '#/adulto/escritura/progreso' }, 'Progreso de escritura') : null)
        : el('a', { class: 'boton', href: '#/adulto/escritura' }, 'Escritura (experimental)'),
      el('a', { class: 'boton', href: '#/adulto/album' }, 'Álbum'),
      // menú reducido del celular de un alumno: con Tienda, pero sin Ajustes, Fondo, Perfiles, Alumnos ni Copia de seguridad
      el('a', { class: 'boton', href: '#/adulto/tienda' }, 'Tienda'),
      esAlumno() ? null : el('a', { class: 'boton secundario', href: '#/adulto/ajustes' }, 'Ajustes'),
      esAlumno() ? null : el('a', { class: 'boton secundario', href: '#/adulto/fondo' }, 'Fondo'),
      esAlumno() ? null : el('a', { class: 'boton secundario', href: '#/adulto/perfiles' }, 'Perfiles'),
      esAlumno() ? null : el('a', { class: 'boton secundario', href: '#/adulto/alumnos', 'data-enlace-alumnos': '' }, textoEnlaceAlumnos(conectadosAhora)),
    ),
    esAlumno()
      ? el('p', { class: 'ayuda' }, 'Lo del curso lo pone tu adulto y aquí solo se ve. Lo que agregues tú (palabras, frases, libros, álbumes, premios y monedas) es de la familia: se queda en este celular y en el Drive del alumno.')
      : el('p', { class: 'ayuda' }, el('a', { href: '#/adulto/respaldo' }, 'Copia de seguridad')),
    ...(bloqueFoto ? [bloqueFoto.elemento] : []), // replaceChildren nativo: nunca un null
  );
}

let liberarFotoPrevia = null; // el selector de foto del alumno que se pintó la última vez (libera su vista previa)

function avisoActualizacion() {
  return el(
    'div',
    { class: 'aviso', role: 'status' },
    el('p', {}, 'Hay una versión nueva de la aplicación.'),
    el('button', { type: 'button', class: 'boton', onclick: aplicarActualizacion }, 'Actualizar ahora'),
  );
}

/** Botón que busca la versión publicada y fuerza la carga de la última (el número de arriba puede ser de la copia vieja). */
function botonActualizar() {
  const mensaje = el('span', { class: 'ayuda', role: 'status' });
  const boton = el('button', { type: 'button', class: 'boton secundario' }, 'Actualizar a la última versión');
  boton.addEventListener('click', async () => {
    boton.disabled = true;
    mensaje.textContent = 'Buscando la versión publicada…';
    const publicada = await versionPublicada();
    if (!publicada) {
      mensaje.textContent = 'No se pudo consultar la versión publicada. Revisa la conexión e inténtalo de nuevo.';
      boton.disabled = false;
      return;
    }
    const igual = publicada.version === VERSION && publicada.commit === COMMIT;
    mensaje.textContent = `Publicada: v${publicada.version} · ${publicada.commit}. ${igual ? 'Ya tienes esa; se recarga limpia…' : 'Actualizando…'}`;
    await forzarActualizacion();
  });
  return el('p', {}, boton, ' ', mensaje);
}

function panelEstado(estado, protegido) {
  const fila = (nombre, valor) => el('li', {}, el('span', {}, nombre), el('strong', {}, valor));
  const textoProtegido = protegido === null ? 'No disponible' : protegido ? 'Sí' : 'No';

  const nodos = [
    el('h2', {}, 'Estado de la aplicación'),
    el(
      'ul',
      { class: 'lista-estado' },
      fila('Versión', TEXTO_VERSION),
      fila('Conexión', estado.enLinea ? 'En línea' : 'Sin conexión'),
      fila('Funciona sin conexión', estado.offlineListo ? 'Sí' : 'Preparando…'),
      fila('Instalada en este dispositivo', estado.instalada ? 'Sí' : 'No'),
      fila('Datos protegidos contra borrado', textoProtegido),
    ),
  ];

  nodos.push(botonActualizar());

  if (estado.puedeInstalar) {
    nodos.push(
      el('p', {}, el('button', { type: 'button', class: 'boton', onclick: () => instalar() }, 'Instalar en este dispositivo')),
    );
  } else if (!estado.instalada) {
    nodos.push(
      el(
        'p',
        { class: 'ayuda' },
        'Para instalarla: en Android/Chrome abre el menú ⋮ y elige «Instalar aplicación»; en iPhone o iPad usa Compartir → «Agregar a pantalla de inicio».',
      ),
    );
  }
  return nodos;
}
