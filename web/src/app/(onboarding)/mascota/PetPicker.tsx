"use client";

import { useState } from "react";
import { choosePet } from "@/app/actions";
import { css } from "@/lib/css";

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.dog{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:100% 0%}
.cat{background-image:url(/mascota-gato.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:100% 0%}
.opt{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border-radius:20px;background:#FFFFFF;cursor:pointer;font-family:var(--font-fredoka),sans-serif;font-weight:600;font-size:18px;color:#3B2220}
`;

type State = { pet?: "perro" | "gato"; name?: string };

function useVals() {
  const [state, setRaw] = useState<State>({});
  const self = {
    state,
    setState: (s: State) => setRaw((p) => ({ ...p, ...s })),
  };

  const pet = (self.state && self.state.pet) || "perro";
  const isDog = pet === "perro";
  const on = "border: 3px solid #A03A69";
  const off = "border: 3px solid #E3D3CC";
  return {
    isDog: isDog,
    isCat: !isDog,
    dogStyle: isDog ? on : off,
    catStyle: isDog ? off : on,
    species: isDog ? "dog" : "cat",
    name: self.state.name ?? (isDog ? "Pancho" : "Michi"),
    setName: (name: string) => self.setState({ name }),
    choice: isDog ? "un perrito" : "una gatita",
    pickDog: () => self.setState({ pet: "perro" }),
    pickCat: () => self.setState({ pet: "gato" }),
  };
}

export default function PetPicker({
  error,
  partner,
}: {
  error?: boolean;
  /** null: aún no se une, la elige quien creó el espacio. */
  partner: string | null;
}) {
  const v = useVals();
  return (
    <>
      <style>{styles}</style>
      <form
        action={choosePet}
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 24px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div
          style={{
            fontSize: "12px",
            fontWeight: "800",
            color: "#7A5A55",
            textAlign: "right",
          }}
        >
          Paso 7 de 7
        </div>
        <div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "30px",
              lineHeight: "1.05",
            }}
          >
            Adopten a su mascota
          </h1>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: "14px",
              lineHeight: "1.45",
              color: "#7A5A55",
            }}
          >
            Crece con su racha y su pose les cuenta cómo va el día.{" "}
            {partner
              ? `${partner} y tú eligen juntos.`
              : "La eliges tú; tu pareja la verá cuando se una."}
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }} role="group" aria-label="Elige perro o gato">
          <button
            type="button"
            className="opt"
            onClick={v.pickDog}
            style={css(v.dogStyle)}
            aria-pressed={v.isDog}
          >
            <span
              className="dog"
              role="img"
              aria-label="Perrito feliz"
              style={{
                display: "block",
                width: "130px",
                height: "109px",
                borderRadius: "14px",
              }}
            ></span>
            Perro
          </button>
          <button
            type="button"
            className="opt"
            onClick={v.pickCat}
            style={css(v.catStyle)}
            aria-pressed={v.isCat}
          >
            <span
              className="cat"
              role="img"
              aria-label="Gatito feliz"
              style={{
                display: "block",
                width: "130px",
                height: "109px",
                borderRadius: "14px",
              }}
            ></span>
            Gato
          </button>
        </div>
        <input type="hidden" name="species" value={v.species} />
        {error && (
          <div role="alert" style={{ fontWeight: 700, color: "#A03A69" }}>
            Ponle un nombre de hasta 20 letras.
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="nombre-mascota" style={{ fontSize: "13px", fontWeight: "700" }}>
            ¿Cómo se va a llamar?
          </label>
          <input
            id="nombre-mascota"
            name="name"
            type="text"
            required
            maxLength={20}
            value={v.name}
            onChange={(e) => v.setName(e.target.value)}
            style={{
              height: "52px",
              borderRadius: "14px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 14px",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "18px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "20px",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ fontWeight: "800" }}>
            {"Vas a adoptar "}
            {v.choice}
          </div>
          <div style={{ fontSize: "13px", lineHeight: "1.45" }}>
            Tu pareja la verá al entrar. Las razas y los accesorios se desbloquean después.
          </div>
        </div>
        <button
          type="submit"
          style={{
            border: "none",
            fontFamily: "inherit",
            cursor: "pointer",
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "52px",
            borderRadius: "999px",
            background: "#A03A69",
            color: "#FFFFFF",
            fontWeight: "800",
            fontSize: "16px",
            textDecoration: "none",
          }}
        >
          Adoptar y empezar
        </button>
      </form>
    </>
  );
}
