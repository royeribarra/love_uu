/** Ejercicios guiados gratis. Los textos deben revisarlos un psicólogo antes del lanzamiento. */
export const EXERCISES = [
  {
    slug: "respira",
    title: "Respira 4 · 7 · 8",
    minutes: 3,
    for: "para la ansiedad de la noche",
    intro:
      "Inhala 4 segundos, sostén 7 y exhala 8. Repetimos 4 veces. Si te mareas, respira normal.",
  },
  {
    slug: "carta",
    title: "Una carta que no vas a enviar",
    minutes: 10,
    for: "para soltar lo que no dijiste",
    intro:
      "Escríbele a tu ex todo lo que no le dijiste. No se la vas a enviar. Al final eliges si la guardas en tu diario o la sueltas.",
  },
  {
    slug: "planes",
    title: "Tres planes solo para ti",
    minutes: 5,
    for: "para la fase 3",
    intro: "Piensa en tres cosas pequeñas que quieres hacer esta semana, solo por ti.",
  },
] as const;

export type ExerciseSlug = (typeof EXERCISES)[number]["slug"];
export const exerciseBySlug = (slug: string) => EXERCISES.find((e) => e.slug === slug);
