// Clínica Lumière — modelo demonstrativo · animações com Anime.js v4
import {
  animate, stagger, createTimeline, onScroll, createDrawable, splitText, createSpring, utils,
} from './assets/vendor/anime.esm.min.js';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;
const $$ = (sel, ctx = document) => Array.from((ctx || document).querySelectorAll(sel));

window.__LUMIERE_ANIME__ = { loaded: true, version: '4.5.0', reduced: reduceMotion };

/* ---------------------------------------------------------------- WhatsApp */
const cfg = window.LUMIERE_CONFIG || {};
const numero = String(cfg.whatsapp || '').replace(/\D/g, '');
const waLinks = $$('.js-wa');
waLinks.forEach((a) => {
  const msg = a.getAttribute('data-msg') || '';
  if (numero) {
    a.setAttribute('href', 'https://wa.me/' + numero + '?text=' + encodeURIComponent(msg));
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  } else {
    a.setAttribute('href', '#agendar');
    a.removeAttribute('target');
  }
});

const toast = document.getElementById('toast');
let toastTimer;
let toastAnim;
function showToast(text) {
  if (!toast) return;
  toast.querySelector('.toast-text').textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  if (!reduceMotion) {
    if (toastAnim) toastAnim.cancel();
    toastAnim = animate(toast, { opacity: [0, 1], translate: ['0 18px', '0 0px'], scale: [0.96, 1], duration: 650, ease: createSpring({ stiffness: 160, damping: 16 }) });
  }
  toastTimer = setTimeout(() => {
    if (reduceMotion) { toast.hidden = true; return; }
    animate(toast, { opacity: [1, 0], translate: ['0 0px', '0 12px'], duration: 350, ease: 'inQuad', onComplete: () => { toast.hidden = true; } });
  }, 5200);
}

if (!numero) {
  waLinks.forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('Esta página é um modelo demonstrativo. No site da clínica, este botão abre o WhatsApp dela com a mensagem já preenchida.');
    });
  });
}

/* ---------------------------------------------------------------- Header */
const header = document.querySelector('.site-header');
const onHeaderScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onHeaderScroll, { passive: true });
onHeaderScroll();

/* ---------------------------------------------------------------- FAQ */
const faqItems = $$('.faq-item');
function closeFaq(item) {
  const body = item.querySelector('.faq-body');
  item.classList.remove('is-open');
  if (reduceMotion) { item.open = false; return; }
  animate(body, {
    height: [body.offsetHeight, 0], opacity: [1, 0], duration: 380, ease: 'inOutCubic',
    onComplete: () => { item.open = false; utils.set(body, { height: 'auto', opacity: 1 }); },
  });
}
function openFaq(item) {
  const body = item.querySelector('.faq-body');
  item.open = true;
  item.classList.add('is-open');
  if (reduceMotion) return;
  animate(body, { height: [0, body.scrollHeight], opacity: [0, 1], duration: 520, ease: 'outCubic', onComplete: () => utils.set(body, { height: 'auto' }) });
  animate(body.querySelector('p'), { y: [10, 0], duration: 600, delay: 80, ease: 'outCubic' });
}
faqItems.forEach((item) => {
  const summary = item.querySelector('summary');
  summary.addEventListener('click', (e) => {
    e.preventDefault();
    const willOpen = !item.open;
    faqItems.forEach((o) => { if (o !== item && o.open) closeFaq(o); });
    if (willOpen) openFaq(item); else closeFaq(item);
  });
});

/* ---------------------------------------------------------------- Sem animação */
function showAll() {
  root.classList.add('anim-fallback');
  $$('.journey-step').forEach((s) => s.classList.add('is-lit'));
}

if (reduceMotion) {
  showAll();
} else {
  try {
    initAnimations();
    root.classList.add('anim-ready');
    window.__LUMIERE_ANIME__.ready = true;
  } catch (err) {
    console.warn('Animação indisponível, exibindo conteúdo estático.', err);
    showAll();
    window.__LUMIERE_ANIME__.error = String(err);
  }
}

function initAnimations() {
  /* 1. Barra de progresso */
  animate('#scroll-progress-bar', {
    scaleX: [0, 1],
    ease: 'linear',
    autoplay: onScroll({ sync: 0.25 }),
  });

  /* 2. Coreografia do Hero */
  const title = document.getElementById('hero-title');
  let words = [];
  try {
    const split = splitText(title, { words: { wrap: 'clip' }, chars: false });
    words = split.words || [];
  } catch (e) { words = []; }
  utils.set(title, { opacity: 1 });
  if (words.length) utils.set(words, { y: '110%', opacity: 0 });

  const ornament = $$('.hero-ornament path, .hero-ornament circle');
  const drawables = ornament.length ? createDrawable(ornament) : [];
  if (drawables.length) utils.set(drawables, { draw: '0 0' });

  const tl = createTimeline({ defaults: { ease: 'outExpo' } });
  tl.add('.hero-frame', { opacity: [0, 1], clipPath: ['inset(100% 0% 0% 0% round 260px)', 'inset(0% 0% 0% 0% round 260px)'], duration: 1600, ease: 'inOutQuart' }, 0)
    .add('.hero-frame img', { scale: [1.25, 1.08], duration: 2200, ease: 'outQuart' }, 0)
    .add('.hero-arch-outline', { opacity: [0, 1], duration: 1200 }, 500)
    .add('.hero-eyebrow', { opacity: [0, 1], x: [-18, 0], duration: 1000 }, 200);
  if (words.length) {
    tl.add(words, { y: ['110%', '0%'], opacity: [0, 1], duration: 1300, delay: stagger(70) }, 350);
  } else {
    tl.add(title, { opacity: [0, 1], y: [30, 0], duration: 1200 }, 350);
  }
  tl.add('.hero-ornament', { opacity: [0, 1], duration: 300 }, 900);
  if (drawables.length) tl.add(drawables, { draw: ['0 0', '0 1'], duration: 1200, delay: stagger(120), ease: 'inOutQuart' }, 900);
  tl.add('.hero-lead', { opacity: [0, 1], y: [24, 0], duration: 1100 }, 1150)
    .add('.hero-actions .btn', { opacity: [0, 1], y: [22, 0], duration: 1000, delay: stagger(120) }, 1300)
    .add('.hero-seals li', { opacity: [0, 1], y: [16, 0], duration: 900, delay: stagger(110) }, 1500)
    .add('.float-card', { opacity: [0, 1], y: [30, 0], scale: [0.94, 1], duration: 1200, delay: stagger(180) }, 1400)
    .add('.scroll-cue', { opacity: [0, 1], duration: 900 }, 2000);

  // Aura luminosa suave
  animate('.aura-1', { x: [0, -60, 20, 0], y: [0, 40, -20, 0], scale: [1, 1.12, 0.96, 1], duration: 18000, loop: true, ease: 'inOutSine' });
  animate('.aura-2', { x: [0, 70, -30, 0], y: [0, -40, 30, 0], scale: [1, 0.92, 1.1, 1], duration: 22000, loop: true, ease: 'inOutSine' });
  animate('.aura-3', { x: [0, 40, -40, 0], y: [0, -30, 20, 0], opacity: [0.4, 0.8, 0.4], duration: 14000, loop: true, ease: 'inOutSine' });

  // Fundo cinematográfico do Hero: Ken Burns lento + véus de luz + poeira dourada
  const bgImg = document.getElementById('hero-bg-img');
  if (bgImg) {
    animate(bgImg, {
      scale: [1.06, 1.18],
      x: ['0%', '-2.5%'],
      y: ['0%', '1.5%'],
      duration: 26000,
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });
  }
  animate('.beam-1', { x: ['-30%', '120%'], opacity: [0, 0.9, 0.9, 0], duration: 16000, loop: true, ease: 'inOutSine' });
  animate('.beam-2', { x: ['140%', '-60%'], opacity: [0, 0.7, 0.7, 0], duration: 21000, loop: true, ease: 'inOutSine', delay: 2500 });
  animate('.beam-3', { x: ['-20%', '60%'], opacity: [0.2, 0.85, 0.2], duration: 18000, loop: true, alternate: true, ease: 'inOutSine' });

  const dustBox = document.getElementById('hero-dust');
  if (dustBox) {
    const count = isDesktop() ? 34 : 20;
    const frag = document.createDocumentFragment();
    const particles = [];
    for (let i = 0; i < count; i++) {
      const d = document.createElement('span');
      const bokeh = i % 6 === 0;
      d.className = 'dust' + (bokeh ? ' is-bokeh' : '');
      const size = bokeh ? 14 + Math.random() * 22 : 2 + Math.random() * 3.5;
      d.style.width = size + 'px';
      d.style.height = size + 'px';
      d.style.left = (Math.random() * 100) + '%';
      d.style.top = (Math.random() * 100) + '%';
      frag.appendChild(d);
      particles.push(d);
    }
    dustBox.appendChild(frag);
    particles.forEach((d, i) => {
      const driftX = (Math.random() - 0.5) * 80;
      const rise = 60 + Math.random() * 140;
      animate(d, {
        y: [rise * 0.4, -rise],
        x: [0, driftX],
        opacity: [0, 0.35 + Math.random() * 0.55, 0],
        scale: [0.6, 1.15, 0.7],
        duration: 9000 + Math.random() * 9000,
        delay: Math.random() * 6000,
        loop: true,
        ease: 'inOutSine',
      });
    });
  }

  // Malha de linhas orgânicas: desenho suave na entrada + deriva lenta contínua
  const meshPaths = $$('.hero-mesh path');
  if (meshPaths.length) {
    try {
      const md = createDrawable(meshPaths);
      utils.set(md, { draw: '0 0' });
      animate(md, { draw: ['0 0', '0 1'], duration: 3200, delay: stagger(180), ease: 'inOutQuart' });
    } catch (e) { /* mantém linhas visíveis */ }
    animate('.hero-mesh .mesh-lines', { x: [0, -26], y: [0, 10], duration: 14000, loop: true, alternate: true, ease: 'inOutSine' });
    animate('.hero-mesh .mesh-arcs', { opacity: [0.6, 1], duration: 7000, loop: true, alternate: true, ease: 'inOutSine' });
  }

  // Parallax do fundo no scroll
  animate('.hero-bg-parallax', { y: ['0%', '12%'], ease: 'linear', autoplay: onScroll({ target: '.hero', enter: 'top top', leave: 'bottom top', sync: 0.4 }) });
  animate('.hero-dust', { y: ['0%', '-8%'], ease: 'linear', autoplay: onScroll({ target: '.hero', enter: 'top top', leave: 'bottom top', sync: 0.4 }) });

  // Parallax sutil do fundo com o mouse (desktop)
  if (finePointer) {
    const heroSection = document.querySelector('.hero');
    const bgPar = document.getElementById('hero-bg-parallax');
    const dust = document.getElementById('hero-dust');
    if (heroSection && bgPar) {
      let raf = 0, tx = 0, ty = 0;
      heroSection.addEventListener('pointermove', (e) => {
        const r = heroSection.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5);
        ty = ((e.clientY - r.top) / r.height - 0.5);
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          animate(bgPar, { x: tx * -22, y: ty * -14, duration: 900, ease: 'outQuad', composition: 'blend' });
          if (dust) animate(dust, { x: tx * 18, duration: 1100, ease: 'outQuad', composition: 'blend' });
        });
      });
    }
  }

  // Cards flutuantes
  animate('.float-card-a', { y: [0, -10], duration: 3200, loop: true, alternate: true, ease: 'inOutSine', delay: 2600 });
  animate('.float-card-b', { y: [0, 12], duration: 3800, loop: true, alternate: true, ease: 'inOutSine', delay: 2800 });

  // Parallax leve no hero ao rolar
  const heroScroll = () => onScroll({ target: '.hero', enter: 'top top', leave: 'bottom top', sync: 0.4 });
  animate('.hero-frame img', { y: ['0%', '10%'], ease: 'linear', autoplay: heroScroll() });
  animate('.hero-copy', { y: [0, isDesktop() ? -60 : -24], opacity: [1, 0.25], ease: 'linear', autoplay: heroScroll() });
  animate('.float-card-a', { y: [0, -50], ease: 'linear', autoplay: heroScroll() , composition: 'blend' });
  animate('.float-card-b', { y: [0, 60], ease: 'linear', autoplay: heroScroll(), composition: 'blend' });

  // Botão magnético (desktop)
  if (finePointer) {
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        animate(btn, { x, y, duration: 400, ease: 'outQuad', composition: 'replace' });
      });
      btn.addEventListener('pointerleave', () => {
        animate(btn, { x: 0, y: 0, duration: 900, ease: createSpring({ stiffness: 140, damping: 10 }) });
      });
    });
  }

  // Física de mola no toque/clique dos botões
  $$('.btn, .filter, .proc-link').forEach((el) => {
    el.addEventListener('pointerdown', () => animate(el, { scale: 0.96, duration: 160, ease: 'outQuad' }));
    const release = () => animate(el, { scale: 1, duration: 800, ease: createSpring({ stiffness: 220, damping: 11 }) });
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('pointercancel', release);
  });

  /* 3. Marquee infinito */
  const track = document.getElementById('marquee-track');
  const group = track.querySelector('.marquee-group');
  const copies = Math.max(2, Math.ceil((window.innerWidth * 2) / group.offsetWidth) + 1);
  for (let i = 1; i < copies; i++) {
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  }
  const marquee = animate(track, {
    x: [0, -group.offsetWidth],
    duration: Math.max(18000, group.offsetWidth * 22),
    ease: 'linear',
    loop: true,
  });
  const marqueeBox = document.querySelector('.marquee');
  marqueeBox.addEventListener('pointerenter', () => animate(marquee, { speed: 0.15, duration: 600 }));
  marqueeBox.addEventListener('pointerleave', () => animate(marquee, { speed: 1, duration: 600 }));

  /* 4. Revelações no scroll */
  $$('.reveal').forEach((el) => {
    animate(el, {
      opacity: [0, 1], y: [28, 0], duration: 1100, ease: 'outExpo',
      autoplay: onScroll({ target: el, enter: 'bottom-=8% top', repeat: false }),
    });
  });

  // Títulos: linhas/palavras em cascata
  $$('.reveal-title').forEach((h) => {
    let ws = [];
    try { ws = splitText(h, { words: { wrap: 'clip' } }).words || []; } catch (e) { ws = []; }
    utils.set(h, { opacity: 1 });
    if (ws.length) {
      utils.set(ws, { y: '105%', opacity: 0 });
      animate(ws, {
        y: ['105%', '0%'], opacity: [0, 1], duration: 1200, delay: stagger(55), ease: 'outExpo',
        autoplay: onScroll({ target: h, enter: 'bottom-=10% top', repeat: false }),
      });
    } else {
      animate(h, { opacity: [0, 1], y: [24, 0], duration: 1100, ease: 'outExpo', autoplay: onScroll({ target: h, enter: 'bottom-=10% top' }) });
    }
  });

  // Imagens editoriais: máscara + parallax
  $$('.reveal-media').forEach((m) => {
    const masks = m.matches('figure') ? [m] : $$('.dif-media-main, .dif-media-small', m);
    animate(m, { opacity: [0, 1], duration: 900, ease: 'outQuart', autoplay: onScroll({ target: m, enter: 'bottom-=10% top', repeat: false }) });
    animate(masks, {
      clipPath: ['inset(14% 10% 14% 10%)', 'inset(0% 0% 0% 0%)'], duration: 1600, delay: stagger(180), ease: 'outQuart',
      autoplay: onScroll({ target: m, enter: 'bottom-=10% top', repeat: false }),
    });
  });
  $$('.dif-media-main img, .loc-media img, .cta-img').forEach((img) => {
    utils.set(img, { scale: 1.12 });
    animate(img, {
      y: ['-5%', '5%'], ease: 'linear',
      autoplay: onScroll({ target: img.parentElement, enter: 'bottom top', leave: 'top bottom', sync: 0.5 }),
    });
  });
  animate('.dif-media-small', {
    y: [40, -30], ease: 'linear',
    autoplay: onScroll({ target: '.dif-media', enter: 'bottom top', leave: 'top bottom', sync: 0.6 }),
  });

  // Cards e depoimentos em cascata
  const cascade = (selector, container, extra = {}) => {
    const els = $$(selector);
    if (!els.length) return;
    animate(els, {
      opacity: [0, 1], y: [46, 0], scale: [0.97, 1], duration: 1200, delay: stagger(110), ease: 'outExpo',
      autoplay: onScroll({ target: container, enter: 'bottom-=12% top', repeat: false }),
      ...extra,
    });
  };
  cascade('.proc-card', '#proc-grid');
  cascade('.review', '.reviews');

  /* 5. Filtros de procedimentos */
  const filters = $$('.filter');
  const pill = document.getElementById('filter-pill');
  const cards = $$('.proc-card');
  function movePill(btn, instant) {
    const x = btn.offsetLeft;
    const w = btn.offsetWidth;
    if (instant || reduceMotion) { utils.set(pill, { x, width: w }); return; }
    animate(pill, { x, width: w, duration: 700, ease: createSpring({ stiffness: 170, damping: 18 }) });
  }
  const activeBtn = () => filters.find((f) => f.classList.contains('is-active')) || filters[0];
  requestAnimationFrame(() => movePill(activeBtn(), true));
  window.addEventListener('resize', () => movePill(activeBtn(), true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => movePill(activeBtn(), true));

  let filtering = false;
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-active') || filtering) return;
      filters.forEach((f) => { f.classList.remove('is-active'); f.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      movePill(btn);
      const f = btn.dataset.filter;
      const visible = cards.filter((c) => !c.classList.contains('is-hidden'));
      filtering = true;
      animate(visible, {
        opacity: [1, 0], y: [0, 14], scale: [1, 0.97], duration: 260, delay: stagger(30), ease: 'inQuad',
        onComplete: () => {
          cards.forEach((c) => {
            const show = f === 'all' || c.dataset.cat === f;
            c.classList.toggle('is-hidden', !show);
          });
          const next = cards.filter((c) => !c.classList.contains('is-hidden'));
          utils.set(next, { opacity: 0, y: 30, scale: 0.96 });
          animate(next, {
            opacity: [0, 1], y: [30, 0], scale: [0.96, 1], duration: 900, delay: stagger(80),
            ease: createSpring({ stiffness: 120, damping: 14 }),
            onComplete: () => { filtering = false; },
          });
        },
      });
    });
  });

  // Tilt 3D + spotlight
  if (finePointer) {
    $$('.tilt, .tilt-soft').forEach((card) => {
      const max = card.classList.contains('tilt-soft') ? 3 : 6;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        animate(card, {
          rotateY: (px - 0.5) * max * 2,
          rotateX: (0.5 - py) * max * 2,
          duration: 350, ease: 'outQuad', composition: 'replace',
        });
      });
      card.addEventListener('pointerleave', () => {
        animate(card, { rotateX: 0, rotateY: 0, duration: 900, ease: createSpring({ stiffness: 120, damping: 12 }) });
      });
    });
  }

  /* 6. Contadores */
  const counters = $$('.counter');
  counters.forEach((el) => { el.textContent = formatCount(el, 0); });
  const statsBox = document.getElementById('numeros');
  animate('.stat', {
    opacity: [0, 1], y: [30, 0], duration: 1100, delay: stagger(120), ease: 'outExpo',
    autoplay: onScroll({ target: statsBox, enter: 'bottom-=10% top', repeat: false }),
  });
  let counted = false;
  const runCounters = () => {
    if (counted) return;
    counted = true;
    counters.forEach((el, i) => {
      const to = parseFloat(el.dataset.to);
      const obj = { v: 0 };
      animate(obj, {
        v: to, duration: 2200, delay: i * 140, ease: 'outExpo',
        onUpdate: () => { el.textContent = formatCount(el, obj.v); },
        onComplete: () => { el.textContent = formatCount(el, to); },
      });
    });
  };
  onScroll({ target: statsBox, enter: 'bottom-=10% top', repeat: false, onEnter: runCounters });

  /* 7. Jornada: linha desenhada com o scroll */
  const steps = $$('.journey-step');
  [['.journey-track-v i', 'scaleY'], ['.journey-track-h i', 'scaleX']].forEach(([sel, prop]) => {
    const el = document.querySelector(sel);
    if (!el) return;
    animate(el, {
      [prop]: [0, 1], ease: 'linear',
      autoplay: onScroll({ target: '#journey', enter: 'bottom-=20% top', leave: 'center bottom', sync: 0.3 }),
    });
  });

  steps.forEach((step, i) => {
    animate(step, {
      opacity: [0, 1], y: [34, 0], duration: 1100, delay: i * 120, ease: 'outExpo',
      autoplay: onScroll({ target: step, enter: 'bottom-=12% top', repeat: false }),
    });
    onScroll({
      target: step.querySelector('.journey-node'),
      enter: 'center+=10% bottom',
      repeat: false,
      onEnter: () => step.classList.add('is-lit'),
    });
  });

  /* 8. Botão flutuante de WhatsApp */
  const rings = $$('.wa-ring');
  animate(rings, {
    scale: [1, 1.75], opacity: [{ to: 0.7, duration: 1 }, { to: 0, duration: 2200 }],
    duration: 2400, delay: stagger(1200), loop: true, ease: 'outQuad',
  });
  animate('.wa-float', {
    opacity: [0, 1], scale: [0.6, 1], duration: 900, delay: 1800,
    ease: createSpring({ stiffness: 140, damping: 12 }),
  });
  // No celular, o botão flutuante só aparece depois do topo, para não cobrir os botões do hero.
  const waFloat = document.querySelector('.wa-float');
  const heroEl = document.querySelector('.hero');
  const updateFloat = () => {
    const away = !isDesktop() && window.scrollY < heroEl.offsetTop + heroEl.offsetHeight - window.innerHeight * 0.6;
    waFloat.classList.toggle('is-away', away);
  };
  window.addEventListener('scroll', updateFloat, { passive: true });
  window.addEventListener('resize', updateFloat);
  updateFloat();

  // Ornamento do CTA desenhado
  const ctaOrn = $$('.cta-ornament path');
  if (ctaOrn.length) {
    const d = createDrawable(ctaOrn);
    utils.set(d, { draw: '0 0' });
    animate(d, { draw: ['0 0', '0 1'], duration: 1400, delay: stagger(150), ease: 'inOutQuart', autoplay: onScroll({ target: '.cta-final', enter: 'bottom-=15% top', repeat: false }) });
  }
  animate('.footer-word', {
    y: [60, -10], ease: 'linear',
    autoplay: onScroll({ target: '.site-footer', enter: 'bottom bottom', leave: 'top top', sync: 0.5 }),
  });
}

function formatCount(el, v) {
  const dec = parseInt(el.dataset.decimals || '0', 10);
  const pad = parseInt(el.dataset.pad || '0', 10);
  let s = dec ? v.toFixed(dec).replace('.', ',') : String(Math.round(v));
  if (pad) s = s.padStart(pad, '0');
  return s;
}

// Se algo impedir a animação, revela o conteúdo.
window.addEventListener('load', () => {
  setTimeout(() => {
    if (!root.classList.contains('anim-ready') && !reduceMotion) showAll();
  }, 3000);
});
