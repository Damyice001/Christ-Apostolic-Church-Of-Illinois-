// Mobile menu
const btn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
btn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
function closeMenu() {
  nav.classList.remove('open');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open menu');
}
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    btn.focus();
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth >= 1100) closeMenu();
});

const siteHeader = document.querySelector('header');
function updateHeader() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const scrollMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealTargets = document.querySelectorAll('main section:not(.hero):not(.page-heading) > .wrap, main .banner > .wrap, main .pastor-photo');
const counters = document.querySelectorAll('[data-count]');
const parallaxSections = document.querySelectorAll('.hero, .page-heading');
const completedCounts = new WeakSet();
const runningCounts = new Map();
let revealObserver;
let countObserver;
let parallaxFrame = null;

function finishCounts() {
  runningCounts.forEach((state, element) => {
    cancelAnimationFrame(state.frame);
    element.textContent = state.finalText;
  });
  runningCounts.clear();
}

function animateCount(element) {
  const target = Number(element.dataset.count);
  if (!Number.isSafeInteger(target) || target < 0) {
    console.warn('Invalid count value:', element.dataset.count);
    return;
  }
  const state = { frame: null, finalText: element.textContent, started: null };
  completedCounts.add(element);
  runningCounts.set(element, state);
  function step(time) {
    if (state.started === null) state.started = time;
    const progress = Math.min((time - state.started) / 1200, 1);
    element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
    if (progress < 1) state.frame = requestAnimationFrame(step);
    else {
      element.textContent = state.finalText;
      runningCounts.delete(element);
    }
  }
  state.frame = requestAnimationFrame(step);
}

function setupScrollReveals() {
  if (revealObserver) revealObserver.disconnect();
  if (countObserver) countObserver.disconnect();
  if (scrollMotion.matches || !('IntersectionObserver' in window)) {
    revealTargets.forEach(element => element.classList.remove('reveal-ready', 'reveal-image'));
    finishCounts();
    return;
  }
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach(element => {
    if (element.classList.contains('is-visible')) return;
    if (element.getBoundingClientRect().top >= window.innerHeight) {
      element.classList.add('reveal-ready');
      if (element.tagName === 'IMG') element.classList.add('reveal-image');
      revealObserver.observe(element);
    }
  });
  countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || completedCounts.has(entry.target)) return;
      countObserver.unobserve(entry.target);
      animateCount(entry.target);
    });
  }, { rootMargin: '0px 0px -5% 0px' });
  counters.forEach(element => {
    if (!completedCounts.has(element)) countObserver.observe(element);
  });
}

function updateParallax() {
  parallaxFrame = null;
  if (scrollMotion.matches || document.hidden) return;
  parallaxSections.forEach(section => {
    const bounds = section.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
    const distance = window.innerHeight / 2 - (bounds.top + bounds.height / 2);
    const offset = Math.max(-30, Math.min(30, distance * .07));
    section.style.setProperty('--parallax-image', `${offset.toFixed(1)}px`);
    section.style.setProperty('--parallax-glow', `${(-offset * .6).toFixed(1)}px`);
  });
}

function scheduleParallax() {
  if (!scrollMotion.matches && !document.hidden && parallaxFrame === null) {
    parallaxFrame = requestAnimationFrame(updateParallax);
  }
}

scrollMotion.addEventListener('change', () => {
  if (scrollMotion.matches) {
    if (parallaxFrame !== null) cancelAnimationFrame(parallaxFrame);
    parallaxFrame = null;
    parallaxSections.forEach(section => {
      section.style.removeProperty('--parallax-image');
      section.style.removeProperty('--parallax-glow');
    });
  }
  setupScrollReveals();
  scheduleParallax();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (parallaxFrame !== null) cancelAnimationFrame(parallaxFrame);
    parallaxFrame = null;
    finishCounts();
  } else scheduleParallax();
});
window.addEventListener('scroll', scheduleParallax, { passive: true });
window.addEventListener('resize', scheduleParallax);
setupScrollReveals();
scheduleParallax();

const tiltCards = document.querySelectorAll('.services .service-card, .event-grid > li');
if (tiltCards.length) {
  const tiltEnabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const resetCards = [];
  tiltCards.forEach(card => {
    let frame = null;
    let x = 0;
    let y = 0;

    function resetTilt() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
      card.style.removeProperty('--glare-x');
      card.style.removeProperty('--glare-y');
    }

    resetCards.push(resetTilt);
    card.addEventListener('mousemove', event => {
      if (!tiltEnabled.matches) return;
      x = event.clientX;
      y = event.clientY;
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        const bounds = card.getBoundingClientRect();
        const horizontal = Math.max(0, Math.min(1, (x - bounds.left) / bounds.width));
        const vertical = Math.max(0, Math.min(1, (y - bounds.top) / bounds.height));
        card.style.setProperty('--tilt-x', `${((.5 - vertical) * 8).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${((horizontal - .5) * 8).toFixed(2)}deg`);
        card.style.setProperty('--glare-x', `${(horizontal * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(vertical * 100).toFixed(1)}%`);
        frame = null;
      });
    });
    card.addEventListener('mouseleave', resetTilt);
  });
  tiltEnabled.addEventListener('change', event => {
    if (!event.matches) resetCards.forEach(reset => reset());
  });
}

const hero = document.querySelector('.hero');
if (hero) {
  const canvas = hero.querySelector('.hero-canvas');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  let renderer;
  let scene;
  let camera;
  let particles;
  let frame = null;
  let lastTime = 0;
  let elapsed = 0;
  let targetX = 0;
  let targetY = 0;
  let inView = true;
  let ready = false;
  let loading = false;
  let failed = false;

  function canAnimate() {
    return ready && inView && !document.hidden && !reducedMotion.matches && !failed;
  }

  function resizeScene() {
    if (!renderer) return;
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    particles.material.uniforms.pixelRatio.value = pixelRatio;
  }

  function draw(time) {
    if (!canAnimate()) {
      frame = null;
      lastTime = 0;
      return;
    }
    const delta = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
    lastTime = time;
    elapsed += delta;
    particles.rotation.y += (targetX * .16 - particles.rotation.y) * Math.min(delta * 2, 1);
    particles.rotation.x += (targetY * .12 - particles.rotation.x) * Math.min(delta * 2, 1);
    particles.rotation.z = Math.sin(elapsed * .08) * .035;
    particles.material.uniforms.time.value = elapsed;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }

  function syncAnimation() {
    hero.classList.toggle('hero-static', reducedMotion.matches || failed);
    if (!canAnimate()) {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTime = 0;
      canvas.hidden = reducedMotion.matches || failed;
      return;
    }
    if (renderer) {
      canvas.hidden = false;
      if (frame === null) frame = requestAnimationFrame(draw);
      return;
    }
    if (loading) return;
    loading = true;
    import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js')
      .then(THREE => {
        if (!canAnimate()) return;
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
        renderer.setClearColor(0x000000, 0);
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(55, 1, .1, 40);
        camera.position.z = 10;

        const count = coarsePointer.matches ? 320 : 520;
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const seeds = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - .5) * 20;
          positions[i * 3 + 1] = (Math.random() - .5) * 14;
          positions[i * 3 + 2] = (Math.random() - .5) * 16;
          sizes[i] = Math.random();
          seeds[i] = Math.random() * Math.PI * 2;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('particleSize', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
        const material = new THREE.ShaderMaterial({
          uniforms: { time: { value: 0 }, pixelRatio: { value: 1 } },
          vertexShader: `
            attribute float particleSize;
            attribute float seed;
            uniform float time;
            uniform float pixelRatio;
            varying float glow;
            varying float snowTone;
            varying float depth;
            void main() {
              vec3 movingPosition = position;
              float fall = mod(time * (0.38 + particleSize * 0.72) + seed * 2.0, 14.0);
              movingPosition.x += sin(time * 0.22 + seed) * (0.55 + particleSize * 0.65);
              movingPosition.y = 7.0 - mod(7.0 - movingPosition.y + fall, 14.0);
              movingPosition.z += sin(time * 0.16 + seed) * 0.8;
              snowTone = step(0.72, particleSize);
              vec4 viewPosition = modelViewMatrix * vec4(movingPosition, 1.0);
              gl_Position = projectionMatrix * viewPosition;
              depth = 10.0 / max(4.0, -viewPosition.z);
              gl_PointSize = (5.0 + particleSize * 18.0) * pixelRatio * depth;
              glow = 0.48 + 0.38 * sin(time * (0.65 + particleSize) + seed);
            }
          `,
          fragmentShader: `
            varying float glow;
            varying float snowTone;
            varying float depth;
            void main() {
              vec2 point = gl_PointCoord - vec2(0.5);
              float distanceFromCenter = length(point);
              float softness = 1.0 - smoothstep(0.05, 0.5, distanceFromCenter);
              float horizontal = 1.0 - smoothstep(0.025, 0.075, abs(point.x) + abs(point.y) * 3.5);
              float vertical = 1.0 - smoothstep(0.025, 0.075, abs(point.y) + abs(point.x) * 3.5);
              float sparkle = max(horizontal, vertical) * snowTone;
              float center = 1.0 - smoothstep(0.0, 0.16, distanceFromCenter);
              vec3 gold = vec3(1.0, 0.78, 0.38);
              vec3 snow = vec3(0.94, 0.98, 1.0);
              vec3 color = mix(snow, gold, snowTone);
              gl_FragColor = vec4(color, (softness + sparkle * 0.7 + center) * glow * min(depth, 1.25));
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        particles = new THREE.Points(geometry, material);
        scene.add(particles);
        resizeScene();
      })
      .catch(error => {
        failed = true;
        if (renderer) renderer.dispose();
        renderer = null;
        console.warn('The animated hero is unavailable; showing the static background.', error);
      })
      .finally(() => {
        loading = false;
        syncAnimation();
      });
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    failed = true;
    if (renderer) renderer.dispose();
    renderer = null;
    if (particles) {
      particles.geometry.dispose();
      particles.material.dispose();
    }
    console.warn('The animated hero lost its WebGL context; showing the static background.');
    syncAnimation();
  });
  document.addEventListener('visibilitychange', syncAnimation);
  reducedMotion.addEventListener('change', syncAnimation);
  window.addEventListener('resize', resizeScene);
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    targetX = (event.clientX / window.innerWidth - .5) * 2;
    targetY = (event.clientY / window.innerHeight - .5) * 2;
  }, { passive: true });
  window.addEventListener('scroll', () => {
    if (!coarsePointer.matches) return;
    targetX = Math.min(window.scrollY / Math.max(hero.offsetHeight, 1), 1);
    targetY = targetX * .5;
  }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(resizeScene).observe(hero);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncAnimation();
    }).observe(hero);
  }
  const begin = () => {
    ready = true;
    syncAnimation();
  };
  if (document.readyState === 'complete') begin();
  else window.addEventListener('load', begin, { once: true });
}

const reasonSelect = document.getElementById('reason');
const sendContactButton = document.getElementById('sendContactButton');
if (reasonSelect && sendContactButton) {
  reasonSelect.addEventListener('change', () => {
    sendContactButton.textContent = reasonSelect.value === 'Biblical question'
      ? 'Send biblical question →'
      : 'Send message →';
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const contactFormStatus = document.getElementById('contactFormStatus');
    const contactFormStatusMessage = document.getElementById('contactFormStatusMessage');
    const emailFallback = document.getElementById('emailFallback');
    const submitButton = document.getElementById('sendContactButton');
    const endpoint = (contactForm.dataset.endpoint || '').trim();
    const showStatus = message => {
      if (contactFormStatusMessage) contactFormStatusMessage.textContent = message;
      if (contactFormStatus) contactFormStatus.hidden = false;
    };

    if (!endpoint) {
      showStatus('Online message delivery is not configured yet. Please email the church directly.');
      if (emailFallback) emailFallback.hidden = false;
      return;
    }

    if (submitButton) submitButton.disabled = true;
    showStatus('Sending your message…');
    if (emailFallback) emailFallback.hidden = true;

    try {
      // Sends to the Netlify function, which emails the church through the Resend API.
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: document.getElementById('firstName').value.trim(),
          lastName: document.getElementById('lastName').value.trim(),
          email: document.getElementById('email').value.trim(),
          reason: reasonSelect.value,
          message: document.getElementById('msg').value.trim(),
          website: document.getElementById('website').value
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || `The server answered ${response.status}.`);
      showStatus('Your message was sent to the church. Thank you.');
      contactForm.reset();
      if (sendContactButton) sendContactButton.textContent = 'Send message →';
    } catch (error) {
      console.error('Contact form submission failed.', error);
      showStatus('We could not send your message. Please email the church directly.');
      if (emailFallback) emailFallback.hidden = false;
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
