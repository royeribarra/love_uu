import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { dayMonthEs, todayLima } from "@/lib/dates";
import { getMemory } from "@/lib/memories";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import DeleteMemoryButton from "./DeleteMemoryButton";

export const metadata: Metadata = { title: "Recuerdo · Love uu" };

export default async function Page({ params }: PageProps<"/recuerdos/[id]">) {
  const { id } = await params;
  const state = await requireReady();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const memory = await getMemory(await getDb(), state.couple!.id, id);
  if (!memory || memory.kind !== "photo") notFound();
  const mine = memory.authorId === state.user.id;

  return (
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
        gap: "14px",
      }}
    >
      <Link
        href="/recuerdos"
        style={{
          alignSelf: "flex-start",
          minHeight: "44px",
          display: "flex",
          alignItems: "center",
          fontWeight: 800,
          textDecoration: "none",
        }}
      >
        ‹ Recuerdos
      </Link>
      <div>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "28px",
            lineHeight: 1.1,
          }}
        >
          {memory.title}
        </h1>
        <div style={{ fontSize: "13px", color: "#7A5A55", marginTop: "4px" }}>
          {dateEs(memory.occurredOn)} ·{" "}
          {mine ? "lo subiste tú" : `lo subió ${firstName(memory.authorName)}`}
        </div>
      </div>
      {memory.note && <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.5 }}>{memory.note}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {memory.photoIds.map((pid, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={pid}
            src={`/api/fotos/${pid}`}
            alt={`${memory.title}, foto ${i + 1}`}
            style={{
              width: "100%",
              borderRadius: "18px",
              background: "#E6DAD3",
              display: "block",
            }}
          />
        ))}
      </div>
      {mine && <DeleteMemoryButton id={memory.id} />}
    </div>
  );
}

/** "27 nov" este año; "27 nov 2025" si es de otro año. */
function dateEs(date: string): string {
  const d = dayMonthEs(date);
  return date.slice(0, 4) === todayLima().slice(0, 4) ? d : `${d} ${date.slice(0, 4)}`;
}
