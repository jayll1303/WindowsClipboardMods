"""Contact sheet: python scripts/sheet.py out.jpg cols cellwidth file…"""
import sys
from PIL import Image, ImageDraw
from pathlib import Path
out, cols, w, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
ims = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in ims]
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
hs = [max(i.height for i in r) + 18 for r in rows]
s = Image.new('RGB', (cols * (w + 6), sum(hs)), '#c02020'); d = ImageDraw.Draw(s); y = n = 0
for r, h in zip(rows, hs):
    for c, i in enumerate(r):
        d.text((c * (w + 6) + 3, y + 3), Path(files[n]).stem, fill='white'); s.paste(i, (c * (w + 6), y + 18)); n += 1
    y += h
s.save(out, quality=88)
