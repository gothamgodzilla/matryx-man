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
  6.4,
  0.15,
  0.05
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
  emissiveIntensity: 6.2,
  metalness: 0.08,
  roughness: 0.02,
  clearcoat: 1,
  clearcoatRoughness: 0.005,
  transmission: 0.93,
  thickness: 2.9,
  ior: 1.93,
  iridescence: 1,
  iridescenceIOR: 2.05,
  iridescenceThicknessMinimum: 230,
  iridescenceThicknessMaximum: 1100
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
  emissiveIntensity: 4.4,
  metalness: 0.95,
  roughness: 0.04,
  clearcoat: 1,
  transmission: 0.68,
  ior: 1.86,
  iridescence: 1,
  iridescenceIOR: 1.95,
  iridescenceThicknessMinimum: 170,
  iridescenceThicknessMaximum: 900
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 36;
spine.castShadow = true;
scene.add(spine);

// Energy Rings
const rings = [];
for (let r = 0; r < 12; r++) {
  const ringGeo = new THREE.TorusGeometry(5 + r * 2.2, 0.085, 16, 128);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xffaa55,
    emissive: 0xff6600,
    emissiveIntensity: 3.8,
    metalness: 0.9,
    roughness: 0.025,
    clearcoat: 1,
    transmission: 0.62,
    ior: 1.8,
    iridescence: 1,
    iridescenceIOR: 1.9
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.userData = { speed: 0.11 + r * 0.022, yOffset: r * 6 };
  scene.add(ring);
  rings.push(ring);
}

// Helices
const helices = [];
for (let h = 0; h < 14; h++) {
  const helixPoints = [];
  const radius = 4 + h * 1.5;
  for (let i = 0; i <= 360; i++) {
    const t = i / 360;
    const angle = t * Math.PI * 26 + h * 0.85;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 78 - 8,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422, 0xff9922, 0xffcc66, 0xff7733, 0xffbb55, 0xffaa33, 0xffee99, 0xff9955, 0xffddaa][h % 14],
    transparent: true,
    opacity: 0.9
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 72; i++) {
  const orbGeo = new THREE.SphereGeometry(0.2 + Math.random() * 0.75, 40, 40);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc99,
    emissive: 0xff7700,
    emissiveIntensity: 3.4,
    metalness: 0.78,
    roughness: 0.028,
    clearcoat: 1,
    transmission: 0.75,
    ior: 1.84,
    iridescence: 1,
    iridescenceIOR: 1.95,
    iridescenceThicknessMinimum: 150,
    iridescenceThicknessMaximum: 800
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 4.5 + Math.random() * 58,
    speed: 0.022 + Math.random() * 3.0,
    offset: Math.random() * Math.PI * 2,
    yBase: 1 + Math.random() * 70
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
    float t = uTime * 0.48 + seed * 0.0012;

    float rise = velocity.y * (1.0 + uSurge * 1.7) * uTime * 11.0;
    pos.y = mod(initialPos.y + rise, 84.0) - 12.0;

    float turb = 0.018 + uSurge * 0.016;
    pos.x += sin(t * 0.98 + seed * 0.013 + pos.y * 0.045) * turb * 38.0;
    pos.z += cos(t * 0.78 + seed * 0.016 + pos.y * 0.04) * turb * 38.0;
    pos.x += sin(t * 2.0 + seed * 0.6) * turb * 20.0;
    pos.z += cos(t * 1.6 + seed * 0.5) * turb * 20.0;
    pos.x += sin(t * 3.7 + seed * 0.9) * turb * 10.0;
    pos.z += cos(t * 3.0 + seed * 0.78) * turb * 10.0;
    pos.x += sin(t * 5.6 + seed * 1.2) * turb * 4.5;
    pos.z += cos(t * 4.8 + seed * 1.05) * turb * 4.5;
    pos.x += sin(t * 8.0 + seed * 1.5) * turb * 2.2;
    pos.z += cos(t * 6.8 + seed * 1.35) * turb * 2.2;

    vec3 mouseWorld = vec3(uMouse.x * 50.0, uMouse.y * 40.0 + 30.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.25;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 80.0, dist));
    pos += toMouse * attractStr * 1.1;

    vHeight = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 1.05 + seed) * 0.58 + uSurge * 0.5;
    gl_PointSize = (19.0 * sizePulse) * (350.0 / -mvPosition.z);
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

    float glow = pow(1.0 - dist * 2.0, 3.8);
    float heightFade = smoothstep(-12.0, 74.0, vHeight);
    float pulse = 0.52 + 0.48 * sin(uTime * 2.1 + vSeed) + uSurge * 0.42;

    vec3 col = uColor * glow * pulse * (0.32 + heightFade * 0.92);
    col.r += sin(vSeed + uTime * 1.3) * 0.13;
    col.g += cos(vSeed * 1.7) * 0.1;
    col.b += sin(vSeed * 0.85 + uTime * 0.75) * 0.06;

    gl_FragColor = vec4(col, glow * 0.99);
  }
`;

const particleSystems = [];
const isMobile = window.innerWidth < 768;
const particleCounts = isMobile 
  ? [90000, 70000, 52000, 40000, 28000, 20000]
  : [520000, 410000, 330000, 250000, 200000, 160000];
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xff5500, 0xffaa22];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 62;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 84 - 12;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.013;
    velocities[i3 + 1] = riseSpeed * (0.42 + Math.random() * 1.15);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.013;

    seeds[i] = Math.random() * 3000;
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
      uAttract: { value: 0.018 },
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

createParticleSystem(particleCounts[0], particleColors[0], 0.3);
createParticleSystem(particleCounts[1], particleColors[1], 0.25);
createParticleSystem(particleCounts[2], particleColors[2], 0.34);
createParticleSystem(particleCounts[3], particleColors[3], 0.22);
createParticleSystem(particleCounts[4], particleColors[4], 0.38);
createParticleSystem(particleCounts[5], particleColors[5], 0.27);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.938;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 3.8, 9.5);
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
  "Pt.33: denser optimized GPU-driven multi-layer hyper-real streams, stronger multi-octave turbulence, reflective ground, energy rings, elevated PBR, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.33 remaster: stronger magnetic attraction, refined custom glow shaders, denser GPU particles, energy rings, reflective ascent that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.33."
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
setInterval(updateQuote, 6500);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 56 + Math.sin(time * 0.09) * 10;
  camera.position.x = Math.sin(time * 0.05 + mouse.x * 0.75) * camRadius;
  camera.position.z = Math.cos(time * 0.05 + mouse.x * 0.75) * camRadius;
  camera.position.y = 18 + mouse.y * 16 + Math.sin(time * 0.18) * 5;
  camera.lookAt(0, 27, 0);

  const pulse = 1 + Math.sin(time * 3.1) * 0.17 + surge * 0.15;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.62;
  core.rotation.x = Math.sin(time * 0.9) * 0.38;

  spine.rotation.y = time * 0.28;

  rings.forEach((ring, i) => {
    ring.position.y = (time * ring.userData.speed * 9.5 + ring.userData.yOffset) % 78 - 6;
    ring.rotation.z = time * 0.24 + i;
  });

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.03 + i * 0.015);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 1.0 + u.offset) * 5.5;
  });

  const attract = isMouseDown ? 0.068 : 0.02;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.003) surge = 0;

  coreLight.intensity = 26 + surge * 16 + Math.sin(time * 4.4) * 3.8;
  rimLight.intensity = 18 + surge * 11;
  volumetricLight.intensity = 12 + surge * 8 + Math.sin(time * 2.6) * 3;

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
