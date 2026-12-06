"""Convierte los PNG de Canva en lo que usa la app.

Uso, desde la raíz del repositorio: python web/scripts/mascotas.py .
(lee los PNG de Mascotas/Perrito y Mascotas/Gatito; necesita Pillow)

Genera:
- web/public/mascotas/<perro|gato>/<pose>.webp: cada pose por separado (512 x 512, pies a la misma altura).
- web/public/mascota-perro.webp y mascota-gato.webp (+ copia en la raíz): la hoja de 3 x 2 poses que usan
  las demás pantallas, con las mismas 6 posiciones de siempre.
"""
import pathlib, sys
from PIL import Image

REPO = pathlib.Path(sys.argv[1])
SRC = REPO / "Mascotas"
POSES = {  # archivo de Canva -> nombre en la app
    "Pose contento.png": "contento",
    "Pose sorprendido.png": "sorprendido",
    "Pose Orgulloso.png": "orgulloso",
    "Pose divertido.png": "divertido",
    "Pose Juguetona.png": "jugando",
    "Pose pensativo.png": "pensativo",
    "Pose barriga llena.png": "llenito",
    "Pose bañándose, con espuma.png": "banandose",
    "Pose con hambre.png": "con-hambre",
    "Pose Comiendo.png": "comiendo",
    "Pose quiero bañarme.png": "quiero-banarme",
    "Pose tengo sueño.png": "tengo-sueno",
    "Pose durmiendo.png": "durmiendo",
}
SHEET = ["contento", "sorprendido", "orgulloso", "divertido", "jugando", "pensativo"]  # p1..p6

def fit(img, w, h, pad_side, pad_bottom, pad_top):
    """Recorta lo transparente y centra la pose con los pies sobre la misma línea."""
    img = img.convert("RGBA")
    img = img.crop(img.getchannel("A").getbbox())
    maxw, maxh = w - 2 * pad_side, h - pad_top - pad_bottom
    s = min(maxw / img.width, maxh / img.height)
    img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(img, ((w - img.width) // 2, h - pad_bottom - img.height), img)
    return out

for folder, species in (("Perrito", "perro"), ("Gatito", "gato")):
    files = {p.name: p for p in (SRC / folder).iterdir()}
    dest = REPO / "web/public/mascotas" / species
    dest.mkdir(parents=True, exist_ok=True)
    poses = {}
    for src_name, slug in POSES.items():
        match = next((p for n, p in files.items() if n.lower() == src_name.lower()), None)
        assert match, f"falta {folder}/{src_name}"
        img = Image.open(match)
        poses[slug] = img
        fit(img, 512, 512, 16, 16, 16).save(dest / f"{slug}.webp", "WEBP", quality=88, method=6)
    # Hoja 3 x 2 con celdas de 600 x 504 (la misma proporción que la hoja anterior).
    cw, ch = 600, 504
    sheet = Image.new("RGBA", (cw * 3, ch * 2), (0, 0, 0, 0))
    for i, slug in enumerate(SHEET):
        cell = fit(poses[slug], cw, ch, 24, 18, 18)
        sheet.paste(cell, ((i % 3) * cw, (i // 3) * ch), cell)
    for target in (REPO / f"web/public/mascota-{species}.webp", REPO / f"mascota-{species}.webp"):
        sheet.save(target, "WEBP", quality=88, method=6)
    print("ok", species, len(poses), "poses")
