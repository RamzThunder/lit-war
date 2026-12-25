#!/usr/bin/env python3
"""Check that a drawn sheet keeps the build of the approved model sheet.

    python3 scripts/characters/check.py assets/characters/v2/12-luddite-act-front-2.png

The last cell is the standing pose: it is compared with the same view in the model sheet. In the other cells
the head must be as wide as the model's. Prints one line for every measure, writes a picture with the model
and all the figures at the same scale, and ends with exit code 1 if anything is off. (needs Pillow)

In 05-guardian-run-side-3.png (4 x 2) only arms are redrawn: everything else is compared with the picture it
was made from. It is also laid over the lines of pose.py, and written as a moving picture.

In the idle motions (idle.py, 4 x 3) the figure moves above the hem only: the legs must stay, the figure must fit
in a frame of the game, and the approved key poses must stay as they are. The motion is also written as a moving
picture in the timing of the game.

The run from behind (4 x 2) is drawn over the upper body of the model with lines for the arms and legs: head,
height and feet are measured against them.

With --templates it draws the sheets to fill in: the model stands in the last cell, the others are empty. For
the side run it is the old picture with the lines of the new arms, for the idle motions the key poses, and in the cells
between them a figure to redraw.
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageStat

sys.dont_write_bytecode = True
import idle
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
REACH, HIGH = 112, 308  # A frame of the game holds this much beside the middle and above the ground.
LEGS = 115  # The part above the ground line that never moves: the legs and the hem of the coat.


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
    if '-idle-' in path.stem:
        return check_idle(path)
    if '-run-back-' in path.stem:
        return check_back(path)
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


def cell(image, number):
    """One of the 4 x 3 cells, its ground line at GROUND."""
    left, top = (number - 1) % COLUMNS * SHEET[0] // COLUMNS, (number - 1) // COLUMNS * SHEET[1] // ROWS
    return image.crop((left, top, left + SHEET[0] // COLUMNS, top + SHEET[1] // ROWS))


def alike(one, other):
    """Shared part of two outlines, the second moved by a few pixels at most."""
    best = 0
    for dx in range(-6, 7, 2):
        for dy in range(-6, 7, 2):
            moved = ImageChops.offset(other, dx, dy)
            best = max(best, ImageChops.darker(one, moved).histogram()[255] / ImageChops.lighter(one, moved).histogram()[255])
    return best


def check_idle(path):
    motion = path.stem.rsplit('-', 1)[1]
    plan, passed = idle.MOTIONS[motion], True
    drawn, wanted = cut_green(Image.open(path).convert('RGB')), cut_green(idle_sheet(motion))
    if drawn.size != SHEET:
        print(f'FAIL size of the picture: {drawn.size}, wanted {SHEET}')
        return False

    def report(number, good, text):
        nonlocal passed
        passed &= good
        print(f'{"ok  " if good else "FAIL"} cell {number}, {text}')

    middle, standing = SHEET[0] // COLUMNS // 2, cell(wanted, 12)
    good_head = head_width(trimmed(standing), STANDING)
    for number in range(1, 13):
        figure = cell(drawn, number)
        mask, before = solid(figure), solid(cell(wanted, number))
        box = mask.getbbox()
        if not box:
            report(number, False, 'is empty')
            continue
        legs = (0, GROUND - LEGS, mask.width, mask.height)
        same = alike(mask.crop(legs), solid(standing).crop(legs))
        report(number, same >= .90, f'legs and hem: {same:.0%} the same as the model, wanted 90%')
        whole = alike(mask, before)
        if number in idle.kept(motion):
            report(number, whole >= .92, f'approved pose: {whole:.0%} the same outline as the template, wanted 92%')
        elif differs(figure, cell(wanted, number)) < 6:
            report(number, False, 'is still the figure of the template: the pose was not redrawn')
        report(number, box[0] >= middle - REACH and box[2] <= middle + REACH and box[1] >= GROUND - HIGH,
               f'room: {middle - box[0]} px to the left, {box[2] - middle} px to the right (up to {REACH}), {GROUND - box[1]} px high (up to {HIGH})')
        if number not in plan['covered']:
            wide = head_width(trimmed(figure), STANDING)
            report(number, abs(wide / good_head - 1) <= .09, f'head width: {wide} px, model {good_head} px ({wide / good_head - 1:+.0%}, allowed 9%)')
    folder = ROOT / 'output/work/character-look'
    folder.mkdir(parents=True, exist_ok=True)
    over, frames = Image.new('RGB', SHEET, (70, 78, 92)), []
    over.paste(drawn, (0, 0), drawn)
    over.save(folder / f'check-{path.stem}.png')
    for number, _ in plan['play']:
        frame = Image.new('RGB', (SHEET[0] // COLUMNS, SHEET[1] // ROWS), (52, 60, 74))
        frame.paste(cell(drawn, number or 12), (0, 0), cell(drawn, number or 12))
        frames.append(frame)
    frames[0].save(folder / f'check-{path.stem}.gif', save_all=True, append_images=frames[1:], duration=[ms for _, ms in plan['play']], loop=0)
    print(f'     look at the motion: output/work/character-look/check-{path.stem}.gif and .png')
    print(f'{"PASS" if passed else "NOT PASSED"}  {path.name}')
    return passed


BACK = dict(standing=440, ground=492)  # The figures of the back run, larger than those of the other sheets.


def back_cell(image, number):
    left, top = (number - 1) % 4 * 384, (number - 1) // 4 * 512
    return image.crop((left, top, left + 384, top + 512))


def back_sheet(team, lines=True):
    """The model from behind, cut off at the hem of the flying coat, at the height of each step."""
    sheet, figure = Image.new('RGB', SHEET, GREEN), model(team, 'back')
    figure = figure.resize((round(figure.width * BACK['standing'] / figure.height), BACK['standing']), Image.LANCZOS)
    for number in range(1, 9):
        left, top = (number - 1) % 4 * 384, (number - 1) // 4 * 512
        high, _ = pose.back_step(number)
        body = figure.crop((0, 0, figure.width, high - pose.BACK_HEM))
        sheet.paste(body, (left + 192 - middle_of_head(figure), top + BACK['ground'] - high), body)
        if lines:
            pose.draw_back(ImageDraw.Draw(sheet), number, left + 192, top + BACK['ground'])
    return sheet


def middle_of_head(figure):
    box = solid(figure).crop((0, 0, figure.width, figure.height // 8)).getbbox()
    return (box[0] + box[2]) // 2


def check_back(path):
    """The run seen from behind: the build of the model, and every foot on its own line."""
    team, passed = next(t for t in MODEL if t in path.stem), True
    drawn, wanted = cut_green(Image.open(path).convert('RGB')), cut_green(back_sheet(team, lines=False))
    if drawn.size != SHEET:
        print(f'FAIL size of the picture: {drawn.size}, wanted {SHEET}')
        return False

    def report(number, good, text):
        nonlocal passed
        passed &= good
        print(f'{"ok  " if good else "FAIL"} cell {number}, {text}')

    frames, over = [], Image.new('RGB', SHEET, (70, 78, 92))
    over.paste(drawn, (0, 0), drawn)
    for number in range(1, 9):
        figure, model_cell = back_cell(drawn, number), back_cell(wanted, number)
        mask, (high, sides) = solid(figure), pose.back_step(number)
        box = mask.getbbox()
        if not box:
            report(number, False, 'is empty')
            continue
        tall, good_head = BACK['ground'] - box[1], head_width(trimmed(model_cell), BACK['standing'])
        report(number, abs(tall - high) <= 12, f'top of the head: {tall} px above the ground, wanted {high} (12 px either way)')
        wide = head_width(trimmed(figure), BACK['standing'])
        report(number, abs(wide / good_head - 1) <= .07, f'head width: {wide} px, model {good_head} px ({wide / good_head - 1:+.0%}, allowed 7%)')
        strip = mask.crop((0, box[1], 384, box[1] + 40)).getbbox()
        report(number, abs((strip[0] + strip[2]) / 2 - 192) <= 9, f'middle of the head: {(strip[0] + strip[2]) / 2 - 192:+.0f} px beside the middle of the cell (up to 9)')
        lowest = mask.crop((0, box[3] - 9, 384, box[3])).getbbox()
        side = -1 if sides[0][0][0] < sides[1][0][0] else 1
        foot = (lowest[0] + lowest[2]) / 2 - 192
        if number not in (4, 8):  # There both feet are in the air, nearly level.
            report(number, abs(foot - side * pose.TRACK) <= 14, f'lowest foot: {foot:+.0f} px beside the middle, wanted {side * pose.TRACK:+d} (14 px either way)')
        report(number, abs(BACK['ground'] - box[3] - min(s[0][0] for s in sides)) <= 14, f'lowest foot: {BACK["ground"] - box[3]} px above the ground, wanted {min(s[0][0] for s in sides)} (14 px either way)')
        report(number, box[0] >= 192 - 170 and box[2] <= 192 + 170, f'room: {192 - box[0]} px to the left, {box[2] - 192} px to the right (up to 170)')
        frame = Image.new('RGB', figure.size, (52, 60, 74))
        frame.paste(figure, (0, 0), figure)
        frames.append(frame)
        pose.draw_back(ImageDraw.Draw(over), number, (number - 1) % 4 * 384 + 192, (number - 1) // 4 * 512 + BACK['ground'], 3)
    left = left_over(Image.open(path).convert('RGB'))
    passed &= left <= STICKS
    folder = ROOT / 'output/work/character-look'
    folder.mkdir(parents=True, exist_ok=True)
    over.save(folder / f'check-{path.stem}-pose.png')
    if len(frames) == 8:
        frames[0].save(folder / f'check-{path.stem}.gif', save_all=True, append_images=frames[1:], duration=80, loop=0)
    print(f'     look at the run: output/work/character-look/check-{path.stem}.gif and -pose.png')
    print(f'{"PASS" if passed else "NOT PASSED"}  {path.name}')
    return passed


def differs(one, other):
    """How much two cells differ above the legs, as a mean over the part where either has a figure."""
    top = (0, 0, one.width, GROUND - LEGS)
    a, b = (Image.composite(i, Image.new('RGBA', i.size, (0, 255, 0, 255)), i.getchannel('A')).convert('L').crop(top) for i in (one, other))
    where = ImageChops.lighter(solid(one).crop(top), solid(other).crop(top))
    return ImageStat.Stat(ImageChops.difference(a, b), where).mean[0]


def idle_sheet(motion):
    """The template of a motion: the model in every cell, over it the key poses."""
    team = idle.MOTIONS[motion]['team']
    sheet, figure = Image.new('RGB', SHEET, GREEN), model(team, 'front')
    figure = figure.resize((round(figure.width * STANDING / figure.height), STANDING), Image.LANCZOS)
    for number in range(12):
        left = number % COLUMNS * SHEET[0] // COLUMNS + (SHEET[0] // COLUMNS - figure.width) // 2
        sheet.paste(figure, (left, number // COLUMNS * SHEET[1] // ROWS + GROUND - STANDING), figure)

    def place(sheet, number, key):
        at = (number - 1) % COLUMNS * SHEET[0] // COLUMNS, (number - 1) // COLUMNS * SHEET[1] // ROWS
        sheet.paste(GREEN, (*at, at[0] + key.width, at[1] + key.height))
        sheet.paste(key, at, key)
    return idle.template(motion, sheet, cut_green(Image.open(SOURCE / f'{idle.KEYS[team]}.png').convert('RGB')), cell, place)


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
    for motion in idle.MOTIONS:
        out = SOURCE / 'guide' / f'idle-{motion}.png'
        idle_sheet(motion).save(out)
        print(out.relative_to(ROOT))
    for team in MODEL:
        out = SOURCE / 'guide' / f'run-{team}-back.png'
        back_sheet(team).save(out)
        print(out.relative_to(ROOT))
    arms_template()


if __name__ == '__main__':
    if sys.argv[1:] == ['--templates']:
        templates()
    else:
        sys.exit(0 if all([check(Path(p).resolve()) for p in sys.argv[1:]]) and sys.argv[1:] else 1)
