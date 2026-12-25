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
