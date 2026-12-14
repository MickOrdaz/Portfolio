# Mick Ordaz — portfolio

Static site (no framework) in the Critical Slash visual style. Hosted on GitHub Pages under `/Portfolio/`, so every link is relative.

- `data/site.mjs` — homepage copy, hero reel, awards, experience, skills, contact.
- `data/projects.mjs` — the 22 projects (one case-study page each).
- `scripts/build.mjs` — generates `index.html`, `projects/*/index.html`, `sitemap.xml`, `llms.txt`.
- `scripts/prepare-media.py` — makes WebP images and video posters in `assets/media/` from `images/` (and copies new-game art from the Critical Slash repo; set `CS_REPO`).
- `scripts/make-og.py` — redraws the social-share card `assets/og/og.png`.
- `assets/css/site.css`, `assets/js/site.js` — styles and behaviour.

Update flow:

    python scripts/prepare-media.py   # only when images/videos change
    node scripts/build.mjs            # after editing anything in data/
    python -m http.server 8090        # preview at http://127.0.0.1:8090/

Instagram and YouTube embeds load only after a click. `images/` holds the original media and is also deployed; videos are served from there.
