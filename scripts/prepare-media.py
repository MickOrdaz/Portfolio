"""Builds the web-sized media the portfolio pages use.

Originals stay in images/ (videos are used as they are). For every image this writes a
1600px-wide WebP and a 720px thumbnail; for every video it writes a poster frame.
New studio games are copied in from the Critical Slash website repo (set CS_REPO below).
Run:  python scripts/prepare-media.py      (safe to rerun, unchanged files are skipped)
"""
import os, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'images'
OUT = ROOT / 'assets' / 'media'
CS_REPO = Path(os.environ.get('CS_REPO', r'E:\GitRepos\CriticalSlash_Website'))
SKIP = {'preview.png', 'mick_pp2.png'}

def stale(src: Path, dst: Path) -> bool:
    return not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime

def save_webp(im: Image.Image, dst: Path, width: int, quality: int):
    dst.parent.mkdir(parents=True, exist_ok=True)
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB').save(dst, 'WEBP', quality=quality, method=6)

def do_image(src: Path, rel: Path):
    big, thumb = OUT / (str(rel) + '.webp'), OUT / (str(rel) + '.thumb.webp')
    if not (stale(src, big) or stale(src, thumb)):
        return 0
    with Image.open(src) as im:
        im.load()
        save_webp(im, big, 1600, 82)
        save_webp(im, thumb, 720, 80)
    return 1

def frame_at(src: Path, t: float, tmp: Path) -> Image.Image:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(t), '-i', str(src), '-frames:v', '1', str(tmp)], check=True)
    with Image.open(tmp) as im:
        im.load()
        return im.copy()

def do_video(src: Path, rel: Path):
    poster = OUT / (str(rel) + '.poster.webp')
    if not stale(src, poster):
        return 0
    poster.parent.mkdir(parents=True, exist_ok=True)
    tmp = poster.with_suffix('.png')
    best, best_luma = None, -1.0
    for t in (0.8, 2.0, 3.5, 5.0):  # first frame that is not near-black; else the brightest tried
        try:
            im = frame_at(src, t, tmp)
        except subprocess.CalledProcessError:
            continue
        luma = ImageStat.Stat(im.convert('L')).mean[0]
        if luma > best_luma:
            best, best_luma = im, luma
        if luma >= 45:
            break
    save_webp(best, poster, 960, 78)
    if tmp.exists():
        tmp.unlink()
    return 1

made = 0
for path in sorted(SRC.rglob('*')):
    if not path.is_file() or path.name in SKIP:
        continue
    rel = path.relative_to(SRC)
    if path.suffix.lower() in ('.png', '.jpg', '.jpeg'):
        made += do_image(path, rel)
    elif path.suffix.lower() == '.mp4':
        made += do_video(path, rel)
print(f'portfolio media: {made} new or updated')

# New studio games: copied from the Critical Slash website sources.
GAMES = {
    'heaven-crawler': ('HeavenCrawler', ['heaven_crawler_cover.png']),
    'web-plaza': ('WebPlaza', ['cover.webp'] + [f'shot_{i:02d}.webp' for i in (1, 2, 10, 11, 3, 4, 5, 7, 9)]),
    'bird-slasher': ('BirdSlasher', ['cover-burger-thief.webp', '01-snake-combo.png', '02_boss.png', '03-frost-heron.png', '04-spring-rush.png', '06-stormcaller-details.png', '07-main-menu.png']),
    'release-the-slimes': ('ReleaseTheSlimes', ['feature_graphic_1024x500.png'] + [f'shot_{i:02d}.webp' for i in range(1, 8)]),
    'downbound': ('Downbound', ['cover.webp'] + [f'shot_{i:02d}.webp' for i in range(1, 9)]),
    'sprinter-slayer': ('SprinterSlayer', ['sprinter_slayer_cover.png']),
}
copied = 0
for slug, (folder, files) in GAMES.items():
    for name in files:
        src = CS_REPO / 'src' / 'assets' / 'games' / folder / name
        if not src.exists():
            print('missing', src, file=sys.stderr)
            continue
        stem = Path(name).stem
        big, thumb = OUT / 'new' / slug / f'{stem}.webp', OUT / 'new' / slug / f'{stem}.thumb.webp'
        if not (stale(src, big) or stale(src, thumb)):
            continue
        with Image.open(src) as im:
            im.load()
            save_webp(im, big, 1600, 84)
            save_webp(im, thumb, 720, 80)
        copied += 1
print(f'studio games: {copied} new or updated')

# Small brand image for the studio cross-link.
brand = ROOT / 'assets' / 'sprites' / 'brand-mark.png'
if brand.exists() and brand.stat().st_size > 200_000:
    with Image.open(brand) as im:
        im.load()
        im.resize((256, 256), Image.LANCZOS).save(brand, optimize=True)
