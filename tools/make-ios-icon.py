"""Draws the iOS app icon from the same shapes as android/.../drawable/ic_fg.xml."""
from pathlib import Path
from PIL import Image, ImageDraw

SIZE, SS = 1024, 4
# the launcher icon shows the middle 72 of Android's 108-unit canvas
K = SIZE * SS / 72
img = Image.new('RGB', (SIZE * SS, SIZE * SS), '#14241B')
d = ImageDraw.Draw(img)
P = lambda p: ((p[0] - 18) * K, (p[1] - 18) * K)


def bez(*pts, n=200):
    out = []
    for i in range(n + 1):
        t, q = i / n, list(pts)
        while len(q) > 1:
            q = [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(q, q[1:])]
        out.append(q[0])
    return out


def leaf(a, b, colour):
    d.polygon([P(p) for p in bez(*a) + bez(*b)], fill=colour)


def stroke(points, width):
    r = width * K / 2
    for x, y in map(P, points):
        d.ellipse((x - r, y - r, x + r, y + r), fill='#FFFFFF')


leaf([(54, 58), (54, 42), (64, 31), (80, 30)], [(80, 30), (80, 47), (70, 58), (54, 58)], '#7FD99A')
leaf([(54, 58), (54, 46), (46, 38), (30, 37)], [(30, 37), (30, 50), (39, 58), (54, 58)], '#E8C46A')
stroke(bez((54, 74), (54, 52), n=600), 4)
stroke(bez((32, 76), (54, 68), (76, 76), n=900), 3.5)
stroke(bez((38, 82), (54, 77), (70, 82), n=900), 3.5)

out = Path(__file__).resolve().parent.parent / 'ios/PlantOps/Images.xcassets/AppIcon.appiconset'
img.resize((SIZE, SIZE), Image.LANCZOS).save(out / 'icon-1024.png')
(out / 'Contents.json').write_text('''{
  "images" : [
    { "filename" : "icon-1024.png", "idiom" : "universal", "platform" : "ios", "size" : "1024x1024" }
  ],
  "info" : { "author" : "xcode", "version" : 1 }
}
''')
