#!/usr/bin/env python3
"""Cut the drawn character pictures into the two sheets each team needs.

Reads the green-screen pictures in assets/characters/v2/ (see docs/ART-ORDER-CHARACTERS.md)
and writes assets/characters/{team}-{painted,actions}.webp. Then light them for the game:

    python3 scripts/characters/assemble.py && python3 scripts/characters/light.py

painted: 10 columns (2 standing, 8 running) x 4 rows (down, up, left, right)
actions: 4 columns x 9 rows (side, down, up; each: sit 2, type 2, hit 4, cast 4)
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / 'assets/characters'
SOURCE = TARGET / 'v2'
WIDTH, HEIGHT = 144, 192
SOLES, STANDING = 189, 182  # Where the soles rest in a frame, and how tall a standing figure is.
NUMBERS = {'guardian': dict(run=(3, 4, 5), act=(9, 10, 11)), 'luddite': dict(run=(6, 7, 8), act=(12, 13, 14))}
VIEWS = ('front', 'back', 'side')

# Small repairs in the drawings, in the pixels of the picture they belong to.
#   wipe: outlines (x, y, x, y...) of a smear beside a hand
#   flip: (left + right of the mirror, box...): each box is filled with its mirror image
#   swap: (outline to empty, outline to copy, (x, y) to move the copy by)
#   far:  outlines of the leg on the far side, put in shade and without the red of its pocket
#   grow: heads drawn smaller than in the other pictures, enlarged from the nape
REPAIRS = {
    # The second and sixth steps stood on the wrong leg for their arms.
    'guardian-run-front': dict(flip=[(1157, (470, 262, 687, 502)), (1159, (470, 775, 690, 1014))]),
    'luddite-run-front': dict(flip=[(1161, (476, 292, 685, 506))]),
    # Seen from behind, the arm and the leg of one side moved together, which looked like waddling: turn
    # everything below the bag.
    'luddite-run-back': dict(flip=[  # About the spine, so that the legs stay under the body.
        (393, (84, 299, 309, 510)),
        (1161, (468, 309, 693, 510)),
        (1924, (850, 300, 1074, 510)),
        (2690, (1233, 289, 1457, 510)),
        (389, (82, 811, 307, 1012)),
        (1155, (465, 825, 690, 1012)),
        (1922, (849, 796, 1073, 1012)),
        (2689, (1232, 782, 1457, 1012)),
    ]),
    # The third pose types with the other hand; the last one, also the standing figure, drops its hand.
    'guardian-act-front': dict(flip=[(1923, (890, 206, 1033, 302)), (2668, (1266, 841, 1297, 880))]),
    'guardian-act-side': dict(wipe=[
        (239, 199, 244, 199, 251, 208, 254, 214, 249, 214, 237, 211, 231, 205, 236, 204),
        (595, 245, 601, 244, 610, 246, 612, 250, 616, 256, 609, 255, 595, 249),
        (968, 243, 976, 243, 981, 245, 985, 248, 996, 248, 996, 257, 991, 257, 979, 252, 968, 247),
        (1359, 250, 1365, 246, 1368, 246, 1374, 255, 1373, 257)]),
    'guardian-act-back': dict(grow=[(150, 340, 240, 395), (490, 355, 560, 411), (1325, 415, 1400, 472),
                                    (150, 680, 235, 734), (530, 680, 610, 736), (925, 705, 1000, 761), (1300, 680, 1385, 734)]),
    # From the side the same leg was in front in all eight steps, so only one leg seemed to walk. These are
    # the outlines of the leg on the far side: the back one in steps 1, 2, 7, 8, the front one in 3 to 6.
    # The guardian's last step had the near arm and the near leg in front together: it takes the first step's
    # upper body.
    'guardian-run-side': dict(swap=[(
        (1155, 530, 1540, 530, 1540, 722, 1396, 722, 1392, 726, 1345, 716, 1312, 740, 1285, 742, 1155, 742),
        (205, 30, 320, 30, 320, 110, 280, 135, 340, 160, 340, 220, 290, 230, 260, 232, 255, 233, 206, 221, 203, 206, 194, 206,
         194, 232, 198, 240, 198, 253, 192, 258, 175, 258, 171, 251, 171, 234, 155, 231, 155, 195, 162, 155, 210, 120,
         207, 95),
        (1138, 497))], far=[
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
GROWTH = 1.11
FAR = (.56, .57, .62)  # How much of red, green and blue is left on the far leg.
# Drawn order of the running steps, where it differs from 1 to 8.
STEPS = {'guardian-run-front': (0, 1, 6, 7, 4, 5, 2, 3)}
# From these sides only the near hand moves: the typing pair is "hands out" and "key pressed".
NEAR_HAND = ('side', 'back')

# Where the picture used is not the first one drawn. The guardian's back view joins two drawings: the
# body and the footwork of 04-...-2 and the flying coat of the first 04, its pale panel straightened.
REDRAWN = {'guardian-run-back': '04-guardian-run-back-mixed.png'}

# Head width of each drawn row against the standing figure's: a crouching figure was drawn larger.
ROW_SCALE = {
    'guardian': dict(front=(.92, 1, 1), back=(.92, 1, 1), side=(.93, 1, 1)),
    'luddite': dict(front=(.90, .97, 1), back=(.92, 1, 1), side=(.95, 1, 1)),
}
RUN_SCALE = {
    'guardian': dict(front=.377, back=.375, side=.385),
    'luddite': dict(front=.375, back=.378, side=.388),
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


def swap(image, empty, outline, move):
    clear = Image.new('RGBA', image.size, (0, 0, 0, 0))
    copy, moved = Image.composite(image, clear, inside(image, outline)), clear.copy()
    moved.paste(copy, move)
    image.paste(clear, (0, 0), inside(image, empty))
    image.alpha_composite(moved)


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


def grow(image, box):
    head = image.crop(box)
    inked = head.getbbox()
    large = head.resize((round(head.width * GROWTH), round(head.height * GROWTH)), Image.LANCZOS)
    x = round(box[0] + (inked[0] + inked[2]) / 2 * (1 - GROWTH))
    image.paste((0, 0, 0, 0), box)
    image.alpha_composite(large, (x, box[3] - large.height + 2))


def drawing(path):
    image, todo = Image.open(path).convert('RGB'), REPAIRS.get(path.stem[3:], {})
    for outline in todo.get('wipe', ()):
        ImageDraw.Draw(image).polygon(outline, fill=(2, 249, 2))
    image = cut_green(image)
    for mirrored in todo.get('flip', ()):
        flip(image, *mirrored)
    for change in todo.get('swap', ()):
        swap(image, *change)
    for outline in todo.get('far', ()):
        shade(image, outline)
    for box in todo.get('grow', ()):
        grow(image, box)
    return image


def figures(path, rows, columns):
    """Rows of pictures, one for each figure; every picture ends at its row's ground line."""
    image = drawing(path)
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


def breathe(frame):
    """The second standing frame: the chest sinks by a pixel."""
    second = Image.new('RGBA', frame.size, (0, 0, 0, 0))
    second.paste(frame.crop((0, 0, WIDTH, 78)), (0, 1))
    second.paste(frame.crop((0, 79, WIDTH, HEIGHT)), (0, 79))
    return second


def sheet(rows, path):
    image = Image.new('RGBA', (WIDTH * len(rows[0]), HEIGHT * len(rows)), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, frame in enumerate(row):
            image.paste(frame, (x * WIDTH, y * HEIGHT))
    image.save(path, lossless=True, method=6)
    print(f'{path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB')


def main():
    for team, numbers in NUMBERS.items():
        standing, running, acting = {}, {}, {}
        for index, view in enumerate(VIEWS):
            rows = figures(SOURCE / f'{numbers["act"][index]:02}-{team}-act-{view}.png', 3, 4)
            tall = rows[2][3].getbbox()
            scale = STANDING / (tall[3] - tall[1])
            poses = []
            for row, factor in zip(rows, ROW_SCALE[team][view]):
                poses += [place(f, scale * factor, middle(f, .88, 1)) for f in row]
            if view in NEAR_HAND:
                poses[2] = poses[1]
            standing[view] = poses[11]
            acting[view] = poses
            name = f'{team}-run-{view}'
            rows = figures(SOURCE / REDRAWN.get(name, f'{numbers["run"][index]:02}-{name}.png'), 2, 4)
            steps = [place(f, RUN_SCALE[team][view], middle(f, 0, .13) - (28 if view == 'side' else 0)) for row in rows for f in row]
            running[view] = [steps[i] for i in STEPS.get(name, range(8))]
        side = [standing['side'], breathe(standing['side']), *running['side']]
        sheet([
            *([standing[v], breathe(standing[v]), *running[v]] for v in ('front', 'back')),
            [f.transpose(Image.FLIP_LEFT_RIGHT) for f in side],
            side,
        ], TARGET / f'{team}-painted.webp')
        sheet([acting[v][i:i + 4] for v in ('side', 'front', 'back') for i in (0, 4, 8)], TARGET / f'{team}-actions.webp')


if __name__ == '__main__':
    main()
