// Mundo 03 — Realidad virtual & TouchDesigner.
// Red de nodos estilo TouchDesigner: cada proyecto es un nodo (arrastrable) con su video
// en vivo; los cables llevan la señal al nodo de salida, que se ve en un visor estéreo VR.
import { projectsOf, worldOf, t, tr, pad, asset } from '../data.js';
import { mouse } from '../ui/cursor.js';
import { ico } from '../ui/icons.js';

const UTIL = [
  { id: 'audio', type: 'CHOP', name: 'audiodevicein1', x: 0, y: 8 },
  { id: 'noise', type: 'TOP', name: 'noise1', x: 0, y: 40 },
  { id: 'feedback', type: 'TOP', name: 'feedback1', x: 0, y: 72 },
];
const LINKS = [['audio', 0], ['audio', 2], ['noise', 1], ['noise', 3], ['feedback', 4], ['feedback', 5], ['feedback', 1]];

export function renderVRWorld(app) {
  const w = worldOf('vr');
  const list = projectsOf('vr');
  let cur = 0;
  const pos = [[21, 0], [21, 34], [21, 68], [47, 4], [47, 38], [47, 72]];

  const el = document.createElement('div');
  el.className = 'world world--vr';
  el.innerHTML = `
  <header class="w-head">
    <p class="mono w-kicker">${ico('vr', 13)}${tr({ es: 'MUNDO', en: 'WORLD' })} ${w.index} // ${w.coords}</p>
    <h1 class="w-title">${tr(w.name)}</h1>
    <p class="mono dim w-hint">${t('nodesHint')}</p>
  </header>
  <section class="net">
    <svg class="net-wires" aria-hidden="true"></svg>
    ${UTIL.map((u) => `<div class="node node--util" data-id="${u.id}" style="left:${u.x}%;top:${u.y}%"><span class="node-h mono"><b>${u.type}</b>${u.name}</span><span class="node-viz mono">${u.type === 'CHOP' ? '<i class="node-wave"></i>' : '<i class="node-noise"></i>'}</span><i class="port port--out"></i></div>`).join('')}
    ${list.map((p, i) => `<div class="node node--proj" data-i="${i}" data-id="p${i}" style="left:${pos[i % pos.length][0]}%;top:${pos[i % pos.length][1]}%">
      <span class="node-h mono"><b>${p.nodeType || 'TOP'}</b>${p.id.replace(/-/g, '_')}</span>
      <span class="node-viz"><video muted loop playsinline preload="none" poster="${asset(p.poster)}" data-src="${asset(p.preview)}"></video></span>
      <span class="node-t">${p.title}</span>
      <i class="port port--in"></i><i class="port port--out"></i>
    </div>`).join('')}
    <div class="node node--out" data-id="out" style="left:74%;top:36%"><span class="node-h mono"><b>COMP</b>out1 → HMD</span><span class="node-viz mono out-flag">● LIVE</span><i class="port port--in"></i></div>
  </section>
  <section class="hmd" data-mode="monitor">
    <div class="hmd-lenses">
      <canvas class="hmd-c" width="960" height="540"></canvas>
      <span class="hmd-nose" aria-hidden="true"></span>
    </div>
    <div class="hmd-bar mono">
      <p class="dim hmd-spec">${ico('vr', 12)}<span class="hmd-spec-txt">OUT1 · 16:9 · 60FPS · REAL-TIME</span></p>
      <div class="seg hmd-modes" role="group" aria-label="Modo de visor">
        <button type="button" data-hmode="monitor" class="on">${ico('pixelmap', 11)}OUT1 TD</button>
        <button type="button" data-hmode="visor">${ico('vr', 11)}VR VISOR</button>
      </div>
    </div>
    <video class="hmd-src" muted loop playsinline crossorigin="anonymous"></video>
  </section>
  <article class="w-info">
    <p class="mono w-info-k"></p>
    <h2 class="w-info-t"></h2>
    <p class="w-info-s"></p>
    <div class="w-info-cta"></div>
  </article>`;
  app.appendChild(el);

  const net = el.querySelector('.net');
  const svg = el.querySelector('.net-wires');
  const nodes = [...el.querySelectorAll('.node')];
  const byId = (id) => el.querySelector(`.node[data-id="${id}"]`);

  // ---- cables
  const pairs = [
    ...LINKS.map(([a, b]) => [a, 'p' + b]),
    ...list.map((_, i) => ['p' + i, 'out']),
  ].filter(([a, b]) => byId(a) && byId(b));
  svg.innerHTML = pairs.map(([a, b]) => `<path data-a="${a}" data-b="${b}" class="wire ${b === 'out' ? 'wire--out' : ''}"/>`).join('');
  const portPos = (n, which) => {
    const nr = net.getBoundingClientRect();
    const p = n.querySelector(which === 'out' ? '.port--out' : '.port--in').getBoundingClientRect();
    return [p.left + p.width / 2 - nr.left, p.top + p.height / 2 - nr.top];
  };
  const drawWires = () => {
    const r = net.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    svg.querySelectorAll('path').forEach((path) => {
      const [x1, y1] = portPos(byId(path.dataset.a), 'out');
      const [x2, y2] = portPos(byId(path.dataset.b), 'in');
      const dx = Math.max(40, Math.abs(x2 - x1) * 0.5);
      path.setAttribute('d', `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`);
      path.classList.toggle('on', path.dataset.a === 'p' + cur || (path.dataset.b === 'p' + cur));
    });
  };

  // ---- arrastrar nodos
  nodes.forEach((n) => {
    let sx, sy, ox, oy, moved;
    n.addEventListener('pointerdown', (e) => {
      const r = net.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = n.offsetLeft; oy = n.offsetTop; moved = false;
      n.setPointerCapture(e.pointerId); n.classList.add('drag');
      const move = (ev) => {
        const nx = Math.min(r.width - n.offsetWidth, Math.max(0, ox + ev.clientX - sx));
        const ny = Math.min(r.height - n.offsetHeight, Math.max(0, oy + ev.clientY - sy));
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 4) moved = true;
        n.style.left = (nx / r.width) * 100 + '%'; n.style.top = (ny / r.height) * 100 + '%';
        drawWires();
      };
      const up = () => {
        n.classList.remove('drag');
        n.removeEventListener('pointermove', move); n.removeEventListener('pointerup', up);
        if (!moved && n.dataset.i) select(+n.dataset.i);
      };
      n.addEventListener('pointermove', move); n.addEventListener('pointerup', up);
    });
  });

  // ---- videos dentro de los nodos: se cargan al entrar en pantalla
  const nodeVids = [...el.querySelectorAll('.node-viz video')];
  nodeVids.forEach((v) => { v.src = v.dataset.src; v.play().catch(() => {}); });

  // ---- visor híbrido: Monitor 16:9 completo para TouchDesigner / Visor VR panorámico wide-FOV sin recortar
  const hmdEl = el.querySelector('.hmd');
  const specTxt = el.querySelector('.hmd-spec-txt');
  const modeBtns = [...el.querySelectorAll('[data-hmode]')];
  const src = el.querySelector('.hmd-src');
  const cv = el.querySelector('.hmd-c');
  const ctx = cv.getContext('2d');
  let hmdMode = 'monitor';
  let userPinnedMode = false;

  const setHmdMode = (mode, manual = false) => {
    hmdMode = mode;
    if (manual) userPinnedMode = true;
    hmdEl.dataset.mode = mode;
    modeBtns.forEach((b) => b.classList.toggle('on', b.dataset.hmode === mode));
    specTxt.textContent = mode === 'visor'
      ? `${t('headset')} · 6DOF · 90Hz · FOV 110°`
      : 'OUT1 MONITOR · 16:9 · 60FPS · REAL-TIME';
  };
  modeBtns.forEach((b) => b.addEventListener('click', () => setHmdMode(b.dataset.hmode, true)));

  let raf, hx = 0, hy = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    hx += (mouse.nx - hx) * 0.08; hy += (mouse.ny - hy) * 0.08;
    const W = cv.width, H = cv.height;
    ctx.fillStyle = '#030505'; ctx.fillRect(0, 0, W, H);

    if (src.readyState >= 2) {
      const vw = src.videoWidth || 16, vh = src.videoHeight || 9;
      if (hmdMode === 'monitor') {
        // Encuadre completo sin recortes (ideal para redes de TouchDesigner y video 16:9)
        const s = Math.min(W / vw, H / vh);
        const dw = vw * s, dh = vh * s;
        ctx.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else {
        // Visor VR panorámico wide-FOV: mantiene encuadre completo con paralaje sutil 6DOF
        const zoom = 1.05;
        const s = Math.min(W / vw, H / vh) * zoom;
        const dw = vw * s, dh = vh * s;
        ctx.drawImage(src, (W - dw) / 2 - hx * 16, (H - dh) / 2 + hy * 10, dw, dh);
      }
    }

    if (hmdMode === 'visor') {
      // Óptica de gafas VR panorámicas (viñeteado suave en bordes + sutil reflejo dual + HUD 6DOF)
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.76, 'rgba(0,0,0,0.18)');
      g.addColorStop(1, 'rgba(2,5,5,0.82)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Reflejo óptico sutil de lentes duales sin tapar contenido
      ctx.strokeStyle = 'rgba(77,245,193,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(W * 0.3, H * 0.5, W * 0.25, H * 0.44, 0, 0, Math.PI * 2);
      ctx.ellipse(W * 0.7, H * 0.5, W * 0.25, H * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Retícula central 6DOF con paralaje
      const rx = W / 2 + hx * 18, ry = H / 2 - hy * 12;
      ctx.strokeStyle = 'rgba(77,245,193,0.58)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.moveTo(rx - 24, ry); ctx.lineTo(rx - 14, ry);
      ctx.moveTo(rx + 14, ry); ctx.lineTo(rx + 24, ry);
      ctx.moveTo(rx, ry - 20); ctx.lineTo(rx, ry - 14);
      ctx.moveTo(rx, ry + 14); ctx.lineTo(rx, ry + 20);
      ctx.stroke();

      // Telemetría YAW / PITCH centrada dentro del borde superior curvo del visor
      ctx.fillStyle = 'rgba(77,245,193,0.88)';
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillText(`VR 6DOF · YAW ${(hx * 45).toFixed(1)}° · PITCH ${(hy * 30).toFixed(1)}°`, 62, 30);
    } else {
      // Encuadre técnico TouchDesigner OUT1 (esquinas [ ] discretas + estado LIVE)
      const b = 18, m = 14;
      ctx.strokeStyle = 'rgba(77,245,193,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(m, m + b); ctx.lineTo(m, m); ctx.lineTo(m + b, m);
      ctx.moveTo(W - m - b, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + b);
      ctx.moveTo(m, H - m - b); ctx.lineTo(m, H - m); ctx.lineTo(m + b, H - m);
      ctx.moveTo(W - m - b, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - b);
      ctx.stroke();

      ctx.fillStyle = 'rgba(4,9,8,0.72)';
      ctx.fillRect(m + 8, m + 6, 152, 22);
      ctx.fillStyle = 'rgba(77,245,193,0.92)';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText('● OUT1 // TOP LIVE', m + 16, m + 21);
    }
  };
  loop();

  function select(i) {
    cur = i;
    const p = list[i];
    nodes.forEach((n) => n.classList.toggle('on', n.dataset.i === String(i)));
    src.src = asset(p.preview); src.play().catch(() => {});
    if (!userPinnedMode) {
      const isVR = /vr|tavern/i.test(`${p.id} ${p.nodeType || ''}`);
      setHmdMode(isVR ? 'visor' : 'monitor', false);
    }
    drawWires();
    el.querySelector('.w-info-k').textContent = `${(p.nodeType || 'NODE')} ${pad(i + 1)} / ${pad(list.length)} · ${p.year} · ${tr(p.role)}`;
    el.querySelector('.w-info-t').textContent = p.title;
    el.querySelector('.w-info-s').textContent = tr(p.summary);
    el.querySelector('.w-info-cta').innerHTML = `<a class="pill pill--fill" href="#/p/${p.id}">${ico('gallery', 13)}${t('openGallery')}${ico('arrow', 13)}</a>`;
  }

  const ro = new ResizeObserver(drawWires);
  ro.observe(net);
  select(0);
  requestAnimationFrame(drawWires);

  return {
    name: 'world',
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect();
      [src, ...nodeVids].forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
    },
  };
}
