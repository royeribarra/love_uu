"""Genera loveuu-mvp.html: el prototipo completo en un solo archivo.

Uso, desde la carpeta app-parejas:
    python app/build.py
"""
import base64
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / "app"
WIRE = ROOT / "wireframes"
OUT = ROOT / "loveuu-mvp.html"

BLOBS = {
    "4f9e07f5d38ee51c7e96eb0a36ef6caa": ROOT / "mascota-perro.webp",
    "00d14f0761ab35ab9c1c8f8526e8cd32": ROOT / "mascota-gato.webp",
}
data_uris = {
    blob_id: "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
    for blob_id, path in BLOBS.items()
}

screens = {}
for f in sorted(WIRE.glob("*.dc.html")):
    screens[f.name] = f.read_text(encoding="utf-8")

canvas = json.loads((WIRE / "canvas.json").read_text(encoding="utf-8"))
payload = json.dumps({"screens": screens, "canvas": canvas, "blobs": data_uris}, ensure_ascii=False).replace("</", "<\\/")

index = (APP / "index.html").read_text(encoding="utf-8")
runtime = (APP / "runtime.js").read_text(encoding="utf-8").replace("</", "<\\/")
start = index.index('<script src="runtime.js')
end = index.index("</script>", start) + len("</script>")
inline = "<script>window.LOVEUU = " + payload + ";</script>\n<script>\n" + runtime + "\n</script>"
html = index[:start] + inline + index[end:]
OUT.write_text(html, encoding="utf-8")
print(f"{OUT.name}: {len(screens)} pantallas, {OUT.stat().st_size // 1024} KB")
