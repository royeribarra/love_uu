import { BuzzListener } from "@/components/BuzzListener";
import { requireReady } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const state = await requireReady();
  return (
    <>
      {state.couple?.status === "active" && (
        <BuzzListener partner={state.partner?.name.split(" ")[0] ?? "Tu pareja"} />
      )}
      {children}
    </>
  );
}
