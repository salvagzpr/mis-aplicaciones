# Funcionamiento

- **Página** (`index.html`, `estilo.css`, `app.js`, `datos.js`, `sw.js`): pantalla. Guarda en el dispositivo el enlace, la última lista, los borradores y las notas sin enviar (claves `mia-*`).
- **Script de Google** (`script/`): habla con GitHub. POST con `CLAVE`: `todo`, `nota`, `hecha`. GET con `VISTA`: nombres, fechas, último cambio y número de notas, para el widget.
- **Catálogo:** `catalogo.json` en el repositorio privado `notas-aplicaciones`. Un repositorio que no figure allí aparece solo con su nombre. `tipo: "Proyecto"` lo lleva a «Otros proyectos»; `ocultos` lo quita.

- **Widget** (`widget/`): https://claude.ai/artifact/9h4bFrpbSHHsX2GMHC4QWs, en la cuenta de Claude de la empresa. Solo recibe nombres, fechas, último cambio y número de notas. Tocar una fila abre su ficha en la aplicación. La copia de aquí lleva `DIRECCION_DEL_SCRIPT` y `CLAVE_VISTA` en lugar de los valores reales: manda lo publicado.

## De dónde sale cada dato

- **Último trabajo:** la confirmación más reciente de los repositorios del proyecto. No cuentan las que empiezan por `[mantenimiento]`, las que llevan `[skip ci]` ni las de tareas automáticas.
- **Qué ha cambiado:** `NOVEDADES.md` del primer repositorio de cada proyecto. Si no existe, los mensajes de las confirmaciones, salvo los automáticos («Add files via upload»).
- **Pulso:** confirmaciones de los últimos 30 días, hasta 100 por repositorio, sin tareas automáticas.
- **Ideas cumplidas:** incidencias cerradas como completadas, las 30 últimas.
- **Notas:** incidencias abiertas creadas por `salvagzpr`. Las de otras personas no se muestran.
- **Por inventar:** incidencias de `notas-aplicaciones` cuyo título empieza por «[nuevas-apps]». El script las envía como una aplicación más (`nuevas-apps`) y así sirven las mismas operaciones; al widget no se le envían.
- La respuesta se conserva 5 minutos (25 para el widget). «Actualizar» consulta GitHub al momento.

## Trabajar una idea en su propia conversación

`trabaja()` en `app.js` abre `https://claude.ai/new?q=…` con el encargo (`encargo()`): idea, repositorio, orden de leer `ops` y cierre de la incidencia. No lo envía: lo hace Salvador. Además lo copia al portapapeles, por si el cuadro aparece vacío. Con encargos muy largos solo se copia.

- El enlace está documentado por Anthropic para la aplicación de ordenador (https://support.claude.com/en/articles/14729294). En Android solo documenta los de Code (`https://claude.ai/code/new?repo=…&q=…`, https://support.claude.com/en/articles/14898120).
- La conversación es siempre nueva: la continuidad está en los `.md` del repositorio, no en el chat.
- Para subir cambios desde un chat hace falta el Chrome del ordenador encendido y conectado a Claude.

## Notas sin cobertura

La nota se guarda en el dispositivo y se envía al recuperar la conexión, al volver a abrir la aplicación o cada 30 segundos. Lleva un identificador para que el script no la duplique si se reenvía en las 6 horas siguientes.

## Renovar la llave de GitHub

La aplicación avisa 20 días antes. En GitHub, Settings, Developer settings, Fine-grained tokens, «Mis aplicaciones», Regenerate token. Pegar la nueva en la propiedad `GITHUB` del script. Lo hace siempre Salvador; nunca en un chat.

## Si se pierde el enlace personal

En el proyecto de Apps Script, ejecutar `verEnlace` y copiarlo del registro. Para anular el actual, borrar la propiedad `CLAVE` y ejecutar `preparar`.
