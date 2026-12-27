# Diseño

Objetivo: que abrirla dé ganas de mejorar algo. No es un listado de repositorios.

- **Color y dibujo por aplicación:** `col` (fondo), `tin` (texto) e `ico` en `notas-aplicaciones/catalogo.json`. El fondo es el del propio icono, para que el dibujo salga de la tarjeta. Sin esos datos, `app.js` asigna un color fijo y la inicial.
- **Si una aplicación cambia de icono**, cambiar también `col` y `tin` en el catálogo: Garaje pasó de rojo a azul noche el 27/12/2026.
- **Contraste:** `tin` sobre `col`, 4,5:1 o más. Los botones llenos invierten los dos.
- **Lanzador (portada):** toma el color de la aplicación elegida. La idea va antes que la lista, porque es lo que se pierde si no se anota.
- **Por inventar:** franja verde lima a sangre con semillas de contorno irregular que cambian despacio (`vivero()` en `app.js`). No son fichas a propósito: una idea sin aplicación todavía no tiene forma. El tamaño de la letra depende de lo largo que sea el texto.
- **Baraja:** tarjetas solapadas por orden de último trabajo; la primera, más alta.
- **Tipografía:** Anybody (OFL, `docs/OFL-Anybody.txt`), servida desde aquí. Su eje de anchura hace que cada nombre llene su tarjeta: `ajusta()` en `app.js`. Textos corrientes, letra del sistema.
- **Movimiento:** la idea vuela hasta su aplicación y la tarjeta se abre en ficha. Con «reducir movimiento» no hay animaciones.
- **Dibujos propios** (`arte/`): los de los widgets, que no tienen icono, y el de esta aplicación. El PNG es para el widget, que no admite SVG.
- **Widget:** una banda por aplicación con los mismos colores. Usa la letra del sistema, porque Android no admite otra, y como máximo 8 dibujos; el resto lleva la inicial.
- **Aplicación nueva:** aparece sola; conviene añadirle `col`, `tin` e `ico`.
