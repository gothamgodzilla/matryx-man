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
  4.8,
  0.18,
  0.08
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights — elevated volumetric approximation
const ambient = new THREE.AmbientLight(0x111111, 0.32);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffaa66, 2.4);
keyLight.position.set(22, 42, 12);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x66aaff, 1.2);
fillLight.position.set(-32, 22, -22);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff6600, 8.8, 90, 1.8);
rimLight.position.set(0, 32, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffcc88, 12.5, 45, 1.4);
coreLight.position.set(0, 8, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff8800, 5.5, 60, 1.2);
volumetricLight.position.set(0, 20, 0);
scene.add(volumetricLight);

// Core — elevated iridescence & transmission
const coreGeo = new THREE.IcosahedronGeometry(2.3, 5);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff6b00,
  emissive: 0xff4400,
  emissiveIntensity: 3.0,
  metalness: 0.22,
  roughness: 0.07,
  clearcoat: 1,
  clearcoatRoughness: 0.025,
  transmission: 0.75,
  thickness: 1.5,
  ior: 1.74,
  iridescence: 1,
  iridescenceIOR: 1.78,
  iridescenceThicknessRange: [140, 520]
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.12, 0.38, 50, 36, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xffaa55,
  emissive: 0xff6600,
  emissiveIntensity: 2.0,
  metalness: 0.82,
  roughness: 0.11,
  clearcoat: 1,
  transmission: 0.38,
  ior: 1.70,
  iridescence: 0.98
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 25;
spine.castShadow = true;
scene.add(spine);

// Helices
const helices = [];
for (let h = 0; h < 4; h++) {
  const helixPoints = [];
  const radius = 3.8 + h * 1.6;
  for (let i = 0; i <= 240; i++) {
    const t = i / 240;
    const angle = t * Math.PI * 14 + h * 1.7;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 50 - 4,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: h === 0 ? 0xffaa66 : h === 1 ? 0xff6600 : h === 2 ? 0xffccaa : 0xff8844,
    transparent: true,
    opacity: 0.86
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 20; i++) {
  const orbGeo = new THREE.SphereGeometry(0.32 + Math.random() * 0.42, 28, 28);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc88,
    emissive: 0xff8800,
    emissiveIntensity: 1.7,
    metalness: 0.62,
    roughness: 0.07,
    clearcoat: 1,
    transmission: 0.48,
    ior: 1.66,
    iridescence: 1,
    iridescenceIOR: 1.72
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 5 + Math.random() * 36,
    speed: 0.07 + Math.random() * 1.8,
    offset: Math.random() * Math.PI * 2,
    yBase: 1 + Math.random() * 46
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// Custom particle shader for hyper-real glow & variation
const particleVertexShader = `
  attribute float seed;
  attribute vec3 velocity;
  varying float vSeed;
  varying float vY;
  uniform float uTime;
  void main() {
    vSeed = seed;
    vY = position.y;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float sizePulse = 1.0 + sin(uTime * 0.6 + seed) * 0.35;
    gl_PointSize = (16.0 * sizePulse) * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = `
  varying float vSeed;
  varying float vY;
  uniform vec3 uColor;
  uniform float uTime;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.8);
    float heightFade = smoothstep(-5.0, 55.0, vY);
    float pulse = 0.65 + 0.35 * sin(uTime * 1.4 + vSeed);
    vec3 col = uColor * glow * pulse * (0.55 + heightFade * 0.55);
    gl_FragColor = vec4(col, glow * 0.92);
  }
`;

// Particle systems — optimized dense multi-layer with custom shaders
const particleSystems = [];
const particleCounts = [220000, 190000, 160000, 130000, 110000, 80000]; // ~890k balanced for real-time hyper-real
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xffddaa, 0xff5500];

function createParticleSystem(count, color, riseSpeed, turbulence) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 38;
    const angle = Math.random() * Math.PI * 2;
    positions[i3] = Math.cos(angle) * radius;
    positions[i3 + 1] = Math.random() * 58 - 5;
    positions[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.016;
    velocities[i3 + 1] = riseSpeed * (0.55 + Math.random() * 0.9);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.016;

    seeds[i] = Math.random() * 1000;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) }
    },
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  points.userData = { turbulence, riseBase: riseSpeed };
  scene.add(points);
  particleSystems.push(points);
}

createParticleSystem(particleCounts[0], particleColors[0], 0.18, 0.013);
createParticleSystem(particleCounts[1], particleColors[1], 0.22, 0.018);
createParticleSystem(particleCounts[2], particleColors[2], 0.15, 0.009);
createParticleSystem(particleCounts[3], particleColors[3], 0.25, 0.015);
createParticleSystem(particleCounts[4], particleColors[4], 0.12, 0.007);
createParticleSystem(particleCounts[5], particleColors[5], 0.28, 0.022);

// Mouse / touch interaction
const mouse = new THREE.Vector2(0, 0);
const mouseWorld = new THREE.Vector3();
let isMouseDown = false;
let surge = 0;
let surgeDecay = 0.952;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 2.2, 5.0);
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
  "Pt.25: optimized custom-shader multi-layer iridescent streams, multi-octave turbulence, stronger volumetric presence, unbreakable rise.",
  "Hyper-real PBR + shader particles with elevated iridescence on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.25 remaster: magnetic attraction, custom glow shaders, multi-octave rise that cannot be counted out.",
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
  const camRadius = 46 + Math.sin(time * 0.14) * 5;
  camera.position.x = Math.sin(time * 0.075 + mouse.x * 0.45) * camRadius;
  camera.position.z = Math.cos(time * 0.075 + mouse.x * 0.45) * camRadius;
  camera.position.y = 13 + mouse.y * 9 + Math.sin(time * 0.28) * 2.2;
  camera.lookAt(0, 19, 0);

  // Core pulse
  const pulse = 1 + Math.sin(time * 2.3) * 0.09 + surge * 0.07;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.42;
  core.rotation.x = Math.sin(time * 0.65) * 0.22;

  // Spine rotation
  spine.rotation.y = time * 0.16;

  // Helices
  helices.forEach((h, i) => {
    h.rotation.y = time * (0.045 + i * 0.018);
  });

  // Orbs
  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 0.75 + u.offset) * 3.2;
  });

  // Particles
  particleSystems.forEach(system => {
    const positions = system.geometry.attributes.position.array;
    const velocities = system.geometry.attributes.velocity.array;
    const seeds = system.geometry.attributes.seed.array;
    const turb = system.userData.turbulence;
    const count = positions.length / 3;
    system.material.uniforms.uTime.value = time;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let x = positions[i3];
      let y = positions[i3 + 1];
      let z = positions[i3 + 2];

      // Rise
      y += velocities[i3 + 1] * (1 + surge * 0.9);

      // Multi-octave turbulence
      const seed = seeds[i];
      x += Math.sin(time * 0.75 + seed * 0.011 + y * 0.048) * turb;
      z += Math.cos(time * 0.65 + seed * 0.014 + y * 0.038) * turb;
      x += Math.sin(time * 1.5 + seed * 0.7) * turb * 0.48;
      z += Math.cos(time * 1.25 + seed * 0.6) * turb * 0.48;

      // Magnetic attraction to mouse
      mouseWorld.set(mouse.x * 32, mouse.y * 26 + 18, 0);
      const dx = mouseWorld.x - x;
      const dy = mouseWorld.y - y;
      const dz = mouseWorld.z - z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.1;
      const attract = isMouseDown ? 0.048 : 0.010;
      const falloff = Math.max(0, 1 - dist / 48);
      x += dx * attract * falloff;
      y += dy * attract * falloff * 0.32;
      z += dz * attract * falloff;

      // Reset if too high
      if (y > 60) {
        y = -5;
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
  coreLight.intensity = 12.5 + surge * 7.5 + Math.sin(time * 3.2) * 2.0;
  rimLight.intensity = 8.8 + surge * 4.2;
  volumetricLight.intensity = 5.5 + surge * 3.2 + Math.sin(time * 1.8) * 1.4;

  composer.render();
}

// Hide loader
setTimeout(() => {
  document.getElementById('loader').classList.add('hidden');
}, 1600);

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});
