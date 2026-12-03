// Mundo 04 — Videojuegos & 3D Technical Art.
// "Press start" → selección de cartuchos → Taw Breaker (devlogs + impacto HDR) u
// Opossum Atelier (visor 3D de props FBX con wireframe y comparador render/topología).
import { projectsOf, worldOf, games, t, tr, pad, asset, posterOf, getLang } from '../data.js';
import { PropViewer } from '../gl/propviewer.js';
import { bindReveal, bindAutoplay } from '../ui/fx.js';
import { ico } from '../ui/icons.js';
import { lenis } from '../ui/scroll.js';

export function renderGamesWorld(app, initialCart = '') {
  const w = worldOf('games');
  const list = projectsOf('games');
  const el = document.createElement('div');
  el.className = 'world world--games';
  app.appendChild(el);
  let viewer = null, ios = [], keyHandler = null;
  let started = false, savedCart = '';
  try {
    started = sessionStorage.getItem('s32-start') === '1';
    savedCart = sessionStorage.getItem('s32-games-cart') || '';
  } catch { /* */ }

  const cleanup = () => {
    viewer?.destroy(); viewer = null;
    if (keyHandler) { removeEventListener('keydown', keyHandler); keyHandler = null; }
    lenis.start();
    ios.forEach((i) => i.disconnect()); ios = [];
    el.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
  };

  function title() {
    el.innerHTML = `
    <section class="g-title" tabindex="0">
      <p class="mono w-kicker">${ico('games', 13)}${tr({ es: 'MUNDO', en: 'WORLD' })} ${w.index} // PLAYER 1</p>
      <h1 class="g-logo" data-fit="125">${tr({ es: 'Videojuegos', en: 'Video games' })}</h1>
      <p class="mono dim">& 3D TECHNICAL ART</p>
      <button class="g-start mono" type="button" data-cursor="START">${ico('spark', 15)}${t('pressStart')}</button>
      <p class="mono dim g-hint">CLICK · TAP · ENTER</p>
    </section>`;
    const go = () => { try { sessionStorage.setItem('s32-start', '1'); } catch { /* */ } select(); };
    el.querySelector('.g-start').addEventListener('click', go);
    el.querySelector('.g-title').addEventListener('keydown', (e) => e.key === 'Enter' && go());
    el.querySelector('.g-title').focus({ preventScroll: true });
  }

  function select() {
    cleanup();
    try { sessionStorage.removeItem('s32-games-cart'); } catch { /* */ }
    if (location.hash.startsWith('#/w/games/')) history.replaceState(null, '', '#/w/games');
    el.innerHTML = `
    <header class="w-head">
      <p class="mono w-kicker">${ico('games', 13)}${tr({ es: 'MUNDO', en: 'WORLD' })} ${w.index} // ${w.coords}</p>
      <h1 class="w-title">${tr(w.name)}</h1>
      <p class="mono dim w-hint">${t('selectCart')}</p>
    </header>
    <div class="carts">
      ${list.map((p, i) => `
      <button class="cart" data-id="${p.id}" style="--i:${i}" data-cursor="INSERT">
        <span class="cart-notch" aria-hidden="true"></span>
        <span class="cart-label"><img src="${asset(p.poster)}" alt=""><span class="cart-shine"></span></span>
        <span class="cart-t">${p.title}</span>
        <span class="mono dim">${p.year} · ${(p.tools || []).slice(0, 2).join(' · ')}</span>
      </button>`).join('')}
    </div>`;
    el.querySelectorAll('.cart').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
        c.style.setProperty('--sx', `${(x + 0.5) * 100}%`);
      });
      c.addEventListener('pointerleave', () => (c.style.transform = ''));
      c.addEventListener('click', () => {
        c.classList.add('inserting');
        try { sessionStorage.setItem('s32-games-cart', c.dataset.id); } catch { /* */ }
        history.replaceState(null, '', `#/w/games/${c.dataset.id}`);
        setTimeout(() => (c.dataset.id === 'taw-breaker' ? taw() : opossum()), 380);
      });
    });
  }

  const head = (p) => `
    <header class="w-head g-head">
      <div class="g-actions">
        <button class="pill g-eject mono" type="button">${ico('eject', 13)}${tr({ es: 'Cartuchos', en: 'Cartridges' })}</button>
        ${p.steamUrl ? `<a class="pill pill--fill g-steam mono" href="${p.steamUrl}" target="_blank" rel="noopener" data-cursor="STEAM">${ico('external', 13)}${tr({ es: 'Ver en Steam', en: 'View on Steam' })}</a>` : ''}
      </div>
      <p class="mono w-kicker">${ico('games', 13)}${p.year} · ${tr(p.role)}</p>
      <h1 class="w-title">${p.title}</h1>
      <p class="g-sum">${tr(p.summary)}</p>
      <p class="tools-inline">${(p.tools || []).map((x) => `<span>${x}</span>`).join('')}</p>
    </header>`;

  function taw() {
    cleanup();
    const p = list.find((x) => x.id === 'taw-breaker');
    const trailer = p.gallery.find((g) => g.type === 'video');
    const caps = p.gallery.filter((g) => g.type === 'image');
    const contrib = games.tawContributions || null;
    const telemetry = games.tawTelemetry || [];
    const passes = games.tawLightingPasses || [];
    const comps = games.tawComparisons || [];

    el.innerHTML = `
    ${head(p)}

    ${contrib?.items?.length ? `
    <section class="g-contrib">
      <div class="g-hdr-row"><h2 class="mono dim">${tr({ es: 'Mis contribuciones clave — Technical Art', en: 'Core contributions — Technical Art' })}</h2></div>
      <div class="taw-contrib-grid">
        ${contrib.items.map((it) => `<div class="taw-contrib-card"><span class="mono taw-contrib-tag">${it.tag}</span><p>${tr(it.text)}</p></div>`).join('')}
      </div>
      ${contrib.teamNote ? `<p class="mono dim taw-team-note">${tr(contrib.teamNote)}</p>` : ''}
    </section>` : ''}

    ${comps.length ? `
    <section class="g-compare taw-compare">
      <div class="taw-sec-head">
        <p class="mono dim">${t('compare')}</p>
        <div class="seg mono taw-cmp-tabs">
          ${comps.map((cm, idx) => `<button type="button" data-c="${idx}" class="${idx === 0 ? 'on' : ''}">${tr(cm.label)}</button>`).join('')}
        </div>
      </div>
      <div class="cmp taw-cmp" data-cursor="↔">
        <img class="cmp-a" src="${asset(comps[0].before)}" alt="">
        <div class="cmp-b"><img src="${asset(comps[0].after)}" alt=""></div>
        <i class="cmp-bar"></i>
      </div>
      <p class="mono dim taw-cmp-cap">${tr(comps[0].caption)}</p>
    </section>` : ''}

    ${telemetry.length ? `
    <section class="g-telemetry">
      <div class="g-hdr-row"><h2 class="mono dim">${tr({ es: 'Telemetría real del motor — Escena del Templo', en: 'Measured engine telemetry — Temple Arena' })}</h2></div>
      <dl class="g-stats taw-stats mono">
        ${telemetry.map((item) => `<div><dt class="dim">${item.label}</dt><dd>${tr(item.value)}</dd></div>`).join('')}
      </dl>
    </section>` : ''}

    ${passes.length ? `
    <section class="g-passes">
      <div class="taw-sec-head">
        <div>
          <h2 class="mono dim">${tr({ es: `Desglose interactivo de iluminación, VFX y evolución (${passes.length} pases)`, en: `Interactive lighting, VFX & evolution breakdown (${passes.length} locked passes)` })}</h2>
        </div>
        <div class="seg mono taw-pass-tabs">
          ${passes.map((ps, idx) => `<button type="button" data-p="${idx}" class="${idx === passes.length - 1 ? 'on' : ''}">${tr(ps.short)}</button>`).join('')}
        </div>
      </div>
      <figure class="taw-pass-frame" data-cursor="+">
        <img class="taw-pass-img" src="${asset(passes[passes.length - 1].image)}" alt="">
        <figcaption class="mono taw-pass-cap">${tr(passes[passes.length - 1].caption)}</figcaption>
      </figure>
    </section>` : ''}

    <section class="g-trailer">
      <div class="g-hdr-row"><h2 class="mono dim">${tr({ es: 'Tráiler Oficial — Fase Alfa (Dirección y Edición)', en: 'Official Alpha Trailer — Direction & Editing' })}</h2></div>
      <video src="${asset(trailer.src)}" poster="${asset(trailer.poster)}" controls playsinline preload="metadata"></video>
      <span class="mono g-cap">${tr(trailer.caption)}</span>
    </section>

    <section class="g-hdr">
      <div class="g-hdr-row"><h2 class="mono">${t('captures')} · ${pad(caps.length)}</h2><button class="pill pill--fill g-flash" type="button" data-cursor="BOOM">${ico('spark', 14)}${t('hdrFlash')}</button></div>
      <div class="g-caps">${caps.map((c, idx) => `<figure class="g-capfig" data-lb="${idx}" data-cursor="+"><img src="${asset(c.src)}" alt="${tr(c.caption)}" loading="lazy"><figcaption class="mono">${tr(c.caption)}</figcaption></figure>`).join('')}</div>
    </section>

    <section class="g-devlogs">
      <h2 class="mono dim">${t('devlogs')}</h2>
      ${games.tawDevlogs.map((d) => `
      <article class="devlog" data-reveal>
        <div class="devlog-imgs"><img src="${asset(d.image)}" alt="" loading="lazy"><img src="${asset(d.extraImage)}" alt="" loading="lazy"></div>
        <div class="devlog-txt">
          <p class="mono devlog-n">DEVLOG ${d.num}</p>
          <h3>${tr(d.title)}</h3>
          <p>${tr(d.body)}</p>
          <ul class="mono">${(d.bullets[getLangKey()] || []).map((b) => `<li>${b}</li>`).join('')}</ul>
        </div>
      </article>`).join('')}
    </section>

    <div class="lightbox" hidden>
      <button class="lb-x mono" type="button">${t('close')}${ico('close', 12)}</button>
      <div class="lb-media"></div>
      <button class="lb-prev" type="button" aria-label="←">${ico('back', 16)}</button>
      <button class="lb-next" type="button" aria-label="→">${ico('arrow', 16)}</button>
      <span class="lb-n mono"></span>
    </div>`;

    el.querySelector('.g-eject').addEventListener('click', select);

    // 5-Pass Lighting Switcher
    let activePassIdx = Math.max(0, passes.length - 1);
    if (passes.length) {
      const passImg = el.querySelector('.taw-pass-img');
      const passCap = el.querySelector('.taw-pass-cap');
      el.querySelectorAll('.taw-pass-tabs button').forEach((btn) => {
        btn.addEventListener('click', () => {
          activePassIdx = +btn.dataset.p;
          el.querySelectorAll('.taw-pass-tabs button').forEach((b) => b.classList.toggle('on', b === btn));
          passImg.src = asset(passes[activePassIdx].image);
          passCap.textContent = tr(passes[activePassIdx].caption);
        });
      });
    }

    // Interactive A/B Drag Comparator
    if (comps.length) {
      const cmp = el.querySelector('.taw-cmp');
      const cmpA = cmp.querySelector('.cmp-a');
      const cmpB = cmp.querySelector('.cmp-b img');
      const cmpCap = el.querySelector('.taw-cmp-cap');
      const setCmp = (e) => {
        const r = cmp.getBoundingClientRect();
        cmp.style.setProperty('--x', `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))}%`);
      };
      cmp.addEventListener('pointermove', setCmp);
      cmp.addEventListener('pointerdown', setCmp);
      el.querySelectorAll('.taw-cmp-tabs button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ci = +btn.dataset.c;
          el.querySelectorAll('.taw-cmp-tabs button').forEach((b) => b.classList.toggle('on', b === btn));
          cmpA.src = asset(comps[ci].before);
          cmpB.src = asset(comps[ci].after);
          cmpCap.textContent = tr(comps[ci].caption);
        });
      });
    }

    // HDR Flash easter egg
    const flash = el.querySelector('.g-flash');
    flash.addEventListener('click', () => {
      const s = el.querySelector('.g-hdr');
      s.classList.remove('boom'); void s.offsetWidth; s.classList.add('boom');
    });

    // Fullscreen Lightbox for Captures & Lighting Passes
    const lb = el.querySelector('.lightbox');
    const lbm = lb.querySelector('.lb-media');
    let lbItems = caps.map((c) => ({ src: c.src, caption: tr(c.caption) }));
    let curLb = 0;
    const openLb = (items, index) => {
      lbItems = items;
      curLb = (index + lbItems.length) % lbItems.length;
      const item = lbItems[curLb];
      lbm.innerHTML = `<img src="${asset(item.src)}" alt="${item.caption}">`;
      lb.querySelector('.lb-n').textContent = `${pad(curLb + 1)} / ${pad(lbItems.length)}${item.caption ? ' · ' + item.caption : ''}`;
      lb.hidden = false;
      lenis.stop();
    };
    const closeLb = () => { lb.hidden = true; lbm.innerHTML = ''; lenis.start(); };

    el.querySelectorAll('.g-capfig').forEach((fig) => {
      fig.addEventListener('click', () => openLb(caps.map((c) => ({ src: c.src, caption: tr(c.caption) })), +fig.dataset.lb));
    });
    const passFrame = el.querySelector('.taw-pass-frame');
    if (passFrame) {
      passFrame.addEventListener('click', () => openLb(passes.map((ps) => ({ src: ps.image, caption: tr(ps.caption) })), activePassIdx));
    }

    lb.querySelector('.lb-x').addEventListener('click', closeLb);
    lb.querySelector('.lb-prev').addEventListener('click', () => openLb(lbItems, curLb - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => openLb(lbItems, curLb + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });

    keyHandler = (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') openLb(lbItems, curLb + 1);
      if (e.key === 'ArrowLeft') openLb(lbItems, curLb - 1);
    };
    addEventListener('keydown', keyHandler);

    ios.push(bindReveal(el));
    lenis.resize();
  }

  function opossum() {
    cleanup();
    const p = list.find((x) => x.id === 'opossum-atelier');
    const props = games.opossumProps;
    el.innerHTML = `
    ${head(p)}
    <section class="g-viewer">
      <div class="g-3d"><span class="g-loading mono">${t('loadingModel')}</span></div>
      <div class="g-viewer-ui">
        <div class="seg mono g-modes"><button data-m="shaded" class="on">${t('shaded')}</button><button data-m="wire">${t('wireframe')}</button><button data-m="hybrid">${t('hybrid')}</button></div>
        <div class="g-props">${props.map((x, i) => `<button class="g-prop ${i === 0 ? 'on' : ''}" data-i="${i}"><img src="${asset(x.beauty)}" alt="" loading="lazy"><span>${tr(x.name)}</span><span class="mono dim">${x.quads} quads</span></button>`).join('')}</div>
        <dl class="g-stats mono"></dl>
      </div>
    </section>
    <section class="g-compare">
      <p class="mono dim">${t('compare')}</p>
      <div class="cmp" data-cursor="↔">
        <img class="cmp-a" src="${asset(props[0].beauty)}" alt="">
        <div class="cmp-b"><img src="${asset(props[0].wireframe)}" alt=""></div>
        <i class="cmp-bar"></i>
      </div>
    </section>
    <section class="g-clips">
      <h2 class="mono dim">${t('gameplay')}</h2>
      <div class="g-clip-grid">${games.opossumClips.map((c) => `<figure><video src="${asset(c.src)}" poster="${asset(c.poster)}" muted loop playsinline preload="none" data-autoplay></video><figcaption><span class="mono">${c.num} · ${c.duration}</span> ${tr(c.title)}<br><span class="dim small">${tr(c.propsFeatured)}</span></figcaption></figure>`).join('')}</div>
    </section>`;
    el.querySelector('.g-eject').addEventListener('click', select);
    const loading = el.querySelector('.g-loading');
    viewer = new PropViewer(el.querySelector('.g-3d'), { onLoading: (on) => loading.classList.toggle('on', on) });
    if (import.meta.env.DEV) window.__prop = viewer;
    const stats = el.querySelector('.g-stats');
    const cmpA = el.querySelector('.cmp-a'), cmpB = el.querySelector('.cmp-b img');
    const pick = (i) => {
      const x = props[i];
      el.querySelectorAll('.g-prop').forEach((b, k) => b.classList.toggle('on', k === i));
      viewer.load(x);
      stats.innerHTML = `<div><dt class="dim">${x.code}</dt><dd>${tr(x.category)}</dd></div><div><dt class="dim">QUADS</dt><dd>${x.quads}</dd></div><div><dt class="dim">GPU TRIS</dt><dd>${x.gpuTris}</dd></div><div><dt class="dim">MAPS</dt><dd>${x.maps}</dd></div>`;
      cmpA.src = asset(x.beauty); cmpB.src = asset(x.wireframe);
    };
    el.querySelectorAll('.g-prop').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i)));
    el.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b));
      viewer.setMode(b.dataset.m);
    }));
    // comparador: arrastrar o pasar el cursor
    const cmp = el.querySelector('.cmp');
    const setCmp = (e) => { const r = cmp.getBoundingClientRect(); cmp.style.setProperty('--x', `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))}%`); };
    cmp.addEventListener('pointermove', setCmp);
    cmp.addEventListener('pointerdown', setCmp);
    pick(0);
    ios.push(bindAutoplay(el));
  }

  const targetCart = initialCart || savedCart;
  if (targetCart === 'taw-breaker') {
    try { sessionStorage.setItem('s32-start', '1'); sessionStorage.setItem('s32-games-cart', 'taw-breaker'); } catch { /* */ }
    taw();
  } else if (targetCart === 'opossum-atelier') {
    try { sessionStorage.setItem('s32-start', '1'); sessionStorage.setItem('s32-games-cart', 'opossum-atelier'); } catch { /* */ }
    opossum();
  } else if (started) select();
  else title();

  return { name: 'world', destroy: cleanup };
}

const getLangKey = () => getLang();
export { posterOf, pad };
