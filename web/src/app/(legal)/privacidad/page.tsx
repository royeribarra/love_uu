import type { Metadata } from "next";
import { Fill, H2, LegalPage, P, UL, legalInfo } from "@/components/Legal";

export const metadata: Metadata = { title: "Política de privacidad · Love uu" };

export default function Page() {
  const L = legalInfo();
  return (
    <LegalPage title="Política de privacidad">
      <P>
        Love uu es un espacio privado para dos personas. Aquí te explicamos, en palabras simples,
        qué datos guardamos, para qué, con quién los compartimos y cómo puedes controlarlos.
      </P>

      <H2>1. Quién es responsable</H2>
      <P>
        El titular del banco de datos personales es{" "}
        <Fill value={L.name} label="nombre o razón social" />
        {", "}RUC <Fill value={L.ruc} label="RUC" />
        {", con domicilio en "}
        <Fill value={L.address} label="dirección" />. Puedes escribirnos a{" "}
        <Fill value={L.email} label="correo de contacto" />.
      </P>

      <H2>2. Qué datos guardamos</H2>
      <UL>
        <li>
          <b>Tu cuenta:</b> nombre y correo de tu cuenta de Google, tu fecha de nacimiento (solo
          para comprobar que eres mayor de 18 años) y la fecha en que empezaron como pareja.
        </li>
        <li>
          <b>Lo que haces en el espacio:</b> tus respuestas a la pregunta del día y a los planes, el
          chat, los zumbidos, tu ánimo del día y tu nota privada, las fotos y los recuerdos.
        </li>
        <li>
          <b>Modo yo:</b> tus check-ins, tu diario y tu conversación con el coach.
        </li>
        <li>
          <b>Registro de ciclo (opcional):</b> las fechas que tú registres. Es un dato de salud; lee
          la sección 8.
        </li>
        <li>
          <b>Pagos:</b> monto, producto, número de operación de Yape y, si lo escribes, el nombre
          con el que pagaste.
        </li>
        <li>
          <b>Técnicos:</b> una cookie de sesión para mantenerte dentro de tu cuenta y, si activas
          los avisos, los datos que el navegador nos da para enviártelos. No usamos publicidad ni
          analítica de seguimiento.
        </li>
      </UL>

      <H2>3. Para qué los usamos</H2>
      <UL>
        <li>Darte el servicio: mostrar tu espacio, enviar zumbidos, mensajes y avisos.</li>
        <li>
          Mantenerlo seguro: por ejemplo, revisar automáticamente que las fotos no tengan desnudez o
          contenido sexual.
        </li>
        <li>Verificar tus pagos con Yape y activar Plus o créditos.</li>
        <li>Cumplir obligaciones legales y atender tus solicitudes.</li>
      </UL>
      <P>No vendemos tus datos ni los usamos para publicidad.</P>

      <H2>4. En qué nos basamos</H2>
      <P>
        En tu consentimiento, que das al crear tu cuenta y aceptar estos documentos, de acuerdo con
        la Ley N.º 29733, Ley de Protección de Datos Personales, y su reglamento. Puedes retirarlo
        en cualquier momento borrando tu cuenta. Para los datos sensibles (como el registro de
        ciclo) pedimos un consentimiento aparte, expreso y opcional.
      </P>

      <H2>5. Quién ve qué</H2>
      <UL>
        <li>
          <b>La otra persona de tu espacio</b> ve lo que compartes con ella: chat, respuestas ya
          reveladas, recuerdos y fotos, y tu ánimo y «necesito cuidados» solo si tú lo permites en
          Ajustes. Nunca ve tu nota privada, tu diario, tu conversación con el coach ni tus fechas
          de ciclo.
        </li>
        <li>
          <b>Nadie más.</b> Las fotos no tienen enlace público: solo se muestran a las dos personas
          de un espacio activo.
        </li>
        <li>
          <b>Quien administra Love uu</b> puede ver los pagos que avisas (monto, operación y nombre
          en Yape) para verificarlos.
        </li>
      </UL>

      <H2>6. Con quién compartimos datos</H2>
      <P>Usamos proveedores que tratan datos por encargo nuestro:</P>
      <UL>
        <li>
          <b>Google:</b> para iniciar sesión.
        </li>
        <li>
          <b>Vercel:</b> alojamiento de la aplicación y almacenamiento privado de las fotos.
        </li>
        <li>
          <b>Neon:</b> base de datos.
        </li>
        <li>
          <b>OpenAI:</b> para revisar las fotos antes de guardarlas (se envía la imagen) y, solo si
          usas el coach con IA, el texto de esa conversación.
        </li>
        <li>
          <b>Servicios de avisos de tu navegador</b> (Google, Apple o Mozilla): reciben un aviso
          cifrado para entregártelo.
        </li>
      </UL>
      <P>
        Algunos de estos proveedores están en otros países, como Estados Unidos, por lo que tus
        datos pueden transferirse allí. Pueden entregar datos a una autoridad solo si la ley lo
        exige.
      </P>

      <H2>7. Cuánto tiempo los guardamos</H2>
      <UL>
        <li>Mientras tengas tu cuenta y tu espacio esté abierto.</li>
        <li>
          Si cierran el espacio: los recuerdos quedan en una cápsula cerrada por 30 días. Si los dos
          quieren volver, se reabre. Si no, se archivan por 2 años, sin que nadie pueda verlos, y
          luego se borran.
        </li>
        <li>
          Si borras tu cuenta: borramos al momento tu perfil, ánimo, diario, conversaciones, fotos,
          mensajes y fechas de ciclo.
        </li>
        <li>
          Los registros de pagos (monto, producto y número de operación, sin tu nombre) los
          conservamos el tiempo que exija la ley contable y tributaria.
        </li>
        <li>
          Las copias de seguridad de nuestros proveedores pueden conservar datos ya borrados por un
          tiempo limitado.
        </li>
      </UL>

      <H2 id="ciclo">8. Registro de ciclo</H2>
      <P>
        Es opcional y está apagado hasta que lo actives. Guardamos solo las fechas que escribes,
        <b> cifradas</b> (AES-256) en nuestros servidores y ligadas a tu cuenta. En la aplicación
        solo tú puedes verlas. Es un cifrado del lado del servidor, no de extremo a extremo: quien
        administre el servidor y tenga la clave podría técnicamente descifrarlas, por eso la clave
        se guarda aparte y su acceso es muy limitado.
      </P>
      <UL>
        <li>La otra persona nunca ve tus fechas; solo ve «necesito cuidados» si tú lo activas.</li>
        <li>Los avisos que te mandamos no dicen de qué se trata.</li>
        <li>Al desactivarlo se borran todas tus fechas y tu consentimiento.</li>
        <li>
          La estimación del próximo inicio es solo una ayuda para recordarte; no es un dato médico.
        </li>
      </UL>

      <H2>9. Tus derechos</H2>
      <P>
        Tienes derecho a acceder, rectificar, cancelar y oponerte al tratamiento de tus datos
        (derechos ARCO):
      </P>
      <UL>
        <li>
          <b>Acceder:</b> en Ajustes › «Descargar mis datos» obtienes todo lo que guardamos de ti.
        </li>
        <li>
          <b>Cancelar:</b> en Ajustes › «Borrar mi cuenta».
        </li>
        <li>
          <b>Rectificar u oponerte:</b> escríbenos a{" "}
          <Fill value={L.email} label="correo de contacto" /> y respondemos en los plazos que fija
          la ley.
        </li>
      </UL>
      <P>
        Si crees que no atendimos bien tu solicitud, puedes presentar un reclamo ante la Autoridad
        Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos.
      </P>

      <H2>10. Seguridad</H2>
      <P>
        Usamos conexión cifrada (HTTPS), fotos privadas sin enlaces públicos, cifrado para el
        registro de ciclo y acceso restringido a los datos. Ningún sistema es perfecto: si ocurriera
        un incidente que te afecte, te lo diremos.
      </P>

      <H2>11. Menores de edad</H2>
      <P>
        Love uu es solo para mayores de 18 años. Si descubrimos que una cuenta es de una persona
        menor, la cerramos y borramos sus datos.
      </P>

      <H2>12. Cambios</H2>
      <P>
        Si cambiamos esta política de forma importante, te avisaremos dentro de la aplicación y
        cambiará la fecha de la versión.
      </P>
    </LegalPage>
  );
}
