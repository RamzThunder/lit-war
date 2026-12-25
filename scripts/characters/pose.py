"""Where the arms go in five steps of the guardian's side run, as lines to draw over the picture."""
from math import cos, radians, sin

NEAR, FAR = (255, 0, 200), (0, 200, 255)


def reach(start, angle, length):
    """The point `length` away; the angle is measured from straight down, forward."""
    return start[0] + length * sin(radians(angle)), start[1] + length * cos(radians(angle))


# The guardian's running sheet from the side (4 x 2, 05-guardian-run-side.png) is right but for the arms of
# five steps. For each of them: the near and the far shoulder in that picture, then for both arms the angles of
# the upper arm and of the forearm, forward of straight down.
REACH = 64  # Shoulder to elbow, and elbow to the middle of the fist, in that picture.
ARMS = {
    3: ((980, 140), (996, 138), (-8, 62), (4, 74)),
    4: ((1388, 134), (1362, 135), (16, 112), (-44, 26)),
    6: ((620, 666), (600, 664), (16, 112), (-46, 30)),
    7: ((992, 652), (1006, 650), (-8, 62), (4, 74)),
    8: ((1362, 644), (1384, 642), (-44, 26), (16, 112)),
}


def arms(number):
    """Shoulder, elbow and fist of the near and the far arm of a step, in the pixels of the picture."""
    near, far, near_angles, far_angles = ARMS[number]

    def points(shoulder, angles):
        elbow = reach(shoulder, angles[0], REACH)
        return [shoulder, elbow, reach(elbow, angles[1], REACH)]
    return points(near, near_angles), points(far, far_angles)


def draw_arms(canvas, width=5):
    for number in ARMS:
        for points, colour in zip(reversed(arms(number)), (FAR, NEAR)):
            canvas.line(points, fill=colour, width=width)
            for (x, y), size in zip(points, (width, width, width * 2)):
                canvas.ellipse((x - size, y - size, x + size, y + size), fill=colour)


# Running, seen from behind, in eight steps over the upper body of the model (4 x 2 cells, standing height 440).
# Everything is measured from the middle of the cell and up from the ground. The left side of the picture is the
# character's left. Steps 5 to 8 are 1 to 4 with the sides exchanged.
BACK_TOP = [406, 399, 410, 419]  # Top of the head: lowest when the weight sinks, highest in the air.
BACK_HEM = 132  # The hem of the flying coat, at the height of the knees.
TRACK = 17  # Each foot runs on its own line beside the spine.
FEET = [  # Height of the left and the right foot, and whether the sole faces the viewer.
    ((0, False), (92, True)), ((0, False), (106, True)), ((6, False), (58, False)), ((34, True), (26, False)),
]
BACK_SWING = [1, .75, 0, -.75]  # The left arm: 1 is farthest back, -1 farthest forward.


def back_step(number):
    """Top of the head, then for the left and the right side: foot (height, sole) and arm (points, hand shown)."""
    half, second = (number - 1) % 4, number > 4
    top, swing = BACK_TOP[half], BACK_SWING[half]
    feet = FEET[half][::-1] if second else FEET[half]

    def arm(side, back):
        shoulder, elbow = (side * 45, top - 88), (side * (66 + 6 * back), top - 146 + 16 * back)
        return [shoulder, elbow, (side * (62 - 2 * back), top - 196 + 6 * back)][:3 if back > .3 else 2]
    swing = -swing if second else swing
    return top, ((feet[0], arm(-1, swing)), (feet[1], arm(1, -swing)))


def draw_back(canvas, number, middle, ground, width=5):
    """Light blue for the left arm and leg, pink for the right ones. A ring is a sole, a dot a heel or a fist."""
    _, sides = back_step(number)
    at = lambda x, y: (middle + x, ground - y)
    for side, ((height, sole), arm), colour in zip((-1, 1), sides, (FAR, NEAR)):
        x, y = at(side * TRACK, height)
        canvas.line([at(side * TRACK, BACK_HEM), (x, y - 12)], fill=colour, width=width)
        if sole:
            canvas.ellipse((x - 11, y - 34, x + 11, y), fill=(0, 255, 0), outline=colour, width=width)
        else:
            canvas.ellipse((x - 10, y - 20, x + 10, y), fill=colour)
        points = [at(*p) for p in arm]
        canvas.line(points, fill=colour, width=width)
        for index, (px, py) in enumerate(points):
            size = width * 2 if index == 2 else width
            canvas.ellipse((px - size, py - size, px + size, py + size), fill=colour)
