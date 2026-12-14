/**
 * Datos del test del lenguaje del amor: los 5 lenguajes, los 10 pares y el cálculo del resultado.
 * Sin base de datos, para que también los use el navegador (las funciones con la base están en
 * lib/lenguaje.ts).
 */
export type Lang = "palabras" | "tiempo" | "detalles" | "ayuda" | "contacto";

export const LANGS: Record<Lang, { name: string; emoji: string; text: string }> = {
  palabras: {
    name: "Palabras de cariño",
    emoji: "💬",
    text: "Un «te quiero», un mensaje lindo o que reconozcan tus logros te llena el corazón.",
  },
  tiempo: {
    name: "Tiempo juntos",
    emoji: "⏳",
    text: "Lo que más te llega es la atención completa: conversar sin celular y planes solo para los dos.",
  },
  detalles: {
    name: "Detalles",
    emoji: "🎁",
    text: "No importa el precio: que se acuerden de ti con un detalle te hace sentir especial.",
  },
  ayuda: {
    name: "Ayuda",
    emoji: "🤝",
    text: "Que te echen una mano cuando estás con mucho que hacer es tu forma favorita de sentir amor.",
  },
  contacto: {
    name: "Contacto físico",
    emoji: "🫂",
    text: "Un abrazo, ir de la mano o un beso de buenos días te llegan más que mil palabras.",
  },
};

export const PAIRS: [Lang, string, Lang, string][] = [
  [
    "palabras",
    "Que me digan lo mucho que me quieren",
    "contacto",
    "Un abrazo largo sin decir nada",
  ],
  [
    "tiempo",
    "Una tarde entera solo para los dos",
    "detalles",
    "Un detalle que me recuerde a la otra persona",
  ],
  [
    "ayuda",
    "Que me ayuden cuando estoy con mucho que hacer",
    "palabras",
    "Un mensaje lindo en medio del día",
  ],
  ["contacto", "Ir de la mano por la calle", "tiempo", "Una conversación larga y sin celular"],
  ["detalles", "Una sorpresa pequeña sin motivo", "ayuda", "Que me preparen algo rico"],
  ["palabras", "Que me digan qué admiran de mí", "tiempo", "Que planifiquen una salida conmigo"],
  ["contacto", "Un masaje después de un día pesado", "detalles", "Una carta escrita a mano"],
  [
    "ayuda",
    "Que resuelvan algo que me preocupaba",
    "contacto",
    "Quedarnos abrazados viendo una peli",
  ],
  ["tiempo", "Que me escuchen con toda su atención", "palabras", "Que me feliciten por mis logros"],
  [
    "detalles",
    "Que se acuerden de algo que mencioné hace tiempo",
    "ayuda",
    "Que me acompañen a hacer un trámite",
  ],
];

export const LANG_IDS = Object.keys(LANGS) as Lang[];

/** Cuántas veces eligió cada lenguaje, de más a menos (empate: el orden de LANGS). */
export function rankLangs(picks: Lang[]): { l: Lang; n: number }[] {
  return LANG_IDS.map((l) => ({ l, n: picks.filter((p) => p === l).length })).sort(
    (a, b) => b.n - a.n,
  );
}

/** Las respuestas valen si hay una por par y cada una es una de las dos opciones de su par. */
export function validPicks(picks: unknown): picks is Lang[] {
  return (
    Array.isArray(picks) &&
    picks.length === PAIRS.length &&
    picks.every((p, i) => p === PAIRS[i][0] || p === PAIRS[i][2])
  );
}
