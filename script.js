import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.007);
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 3500);
camera.position.set(0, 16, 58);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('webgl'),
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3.4;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  5.2,
  0.2,
  0.1
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights
const ambient = new THREE.AmbientLight(0x0a0a12, 0.12);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffbb77, 3.5);
keyLight.position.set(30, 50, 15);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 200;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x4488ff, 1.2);
fillLight.position.set(-40, 25, -30);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff5500, 14, 130, 2);
rimLight.position.set(0, 40, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffaa66, 20, 70, 1.5);
coreLight.position.set(0, 10, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff7700, 9, 90, 1.3);
volumetricLight.position.set(0, 25, 0);
scene.add(volumetricLight);

// Core
const coreGeo = new THREE.IcosahedronGeometry(2.8, 6);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff5a00,
  emissive: 0xff3300,
  emissiveIntensity: 5.0,
  metalness: 0.15,
  roughness: 0.04,
  clearcoat: 1,
  clearcoatRoughness: 0.01,
  transmission: 0.85,
  thickness: 2.2,
  ior: 1.8,
  iridescence: 1,
  iridescenceIOR: 1.9,
  iridescenceThicknessMinimum: 200,
  iridescenceThicknessMaximum: 800
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.15, 0.5, 60, 48, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xff9944,
  emissive: 0xff5500,
  emissiveIntensity: 3.2,
  metalness: 0.9,
  roughness: 0.08,
  clearcoat: 1,
  transmission: 0.55,
  ior: 1.75,
  iridescence: 1
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 30;
spine.castShadow = true;
scene.add(spine);

// Helices
const helices = [];
for (let h = 0; h < 8; h++) {
  const helixPoints = [];
  const radius = 4 + h * 1.6;
  for (let i = 0; i <= 320; i++) {
    const t = i / 320;
    const angle = t * Math.PI * 20 + h * 1.1;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 62 - 5,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422, 0xff9922, 0xffcc66][h],
    transparent: true,
    opacity: 0.78
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 40; i++) {
  const orbGeo = new THREE.SphereGeometry(0.22 + Math.random() * 0.55, 32, 32);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc99,
    emissive: 0xff7700,
    emissiveIntensity: 2.4,
    metalness: 0.7,
    roughness: 0.05,
    clearcoat: 1,
    transmission: 0.62,
    ior: 1.7,
    iridescence: 1,
    iridescenceIOR: 1.8
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 5 + Math.random() * 48,
    speed: 0.035 + Math.random() * 2.4,
    offset: Math.random() * Math.PI * 2,
    yBase: 2 + Math.random() * 58
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// GPU Particle System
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
    float t = uTime * 0.38 + seed * 0.001;

    float rise = velocity.y * (1.0 + uSurge * 1.3) * uTime * 8.5;
    pos.y = mod(initialPos.y + rise, 72.0) - 8.0;

    float turb = 0.014 + uSurge * 0.009;
    pos.x += sin(t * 0.95 + seed * 0.01 + pos.y * 0.042) * turb * 28.0;
    pos.z += cos(t * 0.75 + seed * 0.013 + pos.y * 0.037) * turb * 28.0;
    pos.x += sin(t * 1.9 + seed * 0.52) * turb * 14.0;
    pos.z += cos(t * 1.5 + seed * 0.42) * turb * 14.0;
    pos.x += sin(t * 3.2 + seed * 0.8) * turb * 6.0;
    pos.z += cos(t * 2.6 + seed * 0.7) * turb * 6.0;

    vec3 mouseWorld = vec3(uMouse.x * 42.0, uMouse.y * 32.0 + 24.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.5;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 65.0, dist));
    pos += toMouse * attractStr * 0.85;

    vHeight = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 0.85 + seed) * 0.45 + uSurge * 0.35;
    gl_PointSize = (15.0 * sizePulse) * (300.0 / -mvPosition.z);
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

    float glow = pow(1.0 - dist * 2.0, 3.0);
    float heightFade = smoothstep(-8.0, 64.0, vHeight);
    float pulse = 0.62 + 0.38 * sin(uTime * 1.7 + vSeed) + uSurge * 0.28;

    vec3 col = uColor * glow * pulse * (0.42 + heightFade * 0.75);
    col.r += sin(vSeed + uTime) * 0.09;
    col.g += cos(vSeed * 1.4) * 0.06;
    col.b += sin(vSeed * 0.7 + uTime * 0.5) * 0.03;

    gl_FragColor = vec4(col, glow * 0.95);
  }
`;

const particleSystems = [];
const particleCounts = [420000, 340000, 260000, 210000, 170000, 130000];
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xff5500, 0xffaa22];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 52;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 72 - 8;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.012;
    velocities[i3 + 1] = riseSpeed * (0.55 + Math.random() * 0.9);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.012;

    seeds[i] = Math.random() * 2200;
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
      uAttract: { value: 0.013 },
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

createParticleSystem(particleCounts[0], particleColors[0], 0.24);
createParticleSystem(particleCounts[1], particleColors[1], 0.19);
createParticleSystem(particleCounts[2], particleColors[2], 0.28);
createParticleSystem(particleCounts[3], particleColors[3], 0.16);
createParticleSystem(particleCounts[4], particleColors[4], 0.32);
createParticleSystem(particleCounts[5], particleColors[5], 0.21);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.952;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 3.0, 7.0);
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
  "Pt.28: denser GPU-driven multi-layer hyper-real streams, enhanced shader turbulence, elevated PBR, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.28 remaster: stronger magnetic attraction, refined custom glow shaders, denser GPU particles, multi-octave rise that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.28."
];
let quoteIndex = 0;
const quoteEl = document.getElementById('quote');

function updateQuote() {
  quoteEl.style.opacity = 0;
  setTimeout(() => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    quoteEl.textContent = quotes[quoteIndex];
    quoteEl.style.opacity = 1;
  }, 800);
}
setInterval(updateQuote, 6800);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 54 + Math.sin(time * 0.1) * 7;
  camera.position.x = Math.sin(time * 0.055 + mouse.x * 0.6) * camRadius;
  camera.position.z = Math.cos(time * 0.055 + mouse.x * 0.6) * camRadius;
  camera.position.y = 17 + mouse.y * 12 + Math.sin(time * 0.2) * 3.5;
  camera.lookAt(0, 23, 0);

  const pulse = 1 + Math.sin(time * 2.7) * 0.13 + surge * 0.11;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.52;
  core.rotation.x = Math.sin(time * 0.78) * 0.3;

  spine.rotation.y = time * 0.22;

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.032 + i * 0.016);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 0.88 + u.offset) * 4.2;
  });

  const attract = isMouseDown ? 0.05 : 0.015;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.005) surge = 0;

  coreLight.intensity = 20 + surge * 12 + Math.sin(time * 3.8) * 2.8;
  rimLight.intensity = 14 + surge * 7;
  volumetricLight.intensity = 9 + surge * 5 + Math.sin(time * 2.2) * 2.2;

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