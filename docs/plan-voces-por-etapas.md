# Voces del top 5000: se instalan por etapas, no en la primera carga

**Estado: implementado (v0.62.0).** Lo que sigue describe la decisión original y, en «Cómo quedó implementado», lo que hay en el código.

## Cómo quedó implementado

- **Fuera de `PRECACHE`:** los 3870 mp3 de las etapas ya no se bajan en la instalación. Siguen en `data/voces/` y en `indice.json` (si no están instalados, se oyen con conexión y, sin ella, con voz sintética).
- **Caché aparte `leo-voces-etapas`** (`NOMBRE_CACHE_VOCES` en `js/core/voces-etapas.js` y `CACHE_VOCES` en `sw.js`): no empieza con `leo-conmigo-`, así que **no se borra al actualizar la app**. El service worker sirve de ahí las voces instaladas; la página las descarga con la cabecera `X-Descarga-Voces`, que el service worker deja pasar directo a la red (así no se guardan dos veces).
- **Reglas puras** (`js/core/voces-etapas.js`, probadas en `tests/voces-etapas.test.js`): tramos de la barra `100, 200, 300, 500, 1000, 2000, 3000, 4000, 5000`; etapas de instalación `500, 1000, 2000, 3000, 5000`.
- **Qué es «dominar»:** una palabra con todas sus actividades dominadas (estado `completa` o `aprendida` de `tablaDePalabras`). El puesto de uso sale de `data/frecuencia-5000.json` (palabra sin tildes → puesto).
- **Cuándo se instala sola cada etapa** (cada etapa pide el tramo anterior, y se abren en orden):

  | Etapa | Requiere dominar |
  |---|---|
  | hasta las 500 | tramo 100 |
  | hasta las 1000 | tramo 500 |
  | hasta las 2000 | tramo 1000 |
  | hasta las 3000 | tramo 2000 |
  | hasta las 5000 | tramo 3000 |

  Un tramo N se da por cumplido con al menos `max(10, N/10)` palabras dominadas (10 en las 100, 50 en las 500, 100 en las 1000…) **y** el 60 % de las que el niño tiene en su vocabulario dentro del tramo. Los umbrales son constantes (`MINIMO_FRACCION`, `minimoDominadas`) y se pueden cambiar.
- **Instalación automática** (`js/voces-etapas.js`, `instalarEtapasGanadas`): 5 s después de abrir la app y al volver al inicio del niño (por ejemplo al terminar una sesión), como mucho cada 2 minutos. No hace nada sin red, con «ahorro de datos» o sin perfil.
- **Ajustes → «Las palabras más usadas»** (`js/adulto/voces-etapas.js`): una barra por tramo (cuántas de las N más usadas domina, y cuántas tiene en su vocabulario), el tramo en que está, y por etapa un botón «Instalar hasta las N» con barra de progreso (instala también las etapas anteriores que falten) y el peso estimado por bajar. Se puede interrumpir y retomar.
- **Limitación conocida:** estas palabras todavía no están en el catálogo de lectura, así que el niño solo puede dominar las que ya tiene en su vocabulario; los tramos grandes avanzarán cuando se integren (ver «Pendientes conocidos»).

## Qué se decidió

Las ~3870 palabras con voz generadas en las tandas del top 1000, 3000 y 5000 (commits `3df317c`, `0f9f543`, `804977e`) **no deben bajarse en la primera carga de la app**. Se instalan (descargan al dispositivo) a medida que el niño completa los niveles correspondientes: primero las 500 más usadas, luego hasta la 1000, y así sucesivamente.

## Etapas

Los mp3 de cada etapa están listados en [`data/voces/etapas-vocabulario.json`](../data/voces/etapas-vocabulario.json) (nombre de archivo sin tilde: `data/voces/<palabra>.mp3`). El puesto sale de la lista de frecuencia hermitdave/FrequencyWords `es_50k` (subtítulos de películas).

| Etapa | Puestos de uso | Mp3 de esta etapa | Cobertura acumulada del habla (formas) |
|---|---|---|---|
| 1 | 1 a 500 | 298 | 69,8 % |
| 2 | 501 a 1000 | 364 | 75,6 % |
| 3 | 1001 a 2000 | 801 | 81,0 % |
| 4 | 2001 a 3000 | 806 | 84,0 % |
| 5 | 3001 a 5000 | 1601 | 87,2 % |

Las palabras de los puestos 1 a 500 que ya existían antes de estas tandas (el catálogo de lectura y las prioridades de `PENDIENTES.md`) ya viajan con la app y no están en el JSON.

## Cuánto del idioma cubren

Cobertura = porcentaje de **todas las palabras que aparecen en un texto o conversación** (no de palabras distintas) que están entre las N más usadas. Cuenta formas sueltas (`habla` y `hablé` son dos), por eso es más baja que con familias de palabras.

| Top N | Cobertura de la lista | Cobertura con audio hoy | Palabras con audio |
|---|---|---|---|
| 100 | 51,9 % | 51,9 % | 100 |
| 250 | 63,1 % | 62,8 % | 246 |
| 500 | 70,3 % | 69,8 % | 490 |
| 1000 | 76,7 % | 75,6 % | 938 |
| 2000 | 82,6 % | 81,0 % | 1864 |
| 3000 | 85,8 % | 84,0 % | 2770 |
| 5000 | 89,5 % | 87,2 % | 4508 |

- «Con audio hoy» baja un poco respecto a la lista porque se descartaron nombres propios, vulgaridades, interjecciones, abreviaturas y palabras en inglés, y porque los pares que solo se distinguen por la tilde comparten un mp3 (ver abajo).
- Los porcentajes se calcularon sobre las 50.000 formas más frecuentes de esa lista; las formas más raras quedan fuera del denominador, así que sobre el idioma completo la cobertura real es unos pocos puntos menor. Son cifras aproximadas, no medidas sobre un corpus de lectura infantil.
- Referencia: un hablante nativo con enseñanza media entiende del orden de 15.000 a 25.000 palabras; con 5000 se cubre casi el 90 % de lo que dice en el día a día, pero quedan muchísimas palabras raras.

## Pendiente de la implementación

- Decidido con base en el progreso por palabras (no en un nivel fijo); si se prefiere atarlo a niveles concretos (por ejemplo completar L3 abre la etapa 2), solo hay que cambiar `etapasAbiertas` en `js/core/voces-etapas.js`.
- Cuando las palabras de las etapas se integren al catálogo de lectura, una palabra de una etapa aún no instalada no debe ofrecerse como actividad con voz grabada (hoy no está en ningún catálogo, así que no ocurre).

## Filtro por edad

Las listas `data/voces/faltan-top1000-filtrado.md`, `faltan-top3000-filtrado.md` y `faltan-top5000-filtrado.md` traen un grupo aparte «Violencia, muerte, drogas y alcohol», armado a mano y posiblemente incompleto. Se conservó a propósito (videojuegos). Para el filtro por edad conviene convertirlo en un archivo de datos con una edad mínima por palabra.

## Pendientes conocidos de estas voces

- **No se han escuchado**: faltan revisarlas (como se hizo con las sílabas en «Probar sílabas»).
- **Pares con tilde que comparten mp3** (`como`/`cómo`, `estás`/`estas`, `aún`/`aun`, `pasó`/`paso`, `hacia`/`hacía`, `acabo`/`acabó`, `llamo`/`llamó` y varios más de los tramos 1001 a 5000): cada par tiene un solo audio, el de la forma más frecuente. Si hace falta, desambiguar con un sufijo como `bebe-verbo.mp3`.
- **No están en el catálogo de lectura** (`vocabulario-inicial.json`): tienen voz pero no categoría ni foto.
- **Se pudo colar algún nombre de pila** en el tramo 3001 a 5000; se quita de la lista, del índice y del JSON de etapas.

## Herramientas

- Generar palabras de una lista de texto: `node herramientas/generar-palabras.mjs <lista.txt> [--max=N] [--probar]` (voz Catalina; clave en `ELEVENLABS_API_KEY`; guía en `docs/voces-elevenlabs.md`).
- Listas ya usadas: `data/voces/top1000-a-generar.txt`, `top3000-a-generar.txt`, `top5000-a-generar.txt`.
