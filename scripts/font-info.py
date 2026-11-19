"""Reads what fonts:subset needs from a font file, with fontTools, and prints it as JSON.

Usage: python3 scripts/font-info.py <font file> <characters>
Output: {"unitsPerEm", "advances": {char: units}, "missing": [char], "license", "familyName"}
"""

import json
import sys

from fontTools.ttLib import TTFont

path, chars = sys.argv[1], sys.argv[2]
font = TTFont(path)
cmap = font.getBestCmap()
hmtx = font["hmtx"]
advances = {}
missing = []
for char in dict.fromkeys(chars):
    glyph = cmap.get(ord(char))
    if glyph is None:
        missing.append(char)
    else:
        advances[char] = hmtx[glyph][0]

name = font["name"]
print(
    json.dumps(
        {
            "unitsPerEm": font["head"].unitsPerEm,
            "advances": advances,
            "missing": missing,
            "license": name.getDebugName(13) or "",
            "familyName": name.getDebugName(1) or "",
        },
        ensure_ascii=False,
    )
)
