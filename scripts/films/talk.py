"""The story window: one wide pane at the foot of the picture for what the two people say to each other.

The pane stays for a whole exchange; only the name plate and the words change. The guardian speaks from the left,
the luddite from the right. Narration never uses it - that is what tells the two apart.
"""
import cv2, numpy as np
from PIL import Image, ImageDraw
from guardian import F, W, H, R, ss, over

TOP, Z = 650, 2                                     # layers start at this row; drawn at twice the size for smooth slants
X0, X1, Y0, Y1 = 110, W - 110, H - 226, H - 56
NAME = {'g': '보존관', 'l': '러다이트'}
LIT = {'g': (93, 176, 255), 'l': (255, 107, 88)}
PLATE = {'g': ((60, 147, 238), (23, 79, 156)), 'l': ((196, 48, 38), (94, 18, 18))}
PAUSE = 1.3                                         # a longer silence closes the pane


def emblem(who, height):
    a = np.asarray(Image.open(R + 'concept/logos/' + {'g': 'guardian', 'l': 'luddite'}[who] + '-logo.png').convert('RGBA')).astype(np.float32)
    k = a[..., 3] / 255 if a[..., 3].min() < 20 else np.clip((255 - a[..., 1]) / 235, 0, 1)
    if who == 'g':
        k = k * np.clip((a[..., :3].min(-1) - 90) / 70, 0, 1)      # only the light lines of the hexagon
    ys, xs = np.where(k > .3)
    m = Image.fromarray((k[ys.min():ys.max() + 1, xs.min():xs.max() + 1] * 255).astype(np.uint8))
    m = m.resize((round(m.width * height / m.height), height), Image.LANCZOS)
    im = Image.new('RGBA', m.size, (255, 255, 255, 0))
    im.putalpha(m)
    return im


def sheet(draw):
    im = Image.new('RGBA', (W * Z, (H - TOP) * Z), (0, 0, 0, 0))
    draw(im)
    a = np.asarray(im.resize((W, H - TOP), Image.LANCZOS))
    return a[..., 2::-1].astype(np.float32), a[..., 3].astype(np.float32) / 255


def shape(im, points, first, last=None):
    """a filled polygon, flat or running from one colour to another"""
    points = [(round(x * Z), round((y - TOP) * Z)) for x, y in points]
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).polygon(points, fill=(first[3] if len(first) == 4 else 255))
    xs = [x for x, _ in points]
    t = np.clip((np.arange(im.width) - min(xs)) / max(1, max(xs) - min(xs)), 0, 1)[None, :, None]
    c = np.array(first[:3]) * (1 - t) + np.array((last or first)[:3]) * t
    lay = Image.fromarray(c.repeat(im.height, 0).astype(np.uint8)).convert('RGBA')
    lay.putalpha(m)
    im.alpha_composite(lay)


def pane(im):
    shape(im, [(X0, Y0), (X1, Y0), (X1, Y1 - 26), (X1 - 26, Y1), (X0 + 26, Y1), (X0, Y1 - 26)], (12, 17, 28, 214))


def line(who, words):
    left = who == 'g'

    def draw(im):
        shape(im, [(X0, Y0), (X1, Y0), (X1, Y0 + 4), (X0, Y0 + 4)], LIT[who])
        face, words_face = F('R', 38 * Z), F('r', 66 * Z)
        width = face.getlength(NAME[who]) / Z + 146
        x, y = (X0 + 36 if left else X1 - 36 - width), Y0 - 34
        shape(im, [(x + 12, y), (x + width, y), (x + width - 12, y + 66), (x, y + 66)], *PLATE[who])
        mark = emblem(who, 46 * Z)
        im.alpha_composite(mark, (round((x + 30) * Z), round((y + 33 - TOP) * Z - mark.height / 2)))
        d = ImageDraw.Draw(im)
        d.text(((x + 92) * Z, (y + 33 - TOP) * Z), NAME[who], font=face, fill=(255, 255, 255), anchor='lm')
        d.text(((X0 + 64 if left else X1 - 64) * Z, ((Y0 + Y1) / 2 + 11 - TOP) * Z), words.strip('"'), font=words_face,
               fill=(250, 248, 242), anchor='lm' if left else 'rm')
    return sheet(draw)


class Talk:
    def __init__(self, lines):
        """lines: (from, to, speaker, words), in seconds of the scene"""
        self.pane, self.turns = sheet(pane), []
        for a, b, who, words in lines:
            if self.turns and a - self.turns[-1][-1][1] <= PAUSE:
                self.turns[-1][-1][1] = a             # what was said stays until the answer comes
                self.turns[-1].append([a, b, line(who, words)])
            else:
                self.turns.append([[a, b, line(who, words)]])

    def draw(self, im, t):
        for turn in self.turns:
            start, end = turn[0][0], turn[-1][1]
            if start < t < end:
                k = ss(start, start + .18, t) * (1 - ss(end - .18, end, t))
                over(im, self.pane, k, 0, TOP)
                for a, b, words in turn:
                    if a <= t < b:
                        over(im, words, k * ss(a - .02, a + .1, t), 0, TOP)
        return im
