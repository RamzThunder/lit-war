#!/usr/bin/env python3
"""Light the character sheets for the dark archive floor.

Reads the drawn sheets in assets/characters/ and writes the ones the game loads to
src/prototype/assets/. Run it again whenever a sheet is redrawn:

    python3 scripts/characters/light.py        (needs Pillow)

The drawings themselves stay flat: no shadow, no rim light. This adds, frame by frame,
  1. a lift of the dark cloth (skin and white trim keep their values),
  2. a lamp from the upper left and the team colour from behind,
  3. a thin dark line that holds the figure together over bright ground.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SOURCE, TARGET = ROOT / 'assets/characters', ROOT / 'src/prototype/assets'
WIDTH, HEIGHT = 144, 192
LOOKS = {
    'guardian': dict(lift=.35, colour=1.25, lamp=(214, 236, 255), back=(86, 170, 255)),
    'luddite': dict(lift=.35, colour=1.06, lamp=(255, 230, 208), back=(255, 92, 66)),
}


def lift(image, amount, colour):
    alpha = image.getchannel('A')
    curve = [min(255, round(255 * (v / 255 + amount * (v / 255) * (1 - v / 255) ** 3))) for v in range(256)]
    lit = ImageEnhance.Color(image.convert('RGB').point(curve * 3)).enhance(colour)
    lit.putalpha(alpha)
    return lit


def edge(alpha, dx, dy, strength):
    """The band of the figure that faces away from (dx, dy)."""
    moved = Image.new('L', alpha.size, 0)
    moved.paste(alpha, (dx, dy))
    band = ImageChops.subtract(alpha, moved).filter(ImageFilter.GaussianBlur(.7))
    return ImageChops.multiply(band.point(lambda v: round(v * strength)), alpha)


def light(frame, look):
    frame = lift(frame, look['lift'], look['colour'])
    alpha = frame.getchannel('A')
    # On skin the team colour would look like a mask or a glove: only a trace of it falls there.
    red, _, blue = frame.convert('RGB').split()
    skin = ImageChops.multiply(red.point(lambda v: 255 if v > 175 else 0), ImageChops.subtract(red, blue).point(lambda v: 255 if v > 14 else 0))
    dim = skin.filter(ImageFilter.MaxFilter(3)).point(lambda v: 255 - round(v * .92))
    back = ImageChops.multiply(edge(alpha, -3, -1, .42), dim)
    for colour, mask in ((look['back'], back), (look['lamp'], edge(alpha, 2, 3, .5))):
        frame = Image.composite(Image.new('RGBA', frame.size, colour + (255,)), frame, mask)
    frame.putalpha(alpha)
    line = Image.new('RGBA', frame.size, (8, 12, 18, 0))
    line.putalpha(alpha.filter(ImageFilter.MaxFilter(3)).point(lambda v: round(v * .75)))
    line.alpha_composite(frame)
    return line


for name, look in LOOKS.items():
    for part in ('painted', 'actions'):
        sheet = Image.open(SOURCE / f'{name}-{part}.webp').convert('RGBA')
        lit = Image.new('RGBA', sheet.size, (0, 0, 0, 0))
        for y in range(0, sheet.height, HEIGHT):
            for x in range(0, sheet.width, WIDTH):
                lit.paste(light(sheet.crop((x, y, x + WIDTH, y + HEIGHT)), look), (x, y))
        out = TARGET / f'{name}-{part}.webp'
        lit.save(out, quality=94, alpha_quality=100, method=6)
        print(f'{out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB')
