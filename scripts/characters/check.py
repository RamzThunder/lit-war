#!/usr/bin/env python3
"""Check that a drawn sheet keeps the build of the approved model sheet.

    python3 scripts/characters/check.py assets/characters/v2/12-luddite-act-front-2.png

The last cell is the standing pose: it is compared with the same view in the model sheet. In the other cells
the head must be as wide as the model's. Prints one line for every measure, writes a picture with the model
and all the figures at the same scale, and ends with exit code 1 if anything is off. (needs Pillow)

In 05-guardian-run-side-3.png (4 x 2) only arms are redrawn: everything else is compared with the picture it
was made from. It is also laid over the lines of pose.py, and written as a moving picture.

With --templates it draws the sheets to fill in: the model stands in the last cell, the others are empty. For
the side run it is the old picture with the lines of the new arms.
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

sys.dont_write_bytecode = True
import pose
from assemble import REPAIRS, ROOT, SOURCE, cut_green, figures, shade

MODEL = {'guardian': '01-guardian-model.png', 'luddite': '02-luddite-model.png'}
VIEWS = ('front', 'side', 'back')  # Their order in the model sheet.
SHEET, ROWS, COLUMNS = (1536, 1024), 3, 4
STANDING, GROUND = 300, 325  # Height of the standing figure and its ground line, from the top of the row.
GREEN = (0, 255, 0)
TILTED = (6, 7)  # Thrown back and doubled over: the head leans, its width says nothing.
ARMS_FROM = '05-guardian-run-side.png'
STICKS = 60  # Pixels of the lines that may be left over.
LIMITS = dict(head=.06, body=.08, feet=.12, outline=.90, heads=.07)


def solid(figure):
    return figure.getchannel('A').point(lambda v: 255 if v > 100 else 0)


def trimmed(figure):
    return figure.crop(solid(figure).getbbox())


def model(team, view):
    image = cut_green(Image.open(SOURCE / MODEL[team]).convert('RGB'))
    wide, index = image.width // 3, VIEWS.index(view)
    return trimmed(image.crop((index * wide, 0, (index + 1) * wide, image.height)))


def head_width(figure, standing):
    """Widest unbroken run of the head in the rows below its top; `standing` is the height of the standing figure."""
    mask = solid(figure)
    pixels, best = mask.load(), 0
    top = mask.crop((0, 0, mask.width, max(1, round(standing * .02)))).getbbox()
    centre = (top[0] + top[2]) // 2
    for y in range(round(standing * .05), round(standing * .125)):
        if y >= mask.height or not pixels[centre, y]:
            continue
        left = right = centre
        while left > 0 and pixels[left - 1, y]:
            left -= 1
        while right < mask.width - 1 and pixels[right + 1, y]:
            right += 1
        best = max(best, right - left + 1)
    return best


def width(figure, top, bottom):
    box = solid(figure).crop((0, round(figure.height * top), figure.width, round(figure.height * bottom))).getbbox()
    return box[2] - box[0]


def overlap(one, other):
    """Shared part of two outlines of equal height, at the best sideways position."""
    size, best = (one.width + other.width, one.height), 0
    base = Image.new('L', size, 0)
    base.paste(solid(one), ((size[0] - one.width) // 2, 0))
    for shift in range(-14, 15):
        moved = Image.new('L', size, 0)
        moved.paste(solid(other), ((size[0] - other.width) // 2 + shift, 0))
        both, either = ImageChops.darker(base, moved), ImageChops.lighter(base, moved)
        best = max(best, both.histogram()[255] / either.histogram()[255])
    return best


def check(path):
    if path.stem.startswith('05-guardian-run-side-3'):
        return check_arms(path)
    team = next(t for t in MODEL if t in path.stem)
    view = next(v for v in VIEWS if v in path.stem)
    last = COLUMNS * ROWS
    if Image.open(path).size != SHEET:
        print(f'FAIL size of the picture: {Image.open(path).size}, wanted {SHEET}')
        return False
    try:
        cells = [trimmed(f) for row in figures(path, ROWS, COLUMNS) for f in row]
    except AssertionError as problem:
        print(f'FAIL {ROWS} rows of {COLUMNS} separate figures were not found: {problem}')
        return False
    standing = cells[-1]
    good = model(team, view).resize((round(model(team, view).width * standing.height / model(team, view).height), standing.height), Image.LANCZOS)
    passed = True

    def report(name, value, wanted, limit):
        nonlocal passed
        off = value / wanted - 1
        passed &= abs(off) <= limit
        print(f'{"ok  " if abs(off) <= limit else "FAIL"} {name}: {value} px, model {wanted} px ({off:+.0%}, allowed {limit:.0%})')

    report(f'cell {last}, head width', head_width(standing, standing.height), head_width(good, good.height), LIMITS['head'])
    report(f'cell {last}, width of coat and arms', width(standing, .3, .7), width(good, .3, .7), LIMITS['body'])
    report(f'cell {last}, width of the feet', width(standing, .94, 1), width(good, .94, 1), LIMITS['feet'])
    same = overlap(standing, good)
    passed &= same >= LIMITS['outline']
    print(f'{"ok  " if same >= LIMITS["outline"] else "FAIL"} cell {last}, outline shared with the model: {same:.0%}, wanted {LIMITS["outline"]:.0%}')
    for number, cell in enumerate(cells[:-1], 1):
        if number not in TILTED:
            report(f'cell {number}, head width', head_width(cell, standing.height), head_width(good, good.height), LIMITS['heads'])

    picture = Image.new('RGB', (260 * (last + 1), standing.height + 60), (70, 78, 92))
    draw = ImageDraw.Draw(picture)
    for index, figure in enumerate([good, *cells]):
        picture.paste(figure, (260 * index + 130 - figure.width // 2, 40 + standing.height - figure.height), figure)
        draw.text((260 * index + 8, 8), 'model' if not index else str(index), fill='white')
    out = ROOT / 'output/work/character-look' / f'check-{path.stem}.png'
    out.parent.mkdir(parents=True, exist_ok=True)
    picture.save(out)
    print(f'{"PASS" if passed else "NOT PASSED"}  {path.name}  picture: {out.relative_to(ROOT)}')
    return passed


def left_over(drawn):
    """Pixels in the colours of the lines."""
    left = sum(1 for p in drawn.getdata() if any(max(abs(a - b) for a, b in zip(p, c)) < 40 for c in (pose.NEAR, pose.FAR)))
    print(f'{"ok  " if left <= STICKS else "FAIL"} colours of the lines left over: {left} px, allowed {STICKS}')
    return left


def check_arms(path):
    """The guardian's side run with new arms: the rest must be the old picture."""
    old, new = (cut_green(Image.open(p).convert('RGB')) for p in (SOURCE / ARMS_FROM, path))
    if new.size != SHEET:
        print(f'FAIL size of the picture: {new.size}, wanted {SHEET}')
        return False
    passed, frames, wide, high = True, [], SHEET[0] // 4, SHEET[1] // 2

    def same(name, one, other, wanted):
        nonlocal passed
        best = 0
        for dx in range(-6, 7, 2):
            for dy in range(-6, 7, 2):
                moved = ImageChops.offset(solid(other), dx, dy)
                best = max(best, ImageChops.darker(solid(one), moved).histogram()[255] / ImageChops.lighter(solid(one), moved).histogram()[255])
        passed &= best >= wanted
        print(f'{"ok  " if best >= wanted else "FAIL"} {name}: {best:.0%} the same, wanted {wanted:.0%}')

    for index in range(8):
        left, top = index % 4 * wide, index // 4 * high
        cells = [image.crop((left, top, left + wide, top + high)) for image in (old, new)]
        first = solid(cells[0]).getbbox()[1]
        if index + 1 in pose.ARMS:
            same(f'cell {index + 1}, head', *(c.crop((0, 0, wide, first + 78)) for c in cells), .90)
            same(f'cell {index + 1}, coat and legs', *(c.crop((0, first + 245, wide, high)) for c in cells), .92)
        else:
            same(f'cell {index + 1}, whole figure', *cells, .92)
        frame = Image.new('RGB', cells[1].size, (52, 60, 74))
        frame.paste(cells[1], (0, 0), cells[1])
        frames.append(frame)
    left = left_over(Image.open(path).convert('RGB'))
    passed &= left <= STICKS
    over = Image.new('RGB', SHEET, (70, 78, 92))
    over.paste(new, (0, 0), new)
    pose.draw_arms(ImageDraw.Draw(over), 3)
    folder = ROOT / 'output/work/character-look'
    folder.mkdir(parents=True, exist_ok=True)
    over.save(folder / f'check-{path.stem}-pose.png')
    frames[0].save(folder / f'check-{path.stem}.gif', save_all=True, append_images=frames[1:], duration=70, loop=0)
    print(f'     compare the arms by eye: output/work/character-look/check-{path.stem}-pose.png and .gif')
    print(f'{"PASS" if passed else "NOT PASSED"}  {path.name}')
    return passed


def arms_template():
    """The old picture, the far leg already in shade, with the wanted arms drawn over the five wrong steps."""
    image = cut_green(Image.open(SOURCE / ARMS_FROM).convert('RGB'))
    for outline in REPAIRS[ARMS_FROM[3:-4]]['far']:
        shade(image, outline)
    sheet = Image.new('RGB', SHEET, GREEN)
    sheet.paste(image, (0, 0), image)
    pose.draw_arms(ImageDraw.Draw(sheet))
    out = SOURCE / 'guide/run-guardian-side-arms.png'
    sheet.save(out)
    print(out.relative_to(ROOT))


def template(team, view):
    """A green sheet with the model standing in its last cell."""
    sheet, figure = Image.new('RGB', SHEET, GREEN), model(team, view)
    figure = figure.resize((round(figure.width * STANDING / figure.height), STANDING), Image.LANCZOS)
    left = SHEET[0] - SHEET[0] // COLUMNS // 2 - figure.width // 2
    sheet.paste(figure, (left, SHEET[1] * (ROWS - 1) // ROWS + GROUND - STANDING), figure)
    out = SOURCE / 'guide' / f'act-{team}-{view}.png'
    sheet.save(out)
    print(out.relative_to(ROOT))


def templates():
    for team in MODEL:
        for view in VIEWS:
            template(team, view)
    arms_template()


if __name__ == '__main__':
    if sys.argv[1:] == ['--templates']:
        templates()
    else:
        sys.exit(0 if all([check(Path(p).resolve()) for p in sys.argv[1:]]) and sys.argv[1:] else 1)
