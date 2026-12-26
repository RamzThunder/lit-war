#!/usr/bin/env python3
"""Check a picture of a single thing (the Luddite's spanner, the title of the game) and show it in its place.

    python3 scripts/characters/cutout.py assets/characters/v2/29-prop-spanner-9a.png
    python3 scripts/characters/cutout.py assets/title/title-2a.png

The spanner is put behind the fist of 29-luddite-cut-sabotage-8a-straight.png, the title into the entry screen;
both end up in output/work/character-look/. See docs/archive/art-orders/ART-ORDER-SPANNER-TITLE.md and, for title-2a, 2b and 2c,
docs/archive/art-orders/ART-ORDER-TITLE-CYBER.md, for title-2c-cut1 to 4 docs/archive/art-orders/ART-ORDER-TITLE-CUTS.md, for title-2c-clean
docs/archive/art-orders/ART-ORDER-TITLE-CLEAN.md. (needs Pillow)
With --build it cuts the untouched title (CLEAN) out for the game, into src/shared/title/. With --cuts and the pictures of
the same letters, in the order they are shown, it makes the disturbance of the title out of them.
"""
import math
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

sys.dont_write_bytecode = True
from assemble import ROOT, SOURCE, cut_green

OUT = ROOT / 'output/work/character-look'
GUIDE = ROOT / 'assets/title/guide'
GAME = ROOT / 'src/shared/title'
# The title of the game: at rest it is untouched, and TITLE, with noise on the line, is the first picture of the disturbance.
# All the other pictures were drawn after TITLE, so that every one of them is laid onto its letters.
TITLE, CLEAN = ROOT / 'assets/title/title-2c.png', ROOT / 'assets/title/title-2c-clean.png'
# Side by side, this much of the height of the letters is left between the two words.
SPACE = .1
# Its first line is a board of lamps in the game: the letters of title-1b, this many lamps high.
BOARD, LAMPS = ROOT / 'assets/title/title-1b.png', 20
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


def cut_key_green(image):
    """The same for a green background. Unlike cut_green it leaves cyan and yellow as they are."""
    red, green, blue = image.split()
    alpha = ImageChops.subtract(green, ImageChops.lighter(red, blue)).point(lambda e: 255 if e <= 30 else 0 if e >= 200 else round(255 * (200 - e) / 170))
    pixels, soft = image.load(), alpha.load()
    for y in range(image.height):
        for x in range(image.width):
            part = soft[x, y] / 255
            if not part:
                pixels[x, y] = (0, 0, 0)
            elif part < 1:
                r, g, b = pixels[x, y]
                r, b = min(255, round(r / part)), min(255, round(b / part))
                pixels[x, y] = (r, max(0, min(max(r, b), round((g - (1 - part) * 255) / part))), b)
    image.putalpha(alpha)
    return image


def inside(points, size, soft=4):
    big = Image.new('L', (size[0] * soft, size[1] * soft))
    ImageDraw.Draw(big).polygon([(x * soft, y * soft) for x, y in points], fill=255)
    return big.resize(size, Image.LANCZOS)


def common(image, cut, name, key, least=.02):
    """What both pictures have to be: large enough, clear of the edges, on an even background."""
    wide, tall = image.size
    mask = cut.getchannel('A').point(lambda v: 255 if v > 127 else 0)
    box = mask.getbbox()
    if not box:
        report(False, f'nothing found on the {name} background')
        return None
    rest = min(box[0] / wide, box[1] / tall, 1 - box[2] / wide, 1 - box[3] / tall)
    report(rest >= least, f'room around it: {rest:.1%} at the narrowest place, at least {least:.0%}')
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


def bands(cut, rows, top):
    """The three lines of the title, each cut to its letters."""
    parts = []
    for start in (i for i, full in enumerate(rows) if full and (i == 0 or not rows[i - 1])):
        end = next((i for i in range(start, len(rows)) if not rows[i]), len(rows))
        band = cut.crop((0, top + start, cut.width, top + end))
        parts.append(band.crop(band.getchannel('A').getbbox()))
    return parts


def beside(second, third, space):
    gap = round(second.height * space)
    flat = Image.new('RGBA', (second.width + gap + third.width, max(second.height, third.height)))
    flat.alpha_composite(second)
    flat.alpha_composite(third, (second.width + gap, 0))
    return flat


def side_by_side(parts, loose):
    """For wide screens: the second and the third line next to each other below the first. Loose: dashes and cables already stand between them."""
    first, *letters = parts
    large = beside(*letters, .03 if loose else .32)
    below = round(letters[0].height * (.06 if loose else .16))
    flat = Image.new('RGBA', (max(large.width, first.width), first.height + below + large.height))
    flat.alpha_composite(first, ((flat.width - first.width) // 2, 0))
    flat.alpha_composite(large, ((flat.width - large.width) // 2, first.height + below))
    return flat


def board():
    """2030 현대문학사, one pixel for every lamp."""
    image = Image.open(BOARD).convert('RGB')
    line = image.crop((210, 75, 1310, 228)).getchannel('G').point(lambda v: max(0, min(255, (v - 34) * 6))).filter(ImageFilter.MedianFilter(5))
    line = line.crop(line.point(lambda v: 255 if v > 127 else 0).getbbox())
    tall = LAMPS - 2
    line = line.resize((round(line.width / 1.2 * tall / line.height), tall), Image.LANCZOS)
    lamps = Image.new('L', (line.width, LAMPS))
    lamps.paste(line, (0, 1))
    # Off, half lit, lit: the half ones round the curves off.
    path = GAME / 'board.png'
    lamps.point(lambda v: 0 if v < 84 else 140 if v < 140 else 255).save(path, optimize=True)
    print(f'{path.relative_to(ROOT)}  {lamps.width} x {lamps.height} lamps  {path.stat().st_size} bytes')


def face(cut):
    """Where light can fall on the letters: their pale surface. The fine lines stay darker, so that they are seen in the light too."""
    parts = cut.convert('RGB').split()
    low = ImageChops.darker(ImageChops.darker(*parts[:2]), parts[2])
    return ImageChops.multiply(low.point(lambda v: max(0, min(255, (v - 70) * 2))), cut.getchannel('A'))


def tracks(cut):
    """The dark teal tracks of the circuit on the letters, with a little light around them."""
    red, green, blue = cut.convert('RGB').split()
    teal = ImageChops.multiply(ImageChops.subtract(green, red).point(lambda v: 255 if v > 38 else 0), red.point(lambda v: 255 if v < 50 else 0))  # The fine lines are paler.
    teal = ImageChops.multiply(ImageChops.multiply(teal, green.point(lambda v: 255 if v > 62 else 0)), cut.getchannel('A').point(lambda v: 255 if v > 250 else 0))
    wide, tall = teal.size
    dots, left = teal.load(), {(i % wide, i // wide) for i, v in enumerate(teal.tobytes()) if v}
    while left:
        piece = [left.pop()]
        for x, y in piece:
            for other in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 1, y + 1), (x - 1, y - 1), (x + 1, y - 1), (x - 1, y + 1)):
                if other in left:
                    left.remove(other)
                    piece.append(other)
        long = max(max(p[i] for p in piece) - min(p[i] for p in piece) for i in (0, 1))
        # Anything short or heavy is the edge of a letter.
        if long < 40 or len(piece) > long * 14:
            for spot in piece:
                dots[spot] = 0
    line = teal.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    halo = teal.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(255, round(v * 1.7)))
    return ImageChops.multiply(ImageChops.lighter(line, halo), cut.getchannel('A'))


def build():
    GAME.mkdir(parents=True, exist_ok=True)
    board()
    _, clean, (first, second) = letters()
    box = min(first[0], second[0]), first[1], max(first[2], second[2]), second[3]
    # The title itself, and two masks of the same measure for the light that plays on it while it is at rest (entry.css).
    layers = [('title', clean, 1, {'quality': 90, 'alpha_quality': 95})]
    for name, mask in (('face', face(clean)), ('tracks', tracks(clean))):
        layers.append((name, Image.merge('RGBA', [Image.new('L', mask.size, 255)] * 3 + [mask]), .6, {'quality': 60, 'alpha_quality': 70}))
    for name, layer, scale, how in layers:
        for form, look, height in (('wide', beside(layer.crop(first), layer.crop(second), SPACE), 360), ('tall', layer.crop(box), 620)):
            size = round(look.width * height * scale / look.height), round(height * scale)
            path = GAME / f'{name}-{form}.webp'
            look.resize(size, Image.LANCZOS).save(path, method=6, **how)
            print(f'{path.relative_to(ROOT)}  {size[0]} x {size[1]}  {path.stat().st_size // 1024} KB')


def spans(cut):
    """From where to where each line of the title goes."""
    mask = cut.getchannel('A').point(lambda v: 255 if v > 127 else 0)
    rows = [mask.crop((0, y, cut.width, y + 1)).getbbox() is not None for y in range(cut.height)] + [False]
    starts = [y for y in range(cut.height) if rows[y] and not rows[y - 1]]
    return [(y, rows.index(False, y)) for y in starts]


def settle(cut, goal):
    """The scale and the shift that lay a second drawing of the letters best onto the first one."""
    small = 6
    size = (goal.width // small, goal.height // small)
    wanted, given = (picture.getchannel('A').resize(size, Image.BOX) for picture in (goal, cut))

    def miss(place):
        across, down, x, y = place
        moved = given.transform(size, Image.AFFINE, (1 / across, 0, -x / small / across, 0, 1 / down, -y / small / down), Image.BILINEAR)
        return sum(i * v for i, v in enumerate(ImageChops.difference(moved, wanted).histogram()))
    place, step = [1, 1, 0, 0], [.03, .03, 24, 24]
    best = miss(place)
    while step[0] > .003:
        better = False
        for i in range(4):
            for sign in (1, -1):
                other = place[:]
                other[i] += sign * step[i]
                value = miss(other)
                if value < best:
                    place, best, better = other, value, True
        if not better:
            step = [s / 2 for s in step]
    return place


def moved(cut, place):
    across, down, x, y = place
    return cut.transform(cut.size, Image.AFFINE, (1 / across, 0, -x / across, 0, 1 / down, -y / down), Image.BICUBIC)


def letters():
    """The two lines of large letters: those of TITLE, the untouched ones laid onto them, and the boxes of the untouched ones."""
    base = cut_key_green(Image.open(TITLE).convert('RGB'))
    base.paste((0, 0, 0, 0), (0, 0, base.width, spans(base)[-2][0]))
    clean = cut_key_green(Image.open(CLEAN).convert('RGB'))
    clean = moved(clean, settle(clean, base))
    boxes = []
    for top, bottom in spans(clean):
        left, _, right, _ = clean.crop((0, top, clean.width, bottom)).getchannel('A').point(lambda v: 255 if v > 127 else 0).getbbox()
        boxes.append((left, top, right, bottom))
    return base, clean, boxes


def lay(paths):
    """Every picture of the disturbance laid onto the title, with some room around for what flies off: side by side and one below the other."""
    base, _, [(l1, t1, r1, b1), (l2, t2, r2, b2)] = letters()
    aside, above, below = 210, 18, 34
    gap = round((b1 - t1) * SPACE)
    wide, tall, places = [], [], []
    for path in paths:
        if Path(path).resolve() == TITLE:
            cut, place = base, [1, 1, 0, 0]
        else:
            cut = cut_key_green(Image.open(path).convert('RGB'))
            place = settle(cut, base)
            cut = moved(cut, place)
        places.append(place)
        flat = Image.new('RGBA', (r1 - l1 + gap + r2 - l2 + 2 * aside, max(b1 - t1, b2 - t2) + above + below))
        flat.alpha_composite(cut.crop((l1 - aside, t1 - above, r1 + aside, min(b1 + below, t2 - 3))))
        flat.alpha_composite(cut.crop((l2 - aside, t2 - above, r2 + aside, b2 + below)), (r1 - l1 + gap, 0))
        wide.append(flat)
        tall.append(cut.crop((min(l1, l2) - aside, t1 - above, max(r1, r2) + aside, b2 + below)))
    return wide, tall, places, (max(b1 - t1, b2 - t2), b2 - t1)


def cuts(paths):
    wide, tall, places, heights = lay(paths)
    for path, (across, down, x, y) in zip(paths, places):
        print(f'{Path(path).name}: {across:.3f} x {down:.3f}, moved by {x:+.0f}, {y:+.0f}')
    for name, looks, high in (('cuts-wide', wide, heights[0]), ('cuts-tall', tall, heights[1])):
        size = (round(looks[0].width * .72), round(looks[0].height * .72))
        sheet = Image.new('RGBA', (size[0], size[1] * len(looks)))
        for i, look in enumerate(looks):
            sheet.paste(look.resize(size, Image.LANCZOS), (0, i * size[1]))
        path = GAME / f'{name}.webp'
        sheet.save(path, quality=80, alpha_quality=85, method=6)
        print(f'{path.relative_to(ROOT)}  {size[0]} x {size[1]} each  {path.stat().st_size // 1024} KB  height {looks[0].height / high:.4f} of the letters, {34 / high:.4f} below them, sides {looks[0].width} : {looks[0].height}')


def untouched(image, cut):
    """The title at rest: nothing loud is left of the noise, and the fine lines still run straight across the letters."""
    solid = cut.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    parts = cut.convert('RGB').split()
    high, low = (method(method(*parts[:2]), parts[2]) for method in (ImageChops.lighter, ImageChops.darker))
    loud = ImageChops.multiply(ImageChops.subtract(high, low).point(lambda v: 255 if v > 120 else 0), solid)
    share = loud.histogram()[255] / max(1, solid.histogram()[255])
    report(share <= .02, f'bright cyan and red left over: {share:.1%} of the letters, at most 2%')
    face = ImageChops.multiply(low.point(lambda v: 255 if v > 90 else 0), solid).filter(ImageFilter.MinFilter(9))
    grey = image.convert('L')
    down, across = (ImageStat.Stat(ImageChops.difference(grey, ImageChops.offset(grey, *step)), face).mean[0] for step in ((0, 3), (3, 0)))
    report(down >= 12 and down >= 3 * across, f'fine lines across the letters: {down:.0f} from row to row, {across:.0f} along a row (wanted: at least 12, and three times as much)')


def disturbance(path):
    image = Image.open(path).convert('RGB')
    wide, tall = image.size
    report(1.4 <= wide / tall <= 1.6 and wide >= 1400, f'size: {wide} x {tall}, wanted 3:2 and at least 1400 wide')
    cut = cut_key_green(image.copy())
    if not common(image, cut, 'green', (0, 255, 0), .01):
        return
    alpha = cut.getchannel('A').histogram()
    veil = sum(alpha[20:235]) / max(1, sum(alpha[235:]))
    report(veil <= .12, f'soft or half-transparent parts: {veil:.0%} of the solid ones, at most 12% (no glow, no shadow)')
    if path.stem.endswith('-clean'):
        untouched(image, cut)
    flat, high, [(across, down, x, y)], heights = lay([path])
    report(max(abs(across - 1), abs(down - 1)) <= .05, f'size of the letters: {across:.1%} x {down:.1%} of the title, 95% to 105%')
    # The middle of the picture, so that a letter that is a little larger does not count as moved.
    x, y = x + (across - 1) * wide / 2, y + (down - 1) * tall / 2
    report(max(abs(x), abs(y)) <= 36, f'place of the letters: {x:+.0f}, {y:+.0f} away from the title, at most 36 either way')
    ground = Image.open(GUIDE / 'place-wide.png').convert('RGB')
    size = 112 * flat[0].height / heights[0]
    shown = flat[0].resize((round(flat[0].width * size / flat[0].height), round(size)), Image.LANCZOS)
    ground.paste(shown, ((ground.width - shown.width) // 2, 92), shown)
    ground.save(OUT / f'check-{path.stem}.png')
    print(f'     look at it in the game: output/work/character-look/check-{path.stem}.png')


def title(path):
    image = Image.open(path).convert('RGB')
    wide, tall = image.size
    report(1.4 <= wide / tall <= 1.6 and wide >= 1400, f'size: {wide} x {tall}, wanted 3:2 and at least 1400 wide')
    sketch = GUIDE / f'cyber-{path.stem[7:8]}.png' if path.stem.startswith('title-2') else None
    cut = (cut_key_green if sketch else cut_magenta)(image.copy())
    mask = common(image, cut, *(('green', (0, 255, 0)) if sketch else ('magenta', (255, 0, 255))))
    if not mask:
        return
    left, top, right, bottom = mask.getbbox()
    if sketch:
        report((bottom - top) / tall >= .8, f'it fills {(bottom - top) / tall:.0%} of the height, at least 80%')
    else:
        report((right - left) / wide >= .75, f'it fills {(right - left) / wide:.0%} of the width, at least 75%')
    # The game sets the lines side by side on wide screens, so they have to come apart.
    rows = [mask.crop((0, y, wide, y + 1)).getbbox() is not None for y in range(top, bottom)]
    lines = sum(1 for i, full in enumerate(rows) if full and (i == 0 or not rows[i - 1]))
    report(lines == 3, f'rows with clear background between them: {lines}, wanted 3')
    alpha = cut.getchannel('A').histogram()
    veil = sum(alpha[20:235]) / max(1, sum(alpha[235:]))
    report(veil <= .12, f'soft or half-transparent parts: {veil:.0%} of the solid ones, at most 12% (no glow, no shadow)')
    if sketch and lines == 3:
        # The letters keep the width of the typeface: each large line is as wide for its height as in the sketch.
        drawn = cut_key_green(Image.open(sketch).convert('RGB'))
        solid = drawn.getchannel('A').point(lambda v: 255 if v > 127 else 0)
        wanted = bands(drawn, [solid.crop((0, y, solid.width, y + 1)).getbbox() is not None for y in range(solid.height)], 0)
        for name, one, other in list(zip(('2030 현대문학사', '데이터', '점령전'), bands(cut, rows, top), wanted))[1:]:
            off = one.width / one.height / (other.width / other.height) - 1
            report(abs(off) <= .1, f'{name}: {off:+.0%} wider for its height than in the sketch, 10% either way')
    looks = {'place-tall': cut.crop((left, top, right, bottom))}
    if lines == 3:
        looks['place-wide'] = side_by_side(bands(cut, rows, top), bool(sketch))
    sheet = Image.new('RGB', (1366 + 20 + 355, 768), (24, 28, 34))
    for name, x, width, height, y in ((('place-wide', 0, 680, 196, 14), ('place-tall', 1386, 300, 172, 44)) if sketch else (('place-wide', 0, 720, 158, 18), ('place-tall', 1386, 316, 168, 44))):
        ground = Image.open(GUIDE / f'{name}.png').convert('RGB')
        ground = ground.resize((round(ground.width * 768 / ground.height), 768), Image.LANCZOS)
        shown = looks.get(name, looks['place-tall'])
        size = min(width / shown.width, height / shown.height)
        shown = shown.resize((round(shown.width * size), round(shown.height * size)), Image.LANCZOS)
        if sketch:  # The light round the letters comes from the game.
            light = Image.new('RGB', ground.size)
            light.paste(shown, ((ground.width - shown.width) // 2, y), shown)
            light = light.filter(ImageFilter.GaussianBlur(12)).point(lambda v: round(v * .8))
            ground = ImageChops.screen(ground, light)
        ground.paste(shown, ((ground.width - shown.width) // 2, y), shown)
        sheet.paste(ground, (x, 0))
    sheet.save(OUT / f'check-{path.stem}.png')
    print(f'     look at it in the game: output/work/character-look/check-{path.stem}.png')
    print('     read it letter by letter yourself: 2030 / 현 대 문 학 사 / 데 이 터 점 령 전')


if __name__ == '__main__':
    if sys.argv[1:] == ['--build']:
        sys.exit(build())
    if sys.argv[1:2] == ['--cuts']:
        sys.exit(cuts(sys.argv[2:]))
    OUT.mkdir(parents=True, exist_ok=True)
    fine = bool(sys.argv[1:])
    for name in sys.argv[1:]:
        path, good = Path(name).resolve(), True
        (disturbance if '-cut' in path.stem or path.stem.endswith('-clean') else title if path.stem.startswith('title') else spanner)(path)
        print(('PASS  ' if good else 'FAIL  ') + path.name)
        fine &= good
    sys.exit(0 if fine else 1)
