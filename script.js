import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0055);
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 4000);
camera.position.set(0, 18, 62);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('webgl'),
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  6.2,
  0.16,
  0.06
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights
const ambient = new THREE.AmbientLight(0x0a0a12, 0.06);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffbb77, 4.2);
keyLight.position.set(32, 55, 18);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 220;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x4488ff, 1.6);
fillLight.position.set(-45, 28, -32);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff5500, 18, 160, 2);
rimLight.position.set(0, 42, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffaa66, 26, 90, 1.4);
coreLight.position.set(0, 12, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff7700, 12, 120, 1.2);
volumetricLight.position.set(0, 28, 0);
scene.add(volumetricLight);

// Reflective Ground
const groundGeo = new THREE.PlaneGeometry(240, 240);
const groundMat = new THREE.MeshPhysicalMaterial({
  color: 0x050505,
  metalness: 0.98,
  roughness: 0.05,
  clearcoat: 1,
  clearcoatRoughness: 0.01,
  reflectivity: 0.95
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -12;
ground.receiveShadow = true;
scene.add(ground);

// Core
const coreGeo = new THREE.IcosahedronGeometry(3.2, 8);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff5a00,
  emissive: 0xff3300,
  emissiveIntensity: 6.0,
  metalness: 0.08,
  roughness: 0.02,
  clearcoat: 1,
  clearcoatRoughness: 0.005,
  transmission: 0.92,
  thickness: 2.8,
  ior: 1.92,
  iridescence: 1,
  iridescenceIOR: 2.0,
  iridescenceThicknessMinimum: 220,
  iridescenceThicknessMaximum: 1000
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
core.position.y = 2;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.15, 0.55, 72, 64, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xff9944,
  emissive: 0xff5500,
  emissiveIntensity: 4.2,
  metalness: 0.95,
  roughness: 0.04,
  clearcoat: 1,
  transmission: 0.65,
  ior: 1.85,
  iridescence: 1,
  iridescenceIOR: 1.92,
  iridescenceThicknessMinimum: 160,
  iridescenceThicknessMaximum: 850
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 36;
spine.castShadow = true;
scene.add(spine);

// Energy Rings
const rings = [];
for (let r = 0; r < 10; r++) {
  const ringGeo = new THREE.TorusGeometry(5 + r * 2.4, 0.09, 16, 120);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xffaa55,
    emissive: 0xff6600,
    emissiveIntensity: 3.6,
    metalness: 0.88,
    roughness: 0.03,
    clearcoat: 1,
    transmission: 0.58,
    ior: 1.78,
    iridescence: 1,
    iridescenceIOR: 1.88
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.userData = { speed: 0.12 + r * 0.025, yOffset: r * 6.5 };
  scene.add(ring);
  rings.push(ring);
}

// Helices
const helices = [];
for (let h = 0; h < 12; h++) {
  const helixPoints = [];
  const radius = 4.2 + h * 1.6;
  for (let i = 0; i <= 360; i++) {
    const t = i / 360;
    const angle = t * Math.PI * 24 + h * 0.9;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 75 - 8,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422, 0xff9922, 0xffcc66, 0xff7733, 0xffbb55, 0xffaa33, 0xffee99][h % 12],
    transparent: true,
    opacity: 0.88
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 60; i++) {
  const orbGeo = new THREE.SphereGeometry(0.22 + Math.random() * 0.7, 40, 40);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc99,
    emissive: 0xff7700,
    emissiveIntensity: 3.2,
    metalness: 0.76,
    roughness: 0.03,
    clearcoat: 1,
    transmission: 0.72,
    ior: 1.82,
    iridescence: 1,
    iridescenceIOR: 1.92,
    iridescenceThicknessMinimum: 140,
    iridescenceThicknessMaximum: 750
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 5 + Math.random() * 55,
    speed: 0.025 + Math.random() * 2.8,
    offset: Math.random() * Math.PI * 2,
    yBase: 1 + Math.random() * 68
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// Enhanced GPU Particle System
const particleVertexShader = `
  attribute float seed;
  attribute vec3 initialPos;
  attribute vec3 velocity;
  varying float vSeed;
  varying float vHeight;
  uniform float uTime;
  uniform float uSurge;
  uniform vec2 uMouse;
  uniform float uAttract;

  void main() {
    vSeed = seed;
    vec3 pos = initialPos;
    float t = uTime * 0.46 + seed * 0.0011;

    float rise = velocity.y * (1.0 + uSurge * 1.6) * uTime * 10.0;
    pos.y = mod(initialPos.y + rise, 82.0) - 12.0;

    float turb = 0.016 + uSurge * 0.014;
    pos.x += sin(t * 0.95 + seed * 0.012 + pos.y * 0.042) * turb * 36.0;
    pos.z += cos(t * 0.75 + seed * 0.015 + pos.y * 0.037) * turb * 36.0;
    pos.x += sin(t * 1.9 + seed * 0.58) * turb * 18.0;
    pos.z += cos(t * 1.52 + seed * 0.48) * turb * 18.0;
    pos.x += sin(t * 3.5 + seed * 0.88) * turb * 9.0;
    pos.z += cos(t * 2.8 + seed * 0.75) * turb * 9.0;
    pos.x += sin(t * 5.3 + seed * 1.15) * turb * 4.0;
    pos.z += cos(t * 4.5 + seed * 1.0) * turb * 4.0;
    pos.x += sin(t * 7.5 + seed * 1.45) * turb * 2.0;
    pos.z += cos(t * 6.4 + seed * 1.3) * turb * 2.0;

    vec3 mouseWorld = vec3(uMouse.x * 48.0, uMouse.y * 38.0 + 28.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.3;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 75.0, dist));
    pos += toMouse * attractStr * 1.0;

    vHeight = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 1.0 + seed) * 0.55 + uSurge * 0.45;
    gl_PointSize = (18.0 * sizePulse) * (340.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = `
  varying float vSeed;
  varying float vHeight;
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uSurge;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 3.6);
    float heightFade = smoothstep(-12.0, 72.0, vHeight);
    float pulse = 0.55 + 0.45 * sin(uTime * 2.0 + vSeed) + uSurge * 0.38;

    vec3 col = uColor * glow * pulse * (0.35 + heightFade * 0.88);
    col.r += sin(vSeed + uTime * 1.2) * 0.12;
    col.g += cos(vSeed * 1.6) * 0.09;
    col.b += sin(vSeed * 0.8 + uTime * 0.7) * 0.05;

    gl_FragColor = vec4(col, glow * 0.98);
  }
`;

const particleSystems = [];
const isMobile = window.innerWidth < 768;
const particleCounts = isMobile 
  ? [80000, 60000, 45000, 35000, 25000, 18000]
  : [450000, 360000, 290000, 220000, 180000, 140000];
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xff5500, 0xffaa22];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 60;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 82 - 12;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.012;
    velocities[i3 + 1] = riseSpeed * (0.45 + Math.random() * 1.1);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.012;

    seeds[i] = Math.random() * 2800;
  }

  geo.setAttribute('initialPos', new THREE.BufferAttribute(initialPos, 3));
  geo.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('position', new THREE.BufferAttribute(initialPos.slice(), 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSurge: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAttract: { value: 0.016 },
      uColor: { value: new THREE.Color(color) }
    },
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  particleSystems.push(points);
}

createParticleSystem(particleCounts[0], particleColors[0], 0.28);
createParticleSystem(particleCounts[1], particleColors[1], 0.23);
createParticleSystem(particleCounts[2], particleColors[2], 0.32);
createParticleSystem(particleCounts[3], particleColors[3], 0.20);
createParticleSystem(particleCounts[4], particleColors[4], 0.36);
createParticleSystem(particleCounts[5], particleColors[5], 0.25);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.942;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 3.6, 9.0);
}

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
  "Pt.32: optimized GPU-driven multi-layer hyper-real streams, denser multi-octave turbulence, reflective ground, energy rings, elevated PBR, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.32 remaster: stronger magnetic attraction, refined custom glow shaders, denser GPU particles, energy rings, reflective ascent that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.32."
];
let quoteIndex = 0;
const quoteEl = document.getElementById('quote');

function updateQuote() {
  quoteEl.style.opacity = 0;
  setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteEl.textContent = quotes[quoteIndex];
    quoteEl.style.opacity = 1;
  }, 850);
}
setInterval(updateQuote, 6800);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 58 + Math.sin(time * 0.085) * 9;
  camera.position.x = Math.sin(time * 0.048 + mouse.x * 0.7) * camRadius;
  camera.position.z = Math.cos(time * 0.048 + mouse.x * 0.7) * camRadius;
  camera.position.y = 18 + mouse.y * 15 + Math.sin(time * 0.17) * 4.5;
  camera.lookAt(0, 26, 0);

  const pulse = 1 + Math.sin(time * 3.0) * 0.16 + surge * 0.14;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.6;
  core.rotation.x = Math.sin(time * 0.88) * 0.36;

  spine.rotation.y = time * 0.26;

  rings.forEach((ring, i) => {
    ring.position.y = (time * ring.userData.speed * 9 + ring.userData.yOffset) % 75 - 6;
    ring.rotation.z = time * 0.22 + i;
  });

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.028 + i * 0.014);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 0.98 + u.offset) * 5.2;
  });

  const attract = isMouseDown ? 0.062 : 0.018;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.003) surge = 0;

  coreLight.intensity = 26 + surge * 15 + Math.sin(time * 4.2) * 3.5;
  rimLight.intensity = 18 + surge * 10;
  volumetricLight.intensity = 12 + surge * 7 + Math.sin(time * 2.5) * 2.8;

  composer.render();
}

setTimeout(() => {
  document.getElementById('loader').classList.add('hidden');
}, 1100);

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});
