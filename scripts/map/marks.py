#!/usr/bin/env python3
"""The mark over the terminal where the next mission helps most: six badges painted on one sheet.

    python3 scripts/map/marks.py assets/map/mark-sheet-a.png
    python3 scripts/map/marks.py --build assets/map/mark-sheet-a.png    # writes src/prototype/assets/way-marks.webp

Checks the sheet, and shows the badges on the floor of the game at the size they have there, beside the ones drawn
by code (assets/map/guide/mark-sheet.png). Exit code 1 if anything is off. See docs/archive/art-orders/ART-ORDER-MARK.md. (needs Pillow)
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / 'scripts/characters'))
from assemble import cut_green

ROWS, COLUMNS = ('blue', 'red'), ('attack', 'take', 'defend')
GUIDE, FLOOR = ROOT / 'assets/map/guide/mark-sheet.png', ROOT / 'src/prototype/assets/server-floor.webp'
OUT = ROOT / 'output/work/map-look'
CELL = (168, 184)   # One badge in the picture of the game (src/prototype/scenes/waypoint.js), in the order of the sheet.
GAME = 58   # How high a badge is on a Chromebook, in pixels.


def badges(path):
    """Every badge cut out of its sixth of the sheet, and where it lies in there."""
    sheet = cut_green(Image.open(path).convert('RGB'))
    wide, tall = sheet.width // 3, sheet.height // 2
    found = {}
    for j, team in enumerate(ROWS):
        for i, act in enumerate(COLUMNS):
            cell = sheet.crop((i * wide, j * tall, (i + 1) * wide, (j + 1) * tall))
            box = cell.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()
            found[team, act] = (cell.crop(box) if box else None, box)
    return found, (wide, tall)


def check(path):
    good = True

    def report(fine, text):
        nonlocal good
        good &= bool(fine)
        print(('ok   ' if fine else 'FAIL ') + text)

    size = Image.open(path).size
    report(1.45 <= size[0] / size[1] <= 1.55 and size[0] >= 1200, f'size: {size[0]} x {size[1]}, wanted 3:2 and at least 1200 wide')
    found, (wide, tall) = badges(path)
    if not all(box for _, box in found.values()):
        report(False, 'six badges, three beside each other in two rows')
        return False
    room = min(min(b[0], b[1], wide - b[2], tall - b[3]) for _, b in found.values()) / tall
    report(room >= .02, f'green around every badge: {room:.1%} of the height of its cell, at least 2%')
    widths, heights = [b[2] - b[0] for _, b in found.values()], [b[3] - b[1] for _, b in found.values()]
    report(max(heights) / min(heights) <= 1.05 and max(widths) / min(widths) <= 1.05, f'all of one size: {min(widths)}-{max(widths)} x {min(heights)}-{max(heights)}, at most 5% apart')
    shape = sum(widths) / sum(heights)
    report(.84 <= shape <= .97, f'the hexagon stands on its tip: {shape:.2f} times as wide as high, .84 to .97')
    OUT.mkdir(parents=True, exist_ok=True)
    now, floor = badges(GUIDE)[0], Image.open(FLOOR).convert('RGB').resize((1000, 1000), Image.LANCZOS).point(lambda v: v // 2)
    view = Image.new('RGB', (1000, 470), (20, 26, 32))
    view.paste(floor.crop((0, 0, 1000, 470)), (0, 0))
    for k, key in enumerate(found):
        x = 40 + k * 160
        for y, high, (picture, _) in ((30, 170, found[key]), (240, GAME, found[key]), (240 + 2 * GAME, GAME, now[key])):
            small = picture.resize((round(picture.width * high / picture.height), high), Image.LANCZOS)
            view.paste(small, (x + 75 - small.width // 2, y), small)
    out = OUT / f'check-{path.stem}.png'
    view.save(out)
    print(f'     large, at the size of the game, and below the ones of now: {out.relative_to(ROOT)}')
    print(('PASS  ' if good else 'FAIL  ') + path.name)
    return good


def build(path):
    strip = Image.new('RGBA', (CELL[0] * len(COLUMNS), CELL[1] * len(ROWS)))
    for (team, act), (picture, _) in badges(path)[0].items():
        high = CELL[1] - 4
        small = picture.resize((round(picture.width * high / picture.height), high), Image.LANCZOS)
        strip.alpha_composite(small, (COLUMNS.index(act) * CELL[0] + (CELL[0] - small.width) // 2, ROWS.index(team) * CELL[1] + 2))
    out = ROOT / 'src/prototype/assets/way-marks.webp'
    strip.save(out, quality=88, method=6)
    print(f'{out.relative_to(ROOT)}: {strip.width} x {strip.height}, {out.stat().st_size // 1024} KB')


if __name__ == '__main__':
    if sys.argv[1:2] == ['--build']:
        build(Path(sys.argv[2]).resolve())
        sys.exit(0)
    sys.exit(0 if sys.argv[1:] and all([check(Path(p).resolve()) for p in sys.argv[1:]]) else 1)
