import { BuzzListener } from "@/components/BuzzListener";
import { PwaRegister } from "@/components/PwaRegister";
import { requireReady } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const state = await requireReady();
  return (
    <>
      <PwaRegister />
      {state.couple?.status === "active" && (
        <BuzzListener partner={state.partner?.name.split(" ")[0] ?? "Tu pareja"} />
      )}
      {children}
    </>
  );
}
