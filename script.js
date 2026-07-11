// Initialize Lucide Icons
lucide.createIcons();

// --- PRELOADER & TEXT TYPING SYSTEM ---
window.addEventListener('load', () => {
  const loader = document.getElementById('loader-overlay');
  const status = document.getElementById('loader-status');
  
  // Status simulation text updates
  const messages = [
    "GRAVITY FIELDS STABILIZING...",
    "CALIBRATING STELLAR NAVIGATION...",
    "LOADING INTERACTIVE DRONE DECK...",
    "SYSTEMS GO. TELEPORTING CORE..."
  ];
  
  let msgIdx = 0;
  const statusInterval = setInterval(() => {
    if (msgIdx < messages.length) {
      status.innerText = messages[msgIdx++];
    }
  }, 600);

  setTimeout(() => {
    clearInterval(statusInterval);
    loader.style.opacity = '0';
    setTimeout(() => {
      loader.style.visibility = 'hidden';
      // Trigger Hero cinematic zoom-in
      startCinematicIntro();
      startTypingAnimation();
    }, 1000);
  }, 2500);
});

// Typing Text Effect Loop
function startTypingAnimation() {
  const textElement = document.getElementById('typing-text');
  const phrases = [
    "Web Developer",
    "Creative Designer",
    "Systems Innovator",
    "3D Graphics Explorer"
  ];
  let curIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let delay = 100;
  
  function type() {
    const curPhrase = phrases[curIndex];
    if (isDeleting) {
      textElement.innerText = curPhrase.substring(0, charIndex--);
      delay = 50;
    } else {
      textElement.innerText = curPhrase.substring(0, charIndex++);
      delay = 100;
    }
    
    if (!isDeleting && charIndex === curPhrase.length + 1) {
      isDeleting = true;
      delay = 1200; // Pause at full word
    } else if (isDeleting && charIndex < 0) {
      isDeleting = false;
      curIndex = (curIndex + 1) % phrases.length;
      delay = 500; // Pause before typing next word
    }
    
    setTimeout(type, delay);
  }
  
  type();
}


// --- THREE.JS GRAPHICS SCENE SETUP ---
const canvas = document.getElementById('webgl-background');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020208, 0.015);

// Camera Setup
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
// Cinematic start coordinate: Far away in deep space
camera.position.set(0, 0, 110); 

// WebGL Renderer Setup
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// Resize Adjustments
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Ambient and Directional Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
scene.add(ambientLight);

const blueSpot = new THREE.SpotLight(0x00d2ff, 12, 45, 0.6, 0.5, 1);
blueSpot.position.set(-10, 10, 20);
scene.add(blueSpot);

const purpleSpot = new THREE.SpotLight(0x9d4edd, 12, 45, 0.6, 0.5, 1);
purpleSpot.position.set(10, -10, 20);
scene.add(purpleSpot);

const directionLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionLight.position.set(5, 15, 10);
scene.add(directionLight);


// --- SPACE OBJECTS SPAWNER ---

// 1. Starfield Particle System
const starsCount = 2000;
const starsGeometry = new THREE.BufferGeometry();
const starsPositions = new Float32Array(starsCount * 3);
const starsColors = new Float32Array(starsCount * 3);

for (let i = 0; i < starsCount * 3; i += 3) {
  // Spawn stars inside a vast sphere radius
  const radius = Math.random() * 120 + 20;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(Math.random() * 2 - 1);
  
  starsPositions[i] = radius * Math.sin(phi) * Math.cos(theta);
  starsPositions[i+1] = radius * Math.sin(phi) * Math.sin(theta);
  starsPositions[i+2] = radius * Math.cos(phi);
  
  // Star colors: Blue, purple, cyan, white highlights
  const rnd = Math.random();
  if (rnd < 0.3) { // Light Blue
    starsColors[i] = 0.5; starsColors[i+1] = 0.8; starsColors[i+2] = 1.0;
  } else if (rnd < 0.6) { // Pale Purple
    starsColors[i] = 0.7; starsColors[i+1] = 0.5; starsColors[i+2] = 0.9;
  } else { // Pure White
    starsColors[i] = 1.0; starsColors[i+1] = 1.0; starsColors[i+2] = 1.0;
  }
}

starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
starsGeometry.setAttribute('color', new THREE.BufferAttribute(starsColors, 3));

// Tiny star particle texture loaded procedurally using a canvas radial gradient
const createStarTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.3, 'rgba(128,240,255,0.8)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 16, 16);
  return new THREE.CanvasTexture(canvas);
};

const starsMaterial = new THREE.PointsMaterial({
  size: 0.22,
  vertexColors: true,
  transparent: true,
  opacity: 0.9,
  map: createStarTexture(),
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const starfield = new THREE.Points(starsGeometry, starsMaterial);
scene.add(starfield);


// 2. Cosmic Nebula Clouds (Procedurally drifting point grids)
const nebulaCount = 6;
const nebulaGroup = new THREE.Group();
const nebulaTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(157,78,221,0.22)');
  gradient.addColorStop(0.5, 'rgba(0,210,255,0.06)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
};

const cloudMat = new THREE.SpriteMaterial({
  map: nebulaTexture(),
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

for (let i = 0; i < nebulaCount; i++) {
  const sprite = new THREE.Sprite(cloudMat);
  const scale = Math.random() * 32 + 25;
  sprite.scale.set(scale, scale, 1);
  sprite.position.set(
    (Math.random() - 0.5) * 60,
    (Math.random() - 0.5) * 65,
    (Math.random() - 0.5) * 45 - 20
  );
  nebulaGroup.add(sprite);
}
scene.add(nebulaGroup);


// 3. Floating Space Debris (Procedural irregular Dodecahedrons)
const asteroidGroup = new THREE.Group();
const asteroidCount = 10;
const asteroids = [];

for (let i = 0; i < asteroidCount; i++) {
  // Random sizing
  const radius = Math.random() * 0.5 + 0.35;
  const geom = new THREE.DodecahedronGeometry(radius, 1);
  
  // Add noise variations to make Dodecahedrons look like irregular coordinates
  const pos = geom.attributes.position;
  for (let j = 0; j < pos.count; j++) {
    let ux = pos.getX(j);
    let uy = pos.getY(j);
    let uz = pos.getZ(j);
    // Shift slightly inward/outward
    const noise = 1 + (Math.random() - 0.5) * 0.22;
    pos.setXYZ(j, ux * noise, uy * noise, uz * noise);
  }
  geom.computeVertexNormals();

  const asteroidMat = new THREE.MeshPhongMaterial({
    color: 0x2c2c3e,
    flatShading: true,
    shininess: 8,
    bumpScale: 0.1
  });
  
  const asteroid = new THREE.Mesh(geom, asteroidMat);
  
  // Position asteroids surrounding our viewport coordinates
  asteroid.position.set(
    (Math.random() - 0.5) * 45,
    (Math.random() - 0.5) * 40,
    (Math.random() - 0.5) * 80 - 10
  );
  
  // Custom rotational vectors
  asteroid.userData = {
    rotX: (Math.random() - 0.5) * 0.015,
    rotY: (Math.random() - 0.5) * 0.015,
    rotZ: (Math.random() - 0.5) * 0.015,
    driftSpeed: Math.random() * 0.02 + 0.005,
    driftDir: Math.random() > 0.5 ? 1 : -1
  };
  
  asteroidGroup.add(asteroid);
  asteroids.push(asteroid);
}
scene.add(asteroidGroup);


// 4. Interactive Procedural 3D Cyber Astronaut Drone
const astronautGroup = new THREE.Group();

// Materials config
const bodySuitMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.25,
  metalness: 0.1,
  clearcoat: 1.0,
  clearcoatRoughness: 0.1
});

const glowingVisorMaterial = new THREE.MeshPhongMaterial({
  color: 0x00f5d4,
  emissive: 0x00d2ff,
  shininess: 100
});

const darkMetalMaterial = new THREE.MeshPhongMaterial({
  color: 0x111122,
  roughness: 0.9,
  metalness: 0.8
});

// Helmet Sphere
const helmet = new THREE.Mesh(new THREE.SphereGeometry(1.3, 32, 32), bodySuitMaterial);
helmet.position.y = 1.6;
astronautGroup.add(helmet);

// Visor Glass
const visor = new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 16), glowingVisorMaterial);
visor.scale.set(1.05, 0.65, 0.95);
visor.position.set(0, 1.65, 0.52);
astronautGroup.add(visor);

// Torso Cylinder
const suitBody = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 2.2, 16), bodySuitMaterial);
suitBody.position.y = -0.1;
astronautGroup.add(suitBody);

// Jetpack Box
const jetpack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.8), darkMetalMaterial);
jetpack.position.set(0, 0, -0.9);
astronautGroup.add(jetpack);

// Cyber side plates / wing panel arrays
const panelGeom = new THREE.BoxGeometry(0.1, 1.5, 0.6);
const panelL = new THREE.Mesh(panelGeom, darkMetalMaterial);
panelL.position.set(-1.1, 0, -0.85);
panelL.rotation.z = Math.PI / 8;
const panelR = panelL.clone();
panelR.position.x = 1.1;
panelR.rotation.z = -Math.PI / 8;
astronautGroup.add(panelL);
astronautGroup.add(panelR);

// Wireframe holographic mesh overlay mapping (gives it a glowing technological footprint)
const robotWire = new THREE.Mesh(
  new THREE.CylinderGeometry(0.81, 1.01, 2.2, 16), 
  new THREE.MeshBasicMaterial({ color: 0x00d2ff, wireframe: true, transparent: true, opacity: 0.35 })
);
robotWire.position.copy(suitBody.position);
astronautGroup.add(robotWire);

const helmetWire = new THREE.Mesh(
  new THREE.SphereGeometry(1.32, 16, 16), 
  new THREE.MeshBasicMaterial({ color: 0x9d4edd, wireframe: true, transparent: true, opacity: 0.3 })
);
helmetWire.position.copy(helmet.position);
astronautGroup.add(helmetWire);

// Position Cyber Drone in screen right side for desktop viewport
astronautGroup.position.set(3.8, 0.3, 3);
astronautGroup.scale.set(0.9, 0.9, 0.9);
scene.add(astronautGroup);

// Capture Mouse coordinates relative to window viewport
let targetMouseX = 0;
let targetMouseY = 0;
let curMouseX = 0;
let curMouseY = 0;

window.addEventListener('mousemove', (e) => {
  targetMouseX = (e.clientX / window.innerWidth) - 0.5;
  targetMouseY = (e.clientY / window.innerHeight) - 0.5;
  
  // Real-time HUD stats updates on Hero (makes it interactive)
  const gravityStat = document.getElementById('hud-gravity');
  if (gravityStat) {
    const dragForce = (Math.abs(targetMouseX) + Math.abs(targetMouseY)).toFixed(3);
    gravityStat.innerText = `${dragForce} G`;
  }
});


// --- CINEMATIC ENTRANCE START ---
function startCinematicIntro() {
  // GSAP Animates camera closer to sectors
  gsap.to(camera.position, {
    z: 11,
    duration: 3.5,
    ease: "power2.out",
    onComplete: () => {
      // Initialize GSAP scroll-triggered scenes
      initScrollTriggerAnimations();
    }
  });
}


// --- SCROLL LINKED TIMELINE ANIMATIONS ---
function initScrollTriggerAnimations() {
  // ScrollTrigger links 3D camera offsets and rotation to DOM scroll values
  gsap.registerPlugin(ScrollTrigger);

  const scrollTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: "body",
      start: "top top",
      end: "bottom bottom",
      scrub: 1.2, // Smooth interpolation lag
    }
  });

  // Camera transforms as page scrolls down
  scrollTimeline
    // 1. Move to About section coordinates
    .to(camera.position, { x: -3.0, y: -1.0, z: 9.5 })
    .to(scene.rotation, { y: Math.PI * 0.15 }, "<")
    .to(astronautGroup.position, { x: 2.8, y: -0.6, z: 2.0 }, "<")

    // 2. Drift key coordinates to Skills cards
    .to(camera.position, { x: 3.5, y: -3.0, z: 12.0 })
    .to(scene.rotation, { y: -Math.PI * 0.22, x: 0.05 }, "<")
    .to(astronautGroup.position, { x: -4.0, z: 3.0 }, "<")

    // 3. Drive coordinates to Projects lists
    .to(camera.position, { x: -0.5, y: -6.0, z: 10.0 })
    .to(scene.rotation, { x: -0.15, y: Math.PI * 0.05 }, "<")
    .to(astronautGroup.position, { x: 2.8, y: -5.3, z: 2.8 }, "<")

    // 4. Pan to Vertical Timeline
    .to(camera.position, { x: -2.8, y: -8.0, z: 11.5 })
    .to(scene.rotation, { y: Math.PI * 0.35, x: 0.1 }, "<")
    .to(astronautGroup.position, { x: 4.5, y: -7.5, z: 4.2 }, "<")

    // 5. Teleport towards Gallery frames 
    .to(camera.position, { x: 0, y: -12.0, z: 12.5 })
    .to(scene.rotation, { y: 0.0, x: -0.05 }, "<")
    .to(astronautGroup.position, { x: -3.5, y: -11.0, z: 2.0 }, "<")

    // 6. Anchor camera facing contact form deck
    .to(camera.position, { x: 0, y: -16.0, z: 11.0 })
    .to(scene.rotation, { y: -Math.PI * 0.15 }, "<")
    .to(astronautGroup.position, { x: 0.0, y: -18.2, z: 1.5 }, "<");
    
  // Parallax effects on DOM UI cards (elements offset slightly with mouse coordinate)
  const glassCards = document.querySelectorAll('.glass-panel');
  window.addEventListener('mousemove', (e) => {
    const xVal = (e.clientX / window.innerWidth - 0.5) * 15;
    const yVal = (e.clientY / window.innerHeight - 0.5) * 15;
    
    glassCards.forEach(card => {
      // Only apply to cards in viewport to optimize draw calls
      const rect = card.getBoundingClientRect();
      if(rect.top < window.innerHeight && rect.bottom > 0) {
        gsap.to(card, {
          x: xVal * 0.45,
          y: yVal * 0.45,
          duration: 0.8,
          ease: "power1.out"
        });
      }
    });
  });
}


// --- 3D ROTATIVE SKILLS SCENES ---
// Spawns 3 separate mini WebGL shape scenes inside individual cards
function initSkillCanvas(containerId, colorHex, shapeType) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const w = container.clientWidth;
  const h = 250;

  const miniScene = new THREE.Scene();
  const miniCam = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  miniCam.position.z = 4.2;

  const miniRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  miniRenderer.setSize(w, h);
  miniRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  container.appendChild(miniRenderer.domElement);

  // Mesh setup
  let geometry;
  if (shapeType === 'octa') {
    geometry = new THREE.OctahedronGeometry(1.0, 0);
  } else if (shapeType === 'torus') {
    geometry = new THREE.TorusKnotGeometry(0.65, 0.22, 64, 8);
  } else {
    geometry = new THREE.IcosahedronGeometry(1.0, 0);
  }

  // Flat shading material + wireframe helper layer
  const color = new THREE.Color(colorHex);
  const elementMaterial = new THREE.MeshPhongMaterial({
    color: color,
    flatShading: true,
    shininess: 70,
    transparent: true,
    opacity: 0.8
  });

  const mainMesh = new THREE.Mesh(geometry, elementMaterial);
  miniScene.add(mainMesh);

  const wireHelper = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ color: color, wireframe: true, transparent: true, opacity: 0.4 })
  );
  wireHelper.scale.setScalar(1.03);
  miniScene.add(wireHelper);

  // Adding mini light
  const light = new THREE.PointLight(0xffffff, 1.5, 10);
  light.position.set(2, 3, 2);
  miniScene.add(light);
  
  const fillLight = new THREE.PointLight(colorHex, 2.0, 10);
  fillLight.position.set(-2, -3, -2);
  miniScene.add(fillLight);

  // Orbit rotation loop
  let localMouseOver = false;
  container.addEventListener('mouseenter', () => localMouseOver = true);
  container.addEventListener('mouseleave', () => localMouseOver = false);

  function animateMini() {
    requestAnimationFrame(animateMini);

    if (localMouseOver) {
      // Speed up rotate on hover
      mainMesh.rotation.y += 0.025;
      mainMesh.rotation.x += 0.015;
      wireHelper.rotation.y -= 0.01;
    } else {
      mainMesh.rotation.y += 0.007;
      mainMesh.rotation.x += 0.004;
      wireHelper.rotation.y -= 0.003;
    }

    miniRenderer.render(miniScene, miniCam);
  }
  
  animateMini();

  // Resize handler
  window.addEventListener('resize', () => {
    const newW = container.clientWidth;
    miniCam.aspect = newW / h;
    miniCam.updateProjectionMatrix();
    miniRenderer.setSize(newW, h);
  });
}

// Initalize Mini canvases after loader finishes
setTimeout(() => {
  initSkillCanvas('canvas-skill-1', 0x00d2ff, 'octa');
  initSkillCanvas('canvas-skill-2', 0x9d4edd, 'torus');
  initSkillCanvas('canvas-skill-3', 0x00f5d4, 'ico');
}, 3000);


// --- MOBILE HEADER MENU TOGGLE ---
const mobBtn = document.getElementById('mobile-menu-btn');
const mobMenu = document.getElementById('mobile-menu');

mobBtn.addEventListener('click', () => {
  mobMenu.classList.toggle('hidden');
});

// Close mobile navigation on menu item click
mobMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobMenu.classList.add('hidden');
  });
});


// --- CONTACT FORM SUBMISSION DECK ---
const contactForm = document.getElementById('space-contact-form');
const successOverlay = document.getElementById('form-success-overlay');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  // Submit animation sequence
  const submitBtn = contactForm.querySelector('button');
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> ROUTING SUBWAVE PACKETS...`;
  lucide.createIcons();

  // Simulated server time latency
  setTimeout(() => {
    successOverlay.classList.remove('hidden');
    contactForm.reset();
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<i data-lucide="send" class="w-4 h-4"></i> TRANSMIT UPLINK`;
    lucide.createIcons();
  }, 1600);
});

function resetSpaceForm() {
  successOverlay.classList.add('hidden');
}


// --- MAIN RENDERING SYSTEM TICK LOOP ---
const clock = new THREE.Clock();

function tick() {
  const elapsedTime = clock.getElapsedTime();
  
  // 1. Slow drift Rotation on Background Starfield
  starfield.rotation.y = elapsedTime * 0.005;
  starfield.rotation.x = elapsedTime * 0.002;
  
  // 2. Slow horizontal sway on Nebulae
  for (let i = 0; i < nebulaGroup.children.length; i++) {
    const cloud = nebulaGroup.children[i];
    cloud.position.x += Math.sin(elapsedTime * 0.2 + i) * 0.002;
  }
  
  // 3. Drift rotation and orbital speed on Asteroids
  asteroids.forEach((asteroid, index) => {
    asteroid.rotation.x += asteroid.userData.rotX;
    asteroid.rotation.y += asteroid.userData.rotY;
    
    // Slow float in Z plane
    asteroid.position.z += Math.sin(elapsedTime * 0.4 + index) * 0.004 * asteroid.userData.driftDir;
  });
  
  // 4. Smooth Lerp Mouse cur rotation and zero gravity drift on Cyber Drone
  curMouseX += (targetMouseX - curMouseX) * 0.06;
  curMouseY += (targetMouseY - curMouseY) * 0.06;
  
  // Apply Mouse Tracking Rotation
  astronautGroup.rotation.y = curMouseX * 0.8;
  astronautGroup.rotation.x = curMouseY * 0.6;
  
  // Graceful sinewave zero gravity hover drift
  astronautGroup.position.y += Math.sin(elapsedTime * 0.95) * 0.0028;
  astronautGroup.position.x += Math.cos(elapsedTime * 0.6) * 0.0015;
  
  // 5. Render active frame coordinates
  renderer.render(scene, camera);
  
  // Loop
  requestAnimationFrame(tick);
}

// Start Render Loop
tick();
