"""The idle motions as flip-books: which drawing stands in which cell of a sheet, templates and checks.

15/16-...-idle-front hold the key poses, numbered 1 to 11. Every motion has a sheet of its own (4 x 3), in which
the approved key poses stand and the cells between them are to be drawn. See docs/archive/art-orders/ART-ORDER-IDLE.md.
"""
from PIL import Image, ImageChops

# team, file, and for each of the twelve cells the key pose that stands in the template (0 is the model): a
# negative number is only a start, to be redrawn; the others stay. `play`: cell and milliseconds, 0 stands.
# `covered`: cells in which hands or a hood hide how wide the head is.
MOTIONS = {
    'stretch': dict(team='guardian', file='17-guardian-idle-stretch', covered=(3, 4, 5, 6, 7, 8), cells=(None, -1, 1, -2, 2, -2, 3, -1, -4, 4, -4, 0),
                    play=[(0, 300), (1, 90), (2, 90), (3, 100), (4, 90), (5, 650), (6, 110), (7, 650), (6, 110), (5, 350), (8, 90), (9, 90), (10, 750), (11, 140), (0, 700)]),
    'read': dict(team='guardian', file='18-guardian-idle-read', covered=(), cells=(None, None, -6, -7, 6, -6, -7, 7, -7, -8, None, 0),
                 play=[(0, 300), (1, 90), (2, 300), (3, 100), (4, 110), (5, 1000), (6, 180), (5, 900), (7, 90), (8, 650), (9, 110), (10, 450), (2, 120), (11, 110), (0, 700)]),
    'card': dict(team='guardian', file='19-guardian-idle-card', covered=(5, 6, 7), cells=(None, -9, 9, -9, -10, 10, -10, -11, 11, -11, None, 0),
                 play=[(0, 300), (1, 90), (2, 110), (3, 1000), (4, 100), (5, 100), (6, 450), (7, 300), (6, 300), (7, 250), (5, 90), (8, 100), (9, 650), (10, 100), (11, 110), (0, 700)]),
    'lookout': dict(team='luddite', file='20-luddite-idle-lookout', covered=(2, 3, 4, 5, 6, 7, 8, 9, 10), cells=(None, 1, -1, -2, -2, 2, -2, 3, -4, 4, None, 0),
                    play=[(0, 300), (1, 90), (2, 100), (3, 90), (4, 150), (5, 100), (6, 850), (7, 110), (8, 850), (7, 110), (4, 120), (9, 100), (10, 350), (11, 110), (0, 700)]),
    'bag': dict(team='luddite', file='21-luddite-idle-bag', covered=(), cells=(None, -5, 5, -6, -6, 6, -7, 7, -7, -8, 8, 0),
                play=[(0, 300), (1, 100), (2, 100), (3, 180), (4, 110), (5, 110), (6, 450), (7, 110), (8, 1500), (9, 110), (6, 120), (5, 100), (10, 110), (11, 500), (2, 110), (1, 100), (0, 700)]),
    'spanner': dict(team='luddite', file='22-luddite-idle-spanner', covered=(), cells=(None, -9, -9, 9, -9, -10, 10, -10, 11, -11, None, 0),
                    play=[(0, 300), (1, 100), (2, 110), (3, 100), (4, 250)] + [(5, 90), (6, 70), (7, 130), (8, 70)] * 3 + [(9, 850), (10, 120), (1, 110), (11, 110), (0, 700)]),
}
KEYS = {'guardian': '15-guardian-idle-front', 'luddite': '16-luddite-idle-front'}


def template(motion, stand, keys, cell, place):
    """A sheet with the key poses in their cells; `cell(image, n)` cuts and `place(sheet, n, figure)` puts one."""
    sheet = stand.copy()
    for number, key in enumerate(MOTIONS[motion]['cells'], 1):
        if key:
            place(sheet, number, cell(keys, abs(key)))
    return sheet


def kept(motion):
    """The cells that hold an approved drawing."""
    return [n for n, key in enumerate(MOTIONS[motion]['cells'], 1) if key is not None and key >= 0]
