# Lo que todavía no se guarda en la cuenta

Estas funciones ya se ven y se pueden usar en la app, pero lo que la persona elige o escribe **se guarda solo en el navegador** (localStorage). Por eso:

- Si la persona cambia de celular, borra los datos del navegador o entra desde otro lugar, lo pierde.
- La pareja **no lo ve** en su propio celular. Solo se puede probar entrando con los dos perfiles en el mismo navegador.

Todas usan el mismo hook, `web/src/lib/useStored.ts`. Para conectarlas, hay que reemplazar ese hook por datos de la base en cada archivo de la tabla.

| # | Función | Qué se guarda en el navegador | Archivo | Lo que falta (Royer) |
|---|---|---|---|---|
| 1 | ✅ **Hecho:** fecha de inicio (tocar «247 días»). Se guarda en `couple_proposals` | La fecha que propone cada uno | `web/src/components/FechaInicio.tsx` | Guardar la propuesta, avisarle a la pareja y, si la acepta, cambiar `couples.started_on` |
| 2 | ✅ **Hecho:** nombre de la mascota (lápiz ✏️). Se guarda en `couple_proposals` | El nombre que sugiere cada uno | `web/src/components/NombreMascota.tsx` | Guardar la sugerencia, avisarle a la pareja y, si la acepta, cambiar `pets.name` |
| 3 | ✅ **Hecho:** Conóceme (Yo). Se guarda en `about_me` y la pareja lo ve en `/pareja` | Las 6 respuestas | `web/src/app/(app)/animo/Conoceme.tsx` | Guardarlas en la cuenta y mostrarlas en `/pareja` |
| 4 | ✅ **Hecho:** test del lenguaje del amor. Se guarda en `love_language`; la pareja lo ve solo si se comparte | El resultado y si se comparte con la pareja | `web/src/app/(app)/lenguaje-amor/LenguajeClient.tsx` | Guardarlo; mostrarlo en `/pareja` solo si la persona activó «Mostrarle mi resultado» |
| 5 | ✅ **Hecho:** foto de perfil (Yo). Se sube privada a `/api/avatar` y la ve la pareja | La foto, reducida a 256 px | `web/src/app/(app)/animo/PerfilFoto.tsx` | Subirla (con las fotos privadas) y mostrarla a la pareja |
| 6 | ✅ **Hecho:** Conoce a tu pareja (`/pareja`). Lee Conóceme, el lenguaje del amor (si lo comparte) y la foto desde la base | Nada propio: lee lo de 3, 4 y 5 de la pareja | `web/src/app/(app)/pareja/ParejaClient.tsx` | Leer esos datos de la base |
| 7 | ✅ **Hecho:** cuidados de la mascota (comida, jugar, baño). Se guardan en `pet_care` y los dos ven quién lo hizo. La racha y el nivel no cambian | Lo que se hizo hoy y el último baño | `web/src/components/PetRoom.tsx` | Guardarlos por pareja, para que «Ana ya le dio de comer» se vea en los dos celulares y, si quieren, sume a la racha o al nivel |
| 8 | ✅ **Hecho:** sexo (Cuéntanos de ti, en el registro). Se guarda en `users.sex` | Mujer, hombre o prefiero no decirlo | `web/src/components/Sexo.tsx` | Guardarlo en `users`: decide si se muestra el ciclo |
| 9 | ✅ **Hecho:** recordatorios de fechas (Nuestras fechas). Se guardan en `date_reminder_prefs` y el cron los envía | Avisar 5 días antes y 1 día antes (sí o no) | `web/src/app/(app)/fechas/Recordatorios.tsx` | Guardarlos por pareja y enviar el aviso push en esas fechas |
| 10 | ✅ **Hecho:** «Avísame cuando salga» (Muy pronto). Se guarda en `feature_requests`; los pedidos y el aviso están en `/admin/pedidos` | Qué funciones pidió cada persona | `web/src/components/Avisame.tsx` | Guardar quién pidió qué, avisarle cuando salga y contar los pedidos |
| 11 | ✅ **Hecho:** Nuestros planes 💞 (`/planes`): agendar, cumplidos y ruleta en `couple_plans` y `plan_spins`. Lo agendado sale en Nuestras fechas y llegan los recordatorios (1 día y 2 horas antes) | Los planes agendados (fecha y hora), los planes cumplidos y los intentos de la ruleta del día | `web/src/app/(app)/planes/PlanesClient.tsx` | Guardarlos por pareja; mostrar lo agendado en Nuestras fechas; enviar los recordatorios a los dos (1 día antes y 2 horas antes); contar los 3 intentos por pareja y por día |
| 12 | ✅ **Hecho:** notificaciones (logo de Inicio). Lo leído se guarda en `notification_reads` | Cuáles ya leí. La lista se arma leyendo zumbidos, recuerdos, pregunta, ánimo, planes y mesario o aniversario | `web/src/lib/avisos.ts`, `web/src/components/useAvisos.ts` | Una tabla de notificaciones por persona, con «leída», que también dispare el push. Así entran la fecha propuesta y el nombre sugerido (hoy salen del navegador) |
| 13 | **Ayúdanos a mejorar** (al final de Yo) | Los comentarios que escribe cada persona, con la fecha | `web/src/app/(app)/animo/Mejorar.tsx` | Guardarlos en la base (tabla de comentarios: usuario, texto, fecha). Solo los ve el equipo, nunca la pareja. Mostrarlos en la administración |

## Hecho fuera de la tabla
- ✅ **«Ayúdanos a mejorar»** (Yo): los comentarios se guardan en `feedback` y el equipo los lee en `/admin/comentarios`.

## Avisos que todavía no existen

- ✅ **Hecho:** **«Necesita cuidados» fuera de la app:** cuando alguien lo activa, enviarle a la pareja una notificación al celular, como ya se hace con los zumbidos. En iPhone solo llega si la app está agregada a la pantalla de inicio.

## Limpieza

- **Nota privada:** ya no se muestra en Yo. La columna `moods.private_note` sigue en la base y la exportación de datos todavía la incluye. Se puede quitar cuando convenga.
- **Niveles de la mascota:** ya no se muestran (no hay imágenes del crecimiento). La base sigue calculando `pets.level` y creando los hitos `level-N` («subió al nivel N»); Recuerdos los oculta. Cuando estén las imágenes se vuelven a mostrar; mientras tanto se puede dejar de crear esos hitos.
- **Mesarios:** pasado el año la app solo muestra aniversarios. Si el backend crea hitos o avisos de mesario, debería hacer lo mismo.
