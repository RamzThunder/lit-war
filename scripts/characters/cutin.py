#!/usr/bin/env python3
"""Check the cut-in pictures: one character from the chest up, sliding in when a special action happens.

    python3 scripts/characters/cutin.py assets/characters/v2/23-guardian-cut-attack.png

Prints one line for every measure, writes a picture of how it would look in the game, and ends with exit code 1
if anything is off. With --templates it draws the guides: the approved figure enlarged to the size of the cut-in.
With --build it cuts the approved pictures (PICTURES) out for the game, into src/shared/cutins/.
See docs/archive/art-orders/ART-ORDER-CUTIN-5.md. (needs Pillow)
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageStat

sys.dont_write_bytecode = True
from assemble import COATS, ROOT, SOURCE, coat, cut_green

MODEL = {'guardian': '01-guardian-model.png', 'luddite': '02-luddite-model.png'}
# The pictures the game shows. To change one, name its new drawing here and run --build again.
PICTURES = {
    'guardian-attack': '23-guardian-cut-attack-6-tone', 'guardian-hit': '24-guardian-cut-hit-2', 'guardian-win': '28-guardian-cut-win-2',
    'guardian-sabotage': '30-guardian-cut-sabotage-8a', 'guardian-trap': '31-guardian-cut-trap',
    'guardian-dodge': '33-guardian-cut-dodge',
    'guardian-taint': '42-guardian-cut-taint-n', 'guardian-taintwon': '44-guardian-cut-taintwon-g', 'guardian-taintlost': '45-guardian-cut-taintlost-a',
    'luddite-attack': '25-luddite-cut-attack-2', 'luddite-hit': '26-luddite-cut-hit-2', 'luddite-win': '27-luddite-cut-win',
    'luddite-sabotage': '29-luddite-cut-sabotage-9a', 'luddite-dodge': '32-luddite-cut-dodge',
    'luddite-taint': '43-luddite-cut-taint-a', 'luddite-taintwon': '46-luddite-cut-taintwon-d', 'luddite-taintlost': '47-luddite-cut-taintlost-a-logo',
}
# The upright pictures (docs/archive/art-orders/ART-ORDER-CONTAM-2.md) reach down to the thighs: the game shows them to here, like the others.
WAIST = {'guardian-taint': 1030, 'guardian-taintwon': 1030, 'luddite-taintwon': 870}
GAME = ROOT / 'src/shared/cutins'
CANVAS, ZOOM, TOP = (1536, 1024), 3.1, 70  # The guide: how much larger than the model, and where the hair begins.
# An attacker stands on the left of the screen and looks right, a victim the other way round. The pictures are
# never mirrored: that would turn the emblems and the strap.
LINES = {'attack': '침입 개시', 'hit': '침입당함', 'win': '침입 성공', 'trap': '함정 작동', 'dodge': '회피 성공',
         'sabotage': {'guardian': '통로 봉쇄', 'luddite': '장비 파괴'},
         # The window of the contaminated record (docs/archive/art-orders/ART-ORDER-CONTAM.md)
         'taint': {'guardian': '기록 정화', 'luddite': '미끼 심기'}, 'taintwon': {'guardian': '정화 성공', 'luddite': '미끼 성공'},
         'taintlost': {'guardian': '정화 실패', 'luddite': '미끼 실패'}}
COLOURS = {'guardian': ((14, 30, 54), (86, 170, 255)), 'luddite': ((48, 16, 16), (255, 92, 66))}  # Band and its edges.
OUT = ROOT / 'output/work/character-look'


def figure_mask(image):
    return image.getchannel('A').point(lambda v: 255 if v > 100 else 0)


def templates():
    for team, name in MODEL.items():
        image = cut_green(Image.open(SOURCE / name).convert('RGB'))
        front = image.crop((0, 0, image.width // 3, image.height))
        left, top, right, _ = figure_mask(front).getbbox()
        part = front.crop((left, top, right, top + round((CANVAS[1] - TOP) / ZOOM)))
        part = part.resize((round(part.width * ZOOM), CANVAS[1] - TOP), Image.LANCZOS)
        guide = Image.new('RGBA', CANVAS, (0, 255, 0, 255))
        guide.alpha_composite(part, ((CANVAS[0] - part.width) // 2, TOP))
        path = SOURCE / f'guide/cutin-{team}.png'
        guide.convert('RGB').save(path)
        print(path.relative_to(ROOT))


def strays(mask):
    """How much of the picture is not joined to the figure, as a part of the figure."""
    small = mask.resize((mask.width // 4, mask.height // 4), Image.BOX).point(lambda v: 255 if v > 60 else 0)
    whole = small.histogram()[255]
    row = small.crop((0, small.height - 2, small.width, small.height - 1)).getbbox()
    if not row:
        return 1
    for x in range(row[0], row[2]):
        if small.getpixel((x, small.height - 2)) == 255:
            ImageDraw.floodfill(small, (x, small.height - 2), 128)
    return small.histogram()[255] / whole


def preview(cut, team, moment, path):
    """The game's screen on a Chromebook, as src/shared/cutin.css lays it out: only the upper part of the picture
    shows, enlarged and leaning a little; the band cuts the rest off."""
    wide, tall, h = 1366, 768, 430
    foot, hit = tall - 20, moment == 'hit'
    at = lambda *shares: [(x * wide, foot - h + share * h) for x, share in zip((0, 1, 1, 0), shares)]
    if hit:
        band, inner, open_to = at(.499, .594, 1.005, .91), at(.513, .608, .991, .896), at(-1, -1, 1.005, .91)
    else:
        band, inner, open_to = at(.594, .499, .91, 1.005), at(.608, .513, .896, .991), at(-1, -1, .91, 1.005)
    screen = Image.new('RGBA', (wide, tall), (36, 50, 56, 255))
    draw = ImageDraw.Draw(screen)
    for x in range(0, wide, 96):
        draw.line((x, 0, x, tall), fill=(46, 62, 68, 255))
    for y in range(0, tall, 96):
        draw.line((0, y, wide, y), fill=(46, 62, 68, 255))
    dark, edge = COLOURS[team]
    draw.polygon(band, fill=edge + (255,))
    draw.polygon(inner, fill=dark + (255,))
    box = figure_mask(cut).getbbox()
    cut = cut.crop((max(0, box[0] - 2), 0, min(cut.width, box[2] + 2), cut.height))
    height = round(h * 1.34)
    small = cut.resize((round(cut.width * height / cut.height), height), Image.LANCZOS)
    layer = Image.new('RGBA', (wide, tall + h), (0, 0, 0, 0))
    left, top = (wide - 14 - small.width if hit else 14), foot - h + 4
    layer.paste(small, (left, top))
    layer = layer.rotate(-7 if hit else -5, Image.BICUBIC, center=(left + small.width / 2, top + height * .75))
    layer = layer.crop((0, 0, wide, tall))
    below = Image.new('L', (wide, tall), 0)
    ImageDraw.Draw(below).polygon(open_to, fill=255)
    layer.putalpha(ImageChops.multiply(layer.getchannel('A'), below))
    screen.alpha_composite(layer)
    try:
        font = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc', 84, index=6)
        line = LINES[moment] if isinstance(LINES[moment], str) else LINES[moment][team]
        x = left - 40 if hit else left + small.width + 40
        draw.text((x, foot - h * .2), line, font=font, fill=(255, 255, 255, 255), anchor='rm' if hit else 'lm')
    except OSError:
        pass  # Only the preview's words.
    screen.convert('RGB').save(path)


def build():
    """Cut to the figure from side to side only: the full height keeps the heads of all pictures the same size.
    Those of WAIST go from the hair to the waist: the page sizes and places them."""
    GAME.mkdir(parents=True, exist_ok=True)
    for name, source in PICTURES.items():
        cut = cut_green(Image.open(SOURCE / f'{source}.png').convert('RGB'))
        left, top, right, _ = figure_mask(cut).getbbox()
        high, low = (max(0, top - 2), WAIST[name]) if name in WAIST else (0, cut.height)
        cut = cut.crop((max(0, left - 2), high, min(cut.width, right + 2), low))
        path = GAME / f'{name}.webp'
        cut.save(path, quality=90, alpha_quality=95, method=6)
        print(f'{path.relative_to(ROOT)}  {cut.width} x {cut.height}  {path.stat().st_size // 1024} KB')


def check(path):
    team, moment = path.stem.split('-')[1], path.stem.split('-')[3]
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

    report(1.45 <= wide / tall <= 1.55 and wide >= 1200, f'size: {wide} x {tall}, wanted 3:2 and at least 1200 wide')
    box = mask.getbbox()
    if not box:
        report(False, 'no figure on a green background')
        return False
    left, top, right = box[0] / wide, box[1] / tall, 1 - box[2] / wide
    report(left >= .02, f'room on the left: {left:.0%} of the width, at least 2%')
    report(right >= .02, f'room on the right: {right:.0%} of the width, at least 2%')
    report(.02 <= top <= .15, f'room above: {top:.0%} of the height, 2% to 15%')
    foot = mask.crop((0, tall - 3, wide, tall - 2)).histogram()[255] / wide
    report(foot >= .3, f'the body runs out of the bottom edge: {foot:.0%} of the width there, at least 30%')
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
    # Its own pose: compared with the faces the game shows this character with at other moments.
    others = [SOURCE / f'{name}.png' for key, name in PICTURES.items() if key.startswith(team) and key != f'{team}-{moment}']
    changes = []
    for other in others:
        small = Image.open(other).convert('RGB').resize((192, 128), Image.BOX)
        changes.append((sum(ImageStat.Stat(ImageChops.difference(small, image.resize((192, 128), Image.BOX))).mean) / 3, other.name))
    change, nearest = min(changes)
    report(change >= 8, f'difference from {nearest}: {change:.0f}, at least 8 (it needs a pose of its own)')
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f'check-{path.stem}.png'
    preview(cut, team, moment, out)
    print(f'     look at it in the game: {out.relative_to(ROOT)}')
    # In the middle: the picture this one is to replace, or else the size of the head to keep to.
    now = SOURCE / f'{PICTURES.get(f"{team}-{moment}", PICTURES[f"{team}-win"])}.png'
    middle = now if now != path else SOURCE / f'{PICTURES[f"{team}-win"]}.png'
    beside = Image.new('RGB', (2720, 600), (255, 255, 255))
    for x, name in ((0, SOURCE / f'guide/cutin-{team}.png'), (910, middle), (1820, path)):
        beside.paste(Image.open(name).convert('RGB').resize((900, 600), Image.LANCZOS), (x, 0))
    out = OUT / f'check-{path.stem}-face.png'
    beside.save(out)
    print(f'     compare it with the original (left) and {middle.name} (middle): {out.relative_to(ROOT)}')
    print(('PASS  ' if good else 'FAIL  ') + path.name)
    return good


if __name__ == '__main__':
    if sys.argv[1:] == ['--templates']:
        templates()
    elif sys.argv[1:] == ['--build']:
        build()
    else:
        sys.exit(0 if all([check(Path(p).resolve()) for p in sys.argv[1:]]) and sys.argv[1:] else 1)
