"""Rebuild the optional Latin web fonts. Run with fonttools[woff]==4.69.1.

The original OFL fonts remain the fallback for other scripts. These files
serve page text only. They never change standalone or embedded SVGs.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
fonts = root / "static/fonts/SourceSansPro"
ranges = "0000-00FF,2000-206F,20AC,2122,2190-2193,2212,FEFF,FFFD"
points = set(subset.parse_unicodes(ranges))

for face in ["Regular", "SemiBold", "Bold", "Italic", "SemiBoldItalic", "BoldItalic"]:
    font = TTFont(fonts / f"SourceSansPro-{face}.ttf", recalcTimestamp=False)
    options = subset.Options()
    options.name_IDs = ["*"]
    options.layout_features = ["*"]
    sub = subset.Subsetter(options)
    sub.populate(unicodes=points)
    sub.subset(font)

    # Give the modified families their own names. Keep Adobe's original
    # copyright, trademark and OFL notices, and the accompanying OFL.txt.
    names = font["name"]
    for record in names.names:
        if record.nameID in (1, 3, 4, 6, 16, 18, 21):
            label = record.toUnicode()
            record.string = label.replace("Source Sans Pro", "D2 Docs Sans").replace(
                "SourceSansPro", "D2DocsSans"
            ).encode(record.getEncoding())
    font.flavor = "woff2"
    font.save(fonts / f"D2DocsSans-{face}.woff2")
