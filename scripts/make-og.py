"""Write a 1200x630 JPG share image (Open Graph / LinkedIn / X) for every project,
cropped from the same cover the site uses. Run after changing a cover, then rebuild."""
import json, pathlib, subprocess
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
covers = json.loads(subprocess.run(['node', '--input-type=module', '-e',
  "import p from './data/projects.mjs'; const v=f=>/\\.mp4$/.test(f); const r=f=>f.replace(/^images\\//,'');"
  "console.log(JSON.stringify(p.map(x=>[x.slug, v(x.cover)?`assets/media/${r(x.cover)}.poster.webp`:(x.cover.startsWith('assets/')?x.cover.replace('.thumb.webp','.webp'):`assets/media/${r(x.cover)}.webp`)])))"],
  cwd=ROOT, capture_output=True, text=True, check=True).stdout)
out = ROOT / 'assets' / 'og'; out.mkdir(exist_ok=True)
for slug, src in covers:
    f = ROOT / src
    if not f.exists(): f = ROOT / src.replace('.webp', '.thumb.webp')
    if not f.exists(): print('skip', slug, src); continue
    im = Image.open(f).convert('RGB'); W, H = 1200, 630
    k = max(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    im.crop((x, y, x + W, y + H)).save(out / f'{slug}.jpg', 'JPEG', quality=84, optimize=True)
print('done')
