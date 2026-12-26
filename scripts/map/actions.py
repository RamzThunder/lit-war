#!/usr/bin/env python3
"""The slots at the bottom of the game (keys 1, 2, 3): five tiles painted on one sheet.

    python3 scripts/map/actions.py assets/map/action-sheet-a.png
    python3 scripts/map/actions.py --build assets/map/action-sheet-a.png    # writes src/shared/tiles/*.webp

Checks the sheet, and shows the tiles on the floor of the game at the size they have there, usable and used up,
above the ones drawn by code (assets/map/guide/action-sheet.png). Exit code 1 if anything is off.
See docs/archive/art-orders/ART-ORDER-SLOTS.md. (needs Pillow)
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / 'scripts/characters'))
from assemble import cut_green

# What stands where on the sheet, three beside each other in two rows. The last place stays empty.
SHEET = (('blue', 'barricade'), ('blue', 'bolt'), ('blue', 'trap'), ('red', 'broken'), ('red', 'bolt'), None)
GUIDE, FLOOR = ROOT / 'assets/map/guide/action-sheet.png', ROOT / 'src/prototype/assets/server-floor.webp'
OUT = ROOT / 'output/work/map-look'
GAME = 56   # How high a slot is, in pixels.
SIZE = GAME * 3   # Sharp on the densest phones.


def tiles(path):
    """Every tile cut out of its sixth of the sheet, and where it lies in there."""
    sheet = cut_green(Image.open(path).convert('RGB'))
    wide, tall = sheet.width // 3, sheet.height // 2
    found = {}
    for k, key in enumerate(SHEET):
        cell = sheet.crop((k % 3 * wide, k // 3 * tall, (k % 3 + 1) * wide, (k // 3 + 1) * tall))
        box = cell.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()
        found[key] = (cell.crop(box) if box else None, box)
    return found, (wide, tall)


def used_up(tile):
    """A slot without a right left: grey and faint, as the page shows it."""
    grey = tile.convert('L')
    return Image.merge('RGBA', (grey, grey, grey, tile.getchannel('A').point(lambda v: round(v * .5))))


def check(path):
    good = True

    def report(fine, text):
        nonlocal good
        good &= bool(fine)
        print(('ok   ' if fine else 'FAIL ') + text)

    size = Image.open(path).size
    report(1.45 <= size[0] / size[1] <= 1.55 and size[0] >= 1200, f'size: {size[0]} x {size[1]}, wanted 3:2 and at least 1200 wide')
    found, (wide, tall) = tiles(path)
    report(found.pop(None)[1] is None, 'the lower right place is empty')
    if not all(box for _, box in found.values()):
        report(False, 'five tiles: three in the upper row, two in the lower one')
        return False
    room = min(min(b[0], b[1], wide - b[2], tall - b[3]) for _, b in found.values()) / tall
    report(room >= .02, f'green around every tile: {room:.1%} of the height of its cell, at least 2%')
    widths, heights = [b[2] - b[0] for _, b in found.values()], [b[3] - b[1] for _, b in found.values()]
    report(max(heights) / min(heights) <= 1.05 and max(widths) / min(widths) <= 1.05, f'all of one size: {min(widths)}-{max(widths)} x {min(heights)}-{max(heights)}, at most 5% apart')
    shape = sum(widths) / sum(heights)
    report(.95 <= shape <= 1.05, f'square: {shape:.2f} times as wide as high, .95 to 1.05')
    OUT.mkdir(parents=True, exist_ok=True)
    now, floor = tiles(GUIDE)[0], Image.open(FLOOR).convert('RGB').resize((1000, 1000), Image.LANCZOS).point(lambda v: v // 2)
    view = floor.crop((0, 0, 860, 490))
    for k, key in enumerate(found):
        x, picture = 90 + k * 165, found[key][0]
        for y, high, tile in ((24, 160, picture), (210, GAME, picture), (290, GAME, used_up(picture)), (400, GAME, now[key][0])):
            small = tile.resize((round(tile.width * high / tile.height), high), Image.LANCZOS)
            view.paste(small, (x - small.width // 2, y), small)
    out = OUT / f'check-{path.stem}.png'
    view.save(out)
    print(f'     large, at the size of the game, used up, and at the bottom the sketch: {out.relative_to(ROOT)}')
    print(('PASS  ' if good else 'FAIL  ') + path.name)
    return good


def build(path):
    out = ROOT / 'src/shared/tiles'
    out.mkdir(exist_ok=True)
    for key, (tile, _) in tiles(path)[0].items():
        if key:
            team, sign = key
            name = out / f"{f'bolt-{team}' if sign == 'bolt' else sign}.webp"
            tile.resize((SIZE, SIZE), Image.LANCZOS).save(name, quality=90, method=6)
            print(f'{name.relative_to(ROOT)}: {SIZE} x {SIZE}, {name.stat().st_size / 1024:.1f} KB')


if __name__ == '__main__':
    if sys.argv[1:2] == ['--build']:
        build(Path(sys.argv[2]).resolve())
        sys.exit(0)
    sys.exit(0 if sys.argv[1:] and all([check(Path(p).resolve()) for p in sys.argv[1:]]) else 1)
