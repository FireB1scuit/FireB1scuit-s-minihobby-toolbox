"""Cuts the outlines of the big letters on the bench from the display font.

pip install fonttools brotli
python scripts/make-letters.py
"""
import json
from pathlib import Path
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
font = TTFont(root / "node_modules/@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2")
glyphs, cmap, k = font.getGlyphSet(), font.getBestCmap(), 100 / font["head"].unitsPerEm


def word(text):
    out, x = [], 0
    for ch in text:
        g = glyphs[cmap[ord(ch)]]
        svg, box = SVGPathPen(glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip(".")), BoundsPen(glyphs)
        g.draw(TransformPen(svg, (k, 0, 0, k, x, 0)))
        g.draw(TransformPen(box, (k, 0, 0, k, x, 0)))
        out.append({"d": svg.getCommands(), "x0": box.bounds[0], "x1": box.bounds[2]})
        x += g.width * k
    return out


(root / "src/letters.json").write_text(json.dumps({"fires": word("Fire’s"), "toolbox": word("Toolbox")}, separators=(",", ":")))
