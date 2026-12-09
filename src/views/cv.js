// Hoja de vida interactiva y bilingüe a partir de content/resume.json
import { resume, site, worlds, t, tr, asset } from '../data.js';
import { bindReveal } from '../ui/fx.js';
import { lenis } from '../ui/scroll.js';
import { contactBlock, bindContact } from './home.js';
import { ico } from '../ui/icons.js';

// Etiquetas de categoría + pruebas en vivo vinculadas a cada experiencia del portafolio
const EXP_META = {
  'Antilife Studio': {
    cat: '3d',
    proofs: [
      { href: '#/w/games', label: { es: 'Taw Breaker & Opossum (3D)', en: 'Taw Breaker & Opossum (3D)' }, icon: 'games' },
    ],
  },
  'WAWADUQUE S.A.S': {
    cat: 'live',
    proofs: [
      { href: '#/w/stage', label: { es: 'Escenarios 3D & Pixelmaps', en: '3D Stages & Pixelmaps' }, icon: 'stage' },
    ],
  },
  'Breakfast Club & Salón Amador': {
    cat: 'live',
    proofs: [
      { href: '#/p/jensen-interceptor', label: { es: 'Jensen Interceptor Set', en: 'Jensen Interceptor Set' }, icon: 'stage' },
      { href: '#/p/td-magazine-fx', label: { es: 'TD Magazine FX', en: 'TD Magazine FX' }, icon: 'vr' },
    ],
  },
  'Telemedellín': {
    cat: '3d',
    proofs: [
      { href: '#/p/vr-telemedellin', label: { es: 'VR Game Telemedellín', en: 'VR Game Telemedellín' }, icon: 'vr' },
    ],
  },
  'Sónar Festival (Sónar Barcelona)': {
    cat: 'live',
    proofs: [
      { href: '#/p/sonar-park', label: { es: 'Sónar Park · Peter Blue', en: 'Sónar Park · Peter Blue' }, icon: 'stage' },
      { href: '#/p/alba-franch', label: { es: 'Sónar Park · Alba Franch', en: 'Sónar Park · Alba Franch' }, icon: 'stage' },
    ],
  },
  'Comfama': {
    cat: 'live',
    proofs: [
      { href: '#/w/vr', label: { es: 'TouchDesigner & Instalaciones', en: 'TouchDesigner & Installations' }, icon: 'vr' },
    ],
  },
};

const SKILL_ICONS = ['games', 'stage', 'motion'];
const SKILL_TIERS = [
  [5, 5, 5, 4, 5, 5],
  [5, 5, 5, 5, 4],
  [5, 5, 4, 5, 4, 5],
];

const REEL_SLIDES = [
  {
    id: 'stage',
    tab: { es: 'Stage', en: 'Stage' },
    title: { es: 'Visuales & Pixelmap 3D', en: 'Live Visuals & 3D Pixelmap' },
    sub: { es: 'Sónar Park · Jensen Interceptor · Resolume Arena', en: 'Sónar Park · Jensen Interceptor · Resolume Arena' },
    href: '#/w/stage',
    video: 'media/stages/jensen-interceptor/post_instagram_111.mp4',
    poster: 'media/stages/jensen-interceptor/post_instagram_111.poster.jpg',
  },
  {
    id: 'vr',
    tab: { es: 'TD / VR', en: 'TD / VR' },
    title: { es: 'TouchDesigner & Realidad Virtual', en: 'TouchDesigner & Virtual Reality' },
    sub: { es: 'Magazine FX GLSL · Meta Quest 3 · Spout 60fps', en: 'Magazine FX GLSL · Meta Quest 3 · Spout 60fps' },
    href: '#/w/vr',
    video: 'media/touchdesigner/magazine-fx/preview.mp4',
    poster: 'media/touchdesigner/magazine-fx/poster.jpg',
  },
  {
    id: 'motion',
    tab: { es: 'Motion', en: 'Motion' },
    title: { es: 'Motion Graphics & Identidad 3D', en: 'Motion Graphics & 3D Identity' },
    sub: { es: 'After Effects · Blender · Tipografía Cinética', en: 'After Effects · Blender · Kinetic Typography' },
    href: '#/w/motion',
    video: 'media/motion/darwin-reel/preview.mp4',
    poster: 'media/motion/darwin-reel/poster.jpg',
  },
  {
    id: 'games',
    tab: { es: 'Juegos', en: 'Games' },
    title: { es: 'Technical Art & Props 3D', en: 'Technical Art & 3D Props' },
    sub: { es: 'Unity URP · Taw Breaker · Opossum Atelier', en: 'Unity URP · Taw Breaker · Opossum Atelier' },
    href: '#/w/games',
    video: '',
    poster: 'media/opossum-atelier/renders/hero-beauty.jpg',
  },
];

function pipeBusSvg() {
  return `<div class="cv-pipe-bus" aria-hidden="true">
    <svg viewBox="0 0 72 120" preserveAspectRatio="none">
      <path class="cv-pipe-track" d="M0 24 C36 24, 36 42, 72 42" />
      <path class="cv-pipe-track" d="M0 60 L72 60" />
      <path class="cv-pipe-track" d="M0 96 C36 96, 36 78, 72 78" />
      <path class="cv-pipe-pulse" d="M0 24 C36 24, 36 42, 72 42" />
      <path class="cv-pipe-pulse cv-pipe-pulse--d2" d="M0 60 L72 60" />
      <path class="cv-pipe-pulse cv-pipe-pulse--d3" d="M0 96 C36 96, 36 78, 72 78" />
    </svg>
  </div>`;
}

export function renderCV(app) {
  const r = resume;
  const langKey = document.documentElement.lang === 'en' ? 'en' : 'es';
  const currentCount = r.experience.filter((x) => x.current).length;

  const el = document.createElement('div');
  el.className = 'cv';
  el.innerHTML = `
  <header class="cv-hero">
    <div class="cv-hero-main">
      <div class="cv-status-row">
        <span class="cv-avail"><i></i>${t('available')}</span>
        <span class="cv-loc">${site.city} · ${tr({ es: 'Remoto & Presencial', en: 'Remote & On-site' })}</span>
      </div>
      <h1 class="cv-name">${site.name}</h1>
      <p class="cv-role-lead">${tr(r.title)}</p>
      <p class="cv-summary-copy">${tr(r.summary)}</p>
      <div class="cv-actions">
        <a class="pill pill--fill" href="${asset('Sebastian_Hincapie_Resume.pdf')}" download data-magnetic="0.2">${ico('download', 14)}${t('downloadCv')}</a>
        <button class="pill" type="button" data-copy-email="${site.email}">${ico('mail', 14)}<span>${site.email}</span></button>
        <a class="pill" href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn${ico('external', 13)}</a>
        <button class="pill" type="button" data-print-cv>${ico('cv', 14)}${tr({ es: 'Imprimir', en: 'Print' })}</button>
      </div>
    </div>

    <aside class="cv-reel" aria-label="${tr({ es: 'Vista previa por disciplina', en: 'Live discipline preview' })}">
      <div class="cv-reel-head mono">
        <span>${tr({ es: 'PORTAFOLIO EN VIVO', en: 'LIVE WORK PREVIEW' })}</span>
        <span class="cv-reel-idx">01 / 04</span>
      </div>
      <div class="cv-reel-stage">
        <video muted loop playsinline autoplay></video>
        <img alt="" hidden>
        <div class="cv-reel-overlay">
          <div>
            <p class="cv-reel-title"></p>
            <p class="cv-reel-sub"></p>
          </div>
          <a class="cv-reel-go" href="#/w/stage">${tr({ es: 'Explorar', en: 'Explore' })}${ico('enter', 12)}</a>
        </div>
      </div>
      <div class="cv-reel-tabs" role="tablist">
        ${REEL_SLIDES.map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" class="${i === 0 ? 'on' : ''}" data-slide="${i}">${ico(s.id, 12)}${tr(s.tab)}</button>`).join('')}
      </div>
    </aside>
  </header>

  <section class="cv-hl-wrap" aria-label="${tr({ es: 'Indicadores clave', en: 'Key highlights' })}">
    <div class="cv-hl-grid">
      ${r.highlights.map((h) => `
      <div class="cv-hl-card" data-reveal>
        <b>${h.value}</b>
        <span>${tr(h.label)}</span>
      </div>`).join('')}
    </div>
  </section>

  <section class="cv-pipeline-sec">
    <div class="cv-sec-head" data-reveal>
      <div>
        <h2 class="cv-sec-title">${tr({ es: 'Arquitectura de producción', en: 'Production pipeline' })}</h2>
        <p class="cv-sec-sub">${tr({ es: 'Cómo conecto modelado 3D y motion con ejecución en tiempo real para escenarios, juegos y VR.', en: 'How I connect 3D asset creation and motion with real-time execution across live stages, games, and VR.' })}</p>
      </div>
    </div>
    <div class="cv-pipe-board" data-reveal>
      <div class="cv-pipe-col">
        <p class="cv-pipe-k mono">${ico('motion', 13)}${tr({ es: 'CREACIÓN 3D & MOTION', en: '3D & MOTION AUTHORING' })}</p>
        <h3>${tr({ es: 'Assets, loops y lookdev', en: 'Assets, loops & lookdev' })}</h3>
        <p>${tr({ es: 'Topología optimizada, UVs, animación cinética y renders listos para tiempo real.', en: 'Clean topology, UVs, kinetic animation, and real-time-ready look development.' })}</p>
        <ul class="cv-pipe-list"><li>Blender</li><li>Maya</li><li>After Effects</li><li>Premiere Pro</li></ul>
      </div>
      ${pipeBusSvg()}
      <div class="cv-pipe-col cv-pipe-col--core">
        <p class="cv-pipe-k mono">${ico('vr', 13)}${tr({ es: 'NÚCLEO EN TIEMPO REAL', en: 'REAL-TIME ENGINE CORE' })}</p>
        <h3>${tr({ es: 'Shaders, nodos y profiling', en: 'Shaders, nodes & profiling' })}</h3>
        <p>${tr({ es: 'Pipelines URP, GLSL, sistemas generativos en TouchDesigner y optimización a 60+ FPS.', en: 'Unity URP pipelines, GLSL shaders, generative TouchDesigner systems, and locked 60+ FPS profiling.' })}</p>
        <ul class="cv-pipe-list"><li>Unity URP</li><li>TouchDesigner</li><li>Shader & VFX Graph</li><li>Unreal Engine</li></ul>
      </div>
      ${pipeBusSvg()}
      <div class="cv-pipe-col">
        <p class="cv-pipe-k mono">${ico('stage', 13)}${tr({ es: 'SALIDA EN VIVO & BUILD', en: 'LIVE & INTERACTIVE OUTPUT' })}</p>
        <h3>${tr({ es: 'Escenarios, VR y juegos', en: 'Stages, VR & playable builds' })}</h3>
        <p>${tr({ es: 'Pixelmaps LED en Resolume, Spout de baja latencia, builds Steam y experiencias Quest 3.', en: 'Resolume LED pixelmaps, low-latency Spout routing, Steam builds, and Meta Quest 3 experiences.' })}</p>
        <ul class="cv-pipe-list"><li>Resolume Arena</li><li>Spout / DXV3</li><li>Meta Quest 3</li><li>Steam / PC</li></ul>
      </div>
    </div>
  </section>

  <section class="cv-exp-sec">
    <div class="cv-sec-head" data-reveal>
      <div>
        <h2 class="cv-sec-title">${t('experience')}</h2>
        <p class="cv-sec-sub">${tr({ es: 'Filtra por enfoque o abre directamente los proyectos en vivo desde cada rol.', en: 'Filter by discipline or jump straight into live portfolio proofs from each role.' })}</p>
      </div>
      <div class="cv-filter" role="tablist" aria-label="${tr({ es: 'Filtrar experiencia', en: 'Filter experience' })}">
        <button type="button" role="tab" aria-selected="true" class="on" data-exp-filter="all">${tr({ es: 'Todo', en: 'All' })} (${r.experience.length})</button>
        <button type="button" role="tab" aria-selected="false" data-exp-filter="current">${tr({ es: 'Actualidad', en: 'Current' })} (${currentCount})</button>
        <button type="button" role="tab" aria-selected="false" data-exp-filter="live">${tr({ es: 'Live & VJ', en: 'Live & VJ' })}</button>
        <button type="button" role="tab" aria-selected="false" data-exp-filter="3d">${tr({ es: '3D, Juegos & VR', en: '3D, Games & VR' })}</button>
      </div>
    </div>

    <div class="cv-timeline">
      <div class="cv-spine" aria-hidden="true"><i class="cv-spine-fill"></i></div>
      ${r.experience.map((x) => {
        const meta = EXP_META[x.company] || { cat: 'live', proofs: [] };
        const bullets = x.bullets[langKey] || x.bullets.es;
        return `
        <article class="cv-entry ${x.current ? 'is-current' : ''}" data-cat="${meta.cat}" data-current="${x.current ? '1' : '0'}" data-reveal>
          <div class="cv-entry-meta">
            <p class="cv-entry-dates">${tr(x.dates)}</p>
            ${x.current ? `<span class="cv-entry-now"><i></i>${tr({ es: 'En curso', en: 'Current' })}</span>` : ''}
            <p class="cv-entry-place">${x.place}</p>
          </div>
          <div class="cv-entry-body">
            <h3>${tr(x.role)}</h3>
            <p class="cv-entry-company">${x.company}</p>
            <ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
            ${meta.proofs.length ? `
            <div class="cv-proof-row">
              ${meta.proofs.map((pf) => `<a class="cv-proof" href="${pf.href}">${ico(pf.icon, 13)}<span>${tr(pf.label)}</span>${ico('arrow', 12)}</a>`).join('')}
            </div>` : ''}
          </div>
        </article>`;
      }).join('')}
    </div>
  </section>

  <section class="cv-skills-sec">
    <div class="cv-sec-head" data-reveal>
      <div>
        <h2 class="cv-sec-title">${t('skills')}</h2>
        <p class="cv-sec-sub">${tr({ es: 'Herramientas de producción que opero a diario en entregas comerciales y shows en vivo.', en: 'Production tools used daily across shipped game builds, installations, and live shows.' })}</p>
      </div>
    </div>
    <div class="cv-skills-grid">
      ${r.skills.map((s, si) => `
      <div class="cv-skill-card" data-reveal>
        <div class="cv-skill-card-head">
          ${ico(SKILL_ICONS[si] || 'hub', 16)}
          <h3>${tr(s.title)}</h3>
        </div>
        <ul class="cv-skill-items">
          ${s.items.map((item, ii) => {
            const level = (SKILL_TIERS[si] && SKILL_TIERS[si][ii]) || 4;
            return `<li><span>${item}</span><span class="cv-dots" aria-hidden="true">${Array.from({ length: 5 }, (_, k) => `<i class="${k < level ? 'on' : ''}"></i>`).join('')}</span></li>`;
          }).join('')}
        </ul>
      </div>`).join('')}
    </div>
  </section>

  <section class="cv-bottom-sec">
    <div class="cv-bottom-grid">
      <div>
        <div class="cv-sec-head" data-reveal>
          <h2 class="cv-sec-title">${t('education')}</h2>
        </div>
        <div class="cv-edu-list">
          ${r.education.map((e) => `
          <div class="cv-edu-card" data-reveal>
            <h3>${tr(e.title)}</h3>
            <p>${e.school} · ${e.place}</p>
            <p class="cv-edu-date">${tr(e.dates)}</p>
          </div>`).join('')}
        </div>
      </div>

      <div>
        <div class="cv-sec-head" data-reveal>
          <h2 class="cv-sec-title">${t('languages')}</h2>
        </div>
        <div class="cv-lang-list">
          ${r.languages.map((l) => {
            const pct = /native|nativo/i.test(tr(l.level)) ? 100 : 88;
            return `
            <div class="cv-lang-card" data-reveal>
              <div class="cv-lang-top"><b>${tr(l.name)}</b><span>${tr(l.level)}</span></div>
              <div class="cv-lang-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  </section>

  ${contactBlock()}`;
  app.appendChild(el);

  // ---- Interactive Live Signal Reel switcher
  const reelVid = el.querySelector('.cv-reel-stage video');
  const reelImg = el.querySelector('.cv-reel-stage img');
  const reelTitle = el.querySelector('.cv-reel-title');
  const reelSub = el.querySelector('.cv-reel-sub');
  const reelGo = el.querySelector('.cv-reel-go');
  const reelIdx = el.querySelector('.cv-reel-idx');
  const reelTabs = [...el.querySelectorAll('[data-slide]')];

  const showSlide = (idx) => {
    const s = REEL_SLIDES[idx] || REEL_SLIDES[0];
    reelTabs.forEach((b, k) => {
      b.classList.toggle('on', k === idx);
      b.setAttribute('aria-selected', k === idx);
    });
    reelTitle.textContent = tr(s.title);
    reelSub.textContent = tr(s.sub);
    reelGo.setAttribute('href', s.href);
    reelIdx.textContent = `0${idx + 1} / 0${REEL_SLIDES.length}`;
    if (s.video) {
      reelImg.hidden = true;
      reelVid.hidden = false;
      reelVid.poster = asset(s.poster);
      if (reelVid.dataset.src !== s.video) {
        reelVid.dataset.src = s.video;
        reelVid.src = asset(s.video);
      }
      reelVid.play().catch(() => {});
    } else {
      reelVid.pause();
      reelVid.hidden = true;
      reelImg.hidden = false;
      reelImg.src = asset(s.poster);
      reelImg.alt = tr(s.title);
    }
  };
  reelTabs.forEach((b) => b.addEventListener('click', () => showSlide(+b.dataset.slide)));
  showSlide(0);

  // ---- Experience filter
  const filterBtns = [...el.querySelectorAll('[data-exp-filter]')];
  const entries = [...el.querySelectorAll('.cv-entry')];
  filterBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.expFilter;
      filterBtns.forEach((x) => {
        x.classList.toggle('on', x === b);
        x.setAttribute('aria-selected', x === b);
      });
      entries.forEach((entry) => {
        const show = f === 'all'
          || (f === 'current' && entry.dataset.current === '1')
          || entry.dataset.cat === f;
        entry.hidden = !show;
      });
      lenis.resize();
      updateTimeline();
    });
  });

  // ---- Scroll-driven timeline spine progress (driven by existing Lenis scroll)
  const timeline = el.querySelector('.cv-timeline');
  const updateTimeline = () => {
    if (!timeline) return;
    const rect = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.65 - rect.top) / Math.max(1, rect.height)));
    timeline.style.setProperty('--tl-p', p.toFixed(3));
  };
  const offTimeline = lenis.on('scroll', updateTimeline);
  updateTimeline();

  // ---- Print button
  el.querySelector('[data-print-cv]')?.addEventListener('click', () => window.print());

  bindContact(el);
  const io = bindReveal(el);
  return {
    name: 'cv',
    destroy() {
      offTimeline?.();
      io.disconnect();
      reelVid.pause();
      reelVid.removeAttribute('src');
      reelVid.load();
    },
  };
}
