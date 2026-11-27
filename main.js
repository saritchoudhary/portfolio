/* ─────────────────────────────────────────
   SARIT CHOUDHARY PORTFOLIO – MAIN JS
───────────────────────────────────────── */

// ── NAVBAR SCROLL ──
const navbar = document.getElementById('navbar');
const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 24);
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  scrollProgress?.style.setProperty('--scroll-progress', `${Math.min(1, Math.max(0, progress))}`);
});

// ── FULL-PAGE PARTICLE FIELD ──
function initParticleField() {
  const canvas = document.getElementById('particleField');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const particles = [];
  let viewportWidth = 0;
  let viewportHeight = 0;
  let galaxyRadius = 0;
  let pointerX = -1000;
  let pointerY = -1000;
  let pointerActive = false;
  let animationFrame = 0;

  function resizeField() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    canvas.width = Math.round(viewportWidth * pixelRatio);
    canvas.height = Math.round(viewportHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.max(96, Math.min(320, Math.round(viewportWidth * viewportHeight / 4800)));
    particles.length = 0;
    const galaxyCenterX = viewportWidth * 0.52;
    const galaxyCenterY = viewportHeight * 0.48;
    galaxyRadius = Math.min(viewportWidth * 0.72, viewportHeight * 1.18);
    for (let particleIndex = 0; particleIndex < particleCount; particleIndex += 1) {
      let homeX = Math.random() * viewportWidth;
      let homeY = Math.random() * viewportHeight;
      let distanceFromCore = galaxyRadius;

      if (Math.random() < 0.78) {
        const armIndex = Math.floor(Math.random() * 3);
        distanceFromCore = Math.pow(Math.random(), 0.72) * galaxyRadius;
        const spiralAngle = armIndex * Math.PI * 2 / 3 + distanceFromCore * 0.009;
        const armScatter = 10 + distanceFromCore * 0.12;
        homeX = galaxyCenterX + Math.cos(spiralAngle) * distanceFromCore + (Math.random() - 0.5) * armScatter;
        homeY = galaxyCenterY + Math.sin(spiralAngle) * distanceFromCore * 0.48 + (Math.random() - 0.5) * armScatter;
      }

      const starColor = Math.random();
      const hue = starColor < 0.48
        ? 205 + Math.random() * 35
        : starColor < 0.78
          ? 258 + Math.random() * 42
          : starColor < 0.95
            ? 185 + Math.random() * 22
            : 35 + Math.random() * 24;
      particles.push({
        x: homeX,
        y: homeY,
        homeX,
        homeY,
        velocityX: 0,
        velocityY: 0,
        radius: 0.8 + Math.random() * 1.6 + (1 - distanceFromCore / galaxyRadius) * 0.75,
        hue,
        phase: Math.random() * Math.PI * 2
      });
    }

    drawField(0, false);
  }

  function drawField(time, scheduleNextFrame = true) {
    context.clearRect(0, 0, viewportWidth, viewportHeight);
    const repulsionRadius = 190;
    const parallaxX = pointerActive ? (pointerX / viewportWidth - 0.5) * 18 : 0;
    const parallaxY = pointerActive ? (pointerY / viewportHeight - 0.5) * 12 : 0;
    const galaxyCenterX = viewportWidth * 0.52 - parallaxX;
    const galaxyCenterY = viewportHeight * 0.48 - parallaxY;

    context.save();
    context.globalCompositeOperation = 'screen';
    context.translate(galaxyCenterX, galaxyCenterY);
    context.rotate(-0.32);
    context.scale(1, 0.32);
    const coreGlow = context.createRadialGradient(0, 0, 8, 0, 0, Math.max(viewportWidth, viewportHeight) * 0.72);
    coreGlow.addColorStop(0, 'rgba(255, 239, 255, 0.34)');
    coreGlow.addColorStop(0.12, 'rgba(217, 188, 255, 0.3)');
    coreGlow.addColorStop(0.36, 'rgba(130, 145, 255, 0.18)');
    coreGlow.addColorStop(0.72, 'rgba(95, 123, 255, 0.055)');
    coreGlow.addColorStop(1, 'rgba(95, 123, 255, 0)');
    context.fillStyle = coreGlow;
    context.beginPath();
    context.ellipse(0, 0, viewportWidth * 0.86, viewportHeight * 1.7, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.save();
    context.translate(galaxyCenterX, galaxyCenterY);
    context.rotate(-0.32);
    for (let armIndex = 0; armIndex < 3; armIndex += 1) {
      context.beginPath();
      for (let radius = 14; radius <= galaxyRadius; radius += 5) {
        const spiralAngle = armIndex * Math.PI * 2 / 3 + radius * 0.009;
        const x = Math.cos(spiralAngle) * radius;
        const y = Math.sin(spiralAngle) * radius * 0.48;
        if (radius === 14) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = 'rgba(205, 184, 255, 0.2)';
      context.lineWidth = 2;
      context.stroke();
    }
    context.restore();

    particles.forEach(particle => {
      if (!prefersReducedMotion) {
        particle.velocityX += (particle.homeX - particle.x) * 0.0018;
        particle.velocityY += (particle.homeY - particle.y) * 0.0018;

        if (pointerActive) {
          const offsetX = particle.x - pointerX;
          const offsetY = particle.y - pointerY;
          const distance = Math.max(1, Math.hypot(offsetX, offsetY));
          if (distance < repulsionRadius) {
            const force = (1 - distance / repulsionRadius) * 0.95;
            particle.velocityX += (offsetX / distance) * force;
            particle.velocityY += (offsetY / distance) * force;
          }
        }

        particle.velocityX *= 0.92;
        particle.velocityY *= 0.92;
        particle.x += particle.velocityX;
        particle.y += particle.velocityY;
      }
    });

    context.globalCompositeOperation = 'lighter';
    for (let firstIndex = 0; firstIndex < particles.length; firstIndex += 1) {
      const firstParticle = particles[firstIndex];
      for (let secondIndex = firstIndex + 1; secondIndex < particles.length; secondIndex += 1) {
        const secondParticle = particles[secondIndex];
        const distance = Math.hypot(firstParticle.x - secondParticle.x, firstParticle.y - secondParticle.y);
        if (distance < 78) {
          context.strokeStyle = `rgba(180, 190, 255, ${(1 - distance / 78) * 0.16})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(firstParticle.x, firstParticle.y);
          context.lineTo(secondParticle.x, secondParticle.y);
          context.stroke();
        }
      }
    }

    particles.forEach(particle => {
      const pulse = prefersReducedMotion ? 0 : (Math.sin(time * 0.0018 + particle.phase) + 1) * 0.5;
      const opacity = 0.52 + pulse * 0.43;
      context.fillStyle = `hsla(${particle.hue}, 88%, 70%, ${opacity})`;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius * (0.9 + pulse * 0.45), 0, Math.PI * 2);
      context.fill();
    });

    context.globalCompositeOperation = 'source-over';
    if (!prefersReducedMotion && scheduleNextFrame) animationFrame = window.requestAnimationFrame(drawField);
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !finePointer || prefersReducedMotion) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerActive = true;
    if (!animationFrame) animationFrame = window.requestAnimationFrame(drawField);
  });

  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) pointerActive = false;
  });

  window.addEventListener('resize', resizeField, { passive: true });
  resizeField();
  if (!prefersReducedMotion) animationFrame = window.requestAnimationFrame(drawField);
}

// ── POINTER DEPTH ──
const cursorOrb = document.getElementById('cursorOrb');
const finePointer = window.matchMedia('(pointer: fine)').matches;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
initParticleField();

// â”€â”€ INTRO PIXEL SWARM â”€â”€
function initIntroPixels() {
  const canvas = document.getElementById('introPixels');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const pixels = [];
  let width = 0;
  let height = 0;
  let frame = 0;

  function resizePixels() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    pixels.length = 0;
    const pixelCount = Math.max(45, Math.min(110, Math.round(width / 8)));
    for (let index = 0; index < pixelCount; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.pow(Math.random(), 0.72) * Math.min(width * 0.25, height * 0.38);
      const colorChoice = Math.random();
      pixels.push({
        angle,
        distance,
        size: 1.4 + Math.random() * 3.4,
        phase: Math.random() * Math.PI * 2,
        hue: colorChoice < 0.62 ? 215 + Math.random() * 24 : colorChoice < 0.9 ? 188 + Math.random() * 22 : 255
      });
    }
    drawPixels(0, false);
  }

  function drawPixels(time, scheduleNextFrame = true) {
    context.clearRect(0, 0, width, height);
    const centerX = width * 0.45;
    const centerY = height * 0.57;
    const motion = prefersReducedMotion ? 0 : time * 0.00016;

    pixels.forEach(pixel => {
      const angle = pixel.angle + motion;
      const drift = prefersReducedMotion ? 0 : Math.sin(time * 0.001 + pixel.phase) * 5;
      const x = centerX + Math.cos(angle) * pixel.distance + drift;
      const y = centerY + Math.sin(angle) * pixel.distance * 0.62;
      const shimmer = prefersReducedMotion ? 0.7 : 0.34 + (Math.sin(time * 0.002 + pixel.phase) + 1) * 0.28;
      context.fillStyle = `hsla(${pixel.hue}, 92%, 76%, ${shimmer})`;
      context.shadowColor = `hsla(${pixel.hue}, 100%, 70%, ${shimmer * 0.65})`;
      context.shadowBlur = pixel.size * 2.5;
      context.fillRect(x, y, pixel.size, pixel.size);
    });
    context.shadowBlur = 0;
    if (!prefersReducedMotion && scheduleNextFrame) frame = window.requestAnimationFrame(drawPixels);
  }

  new ResizeObserver(resizePixels).observe(canvas);
  resizePixels();
  if (!prefersReducedMotion) frame = window.requestAnimationFrame(drawPixels);
}

initIntroPixels();
const depthSelector = '.hero-screen, .section, .info-card, .skill-group, .project-card, .timeline-card, .edu-card, .achievement-card, .github-profile-card, .gh-repo-card, .contact-item';
const magneticSelector = '.hero-screen-nav a, .navbar a, .mobile-menu a, .hero-cta a, .hero-socials a, .btn-project, .intro-choice';

if (finePointer && !prefersReducedMotion && cursorOrb) {
  let targetX = 0;
  let targetY = 0;
  let cursorX = 0;
  let cursorY = 0;
  let cursorFrame = 0;
  let activeDepth = null;
  let activeMagnet = null;

  function resetDepth() {
    if (!activeDepth) return;
    activeDepth.style.removeProperty('--tilt-x');
    activeDepth.style.removeProperty('--tilt-y');
    activeDepth.classList.remove('pointer-tilt');
    activeDepth = null;
  }

  function resetMagnet() {
    if (!activeMagnet) return;
    activeMagnet.style.removeProperty('--magnet-x');
    activeMagnet.style.removeProperty('--magnet-y');
    activeMagnet.classList.remove('magnetic-item');
    activeMagnet = null;
  }

  function animateCursor() {
    cursorX += (targetX - cursorX) * 0.18;
    cursorY += (targetY - cursorY) * 0.18;
    cursorOrb.style.setProperty('--cursor-x', `${cursorX}px`);
    cursorOrb.style.setProperty('--cursor-y', `${cursorY}px`);
    if (Math.abs(targetX - cursorX) + Math.abs(targetY - cursorY) > 0.5) {
      cursorFrame = window.requestAnimationFrame(animateCursor);
    } else {
      cursorFrame = 0;
    }
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    targetX = event.clientX;
    targetY = event.clientY;
    document.documentElement.style.setProperty('--pointer-x', `${targetX}px`);
    document.documentElement.style.setProperty('--pointer-y', `${targetY}px`);
    cursorOrb.classList.add('visible');

    if (!cursorFrame) cursorFrame = window.requestAnimationFrame(animateCursor);

    const nextDepth = event.target.closest(depthSelector);
    if (nextDepth !== activeDepth) {
      resetDepth();
      activeDepth = nextDepth;
      activeDepth?.classList.add('pointer-tilt');
    }

    if (activeDepth) {
      const bounds = activeDepth.getBoundingClientRect();
      const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
      const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
      const sectionDepth = activeDepth.matches('.section') ? 1.25 : 5;
      const sectionTurn = activeDepth.matches('.section') ? 1.5 : 6;
      activeDepth.style.setProperty('--tilt-x', `${-vertical * sectionDepth}deg`);
      activeDepth.style.setProperty('--tilt-y', `${horizontal * sectionTurn}deg`);
    }

    const nextMagnet = event.target.closest(magneticSelector);
    if (nextMagnet !== activeMagnet) {
      resetMagnet();
      activeMagnet = nextMagnet;
      activeMagnet?.classList.add('magnetic-item');
    }

    if (activeMagnet) {
      const bounds = activeMagnet.getBoundingClientRect();
      const horizontal = event.clientX - (bounds.left + bounds.width / 2);
      const vertical = event.clientY - (bounds.top + bounds.height / 2);
      activeMagnet.style.setProperty('--magnet-x', `${horizontal * 0.13}px`);
      activeMagnet.style.setProperty('--magnet-y', `${vertical * 0.13}px`);
    }
  });

  document.addEventListener('pointerout', event => {
    if (event.relatedTarget) return;
    cursorOrb.classList.remove('visible');
    resetDepth();
    resetMagnet();
  });

  document.addEventListener('pointerover', event => {
    cursorOrb.classList.toggle('hot', Boolean(event.target.closest('a, button, input, textarea')));
  });
}

// ── HAMBURGER ──
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ── INTRO DISCOVERY ──
const introStories = {
  build: {
    label: 'THE BUILDER',
    text: 'I built Fieldnote, a Supabase-backed app for poultry farm operations, an AI trip planner for India, and a WiFi attack simulator on an ESP8266.'
  },
  think: {
    label: 'THE WAY I LEARN',
    text: 'I like pulling systems apart conceptually, testing what I learn, and explaining security ideas with practical projects.'
  },
  reset: {
    label: 'OFF THE SCREEN',
    text: 'Away from code, I recharge with e-sports and cinema. Both are pretty good studies in strategy and storytelling.'
  }
};

const introChoices = document.querySelectorAll('.intro-choice');
const introReveal = document.getElementById('introReveal');
introChoices.forEach(choice => {
  choice.addEventListener('click', () => {
    const story = introStories[choice.dataset.story];
    introChoices.forEach(button => {
      const selected = button === choice;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    introReveal.classList.add('changing');
    window.setTimeout(() => {
      introReveal.querySelector('.intro-reveal-label').textContent = story.label;
      introReveal.querySelector('p').textContent = story.text;
      introReveal.classList.remove('changing');
    }, 140);
  });
});

// ── SCROLL REVEAL ──
const reveals = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger children in same parent
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal:not(.visible)'));
      const sibIdx = siblings.indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }, Math.min(sibIdx * 80, 300));
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

reveals.forEach(el => revealObs.observe(el));

// ── ACTIVE NAV LINK ──
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const navObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => {
        a.style.color = '';
        a.style.background = '';
      });
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (active) {
        active.style.color = 'var(--accent)';
        active.style.background = 'var(--accent-dim)';
      }
    }
  });
}, { threshold: 0.3 });

sections.forEach(s => navObs.observe(s));

// ── HERO 3D SCENE: GAMER AT A LAPTOP ──
// Built entirely from Three.js primitives, so it needs no model file and
// works even when the page is opened straight from disk.
function initHeroCharacter() {
  const canvas = document.getElementById('heroCanvas');
  const loading = document.getElementById('characterLoading');
  const THREE = window.THREE;
  if (!canvas) return;
  const fail = error => {
    if (error) console.warn('The 3D scene could not be initialized.', error);
    canvas.parentElement.classList.add('scene-error');
    if (loading) loading.textContent = '3D SCENE UNAVAILABLE';
  };
  if (!THREE) { fail(); return; }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    const target = new THREE.Vector3(0.08, 0.84, 0.28);

    // ── Lights ──
    scene.add(new THREE.HemisphereLight(0xb9c8ff, 0x1a1424, 0.75));
    const key = new THREE.DirectionalLight(0xe8eeff, 1.5);
    key.position.set(3, 4, 2);
    scene.add(key);
    const rim = new THREE.PointLight(0xff3d9a, 2.6, 4.5);
    rim.position.set(-1.4, 1.6, -0.9);
    scene.add(rim);
    const screenLight = new THREE.PointLight(0x6f8dff, 2.2, 2.2);
    scene.add(screenLight);
    const deskGlow = new THREE.PointLight(0x9b5cff, 1.6, 2.4);
    deskGlow.position.set(0.1, 0.45, 0.9);
    scene.add(deskGlow);

    // ── Materials ──
    const mat = (color, opts = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.65, metalness: 0.08 }, opts));
    const skin = mat(0xc08660, { roughness: 0.72 });
    const hairMat = mat(0x120f0d, { roughness: 0.95 });
    const hoodie = mat(0x1c2130, { roughness: 0.88 });
    const pants = mat(0x272d3b, { roughness: 0.9 });
    const shoeMat = mat(0xe8ecf4, { roughness: 0.5 });
    const deskMat = mat(0x141821, { roughness: 0.42, metalness: 0.35 });
    const metal = mat(0x2b303d, { roughness: 0.32, metalness: 0.8 });
    const chairMat = mat(0x111319, { roughness: 0.55 });
    const chairAccent = mat(0xff3d7f, { emissive: 0xff2d6f, emissiveIntensity: 0.35 });
    const darkPlastic = mat(0x0d0f14, { roughness: 0.4, metalness: 0.2 });
    const rgbMats = [];
    const rgb = offset => {
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
      m.userData.offset = offset;
      rgbMats.push(m);
      return m;
    };

    const stage = new THREE.Group();
    scene.add(stage);
    const add = (geometry, material, x, y, z, parent = stage) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const Cyl = (rt, rb, h, s = 18) => new THREE.CylinderGeometry(rt, rb, h, s);
    const Sph = (r, w = 18, h = 14) => new THREE.SphereGeometry(r, w, h);

    // Limb: a cylinder stretched between two points, with a rounded joint at the end.
    const UP = new THREE.Vector3(0, 1, 0);
    const makeLimb = (radius, material, jointMaterial = material) => {
      const mesh = add(Cyl(radius, radius * 0.92, 1, 14), material, 0, 0, 0);
      const joint = add(Sph(radius, 14, 10), jointMaterial, 0, 0, 0);
      const dir = new THREE.Vector3();
      return {
        joint,
        set(a, b) {
          dir.subVectors(b, a);
          const len = dir.length();
          mesh.position.copy(a).addScaledVector(dir, 0.5);
          mesh.scale.set(1, len, 1);
          mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
          joint.position.copy(b);
        }
      };
    };

    // ── Floor ──
    const floor = add(new THREE.CircleGeometry(1.35, 64), mat(0x0b0e15, { roughness: 0.35, metalness: 0.4 }), 0.1, 0, 0.25);
    floor.rotation.x = -Math.PI / 2;
    const floorRing = add(new THREE.TorusGeometry(1.33, 0.008, 8, 120), rgb(0.5), 0.1, 0.005, 0.25);
    floorRing.rotation.x = Math.PI / 2;

    // ── Desk ──
    add(Box(1.7, 0.04, 0.7), deskMat, 0.1, 0.72, 0.55);
    [[-0.72, 0.25], [0.92, 0.25], [-0.72, 0.85], [0.92, 0.85]].forEach(([x, z]) => add(Box(0.05, 0.7, 0.05), metal, x, 0.35, z));
    add(Box(1.66, 0.012, 0.012), rgb(0), 0.1, 0.696, 0.895);   // LED strip, far edge
    add(Box(0.012, 0.012, 0.66), rgb(0.25), -0.745, 0.696, 0.55); // LED strip, side

    // ── Laptop (yawed toward the camera so the game is visible) ──
    const laptop = new THREE.Group();
    laptop.position.set(-0.02, 0.74, 0.47);
    laptop.rotation.y = -0.35;
    stage.add(laptop);
    add(Box(0.44, 0.018, 0.3), metal, 0, 0.009, 0, laptop);

    const keysCanvas = document.createElement('canvas');
    keysCanvas.width = 256; keysCanvas.height = 96;
    const keysCtx = keysCanvas.getContext('2d');
    const keysTex = new THREE.CanvasTexture(keysCanvas);
    const keyboard = add(new THREE.PlaneGeometry(0.39, 0.14), new THREE.MeshBasicMaterial({ map: keysTex }), 0, 0.0185, 0.045, laptop);
    keyboard.rotation.set(-Math.PI / 2, 0, Math.PI);
    add(Box(0.13, 0.002, 0.07), darkPlastic, 0, 0.0185, -0.095, laptop); // touchpad

    const lid = new THREE.Group();
    lid.position.set(0, 0.018, 0.15);
    lid.rotation.x = 0.3;
    laptop.add(lid);
    add(Box(0.44, 0.29, 0.012), metal, 0, 0.145, 0, lid);
    const gameCanvas = document.createElement('canvas');
    gameCanvas.width = 320; gameCanvas.height = 200;
    const gameCtx = gameCanvas.getContext('2d');
    const gameTex = new THREE.CanvasTexture(gameCanvas);
    gameTex.encoding = THREE.sRGBEncoding;
    const screen = add(new THREE.PlaneGeometry(0.41, 0.256), new THREE.MeshBasicMaterial({ map: gameTex }), 0, 0.147, -0.0065, lid);
    screen.rotation.y = Math.PI;
    const logo = add(new THREE.CircleGeometry(0.028, 6), rgb(0.1), 0, 0.15, 0.0065, lid);
    logo.rotation.z = Math.PI / 6;

    // ── Mouse, pad, mug, can ──
    add(Box(0.26, 0.004, 0.22), darkPlastic, 0.4, 0.742, 0.42);
    add(Box(0.262, 0.003, 0.004), rgb(0.6), 0.4, 0.743, 0.531);
    const mouse = add(Sph(0.032, 16, 10), darkPlastic, 0.38, 0.752, 0.42);
    mouse.scale.set(0.85, 0.5, 1.35);
    const mouseGlow = add(Box(0.004, 0.002, 0.03), rgb(0.7), 0.38, 0.768, 0.43);
    add(Cyl(0.045, 0.042, 0.1), mat(0xf2f2f2, { roughness: 0.3 }), -0.55, 0.79, 0.5);
    add(Cyl(0.03, 0.03, 0.12), mat(0x1fd17a, { emissive: 0x0b6e3e, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 }), -0.45, 0.8, 0.7);

    // ── Gaming chair ──
    add(Box(0.5, 0.08, 0.48), chairMat, 0, 0.48, -0.05);
    const back = new THREE.Group();
    back.position.set(0, 0.52, -0.29);
    back.rotation.x = -0.14;
    stage.add(back);
    add(Box(0.5, 0.78, 0.07), chairMat, 0, 0.39, 0, back);
    add(Box(0.07, 0.72, 0.075), chairAccent, -0.15, 0.4, 0.002, back);
    add(Box(0.07, 0.72, 0.075), chairAccent, 0.15, 0.4, 0.002, back);
    add(Box(0.3, 0.1, 0.09), chairAccent, 0, 0.7, 0.03, back);
    add(Box(0.06, 0.04, 0.34), chairMat, -0.28, 0.66, 0.0);
    add(Box(0.06, 0.04, 0.34), chairMat, 0.28, 0.66, 0.0);
    add(Cyl(0.03, 0.03, 0.32), metal, 0, 0.28, -0.05);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const arm = add(Box(0.04, 0.03, 0.3), metal, Math.sin(a) * 0.14, 0.07, -0.05 + Math.cos(a) * 0.14);
      arm.rotation.y = a;
      add(Sph(0.028), darkPlastic, Math.sin(a) * 0.28, 0.03, -0.05 + Math.cos(a) * 0.28);
    }

    // ── Character: legs ──
    add(Box(0.32, 0.14, 0.26), pants, 0, 0.58, 0);
    const thighs = [makeLimb(0.075, pants), makeLimb(0.075, pants)];
    const shins = [makeLimb(0.06, pants), makeLimb(0.06, pants)];
    [-1, 1].forEach((s, i) => {
      const hip = new THREE.Vector3(s * 0.1, 0.57, 0);
      const knee = new THREE.Vector3(s * 0.12, 0.6, 0.42);
      const ankle = new THREE.Vector3(s * 0.13, 0.11, 0.47);
      thighs[i].set(hip, knee);
      shins[i].set(knee, ankle);
      add(Box(0.1, 0.08, 0.22), shoeMat, s * 0.13, 0.045, 0.52);
    });

    // ── Character: torso, head, headphones ──
    const torso = new THREE.Group();
    torso.position.set(0, 0.62, 0);
    stage.add(torso);
    const body = add(Cyl(0.2, 0.165, 0.46, 22), hoodie, 0, 0.23, 0, torso);
    body.scale.z = 0.68;
    add(Sph(0.2, 22, 12), hoodie, 0, 0.44, 0, torso).scale.set(1, 0.32, 0.68);  // shoulders
    add(Sph(0.13), hoodie, 0, 0.44, -0.1, torso).scale.set(1.1, 0.7, 0.6);      // hood
    add(Cyl(0.006, 0.006, 0.12, 6), shoeMat, -0.04, 0.36, 0.13, torso);         // drawstrings
    add(Cyl(0.006, 0.006, 0.12, 6), shoeMat, 0.04, 0.36, 0.13, torso);
    add(Box(0.07, 0.012, 0.004), rgb(0.35), 0, 0.3, 0.138, torso);            // chest logo
    const shoulders = [new THREE.Object3D(), new THREE.Object3D()];
    shoulders[0].position.set(-0.2, 0.4, 0);
    shoulders[1].position.set(0.2, 0.4, 0);
    shoulders.forEach(o => torso.add(o));

    add(Cyl(0.045, 0.05, 0.1), skin, 0, 0.5, 0.01, torso); // neck
    const head = new THREE.Group();
    head.position.set(0, 0.62, 0.02);
    torso.add(head);
    add(Sph(0.115, 24, 18), skin, 0, 0, 0, head).scale.set(0.92, 1.06, 1);
    const hair = add(new THREE.SphereGeometry(0.124, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat, 0, 0.012, -0.008, head);
    hair.rotation.x = -0.45;
    add(Box(0.17, 0.035, 0.05), hairMat, 0, 0.085, 0.085, head).rotation.x = 0.35; // fringe
    add(Sph(0.012, 10, 8), mat(0x0a0a0a), -0.038, 0.015, 0.107, head);          // eyes
    add(Sph(0.012, 10, 8), mat(0x0a0a0a), 0.038, 0.015, 0.107, head);
    add(Box(0.022, 0.04, 0.03), skin, 0, -0.012, 0.115, head);                   // nose

    const band = add(new THREE.TorusGeometry(0.14, 0.014, 8, 40, Math.PI), darkPlastic, 0, 0.005, 0, head);
    band.scale.set(1, 1.08, 1);
    [-1, 1].forEach(s => {
      const cup = add(Cyl(0.056, 0.056, 0.05, 24), darkPlastic, s * 0.128, -0.005, 0, head);
      cup.rotation.z = Math.PI / 2;
      const ring = add(new THREE.TorusGeometry(0.046, 0.008, 8, 32), rgb(s > 0 ? 0 : 0.5), s * 0.155, -0.005, 0, head);
      ring.rotation.y = Math.PI / 2;
    });
    const mic = makeLimb(0.005, darkPlastic, rgb(0.8));

    // ── Character: arms ──
    const upperArms = [makeLimb(0.055, hoodie), makeLimb(0.055, hoodie)];
    const forearms = [makeLimb(0.047, hoodie, skin), makeLimb(0.047, hoodie, skin)];
    forearms.forEach(f => f.joint.scale.set(1, 0.8, 1.3));
    laptop.updateMatrix();
    const leftKeys = new THREE.Vector3(-0.07, 0.03, 0.02).applyMatrix4(laptop.matrix);
    const mouseHome = new THREE.Vector3(0.38, 0.775, 0.4);

    // ── Screen contents ──
    const enemies = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * 320, y: 20 + i * 14, s: 0.5 + Math.random() }));
    function drawGame(t) {
      const g = gameCtx;
      const sky = g.createLinearGradient(0, 0, 0, 110);
      sky.addColorStop(0, '#120428'); sky.addColorStop(1, '#5b1a6e');
      g.fillStyle = sky; g.fillRect(0, 0, 320, 110);
      const sun = g.createLinearGradient(0, 40, 0, 110);
      sun.addColorStop(0, '#ffd36b'); sun.addColorStop(1, '#ff3d8b');
      g.fillStyle = sun; g.beginPath(); g.arc(160, 110, 42, Math.PI, 0); g.fill();
      g.fillStyle = '#5b1a6e';
      for (let i = 0; i < 5; i++) g.fillRect(110, 76 + i * 7, 100, 2 + i * 0.6);
      g.fillStyle = '#07020f'; g.fillRect(0, 110, 320, 90);
      g.strokeStyle = '#ff3df2'; g.lineWidth = 1;
      for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(160 + i * 8, 110); g.lineTo(160 + i * 60, 200); g.stroke(); }
      const phase = (t * 0.6) % 1;
      for (let i = 0; i < 8; i++) {
        const y = 110 + Math.pow((i + phase) / 8, 2.2) * 90;
        g.beginPath(); g.moveTo(0, y); g.lineTo(320, y); g.stroke();
      }
      enemies.forEach(e => {
        e.x = (e.x + e.s * 1.6) % 340;
        g.fillStyle = '#3df2ff'; g.fillRect(e.x - 10, e.y, 8, 5);
      });
      const shipX = 160 + Math.sin(t * 1.7) * 70;
      g.fillStyle = '#9bff6a';
      g.beginPath(); g.moveTo(shipX, 158); g.lineTo(shipX - 12, 178); g.lineTo(shipX + 12, 178); g.fill();
      if (Math.sin(t * 9) > 0) { g.fillStyle = '#fff'; g.fillRect(shipX - 1, 120 + ((t * 300) % 36), 2, 8); }
      g.fillStyle = '#fff'; g.font = 'bold 12px monospace';
      g.fillText('SCORE ' + String(Math.floor(t * 137) % 1000000).padStart(6, '0'), 10, 16);
      g.fillStyle = '#ff3d8b'; g.fillText('♥♥♥', 280, 16);
      gameTex.needsUpdate = true;
    }
    function drawKeys(t) {
      const k = keysCtx;
      k.fillStyle = '#05060a'; k.fillRect(0, 0, 256, 96);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 15; c++) {
          k.fillStyle = `hsl(${(c * 18 + r * 10 + t * 90) % 360}, 95%, 60%)`;
          k.fillRect(4 + c * 16.8, 4 + r * 18, 13, 14);
        }
      }
      keysTex.needsUpdate = true;
    }

    // ── Pose update ──
    const v = new THREE.Vector3();
    const handL = new THREE.Vector3();
    const handR = new THREE.Vector3();
    const elbow = new THREE.Vector3();
    function pose(t) {
      torso.rotation.x = 0.2 + Math.sin(t * 1.6) * 0.012;
      head.rotation.set(-0.08 + Math.sin(t * 1.3) * 0.02, 0.28 + Math.sin(t * 0.55) * 0.09, 0);
      stage.updateMatrixWorld(true);

      handL.copy(leftKeys);
      handL.y += Math.abs(Math.sin(t * 14)) * 0.012;
      handL.x += Math.sin(t * 3.1) * 0.012;
      handR.copy(mouseHome);
      handR.x += Math.sin(t * 2.3) * 0.025;
      handR.z += Math.sin(t * 1.7 + 1) * 0.02;
      mouse.position.set(handR.x, 0.752, handR.z + 0.02);
      mouseGlow.position.set(handR.x, 0.768, handR.z + 0.03);

      [handL, handR].forEach((hand, i) => {
        shoulders[i].getWorldPosition(v);
        stage.worldToLocal(v);
        const side = i === 0 ? -1 : 1;
        elbow.lerpVectors(v, hand, 0.5);
        elbow.x += side * 0.1;
        elbow.y -= 0.13;
        upperArms[i].set(v, elbow);
        forearms[i].set(elbow, hand);
      });

      const micStart = new THREE.Vector3(-0.15, -0.03, 0.02);
      const micEnd = new THREE.Vector3(-0.06, -0.075, 0.115);
      head.localToWorld(micStart); stage.worldToLocal(micStart);
      head.localToWorld(micEnd); stage.worldToLocal(micEnd);
      mic.set(micStart, micEnd);

      v.set(0, 0.15, -0.08);
      lid.localToWorld(v);
      screenLight.position.copy(v);
    }

    // ── Camera, pointer and resize ──
    let pointerX = 0, pointerY = 0, orbit = 0, lift = 0;
    function placeCamera(t) {
      orbit += (pointerX - orbit) * 0.06;
      lift += (pointerY - lift) * 0.06;
      const phi = 1.62 + orbit + Math.sin(t * 0.18) * 0.16;
      const dist = 3.3;
      camera.position.set(target.x + Math.sin(phi) * dist, 1.5 + lift, target.z + Math.cos(phi) * dist);
      camera.lookAt(target);
    }
    function resizeScene() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = width / height < 1 ? 40 : 32;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    if (window.ResizeObserver) new ResizeObserver(resizeScene).observe(canvas);
    else window.addEventListener('resize', resizeScene, { passive: true });

    const hero = canvas.closest('.landing') || canvas;
    hero.addEventListener('pointermove', event => {
      const b = canvas.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, (event.clientX - (b.left + b.width / 2)) / window.innerWidth * 2)) * 0.55;
      pointerY = Math.max(-1, Math.min(1, (event.clientY - (b.top + b.height / 2)) / window.innerHeight * 2)) * -0.35;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });

    // ── Loop ──
    const start = performance.now() - (reduceMotion ? 2000 : 0);
    let frame = 0;
    const fpsEl = document.getElementById('hudFps');
    let fpsFrames = 0, fpsSince = performance.now();
    function renderFrame(now) {
      fpsFrames++;
      if (fpsEl && now - fpsSince >= 500) {
        fpsEl.textContent = Math.round(fpsFrames * 1000 / (now - fpsSince));
        fpsFrames = 0; fpsSince = now;
      }
      const t = (now - start) / 1000;
      const intro = Math.min(1, t / 1.6);
      const ease = 1 - Math.pow(1 - intro, 3);
      stage.scale.setScalar(0.9 + ease * 0.1);
      stage.position.y = (1 - ease) * -0.25;

      const hue = (t * 0.07) % 1;
      rgbMats.forEach(m => m.color.setHSL((hue + m.userData.offset) % 1, 0.95, 0.58));
      deskGlow.color.setHSL(hue, 0.9, 0.55);
      screenLight.intensity = 1.9 + Math.sin(t * 7) * 0.25;

      pose(t);
      if (frame++ % 2 === 0) { drawGame(t); drawKeys(t); }
      placeCamera(t);
      renderer.render(scene, camera);
      if (!reduceMotion) window.requestAnimationFrame(renderFrame);
    }

    resizeScene();
    canvas.parentElement.classList.add('scene-ready');
    window.requestAnimationFrame(renderFrame);
  } catch (error) {
    fail(error);
  }
}
window.setTimeout(initHeroCharacter, 100);

// ── TYPED ROLE LINE ──
(function initTypedRole() {
  const el = document.getElementById('typedRole');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const roles = ['full-stack developer', 'cybersecurity learner', 'supabase + react builder', 'gamer at heart'];
  let role = 0, chars = roles[0].length, deleting = true;
  function tick() {
    const word = roles[role];
    chars += deleting ? -1 : 1;
    el.textContent = word.slice(0, chars);
    let delay = deleting ? 38 : 75;
    if (!deleting && chars === word.length) { deleting = true; delay = 1800; }
    else if (deleting && chars === 0) { deleting = false; role = (role + 1) % roles.length; delay = 350; }
    window.setTimeout(tick, delay);
  }
  window.setTimeout(tick, 2200);
})();

// ── GITHUB API ──
// Shown when the GitHub API is unavailable (e.g. rate-limited), and used to
// fill in descriptions for repos that have none on GitHub.
const FALLBACK_REPOS = [
  { name: 'fieldnote-poultry-operations', language: 'JavaScript', description: 'Operations management app for poultry farms: Supabase, PostgreSQL, Row-Level Security.' },
  { name: 'somewhere-in-india', language: 'JavaScript', description: 'React + Vite + Tailwind travel guide with a streaming AI trip planner (Node/Express).' },
  { name: 'wifi-attack-simulator-', language: 'C++', description: 'Educational ESP8266 Evil Twin demo: fake AP, captive portal, DNS redirection.' },
  { name: 'portfolio', language: 'CSS', description: 'This portfolio: pure HTML, CSS and JavaScript, deployed on Vercel.' }
];
const fallbackDesc = Object.fromEntries(FALLBACK_REPOS.map(r => [r.name, r.description]));

function renderRepos(repos) {
  const username = 'saritchoudhary';
  document.getElementById('ghRepoList').innerHTML = repos.map(r => `
    <a href="${r.html_url || `https://github.com/${username}/${r.name}`}" target="_blank" rel="noopener" class="gh-repo-card">
      <div class="gh-repo-name">📁 ${r.name}</div>
      <div class="gh-repo-desc">${r.description || fallbackDesc[r.name] || 'No description provided.'}</div>
      <div class="gh-repo-meta">
        ${r.language ? `<span class="gh-repo-lang">● ${r.language}</span>` : ''}
        ${r.stargazers_count !== undefined ? `<span class="gh-repo-stars">★ ${r.stargazers_count}</span>` : ''}
      </div>
    </a>
  `).join('');
}

async function loadGitHub() {
  const username = 'saritchoudhary';
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`)
    ]);
    if (!userRes.ok || !reposRes.ok) {
      throw new Error('GitHub API request failed');
    }
    const user = await userRes.json();
    const repos = await reposRes.json();

    if (user.public_repos !== undefined) {
      document.getElementById('gh-repos').textContent = user.public_repos || '0';
      document.getElementById('gh-followers').textContent = user.followers || '0';
      document.getElementById('gh-following').textContent = user.following || '0';

      // Compute total stars
      const totalStars = Array.isArray(repos)
        ? repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)
        : 0;
      document.getElementById('gh-stars').textContent = totalStars;
    }

    renderRepos(Array.isArray(repos) && repos.length > 0 ? repos : FALLBACK_REPOS);
  } catch (err) {
    document.getElementById('gh-repos').textContent = FALLBACK_REPOS.length;
    renderRepos(FALLBACK_REPOS);
  }
}
loadGitHub();

// ── CONTACT FORM ──
const form = document.getElementById('contactForm');
const feedback = document.getElementById('formFeedback');
const sendLabel = document.getElementById('sendLabel');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();
  const details = new URLSearchParams({
    subject: `Portfolio message from ${name}`,
    body: `${message}\n\nFrom: ${name}\nEmail: ${email}`
  });

  feedback.textContent = 'Thank you!';
  feedback.className = 'form-feedback success';
  window.location.href = `mailto:saritsherawat@gmail.com?${details}`;
});

// ── SMOOTH ANCHOR CLICK ──
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
  });
});
