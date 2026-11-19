"""Gives the digits 0-9 of a TrueType font one width: the widest digit's, each glyph centred in it.

Zen Maru Gothic has proportional digits and no `tnum` feature, and a canvas
cannot turn features on anyway (ADR 0009): the subset carries fixed digits itself.

Usage: python3 scripts/font-tabular-digits.py <font file>  (rewritten in place)
"""

import sys

from fontTools.ttLib import TTFont

path = sys.argv[1]
font = TTFont(path)
cmap = font.getBestCmap()
glyf = font["glyf"]
hmtx = font["hmtx"]
digits = [cmap[code] for code in range(0x30, 0x3A)]
width = max(hmtx[name][0] for name in digits)
for name in digits:
    advance, lsb = hmtx[name]
    shift = round((width - advance) / 2)
    glyph = glyf[name]
    if glyph.isComposite():
        for component in glyph.components:
            component.x += shift
    elif glyph.numberOfContours > 0:
        glyph.coordinates.translate((shift, 0))
    glyph.recalcBounds(glyf)
    hmtx[name] = (width, lsb + shift)
font.save(path)
