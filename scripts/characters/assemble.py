#!/usr/bin/env python3
"""Cut the drawn character pictures into the two sheets each team needs.

Reads the green-screen pictures in assets/characters/v2/ (see docs/archive/art-orders/ART-ORDER-CHARACTERS.md and, for the
actions, docs/archive/art-orders/ART-ORDER-ACT.md, for the idle motions docs/archive/art-orders/ART-ORDER-IDLE-2.md) and writes
assets/characters/{team}-{painted,actions,idle}.webp. Then light them for the game:

    python3 scripts/characters/assemble.py && python3 scripts/characters/light.py

painted: 13 columns (5 standing, 8 running) x 4 rows (down, up, left, right)
actions: 4 columns x 9 rows (side, down, up; each: sit 2, type 2, hit 4, cast 4); the guardian's have a tenth: the poses of
         the side that show the card (CARD_POSES), for turning to the left
idle:    11 columns x 3 rows (seen from the front, one motion a row, in the order of idle.py)
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from idle import MOTIONS

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / 'assets/characters'
SOURCE = TARGET / 'v2'
WIDTH, HEIGHT = 144, 192
SOLES, STANDING = 189, 182  # Where the soles rest in a frame, and how tall a standing figure is.
BREATHS, RISE = 5, 1.6  # Standing frames, and how far the shoulders rise in them.
SHEETS = {
    'guardian': dict(
        model='01-guardian-model',
        run=dict(front='03-guardian-run-front', back='04-guardian-run-back-4', side='05-guardian-run-side-3'),
        act=dict(front='09-guardian-act-front-2', back='10-guardian-act-back-2', side='11-guardian-act-side-2')),
    'luddite': dict(
        model='02-luddite-model',
        run=dict(front='06-luddite-run-front', back='07-luddite-run-back-3', side='08-luddite-run-side'),
        act=dict(front='12-luddite-act-front-2', back='13-luddite-act-back-2', side='14-luddite-act-side-3')),
}
VIEWS = ('front', 'back', 'side')
MODEL_VIEWS = ('front', 'side', 'back')  # Their order in the model sheet.

# Small repairs in the drawings, in the pixels of the picture they belong to.
#   flip: (left + right of the mirror, box...): each box is filled with its mirror image
#   far:  outlines of the leg on the far side, put in shade and without the red of its pocket
REPAIRS = {
    # The second and sixth steps stood on the wrong leg for their arms.
    'guardian-run-front': dict(flip=[(1157, (470, 262, 687, 502)), (1159, (470, 775, 690, 1014))]),
    'luddite-run-front': dict(flip=[(1161, (476, 292, 685, 506))]),
    # From the side the same leg was in front in all eight steps, so only one leg seemed to walk. These are
    # the outlines of the leg on the far side: the back one in steps 1, 2, 7, 8, the front one in 3 to 6.
    # Only the source of the arms template (check.py): in 05-...-3 the leg is already drawn in shade.
    'guardian-run-side': dict(far=[
        (48, 398, 73, 393, 78, 390, 120, 366, 140, 382, 155, 388, 137, 398, 95, 422, 82, 423, 73, 463, 60, 467, 48,
         417),
        (458, 377, 497, 377, 501, 375, 517, 388, 542, 397, 503, 408, 493, 408, 473, 443, 457, 443, 463, 397),
        (1000, 250, 992, 267, 982, 292, 1013, 308, 968, 355, 967, 361, 962, 365, 942, 380, 952, 397, 982, 433, 990,
         427, 980, 377, 993, 382, 1027, 347, 1058, 313, 1053, 300, 1033, 277, 1008, 255),
        (1390, 237, 1380, 250, 1363, 275, 1417, 300, 1415, 310, 1418, 390, 1428, 393, 1426, 413, 1433, 438, 1457, 435,
         1533, 417, 1533, 403, 1457, 397, 1455, 387, 1448, 333, 1453, 290, 1437, 267, 1398, 242),
        (258, 765, 253, 770, 243, 790, 233, 813, 273, 847, 272, 853, 273, 873, 292, 953, 297, 955, 292, 973, 295, 992,
         367, 992, 367, 970, 323, 957, 325, 950, 308, 873, 307, 837, 280, 790),
        (628, 777, 623, 790, 608, 837, 637, 863, 630, 873, 595, 953, 600, 960, 588, 970, 587, 995, 660, 995, 662, 983,
         623, 965, 630, 962, 677, 863, 673, 847, 632, 783),
        (890, 894, 915, 905, 919, 908, 910, 927, 890, 967, 885, 970, 915, 985, 917, 998, 848, 988, 853, 967, 863, 957,
         862, 953),
        (1248, 842, 1263, 855, 1278, 862, 1268, 868, 1235, 895, 1223, 900, 1213, 943, 1200, 947, 1192, 900, 1187, 880,
         1213, 873, 1215, 867),
    ]),
    'luddite-run-side': dict(far=[
        (45, 392, 68, 385, 82, 377, 114, 358, 163, 378, 155, 385, 123, 403, 97, 422, 83, 422, 80, 463, 60, 463, 45,
         412),
        (470, 407, 490, 393, 507, 387, 522, 379, 575, 390, 594, 384, 592, 388, 553, 408, 527, 422, 513, 427, 520, 463,
         507, 467, 470, 418),
        (1002, 242, 992, 262, 983, 278, 977, 292, 987, 297, 1012, 313, 1003, 323, 973, 342, 962, 352, 940, 378, 944,
         385, 955, 405, 970, 427, 985, 428, 985, 412, 980, 385, 1000, 372, 1033, 348, 1065, 318, 1060, 305, 1033, 275,
         1013, 250),
        (1387, 233, 1373, 252, 1367, 263, 1360, 275, 1375, 280, 1403, 292, 1398, 305, 1363, 332, 1355, 348, 1335, 360,
         1338, 368, 1370, 405, 1387, 410, 1390, 402, 1382, 365, 1400, 352, 1440, 303, 1455, 282, 1450, 268, 1400,
         237),
        (233, 757, 222, 777, 215, 795, 215, 805, 217, 828, 235, 858, 237, 882, 243, 915, 252, 935, 257, 952, 255, 965,
         258, 970, 255, 997, 337, 997, 335, 980, 298, 965, 295, 935, 287, 908, 278, 865, 277, 845, 267, 822, 240,
         768),
        (612, 773, 602, 785, 598, 802, 597, 815, 602, 832, 613, 857, 603, 872, 593, 898, 580, 928, 573, 938, 575, 952,
         568, 955, 568, 968, 563, 997, 642, 997, 642, 980, 612, 965, 622, 935, 630, 925, 660, 858, 657, 842, 630,
         802),
        (908, 880, 938, 889, 943, 898, 940, 905, 922, 935, 918, 962, 940, 983, 938, 997, 913, 997, 872, 975, 878, 962,
         880, 942, 890, 918),
        (1283, 845, 1309, 860, 1327, 850, 1320, 863, 1300, 883, 1282, 907, 1272, 922, 1260, 938, 1248, 938, 1246, 980,
         1233, 980, 1212, 922, 1218, 915, 1233, 907, 1242, 897, 1260, 867),
    ]),
}
# The guardian's card hangs on the left breast, so it is out of sight when the figure looks to the right. The drawings all
# look to the right and have it: these outlines (reel, strap and card) are filled with the coat for that side. Looking to
# the left is the mirror image, with the card.
CARDS = {
    'guardian-model': [(791, 244, 803, 244, 812, 262, 815, 285, 820, 300, 821, 347, 793, 347, 793, 300, 800, 284, 790, 262)],
    'guardian-run-side': [
        (261, 147, 268, 147, 273, 160, 270, 172, 271, 184, 266, 210, 250, 207, 256, 183, 260, 172, 256, 160),
        (632, 157, 639, 157, 645, 170, 641, 182, 645, 194, 639, 220, 622, 217, 628, 192, 632, 182, 628, 170),
        (1006, 146, 1013, 146, 1019, 159, 1015, 171, 1016, 182, 1010, 206, 994, 204, 1000, 180, 1007, 171, 1003, 159),
        (1396, 134, 1405, 140, 1406, 160, 1404, 178, 1396, 178, 1397, 160),
        (271, 656, 276, 662, 276, 684, 273, 688, 270, 672),
        (633, 667, 642, 675, 641, 690, 634, 705, 626, 707, 628, 694, 632, 680),
        (1005, 655, 1013, 655, 1019, 668, 1015, 680, 1016, 694, 1010, 715, 995, 713, 1000, 692, 1006, 680, 1003, 668),
        (1390, 644, 1398, 644, 1404, 657, 1399, 668, 1404, 680, 1404, 706, 1387, 706, 1388, 680, 1392, 668, 1387, 657),
    ],
    'guardian-act-side': [
        (227, 399, 232, 399, 235, 408, 235, 416, 236, 431.5, 228, 431.5, 228, 416, 231, 410),
        (545, 404, 550, 404, 556, 412, 560, 419, 562, 420, 569, 433, 561, 437, 554, 423, 552, 417),
        (224, 737, 228, 737, 229, 741, 225, 747, 223, 744), (235, 754, 237, 754, 237, 769.5, 228.5, 769.5, 232, 764, 235, 758),
    ],
}
CARD_POSES = (4, 5, 8, 11)  # Hit 1 and 2, cast 1 and 4 (standing).
FAR = (.56, .57, .62)  # How much of red, green and blue is left on the far leg.
# Drawn order of the running steps, where it differs from 1 to 8.
STEPS = {'guardian-run-front': (0, 1, 6, 7, 4, 5, 2, 3)}
# Where both typing poses press with the same hand, the pair is "hands out" and "key pressed".
SAME_HAND = {('guardian', 'side'), ('luddite', 'side'), ('luddite', 'front')}

# The running figure has the head of the standing one, a little larger so that it does not seem to shrink.
RUN_SCALE = {
    'guardian': dict(front=.345, side=.338),
    'luddite': dict(front=.336, side=.344),
}
# Seen from behind it has the very head and back of the standing one: cells with a common ground line and scale.
# The line of the template is at 492; the soles were drawn a hair below it.
BACK_CELL, BACK_GROUND, BACK_STANDING = (384, 512), 495, 440
LEAN = 28  # From the side the head runs ahead of the middle by this much, in the pixels of the picture.
# How to tell the cloth of the coat. Every picture was drawn in a slightly different shade: the dark parts
# are brought to the shade of the model sheet, or the coat would change colour whenever a figure stops.
COATS = {
    'guardian': lambda r, g, b: b > 90 and r < 70 and b > 1.6 * r,
    'luddite': lambda r, g, b: 60 <= r < 86 and max(r, g, b) - min(r, g, b) < 14,
}


def cut_green(image):
    """Alpha from how green a pixel is; the green is taken out of the soft edge."""
    r, g, b = image.split()
    excess = ImageChops.subtract(g, ImageChops.lighter(r, b))
    alpha = excess.point(lambda e: 255 if e <= 24 else 0 if e >= 200 else round(255 * (200 - e) / 176))
    pixels, soft = image.load(), alpha.load()
    for y in range(image.height):
        for x in range(image.width):
            a = soft[x, y]
            if not a:
                pixels[x, y] = (0, 0, 0)
                continue
            red, green, blue = pixels[x, y]
            if a < 255:
                part = a / 255
                red, blue = (max(0, min(255, round((v - (1 - part) * 2) / part))) for v in (red, blue))
                green = max(0, round((green - (1 - part) * 249) / part))
            pixels[x, y] = (red, min(green, (red + blue) // 2 + 2), blue)  # Nothing worn is greenish.
    image.putalpha(alpha)
    return image


def spans(mask, axis):
    """Runs of rows (axis 1) or columns (axis 0) that hold any figure."""
    size, other = mask.size[axis], mask.size[1 - axis]
    found, start = [], None
    for i in range(size + 1):
        line = i < size and mask.crop((0, i, other, i + 1) if axis else (i, 0, i + 1, other)).getbbox()
        if line and start is None:
            start = i
        elif not line and start is not None:
            if i - start > 40:
                found.append((start, i))
            start = None
    return found


def flip(image, turn, *boxes):
    before = image.copy()
    for left, top, right, bottom in boxes:
        part = before.crop((turn - right, top, turn - left, bottom))
        image.paste(part.transpose(Image.FLIP_LEFT_RIGHT), (left, top))


def inside(image, outline):
    mask = Image.new('L', image.size, 0)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    return mask


def shade(image, outline):
    mask = inside(image, outline)
    red, green, blue, alpha = image.split()
    # The pocket's mark is red, but so is the toe of the shoe; skin is much lighter than either.
    grey = ImageChops.lighter(green, blue)
    mark = ImageChops.subtract(red, grey).point(lambda v: 255 if v > 24 else 0)
    mark = ImageChops.multiply(mark, grey.point(lambda v: 255 if v < 150 else 0))
    red = Image.composite(grey, red, mark)
    dark = Image.merge('RGBA', [c.point(lambda v, k=k: round(v * k)) for c, k in zip((red, green, blue), FAR)] + [alpha])
    image.paste(dark, (0, 0), mask)


def bare(image, outline):
    """Fill an outline with the cloth around it."""
    mask = inside(image, outline)
    ring = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(9)), mask)
    box = ring.getbbox()
    cloth = [p for p, near in zip(image.crop(box).getdata(), ring.crop(box).getdata()) if near and p[3] == 255 and p[2] > p[0] + 18 and 70 < p[2] < 150]
    image.paste((*(sorted(p[i] for p in cloth)[len(cloth) // 2] for i in range(3)), 255), (0, 0), ImageChops.multiply(mask, image.getchannel('A')))


def coat(image, team):
    """The middle red, green and blue of the coat."""
    small = image.resize((image.width // 2, image.height // 2), Image.NEAREST)
    cloth = [p for p in small.getdata() if p[3] == 255 and COATS[team](*p[:3])]
    return [sorted(p[i] for p in cloth)[len(cloth) // 2] for i in range(3)]


def dye(image, now, wanted):
    *colours, alpha = image.split()
    brightest = ImageChops.lighter(ImageChops.lighter(*colours[:2]), colours[2])
    dyed = Image.merge('RGB', [c.point(lambda v, k=b / a: min(255, round(v * k))) for c, a, b in zip(colours, now, wanted)])
    dyed = Image.composite(dyed, image.convert('RGB'), brightest.point(lambda v: 255 if v < 130 else 0))  # Not the skin or the trim.
    dyed.putalpha(alpha)
    return dyed


def drawing(path, card=True):
    image, todo = Image.open(path).convert('RGB'), REPAIRS.get(path.stem[3:], {})
    image = cut_green(image)
    for mirrored in todo.get('flip', ()):
        flip(image, *mirrored)
    for outline in todo.get('far', ()):
        shade(image, outline)
    for outline in () if card else CARDS.get(path.stem[3:].rstrip('-0123456789'), ()):
        bare(image, outline)
    return image


def figures(path, rows, columns, team=None, shade=None, card=True):
    """Rows of pictures, one for each figure; every picture ends at its row's ground line."""
    image = drawing(path, card)
    if shade:
        image = dye(image, coat(image, team), shade)
    mask = image.getchannel('A').point(lambda v: 255 if v > 60 else 0)
    found = []
    for top, bottom in spans(mask, 1):
        band = mask.crop((0, top, mask.width, bottom))
        row = [image.crop((left, top, right, bottom)) for left, right in spans(band, 0)]
        assert len(row) == columns, (path.name, len(row))
        found.append(row)
    assert len(found) == rows, (path.name, len(found))
    return found


def middle(figure, top, bottom):
    """Centre of the figure between two heights, given as parts of its own height."""
    box = figure.getbbox()
    height = box[3] - box[1]
    part = figure.getchannel('A').crop((0, box[1] + int(height * top), figure.width, box[1] + int(height * bottom)))
    left, _, right, _ = part.point(lambda v: 255 if v > 60 else 0).getbbox()
    return (left + right) / 2


def place(figure, scale, centre, lift=0):
    """One frame: `centre` (in the drawing) goes to the middle, the row's ground line to the soles."""
    small = figure.resize((round(figure.width * scale), round(figure.height * scale)), Image.LANCZOS)
    box = small.getbbox()
    x = round(WIDTH / 2 - centre * scale)
    x = max(1 - box[0], min(WIDTH - 1 - box[2], x))
    frame = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
    frame.paste(small, (x, SOLES - small.height + lift))
    return frame


def stand(image):
    """The standing frame of each view: the model sheet as it was drawn, only smaller."""
    wide, frames = image.width // 3, {}
    for index, view in enumerate(MODEL_VIEWS):
        figure = image.crop((index * wide, 0, (index + 1) * wide, image.height))
        figure = figure.crop(figure.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
        frames[view] = place(figure, STANDING / figure.height, middle(figure, .88, 1))
    return frames


def run_back(name, team, shade):
    """The eight steps seen from behind: the middle of each cell and its ground line are those of the frame."""
    image = drawing(SOURCE / f'{name}.png')
    image = dye(image, coat(image, team), shade)
    (wide, tall), scale = BACK_CELL, STANDING / BACK_STANDING
    cells = [image.crop((x * wide, y * tall, (x + 1) * wide, (y + 1) * tall)) for y in range(2) for x in range(4)]
    return [place(cell, scale, wide / 2, round((tall - BACK_GROUND) * scale)) for cell in cells]


def breathe(frame):
    """Five standing frames, from breathed out to breathed in.

    Nothing is cut: every row rises by a part of `RISE`, nothing at the soles, a little at the hips and all of it
    from the shoulders up, and the chest widens by a hair.
    """
    frames = []

    def part(y):  # 0 at the soles, 1 at the shoulders and above; soft at both ends.
        up = min(1, max(0, (SOLES - y) / (STANDING * .8)))
        return up * up * (3 - 2 * up)

    for step in range(BREATHS):
        full = step / (BREATHS - 1)
        strips = []
        for y in range(0, HEIGHT, 4):
            rise = [RISE * full * part(min(SOLES, at)) for at in (y, y + 4)]
            chest = 1 + .012 * full * max(0, 1 - abs((SOLES - y) / STANDING - .74) / .16)
            left, right = WIDTH / 2 - WIDTH / 2 / chest, WIDTH / 2 + WIDTH / 2 / chest
            strips.append(((0, y, WIDTH, y + 4), (left, y + rise[0], left, y + 4 + rise[1], right, y + 4 + rise[1], right, y + rise[0])))
        frames.append(frame.transform(frame.size, Image.MESH, strips, Image.BICUBIC) if step else frame)
    return frames


def sheet(rows, path):
    image = Image.new('RGBA', (WIDTH * len(rows[0]), HEIGHT * len(rows)), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, frame in enumerate(row):
            image.paste(frame, (x * WIDTH, y * HEIGHT))
    image.save(path, lossless=True, method=6)
    print(f'{path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB')


def tint(sample, wanted):
    """The colour matrix (for Image.convert) that brings one frame closest to the same figure in other shades."""
    sums = [[0] * 7 for _ in range(4)]  # Least squares: four unknowns for each of red, green and blue.
    solid = [ImageChops.darker(f.getchannel('A'), f.getchannel('A').filter(ImageFilter.MinFilter(5))) for f in (sample, wanted)]
    smooth = [f.convert('RGB').filter(ImageFilter.BoxBlur(1)).getdata() for f in (sample, wanted)]
    for now, then, inner in zip(*smooth, ImageChops.darker(*solid).getdata()):
        if inner == 255 and max(abs(a - b) for a, b in zip(now, then)) < 24:  # Not where the lines differ.
            known = (*now, 1)
            for i in range(4):
                for j, value in enumerate((*known, *(b - a for a, b in zip(now, then)))):
                    sums[i][j] += known[i] * value
    for i in range(3):
        sums[i][i] += 60 * sums[3][3]  # Holds the matrix near "no change", or rare colours would drift.
    for i in range(4):
        sums[i] = [v / sums[i][i] for v in sums[i]]
        for k in range(4):
            if k != i:
                sums[k] = [a - sums[k][i] * b for a, b in zip(sums[k], sums[i])]
    return [sums[i][4 + colour] + (i == colour) for colour in range(3) for i in range(4)]


def idle(name, standing):
    """The eleven drawings of an idle motion. All twelve figures of a sheet stand on the same spot of their cell,
    and the last one is the standing frame: it tells the size, the place and the shade of the others."""
    image = drawing(SOURCE / f'{name}.png')
    wide, cells = image.width // 4, []
    for index in range(12):
        top, bottom = (round(row * image.height / 3) for row in (index // 4, index // 4 + 1))
        figure = image.crop((index % 4 * wide, top, (index % 4 + 1) * wide, bottom))
        box = figure.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
        cells.append((figure.crop((0, 0, wide, box[3])), box))
    last, box = cells[-1]
    scale, centre = STANDING / (box[3] - box[1]), middle(last, .88, 1)
    centre -= round(middle(standing, .88, 1) - middle(place(last, scale, centre), .88, 1)) / scale
    *frames, same = [place(figure, scale, centre) for figure, _ in cells]
    matrix, dyed = tint(same, standing), []
    for frame in frames:
        dyed.append(frame.convert('RGB').convert('RGB', matrix))
        dyed[-1].putalpha(frame.getchannel('A'))
    return dyed


def build(team):
    sheets = SHEETS[team]
    model = drawing(SOURCE / f'{sheets["model"]}.png')
    shade, standing, running, acting = coat(model, team), stand(model), {}, {}
    standing['right'] = stand(drawing(SOURCE / f'{sheets["model"]}.png', card=False))['side']

    def act(view, drawn, card=True):
        rows = figures(SOURCE / f'{sheets["act"][drawn]}.png', 3, 4, team, shade, card)
        tall = rows[2][3].getbbox()
        scale = STANDING / (tall[3] - tall[1])
        poses = [place(f, scale, middle(f, .88, 1)) for row in rows for f in row]
        if (team, drawn) in SAME_HAND:
            poses[2] = poses[1]
        poses[11] = standing[view]
        acting[view] = poses

    def run(view, drawn, card=True):
        rows = figures(SOURCE / f'{sheets["run"][drawn]}.png', 2, 4, team, shade, card)
        lean = LEAN if drawn == 'side' else 0
        steps = [place(f, RUN_SCALE[team][drawn], middle(f, 0, .13) - lean) for row in rows for f in row]
        running[view] = [steps[i] for i in STEPS.get(sheets['run'][drawn][3:], range(8))]

    for view in VIEWS:
        act(view, view)
        if view == 'back':
            running[view] = run_back(sheets['run'][view], team, shade)
        else:
            run(view, view)
    act('right', 'side', card=False)
    run('right', 'side', card=False)
    sheet([
        *([*breathe(standing[v]), *running[v]] for v in ('front', 'back')),
        [f.transpose(Image.FLIP_LEFT_RIGHT) for f in (*breathe(standing['side']), *running['side'])],
        [*breathe(standing['right']), *running['right']],
    ], TARGET / f'{team}-painted.webp')
    sheet([idle(motion['file'], standing['front']) for motion in MOTIONS.values() if motion['team'] == team],
          TARGET / f'{team}-idle.webp')
    sheet([*(acting[v][i:i + 4] for v in ('right', 'front', 'back') for i in (0, 4, 8)),
           *([[acting['side'][i] for i in CARD_POSES]] if team == 'guardian' else [])], TARGET / f'{team}-actions.webp')


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as pool:  # The teams do not depend on each other.
        list(pool.map(build, SHEETS))
