"""Lights the glass of the painted radar, so its rings read behind the words.

python3 scripts/instruments/radar.py
assets/minigames/22-radar-glass-hd.png -> src/prototype/assets/instruments/radar-glass-hd.webp
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
art = Image.open(ROOT / 'assets/minigames/22-radar-glass-hd.png').convert('RGB')
r, g, b = art.split()
lit = Image.merge('RGB', [r.point(lambda v: min(255, round(v * 1.5))), g.point(lambda v: min(255, round(v * 2.1))), b.point(lambda v: min(255, round(v * 1.7)))])
glow = Image.radial_gradient('L').resize((1500, 1240)).crop((0, 108, 1500, 1132)).resize(art.size)
lit = ImageChops.add(lit, Image.merge('RGB', [glow.point(lambda v: 0), glow.point(lambda v: max(0, 190 - v) // 15), glow.point(lambda v: max(0, 190 - v) // 60)]))
glass = Image.new('L', art.size, 0)
ImageDraw.Draw(glass).rounded_rectangle((206, 52, 1330, 948), 190, fill=255)
art.paste(lit, (0, 0), glass.filter(ImageFilter.GaussianBlur(22)))
art.save(ROOT / 'src/prototype/assets/instruments/radar-glass-hd.webp', quality=86, method=6)
