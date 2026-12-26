"""Cuts the pieces of the wiring board out of the painted switchboard.

python3 scripts/instruments/switchboard.py
assets/minigames/24-switchboard-hd.png -> src/prototype/assets/instruments/board/*.webp
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src/prototype/assets/instruments/board'
OUT.mkdir(exist_ok=True)
art = Image.open(ROOT / 'assets/minigames/24-switchboard-hd.png').convert('RGB')
paper = Image.open(ROOT / 'src/prototype/assets/instruments/archive-sheet.webp').convert('RGB')


def save(image, name, quality=88):
    image.save(OUT / f'{name}.webp', quality=quality, method=6)
    print(name, image.size, (OUT / f'{name}.webp').stat().st_size)


def big(image, times):
    grown = image.resize((round(image.width * times), round(image.height * times)), Image.LANCZOS)
    return grown.filter(ImageFilter.UnsharpMask(times * .8, 70, 2)) if times > 1 else grown


def disc(cx, cy, r, times, soft=1.0):
    """A round piece with a clean edge."""
    pad = r + 2
    piece = big(art.crop((round(cx - pad), round(cy - pad), round(cx + pad), round(cy + pad))), times).convert('RGBA')
    mask = Image.new('L', (piece.width * 2, piece.height * 2), 0)
    mid, half = piece.width, r * times * 2
    ImageDraw.Draw(mask).ellipse((mid - half, mid - half, mid + half, mid + half), fill=255)
    piece.putalpha(mask.resize(piece.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft)))
    return piece


# The frame, to be stretched in nine: the upper corners of the painting, and the same ones upside down.
C, E = (88, 96), 220
corner = art.crop((72, 8, 72 + C[0], 8 + C[1])).convert('RGBA')
shape = Image.new('L', (C[0] * 4, C[1] * 4), 0)
ImageDraw.Draw(shape).polygon([(x * 4, y * 4) for x, y in ((0, 96), (0, 47), (2, 42), (7, 36), (32, 7), (38, 3), (47, 0), (88, 0), (88, 96))], fill=255)
top = art.crop((160, 8, 160 + E, 8 + C[1])).convert('RGBA')
left = art.crop((72, 104 + 30, 72 + C[0], 104 + 30 + E)).convert('RGBA')
frame = Image.new('RGBA', (C[0] * 2 + E, C[1] * 2 + E))
corner.putalpha(shape.resize(C, Image.LANCZOS))


def fade(size, solid, gone, across):
    """Opaque up to `solid`, clear from `gone`: the panel shows through."""
    line = Image.new('L', (size[0], 1) if across else (1, size[1]))
    for n in range(size[0] if across else size[1]):
        line.putpixel((n, 0) if across else (0, n), round(255 * min(1, max(0, (gone - n) / (gone - solid)))))
    return line.resize(size)


top.putalpha(fade(top.size, 36, 48, False))
left.putalpha(fade(left.size, 44, 56, True))
corner.putalpha(ImageChops.multiply(corner.getchannel('A'), ImageChops.lighter(ImageChops.lighter(fade(C, 36, 48, False), fade(C, 44, 56, True)), ImageOps.invert(Image.radial_gradient('L')).resize((190, 190)).crop((88, 82, 176, 178)).point(lambda v: min(255, max(0, (v - 118) * 6))))))
half = Image.new('RGBA', (frame.width, C[1] + E))
half.paste(corner, (0, 0))
half.paste(top, (C[0], 0))
half.paste(ImageOps.mirror(corner), (C[0] + E, 0))
half.paste(left, (0, C[1]))
half.paste(ImageOps.mirror(left), (C[0] + E, C[1]))
frame.paste(half, (0, 0))
low = ImageOps.flip(half.crop((0, 0, half.width, C[1])))
rgb = ImageEnhance.Brightness(low.convert('RGB')).enhance(.86)
rgb.putalpha(low.getchannel('A'))
frame.paste(rgb, (0, C[1] + E))
save(big(frame, 1.5), 'frame', 90)

# The panel: the steel of the desk in the tone the panel has between its sockets.
steel = art.crop((960, 300, 1520, 900))
want = art.crop((250, 60, 290, 120)).resize((1, 1), Image.BOX).getpixel((0, 0))
have = steel.resize((1, 1), Image.BOX).getpixel((0, 0))
steel = Image.merge('RGB', [band.point(lambda v, k=w / h: min(255, round(v * k))) for band, w, h in zip(steel.split(), want, have)])
wide = Image.new('RGB', (steel.width * 2, steel.height))
wide.paste(steel, (0, 0))
wide.paste(ImageOps.mirror(steel), (steel.width, 0))
save(wide, 'steel', 80)

save(disc(448.2, 134.6, 29.8, 3), 'socket')
plugged = disc(211.6, 134.6, 31.2, 3)
for y in range(plugged.height * 6 // 10, plugged.height):  # the red cord of the painting makes way for the drawn ones
    for x in range(plugged.width * 6 // 10, plugged.width):
        r, g, b, a = plugged.getpixel((x, y))
        if r > g * 1.22 and b > g * .66:
            plugged.putpixel((x, y), (r // 7, r // 9, r // 11, a))
save(plugged, 'plugged')
for name, x, y in (('off', 446.6, 80.6), ('amber', 331.2, 80.4), ('teal', 678.6, 80.4)):
    save(disc(x, y, 14.6, 4), f'lamp-{name}')

# The loose plug, tip up.
box = (376, 652, 422, 798)
plug = big(art.crop(box), 2).convert('RGBA')
mask = Image.new('L', (plug.width * 4, plug.height * 4), 0)
outline = [(388.4, 672), (388.6, 664), (391, 660), (394, 657.6), (397, 657), (400, 657.6), (403, 660), (405.4, 664), (405.6, 672), (405.6, 721.5), (411, 723), (414.6, 726), (415, 752), (418, 756), (418, 790), (414, 795), (397, 797.5), (381, 795), (377, 790), (377, 756), (380.4, 752), (380.6, 726), (384, 723), (388.4, 721.5)]
ImageDraw.Draw(mask).polygon([((x - box[0]) * 8, (y - box[1]) * 8) for x, y in outline], fill=255)
plug.putalpha(mask.resize(plug.size, Image.LANCZOS))
save(plug, 'plug')

# The name plate, larger than the painted ones: brass of the top bar round the paper of the archive.
W, H, R = 560, 180, 15
plate = Image.new('RGB', (W, H))
brass = ImageEnhance.Brightness(art.crop((170, 12, 730, 34))).enhance(1.25)
plate.paste(brass.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)), (0, 0))
plate.paste(brass.resize((W, R + 4), Image.LANCZOS), (0, 0))
plate.paste(ImageEnhance.Brightness(brass.resize((W, R + 4), Image.LANCZOS)).enhance(.78), (0, H - R - 4))
side = brass.rotate(90, expand=True).resize((R + 4, H), Image.LANCZOS)
plate.paste(side, (0, 0))
plate.paste(ImageEnhance.Brightness(side).enhance(.84), (W - R - 4, 0))
sheet = paper.crop((paper.width // 5, paper.height // 5, paper.width * 4 // 5, paper.height * 4 // 5)).resize((W - 2 * R, H - 2 * R), Image.LANCZOS)
tone = art.crop((425, 176, 470, 188)).resize((1, 1), Image.BOX).getpixel((0, 0))
mean = sheet.resize((1, 1), Image.BOX).getpixel((0, 0))
sheet = Image.merge('RGB', [band.point(lambda v, k=min(1.25, (t * .55 + 238 * .45) / m): min(255, round(v * k))) for band, t, m in zip(sheet.split(), tone, mean)])
shade = Image.new('L', sheet.size, 0)
ImageDraw.Draw(shade).rectangle((5, 7, sheet.width - 4, sheet.height - 3), fill=255)
shade = shade.filter(ImageFilter.GaussianBlur(6)).point(lambda v: 150 + v * 105 // 255)
plate.paste(ImageChops.multiply(sheet, Image.merge('RGB', [shade] * 3)), (R, R))
pen = ImageDraw.Draw(plate, 'RGBA')
pen.rounded_rectangle((0, 0, W - 1, H - 1), 9, outline=(38, 24, 8, 255), width=2)
pen.rounded_rectangle((2, 2, W - 3, H - 3), 8, outline=(255, 226, 150, 150), width=2)
pen.rectangle((R - 2, R - 2, W - R + 1, H - R + 1), outline=(46, 29, 10, 255), width=2)
pen.line((R, H - R + 2, W - R, H - R + 2), fill=(255, 226, 150, 120), width=1)
plate = plate.convert('RGBA')
cut = Image.new('L', (W * 2, H * 2), 0)
ImageDraw.Draw(cut).rounded_rectangle((0, 0, W * 2 - 1, H * 2 - 1), 18, fill=255)
plate.putalpha(cut.resize((W, H), Image.LANCZOS))
save(plate, 'label', 90)

lug = Image.new('RGBA', (44, 44))
pen = ImageDraw.Draw(lug)
pen.ellipse((0, 0, 43, 43), fill=(46, 29, 10, 255))
pen.ellipse((2, 2, 41, 41), fill=(160, 118, 56, 255))
screw = disc(123, 37, 9, 1.9, .6)
lug.alpha_composite(screw, ((44 - screw.width) // 2, (44 - screw.height) // 2))
save(lug, 'screw')
