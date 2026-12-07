import type { Metadata } from "next";
import { renewInviteAction } from "@/app/actions";
import { AutoRefresh } from "@/components/AutoRefresh";
import Link from "next/link";
import { formatCode, nextPath } from "@/lib/couple";
import { hoursUntil } from "@/lib/dates";
import { requireWaiting } from "@/lib/session";
import { appUrl } from "@/lib/url";

export const metadata: Metadata = { title: "Esperando a tu pareja · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:50% 100%}
.step{display:flex;gap:12px;align-items:center;font-size:15px}
.dot{width:26px;height:26px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
`;

function Step({ n, done, children }: { n: number; done: boolean; children: React.ReactNode }) {
  return (
    <div className="step">
      <span
        className="dot"
        style={
          done
            ? { background: "#A03A69", color: "#FFFFFF" }
            : { background: "#F7D5DC", color: "#3B2220" }
        }
        aria-hidden="true"
      >
        {done ? "✓" : n}
      </span>
      {done ? children : <b>{children}</b>}
    </div>
  );
}

export default async function Page({ searchParams }: PageProps<"/esperando">) {
  const state = await requireWaiting();
  const { bloqueado } = await searchParams;
  const couple = state.couple!;
  const partner = state.partner;
  const partnerName = partner ? partner.name.split(" ")[0] : "tu pareja";
  const isCreator = couple.createdBy === state.user.id;
  const hoursLeft = hoursUntil(couple.inviteExpiresAt);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `Te invito a nuestro espacio en Love uu 💞 Entra aquí: ${await appUrl()}/unirse/${couple.inviteCode}`,
  )}`;

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 24px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <AutoRefresh />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            textAlign: "center",
          }}
        >
          <div
            className="pet"
            role="img"
            aria-label="Perrito jugando mientras espera"
            style={{ width: "160px", height: "134px", borderRadius: "22px" }}
          ></div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "28px",
              lineHeight: "1.1",
            }}
          >
            Esperando a {partnerName}
          </h1>
          <p
            style={{
              margin: "0",
              fontSize: "14px",
              lineHeight: "1.45",
              color: "#7A5A55",
            }}
          >
            Esta pantalla se actualiza sola cuando acepte.
          </p>
        </div>
        {bloqueado && (
          <div
            role="status"
            style={{
              background: "#F7D5DC",
              borderRadius: "18px",
              padding: "12px 14px",
              fontSize: "14px",
              lineHeight: "1.45",
            }}
          >
            Esa parte es de a dos: se abre cuando {partnerName} se una. Mientras tanto puedes
            explorar el inicio, tu ánimo, la tienda y los ajustes.
          </div>
        )}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <Step n={1} done>
            Aceptaste las reglas
          </Step>
          <Step n={2} done={!!partner}>
            {partnerName === "tu pareja" ? "Tu pareja abre el enlace" : `${partnerName} se unió`}
          </Step>
          <Step n={3} done={!!partner?.rulesAcceptedAt}>
            {partnerName === "tu pareja"
              ? "Tu pareja acepta las reglas"
              : `${partnerName} acepta las reglas`}
          </Step>
        </div>
        {!partner && (
          <div
            style={{
              background: "#E6DAD3",
              borderRadius: "18px",
              padding: "12px 14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: "12px", color: "#7A5A55" }}>Tu código</div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: "700",
                  fontSize: "22px",
                  letterSpacing: "0.1em",
                  color: "#A03A69",
                }}
              >
                {formatCode(couple.inviteCode)}
              </div>
            </div>
            <div style={{ fontSize: "12px", color: "#3B2220", textAlign: "right" }}>
              Vence en
              <br />
              <b>{hoursLeft > 0 ? `${hoursLeft} h` : "Venció"}</b>
            </div>
          </div>
        )}
        <div
          style={{
            marginTop: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          {isCreator && !partner && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {hoursLeft > 0 && (
                <a
                  className="btn"
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: "#A03A69", color: "#FFFFFF" }}
                >
                  Enviar de nuevo por WhatsApp
                </a>
              )}
              <form action={renewInviteAction} style={{ display: "flex" }}>
                <button
                  type="submit"
                  className="btn"
                  style={{
                    flex: 1,
                    background: "#FFFFFF",
                    color: "#3B2220",
                    border: "1px solid #E3D3CC",
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                >
                  Renovar invitación por 24 horas
                </button>
              </form>
            </div>
          )}
          <Link
            className="btn"
            href={nextPath(state)}
            style={{ background: "transparent", color: "#A03A69", textDecoration: "underline" }}
          >
            {state.pet ? "Seguir explorando Love uu" : "Explorar Love uu mientras tanto"}
          </Link>
        </div>
      </div>
    </>
  );
}
