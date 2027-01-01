# Decisiones

- 27/12/2026. «Anotar y trabajar» (idea de Salvador) abre un chat nuevo mediante enlace. Descartadas las tareas programadas de Claude, por la norma 11 de `ops`, y Code por ahora: Salvador lo reserva para el trabajo y no quiere mezclar cuentas de GitHub.
- 27/12/2026. «Por inventar» (idea de Salvador anotada en la aplicación): se guarda en `notas-aplicaciones` y no en un repositorio nuevo, porque la llave ya tiene permiso y no hay código que guardar. Descartado crear el repositorio desde la aplicación: exigiría ampliar los permisos de la llave.
- 26/12/2026. Aplicación, y no solo widget: los widgets no permiten escribir con comodidad ni guardar notas sin cobertura. El widget muestra la lista y abre la ficha.
- 26/12/2026. Llave de GitHub en el script y no en el navegador (elegido por Salvador): todas las páginas de `salvagzpr.github.io` comparten almacenamiento, y la llave puede leer repositorios privados.
- 26/12/2026. Notas como incidencias y no como archivos: no chocan con los cambios de código, se pueden cerrar y la llave no necesita permiso para escribir código.
- 26/12/2026. Notas de los proyectos públicos en `notas-aplicaciones`, privado (elegido por Salvador).
- 26/12/2026. `NOVEDADES.md` en cada proyecto: las confirmaciones hechas desde la web se llaman «Add files via upload» y no dicen qué cambió.
- 27/12/2026. Comprobado con datos reales: lectura de los repositorios, envío y cierre de notas en Chrome de ordenador, y respuesta para el widget. El widget solo se ha probado con el comprobador.
- 27/12/2026. Salvador ya la usa en el móvil y la ve útil, pero el diseño le pareció simplón y poco estimulante para desarrollar mejoras. Rediseño completo: la portada pasa de lista a lanzador de ideas. Ver `diseno.md`.
- 27/12/2026. «Descartar» además de «Hecha»: en GitHub se cierra como «not planned» y no cuenta como cumplida.
- 27/12/2026. Los retos son una lista fija en `app.js`: sin IA y sin coste.
- 28/12/2026. El icono lleva `?v=`: al cambiar el dibujo sin cambiar la dirección, el móvil podía no detectarlo.
- 28/12/2026. Enlace personal con la página ya abierta: solo cambia lo que va tras #, no hay carga y no se recogía. `datos.js` recarga al recibirlo (`hashchange`) y cuando otra ventana se conecta por primera vez (`storage`). Mismo patrón que Wishlist.
- 28/12/2026. Notas 23 y 16: dictado común para portada y ficha (`dicta()`), y «¿Qué quiere desarrollar?». Icono de «Por inventar»: un huevo que se abre; sustituye a la semilla, que a Salvador no le decía nada.
- 01/01/2027. Nota 33, el dictado se cortaba al callar. Causa: el reconocedor de Chrome cierra la escucha tras cada pausa y `dicta()` lo tomaba por el final. Ahora encadena otra escucha hasta «Parar», un minuto sin voz, enviar, cerrar la ficha o salir de la aplicación. En el móvil no se usa `continuous`, porque en Android puede repetir palabras; `une()` descarta además los trozos repetidos.
- 01/01/2027. La línea de puntos responde a los avisos de voz del reconocedor, no al volumen. Descartado medirlo: abrir el micrófono por segunda vez mientras se dicta puede dejar sin audio al reconocedor en Android.
- 01/01/2027. Límite conocido: Android puede emitir su pitido cada vez que se reabre la escucha; una página web no puede silenciarlo.

# Pendientes

- Comprobar en el móvil: instalación, envío de una nota y widget.
- Comprobar en el móvil el dictado con pausas largas: si se pierde alguna palabra al reabrir la escucha y si molesta el pitido. Solo se ha probado con un reconocedor simulado.
