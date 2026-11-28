# Wireframes del MVP · versión 1

22 pantallas de celular (390 × 844) con la marca Love uu aplicada. Se diseñaron en Claude Design como un prototipo navegable:

https://claude.ai/artifact/FRfMqt5BXoubEeTzs85gzz

Esta carpeta guarda la fuente del lienzo: un archivo `.dc.html` por pantalla y `canvas.json`, que ordena las pantallas en el lienzo. Los archivos no se abren solos en el navegador; se ven en Claude Design. Las ilustraciones de las mascotas están subidas al lienzo y en el repositorio son `../mascota-perro.webp` y `../mascota-gato.webp`.

## Pantallas

| # | Archivo | Pantalla |
|---|---|---|
| 1 | `Main.dc.html` | Vinculación y reglas del espacio |
| 2 | `Inicio.dc.html` | Inicio: contador, mascota, ánimo, pregunta y zumbido |
| 3 | `Pregunta.dc.html` | Pregunta del día con revelación mutua y coincidencias |
| 4 | `Zumbido.dc.html` | Zumbido con cuatro patrones y límites |
| 5 | `Animo.dc.html` | Tu ánimo y modo "necesito cuidados" |
| 6 | `Recuerdos.dc.html` | Línea de tiempo y espacio usado |
| 7 | `Widgets.dc.html` | Widgets en pareja y en Modo yo |
| 8 | `Cerrar.dc.html` | Cerrar el espacio |
| 9 | `ModoYo.dc.html` | Modo yo: fase, check-in, apoyo y cápsula |
| 10 | `Registro.dc.html` | Registro con celular o Google |
| 11 | `Perfil.dc.html` | Perfil y fecha en que empezaron |
| 12 | `Mascota.dc.html` | Elegir perro o gato |
| 13 | `Chat.dc.html` | Chat privado con zumbidos y fotos |
| 14 | `Tienda.dc.html` | Membresía y créditos con precios |
| 15 | `Esperando.dc.html` | Esperando a que la pareja acepte |
| 16 | `Unirse.dc.html` | Unirse por invitación (vista de la pareja) |
| 17 | `Ajustes.dc.html` | Ajustes y privacidad |
| 18 | `Ciclo.dc.html` | Consentimiento del registro de ciclo |
| 19 | `NuevoRecuerdo.dc.html` | Subir un recuerdo |
| 20 | `FotoRechazada.dc.html` | Foto no permitida por la revisión |
| 21 | `AvisoCierre.dc.html` | Aviso de cierre (vista de quien no cerró) |
| 22 | `Capsula.dc.html` | Cápsula de recuerdos y propuesta de volver |

## Flujo del prototipo

Registro → Perfil → Vinculación → Esperando (o Unirse, desde la pareja) → Mascota → Inicio. Desde Inicio, la barra inferior lleva a Chat, Pregunta, Recuerdos y Yo. En Yo › Ajustes se llega al ciclo, la membresía y el cierre del espacio, que termina en Modo yo y la cápsula.
