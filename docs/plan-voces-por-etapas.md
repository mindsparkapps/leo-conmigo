# Voces del top 5000: se instalan por etapas, no en la primera carga

**Estado: decidido, sin implementar.** Este documento es para la implementación posterior.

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

## Cómo implementarlo

Hoy esos mp3 están anotados en `PRECACHE` de `sw.js` (entran en la instalación) y en `data/voces/indice.json`. Para la implementación:

1. Sacarlos de `PRECACHE` y anotarlos aparte (como ya se hace con `SILABAS` y las sílabas del diccionario, que el service worker guarda al oírlas), dejando los archivos en `data/voces/`.
2. Definir qué **niveles** desbloquean cada etapa. **Falta decidirlo con el usuario**: ¿por ejemplo, completar L3 abre la etapa 2? ¿Depende del progreso por palabras del perfil (`core/progreso.js`, estado «aprendida») y no de un nivel fijo?
3. Al desbloquear una etapa, descargar sus mp3 en segundo plano (con aviso si no hay conexión y reintento), y que la app use voz sintética hasta que estén.
4. Una palabra de una etapa aún no instalada no debe ofrecerse como actividad de lectura con voz grabada.
5. Subir `VERSION` en `js/config.js` al cambiar `sw.js`.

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
