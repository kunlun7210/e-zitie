"""Build the first lesson with the same outlines as the full Kai font (fonttools 4.69.1)."""
import json
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
root = Path(__file__).resolve().parents[1]
font = TTFont(root / "font/文鼎ＰＬ简中楷.woff", recalcTimestamp=False)
chars = "".join(json.loads((root / "data/lesson-strokes.json").read_text())) + "0123456789画"
options = subset.Options()
options.name_IDs = ["*"]
cut = subset.Subsetter(options=options)
cut.populate(text=chars)
cut.subset(font)
font.save(root / "font/lesson-kai.woff")
print(chars)
