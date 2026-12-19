import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0062);
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 4000);
camera.position.set(0, 18, 62);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('webgl'),
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3.7;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  5.8,
  0.17,
  0.07
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights
const ambient = new THREE.AmbientLight(0x0a0a12, 0.08);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffbb77, 4.0);
keyLight.position.set(32, 55, 18);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 220;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x4488ff, 1.4);
fillLight.position.set(-45, 28, -32);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff5500, 17, 150, 2);
rimLight.position.set(0, 42, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffaa66, 24, 80, 1.4);
coreLight.position.set(0, 12, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff7700, 11, 110, 1.2);
volumetricLight.position.set(0, 28, 0);
scene.add(volumetricLight);

// Reflective Ground
const groundGeo = new THREE.PlaneGeometry(200, 200);
const groundMat = new THREE.MeshPhysicalMaterial({
  color: 0x050505,
  metalness: 0.96,
  roughness: 0.07,
  clearcoat: 1,
  clearcoatRoughness: 0.015,
  reflectivity: 0.92
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -10;
ground.receiveShadow = true;
scene.add(ground);

// Core
const coreGeo = new THREE.IcosahedronGeometry(3.1, 7);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff5a00,
  emissive: 0xff3300,
  emissiveIntensity: 5.6,
  metalness: 0.1,
  roughness: 0.025,
  clearcoat: 1,
  clearcoatRoughness: 0.006,
  transmission: 0.9,
  thickness: 2.5,
  ior: 1.88,
  iridescence: 1,
  iridescenceIOR: 1.98,
  iridescenceThicknessMinimum: 200,
  iridescenceThicknessMaximum: 950
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
core.position.y = 2;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.12, 0.5, 66, 64, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xff9944,
  emissive: 0xff5500,
  emissiveIntensity: 3.8,
  metalness: 0.93,
  roughness: 0.05,
  clearcoat: 1,
  transmission: 0.62,
  ior: 1.82,
  iridescence: 1,
  iridescenceIOR: 1.9,
  iridescenceThicknessMinimum: 150,
  iridescenceThicknessMaximum: 800
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 33;
spine.castShadow = true;
scene.add(spine);

// Energy Rings - New for Pt.31
const rings = [];
for (let r = 0; r < 8; r++) {
  const ringGeo = new THREE.TorusGeometry(4.5 + r * 2.2, 0.08, 16, 100);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xffaa55,
    emissive: 0xff6600,
    emissiveIntensity: 3.2,
    metalness: 0.85,
    roughness: 0.04,
    clearcoat: 1,
    transmission: 0.55,
    ior: 1.75,
    iridescence: 1,
    iridescenceIOR: 1.85
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.userData = { speed: 0.15 + r * 0.03, yOffset: r * 7 };
  scene.add(ring);
  rings.push(ring);
}

// Helices
const helices = [];
for (let h = 0; h < 10; h++) {
  const helixPoints = [];
  const radius = 3.9 + h * 1.55;
  for (let i = 0; i <= 360; i++) {
    const t = i / 360;
    const angle = t * Math.PI * 22 + h * 0.95;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 68 - 6,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422, 0xff9922, 0xffcc66, 0xff7733, 0xffbb55][h],
    transparent: true,
    opacity: 0.84
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 52; i++) {
  const orbGeo = new THREE.SphereGeometry(0.2 + Math.random() * 0.62, 36, 36);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc99,
    emissive: 0xff7700,
    emissiveIntensity: 2.8,
    metalness: 0.74,
    roughness: 0.035,
    clearcoat: 1,
    transmission: 0.68,
    ior: 1.78,
    iridescence: 1,
    iridescenceIOR: 1.88,
    iridescenceThicknessMinimum: 120,
    iridescenceThicknessMaximum: 700
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 4.6 + Math.random() * 52,
    speed: 0.03 + Math.random() * 2.7,
    offset: Math.random() * Math.PI * 2,
    yBase: 1 + Math.random() * 64
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// Enhanced GPU Particle System (same shaders)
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
    float t = uTime * 0.44 + seed * 0.0012;

    float rise = velocity.y * (1.0 + uSurge * 1.5) * uTime * 9.4;
    pos.y = mod(initialPos.y + rise, 78.0) - 10.0;

    float turb = 0.018 + uSurge * 0.012;
    pos.x += sin(t * 0.92 + seed * 0.011 + pos.y * 0.045) * turb * 34.0;
    pos.z += cos(t * 0.72 + seed * 0.014 + pos.y * 0.039) * turb * 34.0;
    pos.x += sin(t * 1.85 + seed * 0.55) * turb * 17.0;
    pos.z += cos(t * 1.48 + seed * 0.45) * turb * 17.0;
    pos.x += sin(t * 3.4 + seed * 0.85) * turb * 8.0;
    pos.z += cos(t * 2.75 + seed * 0.72) * turb * 8.0;
    pos.x += sin(t * 5.1 + seed * 1.1) * turb * 3.5;
    pos.z += cos(t * 4.3 + seed * 0.95) * turb * 3.5;
    pos.x += sin(t * 7.2 + seed * 1.4) * turb * 1.8;
    pos.z += cos(t * 6.1 + seed * 1.25) * turb * 1.8;

    vec3 mouseWorld = vec3(uMouse.x * 46.0, uMouse.y * 36.0 + 26.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.4;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 72.0, dist));
    pos += toMouse * attractStr * 0.95;

    vHeight = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 0.95 + seed) * 0.52 + uSurge * 0.42;
    gl_PointSize = (17.0 * sizePulse) * (320.0 / -mvPosition.z);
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

    float glow = pow(1.0 - dist * 2.0, 3.4);
    float heightFade = smoothstep(-10.0, 70.0, vHeight);
    float pulse = 0.6 + 0.4 * sin(uTime * 1.9 + vSeed) + uSurge * 0.34;

    vec3 col = uColor * glow * pulse * (0.38 + heightFade * 0.84);
    col.r += sin(vSeed + uTime * 1.15) * 0.11;
    col.g += cos(vSeed * 1.5) * 0.08;
    col.b += sin(vSeed * 0.75 + uTime * 0.65) * 0.045;

    gl_FragColor = vec4(col, glow * 0.97);
  }
`;

const particleSystems = [];
const particleCounts = [420000, 340000, 270000, 210000, 170000, 130000];
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xff5500, 0xffaa22];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 56;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 78 - 10;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.014;
    velocities[i3 + 1] = riseSpeed * (0.5 + Math.random() * 1.0);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.014;

    seeds[i] = Math.random() * 2500;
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
      uAttract: { value: 0.015 },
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

createParticleSystem(particleCounts[0], particleColors[0], 0.27);
createParticleSystem(particleCounts[1], particleColors[1], 0.22);
createParticleSystem(particleCounts[2], particleColors[2], 0.31);
createParticleSystem(particleCounts[3], particleColors[3], 0.19);
createParticleSystem(particleCounts[4], particleColors[4], 0.35);
createParticleSystem(particleCounts[5], particleColors[5], 0.24);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.946;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 3.4, 8.5);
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
  "Pt.31: optimized GPU-driven multi-layer hyper-real streams, denser multi-octave turbulence, reflective ground, energy rings, elevated PBR, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.31 remaster: stronger magnetic attraction, refined custom glow shaders, denser GPU particles, energy rings, reflective ascent that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.31."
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
setInterval(updateQuote, 7000);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 57 + Math.sin(time * 0.09) * 8.5;
  camera.position.x = Math.sin(time * 0.05 + mouse.x * 0.68) * camRadius;
  camera.position.z = Math.cos(time * 0.05 + mouse.x * 0.68) * camRadius;
  camera.position.y = 18 + mouse.y * 14 + Math.sin(time * 0.18) * 4.2;
  camera.lookAt(0, 25, 0);

  const pulse = 1 + Math.sin(time * 2.9) * 0.15 + surge * 0.13;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.58;
  core.rotation.x = Math.sin(time * 0.85) * 0.34;

  spine.rotation.y = time * 0.25;

  // Animate energy rings
  rings.forEach((ring, i) => {
    ring.position.y = (time * ring.userData.speed * 8 + ring.userData.yOffset) % 70 - 5;
    ring.rotation.z = time * 0.2 + i;
  });

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.03 + i * 0.015);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 0.95 + u.offset) * 4.8;
  });

  const attract = isMouseDown ? 0.058 : 0.017;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.004) surge = 0;

  coreLight.intensity = 24 + surge * 14 + Math.sin(time * 4.1) * 3.2;
  rimLight.intensity = 17 + surge * 9;
  volumetricLight.intensity = 11 + surge * 6 + Math.sin(time * 2.4) * 2.6;

  composer.render();
}

setTimeout(() => {
  document.getElementById('loader').classList.add('hidden');
}, 1200);

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});
