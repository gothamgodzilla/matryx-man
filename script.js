import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.008);
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 3000);
camera.position.set(0, 15, 55);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('webgl'),
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 3.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  4.8,
  0.22,
  0.12
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights
const ambient = new THREE.AmbientLight(0x0a0a12, 0.15);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffbb77, 3.2);
keyLight.position.set(30, 50, 15);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 200;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x4488ff, 1.1);
fillLight.position.set(-40, 25, -30);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff5500, 12, 120, 2);
rimLight.position.set(0, 40, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffaa66, 18, 60, 1.5);
coreLight.position.set(0, 10, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff7700, 8, 80, 1.3);
volumetricLight.position.set(0, 25, 0);
scene.add(volumetricLight);

// Core
const coreGeo = new THREE.IcosahedronGeometry(2.8, 6);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff5a00,
  emissive: 0xff3300,
  emissiveIntensity: 4.5,
  metalness: 0.15,
  roughness: 0.04,
  clearcoat: 1,
  clearcoatRoughness: 0.01,
  transmission: 0.85,
  thickness: 2.2,
  ior: 1.8,
  iridescence: 1,
  iridescenceIOR: 1.9,
  iridescenceThicknessRange: [200, 800]
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
scene.add(core);

// Spine
const spineGeo = new THREE.CylinderGeometry(0.15, 0.5, 60, 48, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xff9944,
  emissive: 0xff5500,
  emissiveIntensity: 3.0,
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
for (let h = 0; h < 6; h++) {
  const helixPoints = [];
  const radius = 4 + h * 1.8;
  for (let i = 0; i <= 300; i++) {
    const t = i / 300;
    const angle = t * Math.PI * 18 + h * 1.2;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 60 - 5,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422][h],
    transparent: true,
    opacity: 0.75
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs
const orbs = [];
for (let i = 0; i < 32; i++) {
  const orbGeo = new THREE.SphereGeometry(0.25 + Math.random() * 0.5, 32, 32);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc99,
    emissive: 0xff7700,
    emissiveIntensity: 2.2,
    metalness: 0.7,
    roughness: 0.05,
    clearcoat: 1,
    transmission: 0.6,
    ior: 1.7,
    iridescence: 1,
    iridescenceIOR: 1.8
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 5 + Math.random() * 45,
    speed: 0.04 + Math.random() * 2.2,
    offset: Math.random() * Math.PI * 2,
    yBase: 2 + Math.random() * 55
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
    float t = uTime * 0.35 + seed * 0.001;

    float rise = velocity.y * (1.0 + uSurge * 1.2) * uTime * 8.0;
    pos.y = mod(initialPos.y + rise, 70.0) - 8.0;

    float turb = 0.012 + uSurge * 0.008;
    pos.x += sin(t * 0.9 + seed * 0.01 + pos.y * 0.04) * turb * 25.0;
    pos.z += cos(t * 0.7 + seed * 0.012 + pos.y * 0.035) * turb * 25.0;
    pos.x += sin(t * 1.8 + seed * 0.5) * turb * 12.0;
    pos.z += cos(t * 1.4 + seed * 0.4) * turb * 12.0;

    vec3 mouseWorld = vec3(uMouse.x * 40.0, uMouse.y * 30.0 + 22.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.5;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 60.0, dist));
    pos += toMouse * attractStr * 0.8;

    vHeight = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 0.8 + seed) * 0.4 + uSurge * 0.3;
    gl_PointSize = (14.0 * sizePulse) * (280.0 / -mvPosition.z);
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

    float glow = pow(1.0 - dist * 2.0, 2.8);
    float heightFade = smoothstep(-8.0, 62.0, vHeight);
    float pulse = 0.65 + 0.35 * sin(uTime * 1.6 + vSeed) + uSurge * 0.25;

    vec3 col = uColor * glow * pulse * (0.45 + heightFade * 0.7);
    col.r += sin(vSeed + uTime) * 0.08;
    col.g += cos(vSeed * 1.3) * 0.05;

    gl_FragColor = vec4(col, glow * 0.92);
  }
`;

const particleSystems = [];
const particleCounts = [350000, 280000, 220000, 180000, 140000];
const particleColors = [0xff6b00, 0xffaa55, 0xffcc88, 0xff8800, 0xff5500];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 48;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 70 - 8;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.01;
    velocities[i3 + 1] = riseSpeed * (0.6 + Math.random() * 0.8);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.01;

    seeds[i] = Math.random() * 2000;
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
      uAttract: { value: 0.012 },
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

createParticleSystem(particleCounts[0], particleColors[0], 0.22);
createParticleSystem(particleCounts[1], particleColors[1], 0.18);
createParticleSystem(particleCounts[2], particleColors[2], 0.26);
createParticleSystem(particleCounts[3], particleColors[3], 0.15);
createParticleSystem(particleCounts[4], particleColors[4], 0.30);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.955;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 2.8, 6.5);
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
  "Pt.27: GPU-driven multi-layer hyper-real streams, shader turbulence, elevated PBR, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r187. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.27 remaster: magnetic attraction, custom glow shaders, denser GPU particles, multi-octave rise that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.27."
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
setInterval(updateQuote, 7000);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 52 + Math.sin(time * 0.11) * 6;
  camera.position.x = Math.sin(time * 0.06 + mouse.x * 0.55) * camRadius;
  camera.position.z = Math.cos(time * 0.06 + mouse.x * 0.55) * camRadius;
  camera.position.y = 16 + mouse.y * 11 + Math.sin(time * 0.22) * 3;
  camera.lookAt(0, 22, 0);

  const pulse = 1 + Math.sin(time * 2.6) * 0.12 + surge * 0.1;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.5;
  core.rotation.x = Math.sin(time * 0.75) * 0.28;

  spine.rotation.y = time * 0.2;

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.035 + i * 0.018);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 0.85 + u.offset) * 4;
  });

  const attract = isMouseDown ? 0.045 : 0.014;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.005) surge = 0;

  coreLight.intensity = 18 + surge * 10 + Math.sin(time * 3.6) * 2.5;
  rimLight.intensity = 12 + surge * 6;
  volumetricLight.intensity = 8 + surge * 4.5 + Math.sin(time * 2.1) * 2;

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