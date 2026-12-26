#!/usr/bin/env python3
"""The pictures of the repair window: seven paintings from assets/map/repair/, cut to what the game shows.

    python3 scripts/map/repair.py

Both pictures of a pair are cut by the same box, because one takes the place of the other. src/prototype/ui/repair.css
places everything in dots of the doorway and the terminal, 1536 wide. See docs/archive/art-orders/ART-ORDER-REPAIR.md. (needs Pillow)
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
FROM, TO = ROOT / 'assets/map/repair', ROOT / 'src/prototype/assets/repair'
# name: (box in the painting, width in the game, quality)
CUTS = {
    'doorway': (None, 1536, 80), 'terminal-broken': (None, 1536, 80), 'terminal-fixed': (None, 1536, 80),
    'bar-shut': ((45, 326, 1492, 662), 1180, 84), 'bar-open': ((45, 326, 1492, 662), 1180, 84),
    'fuse-dead': ((145, 230, 1391, 790), 560, 84), 'fuse-live': ((145, 230, 1391, 790), 560, 84),
}


def build():
    TO.mkdir(parents=True, exist_ok=True)
    for name, (box, wide, quality) in CUTS.items():
        picture = Image.open(FROM / f'{name}.png')
        if box:
            picture = picture.crop(box)
            # What is left of the faint haze around a cut-out would be a grey edge in the game.
            picture.putalpha(picture.getchannel('A').point(lambda v: 0 if v < 24 else v))
        picture = picture.resize((wide, round(picture.height * wide / picture.width)), Image.LANCZOS)
        out = TO / f'{name}.webp'
        picture.save(out, quality=quality, method=6)
        print(f'{out.relative_to(ROOT)}: {picture.width} x {picture.height}, {out.stat().st_size // 1024} KB')


if __name__ == '__main__':
    build()
