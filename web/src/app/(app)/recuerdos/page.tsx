import type { Metadata } from "next";
import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import { getDb } from "@/db";
import { shortDateEs, todayLima } from "@/lib/dates";
import { listTimeline } from "@/lib/memories";
import { storageUsage } from "@/lib/photos";
import { requireReady } from "@/lib/session";
import { plural } from "@/lib/ui";

export const metadata: Metadata = { title: "Recuerdos · Love uu" };

const styles = `
.tiny{font-size:12px;color:#7A5A55}
.item{position:relative;background:#FFFFFF;border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;text-decoration:none;color:#3B2220}
.item::before{content:"";position:absolute;left:-21px;top:16px;width:10px;height:10px;border-radius:50%;background:#A03A69}
.ph{border-radius:12px;background:#E6DAD3;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
`;

const mb = (bytes: number) =>
  bytes >= 1024 ** 3
    ? `${(bytes / 1024 ** 3).toFixed(1)} GB`
    : `${Math.max(1, Math.round(bytes / 1024 ** 2))} MB`;

export default async function Page() {
  const state = await requireReady();
  const db = await getDb();
  const today = todayLima();
  const [items, usage] = await Promise.all([
    listTimeline(db, {
      coupleId: state.couple!.id,
      userId: state.user.id,
      startedOn: state.couple!.startedOn,
      today,
    }),
    storageUsage(db, state.couple!.id),
  ]);
  const almostFull = usage.percent >= 80;

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 12px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "30px",
              lineHeight: 1.05,
            }}
          >
            Recuerdos
          </h1>
          <div className="tiny" style={{ fontWeight: 800 }}>
            Espacio {usage.percent} % usado
          </div>
        </div>
        <div
          role="progressbar"
          aria-label="Espacio usado"
          aria-valuenow={usage.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ height: "8px", borderRadius: "4px", background: "#E3D3CC", overflow: "hidden" }}
        >
          <div
            style={{
              width: `${usage.percent}%`,
              height: "100%",
              background: almostFull ? "#A33A2E" : "#A03A69",
            }}
          />
        </div>
        <div className="tiny" style={{ marginTop: "-6px" }}>
          {mb(usage.used)} de {mb(usage.quota)}
        </div>

        {items.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "20px",
              padding: "28px 20px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                fontSize: "20px",
              }}
            >
              Aún no hay recuerdos
            </div>
            <div className="tiny">Toca el + para guardar su primera foto juntos.</div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              borderLeft: "2px solid #E3D3CC",
              marginLeft: "6px",
              paddingLeft: "16px",
            }}
          >
            {items.map((it) =>
              it.type === "milestone" ? (
                <div key={it.id} className="item" style={{ background: "#F7D5DC" }}>
                  <div className="tiny" style={{ color: "#3B2220" }}>
                    {it.day === today ? "Hoy" : shortDateEs(it.day)} · hito automático
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-fredoka), sans-serif",
                      fontWeight: 600,
                      fontSize: "18px",
                    }}
                  >
                    {it.title}
                  </div>
                </div>
              ) : (
                <Link key={it.id} href={`/recuerdos/${it.id}`} className="item">
                  <div className="tiny">{it.day === today ? "Hoy" : shortDateEs(it.day)}</div>
                  <div style={{ fontWeight: 800 }}>{it.title}</div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        it.photoIds.length === 1 ? "1fr" : "repeat(2, minmax(0, 1fr))",
                      gap: "6px",
                    }}
                  >
                    {it.photoIds.slice(0, 4).map((pid) => (
                      <div
                        key={pid}
                        className="ph"
                        style={{ height: it.photoIds.length === 1 ? "180px" : "96px" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/api/fotos/${pid}`} alt="" loading="lazy" />
                      </div>
                    ))}
                  </div>
                  {it.photoIds.length > 4 && (
                    <div className="tiny">
                      +{plural(it.photoIds.length - 4, "foto más", "fotos más")}
                    </div>
                  )}
                </Link>
              ),
            )}
          </div>
        )}

        {almostFull && (
          <div
            style={{
              background: "#F7D5DC",
              borderRadius: "16px",
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: "14px" }}>
                {usage.percent >= 100 ? "Su espacio está lleno" : "Su espacio está casi lleno"}
              </div>
              <div className="tiny" style={{ color: "#3B2220" }}>
                Consigan más con la membresía de pareja.
              </div>
            </div>
            <Link
              href="/tienda"
              style={{
                minHeight: "44px",
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                borderRadius: "999px",
                background: "#3B2220",
                color: "#F5EEEA",
                fontWeight: 800,
                fontSize: "13px",
                textDecoration: "none",
                flexShrink: 0,
              }}
            >
              Ver planes
            </Link>
          </div>
        )}

        <Link
          href="/nuevo-recuerdo"
          aria-label="Agregar recuerdo"
          style={{
            position: "absolute",
            right: "20px",
            bottom: "100px",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "#A03A69",
            color: "#FFFFFF",
            fontSize: "30px",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            boxShadow: "0 8px 20px -8px #A03A69",
          }}
        >
          +
        </Link>
        <BottomNav active="/recuerdos" style={{ marginTop: "auto" }} />
      </div>
    </>
  );
}
