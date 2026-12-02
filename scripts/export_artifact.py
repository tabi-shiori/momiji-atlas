#!/usr/bin/env python3
"""
MOMIJI ATLAS — Self-Contained Single-File HTML Artifact Compiler
Bundles index.html + styles.css + app.js + data/*.json + base64 JPEG plates
into a zero-dependency standalone HTML file for offline/artifact preview.
"""

from __future__ import annotations

import base64
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def build_standalone(out_path: pathlib.Path) -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    js = (ROOT / "app.js").read_text(encoding="utf-8")

    spots = json.loads((ROOT / "data" / "spots.json").read_text(encoding="utf-8"))
    live = json.loads((ROOT / "data" / "live-status.json").read_text(encoding="utf-8"))
    guide = json.loads((ROOT / "data" / "guide-content.json").read_text(encoding="utf-8"))

    # Inline images as data URIs in HTML, JS, and spots JSON
    for img_path in sorted((ROOT / "assets").glob("*.jpg")):
        b64 = base64.b64encode(img_path.read_bytes()).decode("ascii")
        uri = f"data:image/jpeg;base64,{b64}"
        html = html.replace(f"./assets/{img_path.name}", uri)
        js = js.replace(f"./assets/{img_path.name}", uri)

    for s in spots.get("spots", []):
        sp_img = ROOT / "assets" / "spots" / f"{s['id']}.jpg"
        if sp_img.exists():
            s["image"] = "data:image/jpeg;base64," + base64.b64encode(sp_img.read_bytes()).decode("ascii")

    # Inline CSS
    html = html.replace('<link rel="stylesheet" href="./styles.css" />', f"<style>\n{css}\n</style>")

    # Replace fetch calls in app.js with embedded JSON payloads
    inline_boot = (
        "Promise.resolve([\n"
        f"    {json.dumps(spots, ensure_ascii=False)},\n"
        f"    {json.dumps(live, ensure_ascii=False)},\n"
        f"    {json.dumps(guide, ensure_ascii=False)}\n"
        "  ])"
    )
    target_fetch = (
        "Promise.all([\n"
        '    fetch("./data/spots.json").then(r => r.json()),\n'
        '    fetch("./data/live-status.json").then(r => r.json()).catch(() => null),\n'
        '    fetch("./data/guide-content.json").then(r => r.json()).catch(() => ({ chapters: [] }))\n'
        "  ])"
    )
    if target_fetch not in js:
        raise RuntimeError("Could not locate Promise.all fetch block in app.js")
    js_inlined = js.replace(target_fetch, inline_boot)

    html = html.replace('<script src="./app.js"></script>', f"<script>\n{js_inlined}\n</script>")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(html, encoding="utf-8")
    print(f"[artifact] Built standalone HTML ({out_path.stat().st_size / 1024 / 1024:.2f} MB) -> {out_path}")


if __name__ == "__main__":
    dest = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (ROOT / "dist" / "momiji_atlas_awwwards.html")
    build_standalone(dest)
