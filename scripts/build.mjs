// Generates the static site: index.html, projects/<slug>/index.html, sitemap.xml and llms.txt.
// Content lives in data/site.mjs and data/projects.mjs. Run:  node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import projects from '../data/projects.mjs';
import { site, hero, proof, flagship, carousel, can, tech, shelves, recognition, about, experience, education, skills, contact } from '../data/site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enc = p => p.split('/').map(encodeURIComponent).join('/');
const slugs = new Set(projects.map(p => p.slug));
for (const x of [...carousel, ...can.flatMap(c => Array.isArray(c.slugs) ? c.slugs : []), ...shelves.flatMap(sh => sh.slugs)]) if (!slugs.has(x)) throw new Error(`data/site.mjs points at missing project ${x}`);
{ const shelved = new Set(shelves.flatMap(sh => sh.slugs)); const left = projects.filter(p => !shelved.has(p.slug)).map(p => p.slug); if (left.length) throw new Error(`Projects missing from shelves: ${left}`); }

/* ---------- media helpers ---------- */
const rel = src => src.replace(/^images\//, '');
const isVideo = src => /\.mp4$/i.test(src);
function derive(item) {
  if (isVideo(item.src)) return { type: 'video', src: item.src, poster: item.poster ?? `assets/media/${rel(item.src)}.poster.webp`, caption: item.caption };
  const fromImages = item.src.startsWith('images/');
  return { type: 'image', src: item.src, full: item.full ?? (fromImages ? `assets/media/${rel(item.src)}.webp` : item.src), thumb: item.thumb ?? `assets/media/${rel(item.src)}.thumb.webp`, caption: item.caption, portrait: item.portrait };
}
const coverOf = p => {
  if (isVideo(p.cover)) return { video: p.cover, img: `assets/media/${rel(p.cover)}.poster.webp` };
  return { img: p.cover.startsWith('assets/') ? p.cover : `assets/media/${rel(p.cover)}.thumb.webp` };
};
const check = f => { if (!fs.existsSync(path.join(ROOT, f))) throw new Error(`Missing file: ${f}`); return f; };

/* ---------- icons ---------- */
const ICONS = {
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  gamepad: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01M17.32 5H6.68a4 4 0 0 0-3.98 3.59C2.6 9.42 2 14.46 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.41-1.41A2 2 0 0 1 9.83 16h4.34a2 2 0 0 1 1.41.59L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.55-.6-6.58-.69-7.26A4 4 0 0 0 17.32 5z"/>',
  arrow: '<path d="M7 7h10v10M7 17 17 7"/>',
  down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  play: '<path d="M6 4l14 8-14 8z" fill="currentColor"/>',
  left: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  right: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  asterisk: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  disc: '<circle cx="12" cy="12" r="10"/><path d="M6 12c0-1.7.7-3.2 1.8-4.2M12 12h.01M18 12c0 1.7-.7 3.2-1.8 4.2"/><circle cx="12" cy="12" r="2"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4M9 18c-4.51 2-5-2-7-2"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>',
};
// Store marks from Simple Icons (CC0) and the Google Play prism, same as the Critical Slash site. Used only to label links to those stores.
const STEAM_PATH = 'M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z';
const ITCH_PATH = 'M3.13 1.338C2.08 1.96.02 4.328 0 4.95v1.03c0 1.303 1.22 2.45 2.325 2.45 1.33 0 2.436-1.102 2.436-2.41 0 1.308 1.07 2.41 2.4 2.41 1.328 0 2.362-1.102 2.362-2.41 0 1.308 1.137 2.41 2.466 2.41h.024c1.33 0 2.466-1.102 2.466-2.41 0 1.308 1.034 2.41 2.363 2.41 1.33 0 2.4-1.102 2.4-2.41 0 1.308 1.106 2.41 2.435 2.41C22.78 8.43 24 7.282 24 5.98V4.95c-.02-.62-2.082-2.99-3.13-3.612-3.253-.114-5.508-.134-8.87-.133-3.362 0-7.945.053-8.87.133zm6.376 6.477a2.74 2.74 0 0 1-.468.602c-.5.49-1.19.795-1.947.795a2.786 2.786 0 0 1-1.95-.795c-.182-.178-.32-.37-.446-.59-.127.222-.303.412-.486.59a2.788 2.788 0 0 1-1.95.795c-.092 0-.187-.025-.264-.052-.107 1.113-.152 2.176-.168 2.95v.005l-.006 1.167c.02 2.334-.23 7.564 1.03 8.85 1.952.454 5.545.662 9.15.663 3.605 0 7.198-.21 9.15-.664 1.26-1.284 1.01-6.514 1.03-8.848l-.006-1.167v-.004c-.016-.775-.06-1.838-.168-2.95-.077.026-.172.052-.263.052a2.788 2.788 0 0 1-1.95-.795c-.184-.178-.36-.368-.486-.59-.127.22-.265.412-.447.59a2.786 2.786 0 0 1-1.95.794c-.76 0-1.446-.303-1.948-.793a2.74 2.74 0 0 1-.468-.602 2.738 2.738 0 0 1-.463.602 2.787 2.787 0 0 1-1.95.794h-.16a2.787 2.787 0 0 1-1.95-.793 2.738 2.738 0 0 1-.464-.602zm-2.004 2.59v.002c.795.002 1.5 0 2.373.953.687-.072 1.406-.108 2.125-.107.72 0 1.438.035 2.125.107.873-.953 1.578-.95 2.372-.953.376 0 1.876 0 2.92 2.934l1.123 4.028c.832 2.995-.266 3.068-1.636 3.07-2.03-.075-3.156-1.55-3.156-3.025-1.124.184-2.436.276-3.748.277-1.312 0-2.624-.093-3.748-.277 0 1.475-1.125 2.95-3.156 3.026-1.37-.004-2.468-.077-1.636-3.072l1.122-4.027c1.045-2.934 2.545-2.934 2.92-2.934zM12 12.714c-.002.002-2.14 1.964-2.523 2.662l1.4-.056v1.22c0 .056.56.033 1.123.007.562.026 1.124.05 1.124-.008v-1.22l1.4.055C14.138 14.677 12 12.713 12 12.713z';
const GPLAY = '<path d="M19.7,19.2L4.3,35.3c0.5,1.7,2.1,3,4,3c0.8,0,1.5-0.2,2.1-0.6l17.4-9.9L19.7,19.2z" fill="#EA4335"/><path d="M35.3,16.4l-7.5-4.3l-8.4,7.4l8.5,8.3l7.5-4.2c1.3-0.7,2.2-2.1,2.2-3.6C37.5,18.5,36.6,17.1,35.3,16.4z" fill="#FBBC04"/><path d="M4.3,4.7C4.2,5,4.2,5.4,4.2,5.8v28.5c0,0.4,0,0.7,0.1,1.1l16-15.7L4.3,4.7z" fill="#4285F4"/><path d="M19.8,20l8-7.9L10.5,2.3C9.9,1.9,9.1,1.7,8.3,1.7c-1.9,0-3.6,1.3-4,3L19.8,20z" fill="#34A853"/>';
let brandSrc = 'assets/sprites/brand-mark.png';
function brand(kind, size = 20) {
  if (kind === 'steam' || kind === 'itch') return `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${`<path d="${kind === 'steam' ? STEAM_PATH : ITCH_PATH}"/>`}</svg>`;
  if (kind === 'google-play') return `<svg class="i" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${GPLAY}</svg>`;
  if (kind === 'play') return icon('play', size);
  if (kind === 'studio') return `<img class="i" src="${brandSrc}" alt="" width="${size}" height="${size}" />`;
  return icon('globe', size);
}
const linkKind = url => url.includes('steampowered.com') ? 'steam' : url.includes('itch.io') ? 'itch' : url.includes('play.google.com') ? 'google-play' : /criticalslash\.com\/play\//.test(url) ? 'play' : url.includes('criticalslash.com') ? 'studio' : 'web';
const KIND_LABEL = { steam: 'Steam', itch: 'itch.io', 'google-play': 'Google Play', play: 'Play in browser', web: 'Website', studio: 'Critical Slash' };
/** The one cue a game card shows, in the same order the studio site uses: play in browser, Steam, Google Play, otherwise "Check it". */
function cueOf(p) {
  const kinds = p.links.map(l => linkKind(l.url));
  if (kinds.includes('play')) return ['play', p.playLabel ?? 'Play', ''];
  if (kinds.includes('steam')) return ['steam', 'Steam', ' cue-steam'];
  if (kinds.includes('google-play')) return ['google-play', 'Google Play', ' cue-gplay'];
  if (kinds.includes('itch')) return ['itch', 'itch.io', ' cue-itch'];
  return ['eye', 'Check it', ' cue-spot'];
}
const cueIcon = k => k === 'eye' ? icon('eye', 18) : brand(k, 18);
const icon = (name, size = 20) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${ICONS[name]}</svg>`;

// Grid tiles get a metal outline: gold for the headline work, silver for the next tier, plain for the rest.
const GOLD = ['heaven-crawler', 'web-plaza', 'bird-slasher', 'release-the-slimes', 'vivarium-engine', 'doppelbio', 'propermax', 'exact-agent'];
const SILVER = ['downbound', 'chrimp', 'ramen-abyss', 'mecha-ko', 'cyberdogz', 'biogame', 'minicule'];
const tierOf = slug => GOLD.includes(slug) ? ' tier-gold' : SILVER.includes(slug) ? ' tier-silver' : '';

/* ---------- shared fragments ---------- */
const GTAG = `  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-EW66NW4PR6"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-EW66NW4PR6');
  </script>`;

function head({ r, title, description, canonical, image, jsonld, type = 'website' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${GTAG}
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="${esc(site.legalName)}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#16181b" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:alt" content="${esc(site.name)}, game development engineer" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${image}" />
  <link rel="icon" type="image/png" sizes="32x32" href="${r}assets/media/favicon-32.png" />
  <link rel="icon" type="image/png" sizes="512x512" href="${r}assets/media/favicon-512.png" />
  <link rel="apple-touch-icon" href="${r}assets/media/favicon-180.png" />
  <link rel="preload" href="${r}assets/fonts/Blazma-Regular.ttf" as="font" type="font/ttf" crossorigin />
  <link rel="stylesheet" href="${r}assets/css/site.css" />
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>`;
}

function header(r, home) {
  const h = home ? '' : r;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap bar">
    <a class="logo" href="${r || './'}" aria-label="Mick Ordaz, home"><span>MICK <b>ORDAZ</b></span></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><span></span><span></span><span></span></button>
    <nav id="nav" aria-label="Main">
      <a href="${h}#work">Work</a><a href="${h}#skills">Skills</a><a href="${h}#experience">Experience</a><a href="${h}#about">About</a><a href="${h}#contact">Contact</a>
      <a class="button button-green nav-cv" href="${r}${site.cv}" target="_blank" rel="noopener">${icon('download', 18)} CV</a>
    </nav>
  </div>
</header>`;
}

function footer(r) {
  const tiles = [
    ['linkedin', 'LinkedIn', 'Say hello', site.linkedin, 'social-blue'],
    ['github', 'GitHub', 'Code & experiments', site.github, 'social-paper'],
    ['instagram', 'Instagram', 'Dev tips & clips', site.instagram, 'social-pink'],
    ['studio', 'Critical Slash', 'Play my games', site.studio, 'social-cyan'],
  ];
  return `<footer class="site-footer" id="contact">
  <div class="wrap">
    <div class="eyebrow eyebrow-light"><i class="dot"></i> KEEP IN TOUCH / LET’S MAKE SOMETHING</div>
    <div class="connect-heading">
      <div class="connect-copy"><h2>Good things<br />start with <em>hello.</em></h2><p>Games, prototypes and the odd weird experiment. If you’re hiring or have a project in mind, I’d love to hear from you.</p></div>
      <div class="connect-guide" aria-hidden="true"><span class="guide-bubble">Hiring? Freelance? Let’s talk!</span><span class="guide-avatar"><span class="sprite sprite-idle"></span></span></div>
      <a class="connect-photo acrylic" href="${r}#about" aria-label="About me">
        <span class="connect-photo-top"><span class="connect-photo-player">${icon('disc', 14)} Player 01</span></span>
        <span class="connect-photo-frame"><video src="${r}images/Mick/mick_01.mp4" poster="${r}${check('assets/media/Mick/mick_01.mp4.poster.webp')}" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video></span>
        <span class="connect-photo-bottom"><span class="connect-photo-info"><strong>Mick</strong><span>I make games.</span></span><span class="about-me-chip">About me ${icon('arrow', 14)}</span></span>
      </a>
    </div>
    <div class="work-cta acrylic">
      <div><span class="eyebrow">OPEN TO WORK, FREELANCE &amp; COLLABS</span><h3>${esc(contact.title[0])}<br /><em>${esc(contact.title[1])}</em></h3><p>${esc(contact.text)}</p></div>
      <div class="work-cta-actions">
        <a class="button button-blue" href="${site.linkedin}" target="_blank" rel="noopener">${icon('linkedin', 18)} Reach out on LinkedIn ${icon('arrow', 18)}</a>
        <div class="email-row"><a class="button button-dark" href="mailto:${site.email}">${site.email} ${icon('mail', 18)}</a><button type="button" class="copy-button" data-copy="${site.email}" aria-label="Copy email address" title="Copy email">${icon('copy', 20)}<span class="copy-label" role="status"></span></button></div>
        <a class="button button-outline" href="${r}${site.cv}" target="_blank" rel="noopener">${icon('download', 18)} Download my CV</a>
      </div>
    </div>
    <div class="connect-follow"><span class="eyebrow">OR FOLLOW ALONG</span><span class="connect-follow-line" aria-hidden="true"></span></div>
    <ul class="social-links">${tiles.map(([k, name, sub, url, tone], n) => `<li><a class="social-tile ${tone}" style="--tilt:${[-1.5, 1, -.8, 1.4][n]}deg" href="${url}" target="_blank" rel="noopener"><span class="social-icon">${k === 'studio' ? `<img src="${r}assets/sprites/brand-mark.png" alt="" width="26" height="26" />` : icon(k, 24)}</span><span class="social-text"><b>${name}</b><small>${sub}</small></span><span class="social-arrow">${icon('arrow', 18)}</span></a></li>`).join('')}</ul>
    <div class="foot-bottom"><span>© 2026 ${esc(site.legalName)}</span><a href="#main">Back to top ↑</a></div>
  </div>
</footer>`;
}

const sectionLabel = (n, left, right) => `<div class="section-label"><span>${n} / ${left}</span><span>${right}</span></div>`;

/* ---------- shared bits ---------- */
const KIND = { game: 'Games', tool: 'Engines & tools', software: 'AI & software', prototype: 'Jams & prototypes' };
const art = p => coverOf(p).img;
const platforms = (p, r = '') => p.links.length ? `<ul class="platforms" aria-label="Where to find it">${p.links.map(l => { const k = linkKind(l.url); return `<li><a class="platform platform-${k}" href="${l.url}" target="_blank" rel="noopener" title="${esc(l.label)}">${brand(k, 18)}<span>${esc(l.chip ?? KIND_LABEL[k])}</span></a></li>`; }).join('')}</ul>` : '';

function tile(p, r) {
  let [k, label, tone] = cueOf(p);
  if (k === 'eye' && (p.web || p.links.some(l => linkKind(l.url) === 'web' && /visit|website/i.test(l.label)))) [k, label, tone] = ['web', 'Web', ' cue-web'];
  const fit = p.coverFit === 'contain' ? ' data-fit="contain"' : '';
  return `<li><a class="tile${tierOf(p.slug)}" href="${r}projects/${p.slug}/"><div class="tile-art"><img src="${r}${enc(check(art(p)))}" alt=""${fit} loading="lazy" decoding="async" width="720" height="450" />${k !== 'eye' || p.spotlight ? `<span class="tile-badge${tone}">${cueIcon(k)}${esc(label)}</span>` : ''}</div>${p.year ? `<span class="tile-year">${esc(p.year)}</span>` : ''}<h4>${esc(p.title)}</h4><p>${esc(p.hook)}</p></a></li>`;
}

/* ---------- home ---------- */
function home() {
  const r = '';
  brandSrc = 'assets/sprites/brand-mark.png';
  const reel = hero.reel.map(x => /\.mp4$/.test(x.src) ? { ...x, poster: `assets/media/${rel(x.src)}.poster.webp` } : { ...x, image: x.src, src: '', poster: x.src });
  reel.forEach(x => { check(x.src); check(x.poster); });
  const first = reel[0];
  const featured = projects.find(p => p.slug === flagship.slug);
  const stage = featured.media.find(m => isVideo(m.src));
  const games = carousel.map(slug => projects.find(p => p.slug === slug));
  const mediaOf = m => isVideo(m) ? { img: `assets/media/${rel(m)}.poster.webp`, video: m } : { img: m.startsWith('assets/') ? m : `assets/media/${rel(m)}.thumb.webp` };

  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'Person', name: site.legalName, alternateName: site.name, url: site.url, email: site.email,
    jobTitle: 'Game Development Engineer', description: site.description, image: `${site.url}assets/media/mick-portrait.webp`,
    award: 'Grand Prize, Supernova Devs Challenge 2025', sameAs: [site.linkedin, site.github, site.instagram, site.studio],
    knowsAbout: ['Game development', 'Gameplay programming', 'Gamefeel', 'Enemy AI', 'Game design', 'Procedural animation', 'Simulation', 'FMOD', 'Unity', 'Godot', 'Unreal Engine', 'Three.js'],
  }];

  return `${head({ r, title: site.title, description: site.description, canonical: site.url, image: `${site.url}assets/og/og.png`, jsonld })}
<body class="home">
<canvas class="ascii-bg" aria-hidden="true"></canvas>
${header(r, true)}
<main id="main">

<!-- HERO -->
<section class="hero" aria-labelledby="hero-title">
  <div class="sky hero-bg" aria-hidden="true"><video muted playsinline preload="auto" poster="${check('assets/media/hero-bg/skate.jpg')}" data-clips="${check('assets/media/hero-bg/skate.mp4')},${check('assets/media/hero-bg/fut.mp4')},${check('assets/media/hero-bg/fish.mp4')},${check('assets/media/hero-bg/fly.mp4')}"></video></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <div class="hero-who"><span class="hero-face" role="img" aria-label="Mick Ordaz" style="background-image:url(${check('assets/media/mick-face.webp')})"></span><div><b>${esc(hero.name)}</b><span>${esc(hero.role)}</span></div></div>
      <h1 id="hero-title">${esc(hero.lineOne)}<span class="pink">${esc(hero.lineTwo)}</span></h1>
      <p class="lead">${esc(hero.lead)}</p>
      <div class="hero-actions">
        <a class="button button-green" href="#work">See my work ${icon('down', 19)}</a>
        <a class="button button-dark" href="${site.cv}" target="_blank" rel="noopener">${icon('download', 19)} Download CV</a>
      </div>
      <ul class="hero-awards">${hero.awards.map(([ic, t, x]) => `<li>${icon(ic, 20)}<span><b>${esc(t)}</b>${esc(x)}</span></li>`).join('')}</ul>
    </div>
    <div class="hero-stage">
      <div class="deck" data-reel='${esc(JSON.stringify(reel.map(x => ({ src: x.src, poster: x.poster, image: x.image, title: x.title, note: x.note, href: (projects.find(p => p.title.startsWith(x.title)) || {}).slug }))))}'>
        <div class="deck-top"><a class="deck-go" href="projects/${(projects.find(p => p.title.startsWith(first.title)) || {}).slug}/">${icon('eye', 16)}<span>Check this game</span></a><span class="deck-tag">NOW PLAYING</span></div>
        <div class="deck-screen">
          <video src="${enc(first.src)}" poster="${enc(first.poster)}" muted loop playsinline preload="metadata" autoplay></video>
          <img class="deck-shot" alt="" hidden />
          <div class="deck-cap"><b>${esc(first.title)}</b><span>${esc(first.note)}</span></div>
        </div>
        <div class="deck-bottom">
          <button class="round" type="button" data-reel-prev aria-label="Previous clip">${icon('left', 18)}</button>
          <span class="deck-count" aria-live="polite">01 / ${String(reel.length).padStart(2, '0')}</span>
          <button class="round" type="button" data-reel-next aria-label="Next clip">${icon('right', 18)}</button>
        </div>
      </div>
      <div class="guide" data-says='${esc(JSON.stringify(hero.says))}'>
        <button class="guide-bubble" type="button" aria-label="Mick says. Click for another line.">${esc(hero.says[0])}</button>
        <span class="guide-avatar" aria-hidden="true"><span class="sprite sprite-idle"></span></span>
      </div>
    </div>
  </div>
</section>

<!-- PROOF TICKER -->
<div class="ticker" aria-hidden="true"><div class="ticker-ribbon"><div class="ticker-track">${[0, 1].map(() => `<div class="ticker-group">${[0, 1, 2].map(() => `<span>${proof.map(t => `${esc(t.toUpperCase())} ${icon('asterisk', 18)}`).join(' ')}</span>`).join('')}</div>`).join('')}</div></div></div>

<!-- SPOTLIGHT -->
<section class="section wrap spotlight" id="heaven-crawler" aria-labelledby="flagship-title">
  ${sectionLabel('01', 'SPOTLIGHT', 'MY BIGGEST GAME')}
  <div class="flag-grid">
    <a class="flag-art acrylic" href="projects/${featured.slug}/" aria-label="Heaven Crawler case study">
      <div class="case-top"><span>MO / 01 · ${esc(featured.year)}</span>${icon('disc', 18)}</div>
      <div class="flag-screen"><video muted loop playsinline preload="none" data-src="${enc(stage.src)}" data-autoplay poster="${enc(derive(stage).poster)}"></video></div>
      <div class="case-bottom"><span>HEAVEN CRAWLER</span><span class="cue cue-steam">${brand('steam', 18)}Steam</span></div>
    </a>
    <div class="flag-copy">
      <span class="pill pill-blue">${esc(flagship.eyebrow.toUpperCase())}</span>
      <h2 id="flagship-title">${esc(flagship.title[0])}<br /><em>${esc(flagship.title[1])}</em></h2>
      <p class="feature-award">${icon('trophy', 16)} ${esc(flagship.award)}</p>
      <p class="copy">${esc(flagship.text)}</p>
      <ul class="tags" aria-label="What I built">${flagship.built.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="actions">
        <a class="button button-steam" href="${featured.links[0].url}" target="_blank" rel="noopener">${brand('steam', 20)} Wishlist on Steam ${icon('arrow', 18)}</a>
        <a class="text-link" href="projects/${featured.slug}/">Case study ${icon('arrow', 16)}</a>
      </div>
    </div>
  </div>
  <ul class="photo-strip" aria-label="Supernova Devs Challenge 2025">${flagship.photos.map(ph => `<li><figure>${ph.video
    ? `<video muted loop playsinline preload="none" data-src="${enc(check(ph.video))}" data-autoplay poster="${enc(check(`assets/media/${rel(ph.video)}.poster.webp`))}" aria-hidden="true"></video>`
    : `<img src="${enc(check(ph.src))}" alt="Mick holding the Supernova Devs Challenge prize for Heaven Crawler" loading="lazy" width="1600" height="1000" />`}<figcaption>${esc(ph.caption)}</figcaption></figure></li>`).join('')}</ul>
</section>

<!-- GAMES -->
<section class="section wrap collection" id="work" aria-labelledby="work-title">
  ${sectionLabel('02', 'GAMES', 'MADE, SHIPPED, PLAYED')}
  <div class="collection-heading"><h2 id="work-title">Games I’ve<br /><em>built.</em></h2><p>Solo projects, team projects and weird experiments. Click a card to see how it was made.</p></div>
${gamesBlock(r, games)}
</section>

<!-- SKILLS -->
<section class="section wrap skills-sec" id="skills" aria-labelledby="skills-title">
  ${sectionLabel('03', 'SKILLS', 'WHAT YOU GET')}
  <div class="collection-heading"><h2 id="skills-title">What I<br /><em>can do.</em></h2><p>Each one links to a project where you can see it working.</p></div>
  <ul class="can-grid">${can.map(c => { const m = mediaOf(c.media); return `<li class="can">
    <div class="can-media"><img src="${enc(check(m.img))}" alt="" loading="lazy" width="720" height="450" />${m.video ? `<video muted loop playsinline preload="none" data-src="${enc(check(m.video))}" aria-hidden="true"></video>` : ''}</div>
    <h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>
    <p class="seen">${c.slugs === 'games' ? `Seen in <a href="#games">every game I’ve made</a>` : `Seen in ${c.slugs.map(sl => `<a href="projects/${sl}/">${esc(projects.find(p => p.slug === sl).title)}</a>`).join(', ')}`}</p>
  </li>`; }).join('')}</ul>
  <div class="tech">
    <div><h4>Engines &amp; audio</h4><ul class="chips chips-strong">${tech.engines.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div><h4>Languages</h4><ul class="chips">${tech.languages.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div><h4>Also</h4><ul class="chips">${tech.also.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
  </div>
</section>

<!-- EXPERIENCE -->
<section class="section wrap exp" id="experience" aria-labelledby="exp-title">
  ${sectionLabel('04', 'EXPERIENCE', 'STUDIO, TEAM, LAB, CLASSROOM')}
  <h2 id="exp-title">Where I’ve<br /><em>worked.</em></h2>
  <div class="exp-grid">
    <ol class="timeline">${experience.map(e => `<li><span class="when">${esc(e.when)}</span><h3>${esc(e.role)}</h3><p class="org">${esc(e.org)} <span>· ${esc(e.where)}</span></p><p class="copy">${esc(e.text)}</p></li>`).join('')}
      <li><span class="when">${esc(education.when)}</span><h3>${esc(education.degree)}</h3><p class="org">${esc(education.school)}</p><p class="copy">${esc(education.note)}</p></li>
    </ol>
    <aside class="recognition" aria-labelledby="rec-title">
      <h3 id="rec-title">${icon('trophy', 22)} Recognition</h3>
      <ul>${recognition.map(([t, y]) => `<li><span>${esc(t)}</span><b>${esc(y)}</b></li>`).join('')}</ul>
    </aside>
  </div>
</section>

<!-- ABOUT -->
<section class="section wrap about" id="about" aria-labelledby="about-title">
  ${sectionLabel('05', 'ABOUT', 'THE PERSON BEHIND THE PIXELS')}
  <div class="about-grid">
    <figure class="polaroid"><img src="${check('assets/media/mick-sword.webp')}" alt="Mick Ordaz holding a giant sword at a convention" loading="lazy" width="480" height="480" /><figcaption>Mick</figcaption></figure>
    <div class="about-copy">
      <h2 id="about-title">${esc(about.title[0])}<br /><em>${esc(about.title[1])}</em></h2>
      ${about.paragraphs.map(t => `<p class="copy">${esc(t)}</p>`).join('')}
    </div>
  </div>
</section>

</main>
${footer(r)}
<script src="assets/js/site.js" defer></script>
</body>
</html>
`;
}

/* ---------- project pages ---------- */

function gamesBlock(r, games, skip) {
  games = games.filter(p => p.slug !== skip);
  return `  <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Games" tabindex="0">
    <div class="carousel-stage">
      <div class="carousel-glow" aria-hidden="true"></div>
      ${games.map((p, i) => { const [k, label, tone] = cueOf(p); return `<a class="carousel-card acrylic" href="${r}projects/${p.slug}/" data-i="${i}" aria-label="${esc(p.title)}" draggable="false">
        <div class="case-top"><span>MO / ${String(projects.indexOf(p) + 1).padStart(2, '0')}${p.year ? ` · ${esc(p.year)}` : ''}</span>${icon('disc', 18)}</div>
        <div class="carousel-art"><img src="${r}${enc(check(art(p)))}" alt=""${p.coverFit === 'contain' ? ' data-fit="contain"' : ''} loading="${i < 2 ? 'eager' : 'lazy'}" width="720" height="450" draggable="false" /></div>
        <div class="case-bottom"><span>${esc(p.title.toUpperCase())}</span><span class="cue${tone}">${cueIcon(k)}${esc(label)}</span></div>
      </a>`; }).join('\n      ')}
    </div>
    <div class="carousel-controls">
      <button type="button" class="carousel-arrow" data-dir="-1" aria-label="Previous game">${icon('left', 20)}</button>
      <div class="carousel-pagination"><span class="carousel-position" aria-hidden="true">01 / ${String(games.length).padStart(2, '0')}</span><div class="carousel-dots">${games.map((p, i) => `<button type="button" data-go="${i}" aria-label="Go to ${esc(p.title)}"${i === 0 ? ' class="is-active" aria-current="true"' : ''}></button>`).join('')}</div></div>
      <button type="button" class="carousel-arrow" data-dir="1" aria-label="Next game">${icon('right', 20)}</button>
    </div>
    ${games.map((p, i) => `<div class="carousel-info" data-info="${i}"${i ? ' hidden' : ''} aria-live="polite">
      <span class="eyebrow">${esc(p.role)}${p.year ? ` · ${esc(p.year)}` : ''}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.hook)}</p>
      <div class="info-actions"><a class="button button-dark" href="${r}projects/${p.slug}/">See the project ${icon('arrow', 18)}</a>${platforms(p)}</div>
    </div>`).join('\n    ')}
  </div>

  <div class="shelves">${shelves.map(sh => { const list = sh.slugs.filter(sl => sl !== skip).map(sl => projects.find(p => p.slug === sl)); return `
    <div class="shelf" id="${sh.id}"><div class="shelf-heading"><h3>${esc(sh.title)}</h3><span>${list.length} projects</span></div>
      <ul class="tile-grid">${list.map(p => tile(p, r)).join('')}</ul></div>`; }).join('')}
  </div>`;
}

function projectPage(p, i) {
  const r = '../../';
  brandSrc = `${r}assets/sprites/brand-mark.png`;
  const items = p.media.map(derive);
  // heroCover: show the cover art at the top of the project page instead of the first clip/screenshot.
  const lead = p.heroCover ? derive({ type: 'image', src: p.cover.replace('.thumb.webp', '.webp'), thumb: p.cover }) : (items.find(m => m.type === 'video') ?? items[0]);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const [label, tone] = p.status ?? [];
  const url = `${site.url}projects/${p.slug}/`;
  const desc = `${p.hook} ${p.summary[0]}`.slice(0, 300);
  // Share previews need JPG/PNG (LinkedIn ignores WebP): scripts/make-og.py writes assets/og/<slug>.jpg
  const image = `${site.url}${fs.existsSync(path.join(ROOT, `assets/og/${p.slug}.jpg`)) ? `assets/og/${p.slug}.jpg` : 'assets/og/og.png'}`;
  items.forEach(m => { if (m.type === 'video') { check(m.src); check(m.poster); } else { check(m.full); check(m.thumb); } });
  const jsonld = [{
    '@context': 'https://schema.org', '@type': p.kind === 'game' ? 'VideoGame' : 'CreativeWork', name: p.title, description: p.summary[0], url, image,
    author: { '@type': 'Person', name: site.legalName, url: site.url }, ...(p.year ? { dateCreated: p.year.slice(0, 4) } : {}),
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Mick Ordaz', item: site.url }, { '@type': 'ListItem', position: 2, name: p.title, item: url }],
  }];
  const stage = lead.type === 'video'
    ? `<video src="${r}${enc(lead.src)}" poster="${r}${enc(lead.poster)}" muted loop playsinline preload="metadata" data-autoplay controls aria-label="${esc(p.title)} gameplay clip"></video>`
    : `<img src="${r}${enc(lead.full)}" alt="${esc(lead.caption || `${p.title} screenshot`)}" width="1600" height="900" />`;
  return `${head({ r, title: `${p.title} — ${site.name}`, description: desc, canonical: url, image, jsonld })}
<body class="project">
<canvas class="ascii-bg" aria-hidden="true"></canvas>
${header(r, false)}
<main id="main">
<div class="wrap">
  <a class="back" href="${r}#work">${icon('left', 18)} All work</a>
  <section class="proj-hero" aria-labelledby="proj-title">
    <div class="proj-copy">
      <div class="proj-tags"><span class="pill pill-pink">${esc(KIND[p.kind].toUpperCase())}</span>${label ? `<span class="badge badge-${tone}">${esc(label)}</span>` : ''}</div>
      <h1 id="proj-title">${esc(p.title)}</h1>
      <p class="proj-hook">${esc(p.hook)}</p>
      ${p.links.length ? `<div class="actions">${p.links.map(l => { const k = linkKind(l.url); return `<a class="button ${({ steam: 'button-steam', itch: 'button-itch', 'google-play': 'button-gplay', play: 'button-green', web: 'button-dark', studio: 'button-dark' })[k]}" href="${l.url}" target="_blank" rel="noopener">${brand(k, 20)} ${esc(l.label)} ${icon('arrow', 18)}</a>`; }).join('')}</div>` : ''}
    </div>
    <div class="proj-stage acrylic">${stage}</div>
  </section>

  <section class="proj-body">
    <div class="facts" aria-label="Project facts">
      ${p.year ? `<div><span>Year</span><b>${esc(p.year)}</b></div>` : ''}
      <div><span>My role</span><b>${esc(p.role)}</b></div>
      ${p.context ? `<div><span>Built at</span><b>${esc(p.context)}</b></div>` : ''}
      <div><span>Stack</span><ul class="chips">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
    </div>
    <div class="proj-text">
      <span class="eyebrow">THE PROJECT</span>
      ${p.summary.map((t, k) => `<p${k === 0 ? ' class="lead-line"' : ''}>${esc(t)}</p>`).join('')}
    </div>
  </section>

  ${p.features.length ? `<section class="proj-features" aria-labelledby="feat-title"><span class="eyebrow">WHAT IT DOES</span><h2 id="feat-title">${p.kind === 'game' ? 'Systems under the hood.' : 'What I built.'}</h2><ul>${p.features.map(([t, x], k) => `<li><span class="n">${String(k + 1).padStart(2, '0')}</span><div>${t ? `<b>${esc(t)}</b>` : ''}<p>${esc(x)}</p></div></li>`).join('')}</ul></section>` : ''}

  ${items.length > 1 || p.trailers?.length ? `<section class="gallery" aria-labelledby="gal-title"><span class="eyebrow">MEDIA</span><h2 id="gal-title">Screenshots &amp; clips</h2>
    ${p.trailers?.length ? `<ul class="trailers">${p.trailers.map(t => `<li><button type="button" class="yt" data-yt="${esc(t.yt)}" aria-label="Play ${esc(t.title)}"><span class="reel-play">${icon('play', 22)}</span><b>${esc(t.title)}</b><small>Opens YouTube when you press play</small></button></li>`).join('')}</ul>` : ''}
    <ul class="shots${items.every(m => m.portrait) ? ' all-portrait' : ''}">${items.map((m, k) => m.type === 'video'
      ? `<li><button type="button" class="shot" data-type="video" data-src="${r}${enc(m.src)}" data-poster="${r}${enc(m.poster)}" aria-label="Open clip ${k + 1}"><img src="${r}${enc(m.poster)}" alt="" loading="lazy" width="720" height="450" /><video muted loop playsinline preload="none" data-src="${r}${enc(m.src)}" aria-hidden="true"></video><span class="shot-play">${icon('play', 16)}</span></button></li>`
      : `<li><button type="button" class="shot${m.portrait ? ' is-portrait' : ''}" data-type="image" data-src="${r}${enc(m.full)}" data-caption="${esc(m.caption ?? '')}" aria-label="Enlarge screenshot ${k + 1}"><img src="${r}${enc(m.thumb)}" alt="${esc(m.caption ?? '')}" loading="lazy" width="720" height="450" /></button></li>`).join('')}</ul></section>` : ''}

</div>
<section class="section wrap collection more-work" aria-labelledby="more-title">
  <div class="collection-heading"><h2 id="more-title">Keep<br /><em>exploring.</em></h2><p>More games and projects I’ve built. Drag the carousel or pick one from the grid.</p></div>
${gamesBlock(r, carousel.map(sl => projects.find(x => x.slug === sl)), p.slug)}
</section>
<div class="wrap">
</div>
</main>
${footer(r)}
<script src="${r}assets/js/site.js" defer></script>
</body>
</html>
`;
}

/* ---------- write everything ---------- */
const write = (file, text) => { const full = path.join(ROOT, file); fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, text); };
write('index.html', home());
projects.forEach((p, i) => write(`projects/${p.slug}/index.html`, projectPage(p, i)));

const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.url}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>
${projects.map(p => `  <url><loc>${site.url}projects/${p.slug}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${['heaven-crawler'].includes(p.slug) ? '0.9' : '0.7'}</priority></url>`).join('\n')}
</urlset>
`);

const line = p => `- [${p.title}](${site.url}projects/${p.slug}/): ${p.hook} Role: ${p.role}. Year: ${p.year}. Status: ${p.status?.[0] ?? 'n/a'}. Stack: ${p.stack.join(', ')}.${p.links.find(l => /criticalslash\.com\/play\//.test(l.url)) ? ` Play: ${p.links.find(l => /criticalslash\.com\/play\//.test(l.url)).url}` : ''}`;
write('llms.txt', `# ${site.legalName} (${site.name})

> Game development engineer, software engineer and technical lead based in Mexico. Creator of Heaven Crawler, Grand Prize winner at the Supernova Devs Challenge 2025 ($500,000 MXN), showcased at Gamescom 2025. Builds gameplay, enemy AI, procedural animation, custom engines, and the full-stack and AI software around games. Open to game and software engineering roles.

## Contact

- Email: ${site.email}
- Portfolio: ${site.url}
- CV: ${site.url}${site.cv}
- LinkedIn: ${site.linkedin}
- GitHub: ${site.github}
- Studio: ${site.studio}

## Key achievements

- Grand Prize, Supernova Devs Challenge 2025 (unanimous jury): Heaven Crawler, $500,000 MXN
- Official showcase at Gamescom 2025 and Latin American Game Showcase: Heaven Crawler
- Most Anticipated Game nominee, Game Effect Awards 2025: Heaven Crawler
- Official indie showcase, Mexican Entertainment System 2025–2026: Heaven Crawler
- Featured developer at NVIDIA GTC 2021: Vivarium Engine
- Technical speaker at Jalisco Talent Land 2023

## Games

${projects.filter(p => p.kind === 'game').map(line).join('\n')}

## Engines and tools

${projects.filter(p => p.kind === 'tool').map(line).join('\n')}

## AI and software

${projects.filter(p => p.kind === 'software').map(line).join('\n')}

## Jams and prototypes

${projects.filter(p => p.kind === 'prototype').map(line).join('\n')}

## Experience

${experience.map(e => `- ${e.when}: ${e.role}, ${e.org} (${e.where}).`).join('\n')}
- ${education.when}: ${education.degree}, ${education.school}.

## Skills

${skills.map(([g, l]) => `- ${g}: ${l.join(', ')}`).join('\n')}
`);
console.log(`Built index.html + ${projects.length} project pages.`);
