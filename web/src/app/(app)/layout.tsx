import { BuzzListener } from "@/components/BuzzListener";
import { PwaRegister } from "@/components/PwaRegister";
import { SessionWatch } from "@/components/SessionWatch";
import { requireAccount } from "@/lib/session";

/** Todo lo de la app depende de la sesión y de la base: nunca se genera al compilar. */
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const state = await requireAccount();
  return (
    <>
      <PwaRegister />
      <SessionWatch />
      {state.couple?.status === "active" && (
        <BuzzListener partner={state.partner?.name.split(" ")[0] ?? "Tu pareja"} />
      )}
      {children}
    </>
  );
}
