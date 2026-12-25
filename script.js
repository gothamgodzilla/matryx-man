import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0038);
scene.background = new THREE.Color(0x000005);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 6000);
camera.position.set(0, 28, 92);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('webgl'),
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 4.8;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  8.5,
  0.08,
  0.025
);
composer.addPass(bloomPass);
const outputPass = new OutputPass();
composer.addPass(outputPass);

// Lights - cinematic multi-rig enhanced
const ambient = new THREE.AmbientLight(0x0a0a15, 0.06);
scene.add(ambient);

const keyLight = new THREE.DirectionalLight(0xffc080, 6.2);
keyLight.position.set(50, 85, 30);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 320;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x4466ff, 2.4);
fillLight.position.set(-65, 40, -50);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xff3300, 28, 240, 2);
rimLight.position.set(0, 65, 0);
scene.add(rimLight);

const coreLight = new THREE.PointLight(0xffaa55, 42, 140, 1.2);
coreLight.position.set(0, 18, 0);
scene.add(coreLight);

const volumetricLight = new THREE.PointLight(0xff5500, 22, 180, 1.0);
volumetricLight.position.set(0, 42, 0);
scene.add(volumetricLight);

const accentLight = new THREE.PointLight(0xffaa00, 18, 100, 1.5);
accentLight.position.set(20, 30, 20);
scene.add(accentLight);

// Reflective Ground - hyper metallic
const groundGeo = new THREE.PlaneGeometry(420, 420);
const groundMat = new THREE.MeshPhysicalMaterial({
  color: 0x020202,
  metalness: 1.0,
  roughness: 0.015,
  clearcoat: 1,
  clearcoatRoughness: 0.001,
  reflectivity: 1.0,
  envMapIntensity: 1.5
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -16;
ground.receiveShadow = true;
scene.add(ground);

// Core - hyper real iridescent
const coreGeo = new THREE.IcosahedronGeometry(4.2, 12);
const coreMat = new THREE.MeshPhysicalMaterial({
  color: 0xff3300,
  emissive: 0xff1100,
  emissiveIntensity: 9.2,
  metalness: 0.02,
  roughness: 0.005,
  clearcoat: 1,
  clearcoatRoughness: 0.001,
  transmission: 0.98,
  thickness: 4.0,
  ior: 2.05,
  iridescence: 1,
  iridescenceIOR: 2.25,
  iridescenceThicknessMinimum: 320,
  iridescenceThicknessMaximum: 1600
});
const core = new THREE.Mesh(coreGeo, coreMat);
core.castShadow = true;
core.position.y = 4;
scene.add(core);

// Spine - taller glowing
const spineGeo = new THREE.CylinderGeometry(0.15, 0.75, 110, 96, 1, true);
const spineMat = new THREE.MeshPhysicalMaterial({
  color: 0xff9955,
  emissive: 0xff3300,
  emissiveIntensity: 6.8,
  metalness: 0.99,
  roughness: 0.015,
  clearcoat: 1,
  transmission: 0.82,
  ior: 1.95,
  iridescence: 1,
  iridescenceIOR: 2.15,
  iridescenceThicknessMinimum: 240,
  iridescenceThicknessMaximum: 1250
});
const spine = new THREE.Mesh(spineGeo, spineMat);
spine.position.y = 52;
spine.castShadow = true;
scene.add(spine);

// Energy Rings - denser more
const rings = [];
for (let r = 0; r < 22; r++) {
  const ringGeo = new THREE.TorusGeometry(7 + r * 2.2, 0.09, 24, 180);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xffcc77,
    emissive: 0xff4400,
    emissiveIntensity: 5.8,
    metalness: 0.95,
    roughness: 0.01,
    clearcoat: 1,
    transmission: 0.75,
    ior: 1.9,
    iridescence: 1,
    iridescenceIOR: 2.05
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.userData = { speed: 0.11 + r * 0.015, yOffset: r * 4.8 };
  scene.add(ring);
  rings.push(ring);
}

// Helices - more denser
const helices = [];
for (let h = 0; h < 24; h++) {
  const helixPoints = [];
  const radius = 6 + h * 1.4;
  for (let i = 0; i <= 520; i++) {
    const t = i / 520;
    const angle = t * Math.PI * 32 + h * 0.6;
    helixPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      t * 110 - 12,
      Math.sin(angle) * radius
    ));
  }
  const helixGeo = new THREE.BufferGeometry().setFromPoints(helixPoints);
  const helixMat = new THREE.LineBasicMaterial({
    color: [0xffaa66, 0xff6600, 0xffccaa, 0xff8844, 0xffddbb, 0xff4422, 0xff9922, 0xffcc66, 0xff7733, 0xffbb55, 0xffaa33, 0xffee99, 0xff9955, 0xffddaa, 0xffbb33, 0xffcc77, 0xffaa44, 0xffeeaa, 0xff5533, 0xffbb88, 0xff7744, 0xffdd99, 0xffaa66, 0xffee77][h % 24],
    transparent: true,
    opacity: 0.95
  });
  const helix = new THREE.Line(helixGeo, helixMat);
  scene.add(helix);
  helices.push(helix);
}

// Orbs - more
const orbs = [];
for (let i = 0; i < 128; i++) {
  const orbGeo = new THREE.SphereGeometry(0.22 + Math.random() * 1.1, 64, 64);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: 0xffeebb,
    emissive: 0xff5500,
    emissiveIntensity: 5.2,
    metalness: 0.88,
    roughness: 0.012,
    clearcoat: 1,
    transmission: 0.85,
    ior: 1.92,
    iridescence: 1,
    iridescenceIOR: 2.08,
    iridescenceThicknessMinimum: 200,
    iridescenceThicknessMaximum: 1100
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.userData = {
    radius: 6 + Math.random() * 82,
    speed: 0.015 + Math.random() * 4.2,
    offset: Math.random() * Math.PI * 2,
    yBase: 3 + Math.random() * 95
  };
  orb.castShadow = true;
  scene.add(orb);
  orbs.push(orb);
}

// Enhanced GPU Particle System - denser, superior shaders
const particleVertexShader = `
  attribute float seed;
  attribute vec3 initialPos;
  attribute vec3 velocity;
  varying float vSeed;
  varying float vHeight;
  varying float vSpeed;
  uniform float uTime;
  uniform float uSurge;
  uniform vec2 uMouse;
  uniform float uAttract;

  void main() {
    vSeed = seed;
    vec3 pos = initialPos;
    float t = uTime * 0.48 + seed * 0.0008;

    float rise = velocity.y * (1.0 + uSurge * 2.4) * uTime * 14.5;
    pos.y = mod(initialPos.y + rise, 112.0) - 16.0;

    float turb = 0.028 + uSurge * 0.024;
    pos.x += sin(t * 0.95 + seed * 0.011 + pos.y * 0.035) * turb * 48.0;
    pos.z += cos(t * 0.78 + seed * 0.013 + pos.y * 0.032) * turb * 48.0;
    pos.x += sin(t * 2.1 + seed * 0.52) * turb * 26.0;
    pos.z += cos(t * 1.7 + seed * 0.45) * turb * 26.0;
    pos.x += sin(t * 3.9 + seed * 0.82) * turb * 13.0;
    pos.z += cos(t * 3.2 + seed * 0.68) * turb * 13.0;
    pos.x += sin(t * 6.0 + seed * 1.1) * turb * 6.5;
    pos.z += cos(t * 5.1 + seed * 0.95) * turb * 6.5;
    pos.x += sin(t * 8.8 + seed * 1.4) * turb * 3.2;
    pos.z += cos(t * 7.4 + seed * 1.25) * turb * 3.2;
    pos.x += sin(t * 12.0 + seed * 1.8) * turb * 1.6;
    pos.z += cos(t * 10.5 + seed * 1.6) * turb * 1.6;

    vec3 mouseWorld = vec3(uMouse.x * 68.0, uMouse.y * 55.0 + 40.0, 0.0);
    vec3 toMouse = mouseWorld - pos;
    float dist = length(toMouse) + 0.15;
    float attractStr = uAttract * (1.0 - smoothstep(0.0, 110.0, dist));
    pos += toMouse * attractStr * 1.45;

    vHeight = pos.y;
    vSpeed = velocity.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float sizePulse = 1.0 + sin(uTime * 1.25 + seed) * 0.72 + uSurge * 0.68;
    gl_PointSize = (26.0 * sizePulse) * (420.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = `
  varying float vSeed;
  varying float vHeight;
  varying float vSpeed;
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uSurge;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 5.2);
    float heightFade = smoothstep(-16.0, 98.0, vHeight);
    float pulse = 0.42 + 0.58 * sin(uTime * 2.6 + vSeed) + uSurge * 0.55;

    vec3 col = uColor * glow * pulse * (0.22 + heightFade * 1.05);
    col.r += sin(vSeed + uTime * 1.6) * 0.18 + uSurge * 0.12;
    col.g += cos(vSeed * 1.7) * 0.15;
    col.b += sin(vSeed * 0.85 + uTime * 0.9) * 0.1;

    col = mix(col, col * vec3(1.2, 0.8, 0.6), smoothstep(40.0, 90.0, vHeight));

    gl_FragColor = vec4(col, glow * 0.998);
  }
`;

const particleSystems = [];
const isMobile = window.innerWidth < 768;
const particleCounts = isMobile 
  ? [140000, 105000, 78000, 58000, 42000, 28000]
  : [820000, 650000, 510000, 390000, 300000, 240000];
const particleColors = [0xff4400, 0xffaa33, 0xffcc66, 0xff6600, 0xff3300, 0xffbb22];

function createParticleSystem(count, color, riseSpeed) {
  const geo = new THREE.BufferGeometry();
  const initialPos = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const radius = Math.random() * 85;
    const angle = Math.random() * Math.PI * 2;
    initialPos[i3] = Math.cos(angle) * radius;
    initialPos[i3 + 1] = Math.random() * 112 - 16;
    initialPos[i3 + 2] = Math.sin(angle) * radius;

    velocities[i3] = (Math.random() - 0.5) * 0.009;
    velocities[i3 + 1] = riseSpeed * (0.35 + Math.random() * 1.4);
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.009;

    seeds[i] = Math.random() * 4200;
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
      uAttract: { value: 0.028 },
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

createParticleSystem(particleCounts[0], particleColors[0], 0.35);
createParticleSystem(particleCounts[1], particleColors[1], 0.29);
createParticleSystem(particleCounts[2], particleColors[2], 0.39);
createParticleSystem(particleCounts[3], particleColors[3], 0.26);
createParticleSystem(particleCounts[4], particleColors[4], 0.43);
createParticleSystem(particleCounts[5], particleColors[5], 0.31);

const mouse = new THREE.Vector2(0, 0);
let isMouseDown = false;
let surge = 0;
const surgeDecay = 0.918;

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('pointerdown', () => { isMouseDown = true; triggerSurge(); });
window.addEventListener('pointerup', () => { isMouseDown = false; });
window.addEventListener('keydown', (e) => { if (e.code === 'Space') triggerSurge(); });

function triggerSurge() {
  surge = Math.min(surge + 5.5, 14.0);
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
  "Pt.35: denser hyper-real GPU streams, intensified multi-octave turbulence, reflective metallic plane, elevated iridescent PBR, energy rings, unbreakable rise.",
  "Hyper-real PBR + fully shader-animated particles on Three.js r188. The architecture refuses to fall.",
  "The quiet engine never stops rewriting the board.",
  "Underestimated determination is the architecture that outlasts every count.",
  "Pt.35 remaster: stronger magnetic attraction, refined custom glow shaders, denser GPU particles, energy rings, reflective ascent that cannot be counted out.",
  "Fully remastered. Hyper-realistic WebGL ascent. Underestimated determination becomes the architecture.",
  "Determination outlasts every underestimation. The rise continues. Pt.35.",
  "The architecture of becoming is forged in the refusal to fall.",
  "Surge the overlooked. Rise as the undeniable."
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
setInterval(updateQuote, 6500);

const clock = new THREE.Clock();
let time = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  time += delta;

  const camRadius = 72 + Math.sin(time * 0.07) * 15;
  camera.position.x = Math.sin(time * 0.038 + mouse.x * 0.9) * camRadius;
  camera.position.z = Math.cos(time * 0.038 + mouse.x * 0.9) * camRadius;
  camera.position.y = 28 + mouse.y * 22 + Math.sin(time * 0.14) * 7;
  camera.lookAt(0, 38, 0);

  const pulse = 1 + Math.sin(time * 3.6) * 0.22 + surge * 0.2;
  core.scale.setScalar(pulse);
  core.rotation.y = time * 0.75;
  core.rotation.x = Math.sin(time * 1.05) * 0.48;

  spine.rotation.y = time * 0.28;

  rings.forEach((ring, i) => {
    ring.position.y = (time * ring.userData.speed * 11.2 + ring.userData.yOffset) % 105 - 10;
    ring.rotation.z = time * 0.28 + i * 0.28;
  });

  helices.forEach((h, i) => {
    h.rotation.y = time * (0.025 + i * 0.012);
  });

  orbs.forEach(orb => {
    const u = orb.userData;
    const angle = time * u.speed + u.offset;
    orb.position.x = Math.cos(angle) * u.radius;
    orb.position.z = Math.sin(angle) * u.radius;
    orb.position.y = u.yBase + Math.sin(time * 1.2 + u.offset) * 7.5;
  });

  const attract = isMouseDown ? 0.095 : 0.028;
  particleSystems.forEach(system => {
    system.material.uniforms.uTime.value = time;
    system.material.uniforms.uSurge.value = surge;
    system.material.uniforms.uMouse.value.copy(mouse);
    system.material.uniforms.uAttract.value = attract;
  });

  surge *= surgeDecay;
  if (surge < 0.001) surge = 0;

  coreLight.intensity = 42 + surge * 22 + Math.sin(time * 5.0) * 5.5;
  rimLight.intensity = 28 + surge * 16;
  volumetricLight.intensity = 22 + surge * 13 + Math.sin(time * 3.1) * 4.2;
  accentLight.intensity = 18 + surge * 9;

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