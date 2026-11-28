# Plan del MVP · Love uu

Estado del lanzamiento en `web/` (Next.js 16). Se marca `[x]` cuando está hecho **y probado**.
Las pantallas sin marcar ya existen con el diseño, pero muestran datos fijos de los wireframes ("Ana", "Luis", "Pancho").

Última actualización: 28 nov 2026.

## 0. Base del proyecto
- [x] Proyecto Next.js 16 + TypeScript en `web/`, sin tocar el visor `app/`
- [x] Las 28 pantallas de los wireframes portadas como rutas
- [x] Esquema de base de datos (Drizzle) y migración inicial
- [x] Base local sin cuentas (`npm run dev:local`)
- [x] Pruebas de la lógica (`npm run test:couple`) y prueba en navegador con dos personas

## 1. Cuenta y vínculo de pareja
- [x] Login de prueba sin Google (`AUTH_FAKE=1`, nunca en producción)
- [ ] Login con Google · *falta crear las credenciales en Google Cloud*
- [x] Perfil: nombre, cumpleaños (solo mayores de 18) y fecha en que empezaron
- [x] Vinculación: código, invitación por WhatsApp y aceptar las reglas
- [x] Unirse por invitación (`/unirse/CÓDIGO`): código vencido, espacio lleno, ya tiene otro espacio
- [x] Esperando a la pareja: se actualiza solo y permite renovar la invitación
- [x] Elegir mascota (perro o gato) y su nombre
- [x] Cerrar sesión (en Ajustes)

## 2. Día a día de la pareja
- [x] Inicio: nombres, días juntos, mesiversario y mascota reales
- [x] Zumbido: 4 patrones, límite de 5 seguidos, No molestar, aviso con la app abierta
- [ ] Pregunta del día con revelación mutua (`/pregunta`)
- [ ] Racha y nivel de la mascota (hoy siempre muestran 0 y 1)
- [ ] Ánimo y modo "necesito cuidados" (`/animo`), y que Inicio muestre el de la pareja
- [ ] Coincidencias de la semana (`/coincidencias`)
- [ ] Chat (`/chat`)
- [ ] Ajustes: guardar avisos, No molestar y qué ve la pareja (hoy solo se ven)

## 3. Recuerdos
- [ ] Almacenamiento de fotos privado con Vercel Blob
- [ ] Línea de tiempo y espacio usado (`/recuerdos`)
- [ ] Subir un recuerdo (`/nuevo-recuerdo`)
- [ ] Revisión de fotos no permitidas (`/foto-rechazada`) · *falta decidir cómo se revisan*

## 4. PWA y notificaciones
- [ ] Manifiesto, íconos e instalación en la pantalla de inicio
- [ ] Service worker
- [ ] Notificaciones push (zumbido y pregunta con la app cerrada) · *en iPhone solo con la app instalada*

## 5. Pagos con Yape (manual)
- [ ] Tabla `payments` en lugar de las de Google Play y App Store
- [ ] Tienda con tu QR de Yape (`/tienda`)
- [ ] Formulario para subir la captura o el código de operación
- [ ] Activar Plus o sumar créditos a mano (al inicio con Excel)
- [ ] Panel admin para ver y aprobar pagos · *después*
- [ ] Confirmación de Plus (`/suscripcion-lista`)

## 6. Cierre del espacio y Modo yo
- [ ] Cerrar el espacio (`/cerrar`) y aviso a la pareja (`/aviso-cierre`)
- [ ] Modo yo: día y fase (`/modo-yo`, `/fases`)
- [ ] Diario privado (`/diario`)
- [ ] Coach: ejercicios guiados gratis; coach con IA solo en Plus (`/coach`)
- [ ] Cápsula de recuerdos y propuesta de volver (`/capsula`)

## 7. Privacidad y cuenta
- [ ] Registro de ciclo con consentimiento y datos cifrados (`/ciclo`)
- [ ] Descargar mis datos
- [ ] Borrar mi cuenta (`/borrar-cuenta`)
- [ ] Redactar términos y política de privacidad

## 8. Lanzamiento
- [ ] Crear la base en Neon y aplicar las migraciones
- [ ] Desplegar en Vercel (Root Directory = `web`)
- [ ] Dominio
- [ ] Decidir qué hacer con `/widgets`: una PWA no tiene widgets de pantalla de inicio
- [ ] Registro de la marca en Indecopi

## Decisiones tomadas
- **Web/PWA** en lugar de app nativa para el MVP.
- **Login:** Google, con modo de prueba mientras no haya credenciales. El registro por SMS se quitó.
- **Base de datos:** Neon Postgres (gratis) en producción y Postgres local en desarrollo.
- **Fotos:** Vercel Blob privado. El plan Hobby incluye 1 GB.
- **Pagos:** QR de Yape con verificación manual. Para cobrar hay que pasar Vercel a Pro, porque Hobby no permite uso comercial.
- **Lo que no se puede en una web:** la vibración con patrón en iPhone y los widgets de pantalla de inicio.
