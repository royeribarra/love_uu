# Love uu

App para parejas que ya están juntas, pensada para Latinoamérica. Lanzamiento inicial en Perú, para parejas de 18 a 25 años.

Un espacio privado para dos: una pregunta al día, zumbidos que se sienten, recuerdos compartidos, una mascota que crece con la racha y un Modo yo que acompaña si la relación termina.

## Documentos

| Archivo | Qué contiene |
|---|---|
| [`identidad-loveuu.html`](identidad-loveuu.html) | Identidad de marca: tres logos, dos paletas (pareja y Modo yo), tipografía, mascotas, zumbido, tono de voz y presencia en tiendas y redes |
| [`modelo-loveuu.html`](modelo-loveuu.html) | Precios y modelo de negocio: planes, créditos, reglas de cobro y calculadora del punto de equilibrio |
| [`flujo-mvp.html`](flujo-mvp.html) | Flujo de pantallas del MVP y decisiones tomadas (versión de baja fidelidad) |
| `mascota-perro.webp`, `mascota-gato.webp` | Ilustraciones de las mascotas en seis poses |
| [`loveuu-mvp.html`](loveuu-mvp.html) | **Prototipo navegable del MVP en un solo archivo.** Se abre con doble clic |
| [`wireframes/`](wireframes/) | Fuente de las 44 pantallas del MVP diseñadas en Claude Design |
| [`PLAN.md`](PLAN.md) | **Checklist del MVP:** qué está hecho y qué falta |
| [`web/`](web/) | **App real en Next.js 16 + TypeScript.** Las 28 pantallas ya portadas como rutas, esquema de base de datos (Drizzle + Neon) y `/api` |
| [`app/`](app/) | Visor que muestra las pantallas como app y `build.py`, que genera `loveuu-mvp.html` |

## Ver el prototipo

La forma más simple: descarga `loveuu-mvp.html` y ábrelo en el navegador.

Para trabajar sobre las pantallas, sirve la carpeta y abre el visor:

```
python -m http.server 8765
```

Luego entra a http://localhost:8765/app/. Si cambias algo en `wireframes/`, regenera el archivo único con `python app/build.py`.

Los archivos `.html` se abren directamente en el navegador.

## En Claude Design

El manual de marca y los wireframes con la marca aplicada viven como lienzos en Claude Design:

- Manual de marca · Love uu: https://claude.ai/artifact/QhwkMDic9dxDAZZ9houa1z
- Wireframes MVP · Love uu (14 pantallas, prototipo navegable): https://claude.ai/artifact/FRfMqt5BXoubEeTzs85gzz

Son privados: hay que compartirlos desde su menú Compartir para que otras personas puedan abrirlos.

## Resumen de precios (por validar)

- **Gratis:** todo lo esencial.
- **Love uu Plus, por pareja:** S/ 11.90 al mes o S/ 99.90 al año. Uno paga y los dos lo disfrutan.
- **Créditos:** 100 por S/ 4.90, 250 por S/ 9.90 y 600 por S/ 19.90.

## Pendientes

- Registro de la marca en Indecopi y en cada país de lanzamiento.
- Compra de loveuu.app y loveuu.com, y reserva de @loveuu.app.
- Ilustraciones finales en vector, más las poses "durmiendo" y "serena".
- Prueba de precios con parejas reales.
- Definir el stack técnico.

## App web (`web/`)
```
cd web
cp .env.example .env.local   # DATABASE_URL de Neon
npm install
npm run dev
```
### Probar en local (sin cuentas ni Neon)
```
cd web
npm install
cp .env.development.example .env.local
npm run dev:local     # base Postgres local (puerto 54329) + web en http://localhost:3000
npm run seed          # en otra terminal: carga datos de ejemplo
```
- Usa siempre `npm run dev:local`. `npm run dev` no levanta la base y el login falla.
- **Cuidado con `web/.env.neon`:** cárgalo solo dentro de un subshell, por ejemplo `(set -a; . ./.env.neon; set +a; DATABASE_URL="$DATABASE_URL_UNPOOLED" npm run db:migrate)`. Si exportas `DATABASE_URL` en tu terminal, `npm run dev:local` usa esa variable antes que `.env.local` y la app local escribe en la base de producción.
- Los datos quedan en `web/.data/`. Para empezar de cero: `npm run seed -- --reset`. El seed solo corre contra la base local y se niega a correr contra Neon.
- En la pantalla de registro elige "Modo de prueba" y escribe uno de estos nombres:

| Nombre | Qué ves |
|---|---|
| `Luis` | Pareja activa con racha de 4 días, pregunta de hoy respondida, chat, un recuerdo, un hito y un pago Yape pendiente |
| `Ana` | La misma pareja, con la pregunta de hoy sin responder |
| `Sofi` | Esperando a su pareja (código de invitación) |
| `Valeria` | Espacio cerrado: cápsula y Modo yo (Mateo es quien cerró) |
| `Nuevo` | Recién registrado, sin perfil (onboarding) |
| `Admin` | Panel `/admin/pagos` (necesita `ADMIN_EMAILS=admin@fake.local` en `.env.local`) |

- Panel de administración: entra como `Admin` y abre `http://localhost:3000/admin/pagos` a mano (la app no tiene enlace). Con otro nombre no deja pasar.
- Para ver a Luis y Ana a la vez, abre una ventana normal y otra de incógnito.
- Los recuerdos del seed no tienen fotos. Para ver Plus, entra como `Admin` y aprueba el pago pendiente de Luis.
- Pruebas automáticas: `npm test`.

En Vercel, Root Directory = `web`. Las migraciones se generan con `npm run db:generate` y se aplican con `npm run db:migrate`.
### Desplegar en AWS Amplify
Amplify aloja todo (páginas y API). La base de datos sigue en Neon. Costo estimado: unos pocos dólares al mes con tráfico bajo.

1. **Neon:** crea la base y aplica las migraciones desde tu equipo: `cd web && DATABASE_URL=… npm run db:migrate`.
2. **S3:** crea un bucket **privado** (Block Public Access activado) en la misma región que la app. Ponle una regla de ciclo de vida para borrar subidas incompletas.
3. **Amplify:** New app › GitHub › este repo. Detecta `amplify.yml` en la raíz (monorepo, `appRoot: web`). Usa Next.js 16.2 o superior.
4. **Variables** (Amplify › Hosting › Environment variables): las de `web/.env.example` más `S3_BUCKET`, `S3_REGION`, `AUTH_URL=https://tu-dominio`, `AUTH_TRUST_HOST=true` y `APP_URL=https://tu-dominio`. **No definas `AUTH_FAKE`.** Si cambias una variable hay que volver a desplegar, porque `amplify.yml` las copia a `.env.production` durante el build.
5. **Permisos de S3:** en el Amplify nuevo, el rol de la app corre con una *session policy* que solo permite lo que dan las integraciones; una política agregada a mano en IAM **no alcanza** (`no session policy allows the s3:PutObject action`). Agrega el bucket en Amplify › **Integrations › Add › Amazon S3** y conéctalo al entorno `production`. La integración define `BUCKET_NAME` y `BUCKET_REGION` (la app los usa si no hay `S3_BUCKET`) y da los permisos. Luego, Redeploy.
6. **Dominio:** Amplify › Custom domains › agrega el dominio de Route 53. Crea el certificado y los registros solo.
7. **Cron:** EventBridge Scheduler › Create schedule › `rate(15 minutes)` › target *API destination* con método GET a `https://tu-dominio/api/cron/recordatorios` y el encabezado `Authorization: Bearer <CRON_SECRET>`. Esto reemplaza a `vercel.json`, que AWS ignora. Cada 15 minutos hace falta para el recordatorio de los planes agendados (2 horas antes) y para respetar la hora de la pregunta que elige cada persona.
8. **Google:** en Google Cloud agrega `https://tu-dominio/api/auth/callback/google` como URI de redirección.
9. **Costos:** crea una alerta en AWS Budgets (por ejemplo, 20 USD al mes).

Estado: desplegado en `https://www.love-uu.me` (también `https://love-uu.amplify.app`). Falta el bucket S3, el cron y probar login, fotos y avisos en producción (ver `PLAN.md`, sección 8).

**Problemas que ya pasaron:**
- *El build falla con "Falta DATABASE_URL" al generar páginas:* las pantallas con sesión deben ser dinámicas (`export const dynamic = "force-dynamic"` en los layouts de `(app)`, `(onboarding)` y `admin`). Ya está hecho.
- *`ERR_INVALID_URL` con la cadena de Neon:* el valor se pegó con comillas. En Amplify los valores van sin comillas.
- *`/api/auth/error?error=Configuration`:* falta una variable de Auth.js en el entorno correcto (`production`), o no se volvió a desplegar tras agregarla.
- *Google devuelve al dominio `amplify.app`:* `AUTH_URL` apunta al dominio viejo.
- *`[auth][error] InvalidCheck: pkceCodeVerifier value could not be parsed`:* el login empezó con un `AUTH_SECRET` y terminó con otro (se cambió y hubo un redeploy a mitad del login). Ya no se ve "Server error": `/api/entrar/error` limpia las cookies temporales y vuelve a `/registro` con "Inténtalo de nuevo". Para cambiar el secreto sin cortar sesiones, usa `AUTH_SECRET_1` (ver `web/.env.example`).
- *`/animo` o `/ajustes` dan error:* revisa `CYCLE_ENCRYPTION_KEY` (32 bytes en base64, de `openssl rand -base64 32`).

**Neon desde la CLI:** `neon init` y `neon deploy` escriben las cadenas en `web/.env.local`, que es la de desarrollo. Muévelas a `web/.env.neon` (ignorado por git) y migra con la cadena sin pooler: `DATABASE_URL="$DATABASE_URL_UNPOOLED" npm run db:migrate`.


### Registro sin bloqueo
- Tras aceptar las reglas, la persona elige la mascota y entra a la app aunque su pareja no se haya unido.
- Sin pareja funcionan Inicio, Yo, Ajustes, Tienda (solo ver) y Ciclo. Lo de a dos lleva a `/esperando?bloqueado=1`, que muestra la invitación y un aviso.
- Guardas en `web/src/lib/session.ts`: `requireReady` (espacio activo), `requireSpace` (activo o esperando) y `requireWaiting` (pantalla de invitación).
### PWA y avisos
- La app se instala desde el navegador (Ajustes › Instalar la app). En iPhone hay que instalarla antes de poder activar los avisos.
- Claves para los avisos: `npx web-push generate-vapid-keys` y pegar las dos en `NEXT_PUBLIC_VAPID_PUBLIC_KEY` y `VAPID_PRIVATE_KEY`.
- El recordatorio de la pregunta usa `GET /api/cron/recordatorios` con `Authorization: Bearer $CRON_SECRET`. Vercel lo envía solo si defines `CRON_SECRET`.
- Si la página se recarga sola sin parar en desarrollo, detén el servidor, mueve la carpeta `web/.next` y vuelve a arrancar.

### Fotos
- Se guardan en un Blob store **privado** de Vercel (crea uno en Storage › Blob y conéctalo al proyecto). En local van a `web/.data/uploads`.
- La revisión automática necesita `OPENAI_API_KEY`. Sin ella las fotos se aceptan sin revisar.
- Cada pareja tiene 100 MB gratis. Con el plan Hobby de Blob (1 GB en total) alcanza para unas 10 parejas.

### Pagos con Yape
- Pon tu QR en `web/public/yape-qr.png` y define `YAPE_NUMBER`, `YAPE_HOLDER` y `ADMIN_EMAILS` (tu correo de Google).
- Los pagos nuevos aparecen en `/admin/pagos`. Aprueba solo si ves el mismo número de operación y monto en tu app de Yape.
- `/admin/pagos/export` descarga todos los pagos en Excel (CSV).
- En desarrollo con el login de prueba, entra con el nombre `Admin` y usa `ADMIN_EMAILS=admin@fake.local`.
- `/admin/usuarios` permite **desactivar** una cuenta (no puede entrar, no se borra nada y se deshace con «Reactivar»; su pareja y su espacio quedan igual) y lista las cuentas (busca por nombre o correo) y permite borrarlas escribiendo `BORRAR`. Usa la misma lógica que "Borrar mi cuenta": borra lo personal, cierra el espacio, conserva los pagos, y la persona puede volver a registrarse.
- `/admin/pedidos` cuenta cuántas personas pidieron «Avísame cuando salga» para cada función y, cuando sale, les manda el aviso con «Avisar que salió».
- `/admin/comentarios` muestra lo que la gente escribe en «Ayúdanos a mejorar» (al final de Yo), con «sin leer» y «todos».
- Seguridad del panel: cada página y cada acción de `/admin` comprueba en el servidor que tu correo de Google (verificado) esté en `ADMIN_EMAILS`. Para cualquier otra persona `/admin` responde 404, como si no existiera. Activa la verificación en dos pasos en tu cuenta de Google: quien entre a ella entra al panel.

### Cierre del espacio y Modo yo
- Cerrar el espacio deja los recuerdos en una cápsula 30 días y pasa a los dos a Modo yo. Si los dos proponen volver, se reabre todo; si no, al día 30 se archiva 2 años y luego se borra.
- El archivo y el borrado ocurren en el cron diario (`/api/cron/recordatorios`), y también al abrir la app con el plazo vencido.
- El coach con IA usa una API compatible con OpenAI (`OPENAI_API_KEY`, opcional `COACH_MODEL` y `COACH_API_URL`) y solo funciona con Plus.
- **Antes de lanzar:** un psicólogo debe revisar los textos de `web/src/lib/modoyo.ts`, `web/src/lib/exercises.ts` y `web/src/lib/coach.ts` (incluida la lista de frases de riesgo).

### Privacidad y cuenta
- Ciclo menstrual opcional, con consentimiento; las fechas se cifran con `CYCLE_ENCRYPTION_KEY` (sin la clave, la función queda apagada).
- `/api/mis-datos` descarga tus datos en JSON. `/borrar-cuenta` anonimiza la cuenta y conserva los pagos.
- `/terminos` y `/privacidad` son borradores; los datos legales vienen de `LEGAL_*` en el entorno.
