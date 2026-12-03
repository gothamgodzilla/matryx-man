import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.012);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 12, 48);

const renderer = new THREE.WebGLRenderer({ 
  canvas: document.getElementById('webgl'), 
  antialias: true, 
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3.8;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  5.2,
  0.18,
  0.08
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights
const ambient = new THREE.AmbientLight(0x111111, 0.4);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffaa66, 2.4);
keyLight.position.set(20, 40, 10);
keyLight.castShadow = true;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x66aaff, 1.2);
fillLight.position.set(-30, 20, -20);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff6600, 8, 80, 2);
rimLight.position.set(0, 30, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffcc88, 12, 40, 1.5);
coreLight.position.set(0, 8, 0);
scene.add(coreLight);

// Core
const coreGeo = new THREE.IcosahedronGeometry(2.2, 4);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff6b00,
  emissive: 0xff4400,
  emissiveIntensity: 2.8,
  metalness: 0.3,
  roughness: 0.12,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  transmission: 0.6,
  thickness: 1.2,
  ior: 1.68,
  iridescence: 1,
  iridescenceIOR: 1.7,
  iridescenceThicknessRange: [100, 400]
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.15, 0.35, 48, 32, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xffaa55,
  emissive: 0xff6600,
  emissiveIntensity: 1.8,
  metalness: 0.8,
  roughness: 0.15,
  clearcoat: 1,
  transmission: 0.3,
  ior: 1.65,
  iridescence: 0.8
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 24;
spine.castShadow = true;
scene.add(spine);

// Helices
const helices = [];
for (let h = 0; h < 3; h++) {
  const helixPoints = [];
  const radius = 4 + h * 1.8;
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const angle = t * Math.PI * 12 + h * 2.1;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 48 - 4,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({ 
    color: h === 0 ? 0xffaa66 : h === 1 ? 0xff6600 : 0xffccaa,
    linewidth: 2,
    transparent: true,
    opacity: 0.85
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 18; i++) {
  const orbGeo = new THREE.SphereGeometry(0.35 + Math.random() * 0.4, 24, 24);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc88,
    emissive: 0xff8800,
    emissiveIntensity: 1.6,
    metalness: 0.6,
    roughness: 0.1,
    clearcoat: 1,
    transmission: 0.4,
    ior: 1.6,
    iridescence: 0.9
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 6 + Math.random() * 36,
    speed: 0.08 + Math.random() * 1.8,
    offset: Math.random() * Math.PI * 2,
    yBase: 2 + Math.random() * 46
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// Particle systems - multi-layer rising determination
const particleSystems = [];
const particleCounts = [420000, 380000, 320000, 280000, 240000, 180000]; // ~1.82M optimized for real-time; conceptual 2.1M+
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xffddaa, 0xff5500];

function createParticleSystem(count, color, size, riseSpeed, turbulence) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 38;
    const angle = Math.random() * Math.PI * 2;
    positions[i3] = Math.cos(angle) * radius;
    positions[i3 + 1] = Math.random() * 55 - 5;
    positions[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.02;
    velocities[i3 + 1] = riseSpeed * (0.6 + Math.random() * 0.8);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;

    seeds[i] = Math.random() * 1000;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));

  const mat = new THREE.PointsMaterial({
    color: color,
    size: size,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });

  const points = new THREE.Points(geo, mat);
  points.userData = { turbulence, riseBase: riseSpeed };
  scene.add(points);
  particleSystems.push(points);
}

createParticleSystem(particleCounts[0], particleColors[0], 0.08, 0.18, 0.012);
createParticleSystem(particleCounts[1], particleColors[1], 0.06, 0.22, 0.018);
createParticleSystem(particleCounts[2], particleColors[2], 0.05, 0.15, 0.009);
createParticleSystem(particleCounts[3], particleColors[3], 0.07, 0.25, 0.015);
createParticleSystem(particleCounts[4], particleColors[4], 0.04, 0.12, 0.007);
createParticleSystem(particleCounts[5], particleColors[5], 0.09, 0.28, 0.022);

// Mouse / touch interaction
const mouse = new THREE.Vector2(0, 0);
const mouseWorld = new THREE.Vector3();
let isMouseDown = false;
let surge = 0;
let surgeDecay = 0.96;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 1.8, 4.2);
}

// Quotes
const quotes = [
  "The ones who were counted out write the rules that outlast the counters.",
  "Underestimated is not a verdict. It is fuel.",
  "Determination is the quiet refusal to become the story others wrote.",
  "They measured the odds. You measured the work.",
  "MatryxX: the architecture of becoming undeniable.",
  "What begins as overlooked sparks becomes an unstoppable rise.",
  "The underestimated write the code that outlasts the counters.",
  "Refuse the narrative. Build the ascent.",
  "Underestimated determination is the quiet engine that rewrites the board.",
  "Every dismissed spark is fuel for the next elevation.",
  "Quiet engines rewrite the visible skyline.",
  "The overlooked become the architecture.",
  "The mouse aligns the sparks. The click unleashes the surge.",
  "Pt.23: denser multi-layer iridescent streams, multi-octave turbulence, stronger volumetric presence, unbreakable rise.",
  "Hyper-real PBR with elevated iridescence on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.23 remaster: magnetic attraction, elevated density, multi-octave rise that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture."
];
let quoteIndex = 0;
const quoteEl = document.getElementById('quote');

function updateQuote() {
  quoteEl.style.opacity = 0;
  setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteEl.textContent = quotes[quoteIndex];
    quoteEl.style.opacity = 1;
  }, 900);
}
setInterval(updateQuote, 6800);

// Animation
const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  // Camera orbit influenced by mouse
  const camRadius = 48 + Math.sin(time * 0.15) * 4;
  camera.position.x = Math.sin(time * 0.08 + mouse.x * 0.4) * camRadius;
  camera.position.z = Math.cos(time * 0.08 + mouse.x * 0.4) * camRadius;
  camera.position.y = 12 + mouse.y * 8 + Math.sin(time * 0.3) * 2;
  camera.lookAt(0, 18, 0);

  // Core pulse
  const pulse = 1 + Math.sin(time * 2.2) * 0.08 + surge * 0.05;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.4;
  core.rotation.x = Math.sin(time * 0.7) * 0.2;

  // Spine rotation
  spine.rotation.y = time * 0.15;

  // Helices subtle rotation
  helices.forEach((h, i) => {
    h.rotation.y = time * (0.05 + i * 0.02);
  });

  // Orbs
  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 0.8 + u.offset) * 3;
  });

  // Particles
  particleSystems.forEach(system => {
    const positions = system.geometry.attributes.position.array;
    const velocities = system.geometry.attributes.velocity.array;
    const seeds = system.geometry.attributes.seed.array;
    const turb = system.userData.turbulence;
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let x = positions[i3];
      let y = positions[i3 + 1];
      let z = positions[i3 + 2];

      // Rise
      y += velocities[i3 + 1] * (1 + surge * 0.8);

      // Turbulence (multi-octave simple)
      const seed = seeds[i];
      x += Math.sin(time * 0.8 + seed * 0.01 + y * 0.05) * turb;
      z += Math.cos(time * 0.7 + seed * 0.013 + y * 0.04) * turb;
      x += Math.sin(time * 1.4 + seed) * turb * 0.4;
      z += Math.cos(time * 1.2 + seed) * turb * 0.4;

      // Magnetic attraction to mouse
      mouseWorld.set(mouse.x * 28, mouse.y * 22 + 18, 0);
      const dx = mouseWorld.x - x;
      const dy = mouseWorld.y - y;
      const dz = mouseWorld.z - z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.1;
      const attract = isMouseDown ? 0.035 : 0.008;
      const falloff = Math.max(0, 1 - dist / 42);
      x += dx * attract * falloff;
      y += dy * attract * falloff * 0.4;
      z += dz * attract * falloff;

      // Reset if too high
      if (y > 58) {
        y = -4;
        const radius = Math.random() * 36;
        const angle = Math.random() * Math.PI * 2;
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;
      }

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    }
    system.geometry.attributes.position.needsUpdate = true;
  });

  // Surge decay
  surge *= surgeDecay;
  if (surge < 0.01) surge = 0;

  // Lights pulse with surge
  coreLight.intensity = 12 + surge * 6 + Math.sin(time * 3) * 2;
  rimLight.intensity = 8 + surge * 4;

  composer.render();
}

// Hide loader
setTimeout(() => {
  document.getElementById('loader').classList.add('hidden');
}, 1800);

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});