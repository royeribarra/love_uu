import type { Metadata } from "next";
import { Fill, H2, LegalPage, P, UL, legalInfo } from "@/components/Legal";

export const metadata: Metadata = { title: "Términos y condiciones · Love uu" };

export default function Page() {
  const L = legalInfo();
  return (
    <LegalPage title="Términos y condiciones">
      <P>
        Al crear tu cuenta y usar Love uu aceptas estos términos y la{" "}
        <a href="/privacidad" style={{ fontWeight: 800 }}>
          Política de privacidad
        </a>
        . Si no estás de acuerdo, por favor no uses la aplicación.
      </P>

      <H2>1. Qué es Love uu</H2>
      <P>
        Love uu es una aplicación para parejas: un espacio privado para dos con una pregunta al día,
        zumbidos, chat, recuerdos, una mascota y, si la relación termina, Modo yo. Lo ofrece{" "}
        <Fill value={L.name} label="nombre o razón social" />, RUC{" "}
        <Fill value={L.ruc} label="RUC" />.
      </P>

      <H2>2. Tu cuenta</H2>
      <UL>
        <li>Debes tener al menos 18 años.</li>
        <li>Entras con tu cuenta de Google. La cuenta es personal: no la compartas.</li>
        <li>Cada persona puede estar en un solo espacio de pareja a la vez.</li>
        <li>
          Eres responsable de lo que ocurra con tu cuenta; avísanos si crees que alguien entró sin
          permiso.
        </li>
      </UL>

      <H2>3. El espacio de pareja</H2>
      <P>
        El espacio es de las dos personas. Cualquiera puede cerrarlo cuando quiera, sin permiso de
        la otra. Al cerrarlo, los recuerdos quedan en una cápsula cerrada por 30 días; si las dos
        quieren volver, se reabre todo. Si no, se archivan por 2 años y luego se borran. Cualquiera
        puede borrar lo que subió.
      </P>

      <H2>4. Reglas de uso</H2>
      <P>Para cuidar a las dos personas no está permitido:</P>
      <UL>
        <li>Subir desnudez o contenido sexual, ni imágenes de menores de edad.</li>
        <li>
          Acosar, amenazar, controlar o vigilar a la otra persona. Los zumbidos son cariño, no
          control.
        </li>
        <li>Usar Love uu para algo ilegal o para hacerse pasar por otra persona.</li>
        <li>Intentar vulnerar la seguridad de la aplicación o usarla de forma automatizada.</li>
      </UL>
      <P>
        Podemos revisar automáticamente las fotos antes de guardarlas. Si incumples estas reglas
        podemos retirar contenido, limitar funciones o cerrar tu cuenta.
      </P>

      <H2>5. Tu contenido</H2>
      <P>
        Lo que subes y escribes sigue siendo tuyo. Nos autorizas solo a guardarlo, procesarlo y
        mostrarlo a la otra persona de tu espacio para que el servicio funcione, y a usar a nuestros
        proveedores para ello (ver la Política de privacidad).
      </P>

      <H2>6. Modo yo y el coach</H2>
      <P>
        Modo yo y el coach <b>no son terapia</b> ni consejo médico o psicológico, y no reemplazan a
        un profesional. El coach con IA puede equivocarse. Si sientes que no puedes con esto o estás
        en riesgo, busca ayuda ahora: Línea 113, opción 5 (MINSA), gratuita, o acude a una persona
        de confianza o a emergencias de tu zona.
      </P>

      <H2>7. Love uu Plus y créditos</H2>
      <UL>
        <li>Los precios están en soles (S/) y se muestran antes de pagar.</li>
        <li>
          El pago es con <b>Yape</b>. Tú avisas el número de operación y nosotros verificamos el
          pago a mano, normalmente el mismo día. Hasta que lo verifiquemos no se activa nada.
        </li>
        <li>
          <b>No hay cobros automáticos.</b> Plus dura un mes o un año según lo que pagues y puedes
          extenderlo cuando quieras. Lo compra una persona y lo disfrutan las dos.
        </li>
        <li>
          Los créditos no tienen valor en dinero ni se pueden cambiar o transferir. Son del espacio
          de pareja.
        </li>
        <li>
          Si hubo un error nuestro en un cobro, te lo corregimos o devolvemos. Escríbenos con tu
          número de operación. Esto no limita los derechos que te da la ley.
        </li>
        <li>Podemos cambiar los precios; lo que ya pagaste no cambia.</li>
      </UL>

      <H2>8. Disponibilidad</H2>
      <P>
        Hacemos lo posible por que Love uu funcione siempre, pero puede haber interrupciones o
        cambios. Algunas funciones pueden depender de tu dispositivo (por ejemplo, la vibración con
        patrón o los avisos pueden no funcionar igual en todos los celulares).
      </P>

      <H2>9. Responsabilidad</H2>
      <P>
        En lo que la ley permite, no respondemos por lo que haga o diga la otra persona de tu
        espacio, ni por daños indirectos. Nada de esto limita los derechos que tienes como
        consumidor según la ley peruana.
      </P>

      <H2>10. Terminar</H2>
      <P>
        Puedes dejar de usar Love uu y borrar tu cuenta cuando quieras desde Ajustes. Nosotros
        podemos suspender o cerrar una cuenta que incumpla estos términos.
      </P>

      <H2>11. Cambios</H2>
      <P>
        Podemos actualizar estos términos. Si el cambio es importante te avisaremos dentro de la
        aplicación; seguir usándola después significa que lo aceptas.
      </P>

      <H2>12. Ley aplicable y reclamos</H2>
      <P>
        Estos términos se rigen por las leyes del Perú. Para cualquier duda o reclamo escríbenos a{" "}
        <Fill value={L.email} label="correo de contacto" />. También puedes presentar un reclamo en
        nuestro Libro de Reclamaciones virtual:{" "}
        <Fill
          value={process.env.LIBRO_RECLAMACIONES_URL}
          label="enlace al Libro de Reclamaciones"
        />
        . Puedes acudir además a Indecopi.
      </P>
    </LegalPage>
  );
}
