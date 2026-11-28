import { DELETED_NAME } from "@/lib/constants";

/** Primer nombre para mostrar. Una cuenta borrada se muestra con el texto de reemplazo. */
export const firstName = (name: string | null | undefined, fallback = "tu pareja") =>
  !name || name === DELETED_NAME ? fallback : name.trim().split(/\s+/)[0] || fallback;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Estilos de la mascota (spritesheet de 3×2 poses). */
export const PET_CSS = `
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.pet.cat{background-image:url(/mascota-gato.webp)}
.p1{background-position:0% 0%}.p2{background-position:50% 0%}.p3{background-position:100% 0%}
.p4{background-position:0% 100%}.p5{background-position:50% 100%}.p6{background-position:100% 100%}
`;

export const petClass = (species: "dog" | "cat", pose: 1 | 2 | 3 | 4 | 5 | 6) =>
  `pet p${pose}${species === "cat" ? " cat" : ""}`;
