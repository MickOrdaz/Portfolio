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

  /* ---------- hero reel ---------- */
  const deck = $('.deck');
  if (deck) {
    const clips = JSON.parse(deck.dataset.reel);
    const video = $('video', deck), cap = $('.deck-cap', deck), count = $('.deck-count', deck);
    let i = 0, timer = 0;
    const show = n => {
      i = (n + clips.length) % clips.length;
      const c = clips[i];
      video.poster = c.poster; video.src = c.src;
      cap.innerHTML = '';
      const b = document.createElement('b'); b.textContent = c.title;
      const s = document.createElement('span'); s.textContent = c.note;
      cap.append(b, s);
      count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(clips.length).padStart(2, '0')}`;
      if (!reduce) { const p = video.play(); if (p) p.catch(() => {}); }
    };
    const restart = () => {
      clearInterval(timer);
      if (!reduce) timer = setInterval(() => { if (!document.hidden && !deck.matches(':hover')) show(i + 1); }, 8000);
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
