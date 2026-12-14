/* Mick Ordaz portfolio: small, dependency-free behaviour layer.
   Everything works without JS except the interactive extras (filters, reel, lightbox, embeds). */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- mobile nav ---------- */
  const toggle = $('.nav-toggle'), nav = $('#nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); } });
    addEventListener('keydown', e => { if (e.key === 'Escape') { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- video loading ---------- */
  const load = v => { if (v.dataset.src && !v.src) { v.src = v.dataset.src; v.load(); } };
  const play = v => { load(v); const p = v.play(); if (p) p.catch(() => {}); v.classList.add('is-playing'); };
  const stop = v => { v.pause(); v.classList.remove('is-playing'); };

  // Clips that should loop while on screen (flagship, wall). Reduced motion: show a poster with controls instead.
  const autos = $$('video[data-autoplay]');
  if (reduce) autos.forEach(v => { load(v); v.controls = true; });
  else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting && !document.hidden) play(v); else stop(v);
    }), { rootMargin: '120px', threshold: .15 });
    autos.forEach(v => io.observe(v));
    document.addEventListener('visibilitychange', () => { if (document.hidden) autos.forEach(stop); });
  } else autos.forEach(play);

  // Cards play their clip on hover/focus only (keeps the grid light on data and CPU).
  if (!reduce) {
    $$('.can, .shot').forEach(card => {
      const v = $('video', card);
      if (!v) return;
      const on = () => play(v);
      const off = () => { stop(v); v.currentTime = 0; };
      card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(); });
      card.addEventListener('pointerleave', off);
      card.addEventListener('focus', on);
      card.addEventListener('blur', off);
    });
  }

  /* ---------- game carousel: plain-JS port of the Critical Slash GameCarousel ---------- */
  const carousel = $('.carousel');
  if (carousel) {
    const stageEl = $('.carousel-stage', carousel);
    const cards = $$('.carousel-card', carousel);
    const dots = $$('.carousel-dots button', carousel);
    const infos = $$('.carousel-info', carousel);
    const position = $('.carousel-position', carousel);
    const count = cards.length, half = count / 2;
    const mod = (v, n) => ((v % n) + n) % n;
    const ease = t => 1 - Math.pow(1 - t, 3);
    let pos = 0, selected = 0, last = performance.now(), frame = 0, paused = false, dragging = false, inView = false, moved = false;

    const render = value => {
      pos = value;
      cards.forEach((card, i) => {
        const d = mod(i - pos + half, count) - half, reach = Math.abs(d);
        const o = Math.max(0, Math.min(1, 2 - reach));
        const peek = count >= 5 ? Math.max(0, Math.min(1, 1.7 - reach * .7, (2.5 - reach) * .8)) : o;
        card.style.setProperty('--d', d); card.style.setProperty('--abs', Math.min(reach, 2));
        card.style.setProperty('--o', o); card.style.setProperty('--peek-o', peek);
        const shown = reach <= 1.5, active = reach < .5;
        card.classList.toggle('is-active', active);
        card.toggleAttribute('aria-hidden', !shown);
        card.tabIndex = shown ? 0 : -1;
      });
    };
    const select = n => {
      selected = n; last = performance.now();
      dots.forEach((b, i) => { b.classList.toggle('is-active', i === n); i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
      infos.forEach((el, i) => { el.hidden = i !== n; });
      position.textContent = `${String(n + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    };
    const animateTo = target => {
      cancelAnimationFrame(frame);
      const from = pos, dist = target - from;
      select(mod(Math.round(target), count));
      if (!dist) return;
      if (reduce) { render(target); return; }
      const duration = Math.min(1100, 520 + Math.abs(dist) * 140), start = performance.now();
      const tick = now => { const t = Math.min(1, (now - start) / duration); render(from + dist * ease(t)); if (t < 1) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    };
    const go = delta => animateTo(Math.round(pos) + delta);
    const goTo = index => { const here = Math.round(pos); let diff = mod(index - here, count); if (diff > half) diff -= count; animateTo(here + diff); };

    $$('.carousel-arrow', carousel).forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
    dots.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
    // A side card brings itself to the front instead of opening; the front card opens its project.
    cards.forEach((card, i) => card.addEventListener('click', e => {
      if (moved) { e.preventDefault(); moved = false; return; }
      if (!card.classList.contains('is-active')) { e.preventDefault(); goTo(i); }
    }));
    carousel.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });
    carousel.addEventListener('mouseenter', () => { paused = true; });
    carousel.addEventListener('mouseleave', () => { paused = false; });
    carousel.addEventListener('focusin', () => { paused = true; });
    carousel.addEventListener('focusout', () => { paused = false; });

    stageEl.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      cancelAnimationFrame(frame);
      const step = Math.min(560, stageEl.clientWidth * .72) * .64;
      const startX = e.clientX, startPos = pos, samples = [{ x: startX, t: performance.now() }];
      let active = false; moved = false;
      const move = ev => {
        const dx = ev.clientX - startX;
        if (!active && Math.abs(dx) < 6) return;
        if (!active) { active = true; moved = true; dragging = true; stageEl.classList.add('is-dragging'); }
        samples.push({ x: ev.clientX, t: performance.now() }); if (samples.length > 6) samples.shift();
        render(startPos - dx / step);
      };
      const finish = () => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', finish); removeEventListener('pointercancel', finish);
        if (!active) return;
        dragging = false; stageEl.classList.remove('is-dragging');
        const a = samples[0], b = samples[samples.length - 1];
        const velocity = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
        animateTo(Math.round(pos + Math.max(-2, Math.min(2, -velocity * 220 / step))));
      };
      addEventListener('pointermove', move); addEventListener('pointerup', finish); addEventListener('pointercancel', finish);
    });
    stageEl.addEventListener('dragstart', e => e.preventDefault());

    // Autoplay only while the carousel is mostly on screen, so the first card gets a full turn.
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; }, { threshold: .6 }).observe(carousel);
    else inView = true;
    // Each card gets a full 6.5 s after any move, matching the studio site.
    if (!reduce && count > 1) setInterval(() => { if (!inView || paused || dragging || document.hidden) { last = performance.now(); return; } if (performance.now() - last >= 6500) go(1); }, 250);

    carousel.classList.add('is-ready');
    render(0); select(0);
  }

  /* ---------- hero background clips: play one after another, loop the playlist ---------- */
  const hv = $('.hero-bg video');
  if (hv) {
    const list = hv.dataset.clips.split(',');
    let n = 0;
    const play = () => { hv.src = list[n]; hv.play().catch(() => {}); };
    hv.addEventListener('ended', () => { n = (n + 1) % list.length; play(); });
    if (!reduce) play();
    document.addEventListener('visibilitychange', () => { if (!reduce) document.hidden ? hv.pause() : hv.play().catch(() => {}); });
  }

  /* ---------- ASCII blob background ----------
     A coarse character grid; each cell's density comes from a few drifting metaballs.
     ~15 fps, paused when the tab is hidden, a single still frame with reduced motion. */
  const bg = $('.ascii-bg');
  if (bg) {
    const ctx = bg.getContext('2d');
    const RAMP = ' .,:;-=+*x#%@';
    const blobs = [
      { c: '#9aa0a8', x: .18, y: .25, r: .30, sx: .07, sy: .05, p: 0 },
      { c: '#9aa0a8', x: .80, y: .30, r: .34, sx: .05, sy: .08, p: 2 },
      { c: '#9aa0a8', x: .60, y: .80, r: .28, sx: .06, sy: .04, p: 4 },
    ];
    const mouse = { x: -1, y: -1, tx: -1, ty: -1, on: false };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.tx = e.clientX / innerWidth; mouse.ty = e.clientY / innerHeight; if (!mouse.on) { mouse.x = mouse.tx; mouse.y = mouse.ty; } mouse.on = true; }, { passive: true });
    document.addEventListener('mouseleave', () => { mouse.on = false; });
    let cw = 0, ch = 0, cols = 0, rows = 0, cell = 16, last = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      cell = innerWidth < 700 ? 15 : 19;
      cw = innerWidth; ch = innerHeight;
      bg.width = Math.round(cw * dpr); bg.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${cell - 2}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      cols = Math.ceil(cw / cell); rows = Math.ceil(ch / (cell * 1.25));
    };
    const draw = t => {
      ctx.clearRect(0, 0, cw, ch);
      const s = t / 1000, rh = cell * 1.25, aspect = cw / ch;
      const pos = blobs.map(b => [b.x + Math.sin(s * b.sx + b.p) * .14, b.y + Math.cos(s * b.sy + b.p * 1.3) * .12, b.r * b.r]);
      if (mouse.on) { mouse.x += (mouse.tx - mouse.x) * .18; mouse.y += (mouse.ty - mouse.y) * .18; pos.push([mouse.x, mouse.y, .018]); }
      const buckets = blobs.map(() => []);
      for (let j = 0; j < rows; j++) {
        const v = (j + .5) / rows;
        for (let i = 0; i < cols; i++) {
          const u = (i + .5) / cols;
          let sum = 0, best = 0, bi = 0;
          for (let k = 0; k < pos.length; k++) {
            const dx = (u - pos[k][0]) * aspect, dy = v - pos[k][1];
            const f = pos[k][2] / (dx * dx + dy * dy + .002);
            sum += f; if (f > best) { best = f; bi = k % blobs.length; }
          }
          const wob = Math.sin(i * .9 + s * 1.7) * Math.cos(j * 1.3 - s * 1.1) * .08;
          const d = Math.min(1, Math.max(0, (sum + wob - .55) / 2.2));
          if (d <= 0) continue;
          buckets[bi].push(i, j, RAMP[1 + Math.floor(d * (RAMP.length - 2))]);
        }
      }
      ctx.globalAlpha = .2;
      buckets.forEach((list, k) => {
        ctx.fillStyle = blobs[k].c;
        for (let n = 0; n < list.length; n += 3) ctx.fillText(list[n + 2], (list[n] + .5) * cell, (list[n + 1] + .5) * rh);
      });
    };
    const loop = t => { if (!document.hidden && t - last > 32) { last = t; draw(t); } requestAnimationFrame(loop); };
    size(); draw(performance.now());
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(performance.now()); }, 150); });
    if (!reduce) requestAnimationFrame(loop);
  }

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const text = b.dataset.copy, label = $('.copy-label', b);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch { const f = document.createElement('textarea'); f.value = text; f.style.position = 'fixed'; f.style.opacity = '0'; document.body.append(f); f.select(); try { ok = document.execCommand('copy'); } catch {} f.remove(); }
    if (!ok) return;
    b.classList.add('is-copied'); label.textContent = 'Copied!';
    setTimeout(() => { b.classList.remove('is-copied'); label.textContent = ''; }, 2000);
  }));

  /* ---------- hero reel ---------- */
  const deck = $('.deck');
  if (deck) {
    const clips = JSON.parse(deck.dataset.reel);
    const video = $('video', deck), cap = $('.deck-cap', deck), count = $('.deck-count', deck);
    let i = 0, timer = 0;
    const show = n => {
      i = (n + clips.length) % clips.length;
      const c = clips[i];
      const shot = $('.deck-shot', deck);
      if (c.image) { video.pause(); video.removeAttribute('src'); video.hidden = true; shot.src = c.image; shot.hidden = false; }
      else { shot.hidden = true; video.hidden = false; video.poster = c.poster; video.src = c.src; }
      cap.innerHTML = '';
      const b = document.createElement('b'); b.textContent = c.title;
      const s = document.createElement('span'); s.textContent = c.note;
      cap.append(b, s);
      const go = $('.deck-go', deck); if (go && c.href) { go.href = `projects/${c.href}/`; go.setAttribute('aria-label', `Check ${c.title}`); }
      count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(clips.length).padStart(2, '0')}`;
      if (!reduce && !c.image) { const p = video.play(); if (p) p.catch(() => {}); }
    };
    const restart = () => {
      clearInterval(timer);
      if (!reduce) timer = setInterval(() => { if (!document.hidden && !deck.matches(':hover')) show(i + 1); }, 6000);
    };
    $('[data-reel-prev]', deck).addEventListener('click', () => { show(i - 1); restart(); });
    $('[data-reel-next]', deck).addEventListener('click', () => { show(i + 1); restart(); });
    if (reduce) { video.removeAttribute('autoplay'); video.controls = true; }
    restart();
  }

  /* ---------- pixel guide: typed speech balloon ---------- */
  const guide = $('.guide');
  if (guide) {
    const says = JSON.parse(guide.dataset.says);
    const bubble = $('.guide-bubble', guide);
    let n = 0;
    const type = text => {
      bubble.textContent = '';
      [...text].forEach((ch, k) => {
        const span = document.createElement('span');
        span.className = 'tw'; span.style.setProperty('--i', k); span.textContent = ch;
        bubble.append(span);
      });
      bubble.setAttribute('aria-label', `Mick says: ${text}. Click for another line.`);
    };
    bubble.addEventListener('click', () => { n = (n + 1) % says.length; type(says[n]); });
    if (!reduce) { type(says[0]); setInterval(() => { if (!document.hidden && !guide.matches(':hover')) { n = (n + 1) % says.length; type(says[n]); } }, 9000); }
  }

  /* ---------- click-to-load embeds (nothing third-party loads until pressed) ---------- */
  const embed = (btn, src, allow) => {
    const f = document.createElement('iframe');
    f.src = src; f.loading = 'lazy'; f.allow = allow; f.allowFullscreen = true; f.title = btn.getAttribute('aria-label') || 'Embedded video';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    btn.append(f);
  };
  $$('.reel').forEach(b => b.addEventListener('click', () => embed(b, `https://www.instagram.com/reel/${b.dataset.reelId}/embed`, 'encrypted-media; picture-in-picture'), { once: true }));
  $$('.yt').forEach(b => b.addEventListener('click', () => embed(b, `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`, 'autoplay; encrypted-media; picture-in-picture; fullscreen'), { once: true }));

  /* ---------- lightbox for project galleries ---------- */
  const shots = $$('.shot');
  if (shots.length) {
    let box, idx = 0, opener = null;
    const items = shots.map(s => ({ type: s.dataset.type, src: s.dataset.src, poster: s.dataset.poster, caption: s.dataset.caption, el: s }));
    const render = () => {
      const it = items[idx];
      const fig = $('figure', box);
      fig.innerHTML = '';
      let m;
      if (it.type === 'video') { m = document.createElement('video'); m.src = it.src; m.poster = it.poster; m.controls = true; m.loop = true; m.playsInline = true; m.autoplay = !reduce; m.muted = true; }
      else { m = document.createElement('img'); m.src = it.src; m.alt = it.caption || ''; }
      fig.append(m);
      if (it.caption) { const c = document.createElement('figcaption'); c.textContent = it.caption; fig.append(c); }
    };
    const step = d => { idx = (idx + d + items.length) % items.length; render(); };
    const close = () => { box.remove(); box = null; document.body.style.overflow = ''; document.removeEventListener('keydown', keys); opener && opener.focus(); };
    const keys = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
    const open = k => {
      idx = k; opener = items[k].el;
      box = document.createElement('div');
      box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Media viewer');
      box.innerHTML = '<figure></figure><button class="lb-btn lb-close" type="button" aria-label="Close">✕</button><button class="lb-btn lb-prev" type="button" aria-label="Previous">←</button><button class="lb-btn lb-next" type="button" aria-label="Next">→</button>';
      document.body.append(box); document.body.style.overflow = 'hidden';
      $('.lb-close', box).onclick = close; $('.lb-prev', box).onclick = () => step(-1); $('.lb-next', box).onclick = () => step(1);
      box.addEventListener('click', e => { if (e.target === box) close(); });
      document.addEventListener('keydown', keys);
      render(); $('.lb-close', box).focus();
    };
    shots.forEach((s, k) => s.addEventListener('click', () => open(k)));
  }
})();
