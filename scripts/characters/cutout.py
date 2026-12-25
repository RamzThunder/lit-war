#!/usr/bin/env python3
"""Check a picture of a single thing (the Luddite's spanner, the title of the game) and show it in its place.

    python3 scripts/characters/cutout.py assets/characters/v2/29-prop-spanner-9a.png
    python3 scripts/characters/cutout.py assets/title/title-1a.png

The spanner is put behind the fist of 29-luddite-cut-sabotage-8a-straight.png, the title into the entry screen;
both end up in output/work/character-look/. See docs/ART-ORDER-SPANNER-TITLE.md. (needs Pillow)
"""
import math
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.dont_write_bytecode = True
from assemble import ROOT, SOURCE, cut_green

OUT = ROOT / 'output/work/character-look'
GUIDE = ROOT / 'assets/title/guide'
BODY = SOURCE / '29-luddite-cut-sabotage-8a-straight.png'
# The spanner in the picture of the Luddite: the middle of its ring, the way it points, from there to the tip of the jaw.
RING, LEAN, LENGTH = (619, 721), 28.1, 490
# What the head, the handle and the ring measure in the sketch, in parts of that length.
SHAPE = {'head': .311, 'handle': .120, 'ring': .163}
ABOVE = [(332, 272), (530, 272), (530, 440), (537, 466), (558, 512), (555, 529), (551, 531), (541, 532), (533, 533), (520, 539),
         (508, 546), (497, 553), (470, 556), (332, 480)]
BELOW = [(544, 642), (606, 638), (607, 650), (610, 664), (615, 674), (640, 687), (658, 700), (661, 722), (652, 746), (634, 758),
         (612, 761), (592, 751), (580, 732), (577, 702), (543, 652)]
FRONT = [(484, 568), (486, 558), (497, 552), (508, 545), (520, 538.5), (533, 532.5), (541, 532), (549, 533.5), (551, 530), (560, 529),
         (640, 560), (690, 580), (690, 703), (680, 700), (660, 693), (640, 686), (625, 679), (614, 673), (609, 664), (606, 650),
         (606, 640), (600, 641), (580, 644.5), (565, 644), (555, 643.5), (549, 647), (548, 652), (540, 655), (530, 653), (521, 646),
         (516, 638), (517, 634), (508, 628), (503, 618), (505, 613), (494, 604), (491, 595), (493, 588), (486, 578)]
good = True


def report(fine, text):
    global good
    good &= bool(fine)
    print(('ok   ' if fine else 'FAIL ') + text)


def cut_magenta(image):
    """Alpha from how magenta a pixel is; the magenta is taken out of the soft edge."""
    red, green, blue = image.split()
    alpha = ImageChops.subtract(ImageChops.darker(red, blue), green).point(lambda e: 255 if e <= 30 else 0 if e >= 200 else round(255 * (200 - e) / 170))
    pixels, soft = image.load(), alpha.load()
    for y in range(image.height):
        for x in range(image.width):
            part = soft[x, y] / 255
            if not part:
                pixels[x, y] = (0, 0, 0)
            elif part < 1:
                r, g, b = pixels[x, y]
                r, b = (max(0, min(255, round((v - (1 - part) * 255) / part))) for v in (r, b))
                pixels[x, y] = (min(r, max(g, b) + 40), min(255, round(g / part)), b)
    image.putalpha(alpha)
    return image


def inside(points, size, soft=4):
    big = Image.new('L', (size[0] * soft, size[1] * soft))
    ImageDraw.Draw(big).polygon([(x * soft, y * soft) for x, y in points], fill=255)
    return big.resize(size, Image.LANCZOS)


def common(image, cut, name, key):
    """What both pictures have to be: large enough, clear of the edges, on an even background."""
    wide, tall = image.size
    mask = cut.getchannel('A').point(lambda v: 255 if v > 127 else 0)
    box = mask.getbbox()
    if not box:
        report(False, f'nothing found on the {name} background')
        return None
    rest = min(box[0] / wide, box[1] / tall, 1 - box[2] / wide, 1 - box[3] / tall)
    report(rest >= .02, f'room around it: {rest:.0%} at the narrowest place, at least 2%')
    corners = [image.getpixel(p) for p in ((4, 4), (wide - 5, 4), (4, tall - 5), (wide - 5, tall - 5))]
    off = max(abs(a - b) for c in corners for a, b in zip(c, key))
    report(off <= 24, f'background: {off} away from pure {name} at most, 24 allowed')
    return mask


def hole(mask):
    """The middle of the opening in the ring: the largest piece of background that the edge of the picture cannot reach."""
    small = mask.resize((mask.width // 4, mask.height // 4), Image.BOX).point(lambda v: 255 if v > 127 else 0)
    ground = Image.new('L', (small.width + 2, small.height + 2))
    ground.paste(small, (1, 1))
    ImageDraw.floodfill(ground, (0, 0), 128)
    left = ground.point(lambda v: 255 if v == 0 else 0)
    found = []
    while left.getbbox() and len(found) < 20:
        x, y = left.getbbox()[0], left.getbbox()[1]
        while not left.getpixel((x, y)):
            y += 1
        ImageDraw.floodfill(left, (x, y), 77)
        one = left.point(lambda v: 255 if v == 77 else 0)
        found.append((one.histogram()[255], one.getbbox()))
        left = left.point(lambda v: 255 if v == 255 else 0)
    if not found:
        return None
    l, t, r, b = max(found)[1]
    return (l + r) / 2 * 4 - 4, (t + b) / 2 * 4 - 4


def spanner(path):
    image = Image.open(path).convert('RGB')
    wide, tall = image.size
    report(tall / wide >= 1.4 and wide >= 900, f'size: {wide} x {tall}, wanted upright 2:3 and at least 900 wide')
    cut = cut_green(image.copy())
    mask = common(image, cut, 'green', (0, 255, 0))
    if not mask:
        return
    ring = hole(mask)
    report(ring, 'the ring at the lower end has an opening with the background in it')
    if not ring:
        return
    left, top, right, bottom = mask.getbbox()
    report(ring[1] > (top + bottom) / 2, 'the ring is at the bottom, the jaws are at the top')
    length = ring[1] - top

    def edges(y):
        line = mask.crop((0, round(y), wide, round(y) + 1))
        a, _, b, _ = line.getbbox() or (0, 0, 0, 0)
        return a, b
    # The handle, from just above the ring to just below the head: both edges have to be straight lines.
    rows = [ring[1] - length * (.14 + .48 * i / 60) for i in range(61)]
    sides = [[edges(y)[k] for y in rows] for k in (0, 1)]
    worst = 0
    for side in sides:
        n, mx, my = len(rows), sum(rows) / len(rows), sum(side) / len(rows)
        slope = sum((y - mx) * (x - my) for y, x in zip(rows, side)) / sum((y - mx) ** 2 for y in rows)
        worst = max(worst, max(abs(x - my - slope * (y - mx)) for y, x in zip(rows, side)))
    report(worst / length <= .008, f'the handle is straight: {worst / length:.1%} of the length off the line at most, 0.8% allowed')
    middle = [(a + b) / 2 for a, b in zip(*sides)]
    lean = math.degrees(math.atan2(middle[-1] - ring[0], ring[1] - rows[-1]))
    report(abs(lean) <= 5, f'it stands upright: leans {lean:+.1f} degrees, 5 allowed')
    measured = {'head': (right - left) / length, 'handle': sum(b - a for a, b in zip(*sides)) / len(rows) / length,
                'ring': (edges(ring[1])[1] - edges(ring[1])[0]) / length}
    for part, wanted in SHAPE.items():
        report(abs(measured[part] / wanted - 1) <= .12, f'width of the {part}: {measured[part]:.3f} of the length, sketch {wanted:.3f}, 12% either way')
    place(cut, ring, length, lean).save(OUT / f'check-{path.stem}.png')
    print(f'     look at it in the fist: output/work/character-look/check-{path.stem}.png')


def bare():
    """The Luddite without a spanner: green above the fist, coat below it."""
    body = Image.open(BODY).convert('RGB')
    body.paste((1, 249, 1), (0, 0), inside(ABOVE, body.size))
    below = inside(BELOW, body.size)
    body.paste((62, 57, 59), (0, 0), below)
    return body


def place(cut, ring, length, lean, body=None):
    """The spanner behind the fist of the Luddite."""
    front = Image.open(BODY).convert('RGB')
    size = front.size
    scale, turn = length / LENGTH, math.radians(LEAN + lean)
    # For every point of the picture of the Luddite the point of the drawing: shrink first, softly, then turn.
    step = max(1, round(scale * 8) / 8)
    small = cut.resize((round(cut.width / step), round(cut.height / step)), Image.LANCZOS)
    k = scale / step
    cos, sin = math.cos(turn) * k, math.sin(turn) * k
    x, y = ring[0] / step, ring[1] / step
    moved = small.transform(size, Image.AFFINE, (cos, -sin, x - RING[0] * cos + RING[1] * sin, sin, cos, y - RING[0] * sin - RING[1] * cos), Image.BICUBIC)
    out = (body or bare()).copy()
    out.paste(moved, (0, 0), moved)
    out.paste(front, (0, 0), inside(FRONT, size))
    return out


def title(path):
    image = Image.open(path).convert('RGB')
    wide, tall = image.size
    report(1.4 <= wide / tall <= 1.6 and wide >= 1400, f'size: {wide} x {tall}, wanted 3:2 and at least 1400 wide')
    cut = cut_magenta(image.copy())
    mask = common(image, cut, 'magenta', (255, 0, 255))
    if not mask:
        return
    left, top, right, bottom = mask.getbbox()
    report((right - left) / wide >= .75, f'it fills {(right - left) / wide:.0%} of the width, at least 75%')
    # The game sets the lines side by side on wide screens, so they have to come apart.
    rows = [mask.crop((0, y, wide, y + 1)).getbbox() is not None for y in range(top, bottom)]
    lines = sum(1 for i, full in enumerate(rows) if full and (i == 0 or not rows[i - 1]))
    report(lines == 3, f'rows with clear background between them: {lines}, wanted 3')
    alpha = cut.getchannel('A').histogram()
    veil = sum(alpha[20:235]) / max(1, sum(alpha[235:]))
    report(veil <= .12, f'soft or half-transparent parts: {veil:.0%} of the solid ones, at most 12% (no glow, no shadow)')
    logo = cut.crop((left, top, right, bottom))
    looks = {'place-tall': logo}
    if lines == 3:  # On a laptop the second and the third line stand side by side below the first.
        starts = [i for i, full in enumerate(rows) if full and (i == 0 or not rows[i - 1])]
        parts = []
        for start in starts:
            end = next((i for i in range(start, len(rows)) if not rows[i]), len(rows))
            band = cut.crop((0, top + start, wide, top + end))
            parts.append(band.crop(band.getchannel('A').getbbox()))
        first, second, third = parts
        gap = round(second.height * .32)
        across = second.width + gap + third.width
        flat = Image.new('RGBA', (max(across, first.width), first.height + gap // 2 + max(second.height, third.height)))
        flat.alpha_composite(first, ((flat.width - first.width) // 2, 0))
        x = (flat.width - across) // 2
        flat.alpha_composite(second, (x, first.height + gap // 2))
        flat.alpha_composite(third, (x + second.width + gap, first.height + gap // 2))
        looks['place-wide'] = flat
    sheet = Image.new('RGB', (1366 + 20 + 355, 768), (24, 28, 34))
    for name, x, width, height, y in (('place-wide', 0, 720, 158, 18), ('place-tall', 1386, 316, 168, 44)):
        ground = Image.open(GUIDE / f'{name}.png').convert('RGB')
        ground = ground.resize((round(ground.width * 768 / ground.height), 768), Image.LANCZOS)
        shown = looks.get(name, logo)
        size = min(width / shown.width, height / shown.height)
        shown = shown.resize((round(shown.width * size), round(shown.height * size)), Image.LANCZOS)
        ground.paste(shown, ((ground.width - shown.width) // 2, y), shown)
        sheet.paste(ground, (x, 0))
    sheet.save(OUT / f'check-{path.stem}.png')
    print(f'     look at it in the game: output/work/character-look/check-{path.stem}.png')
    print('     read it letter by letter yourself: 2030 / 현 대 문 학 사 / 데 이 터 점 령 전')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    fine = bool(sys.argv[1:])
    for name in sys.argv[1:]:
        path, good = Path(name).resolve(), True
        (title if path.stem.startswith('title') else spanner)(path)
        print(('PASS  ' if good else 'FAIL  ') + path.name)
        fine &= good
    sys.exit(0 if fine else 1)
