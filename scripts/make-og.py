"""Draws the 1200x630 social-share card (assets/og/og.png) in the studio style.  Run: python scripts/make-og.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
PAPER, INK, PINK, BLUE, GREEN = (245, 243, 236), (23, 25, 27), (255, 0, 110), (7, 100, 237), (185, 237, 73)

def font(path, size):
    return ImageFont.truetype(str(ROOT / 'assets' / 'fonts' / path), size)

display, pixel = 'Blazma-Regular.ttf', 'LazyFoxPixel2.ttf'
img = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(img)

# sky band + stepped hills, like the site hero
for y in range(0, 360):
    t = y / 360
    d.line([(0, y), (W, y)], fill=(int(169 + (245 - 169) * t), int(220 + (243 - 220) * t), int(255 + (236 - 255) * t)))
for x in range(0, W, 40):
    d.rectangle([x, 560 - (x // 40 % 3) * 12, x + 40, H], fill=GREEN)
d.rectangle([0, 592, W, H], fill=INK)

# hard-shadow helper
def card(box, fill, outline=INK, shadow=8):
    x0, y0, x1, y1 = box
    d.rectangle([x0 + shadow, y0 + shadow + 2, x1 + shadow, y1 + shadow + 2], fill=INK)
    d.rectangle(box, fill=fill, outline=outline, width=4)

# right: framed key art
art = Image.open(ROOT / 'images' / 'Heaven_crawler_STEAM_3_MAIN.png').convert('RGB')
ax0, ay0, ax1, ay1 = 700, 96, 1140, 390
art = ImageOps.fit(art, (ax1 - ax0 + 16, ay1 - ay0 + 16), Image.LANCZOS, centering=(0.5, 0.35))
card((ax0 - 14, ay0 - 14, ax1 + 14, ay1 + 14), BLUE, shadow=12)
img.paste(art, (ax0 - 8, ay0 - 8))
d.text((ax0 - 6, ay1 + 50), 'HEAVEN CRAWLER', font=font(display, 30), fill=INK)
d.text((ax0 - 6, ay1 + 88), 'On Steam · Grand Prize 2025', font=font(pixel, 22), fill=INK)

# left: name + line
d.text((64, 70), 'GAME DEVELOPMENT ENGINEER', font=font(display, 26), fill=INK)
d.text((64, 108), 'MICK', font=font(display, 150), fill=INK)
d.text((64, 252), 'ORDAZ', font=font(display, 150), fill=PINK)
d.text((64, 424), 'Gameplay, enemy AI, procedural', font=font(pixel, 26), fill=INK)
d.text((64, 456), 'animation, engines and tools.', font=font(pixel, 26), fill=INK)

card((64, 506, 600, 562), GREEN, shadow=6)
d.text((84, 518), 'GRAND PRIZE · SUPERNOVA DEVS 2025', font=font(display, 26), fill=INK)

d.text((64, 600), 'mickordaz.github.io/Portfolio', font=font(pixel, 22), fill=PAPER)

out = ROOT / 'assets' / 'og'
out.mkdir(parents=True, exist_ok=True)
img.save(out / 'og.png', optimize=True)
print('wrote', out / 'og.png', img.size)
