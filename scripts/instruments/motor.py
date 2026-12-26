"""Cuts the turning gear out of the painted motor, tooth by tooth, and clears the place behind it.

python3 scripts/instruments/motor.py
assets/minigames/17-motor-hd.png -> src/prototype/assets/instruments/motor-gear.webp, motor-behind.webp
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src/prototype/assets/instruments'
art = Image.open(ROOT / 'assets/minigames/17-motor-hd.png').convert('RGB')
px = art.load()

# The gear in the painting is an ellipse; everything below is measured on its unit circle, in degrees.
CX, CY, RX, RY = 715.5, 725, 130.5, 135.5
ROOT_R, BASE, TOP = .888, 2.15, 1.3  # where the teeth stand, half their width there and at the tip
SEEN = [6.5, 15.4, 24.8, 33.9, 42.7, 51.2, 59.6, 119.8, 127.9, 136, 144.1, 152.5, 161.6, 170.6, 179.1, 187.6, 195.8, 207.3, 216.5, 225.6,
        234.9, 244, 253.4, 262.3, 270, 277.6, 285.5, 294.3, 302.8, 311, 319.9, 329, 338, 347.1, 357]
TIP = {136: 1.02, 144.1: 1.015, 152.5: 1.01, 127.9: 1.01, 119.8: 1.01, 294.3: 1.01, 302.8: 1.01, 311: 1.01}
# The bracket hides the lowest teeth and shades the ones beside it. These come from the upper side, turned by BORROW.
HIDDEN, BORROW = (55.4, 123.2), 184.3
BORROWED = [a for a in SEEN if HIDDEN[0] < a - BORROW < HIDDEN[1]]


def at(x, y):
    x0, y0 = int(x), int(y)
    fx, fy = x - x0, y - y0
    a, b, c, d = px[x0, y0], px[x0 + 1, y0], px[x0, y0 + 1], px[x0 + 1, y0 + 1]
    return [a[i] * (1 - fx) * (1 - fy) + b[i] * fx * (1 - fy) + c[i] * (1 - fx) * fy + d[i] * fx * fy for i in range(3)]


def lean(r):
    """The nearer a part stands to the painter, the further its middle lies to the right."""
    if r > .7:
        return 0, 0
    if r > .56:
        return 2 * (.7 - r) / .14, -2 * (.7 - r) / .14
    return (2, -2) if r > .4 else (2 + 3.5 * min(1, (.4 - r) / .06), -2 + 2 * min(1, (.4 - r) / .06))


def polar(r, degrees):
    t, (x, y) = math.radians(degrees), lean(r)
    return at(CX + x + RX * r * math.cos(t), CY + y + RY * r * math.sin(t))


def mix(a, b, t):
    return [p + (q - p) * t for p, q in zip(a, b)]


# The gear, laid flat on a round picture.
HALF, SCALE = 280, 280 / 1.04
gear = Image.new('RGB', (HALF * 2, HALF * 2))
out = gear.load()
for y in range(HALF * 2):
    for x in range(HALF * 2):
        dx, dy = (x + .5 - HALF) / SCALE, (y + .5 - HALF) / SCALE
        r, a = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx)) % 360
        if r > 1.05:
            continue
        own = polar(r, a)
        # The bracket covers the lower half: inside the rim it is filled from the upper half, the rim and its teeth from BORROW.
        edge = 8 if r < .66 else 20
        inside = min(1, max(0, min(a - edge, 180 - edge - a) / 3)) if r > .24 else 0
        beside = min(1, max(0, min(a - HIDDEN[0], HIDDEN[1] - a) / 1.2 + .5))
        rim = min(1, max(0, (r - .8) / .05))
        if inside and rim < 1:
            own = mix(own, mix(own, polar(r, a + 180), inside), 1 - rim)
        if beside and rim:
            own = mix(own, polar(r, a + BORROW), beside * rim)
        out[x, y] = tuple(round(v) for v in own)

mask = Image.new('L', (HALF * 8, HALF * 8), 0)
pen = ImageDraw.Draw(mask)
spot = lambda r, a: (4 * (HALF + SCALE * r * math.cos(math.radians(a))), 4 * (HALF + SCALE * r * math.sin(math.radians(a))))
pen.ellipse((*(4 * (HALF - SCALE * ROOT_R),) * 2, *(4 * (HALF + SCALE * ROOT_R),) * 2), fill=255)
for a, middle in [(a, a) for a in SEEN if not HIDDEN[0] < a < HIDDEN[1]] + [(a, a - BORROW) for a in BORROWED]:
    tip = TIP.get(a, 1.0)
    pen.polygon([spot(.86, middle - BASE), spot(ROOT_R, middle - BASE), spot(tip - .02, middle - TOP - .1), spot(tip, middle - TOP + .35), spot(tip, middle + TOP - .35),
                 spot(tip - .02, middle + TOP + .1), spot(ROOT_R, middle + BASE), spot(.86, middle + BASE)], fill=255)
gear.putalpha(mask.resize(gear.size, Image.LANCZOS))
gear.save(OUT / 'motor-gear.webp', quality=88, method=6)

# What the gaps between the teeth look onto: the teeth are painted out with what stands on both sides of each.
box = (565, 572, 867, 878)
behind = art.crop(box)
out = behind.load()
for y in range(behind.height):
    for x in range(behind.width):
        dx, dy = (x + box[0] - CX) / RX, (y + box[1] - CY) / RY
        r, a = math.hypot(dx, dy), math.degrees(math.atan2(dy, dx)) % 360
        if not .8 < r < 1.05 or 66 < a < 109:
            continue
        reach = 3.1
        near = min(SEEN + [112.6], key=lambda t: abs((a - t + 180) % 360 - 180))
        off = (a - near + 180) % 360 - 180
        level = max(r, .925)
        if abs(off) < reach:
            left, right = (polar(level, near + side) for side in (-reach, reach))
            if near == 112.6:
                left = right
            elif near == 59.6:
                right = left
            out[x, y] = tuple(round(v) for v in mix(left, right, (off + reach) / (2 * reach)))
        elif r < .925:
            out[x, y] = tuple(round(v) for v in polar(level, a))
ring = Image.new('L', (behind.width * 4, behind.height * 4), 0)
ImageDraw.Draw(ring).ellipse([4 * v for v in (CX - box[0] - RX * 1.035, CY - box[1] - RY * 1.035, CX - box[0] + RX * 1.035, CY - box[1] + RY * 1.035)], fill=255)
behind.putalpha(ring.resize(behind.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)))
behind.save(OUT / 'motor-behind.webp', quality=86, method=6)
for name in ('gear', 'behind'):
    print(name, (OUT / f'motor-{name}.webp').stat().st_size)
