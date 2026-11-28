import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Back, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { exerciseBySlug } from "@/lib/exercises";
import { requireModoYo } from "@/lib/session";
import Exercise from "./Exercise";

export const metadata: Metadata = { title: "Ejercicio · Love uu" };

export default async function Page({ params }: PageProps<"/coach/[ejercicio]">) {
  const { ejercicio } = await params;
  await requireModoYo();
  const ex = exerciseBySlug(ejercicio);
  if (!ex) notFound();
  return (
    <>
      <style>{MODO_YO_CSS}</style>
      <ModoYoShell gap={14} pad="28px 20px 24px">
        <Back href="/coach">Coach</Back>
        <div>
          <h1 className="h1">{ex.title}</h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: 1.5, color: "#5F6A6D" }}>
            {ex.intro}
          </p>
        </div>
        <Exercise slug={ex.slug} />
      </ModoYoShell>
    </>
  );
}
