// «Mi álbum»: un libro 3D con todas sus láminas.
//  - Cada hueco que falta muestra su lugar (letra de página y número, por ejemplo «A-7») en gris y translúcido.
//  - Una lámina recién ganada NO se pega sola: aparece suelta sobre el libro. Con doble toque se voltea y dice a qué
//    página y número corresponde; luego se arrastra al libro y, si cae en su hueco, queda pegada a color.
//  - Abajo hay una letra por página: tocarla pasa las hojas del libro hasta esa página.
//  - La portada dice «Mi álbum  N de M» (láminas pegadas).

import { el } from '../ui/dom.js';
import { deshabilitarAdulto } from '../acceso.js';
import { NOMBRE_APP } from '../config.js';
import { obtenerStore, perfilActivo } from '../contexto.js';
import { cargarColecciones, urlDePortada } from '../colecciones.js';
import { laminasPorPegar } from '../core/colecciones.js';
import { crearTarjetaAlbum } from '../ui/tarjeta-album.js';
import { liberarUrls } from '../medios.js';
import { cargarMonedas } from '../albumes.js';
import {
  armarLibro, lugarDeLamina, registrosAlPegar, separarCalcomanias,
} from '../core/libro-album.js';
import { ANCHO_CARA, ALTO_CARA, caraDePagina, dibujarCaraDePagina, dibujarCaras, dibujarPortadaDeLibro, lugaresDePagina } from '../ui/laminas.js';
import { mapaDePropias, nodoDeCalcomania } from '../ui/calcomania.js';
import { crearLaminasSueltas } from '../ui/laminas-sueltas.js';

export const titulo = NOMBRE_APP;

const ICONO_CASA = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 8L6 32h8v22h14V40h8v14h14V32h8z" fill="currentColor"/></svg>`;
const ICONO_ATRAS = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M40 10L18 32l22 22" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICONO_ADELANTE = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M24 10l22 22-22 22" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Qué tan cerca del centro de su hueco hay que soltar la lámina (en veces la mitad del lado del hueco). */
const TOLERANCIA_SOLTAR = 1.3;

export function montar(contenedor, { ir }) {
  deshabilitarAdulto();
  const casa = el('button', { type: 'button', class: 'boton-casa boton-casa-chico', 'aria-label': 'Volver al inicio', onclick: () => ir('/nino') });
  casa.innerHTML = ICONO_CASA;
  const zona = el('div', { class: 'libro-zona' });
  // Con varios álbumes, este botón (junto a la casa) vuelve a la lista para elegir otro
  const volver = el('button', { type: 'button', class: 'boton-casa boton-casa-chico libro-volver', hidden: true, 'aria-label': 'Elegir otro álbum', onclick: () => estado.alSelector?.() });
  volver.innerHTML = ICONO_ATRAS;
  // Pantalla de carga mientras el álbum todavía no se ve
  const cargando = el('div', { class: 'libro-cargando', role: 'status' }, el('span', { class: 'libro-cargando-giro', 'aria-hidden': 'true' }), el('p', { class: 'mensaje-nino' }, 'Preparando tu álbum…'));
  contenedor.append(el('section', { class: 'vista-nino libro-nino' }, zona, cargando, casa, volver));

  const estado = { vivo: true, libro: null, sueltas: null, alSelector: null, cargando };
  iniciar(zona, estado, volver)
    .catch((error) => {
      console.error(error);
      zona.replaceChildren(el('p', { class: 'mensaje-nino' }, 'Algo no funcionó. Toca la casa para volver.'));
    })
    .finally(() => cargando.remove());
  return () => {
    estado.vivo = false;
    estado.sueltas?.destruir();
    estado.libro?.destruir();
    liberarUrls();
  };
}

function flecha(clase, etiqueta, icono, alTocar) {
  const b = el('button', { type: 'button', class: `libro-flecha ${clase}`, 'aria-label': etiqueta, onclick: alTocar });
  b.innerHTML = icono;
  return b;
}

function limpiarLibro(estado) {
  estado.sueltas?.destruir();
  estado.libro?.destruir();
  estado.sueltas = null;
  estado.libro = null;
}

/**
 * Primero se elige el álbum (si hay más de uno): cada portada muestra en un cuadrado verde cuántas láminas faltan por pegar.
 * Con un solo álbum se entra directo a su libro.
 */
async function iniciar(zona, estado, volver) {
  const store = await obtenerStore();
  const perfil = await perfilActivo();
  if (!perfil || !estado.vivo) return;
  const { colecciones } = await cargarColecciones(store, perfil);

  const abrir = async (coleccion) => {
    limpiarLibro(estado);
    volver.hidden = colecciones.length < 2;
    zona.classList.remove('eligiendo');
    // El cargador (giro + mensaje) tapa la pantalla mientras el álbum se prepara, para que se vea que no está trabado
    zona.parentElement?.append(estado.cargando);
    zona.replaceChildren();
    try {
      await pintar(zona, estado, coleccion);
    } catch (error) {
      console.error(error);
      zona.replaceChildren(el('p', { class: 'mensaje-nino' }, 'Algo no funcionó. Toca la casa para volver.'));
    } finally {
      estado.cargando.remove();
    }
  };
  const elegir = async () => {
    limpiarLibro(estado);
    volver.hidden = true;
    const calcomanias = await store.listar('calcomanias', { perfilId: perfil.id });
    const tarjetas = await Promise.all(colecciones.map(async (coleccion) => crearTarjetaAlbum({
      url: await urlDePortada(store, coleccion),
      color: coleccion.colorPortada,
      nombre: coleccion.nombre,
      faltan: laminasPorPegar(coleccion, calcomanias),
      alTocar: () => abrir(coleccion),
    })));
    if (!estado.vivo) return;
    zona.classList.add('eligiendo');
    zona.replaceChildren(
      el('h2', { class: 'tienda-titulo' }, '¿A qué álbum quieres entrar?'),
      el('div', { class: 'elegir-albumes' }, tarjetas),
    );
  };
  estado.alSelector = elegir;
  if (colecciones.length === 1) await abrir(colecciones[0]);
  else await elegir();
}

async function pintar(zona, estado, coleccion) {
  const store = await obtenerStore();
  const perfil = await perfilActivo();
  if (!perfil || !estado.vivo) return;
  const datos = await cargarMonedas(store, perfil);
  const propias = datos.propias.filter((p) => !p.deleted);
  const propiasPorId = mapaDePropias(propias);
  let calcomanias = datos.calcomanias.filter((c) => !c.deleted);
  const codigos = coleccion.codigos;
  const delAlbum = new Set(codigos);
  const urlPortada = await urlDePortada(store, coleccion);

  const calcular = () => {
    const { pegadas, sueltas } = separarCalcomanias(calcomanias);
    return { libro: armarLibro({ codigos, pegadas }), sueltas: sueltas.filter((c) => delAlbum.has(c)) };
  };
  let { libro, sueltas } = calcular();

  let mostrarResumen = () => {}; // «por pegar» y barra de avance de abajo
  // Pegar una lámina: la guarda, y redibuja su página y la portada (el conteo)
  async function pegar(codigo, controlador) {
    const cambios = registrosAlPegar(calcomanias, codigo);
    if (!cambios.length) return;
    const guardados = await store.guardarVarios('calcomanias', cambios);
    const porId = new Map(guardados.map((g) => [g.id, g]));
    calcomanias = calcomanias.map((c) => porId.get(c.id) ?? c);
    ({ libro, sueltas } = calcular());
    mostrarResumen();
    if (!controlador) return;
    const lugar = lugarDeLamina(libro, codigo);
    controlador.actualizarCara(caraDePagina(lugar.pagina), await dibujarCaraDePagina({ store, libro, propias, indice: lugar.pagina }));
    controlador.actualizarCara(0, await dibujarPortadaDeLibro(libro, urlPortada, coleccion.colorPortada));
  }

  const lienzo = el('div', { class: 'libro-lienzo-zona', role: 'img', 'aria-label': `Mi álbum: ${libro.pegadas} de ${libro.total} láminas pegadas` });
  zona.replaceChildren(lienzo);

  let controlador = null;
  const lugaresPag = lugaresDePagina();
  try {
    const { crearLibro3D } = await import('../ui/libro3d.js');
    if (!estado.vivo) return;
    const caras = await dibujarCaras({ store, libro, propias, urlPortada, colorPortada: coleccion.colorPortada });
    if (!estado.vivo) return;

    // «Pegado rápido»: con el modo activo, tocar una lámina suelta lleva el libro a su página y marca su hueco con un marco amarillo
    // parpadeante; tocar el marco (o arrastrar la lámina hasta él) la pega.
    let rapido = false;
    let marco = null;
    const quitarMarco = () => {
      marco?.remove();
      marco = null;
      estado.sueltas?.quitarSeleccion();
    };
    const botonRapido = el('button', {
      type: 'button',
      class: 'libro-rapido',
      'aria-pressed': 'false',
      onclick: () => {
        rapido = !rapido;
        botonRapido.setAttribute('aria-pressed', String(rapido));
        botonRapido.classList.toggle('activo', rapido);
        if (!rapido) quitarMarco();
      },
    }, 'Pegado rápido');
    const seleccionar = (lamina) => {
      quitarMarco();
      const lugar = lugarDeLamina(libro, lamina.codigo);
      const cara = caraDePagina(lugar.pagina);
      const hueco = lugaresPag[lugar.posicion];
      if (!controlador.carasVisibles().includes(cara)) controlador.irACara(cara);
      estado.sueltas?.marcar(lamina.codigo); // irACara quita la selección al cambiar de página: se vuelve a marcar
      const nodo = el('button', {
        type: 'button',
        class: 'marco-pegado',
        'aria-label': `Pegar la lámina ${lugar.letra}-${lugar.numero} aquí`,
        onclick: async () => {
          if (marco !== nodo) return;
          quitarMarco();
          estado.sueltas?.retirar(lamina.codigo); // la lámina se va ya; la página se redibuja cuando termine de guardar
          await pegar(lamina.codigo, controlador);
          lienzo.setAttribute('aria-label', `Mi álbum: ${libro.pegadas} de ${libro.total} láminas pegadas`);
        },
      });
      marco = nodo;
      // el libro tarda en pasar las hojas: el marco se coloca cuando queda quieto y con su página a la vista
      const colocar = (intentos = 0) => {
        if (marco !== nodo || !estado.vivo) return;
        if (!controlador.quieto() || !controlador.carasVisibles().includes(cara)) {
          if (intentos < 240) requestAnimationFrame(() => colocar(intentos + 1));
          return;
        }
        const centro = controlador.proyectar(cara, hueco.u, hueco.v);
        const borde = controlador.proyectar(cara, hueco.u + lugaresPag.semiLadoU, hueco.v);
        const mitad = Math.abs(borde.x - centro.x);
        nodo.style.cssText = `left:${centro.x - mitad}px;top:${centro.y - mitad}px;width:${mitad * 2}px;height:${mitad * 2}px`;
        lienzo.append(nodo);
      };
      colocar();
    };

    const atras = flecha('libro-atras', 'Página anterior', ICONO_ATRAS, () => controlador?.pasar(-1));
    const adelante = flecha('libro-adelante', 'Página siguiente', ICONO_ADELANTE, () => controlador?.pasar(1));
    // Una letra por página: tocarla pasa las hojas hasta esa página
    const letras = libro.paginas.map((pagina, i) =>
      el('button', {
        type: 'button',
        class: 'libro-letra',
        'aria-label': `Página ${pagina.letra}`,
        onclick: () => controlador?.irACara(caraDePagina(i)),
      }, pagina.letra));
    const marcarLetras = (visibles) => {
      letras.forEach((b, i) => b.classList.toggle('actual', visibles.includes(caraDePagina(i))));
    };

    // ¿hay una lámina pegada en ese punto de la cara? (doble toque = acercarla)
    const laminaEn = (c, u, v) => {
      const pagina = libro.paginas[c - 2];
      if (!pagina) return null;
      const semiV = (lugaresPag.semiLadoU * ANCHO_CARA) / ALTO_CARA;
      return pagina.items.find((item, k) => item.pegada && Math.abs(u - lugaresPag[k].u) <= lugaresPag.semiLadoU && Math.abs(v - lugaresPag[k].v) <= semiV) ?? null;
    };
    const hayLamina = (c, u, v) => (laminaEn(c, u, v) ? lugaresPag.semiLadoU : 0);

    // Con la lámina centrada y acercada, se pone encima la imagen original (nítida) justo sobre su dibujo en el libro
    let zoomNodo = null;
    const quitarZoom = () => {
      zoomNodo?.remove();
      zoomNodo = null;
    };
    const alAcercar = async (info) => {
      quitarZoom();
      if (!info || !controlador) return;
      const item = laminaEn(info.cara, info.u, info.v);
      const nodo = item ? await nodoDeCalcomania(store, item.codigo, propiasPorId, { clase: 'lamina-zoom', decorativo: true }) : null;
      if (!nodo || !estado.vivo || zoomNodo) return;
      const centro = controlador.proyectar(info.cara, info.u, info.v);
      const borde = controlador.proyectar(info.cara, info.u + lugaresPag.semiLadoU, info.v);
      const mitad = Math.abs(borde.x - centro.x);
      nodo.style.cssText = `left:${centro.x - mitad}px;top:${centro.y - mitad}px;width:${mitad * 2}px;height:${mitad * 2}px`;
      zoomNodo = nodo;
      lienzo.append(nodo);
    };

    controlador = crearLibro3D(lienzo, caras, {
      hayLamina,
      alAcercar,
      alCambiar: ({ puedeAtras, puedeAdelante, carasVisibles }) => {
        quitarMarco(); // al pasar de página se va el marco (seleccionar lo vuelve a poner después de llegar)
        atras.disabled = !puedeAtras;
        adelante.disabled = !puedeAdelante;
        marcarLetras(carasVisibles);
      },
    });
    estado.libro = controlador;
    atras.disabled = !controlador.puedeAtras();
    adelante.disabled = !controlador.puedeAdelante();
    marcarLetras(controlador.carasVisibles());
    // A los lados de las flechas: cuántas láminas quedan por pegar y el avance del álbum
    const porPegar = el('span', { class: 'libro-por-pegar' });
    const relleno = el('span', { class: 'libro-avance-relleno' });
    const avance = el('span', { class: 'libro-avance', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' }, relleno);
    const textoAvance = el('span', { class: 'libro-avance-texto' });
    mostrarResumen = () => {
      const pct = libro.total ? Math.round((libro.pegadas / libro.total) * 100) : 0;
      porPegar.textContent = `Por pegar: ${sueltas.length}`;
      porPegar.setAttribute('aria-label', `Quedan ${sueltas.length} láminas por pegar`);
      relleno.style.width = `${pct}%`;
      textoAvance.textContent = `${pct} %`;
      avance.setAttribute('aria-valuenow', String(pct));
      avance.setAttribute('aria-label', `Álbum completado al ${pct} por ciento`);
    };
    mostrarResumen();
    zona.append(
      el('div', { class: 'libro-controles' },
        el('div', { class: 'libro-letras', role: 'group', 'aria-label': 'Páginas' }, letras),
        sueltas.length ? botonRapido : null,
        el('div', { class: 'libro-flechas' },
          el('div', { class: 'libro-lado libro-lado-izq' }, porPegar, atras),
          el('div', { class: 'libro-lado libro-lado-der' }, adelante, avance, textoAvance))),
    );

    // Las láminas sueltas encima del libro
    const lugares = lugaresDePagina();
    const laminas = [];
    for (const codigo of sueltas) {
      const lugar = lugarDeLamina(libro, codigo);
      const nodo = await nodoDeCalcomania(store, codigo, propiasPorId, { clase: 'lamina-img', decorativo: true });
      if (lugar && nodo) laminas.push({ codigo, letra: lugar.letra, numero: lugar.numero, nodo });
    }
    if (!estado.vivo) return;
    estado.sueltas = crearLaminasSueltas({
      contenedor: zona,
      laminas,
      modoRapido: () => rapido,
      alSeleccionar: seleccionar,
      // mientras se arrastra una lámina, la letra de su página late para ayudar a encontrarla
      alArrastrar: (lamina) => {
        if (lamina) quitarMarco();
        letras.forEach((b) => b.classList.remove('pista'));
        if (lamina) letras[lugarDeLamina(libro, lamina.codigo).pagina]?.classList.add('pista');
      },
      alSoltar: async (lamina, punto) => {
        // Solo vale con la página de la lámina a la vista y el libro quieto, y soltándola sobre su hueco
        const lugar = lugarDeLamina(libro, lamina.codigo);
        const cara = caraDePagina(lugar.pagina);
        if (!controlador.quieto() || !controlador.carasVisibles().includes(cara)) return false;
        const hueco = lugares[lugar.posicion];
        const centro = controlador.proyectar(cara, hueco.u, hueco.v);
        const borde = controlador.proyectar(cara, hueco.u + lugares.semiLadoU, hueco.v);
        const caja = lienzo.getBoundingClientRect();
        const distancia = Math.hypot(punto.x - caja.left - centro.x, punto.y - caja.top - centro.y);
        if (distancia > Math.hypot(borde.x - centro.x, borde.y - centro.y) * TOLERANCIA_SOLTAR) return false;
        await pegar(lamina.codigo, controlador);
        lienzo.setAttribute('aria-label', `Mi álbum: ${libro.pegadas} de ${libro.total} láminas pegadas`);
        return true;
      },
    });
  } catch (error) {
    // Sin WebGL (o sin poder cargar three.js): no se puede arrastrar, así que las láminas sueltas se pegan solas
    // y se muestran las páginas una debajo de otra
    console.warn('No se pudo mostrar el libro 3D', error);
    estado.sueltas?.destruir();
    estado.sueltas = null;
    estado.libro?.destruir();
    estado.libro = null;
    zona.querySelector('.libro-controles')?.remove();
    for (const codigo of sueltas) await pegar(codigo, null);
    ({ libro, sueltas } = calcular());
    const caras = await dibujarCaras({ store, libro, propias, urlPortada, colorPortada: coleccion.colorPortada });
    if (!estado.vivo) return;
    lienzo.replaceChildren(...caras.slice(2).map((c) => { c.classList.add('libro-cara-plana'); return c; }));
    lienzo.classList.add('libro-plano');
  }
}
