# Seguridad

El juego es una web estática: no hay servidor propio, cuentas, contraseñas ni bases de datos. Lo que guarda (personajes, casa, amistades) se queda en el navegador de cada uno.

## Qué hay puesto
- **Política de contenido (CSP):** `scripts/seguridad.py` la añade al publicar. Solo se ejecuta el código del propio juego, reconocido por su huella; cualquier otro script se bloquea.
- **Sin código de terceros en vivo:** three.js y hls.js van dentro del repositorio (`lib/`).
- **Datos de fuera, como texto:** nombres de emisoras y personajes compartidos nunca se interpretan como código. Los enlaces de personaje se revisan campo a campo (`limpia()` en `personaje/datos.js`).
- **Tele y radio:** solo direcciones `https`, solo si se acepta, y sin guardar nada.
- **Publicación:** permisos mínimos en cada paso, acciones de GitHub fijadas por huella y avisos mensuales de actualización.
- **Dos versiones:** lo nuevo no llega a la jugable sin visto bueno, y cada una guarda sus datos aparte.

## Qué debe hacer el dueño en GitHub
1. Verificación en dos pasos en la cuenta (Settings → Password and authentication).
2. Proteger las ramas `main` y `jugable` contra borrado y reescritura (Settings → Rules → Rulesets).
3. Activar «Secret scanning» y «Push protection» (Settings → Advanced Security).
4. No subir claves, contraseñas ni datos de clientes: el repositorio es público.
