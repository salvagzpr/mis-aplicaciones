# Mis aplicaciones

Proyecto personal de Salvador: ver qué aplicaciones tiene, cuándo trabajó en cada una y qué cambió, y enviar notas desde el móvil al proyecto que corresponda.

## Normas de obligado cumplimiento

- Repositorio público: nunca subir la llave de GitHub, las claves, el enlace personal, la dirección del script ni textos de notas.
- La llave de GitHub vive solo en la propiedad `GITHUB` del script. Permisos: leer código (Contents, lectura) e incidencias (Issues, lectura y escritura). No ampliarlos: así, una fuga no permite cambiar código.
- Las notas son incidencias de GitHub y van siempre a un repositorio privado: el del proyecto o, si es público, `notas-aplicaciones`.
- El catálogo (nombres, iconos, agrupación) está en `notas-aplicaciones/catalogo.json`, no en el código.
- Si cambia `script/Codigo.gs`: pegarlo en el proyecto «Mis aplicaciones» de Apps Script (cuenta personal) y publicar una versión nueva sobre la misma implementación. Una implementación nueva rompe el enlace y el widget.
- Al cambiar `app.js` o `datos.js`, subir `?v=` en `index.html`; si cambian los archivos fijos, también `C` en `sw.js`.
- El widget se hace con la skill `android-widget-builder` y se publica siempre sobre el mismo artefacto.
- Antes de publicar, pasar `node pruebas/prueba_script.js` y `python3 pruebas/prueba.py carpeta_capturas`.
- Actualizar estos `.md` y `NOVEDADES.md` con cada cambio, sin esperar a que se pida.

## Normas comunes

- Leer antes el `CLAUDE.md` de `salvagzpr/ops` (privado). Si hay conflicto, prevalecen las de este archivo.
- Notas pendientes de este proyecto: en `notas-aplicaciones`, con el título «[mis-aplicaciones]».

## Índice

- `docs/funcionamiento.md`: piezas, datos, seguridad y renovación de la llave.
- `docs/diseno.md`: lenguaje visual, colores, dibujos y tipografía.
- `docs/decisiones.md`: historial, descartes y pendientes.
