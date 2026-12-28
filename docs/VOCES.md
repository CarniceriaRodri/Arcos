# Voces de Arcos 3D — prompt de trabajo

Escrito el 28-12-2026, antes de generar nada. Es la guía que sigue `scripts/voces.py`.

## Encargo
Crea las voces de los vecinos de Arcos 3D: hombres, mujeres, niños y niñas que hablan un **idioma inventado**, con emociones que se entienden sin entender las palabras. Hacen falta frases, risas, llantos, suspiros y sorpresas. Con ellos se componen interacciones **a solas, en pareja y en grupo**, en las que cada uno habla y reacciona según su personalidad. Todo se genera a partir de un repositorio libre de GitHub y siguiendo la pauta de los audios que ha aportado el usuario.

## Herramientas
- **Motor:** [thewh1teagle/kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) (código MIT, modelo Kokoro-82M con licencia Apache 2.0). Funciona sin tarjeta gráfica y admite **fonemas directos**: así puede hablar un idioma que no existe.
- **Interpretación:** WORLD (`pyworld`, MIT) para cambiar melodía, aire, temblor y tamaño de la voz.

## Pauta medida en los audios del usuario
| Referencia | Ritmo | Tono | Forma |
|---|---|---|---|
| Risa de hombre | 4,6 golpes/s, en tres tandas con toma de aire | 133 → 94 Hz | Cada tanda empieza fuerte y se apaga; al final, aire |
| Risa de mujer | 5,3 golpes/s | 294 → 366 → 269 Hz | Sube al tercer golpe y baja; golpes separados |
| Risa loca | 8 golpes/s | 292 → 332 → 241 Hz | Muy seguida, casi sin huecos, y acaba en aire |
| Charla del vídeo | unas 6 sílabas/s | hombres 98–180 Hz, mujeres 180–300 Hz | Frases de 1 a 2 s y pausas de 0,2 a 0,8 s |

De esos archivos se usan **las medidas** (ritmo, tono y fuerza). No se copia su sonido ni se imita la voz de quien los grabó: no consta su licencia.

## El idioma: «arcolí»
1. Suena cercano al español: cinco vocales claras, sílabas sencillas y acento casi siempre en la penúltima.
2. Vocabulario fijo: saludar, despedirse, sí, no, gracias, casa, fiesta, comida… se dicen siempre igual, para que el jugador acabe reconociéndolas.
3. El resto se compone con las mismas sílabas. Se descarta cualquier palabra que exista en español o en inglés.
4. No se toman palabras del simlish ni de otros idiomas inventados.

## Reparto
Una voz propia y constante por persona, mezclando timbres del modelo para que no sea la de nadie en concreto. La personalidad cambia **cómo suena** (tono, velocidad, melodía, aire), **cómo ríe** y **cuánto participa**:

| Quién | Carácter | Voz | Risa | En una conversación |
|---|---|---|---|---|
| **Protagonista** | El que elija el jugador en el creador | De hombre o de mujer; sus rasgos la aceleran, la calman o la animan | Según sus rasgos | Abre los temas |
| Antonio | Serio, trabajador | Grave, pausada, poca melodía | «Jo, jo» contenida | Habla poco y asiente |
| Paco | Divertido, sociable | Viva, con mucha melodía | Carcajada larga | Habla mucho y hace reír |
| Curro | Creativo, extrovertido | Aguda y rápida | «Ja, ja» contagiosa | Interrumpe, se sorprende |
| Manuel | Tímido, cariñoso | Suave, con aire | «Je, je» cortita | Duda, habla bajito, consuela |
| Rafael | Aventurero, sarcástico | Seca, media-grave | «Je… je…» lenta | Pincha y resopla |
| Carmen | Alegre, sociable | Clara y cantarina | «Ja, ja» que sube | Pregunta mucho |
| Lola | Extrovertida, sarcástica | Rotunda | Risa loca | Lleva la voz cantante |
| Rocío | Creativa, romántica | Dulce, con aire | «Ji, ji» | Escucha y suspira |
| Isabel | Inteligente, ambiciosa | Serena, precisa | Discreta | Pregunta y razona |
| Nico | Niño divertido | Infantil, rápida | Risa seguida | Interrumpe, se sorprende |
| Daniela | Niña alegre | Infantil, aguda | «Ji, ji» saltarina | Pregunta sin parar |

Los niños: solo juego, risa, sorpresa, pena y charla.

## La voz, en el creador de personajes
Apartado **Voz**, junto a Ropa y Persona, pensado sobre todo para el protagonista:
- **Ocho voces de base**, para cualquiera: cercana, grave, joven y abuelo; cercana, profunda, dulce y abuela.
- **Mandos:** tono, tamaño de la voz, velocidad, melodía, aire y temblor. Cada uno cambia solo lo suyo y se oye al soltarlo.
- **Risa:** la suya, contenida, escandalosa, aguda, grave o loca.
- **Escuchar:** todas las emociones, una a una.
- **Atajos:** según su carácter (los rasgos eligen la voz), al azar y sin retoques.
- Se guarda con el personaje y viaja en su enlace.

## Repertorio de cada voz
- **Hablando:** saludo, despedida, charla, pregunta, sí, no, alegría, enfado, pena, sorpresa, voz baja y llamada a varios. Los adultos, además, cariño.
- **A solas:** murmurar y tararear (melodías inventadas).
- **Sin palabras:** risa corta, carcajada, llanto, sollozo, suspiro, susto, duda («mmm»), asentir («ajá») y fastidio.

## Interacción en el juego
Las conversaciones **no están grabadas enteras**: se componen en el momento con las frases de cada voz, y por eso nunca salen dos iguales.
- **A solas:** quien pasea murmura o tararea de vez en cuando, según su carácter.
- **En pareja:** saludo → pregunta → respuesta → tema → reacción → despedida.
- **En grupo (tres o cuatro):** alguien llama a los demás; el turno pasa sobre todo a los más habladores; mientras uno habla, otro asiente; una broma hace reír a varios, cada cual con su risa y a destiempo.

1. Hablan por turnos, con pausas como las del vídeo, y el gesto y el icono coinciden con la voz.
2. El tema y la relación eligen la emoción: broma → risa; discusión → enfado; consuelo → pena y voz baja.
3. Quien escucha también reacciona: ríe, duda o se sorprende.
4. Se oye más cerca y se apaga al alejarse. Nunca más de dos conversaciones a la vez.
5. Nada se repite dos veces seguidas.

## Reglas
- Coqueteo y cariño solo entre adultos.
- Cada voz se descarga solo cuando hace falta: menos de 300 KB por persona.
- Créditos y licencias en `audio/CREDITOS.txt`.

## Comprobación
1. Medir ritmo y tono de cada risa y compararlos con la tabla.
2. Medir el tono de cada voz: hombres 85–180 Hz, mujeres 165–280 Hz, niños 240–400 Hz.
3. Sin cortes, chasquidos ni saturación, y todas con el mismo volumen percibido.
4. Oírlas en el juego: calle, casa y dos vecinos charlando.
5. Lo que decide es el oído del usuario: enviarle una muestra y corregir.
