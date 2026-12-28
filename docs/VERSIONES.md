# Dos versiones: la jugable y la de pruebas

| | Dirección | Rama | Cuándo cambia |
|---|---|---|---|
| **Jugable** | https://carniceriarodri.github.io/Arcos/ | `jugable` | Solo con el visto bueno del dueño del proyecto |
| **Pruebas** | https://carniceriarodri.github.io/Arcos/pruebas/ | `main` | Con cada cambio |

- La de pruebas lleva la etiqueta «PRUEBAS» y guarda la partida aparte (`version.js`). La primera vez empieza con una copia de la jugable.
- El número de cada versión se ve en ☰ → Ajustes, abajo.
- **Dar el visto bueno:** `git push origin <versión aprobada>:jugable`, apuntarlo aquí abajo y subirlo a `main` para que se publique.
- **Volver atrás:** `git push --force-with-lease origin <versión anterior>:jugable` y publicar otra vez.

## Aprobadas
| Fecha | Versión | Qué trae |
|---|---|---|
| 28-12-2026 | `8fdc0c1` | Punto de partida: lo publicado hasta el largo del pelo |
