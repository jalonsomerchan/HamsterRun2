# Trabajo en Hamster Run 2

Usa Node 24 y npm ci. Antes de cambiar contenido lee CONTENT.md. Mantén los índices publicados y añade registros al final. Los niveles JSON son la fuente que lee el juego. No regeneres la campaña sobre mapas editados a mano.

1. Para un nivel, añade src/content/levels/N.json y aumenta count en el último mundo. Prueba su recorrido con los seis personajes.
2. Para un mundo añade una fila en worlds, el fondo public/wN.webp, las celdas indicadas en CONTENT.md, un patrón en bosses y los JSON consecutivos.
3. Para un personaje añade la fila en characters, su retrato y cuatro celdas de movimiento. Registra el ID de la habilidad en skills de engine/sim.ts.
4. Para un enemigo registra la trayectoria en motions, asigna motion, rate y armor en enemies y usa su índice en el mundo y el mapa.
5. Para una habilidad añade una combinación de parámetros a skills y prueba la acción con create, jump, down y tick. Para un poder usa content/powerups y s.buff. Conserva los ejemplos y medidas de CONTENT.md.

La física vive en src/engine/sim.ts. Mantén el paso de config.ts independiente de la frecuencia de dibujo. Evita leer el DOM dentro de tick. GameView monta una instancia por carrera. El HUD se actualiza fuera del estado React. El servicio de guardado está en src/save.ts. Migra cualquier cambio incompatible de hr2.

Ejecuta npm test, npm run lint y npm run build. Inicia npm run preview -- --host 127.0.0.1 --port 4917 y ejecuta node modes.mjs y node smoke.mjs en otra terminal. Si faltan los navegadores ejecuta npx playwright install chromium webkit. smoke.mjs simula desconexión después de instalar el service worker en Chromium. URL permite elegir otro servidor y omite la comprobación offline. Comprueba también un teléfono real antes de distribuir.

Para animaciones sigue ANIMACIONES.md. Los registros de src/animation/catalog.ts y las hojas PNG de public/animations tienen prioridad sobre los atlas clásicos. Conserva los WebP de respaldo. Tras modificar hojas o clips ejecuta node tools/inspect-atlases.mjs --all y revisa previews/index.html.
