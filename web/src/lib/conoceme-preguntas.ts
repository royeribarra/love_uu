/** Preguntas de «Conóceme». Sin base de datos, para que también las use el navegador. */
export const PREGUNTAS = [
  { id: "comida", q: "¿Qué te gusta comer?", ph: "Tu comida favorita" },
  { id: "lugar", q: "¿Cuál es tu lugar favorito?", ph: "Un lugar que te haga feliz" },
  { id: "sueno", q: "¿Cuál es tu sueño?", ph: "Algo que quieras lograr" },
  { id: "cancion", q: "¿Qué canción te representa?", ph: "Una canción" },
  { id: "risa", q: "¿Qué te hace reír siempre?", ph: "Algo que nunca falla" },
  { id: "domingo", q: "¿Cómo te gusta pasar un domingo?", ph: "Tu plan ideal" },
] as const;
export type PreguntaId = (typeof PREGUNTAS)[number]["id"];
export const PREGUNTA_IDS = PREGUNTAS.map((p) => p.id) as [PreguntaId, ...PreguntaId[]];
export const MAX_ANSWER_ABOUT = 120;
