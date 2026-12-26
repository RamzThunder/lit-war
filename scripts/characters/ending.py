#!/usr/bin/env python3
"""Check the pictures for the end of the game: one character from the hair to the thighs, in portrait format.

    python3 scripts/characters/ending.py assets/characters/v2/34-guardian-end-win-a.png

Prints one line for every measure, writes a picture of how it would look on a laptop and on a phone, and ends with
exit code 1 if anything is off. With --templates it draws the guides: the approved figure in the size it has to have.
With --build it cuts the approved pictures (PICTURES) out for the game, into src/shared/endings/.
See docs/archive/art-orders/ART-ORDER-RESULT.md. (needs Pillow)
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

sys.dont_write_bytecode = True
from assemble import ROOT, SOURCE, coat, cut_green
from cutin import MODEL, OUT, figure_mask, strays

# The pictures the game shows, for example 'guardian-win': '34-guardian-end-win-a'.
PICTURES = {
    'guardian-win': '34-guardian-end-win-i', 'luddite-win': '35-luddite-end-win-a',
    'guardian-lose': '36-guardian-end-lose-f', 'luddite-lose': '37-luddite-end-lose-c',
    'guardian-draw': '38-guardian-end-draw-d', 'luddite-draw': '39-luddite-end-draw-a',
    'luddite-draw-tv': '39-luddite-end-draw-b',  # Looks to the left: on the TV the Guardian stands there.
    'guardian-wait': '40-guardian-end-wait-d', 'luddite-wait': '41-luddite-end-wait-a',
}
GAME = ROOT / 'src/shared/endings'
CANVAS, ZOOM, TOP = (1024, 1536), 2.72, 90
BANDS = {'guardian': ((47, 134, 228), (13, 42, 80)), 'luddite': ((216, 69, 47), (61, 14, 8))}  # Above and below.
STORY = .6  # On a phone only this much of the picture shows, from the top.


def templates():
    for team, name in MODEL.items():
        image = cut_green(Image.open(SOURCE / name).convert('RGB'))
        front = image.crop((0, 0, image.width // 3, image.height))
        left, top, right, _ = figure_mask(front).getbbox()
        part = front.crop((left, top, right, top + round((CANVAS[1] - TOP) / ZOOM)))
        part = part.resize((round(part.width * ZOOM), CANVAS[1] - TOP), Image.LANCZOS)
        guide = Image.new('RGBA', CANVAS, (0, 255, 0, 255))
        guide.alpha_composite(part, ((CANVAS[0] - part.width) // 2, TOP))
        path = SOURCE / f'guide/end-{team}.png'
        guide.convert('RGB').save(path)
        print(path.relative_to(ROOT))


def screen(cut, team, moment, wide, tall):
    """The screen as src/prototype/ui/ending.css lays it out, without its words."""
    upright, image = tall > wide, Image.new('RGB', (wide, tall), (9, 13, 18))
    band = Image.new('RGB', (1, tall))
    high, low = BANDS[team]
    deep = round(tall * .39) if upright else tall
    for y in range(tall):
        part = min(1, y / deep)
        band.putpixel((0, y), tuple(round(a + (b - a) * part) for a, b in zip(high, low)))
    shape, mirrored = Image.new('L', (wide, tall), 0), moment == 'wait' and team == 'luddite'
    edge = [(0, 0), (wide, 0), (wide, deep * .86), (0, deep)] if upright else [(0, 0), (wide * .47, 0), (wide * .34, tall), (0, tall)]
    if mirrored and not upright:
        edge = [(wide * .66, 0), (wide, 0), (wide, tall), (wide * .53, tall)]
    ImageDraw.Draw(shape).polygon(edge, fill=255)
    image.paste(band.resize((wide, tall)), (0, 0), shape)
    height = round(deep / STORY * .97) if upright else round(tall * .96)
    small = cut.resize((round(cut.width * height / cut.height), height), Image.LANCZOS)
    if upright:
        layer = Image.new('RGBA', (wide, tall), (0, 0, 0, 0))
        layer.paste(small, ((wide - small.width) // 2, round(deep * .03)))
        layer.putalpha(ImageChops.multiply(layer.getchannel('A'), shape))
        image.paste(layer, (0, 0), layer)
    else:
        middle = wide * (.79 if mirrored else .21)
        image.paste(small, (round(middle - small.width / 2), tall - height), small)
    return image


def build():
    GAME.mkdir(parents=True, exist_ok=True)
    for name, source in PICTURES.items():
        cut = cut_green(Image.open(SOURCE / f'{source}.png').convert('RGB'))
        path = GAME / f'{name}.webp'
        cut.save(path, quality=90, alpha_quality=95, method=6)
        print(f'{path.relative_to(ROOT)}  {cut.width} x {cut.height}  {path.stat().st_size // 1024} KB')


def check(path):
    _, team, _, moment = path.stem.split('-')[:4]
    image = Image.open(path).convert('RGB')
    red, green, blue = image.split()
    cut = cut_green(image.copy())
    mask = figure_mask(cut)
    wide, tall = image.size
    good = True

    def report(fine, text):
        nonlocal good
        good &= bool(fine)
        print(('ok   ' if fine else 'FAIL ') + text)

    report(.64 <= wide / tall <= .69 and wide >= 1000, f'size: {wide} x {tall}, wanted 2:3 upright and at least 1000 wide')
    box = mask.getbbox()
    if not box:
        report(False, 'no figure on a green background')
        return False
    left, top, right = box[0] / wide, box[1] / tall, 1 - box[2] / wide
    report(left >= .02, f'room on the left: {left:.0%} of the width, at least 2%')
    report(right >= .02, f'room on the right: {right:.0%} of the width, at least 2%')
    report(.015 <= top <= .12, f'room above: {top:.0%} of the height, 2% to 12%')
    foot = mask.crop((0, tall - 3, wide, tall - 2)).histogram()[255] / wide
    report(foot >= .25, f'the body runs out of the bottom edge: {foot:.0%} of the width there, at least 25%')
    if team == 'guardian' and moment != 'lose':  # The coat falls straight in the original: 1.6 times. In the defeat it hangs over the arm.
        rows = [mask.crop((0, y, wide, y + 1)).getbbox() for y in range(int(tall * .55), int(tall * .78), 4)]
        belt = min(row[2] - row[0] for row in rows if row)
        hem = mask.crop((0, tall - 3, wide, tall - 2)).getbbox()
        flare = (hem[2] - hem[0]) / belt if hem else 9
        report(flare <= 1.8, f'hem of the coat: {flare:.2f} times as wide as the belt, at most 1.80 (a straight coat, not a skirt)')
    loose = strays(mask)
    report(loose <= .01, f'things apart from the figure: {loose:.1%} of it, at most 1%')
    inner = mask.filter(ImageFilter.MinFilter(9))
    spill = ImageChops.subtract(green, ImageChops.lighter(red, blue)).point(lambda v: 255 if v > 24 else 0)
    spill = ImageChops.multiply(spill, inner).histogram()[255] / max(1, inner.histogram()[255])
    report(spill <= .002, f'green on the figure: {spill:.2%}, at most 0.20%')
    model = cut_green(Image.open(SOURCE / MODEL[team]).convert('RGB'))
    wanted = coat(model, team)
    try:
        cloth = coat(cut, team)
        report(max(abs(a - b) for a, b in zip(cloth, wanted)) <= 18, f'colour of the coat: {cloth}, model {wanted}, 18 either way')
    except IndexError:
        report(False, f'colour of the coat: none of it found, model {wanted}')
    # Its own pose: not that of the guide, and not that of another end picture of this character.
    others = [SOURCE / f'guide/end-{team}.png', *(p for p in SOURCE.glob(f'*-{team}-end-*.png') if p.stem.split('-')[3] != moment)]
    small = image.resize((128, 192), Image.BOX)
    change, nearest = min((sum(ImageStat.Stat(ImageChops.difference(Image.open(p).convert('RGB').resize((128, 192), Image.BOX), small)).mean) / 3, p.name) for p in others)
    report(change >= 8, f'difference from {nearest}: {change:.0f}, at least 8 (it needs a pose of its own)')
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f'check-{path.stem}.png'
    sheet = Image.new('RGB', (1366 + 10 + 355, 768), (120, 124, 130))
    sheet.paste(screen(cut, team, moment, 1366, 768), (0, 0))
    sheet.paste(screen(cut, team, moment, 390, 844).resize((355, 768), Image.LANCZOS), (1376, 0))
    sheet.save(out)
    print(f'     look at it on a laptop and on a phone: {out.relative_to(ROOT)}')
    beside = Image.new('RGB', (1370, 1020), (255, 255, 255))
    for x, name in ((0, SOURCE / f'guide/end-{team}.png'), (690, path)):
        beside.paste(Image.open(name).convert('RGB').resize((680, 1020), Image.LANCZOS), (x, 0))
    out = OUT / f'check-{path.stem}-face.png'
    beside.save(out)
    print(f'     compare it with the original (left): {out.relative_to(ROOT)}')
    print(('PASS  ' if good else 'FAIL  ') + path.name)
    return good


if __name__ == '__main__':
    if sys.argv[1:] == ['--templates']:
        templates()
    elif sys.argv[1:] == ['--build']:
        build()
    else:
        sys.exit(0 if all([check(Path(p).resolve()) for p in sys.argv[1:]]) and sys.argv[1:] else 1)
