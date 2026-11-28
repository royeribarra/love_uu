import type { Metadata } from "next";
import { requireStep } from "@/lib/session";
import PetPicker from "./PetPicker";

export const metadata: Metadata = { title: "Elige tu mascota · Love uu" };

export default async function Page({ searchParams }: PageProps<"/mascota">) {
  await requireStep("/mascota");
  const { error } = await searchParams;
  return <PetPicker error={!!error} />;
}
