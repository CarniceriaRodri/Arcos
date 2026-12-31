# Dos versiones: la jugable y la de pruebas

| | Dirección | Rama | Cuándo cambia |
|---|---|---|---|
| **Jugable** | https://carniceriarodri.github.io/Arcos/ | `jugable` | Solo con el visto bueno del dueño del proyecto |
| **Pruebas** | https://carniceriarodri.github.io/Arcos/pruebas/ | `main` | Con cada cambio |

- La de pruebas lleva la etiqueta «PRUEBAS» y guarda la partida aparte (`version.js`). La primera vez empieza con una copia de la jugable.
- El número de cada versión se ve en ☰ → Ajustes, abajo.
- **Dar el visto bueno:** `git push origin <versión aprobada>:jugable`, apuntarlo aquí abajo y subirlo a `main` para que se publique.
- **Volver atrás:** `git push --force-with-lease origin <versión anterior>:jugable` y publicar otra vez.

- **Pase de 24 horas:** https://carniceriarodri.github.io/Arcos/pase/ abre la jugable durante 24 horas desde que cada persona lo abre. Los enlaces con nombre se preparan en `/pase/#crear`. Vive en `main` (carpeta `pase/`) y al publicar se cuelga de la raíz. Es una cortesía, no una cerradura: la cuenta está en el navegador de cada uno.

- **Pase con servidor (Render):** `servidor/server.js` + `render.yaml`. Enseña la jugable desde otra dirección, solo con pase firmado de 24 horas de un solo móvil. La clave para crear pases y la firma van en las variables de Render, nunca aquí.

## Aprobadas
| Fecha | Versión | Qué trae |
|---|---|---|
| 28-12-2026 | `8fdc0c1` | Punto de partida: lo publicado hasta el largo del pelo |
| 28-12-2026 | `b303b49` | Bares, farmacias y comercios por dentro, tele y radio, móvil, relaciones, coche por dentro, personas y animales con memoria, lavaderos, hilera de Bulería y casa del 14 con contraseña, animales que te siguen |
| 29-12-2026 | `5a2db40` | Dos superhéroes con trajes propios y destrozos que se reparan, río Guadalete y puente de San Miguel, castillo y Parador, El Santiscal, policía y horarios de la gente, vuelo y telarañas, nado real, vista de 360°, hora y tiempo reales, golpes con curas y mejor rendimiento |
| 30-12-2026 | `530c400` | Los poderes pasan a ser un secreto: dos recorridos de pistas por Arcos, diez minutos con reloj, lo roto se rehace solo y tres objetivos para volver a tenerlos; trajes nuevos con la A dorada |
| 30-12-2026 | `1611f94` | Piscinas con fondo y nado, tejados para andar y saltar con tesoros, 200 pasos de baile (100 medidos de un vídeo, él y ella), comba, balón con pases y chut, patines y pino, escenas por las ventanas, trepar por las rejas, objetos sólidos, presa y viaducto, coche que se avería, clima de casa y torre del reloj a plomo |
| 31-12-2026 | `eac635f` | Calle Bulería medida sobre vídeo (fachadas, portales, naranjos, asfalto y aceras) y de sentido único, el 14 a la vista y en el buscador; aceras, asfalto y remates de fachada en las calles de fuera del casco; seis coches nuevos; dar de comer, dar agua y acariciar a los animales con gestos naturales y sonidos reales; pase de 24 horas |
| 31-12-2026 | `de3e937` | Linda, la perrita que se puede adoptar; jugar con la pluma, elegir entre varios animales y cámara de lado con ellos; banda sonora por momentos con ajuste de música; pedir de beber solo al correr y opción de quitarlo; dominadas en barras, porterías y columpios; la tele empieza en la de Arcos; Bulería sin número |
| 31-12-2026 | `3a21b1f` | Linda en casa: cogerla en brazos, sofá, baño con espuma, cepillado, comidas especiales, camita, juguete, ropita y accesorios; sus opciones solo salen al tocarla y se quitan al hacer algo; en las casas ya no queda ningún cuarto sin paso |
