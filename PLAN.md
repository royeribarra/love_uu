# Plan del MVP · Love uu

Estado del lanzamiento en `web/` (Next.js 16). Se marca `[x]` cuando está hecho **y probado**.
Las pantallas sin marcar ya existen con el diseño, pero muestran datos fijos de los wireframes ("Ana", "Luis", "Pancho").

Última actualización: 7 dic 2026 (secciones 2 a 7, registro sin bloqueo y despliegue en AWS Amplify).

## 0. Base del proyecto
- [x] Proyecto Next.js 16 + TypeScript en `web/`, sin tocar el visor `app/`
- [x] Las 28 pantallas de los wireframes portadas como rutas
- [x] Esquema de base de datos (Drizzle) y migración inicial
- [x] Base local sin cuentas (`npm run dev:local`)
- [x] Pruebas de la lógica (`npm test`) y prueba en navegador con dos personas

## 1. Cuenta y vínculo de pareja
- [x] Login de prueba sin Google (`AUTH_FAKE=1`, nunca en producción)
- [ ] Login con Google · *falta crear las credenciales en Google Cloud*
- [x] Perfil: nombre, cumpleaños (solo mayores de 18) y fecha en que empezaron
- [x] Vinculación: código, invitación por WhatsApp y aceptar las reglas
- [x] Unirse por invitación (`/unirse/CÓDIGO`): código vencido, espacio lleno, ya tiene otro espacio
- [x] Esperando a la pareja: se actualiza solo y permite renovar la invitación
- [x] Registro sin bloqueo: tras aceptar las reglas se elige la mascota y se entra a la app. Inicio, Yo, Ajustes, Tienda (solo ver) y Ciclo funcionan sin pareja; lo de a dos (pregunta, chat, recuerdos, zumbidos, coincidencias, fechas, pagar) lleva a la invitación con un aviso. La pareja entra directo al inicio con la mascota ya elegida
- [x] Elegir mascota (perro o gato) y su nombre
- [x] Cerrar sesión (en Ajustes)

## 2. Día a día de la pareja
- [x] Inicio: nombres, días juntos, mesiversario y mascota reales
- [x] Zumbido: 4 patrones, límite de 5 seguidos, No molestar, aviso con la app abierta
- [x] Pregunta del día: una por día sin repetir, revelación mutua, reacción y comentario
- [x] Racha y nivel de la mascota: la racha suma cuando responden los dos; el nivel sube cada 7 días y no baja
- [x] Ánimo, nota privada y "necesito cuidados", visibles para la pareja según sus Ajustes
- [x] Coincidencias de la semana: 5 planes por semana, sin mostrar nunca los "no"
- [x] Chat de texto en vivo, con los zumbidos dentro de la conversación
- [x] Fotos en el chat (sección 3)
- [x] Ajustes: recibir zumbidos, No molestar, hora de la pregunta y qué ve la pareja
- [x] Aviso a la hora de la pregunta (sección 4)

## 3. Recuerdos
- [x] Almacenamiento privado: Vercel Blob en producción y disco local (`web/.data/uploads`) en desarrollo
- [x] Las fotos nunca tienen enlace público: se sirven solo a las dos personas del espacio activo (si cierran el espacio, dejan de verse)
- [x] La app reduce cada foto a 1600 px antes de subirla y así se borran la ubicación y el modelo del celular (EXIF)
- [x] Espacio por pareja: 100 MB gratis y 50 GB con Plus; la barra y el aviso "Ver planes" son reales
- [x] Línea de tiempo con recuerdos, mesiversarios y hitos automáticos (racha de 7 días, nivel de la mascota)
- [x] Subir un recuerdo (hasta 10 fotos), ver el detalle y borrarlo (solo quien lo subió; libera el espacio)
- [x] Fotos en el chat y "Guardar en recuerdos"
- [x] Revisión automática de fotos con OpenAI (gratis); una foto rechazada no se guarda en ningún lado
- [x] Limpieza diaria de fotos que se subieron y no se usaron
- [ ] Crear el Blob store **privado** en Vercel y conectarlo al proyecto
- [ ] Poner `OPENAI_API_KEY` en Vercel (sin ella las fotos no se revisan) y `SUPPORT_EMAIL`
- [ ] Probar con fotos reales de un celular (HEIC en Android/Chrome puede fallar al comprimir)
- [ ] Decidir la política para fotos de menores o ilegales: hoy no se guardan, así que no se pueden reportar

## 4. PWA y notificaciones
- [x] Manifiesto e íconos (192, 512, maskable, apple-touch-icon y favicon con el logo u♥u)
- [x] Instalar en la pantalla de inicio: botón en Ajustes e instrucciones para iPhone
- [x] Service worker (solo avisos; no guarda páginas, así que nunca muestra datos viejos)
- [x] Avisos push: zumbido, mensaje del chat (sin el texto) y respuesta a la pregunta de la pareja
- [x] Interruptor "Avisos en este celular" en Ajustes y tarjeta de invitación en Inicio
- [x] Recordatorio de la pregunta a la hora elegida (`/api/cron/recordatorios`, una vez al día por persona)
- [x] Cabeceras de seguridad y ruta del cron protegida con secreto
- [ ] Probar en un iPhone y en un Android reales · *no he podido; solo probé en Chrome de escritorio*
- [ ] Generar las claves VAPID y el `CRON_SECRET` de producción y ponerlas en Vercel

## 5. Pagos con Yape (manual)
- [x] Tabla `payments` (con el precio de ese momento) en lugar de las de Google Play y App Store
- [x] Tienda con los precios reales: Plus S/ 11.90 al mes o S/ 99.90 al año, y créditos 100, 250 y 600
- [x] Pantalla "Pagar con Yape": tu QR, el monto exacto, tu número y un formulario para el número de operación
- [x] Cada número de operación solo se puede usar una vez; máximo 3 pagos en revisión por pareja
- [x] Panel `/admin/pagos` para aprobar o rechazar (con motivo) y descarga a Excel (CSV)
- [x] Al aprobar: Plus activa 50 GB y 50 créditos de regalo; si ya tenían Plus, el nuevo período empieza donde termina el actual
- [x] Créditos de regalo cada mes mientras haya Plus; el saldo es de la pareja
- [x] Avisos: a ti cuando llega un pago y a la pareja cuando se aprueba o rechaza
- [x] Pantalla de confirmación según el estado: en revisión, aprobado o rechazado con su motivo
- [x] Ajustes muestra "Plus hasta el …"
- [ ] Subir tu QR: guardarlo como `web/public/yape-qr.png` (mientras no esté, se muestra tu número)
- [ ] Poner `YAPE_NUMBER`, `YAPE_HOLDER` y `ADMIN_EMAILS` en Vercel
- [ ] Pasar Vercel a Pro antes de cobrar: el plan Hobby no permite uso comercial
- [ ] Catálogo para **gastar** los créditos (razas, accesorios, camitas): hoy se pueden comprar pero no usar
- [ ] Preguntas temáticas, accesorios de temporada y coach con IA (la tienda los muestra como "pronto")
- [ ] Cancelar o devolver un pago ya aprobado (hoy habría que hacerlo en la base de datos)

## 6. Cierre del espacio y Modo yo
- [x] Cerrar el espacio (`/cerrar`): cualquiera de los dos, sin permiso del otro, con mensaje de despedida opcional
- [x] Al cerrar: se apagan zumbidos, chat, ánimo y preguntas; las fotos dejan de verse; los dos entran a Modo yo
- [x] Aviso cuidadoso para quien no cerró (`/aviso-cierre`), con el mensaje de despedida y sin posibilidad de responder
- [x] Modo yo (`/modo-yo`): día de 30, fase, lectura del día, check-in de ánimo y línea de ayuda siempre visible
- [x] Fases (`/fases`): las 4 etapas con "Estás aquí"
- [x] Diario privado (`/diario`): solo lo ve quien lo escribe; se puede borrar entrada por entrada
- [x] Coach gratis (`/coach`): respiración 4·7·8, carta que no vas a enviar y tres planes solo para ti
- [x] Coach con IA solo con Plus (`/coach/conversar`): si hay frases de riesgo no llama al modelo y muestra la Línea 113
- [x] Cápsula (`/capsula`): días para decidir, proponer volver (privado hasta que sea mutuo), retirarla y borrar lo que subí con confirmación
- [x] Si los dos proponen volver, se reabre todo tal como estaba (recuerdos, fotos, mascota y racha)
- [x] Al día 30 se archiva 2 años y los dos quedan libres para empezar un espacio nuevo
- [x] Pasados los 2 años el cron borra fotos, recuerdos, chat y respuestas (se conservan los pagos)
- [ ] **Revisión por un psicólogo** de todos los textos de Modo yo (fases, lecturas, ejercicios, frases de riesgo y las instrucciones del coach). No se debe lanzar sin esto
- [ ] Confirmar con el MINSA que "Línea 113, opción 5" sigue vigente y añadir una línea de emergencia local
- [ ] Poner `OPENAI_API_KEY` (también activa el coach); opcional `COACH_MODEL` y `COACH_API_URL` si usas otro proveedor compatible
- [ ] Decidir cómo se atiende la "solicitud formal" para recuperar lo archivado (hoy: un correo a `SUPPORT_EMAIL`)
- [ ] Decidir si el coach con IA se puede comprar por separado: hoy solo lo tiene quien tenía Plus al cerrar
- [ ] Mi diario cuando termina Modo yo: los datos se conservan pero no hay pantalla para leerlo; se resolverá con "Descargar mis datos" (sección 7)
- [ ] Probar el flujo completo con dos personas reales

## 7. Privacidad y cuenta
- [x] Registro de ciclo con consentimiento y datos cifrados (`/ciclo`, AES-256-GCM con `CYCLE_ENCRYPTION_KEY`)
- [x] Descargar mis datos (`/api/mis-datos`, enlace en Ajustes)
- [x] Borrar mi cuenta (`/borrar-cuenta`): anonimiza la cuenta, borra datos personales, conserva pagos
- [x] Términos y política de privacidad (`/terminos`, `/privacidad`) como borrador
- [ ] Revisión de un abogado de Términos y Privacidad
- [ ] Completar `LEGAL_NAME`, `LEGAL_RUC`, `LEGAL_ADDRESS`, `SUPPORT_EMAIL`, `LIBRO_RECLAMACIONES_URL`
- [ ] Definir `CYCLE_ENCRYPTION_KEY` de producción y guardarla en un lugar seguro: si se pierde, las fechas no se recuperan
- [ ] Libro de Reclamaciones (Indecopi)
- Límites conocidos: la descarga incluye datos de las fotos pero no los archivos; el diario de Modo yo se lee solo en la descarga.

## 8. Lanzamiento
- [x] Crear la base en Neon (`us-east-1`, rama `production`) y aplicar las migraciones
- [x] Desplegar en AWS Amplify (`amplify.yml`, `appRoot: web`). Se eligió Amplify en vez de Vercel: permite uso comercial y el dominio ya está en Route 53
- [x] Dominio `www.love-uu.me` conectado en Amplify
- [x] Credenciales OAuth de Google creadas
- [x] Seed de datos de ejemplo para probar en local (`npm run seed`)
- [ ] Revisar `CYCLE_ENCRYPTION_KEY` en Amplify: `/animo` daba error en producción (sospecha: clave mal copiada). Ahora una clave inválida apaga el ciclo en vez de romper la página
- [ ] `AUTH_URL` y `APP_URL` = `https://www.love-uu.me`, y la URI `https://www.love-uu.me/api/auth/callback/google` en Google
- [ ] `love-uu.me` sin `www` debe redirigir a `https://www.love-uu.me`
- [ ] Crear el bucket S3 privado, `S3_BUCKET`/`S3_REGION` y el rol IAM de Amplify (sin esto no se pueden subir fotos)
- [ ] Cron en EventBridge Scheduler cada 15 min hacia `/api/cron/recordatorios` con `CRON_SECRET`
- [ ] Probar en producción: login con Google, subir una foto, el cron y los avisos push
- [ ] Publicar la app en Google Auth Platform (en modo Prueba solo entran los usuarios de prueba)
- [ ] Cambiar la contraseña de Neon (`neondb_owner`): quedó expuesta en un log del build
- [x] Panel `/admin/usuarios`: ver cuentas y borrarlas (misma lógica que "Borrar mi cuenta")
- [x] Desactivar / reactivar cuentas desde `/admin/usuarios` (`users.disabled_at`, migración `0024`, ya aplicada en Neon)
- [ ] Alerta de costos en AWS Budgets
- [ ] App en Play Store (APK/AAB): empaquetar la misma PWA como Trusted Web Activity con PWABuilder o Bubblewrap, sin reescribir la app. Necesita cuenta de Google Play (pago único de 25 USD), `/.well-known/assetlinks.json` en `www.love-uu.me` y firmar el paquete. En iPhone no hay APK: se instala la PWA desde Safari
- [ ] Decidir qué hacer con `/widgets`: una PWA no tiene widgets de pantalla de inicio
- [ ] Registro de la marca en Indecopi

## 9. Guardar en la cuenta lo que hoy vive en el navegador
Estas pantallas ya existen, pero guardan solo en `localStorage` (`web/src/lib/useStored.ts`): la pareja no lo ve y se pierde al cambiar de celular. Detalle en [`docs/pendientes-guardar.md`](docs/pendientes-guardar.md). Orden: primero lo que la pareja necesita ver en su propio celular.
- [x] 1. Cuidados de la mascota (comida 2 al día, jugar 1 al día, baño 1 por semana), compartidos por la pareja y con quién lo hizo. Tabla `pet_care` (migración `0011`, ya aplicada en Neon)
- [x] 2. Fecha de inicio: proponer otra fecha y que cambie solo si la pareja acepta. Tabla `couple_proposals` (migración `0012`, ya aplicada en Neon); push a la pareja al proponer y al responder
- [x] 3. Nombre de la mascota: sugerir otro y que cambie solo si la pareja acepta (misma tabla)
- [x] 4. Nuestros planes: agendar (fecha, hora), marcar cumplidos y ruleta con 3 intentos por pareja y día. Tablas `couple_plans` y `plan_spins` (migración `0013`, ya aplicada en Neon). Lo agendado ya sale en Nuestras fechas
- [x] 5. Notificaciones: cuáles leí se guarda por persona en `notification_reads` (migración `0023`, ya aplicada en Neon), así vale en cualquier celular. El cron borra lo leído hace más de 30 días. Los push siguen saliendo donde pasa cada cosa (zumbido, chat, propuestas, recordatorios, cuidados)
- [x] 6. Recordatorios de fechas (5 días y 1 día antes): preferencia por pareja y push desde el cron para mesarios (primer año), aniversarios y cumpleaños; el cumpleaños se le avisa solo a la pareja; entre 9:00 y 22:00 de Lima y respetando No molestar (migración `0015`, ya aplicada en Neon)
- [x] 7. Recordatorios de planes agendados para los dos: 1 día antes ("Hoy" o "Mañana") y 2 horas antes, desde el cron (migración `0014`, ya aplicada en Neon). El de 2 horas necesita que el cron corra cada 15 minutos (EventBridge); con el cron diario de Vercel puede no llegar
- [x] 8. Sexo (registro): se guarda en `users.sex` (migración `0016`, ya aplicada en Neon) y decide si se muestra el ciclo en Yo y Ajustes. Sale en "Descargar mis datos" y se borra con la cuenta. También se ve y se cambia en Ajustes › Sobre ti (así lo completan quienes se registraron antes)
- [x] 9. Conóceme: las 6 respuestas se guardan en `about_me` (migración `0017`, ya aplicada en Neon) al salir de cada casilla; la pareja las ve en `/pareja`. Salen en "Descargar mis datos" y se borran con la cuenta. Pendiente: dárselas al coach con IA con permiso
- [x] 10. Lenguaje del amor: el servidor valida las respuestas y calcula el resultado; se guarda en `love_language` (migración `0018`, ya aplicada en Neon). La pareja lo ve en `/pareja` solo si está compartido (se filtra en el servidor). Sale en "Descargar mis datos" y se borra con la cuenta
- [x] 11. Foto de perfil: se sube a `/api/avatar` (256 px, revisión de contenido, máx. 300 KB) y se guarda privada en el almacenamiento; columnas `users.avatar_*` (migración `0019`, ya aplicada en Neon). La ven la persona y su pareja mientras el espacio no esté cerrado; para cualquier otra persona, 404. Reemplazarla o borrar la cuenta borra el archivo. En producción necesita el bucket S3 (sección 8)
- [x] 12. Conoce a tu pareja (`/pareja`): ya lee Conóceme, el lenguaje del amor (solo si lo comparte) y la foto desde la base
- [x] 13. «Avísame cuando salga»: se guarda en `feature_requests` (migración `0020`, ya aplicada en Neon). `/admin/pedidos` muestra cuántos pidieron cada función y, cuando sale, «Avisar que salió» manda un push a quienes la pidieron, una sola vez. Las funciones están en `web/src/lib/proximamente-data.ts`
- [x] 14. «Ayúdanos a mejorar» (Yo): los comentarios se guardan en `feedback` (migración `0021`, ya aplicada en Neon), con límite de 10 al día por persona y 1000 caracteres. El equipo los lee en `/admin/comentarios` (sin leer / todos, marcar como leído). Salen en "Descargar mis datos" y se borran con la cuenta
- [x] 15. «Necesita cuidados»: al activarlo, la pareja recibe un push («Ana necesita cuidados hoy 💗»), una vez al día, solo si se comparte el modo cuidados y respetando su No molestar (columna `moods.care_notified_at`, migración `0022`, ya aplicada en Neon)
- [x] 16. Limpieza: ya no se crean los hitos «subió al nivel N» (`SHOW_PET_LEVELS = false` en `web/src/lib/question.ts`; el nivel se sigue calculando). Revisado: después del primer año la línea de tiempo, los avisos y los recordatorios solo usan aniversarios
- [ ] Decidir si se borra `moods.private_note`: la nota privada ya no se muestra en Yo, pero en producción hay 2 notas guardadas. Borrar la columna las pierde; hoy siguen saliendo en "Descargar mis datos"
- Cada punto incluye: tabla y migración, acción de servidor con sus límites, pruebas en `npm test`, incluirlo en "Descargar mis datos" y en "Borrar mi cuenta" cuando sea un dato personal.

## Decisiones tomadas
- **Web/PWA** en lugar de app nativa para el MVP.
- **Login:** Google, con modo de prueba mientras no haya credenciales. El registro por SMS se quitó.
- **Base de datos:** Neon Postgres (gratis) en producción y Postgres local en desarrollo.
- **Hosting:** AWS Amplify (pago por uso, unos pocos dólares al mes con tráfico bajo). Fotos en S3 privado y cron con EventBridge. El código de Vercel (Blob, `vercel.json`) se mantiene como alternativa.
- **Registro sin bloqueo:** quien espera a su pareja entra a la app. La mascota la elige quien llega primero y no se cambia. Comprar Plus o créditos espera a que estén los dos, para no pagar por un espacio vacío.
- **Fotos:** Vercel Blob privado. El plan Hobby incluye 1 GB **en total**, por eso cada pareja gratis tiene 100 MB (unas 10 parejas llenan el cupo). Con más usuarios hay que pasar a Pro.
- **Foto rechazada:** no hay botón de apelar, porque obligaría a guardar una foto que puede ser sexual o de un menor. En su lugar se muestra un correo de soporte (`SUPPORT_EMAIL`).
- **Pagos:** QR de Yape con verificación manual: la persona avisa con el número de operación y tú lo compruebas en tu propia app de Yape. No hace falta captura. Sin cobros automáticos: cada pago compra un mes o un año. Para cobrar hay que pasar Vercel a Pro, porque Hobby no permite uso comercial.
- **Recordatorio de la pregunta:** en el plan Hobby de Vercel un cron solo corre una vez al día (entre la hora indicada y 59 min después). `vercel.json` lo programa a las 8 p. m. de Lima. Para respetar la hora que elige cada persona hace falta llamar a la ruta cada 15 min desde un servicio externo gratis (cron-job.org) o pasar a Pro.
- **Lo que no se puede en una web:** la vibración con patrón en iPhone y los widgets de pantalla de inicio.
