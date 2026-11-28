import { BuzzListener } from "@/components/BuzzListener";
import { PwaRegister } from "@/components/PwaRegister";
import { requireAccount } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const state = await requireAccount();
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
