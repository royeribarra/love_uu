import { SessionWatch } from "@/components/SessionWatch";
/** Estas pantallas dependen de la sesión y de la base: nunca se generan al compilar. */
export const dynamic = "force-dynamic";
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SessionWatch />
      {children}
    </>
  );
}
