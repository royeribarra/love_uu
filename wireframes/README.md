# Wireframes del MVP · versión 2

53 pantallas de celular (390 × 844) con la marca Love uu aplicada. Se diseñaron en Claude Design como un prototipo navegable:

https://claude.ai/artifact/FRfMqt5BXoubEeTzs85gzz

Esta carpeta guarda la fuente del lienzo: un archivo `.dc.html` por pantalla y `canvas.json`, que ordena las pantallas en el lienzo. Los archivos no se abren solos en el navegador; se ven en Claude Design. Las ilustraciones de las mascotas están subidas al lienzo y en el repositorio son `../mascota-perro.webp` y `../mascota-gato.webp`.

## Pantallas

| # | Archivo | Pantalla |
|---|---|---|
| 1 | `Main.dc.html` | Vinculación y reglas del espacio |
| 2 | `Inicio.dc.html` | Inicio: contador con "Nuestras fechas", la mascota en su casita con cuidados diarios, "¿Cómo están hoy?", pregunta y zumbido |
| 3 | `Pregunta.dc.html` | Pregunta del día con revelación mutua y coincidencias |
| 4 | `Zumbido.dc.html` | Zumbido con cuatro patrones y límites |
| 5 | `Animo.dc.html` | Yo: foto de perfil, ánimo, "necesito cuidados", Conóceme, test del lenguaje del amor y «Ayúdanos a mejorar» al final |
| 6 | `Recuerdos.dc.html` | Espacio usado, línea del tiempo horizontal y banco de fotos |
| 7 | `Widgets.dc.html` | Widgets en pareja y en Modo yo |
| 8 | `Cerrar.dc.html` | Cerrar el espacio |
| 9 | `ModoYo.dc.html` | Modo yo: fase, check-in, apoyo y cápsula |
| 10 | `Registro.dc.html` | Registro con celular o Google |
| 11 | `Perfil.dc.html` | Perfil: nombre, cumpleaños, sexo y fecha en que empezaron |
| 12 | `Mascota.dc.html` | Elegir perro o gato |
| 13 | `Chat.dc.html` | Chat privado con zumbidos y fotos |
| 14 | `Tienda.dc.html` | Membresía y créditos con precios (pago con Yape) |
| 15 | `Esperando.dc.html` | Esperando a que la pareja acepte |
| 16 | `Unirse.dc.html` | Unirse por invitación (vista de la pareja) |
| 17 | `Ajustes.dc.html` | Ajustes y privacidad |
| 18 | `Ciclo.dc.html` | Consentimiento del registro de ciclo (solo si eligió Mujer o Prefiero no decirlo) |
| 19 | `NuevoRecuerdo.dc.html` | Subir un recuerdo |
| 20 | `FotoRechazada.dc.html` | Foto no permitida por la revisión |
| 21 | `AvisoCierre.dc.html` | Aviso de cierre (vista de quien no cerró) |
| 22 | `Capsula.dc.html` | Cápsula de recuerdos, propuesta de volver y "Cerrar esta etapa" |
| 23 | `Coincidencias.dc.html` | Planes de esta semana: tarjetas para responder sí o no |
| 24 | `Fases.dc.html` | Modo yo: las cuatro fases de 30 días |
| 25 | `Coach.dc.html` | Modo yo: ejercicios guiados y coach con IA (Plus) |
| 26 | `Diario.dc.html` | Modo yo: diario privado |
| 27 | `SuscripcionLista.dc.html` | Tu pago: en revisión, aprobado o rechazado |
| 28 | `BorrarCuenta.dc.html` | Confirmación para borrar la cuenta |
| 29 | `Recuerdo.dc.html` | Detalle de un recuerdo |
| 30 | `PagarYape.dc.html` | Pagar con Yape |
| 31 | `EjercicioRespira.dc.html` | Ejercicio: Respira 4·7·8 |
| 32 | `EjercicioCarta.dc.html` | Ejercicio: Una carta que no vas a enviar |
| 33 | `EjercicioPlanes.dc.html` | Ejercicio: Tres planes solo para ti |
| 34 | `CoachIA.dc.html` | Coach con IA (Plus) |
| 35 | `Terminos.dc.html` | Términos y condiciones |
| 36 | `Privacidad.dc.html` | Política de privacidad |
| 37 | `AdminPagos.dc.html` | Admin: revisar pagos de Yape |
| 38 | `Calendario.dc.html` | Nuestras fechas: calendario con recordatorios |
| 39 | `LenguajeAmor.dc.html` | Test del lenguaje del amor |
| 40 | `CerrarEtapa.dc.html` | Cerrar esta etapa: confirmación |
| 41 | `EtapaCerrada.dc.html` | Etapa cerrada: ¿empezar un espacio nuevo? |
| 42 | `UnirseEnCapsula.dc.html` | Invitación nueva estando en la cápsula |
| 43 | `AjustesModoYo.dc.html` | Ajustes en Modo yo |
| 44 | `MensajeDespedida.dc.html` | Leer el mensaje de despedida (Modo yo) |
| 45 | `InicioSinPareja.dc.html` | Inicio sin pareja: lo de a dos con candado |
| 46 | `AdminUsuarios.dc.html` | Admin: ver, buscar y borrar cuentas |
| 47 | `InicioFecha.dc.html` | Inicio: al tocar «247 días», ver o proponer la fecha de inicio |
| 48 | `InicioNombre.dc.html` | Inicio: al tocar ✏️, sugerir otro nombre para la mascota |
| 49 | `PerfilPareja.dc.html` | Conoce a tu pareja: su lenguaje del amor y Conóceme |
| 50 | `Notificaciones.dc.html` | Bandeja de notificaciones: se abre tocando el logo de Inicio, que muestra cuántas hay sin leer |
| 51 | `Planes.dc.html` | Nuestros planes 💞: planes en común para agendar, álbum y ruleta (3 intentos al día) |
| 52 | `AnimoMejorar.dc.html` | Yo completo: «Ayúdanos a mejorar» al final, una pregunta abierta que solo lee el equipo |
| 53 | `Landing.dc.html` | Landing de venta: lo primero que se ve sin sesión. Funciones, por qué Love uu, privacidad, precio y preguntas, con menú fijo y botones para registrarse |

## Verlas como app

El visor en [`../app/`](../app/) muestra estas pantallas como una app navegable, y [`../loveuu-mvp.html`](../loveuu-mvp.html) es lo mismo en un solo archivo. Después de cambiar una pantalla, regenera ese archivo con `python app/build.py` desde la raíz del repositorio.

## Flujo del prototipo

Registro → Perfil → Vinculación → Esperando (o Unirse, desde la pareja) → Mascota → Inicio. Desde Inicio, la barra inferior lleva a Chat, Pregunta, Recuerdos y Yo. En Yo › Ajustes se llega al ciclo, la membresía y el cierre del espacio, que termina en Modo yo y la cápsula.
